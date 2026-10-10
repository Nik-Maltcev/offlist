import test from 'node:test';
import assert from 'node:assert/strict';
import {automaticAliases,matchesTerm} from '../lib/roles.ts';
import {queries,assess} from '../lib/posts.ts';
import {analyzePosts,parseAnalyses,validatedAliases,rolePlan} from '../lib/deepseek.ts';
const now=Date.now();
const filters={role:'Product Designer',aliases:'',location:'',days:7,remote:false,hrOnly:false,hiringOnly:false};
const post={id:'1',text:'A seat on our product design team is waiting for someone who can own discovery. Send portfolios.',author:'Founder',headline:'Founder',url:'',profileUrl:'',postedAt:now,searchRole:filters.role};

test('queries cover both languages without demanding conventional hiring words',()=>{
 const generated=queries(filters,'both');
 assert.ok(generated.includes('Product Designer'));
 assert.ok(generated.includes('"продуктовый дизайнер"'));
 assert.ok(generated.filter(q=>!/ищем|hiring|вакансия|join our team/i.test(q)).length>=4);
 assert.ok(generated.length<=6);
 assert.ok(automaticAliases('бухгалтер').includes('Accountant'));
 assert.ok(automaticAliases('senior product designer').includes('продуктовый дизайнер'));
});
test('role matching handles declension, plurals and punctuation without Java/JavaScript confusion',()=>{
 assert.ok(matchesTerm('Нужен опыт продуктового дизайнера.','продуктовый дизайнер'));
 assert.ok(matchesTerm('Two product designers.','Product Designer'));
 assert.ok(matchesTerm('Python. Join us.','Python'));
 assert.ok(matchesTerm('A .NET developer',' .NET'));
 assert.equal(matchesTerm('JavaScript engineer','Java'),false);
});
test('unusual wording and uncertain meaning stay visible in default mode',()=>{
 assert.ok(assess(post,filters,now));
 assert.equal(assess(post,{...filters,hiringOnly:true},now),null);
 const uncertain={...post,analysis:{role:filters.role,kind:'uncertain',confidence:0.2,evidence:'',reason:'Неявное приглашение'}};
 assert.ok(assess(uncertain,filters,now));
 assert.equal(assess(post,{...filters,role:'Lawyer'},now),null);
});
test('semantic hiring survives strict mode even without keyword match',()=>{
 const semantic={...post,analysis:{role:filters.role,kind:'hiring',confidence:0.95,evidence:'Send portfolios.',relevance:'match',relevanceConfidence:0.95,roleEvidence:'product design team',reason:'Команда приглашает прислать портфолио'}};
 const result=assess(semantic,{...filters,hiringOnly:true},now);
 assert.ok(result?.isHiring);assert.ok(result.reasons.some(reason=>reason.includes('по смыслу')));
});
test('bad or missing model classifications cannot hide posts',()=>{
 const parsed=parseAnalyses([{index:0,kind:'closed',confidence:10,evidence:'invented quote',reason:'закрыта'}],[post,{...post,id:'2'}],filters.role);
 assert.equal(parsed[0].confidence,0);assert.equal(parsed[0].evidence,'');assert.equal(parsed[1].kind,'uncertain');
 assert.ok(assess({...post,analysis:parsed[0]},filters,now));
});
test('synonym validation removes hallucinated seniority and refuses malformed lists',()=>{
 assert.deepEqual(validatedAliases(['Product Design Lead','продуктовый дизайнер','продуктовый дизайнер','<script>',123],filters.role),['продуктовый дизайнер']);
 assert.throws(()=>validatedAliases('not a list',filters.role));
});
test('DeepSeek outages retain original posts and provide a visible warning',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response('{}',{status:402}));
 const result=await analyzePosts([post],filters.role,'test-only-secret');
 assert.deepEqual(result.posts,[post]);assert.match(result.warning,/Баланс DeepSeek/);
 const fallback=await rolePlan('rare test occupation', 'test-only-secret');
 assert.equal(fallback.source,'dictionary');assert.match(fallback.warning,/Баланс DeepSeek/);
});
test('semantic provider contract returns usable evidence and keeps credentials in headers',async t=>{
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(url,'https://api.deepseek.com/chat/completions');
  assert.equal(options.headers.Authorization,'Bearer test-only-secret');
  const request=JSON.parse(options.body);
  assert.equal(request.response_format.type,'json_object');assert.equal(request.thinking.type,'disabled');
  assert.ok(request.max_tokens<=4096);
  assert.ok(request.messages[0].content.includes('TWO separate questions'));
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({posts:[{index:0,kind:'hiring',confidence:0.9,relevance:'match',relevanceConfidence:0.95,roleEvidence:'product design team',evidence:'Send portfolios.',reason:'Команда зовёт специалиста'}]})}}],usage:{prompt_tokens:10,completion_tokens:20}}));
 });
 const result=await analyzePosts([post],filters.role,'test-only-secret');
 assert.equal(result.posts[0].analysis.kind,'hiring');assert.equal(result.posts[0].analysis.evidence,'Send portfolios.');
 assert.deepEqual(result.usage,{promptTokens:10,completionTokens:20});assert.ok(!result.warning);
});
