import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {AccessStore} from '../lib/access.ts';
import {BoardStore} from '../lib/board-store.ts';
import {SearchStore} from '../lib/search-store.ts';
import {DigestStore,digestHtml,sendDigestEmail,runDigest} from '../lib/digest.ts';
import {durationMs} from '../lib/plans.ts';
function fixture(t){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};t.after(()=>sqlite.close());return {db,sqlite,access:new AccessStore(db),board:new BoardStore(db),searches:new SearchStore(db),digest:new DigestStore(db)};
}
const input={role:'Recruiter',aliases:'',days:0,location:'',remote:false,hrOnly:false,hiringOnly:false};
async function seedSearch(searches,userId,n){
 await searches.create('s1',userId,'fp',input,'Recruiter');
 const posts=Array.from({length:n},(_,i)=>({id:String(i),author:'Recruiter',text:'We are hiring a recruiter '+i,headline:'HR',url:'https://example.com/p'+i,profileUrl:'',postedAt:Date.now()-i}));
 await searches.append(await searches.get('s1',userId),posts,0,n,n,true,'',0,0,'');
}
const monthGrant=(access,id,userId,expiresAt)=>access.createGrant({id,userId,plan:'month',mode:'jobs',roleScope:['Recruiter'],source:'paypal_subscription',referenceId:'I-'+id,startedAt:Date.now(),expiresAt});
const item=(over={})=>({postId:'p1',role:'Recruiter',source:'linkedin',post:{id:'p1',author:'A<script>alert(1)</script>',text:'We are hiring "now" & <b>soon</b>',headline:'',url:'https://example.com/p1',profileUrl:'',postedAt:Date.now()},...over});
const opts={resendKey:'rk_test',from:'Offlist <digest@offlist.work>',siteOrigin:'https://offlist.work'};

test('DigestStore keeps email/locale and lists only active monthly subscribers, deduped',async t=>{
 const {access,digest}=fixture(t);const now=Date.now();
 await monthGrant(access,'g-sub','sub',now+durationMs('month'));await digest.upsert('sub','sub@example.com','de');
 await access.createGrant({id:'g-week',userId:'weekly',plan:'week',mode:'jobs',roleScope:['Recruiter'],source:'paypal_order',referenceId:'O-w',startedAt:now,expiresAt:now+durationMs('week')});await digest.upsert('weekly','w@example.com','fr');
 await monthGrant(access,'g-exp','expired',now-1000);await digest.upsert('expired','e@example.com','en-ca');
 await access.createPending({id:'g-pend',userId:'pending',plan:'month',mode:'jobs',roleScope:['Recruiter'],source:'paypal_subscription',referenceId:'I-p'});await digest.upsert('pending','p@example.com','pt-br');
 await monthGrant(access,'g-m1','multi',now+10*86400000);await monthGrant(access,'g-m2','multi',now+20*86400000);await digest.upsert('multi','m@example.com','en-ca');
 await digest.upsert('sub','new@example.com','fr');
 const subs=await digest.subscribers();
 assert.deepEqual(subs.map(s=>s.user_id).sort(),['multi','sub']);
 const sub=subs.find(s=>s.user_id==='sub');assert.equal(sub.email,'new@example.com');assert.equal(sub.locale,'fr');
 const multi=subs.find(s=>s.user_id==='multi');assert.ok(multi.expires_at>=now+20*86400000-1000);
});

test('subscribers aggregate every active mode per user',async t=>{
 const {access,digest}=fixture(t);const now=Date.now();
 await access.createGrant({id:'gj',userId:'mm',plan:'month',mode:'jobs',roleScope:['Recruiter'],source:'paypal_subscription',referenceId:'I-j',startedAt:now,expiresAt:now+durationMs('month')});
 await access.createGrant({id:'gh',userId:'mm',plan:'month',mode:'hr',roleScope:['Recruiter'],source:'paypal_subscription',referenceId:'I-h',startedAt:now,expiresAt:now+durationMs('month')});
 await digest.upsert('mm','mm@example.com','en-ca');
 const mm=(await digest.subscribers()).find(s=>s.user_id==='mm');
 assert.deepEqual([...mm.modes].sort(),['hr','jobs']);
});

test('digestHtml localizes every locale, escapes content and links to the account board',()=>{
 const expect={'en-ca':['New jobs on your radar','Open board'],'de':['Neue Jobs auf Ihrem Radar','Board öffnen'],'fr':['Nouveaux emplois sur votre radar','Ouvrir le tableau'],'pt-br':['Novas vagas no seu radar','Abrir quadro']};
 for(const locale of Object.keys(expect)){
  const html=digestHtml([item()],locale,'https://offlist.work');
  for(const phrase of expect[locale])assert.ok(html.includes(phrase),locale+' missing '+phrase);
  assert.ok(html.includes('https://offlist.work/'+locale+'/account'));
  assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&quot;now&quot;'));assert.ok(html.includes('&amp;'));
 }
 assert.ok(digestHtml([item()],'ru','https://offlist.work').includes('Новые вакансии на вашем радаре'));
});

test('sendDigestEmail posts a localized message to Resend and guards missing config',async t=>{
 let captured=null,calls=0;
 t.mock.method(globalThis,'fetch',async(url,options)=>{calls++;captured={url:String(url),options};return new Response(JSON.stringify({id:'email-1'}),{status:200});});
 const ok=await sendDigestEmail('sub@example.com',[item()],'de',opts);
 assert.equal(ok,true);assert.equal(calls,1);assert.equal(captured.url,'https://api.resend.com/emails');
 assert.equal(captured.options.headers.Authorization,'Bearer rk_test');
 const body=JSON.parse(captured.options.body);
 assert.equal(body.from,opts.from);assert.deepEqual(body.to,['sub@example.com']);assert.equal(body.subject,'Ihr wöchentlicher Job-Digest');
 assert.ok(body.html.includes('Neue Jobs auf Ihrem Radar'));assert.ok(!body.html.includes('rk_test'));
 assert.equal(await sendDigestEmail('sub@example.com',[item()],'de',{...opts,resendKey:''}),false);
 assert.equal(await sendDigestEmail('sub@example.com',[item()],'de',{...opts,from:''}),false);
 assert.equal(await sendDigestEmail('',[item()],'de',opts),false);
 assert.equal(calls,1);
});

test('runDigest emails only fresh posts, marks sent, then skips the duplicate run',async t=>{
 const {db,access,board,digest,searches}=fixture(t);const now=Date.now();
 await monthGrant(access,'g-sub','sub',now+durationMs('month'));await digest.upsert('sub','sub@example.com','de');
 await board.add('sub',{postId:'old',mode:'jobs',post:{id:'old',author:'Old',text:'OLD-POST-ALREADY-SEEN',headline:'',url:'',profileUrl:'',postedAt:now},firstSeenAt:1});
 await digest.markSent('sub',1000);
 await seedSearch(searches,'sub',5);
 let emails=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);if(u==='https://api.resend.com/emails'){emails.push(JSON.parse(options.body));return new Response('{}',{status:200});}throw new Error('unexpected fetch '+u);});
 const r1=await runDigest(db,opts);
 assert.deepEqual(r1,{users:1,sent:1,skipped:0});assert.equal(emails.length,1);
 assert.deepEqual(emails[0].to,['sub@example.com']);
 assert.ok(emails[0].html.includes('We are hiring a recruiter 0'));assert.ok(!emails[0].html.includes('OLD-POST-ALREADY-SEEN'));
 const after=(await digest.subscribers()).find(s=>s.user_id==='sub');assert.ok(after.last_sent_at>1000);
 const r2=await runDigest(db,opts);
 assert.deepEqual(r2,{users:1,sent:0,skipped:1});assert.equal(emails.length,1);
});

test('runDigest skips a subscriber with no email and sends nothing',async t=>{
 const {db,access,digest,searches}=fixture(t);const now=Date.now();
 await monthGrant(access,'g-sub','sub',now+durationMs('month'));await digest.upsert('sub','','en-ca');
 await seedSearch(searches,'sub',3);
 let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;return new Response('{}',{status:200});});
 const r=await runDigest(db,opts);
 assert.deepEqual(r,{users:1,sent:0,skipped:1});assert.equal(calls,0);
});