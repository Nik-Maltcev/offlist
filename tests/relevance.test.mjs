import test from 'node:test';
import assert from 'node:assert/strict';
import {assess,queries} from '../lib/posts.ts';
import {parseAnalyses,analyzePosts,verifiedQuote} from '../lib/deepseek.ts';
const now=Date.now(),filters={role:'Продакт менеджер',aliases:'',location:'',days:7,remote:false,hrOnly:false,hiringOnly:false};
const make=(text,analysis)=>({id:'p',text,author:'Recruiter',headline:'Talent Acquisition',url:'',profileUrl:'',postedAt:now,searchRole:filters.role,analysis});
const analysis=(kind,relevance,evidence,roleEvidence=evidence)=>({role:filters.role,kind,relevance,confidence:.95,relevanceConfidence:.95,evidence,roleEvidence,reason:'Проверка смысла'});
test('hiring a different profession is rejected despite recruitment words and retrieval role',()=>{
 for(const role of ['Software Developer III','Marketing Specialist','Project Manager']){
  const text=`We are hiring a ${role}. Collaborate with product managers.`;
  assert.equal(assess(make(text,analysis('hiring','different','We are hiring',role)),filters,now),null);
 }
});
test('blogs, certificates and role announcements are outside the main feed',()=>{
 for(const text of ['A Product Manager should speak to users. My hiring lessons.','Completed Product Owner certification.','Excited to start my new role as Product Manager.']){
  assert.equal(assess(make(text,analysis('discussion','match',text)),filters,now),null);
 }
});
test('missing or uncertain occupation verdict never creates a green hiring badge',()=>{
 const text='We are hiring a developer. Product managers are colleagues.';
 for(const details of [{kind:'hiring',confidence:.95,evidence:'We are hiring'},{...analysis('hiring','uncertain','We are hiring'),relevanceConfidence:.3}]){
  const result=assess(make(text,{role:filters.role,reason:'Неясная роль',...details}),filters,now);
  assert.ok(result);assert.equal(result.isHiring,false);
  assert.equal(assess(make(text,{role:filters.role,reason:'Неясная роль',...details}),{...filters,hiringOnly:true},now),null);
 }
});
test('indirect invitations based on duties survive without a literal job title',()=>{
 const text='Нужен человек, который возьмёт roadmap и discovery продукта. Посоветуйте кого-нибудь, познакомлю с командой.';
 const p=make(text,analysis('hiring','match','Посоветуйте кого-нибудь','roadmap и discovery продукта'));
 assert.equal(assess(p,{...filters,hiringOnly:true},now)?.isHiring,true);
 assert.ok(assess(make(text,analysis('uncertain','uncertain','Посоветуйте кого-нибудь')),filters,now));
});
test('invented role evidence cannot exclude a post or confirm its profession',()=>{
 const p=make('Product Manager: a seat on our team is available.');
 const [parsed]=parseAnalyses([{index:0,...analysis('hiring','match','a seat on our team','invented title')}],[p],filters.role);
 assert.equal(parsed.roleEvidence,'');assert.equal(assess({...p,analysis:parsed},filters,now)?.isHiring,false);
 const [different]=parseAnalyses([{index:0,...analysis('hiring','different','a seat on our team','invented title')}],[p],filters.role);
 assert.ok(assess({...p,analysis:different},filters,now));
});
test('quote verification tolerates LinkedIn formatting but rejects different words',()=>{
 assert.equal(verifiedQuote('Clinical Marketing Manager','#ClinicalMarketingManager'),'Clinical Marketing Manager');
 assert.equal(verifiedQuote('Hiring Alert','𝗛𝗶𝗿𝗶𝗻𝗴 𝗔𝗹𝗲𝗿𝘁'),'Hiring Alert');
 assert.equal(verifiedQuote('Product Manager','Project Manager'),'');
 assert.equal(verifiedQuote('Registration is OPEN','Registration is CLOSED'),'');
});
test('an ambiguous repost URL can retain target-role context without author-headline matching',()=>{
 const p={...make('Sharing for my network'),url:'https://www.linkedin.com/posts/example_senior-product-manager-amazon-activity-1'};
 const [parsed]=parseAnalyses([{index:0,...analysis('uncertain','match','Sharing for my network','senior-product-manager-amazon')}],[p],filters.role);
 assert.ok(parsed.roleEvidence);assert.ok(assess({...p,analysis:parsed},filters,now));
 assert.equal(assess({...p,analysis:parsed},filters,now).isHiring,false);
 assert.equal(assess({...p,analysis:{...parsed,kind:'hiring'}},filters,now).isHiring,false);
});
test('translated title phrase and a focused query coexist with broad recall',()=>{
 const q=queries(filters,'both');assert.equal(q[0],filters.role);
 assert.ok(q.includes('"Product Manager"'));assert.ok(q.some(s=>s.includes(' AND ')));assert.ok(q.length<=6);
 const expanded=queries({...filters,aliases:'product manager,product-менеджер,менеджер по продукту,product owner,владелец продукта,product management specialist'},'both');
 assert.ok(expanded.includes('"менеджер по продукту"'));
});
test('model receives a late role opening in long text instead of only the first 2400 characters',async t=>{
 const text='Company updates. '.repeat(250)+'We have a seat for a Product Manager. DM me.';
 t.mock.method(globalThis,'fetch',async(_url,options)=>{
  const request=JSON.parse(options.body),payload=JSON.parse(request.messages[1].content);
  assert.ok(payload.posts[0].text.includes('seat for a Product Manager'));
  assert.equal(payload.posts[0].truncated,false);
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({posts:[{index:0,...analysis('hiring','match','DM me.','Product Manager')}]})}}]}));
 });
 const result=await analyzePosts([make(text)],filters.role,'test-only-secret');
 assert.equal(assess(result.posts[0],{...filters,hiringOnly:true},now)?.isHiring,true);
});
