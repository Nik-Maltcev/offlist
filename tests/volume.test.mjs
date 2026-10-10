import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePosts} from '../lib/deepseek.ts';
import {mergePosts,queries,assess} from '../lib/posts.ts';
const role='Product Manager';
const make=id=>({id:String(id),text:'We are hiring a Product Manager. Message us. '+id,author:'Founder',headline:'Founder',url:'',profileUrl:'',postedAt:Date.now(),searchRole:role});
test('analyzes all 500 posts with bounded concurrency and preserves a late valid opportunity',async t=>{
 let active=0,peak=0,calls=0;
 t.mock.method(globalThis,'fetch',async(_url,options)=>{
  active++;peak=Math.max(peak,active);calls++;
  const payload=JSON.parse(JSON.parse(options.body).messages[1].content);
  await new Promise(resolve=>setTimeout(resolve,1));active--;
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({posts:payload.posts.map(p=>({index:p.index,relevance:'match',relevanceConfidence:.95,roleEvidence:'Product Manager',kind:'hiring',confidence:.95,evidence:'We are hiring',reason:'Ищут продакт-менеджера'}))})}}],usage:{prompt_tokens:1,completion_tokens:1}}));
 });
 const result=await analyzePosts(Array.from({length:500},(_,id)=>make(id)),role,'test-only-secret');
 assert.equal(result.posts.length,500);assert.equal(calls,25);assert.ok(peak<=4);assert.ok(!result.warning);
 assert.equal(assess(result.posts[499],{role,aliases:'',location:'',days:7,remote:false,hrOnly:false,hiringOnly:true})?.isHiring,true);
});
test('merges every results page without overwriting previous pages or retaining duplicates',()=>{
 let received=[];
 for(let start=0;start<500;start+=100)received=mergePosts(received,Array.from({length:100},(_,i)=>make(start+i)));
 received=mergePosts(received,[make(0),make(499)]);
 assert.equal(received.length,500);assert.equal(received[0].id,'0');assert.equal(received[499].id,'499');
});
test('focused queries stay within the provider limit of five boolean operators',()=>{
 for(const role of ['Продакт менеджер','Product Designer'])for(const q of queries({role,aliases:''},'both'))assert.ok((q.match(/\b(?:AND|OR|NOT)\b/g)??[]).length<=5,q);
});
