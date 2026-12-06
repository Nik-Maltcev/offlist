import test from 'node:test';
import assert from 'node:assert/strict';
import {actorInput, validSearchInput, signJob, readJob, apifyFetch, datasetPage} from '../lib/apify.ts';
const input={role:'Designer',aliases:'дизайнер',language:'both',days:7};
test('limits collection and passes selected freshness to Apify',()=>{
 const body=actorInput({...input,aliases:'a,b,c,d,e,f'});
 assert.equal(body.searchQueries.length,6);assert.equal(body.maxPosts,250);
 assert.equal(body.postedLimit,'week');assert.equal(body.sortBy,'date');
 assert.equal(body.scrapeComments,false);assert.equal(body.scrapeReactions,false);
 assert.equal(body.profileScraperMode,'short');
 for(const [days,value] of [[0,'any'],[1,'24h'],[30,'month']])assert.equal(actorInput({...input,days}).postedLimit,value);
 assert.ok(validSearchInput(input));
 for(const value of [null,{...input,days:999},{...input,role:''},{...input,language:'x'}])assert.equal(validSearchInput(value),false);
});
test('reads all 500 dataset records across pages, including records after the old 120 cap',async t=>{
 const rows=Array.from({length:500},(_,id)=>({id,content:'Post '+id}));const offsets=[];
 t.mock.method(globalThis,'fetch',async url=>{
  const u=new URL(url);
  if(u.pathname.endsWith('/items')){const offset=Number(u.searchParams.get('offset')),limit=Number(u.searchParams.get('limit'));offsets.push(offset);return new Response(JSON.stringify(rows.slice(offset,offset+limit)));}
  return new Response(JSON.stringify({data:{itemCount:500}}));
 });
 let offset=0,total;const received=[];
 for(;;){const page=await datasetPage('example',offset,total,'test-only-secret');received.push(...page.rows);offset=page.nextOffset;total=page.total;if(page.done)break;}
 assert.equal(received.length,500);assert.equal(received[499].content,'Post 499');assert.deepEqual(offsets,[0,100,200,300,400,500]);
});
test('lagging dataset metadata cannot truncate a full page or report more processed records than total',async t=>{
 const rows=Array.from({length:130},(_,id)=>({id}));
 t.mock.method(globalThis,'fetch',async url=>{const u=new URL(url);if(!u.pathname.endsWith('/items'))return Response.json({data:{itemCount:90}});const offset=Number(u.searchParams.get('offset'));return Response.json(rows.slice(offset,offset+100));});
 const first=await datasetPage('example',0,undefined,'secret');assert.equal(first.done,false);assert.equal(first.total,100);
 const last=await datasetPage('example',first.nextOffset,first.total,'secret');assert.equal(last.done,true);assert.equal(last.total,130);assert.equal(last.nextOffset,130);assert.equal(first.rows.length+last.rows.length,130);
});
test('an empty page before the dataset ends is reported instead of silently losing posts',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response('[]'));
 await assert.rejects(()=>datasetPage('example',100,500,'test-only-secret'),/пустую страницу/);
});
test('polling token is bound to user, expires and rejects tampering',async()=>{
 const secret='test-only-secret';
 const job={runId:'F8YmlKqdrAkSuTFpo',queries:['дизайнер ищем'],key:'cache',userId:'owner',expires:2000};
 const token=await signJob(job,secret);
 assert.deepEqual(await readJob(token,secret,'owner',1000),job);
 assert.equal(await readJob(token,secret,'other',1000),null);
 assert.equal(await readJob(token,secret,'owner',3000),null);
 assert.equal(await readJob(token+'x',secret,'owner',1000),null);
 assert.equal(await readJob(token,'wrong-secret','owner',1000),null);
});
test('provider failure is surfaced without retrying paid requests',async(t)=>{
 let calls=0;
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  calls++;assert.ok(url.startsWith('https://api.apify.com/v2/'));
  assert.equal(options.headers.get('Authorization'),'Bearer test-only-secret');
  assert.ok(!url.includes('test-only-secret'));
  return new Response('{}',{status:402});
 });
 await assert.rejects(()=>apifyFetch('/acts/test/runs','test-only-secret',{method:'POST',body:'{}'}),/баланс/);
 assert.equal(calls,1);
});
