import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeReddit,redditPage,safeRedditUrl} from '../lib/reddit.ts';
import {redditQueries} from '../lib/reddit-query.ts';
import {searchTerms} from '../lib/roles.ts';
import {assess} from '../lib/posts.ts';
import {signJob,readJob,validSearchInput} from '../lib/apify.ts';
import {sourceViewKey} from '../lib/source-views.ts';
import {SearchStore} from '../lib/search-store.ts';
import {periodOptions,inSearchPeriod} from '../lib/search-period.ts';
import {actorInput} from '../lib/apify.ts';
const input={role:'Product Designer',aliases:'',language:'en',mode:'freelance',source:'reddit',days:7,location:'',hrOnly:false,hiringOnly:false,remote:false};
const row=(id='abc',extra={})=>({id,title:'[Hiring] Product Designer',selftext:'Need someone to redesign checkout screens. Send a quote.',author:'client',subreddit:'DesignJobs',link_flair_text:'For Hire',created_utc:Date.now()/1000,permalink:'/r/DesignJobs/comments/'+id+'/example/',...extra});
test('freelance supports exactly7and14days and applies an exact14day cutoff for both providers',()=>{
 assert.deepEqual(periodOptions('freelance'),[7,14]);assert.deepEqual(periodOptions('jobs'),[1,7,30,0]);
 for(const source of ['linkedin','reddit']){assert.ok(validSearchInput({...input,source,days:7}));assert.ok(validSearchInput({...input,source,days:14}));for(const days of [0,1,30])assert.equal(validSearchInput({...input,source,days}),false);}
 assert.equal(actorInput({...input,source:'linkedin',days:14}).postedLimit,'month');
 const now=Date.now();assert.ok(inSearchPeriod(now-8*86400000,14,now));assert.equal(inSearchPeriod(now-8*86400000,7,now),false);assert.equal(inSearchPeriod(now-15*86400000,14,now),false);assert.equal(inSearchPeriod(null,14,now),false);
});
test('Reddit keeps titles, body, parent text and misleading flair without trusting external destinations',()=>{
 const [p]=normalizeReddit([row('abc',{url:'https://evil.example/',crosspost_parent_list:[{selftext:'A paid two-week Figma assignment.'}]}),row()]);
 assert.equal(p.source,'reddit');assert.equal(p.id,'reddit-abc');assert.equal(p.author,'u/client');assert.equal(p.subreddit,'DesignJobs');assert.equal(p.flair,'For Hire');
 assert.match(p.text,/Hiring/);assert.match(p.text,/two-week/);assert.match(p.url,/^https:\/\/www.reddit.com\/r\/DesignJobs/);assert.ok(!p.url.includes('evil'));
 assert.equal(normalizeReddit([row(),row()]).length,1);assert.ok(assess(p,input));
 assert.equal(safeRedditUrl('javascript:alert(1)'), '');assert.equal(safeRedditUrl('https://reddit.com.evil.example/x'),'');
 assert.ok(normalizeReddit([row('gone',{selftext:'[deleted]'})])[0].text.includes('[deleted]'));
});
test('source filter cannot mix LinkedIn and Reddit and legacy posts remain LinkedIn',()=>{
 const [p]=normalizeReddit([row()]);assert.equal(assess(p,{...input,source:'linkedin'}),null);
 const legacy={...p,source:undefined};assert.equal(assess(legacy,input),null);
 assert.ok(assess(legacy,{...input,source:'linkedin'}));
 assert.ok(validSearchInput(input));assert.equal(validSearchInput({...input,source:'both'}),false);
});
test('all planned role titles get broad Reddit searches without mandatory hiring terms',()=>{
 const q=redditQueries(input),titles=searchTerms(input.role,input.aliases,input.language);
 for(const title of titles)assert.ok(q.includes(title.includes(' ')?'"'+title+'"':title));
 assert.ok(q.some(s=>s.includes(' AND ')));assert.ok(q.some(s=>!s.includes('hiring')));
});
test('source view cache keys invalidate a changed query but allow switching sources',()=>{
 assert.equal(sourceViewKey(input,'en'),sourceViewKey({...input,source:'linkedin'},'en'));
 for(const changed of [{role:'Developer'},{days:30},{mode:'jobs'},{aliases:'UX specialist'},{remote:true},{location:'Canada'}])assert.notEqual(sourceViewKey(input,'en'),sourceViewKey({...input,...changed},'en'));
 assert.notEqual(sourceViewKey(input,'en'),sourceViewKey(input,'de-en'));
});
test('Reddit page cursors are signed, owner bound, source aware and reject invalid cursors',async()=>{
 const job={runId:'reddit',source:'reddit',reddit:{queryIndex:1,after:'t3_abc'},queries:['designer','ux'],key:'fingerprint',userId:'owner',expires:2000,offset:100};
 const signed=await signJob(job,'test-only-secret');assert.deepEqual(await readJob(signed,'test-only-secret','owner',1000),job);
 assert.equal(await readJob(signed,'test-only-secret','other',1000),null);assert.equal(await readJob(signed,'wrong','owner',1000),null);assert.equal(await readJob(signed,'test-only-secret','owner',3000),null);
 for(const reddit of [{queryIndex:9},{queryIndex:0,after:'https://evil.example'}])assert.equal(await readJob(await signJob({...job,reddit},'test-only-secret'),'test-only-secret','owner',1000),null);
});
test('OAuth credentials stay in headers and every returned page is read beyond20 and100 posts',async t=>{
 const pages=[100,100,25];let auths=0;const cursors=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(options.redirect,'manual','edge runtime must reject redirects through status without following credentials');
  assert.ok(!String(url).includes('test-reddit-secret'));
  if(String(url).includes('/access_token')){auths++;assert.ok(options.headers.Authorization.startsWith('Basic '));assert.equal(options.body.get('grant_type'),'client_credentials');return Response.json({access_token:'test-token',expires_in:3600});}
  const u=new URL(url),after=u.searchParams.get('after');cursors.push(after);assert.equal(u.searchParams.get('limit'),'100');assert.equal(u.searchParams.get('restrict_sr'),'false');assert.equal(u.searchParams.get('t'),'week');assert.equal(options.headers.Authorization,'Bearer test-token');
  const i=after?Number(after.split('_')[1]):0;return Response.json({data:{after:i<2?'t3_'+(i+1):null,children:Array.from({length:pages[i]},(_,j)=>({kind:'t3',data:row('p'+i+'x'+j)}))}});
 });
 let after,received=[];do{const page=await redditPage('designer',7,after,{clientId:'test-page-client',secret:'test-reddit-secret'});received.push(...page.posts);after=page.after;}while(after);
 assert.equal(received.length,225);assert.equal(auths,1);assert.deepEqual(cursors,[null,'t3_1','t3_2']);
});
test('unseen removes repeated Reddit search hits before paid analysis and scopes IDs to the search',async()=>{
 const binds=[];const db={prepare(sql){return {bind(...args){binds.push(args);return {async all(){assert.match(sql,/search_id=\?/);return {results:args.slice(1).filter(id=>id==='reddit-seen').map(post_id=>({post_id}))};}};}};}};
 const store=new SearchStore(db),posts=Array.from({length:105},(_,i)=>({id:i===3?'reddit-seen':'reddit-'+i}));
 const fresh=await store.unseen('owner-search',posts);assert.equal(fresh.length,104);assert.ok(binds.every(a=>a[0]==='owner-search'&&a.length<=81));
});
test('rate-limit and access failures remain explicit and never fall back to fake posts',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response('{}',{status:429}));
 await assert.rejects(()=>redditPage('designer',7,undefined,{clientId:'test-limited',secret:'secret'}),/ограничил/);
});

test('OAuth and search redirects fail without forwarding credentials to a redirect destination',async t=>{
 let calls=0,redirectToken=true;
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  calls++;assert.equal(options.redirect,'manual');
  if(!redirectToken&&String(url).includes('/access_token'))return Response.json({access_token:'redirect-test-token',expires_in:3600});
  return new Response(null,{status:302,headers:{Location:'https://other.example/'}});
 });
 await assert.rejects(()=>redditPage('artist',14,undefined,{clientId:'redirect-token-client',secret:'secret'}),/HTTP 302/);assert.equal(calls,1);
 redirectToken=false;calls=0;
 await assert.rejects(()=>redditPage('artist',14,undefined,{clientId:'redirect-search-client',secret:'secret'}),/HTTP 302/);assert.equal(calls,2);
});
