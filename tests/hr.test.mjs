import test from 'node:test';
import assert from 'node:assert/strict';
import {assess,queries} from '../lib/posts.ts';
import {analyzePosts,parseAnalyses,validatedAliases} from '../lib/deepseek.ts';
import {actorInput,validSearchInput,readJob,signJob} from '../lib/apify.ts';
import {normalizeThreads,threadsInput,threadsQueries} from '../lib/threads.ts';
const now=Date.now();
const filters={role:'Accountant',aliases:'бухгалтер,Comptable,Buchhalter',days:7,location:'',remote:false,hrOnly:false,hiringOnly:false,mode:'hr',language:'ru',source:'threads'};
const post=text=>({id:'threads:1',source:'threads',text,author:'Example',headline:'',url:'https://www.threads.com/@example/post/abc',profileUrl:'https://www.threads.com/@example',postedAt:now,searchRole:'Accountant'});
function analyzed(text,kind,language='ru',roleEvidence='бухгалтер'){
 const p=post(text);p.analysis=parseAnalyses([{index:0,kind,confidence:.96,evidence:text,roleEvidence,relevance:'match',relevanceConfidence:.96,language,reason:'Проверка'}],[p],filters.role)[0];return p;
}
test('HR supports Russian end to end and preserves broad retrieval alongside varied availability phrases',()=>{
 for(const language of ['en','de','fr','ru']){
  assert.ok(validSearchInput({...filters,source:'linkedin',language,locale:'en-ca'}));
  assert.ok(validSearchInput({...filters,source:'threads',language,locale:'en-ca'}));
  const q=queries(filters,language);assert.ok(q.length>2&&q.length<=6);assert.ok(!q[0].includes(' AND '));
 }
 const q=queries(filters,'ru').join(' ');assert.match(q,/ищу работу/);assert.match(q,/беру проекты/);assert.match(q,/открыт к предложениям/);
 assert.equal(validSearchInput({...filters,source:'reddit'}),false);
 assert.equal(validSearchInput({...filters,days:0}),false);
 assert.equal(actorInput(filters).sortBy,'relevance');assert.equal(actorInput(filters).postedLimit,'week');assert.equal(actorInput({...filters,mode:'jobs'}).sortBy,'date');
 assert.deepEqual(validatedAliases(['Accountant','Главный бухгалтер','Chief Accountant'],'Бухгалтер'),['Accountant']);
});
test('semantic personal availability is accepted without a mandatory exact phrase, while employer/advice/closed posts are excluded',()=>{
 const text='Я бухгалтер. Освободилось время для сопровождения ещё двух ИП, пишите в личку.';
 const result=assess(analyzed(text,'seeking'),filters,now);assert.equal(result.candidateStatus,'confirmed');
 assert.ok(assess(analyzed('Я бухгалтер. Хочу следующую главу в своей карьере.','uncertain'),filters,now));
 for(const [kind,text] of [['hiring','Я бухгалтер и руководитель: мы ищем сотрудника в команду.'],['discussion','Я бухгалтер, расскажу как найти первую работу.'],['closed','Я бухгалтер. Наконец нашла работу, больше не ищу.']])assert.equal(assess(analyzed(text,kind),filters,now),null);
 assert.equal(assess({...analyzed(text,'seeking'),postedAt:now-8*86400000},filters,now),null);
});
test('HR checks the author occupation and actual post language; uncertain failures remain for review without confirmed badge',()=>{
 const text='Je suis comptable, disponible pour de nouvelles missions.';
 const p=analyzed(text,'seeking','fr','comptable');assert.equal(assess(p,filters,now),null);assert.ok(assess(p,{...filters,language:'fr'},now));
 const wrong=analyzed('Я маркетолог, работаю с бухгалтером. Ищу новую команду.','seeking');wrong.analysis={...wrong.analysis,relevance:'different',roleEvidence:'Я маркетолог',relevanceConfidence:.95};assert.equal(assess(wrong,filters,now),null);
 const bad=analyzed('Я бухгалтер, готова обсудить предложения.','seeking');bad.analysis=parseAnalyses([{index:0,kind:'seeking',confidence:.99,relevance:'match',relevanceConfidence:.99,evidence:'несуществующая цитата',roleEvidence:'invented'}],[bad],filters.role)[0];
 assert.equal(assess(bad,filters,now),null);assert.equal(assess(bad,{...filters,hiringOnly:true},now),null);
 const ambiguous=analyzed('Я бухгалтер. Год назад нашла работу, а сейчас готова к следующему шагу.','uncertain');assert.ok(assess(ambiguous,filters,now));
 const agency=analyzed('Я бухгалтер. Наша команда берёт клиентов на обслуживание.','seeking');agency.analysis.authorType='organization';assert.equal(assess(agency,filters,now),null);
 const company={...analyzed('Мы бухгалтеры, открыты к проектам.','seeking'),source:'linkedin',profileUrl:'https://www.linkedin.com/company/accounting-llc'};assert.equal(assess(company,{...filters,source:'linkedin'},now),null);
 const mixed=analyzed(text,'seeking','mixed','comptable');mixed.analysis.languages=['fr','en'];assert.equal(assess(mixed,filters,now),null);
});
test('HR does not charge unrelated retrieval hits or AI failures as matching candidates, while retrying analysis once',async t=>{
 const unrelated=post('A beautiful sunny day.');assert.equal(assess(unrelated,filters,now),null);
 const failed={...post('Я бухгалтер. Ищу работу.'),analysisStatus:'failed'};assert.equal(assess(failed,filters,now),null);
 let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;if(calls===1)throw new Error('Network connection lost');return Response.json({choices:[{message:{content:JSON.stringify({posts:[{index:0,kind:'seeking',confidence:.95,evidence:'Ищу работу',roleEvidence:'бухгалтер',relevance:'match',relevanceConfidence:.95,language:'ru',authorType:'individual',reason:'Личный поиск работы'}]})}}]});});
 const result=await analyzePosts([post('Я бухгалтер. Ищу работу.')],'Accountant','test-secret','en-ca','hr','ru');assert.equal(calls,2);assert.equal(result.posts[0].analysisStatus,'complete');assert.equal(result.warning,undefined);
});
test('HR semantic API evaluates author availability and Russian language rather than hired role',async t=>{
 let body;t.mock.method(globalThis,'fetch',async(_url,options)=>{body=JSON.parse(options.body);return Response.json({choices:[{message:{content:JSON.stringify({posts:[{index:0,kind:'seeking',confidence:.95,evidence:'Беру проекты',roleEvidence:'бухгалтер',relevance:'match',relevanceConfidence:.95,language:'ru',reason:'Бухгалтер принимает проекты'}]})}}]});});
 const result=await analyzePosts([post('Я бухгалтер. Беру проекты.')],'Accountant','test-secret','en-ca','hr','ru');
 assert.match(body.messages[0].content,/THE AUTHOR/);assert.match(body.messages[0].content,/exact phrases/i);assert.equal(JSON.parse(body.messages[1].content).requestedLanguage,'ru');assert.equal(result.posts[0].analysis.language,'ru');
});
test('Threads natural searches, URLs, timestamps and coverage rows stay distinct from LinkedIn',async()=>{
 const input=threadsInput(filters,['бухгалтер'],now);assert.equal(input.requireKeywordInText,false);assert.equal(input.maxPostsPerQuery,5000);assert.equal(input.dropUnknownLanguage,false);
 assert.deepEqual(input.proxyConfiguration.apifyProxyGroups,['RESIDENTIAL']);
 assert.ok(threadsQueries(filters).every(q=>!q.includes(' AND ')&&!q.includes(' OR ')));
 const raw={type:'post',postId:'123',text:'Бухгалтер. Беру проекты.',url:'https://www.threads.com/@person/post/code',authorUrl:'https://www.threads.com/@person',postedAtUnix:Math.floor(now/1000)};
 const p=normalizeThreads([raw,raw,{...raw,type:'coverage'},{...raw,url:'https://threads.com.evil.test/@x/post/a'}]);assert.equal(p.length,1);assert.equal(p[0].source,'threads');assert.equal(p[0].id,'threads:123');assert.ok(Math.abs(p[0].postedAt-now)<1000);
 const job={runId:'12345678901234567',source:'threads',queries:['бухгалтер'],key:'hr-search',userId:'u',expires:now+60000};const token=await signJob(job,'secret');assert.equal((await readJob(token,'secret','u',now)).source,'threads');assert.equal(await readJob(token,'secret','other',now),null);
});
