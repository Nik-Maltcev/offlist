import test from 'node:test';
import assert from 'node:assert/strict';
import {assess,queries} from '../lib/posts.ts';
import {parseAnalyses,analyzePosts} from '../lib/deepseek.ts';
import {actorInput,validSearchInput,MAX_POSTS_PER_QUERY} from '../lib/apify.ts';
const now=Date.now(),f={role:'Product Designer',aliases:'',location:'',days:7,remote:false,hrOnly:false,hiringOnly:false,mode:'freelance'};
const post=text=>({id:'project',author:'Example',headline:'Founder',text,url:'',profileUrl:'',postedAt:now,searchRole:f.role});
const parsed=(p,extra={})=>({...p,analysis:parseAnalyses([{index:0,kind:'hiring',confidence:.95,relevance:'match',relevanceConfidence:.95,evidence:p.text,roleEvidence:p.text,engagement:'project',engagementConfidence:.95,engagementEvidence:p.text,...extra}],[p],f.role)[0]});
test('freelance retrieval adds project terms and retains broad queries within provider limits',()=>{
 assert.deepEqual(queries({...f,role:''},'en'),[]);
 for(const language of ['en','de-en','fr-en','both','ru']){
  const input={...f,language,days:30},q=queries(input,language);
  assert.ok(q.length<=6&&q.length>=5);assert.equal(q[0],f.role);
  assert.ok(q.filter(x=>!x.includes(' AND ')).length>=2);
  for(const query of q)assert.ok((query.match(/\b(?:AND|OR|NOT)\b/g)??[]).length<=5);
  assert.equal(actorInput(input).maxPosts,MAX_POSTS_PER_QUERY);assert.equal(MAX_POSTS_PER_QUERY,500);
  assert.ok(validSearchInput(input));
 }
 assert.equal(validSearchInput({...f,language:'en',mode:'invented'}),false);
 assert.notDeepEqual(queries(f,'en'),queries({...f,mode:'jobs'},'en'));
});
test('permanent work, remote work and company projects do not become freelance opportunities',()=>{
 for(const text of ['We are hiring a Product Designer. Remote. Permanent salaried role.','Product Designer wanted to work on exciting company projects.'])assert.equal(assess(post(text),f,now),null);
 const p=post('Permanent Product Designer, alongside our freelance developer.');
 assert.equal(assess(parsed(p,{engagement:'employment'}),f,now),null);
 assert.ok(assess(post('We are hiring a Product Designer. Remote.'),{...f,mode:'jobs'},now));
});
test('scoped briefs and nonstandard semantic invitations survive without the word freelance',()=>{
 const p=post('Product Designer: can you turn these five checkout screens into a Figma prototype before launch? Send a quote.');
 const accepted=assess(parsed(p),f,now);assert.equal(accepted?.projectStatus,'confirmed');assert.equal(accepted?.isHiring,true);
 const raw=post('We need a Product Designer to redesign five checkout screens. Send a quote.');
 assert.equal(assess(raw,f,now)?.projectStatus,'review');
});
test('service advertising and requests for clients are excluded in all supported languages',()=>{
 for(const text of ['I am a freelance Product Designer looking for new clients.','Product Designer: я беру заказы и ищу клиентов.','Product Designer: je suis designer freelance et je recherche des clients.','Product Designer: Ich bin freiberuflicher Designer und suche neue Aufträge.'])assert.equal(assess(post(text),f,now),null);
 const p=post('Product Designer available for projects.');assert.equal(assess(parsed(p,{kind:'seeking'}),f,now),null);
});
test('wrong-role project terms and invented engagement evidence do not create confirmed badges',()=>{
 const p=post('Product Designer permanent; freelance developer wanted.');
 assert.equal(assess(parsed(p,{relevance:'different'}),f,now),null);
 const invalid=parsed(p,{engagementEvidence:'invented project quote'});assert.equal(invalid.analysis.engagementEvidence,'');assert.notEqual(assess(invalid,f,now)?.projectStatus,'confirmed');
 const legacy=parsed(p,{engagement:undefined,engagementConfidence:NaN});assert.equal(legacy.analysis.engagement,'uncertain');assert.equal(legacy.analysis.engagementConfidence,0);
});
test('uncertain articles, startup product descriptions and other roles cannot supply project context',()=>{
 for(const [text,evidence,relevance] of [
  ['Кейс подрядчика — ваша кухня в открытом доступе. Почему бренд не должен становиться его рекламой.','Кейс подрядчика','uncertain'],
  ['Product Designer wanted for our startup. Our app lists freelance shifts. We seek people for our startup.','We seek people for our startup.','match'],
  ['Freelance video editor. Senior Unity Developer at another company.','Senior Unity Developer','match']
 ]){const p=post(text);assert.equal(assess(parsed(p,{kind:'uncertain',engagement:'uncertain',engagementConfidence:.4,engagementEvidence:evidence,relevance}),f,now),null);}
 const p=post('We need a Product Designer for a freelance assignment. Exact scope to follow.');
 assert.equal(assess(parsed(p,{engagement:'uncertain',engagementConfidence:.5,engagementEvidence:'freelance assignment'}),f,now)?.projectStatus,'review');
});
test('explicit unpaid assignments are excluded without treating an unstated budget as unpaid',()=>{
 const p=post('Product Designer for an unpaid volunteer project.');assert.equal(assess(parsed(p,{engagement:'unpaid'}),f,now),null);
 const paidUnknown=post('Product Designer for a freelance project. Send your proposal.');assert.ok(assess(parsed(paidUnknown),f,now));
});
test('the semantic provider reviews the requested occupation and project format independently',async t=>{
 t.mock.method(globalThis,'fetch',async(_url,options)=>{
  const request=JSON.parse(options.body);assert.match(request.messages[0].content,/THE REQUESTED OCCUPATION/);assert.match(request.messages[0].content,/Self-promotion/);
  assert.ok(request.max_tokens<=4096);const {posts}=JSON.parse(request.messages[1].content);assert.ok(posts.length<=12);
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({posts:posts.map(p=>({index:p.index,kind:'hiring',confidence:.95,relevance:'match',relevanceConfidence:.95,roleEvidence:'Product Designer',evidence:'send a quote',engagement:'project',engagementConfidence:.95,engagementEvidence:'three-week brief',reason:'A client seeks design support for a scoped brief.'}))})}}]}));
 });
 const result=await analyzePosts([post('Product Designer for a three-week brief; send a quote.')],f.role,'test-only-secret','en-ca','freelance');
 assert.equal(assess(result.posts[0],f,now)?.projectStatus,'confirmed');
});
