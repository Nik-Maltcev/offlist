import { getChatGPTUser } from '../../chatgpt-auth';
import { normalize, type Post } from '../../../lib/posts';
import { ACTOR_ID, actorInput, apifyFetch, MAX_RUN_COST_USD, readJob, signJob, validSearchInput, type SearchJob, type ApifyRun } from '../../../lib/apify';
import { rolePlan, analyzePosts, type Usage } from '../../../lib/deepseek';
export const dynamic='force-dynamic';
const ready=()=>Boolean(process.env.APIFY_TOKEN);
type SearchResult={posts:Post[];queries:string[];aliases:string[];planSource:string;warning?:string;costUsd:number;aiUsage:Usage};
const cache=new Map<string,{at:number;data:SearchResult}>();
const pending=new Map<string,{at:number;token:string}>();
const finishing=new Map<string,Promise<SearchResult>>();
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
function error(e:unknown){return json({error:e instanceof Error?e.message:'Не удалось получить посты из Apify.'},502);}
function planInfo(job:SearchJob){return {queries:job.queries,aliases:job.aliases??[],planSource:job.planSource??'dictionary',warning:job.warning};}
async function result(job:SearchJob,token:string){
 const run=(await apifyFetch<{data:ApifyRun}>('/actor-runs/'+job.runId,process.env.APIFY_TOKEN!)).data;
 if(run.actId!==ACTOR_ID)throw new Error('Неизвестный запуск поиска.');
 if(['FAILED','ABORTED','TIMED-OUT'].includes(run.status)){pending.delete(job.key);throw new Error('Поиск Apify завершился с ошибкой. Попробуйте другой запрос.');}
 if(run.status!=='SUCCEEDED')return json({pending:true,job:token,...planInfo(job)},202);
 let work=finishing.get(job.key);
 if(!work){
  work=(async()=>{
   const data=await apifyFetch('/datasets/'+run.defaultDatasetId+'/items?format=json&clean=true&limit=120',process.env.APIFY_TOKEN!);
   const role=job.role??job.queries[0];
   const posts=normalize(data).map(post=>({...post,searchRole:role}));
   const analyzed=await analyzePosts(posts,role,process.env.DEEPSEEK_API_KEY);
   const warning=[job.warning,analyzed.warning].filter(Boolean).join(' ');
   const output:SearchResult={posts:analyzed.posts,...planInfo(job),...(warning?{warning}:{}),costUsd:run.usageTotalUsd,
    aiUsage:{promptTokens:(job.planUsage?.promptTokens??0)+analyzed.usage.promptTokens,completionTokens:(job.planUsage?.completionTokens??0)+analyzed.usage.completionTokens}};
   if(cache.size>=100)cache.delete(cache.keys().next().value!);
   cache.set(job.key,{at:Date.now(),data:output});pending.delete(job.key);return output;
  })();
  finishing.set(job.key,work);
 }
 try{return json({...await work,calls:1,cached:false});}finally{finishing.delete(job.key);}
}
export async function GET(request:Request){
 const token=new URL(request.url).searchParams.get('job');
 if(!token)return json({ready:ready(),provider:'Apify',deepseekReady:Boolean(process.env.DEEPSEEK_API_KEY)});
 if(!ready())return json({error:'Apify пока не подключён.'},503);
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в ChatGPT для использования поиска.'},401);
 const job=await readJob(token,process.env.APIFY_TOKEN!,user.userId);
 if(!job)return json({error:'Поиск устарел. Запустите новый поиск.'},400);
 try {const old=cache.get(job.key);if(old&&Date.now()-old.at<300000)return json({...old.data,cached:true});return await result(job,token);}catch(e){return error(e);}
}
export async function POST(request:Request){
 if(!ready())return json({error:'Apify пока не подключён. Используйте демо или импорт JSON.'},503);
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в ChatGPT для использования поиска.'},401);
 let b:unknown;try{const raw=await request.text();if(raw.length>4096)return json({error:'Слишком большой запрос.'},400);b=JSON.parse(raw);}catch{return json({error:'Некорректный запрос.'},400);}
 if(!validSearchInput(b))return json({error:'Проверьте роль, язык и период поиска.'},400);
 const key=JSON.stringify([user.userId,b.role.trim(),b.aliases.trim(),b.language,b.days,'relevance-v4']),old=cache.get(key);
 if(old&&Date.now()-old.at<300000)return json({...old.data,cached:true});
 const existing=pending.get(key);
 if(existing&&Date.now()-existing.at<180000){
  return existing.token?json({pending:true,job:existing.token},202):json({error:'Подбираем варианты роли и запускаем поиск. Подождите несколько секунд.'},409);
 }
 if(pending.size>=100)pending.delete(pending.keys().next().value!);
 pending.set(key,{at:Date.now(),token:''});
 try {
  const plan=await rolePlan(b.role,process.env.DEEPSEEK_API_KEY);
  const input=actorInput(b,plan.aliases);
  const run=(await apifyFetch<{data:ApifyRun}>('/acts/'+ACTOR_ID+'/runs?timeout=120&maxTotalChargeUsd='+MAX_RUN_COST_USD+'&waitForFinish=1&restartOnError=false',process.env.APIFY_TOKEN!,{method:'POST',body:JSON.stringify(input)})).data;
  const job:SearchJob={runId:run.id,queries:input.searchQueries,key,userId:user.userId,expires:Date.now()+1800000,role:b.role,aliases:plan.aliases,planSource:plan.source,warning:plan.warning,planUsage:plan.usage};
  const token=await signJob(job,process.env.APIFY_TOKEN!);pending.set(key,{at:Date.now(),token});
  return run.status==='SUCCEEDED'?await result(job,token):json({pending:true,job:token,...planInfo(job)},202);
 }catch(e){pending.delete(key);return error(e);}
}
