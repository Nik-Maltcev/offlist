import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {createGateway,isDisposableEmail,safeReturn} from '../deploy/vps/auth-gateway.mjs';

test('return links stay on Offlist and cannot loop into authentication',()=>{
 for(const value of ['//evil.test','https://evil.test','/auth/logout','/auth'])assert.equal(safeReturn(value),'/en-ca');
 assert.equal(safeReturn('/de/freelance?source=reddit'),'/de/freelance?source=reddit');
});
test('magic links prove email, are single-use and expire; identities cannot be forged',async t=>{
 let now=Date.now();const emails=[];
 const upstream=http.createServer((req,res)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify({id:req.headers['oai-authenticated-user-id']||null,email:req.headers['oai-authenticated-user-email']||null,cookie:req.headers.cookie||null}));});
 upstream.listen(0,'127.0.0.1');await once(upstream,'listening');
 const gateway=createGateway({database:':memory:',upstream:'http://127.0.0.1:'+upstream.address().port,secure:false,clock:()=>now,mailReady:true,sendMail:async mail=>emails.push(mail)});
 gateway.server.listen(0,'127.0.0.1');await once(gateway.server,'listening');
 t.after(async()=>{await gateway.close();upstream.closeAllConnections();await new Promise(r=>upstream.close(r));});
 const base='http://127.0.0.1:'+gateway.server.address().port;
 const call=(route,options={})=>fetch(base+route,{redirect:'manual',...options});
 const form=values=>({method:'POST',headers:{Origin:'https://offlist.work','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(values)});
 const tokenFor=index=>new URL(emails[index].url).searchParams.get('token');
 assert.equal((await call('/en-ca')).status,200);
 assert.equal((await (await call('/api/search',{headers:{'oai-authenticated-user-id':'vps-owner','oai-authenticated-user-email':'owner@postradar.local'}})).json()).id,null);
 assert.equal((await call('/api/search?search=private')).status,401);
 assert.equal((await call('/api/search',{method:'POST',headers:{Origin:'https://evil.test'}})).status,403);
 assert.equal((await call('/api/search',{method:'POST',headers:{Origin:'https://offlist.work'}})).status,401);
 assert.equal((await call('/auth/send',form({email:'Alice@example.com',return_to:'/de/freelance?source=reddit'}))).status,200);
 assert.equal(emails[0].email,'alice@example.com');assert.equal(gateway.db.prepare('SELECT count(*) n FROM email_accounts').get().n,0);
 const tokenA=tokenFor(0);assert.equal(gateway.db.prepare('SELECT hash FROM magic_links').get().hash,createHash('sha256').update(tokenA).digest('hex'));
 assert.equal((await call('/auth/verify?token='+tokenA)).status,200);
 assert.equal((await call('/auth/verify?token='+tokenA)).status,200,'email scanners do not consume links');
 const bad=form({token:tokenA});bad.headers.Origin='https://evil.test';assert.equal((await call('/auth/verify',bad)).status,403);
 const a=await call('/auth/verify',form({token:tokenA}));assert.equal(a.status,303);assert.equal(a.headers.get('Location'),'/de/freelance?source=reddit');
 const cookieA=a.headers.get('set-cookie').split(';')[0];assert.match(a.headers.get('set-cookie'),/HttpOnly; SameSite=Lax/);
 assert.equal((await call('/auth/verify',form({token:tokenA}))).status,400,'consumed link cannot be replayed');
 assert.equal((await call('/auth/send',form({email:'bruno@example.com'}))).status,200);
 const b=await call('/auth/verify',form({token:tokenFor(1)}));const cookieB=b.headers.get('set-cookie').split(';')[0];
 const identityA=await (await call('/api/search',{headers:{Cookie:cookieA,'oai-authenticated-user-id':'vps-owner'}})).json();
 const identityB=await (await call('/api/search',{headers:{Cookie:cookieB}})).json();
 assert.match(identityA.id,/^offlist-/);assert.notEqual(identityA.id,identityB.id);assert.equal(identityA.email,'alice@example.com');assert.equal(identityA.cookie,null);
 assert.equal((await call('/auth/logout',{method:'POST',headers:{Origin:'https://offlist.work',Cookie:cookieA}})).status,303);
 assert.equal((await (await call('/auth/me',{headers:{Cookie:cookieA}})).json()).user,null);
 assert.equal((await call('/auth/send',form({email:'expired@example.com'}))).status,200);now+=16*60000;
 assert.equal((await call('/auth/verify',form({token:tokenFor(2)}))).status,400);
 assert.equal((await call('/auth/send',form({email:'alice@example.com'}))).status,200);
 const again=await call('/auth/verify',form({token:tokenFor(3)}));const againCookie=again.headers.get('set-cookie').split(';')[0];
 assert.equal((await (await call('/auth/me',{headers:{Cookie:againCookie}})).json()).user.id,identityA.id,'returning email keeps the same account');
 now+=31*86400000;assert.equal((await (await call('/auth/me',{headers:{Cookie:cookieB}})).json()).user,null);
});
test('unconfigured email cannot claim delivery or create accounts',async t=>{
 const gateway=createGateway({database:':memory:',secure:false,mailReady:false});gateway.server.listen(0,'127.0.0.1');await once(gateway.server,'listening');t.after(()=>gateway.close());
 const response=await fetch('http://127.0.0.1:'+gateway.server.address().port+'/auth/send',{method:'POST',headers:{Origin:'https://offlist.work'},body:'email=alice%40example.com'});
 assert.equal(response.status,503);assert.equal(gateway.db.prepare('SELECT count(*) n FROM magic_links').get().n,0);assert.match(await response.text(),/being connected/);
});
test('failed email delivery removes unusable tokens and resend requests are throttled',async t=>{
 const gateway=createGateway({database:':memory:',secure:false,mailReady:true,sendMail:async()=>{throw new Error('upstream failure');}});gateway.server.listen(0,'127.0.0.1');await once(gateway.server,'listening');t.after(()=>gateway.close());
 const send=()=>fetch('http://127.0.0.1:'+gateway.server.address().port+'/auth/send',{method:'POST',headers:{Origin:'https://offlist.work'},body:'email=alice%40example.com'});
 assert.equal((await send()).status,502);assert.equal(gateway.db.prepare('SELECT count(*) n FROM magic_links').get().n,0);assert.equal((await send()).status,429);
});

test('disposable and temporary emails are rejected before sending magic links',async t=>{
 assert.equal(await isDisposableEmail('lurettelouis1976@euploading.com',{remote:false}),true);
 assert.equal(await isDisposableEmail('spam@mailinator.com',{remote:false}),true);
 assert.equal(await isDisposableEmail('user@gmail.com',{remote:false}),false);
 const emails=[];
 const gateway=createGateway({database:':memory:',secure:false,mailReady:true,sendMail:async m=>emails.push(m),checkDisposable:e=>isDisposableEmail(e,{remote:false})});
 gateway.server.listen(0,'127.0.0.1');await once(gateway.server,'listening');t.after(()=>gateway.close());
 const r=await fetch('http://127.0.0.1:'+gateway.server.address().port+'/auth/send',{method:'POST',headers:{Origin:'https://offlist.work','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({email:'fake@euploading.com'})});
 assert.equal(r.status,400);
 assert.match(await r.text(),/disposable|Temporary/i);
 assert.equal(emails.length,0);
});
