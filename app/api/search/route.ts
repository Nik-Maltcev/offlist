import {env} from 'cloudflare:workers';
import {mergeWarnings} from '../../../lib/warnings';
import {ReferralStore} from '../../../lib/referrals';
import {THREADS_ACTOR_ID,threadsInput,normalizeThreads,threadsCoverageWarning,incompleteThreadsCoverage} from '../../../lib/threads';
import {getChatGPTUser} from '../../chatgpt-auth';
import {normalize,type Filters} from '../../../lib/posts';
import {ACTOR_ID,FREE_APIFY_MAX_POSTS,FREE_APIFY_MAX_QUERIES,FREE_SEARCH_LIMIT,actorInput,apifyFetch,datasetPage,readJob,signJob,validSearchInput,type SearchJob,type ApifyRun} from '../../../lib/apify';
import {rolePlan,analyzePosts} from '../../../lib/deepseek';
import {searchStore} from '../../../db/searches';
import {FREE_POSTS,billingEnabled} from '../../../lib/paywall';
import {priceFor} from '../../../lib/pricing';
import {reconcilePayment} from '../../../lib/payment-access';
import type {StoredSearch} from '../../../lib/search-store';
import type {Locale} from '../../../lib/locales';
import {postSource} from '../../../lib/post-source';
import {redditReady,redditCredentials,redditQueries,redditPage} from '../../../lib/reddit';
import {inSearchPeriod} from '../../../lib/search-period';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const ready=()=>Boolean(process.env.APIFY_TOKEN);
const finishing=new Map<string,Promise<void>>();
const activeUserSearches=new Set<string>();
const freeIpRuns=new Map<string,number[]>();
const FREE_IP_DAILY_LIMIT=2;
const freeLimitMessage:Record<Locale,string>={
 'en-ca':'You have used your 3 free live searches this month. Unlock full results with 3 searches ($6.93 with code OFFLIST30) or 10 searches ($24.90).',
 de:'Sie haben Ihre 3 kostenlosen Live-Suchen in diesem Monat aufgebraucht. Schalten Sie 3 komplette Suchen (6,93 $ mit Code OFFLIST30) oder 10 Suchen (24,90 $) frei.',
 fr:'Vous avez utilisé vos 3 recherches gratuites ce mois-ci. Débloquez 3 recherches complètes (6,93 $ avec OFFLIST30) ou 10 recherches (24,90 $).',
 'pt-br':'Você usou suas 3 buscas gratuitas neste mês. Libere 3 buscas completas (US$ 6,93 com OFFLIST30) ou 10 buscas (US$ 24,90).',
 ru:'Вы использовали 3 бесплатных поиска за этот месяц. Откройте полную выдачу: 3 поиска ($6.93 по промокоду OFFLIST30) или 10 поисков ($24.90).',
};
const paidLimitMessage:Record<Locale,string>={
 'en-ca':'You have used all searches in your current pack. Add another 3-search ($9.90) or 10-search ($24.90) pack to continue.',
 de:'Sie haben alle Suchen Ihres aktuellen Pakets aufgebraucht. Buchen Sie ein neues Paket (3 oder 10 Suchen), um fortzufahren.',
 fr:'Vous avez utilisé toutes les recherches de votre pack. Ajoutez un nouveau pack (3 ou 10 recherches) pour continuer.',
 'pt-br':'Você usou todas as buscas do seu pacote atual. Adquira um novo pacote (3 ou 10 buscas) para continuar.',
 ru:'Вы использовали все поиски из текущего пакета. Докупите пакет на 3 или 10 поисков, чтобы продолжить.',
};
function clientIp(request:Request):string{
 return (request.headers.get('x-forwarded-for')||request.headers.get('cf-connecting-ip')||'').split(',')[0].trim();
}
function pruneIpRuns(now:number){
 if(freeIpRuns.size<=1000)return;
 for(const [k,list] of freeIpRuns){
  const recent=list.filter(ts=>now-ts<86400000);
  if(recent.length)freeIpRuns.set(k,recent);else freeIpRuns.delete(k);
 }
}
function checkFreeIpLimit(ip:string,now=Date.now()):boolean{
 if(!ip)return true;
 const recent=(freeIpRuns.get(ip)||[]).filter(ts=>now-ts<86400000);
 if(recent.length)freeIpRuns.set(ip,recent);else freeIpRuns.delete(ip);
 return recent.length<FREE_IP_DAILY_LIMIT;
}
function recordFreeIpRun(ip:string,now=Date.now()):number{
 if(!ip)return 0;
 pruneIpRuns(now);
 const recent=(freeIpRuns.get(ip)||[]).filter(ts=>now-ts<86400000);
 recent.push(now);
 freeIpRuns.set(ip,recent);
 return now;
}
function rollbackFreeIpRun(ip:string,stamp:number){
 if(!ip||!stamp)return;
 const list=freeIpRuns.get(ip);if(!list)return;
 const idx=list.lastIndexOf(stamp);
 if(idx>=0)list.splice(idx,1);
 if(list.length)freeIpRuns.set(ip,list);else freeIpRuns.delete(ip);
}
async function view(search:StoredSearch,userId:string,cursor=0){
 const store=searchStore(),counts=await store.counts(search.id),paid=await store.paid(search.id,userId),quota=await store.searchQuota(userId),plan=JSON.parse(search.plan_json),price=priceFor(JSON.parse(search.input_json).locale);
 const complete=search.status==='complete',posts=complete?await store.visible(search.id,paid,cursor):[];
 const lockedCount=complete&&!paid?Math.max(0,counts.matching-FREE_POSTS):0;
 const lockedPreviews=lockedCount>0?await store.lockedPreviews(search.id,3):[];
 return {searchId:search.id,role:search.role,source:postSource(JSON.parse(search.input_json).source),filters:JSON.parse(search.input_json),queries:plan.queries??[],aliases:plan.aliases??[],planSource:plan.planSource??'dictionary',
  posts,lockedPreviews,pending:!complete&&search.status!=='failed',job:search.job||undefined,status:search.status,warning:mergeWarnings(search.warning)||undefined,
  progress:{processed:search.processed,total:search.total},matchingCount:counts.matching,quota,
  nextCursor:complete&&paid&&cursor+posts.length<counts.total?cursor+posts.length:undefined,
  access:{paid,freeLimit:FREE_POSTS,lockedCount,priceCents:price.amountCents,currency:price.currency,billingReady:billingEnabled()}};
}
async function processRedditPage(job:SearchJob,userId:string,search:StoredSearch){
 const store=searchStore(),offset=job.offset??0,key=search.id+':'+offset+':'+job.reddit!.queryIndex;let work=finishing.get(key);
 if(!work){work=(async()=>{
  const input=JSON.parse(search.input_json),cursor=job.reddit!;
  const page=await redditPage(job.queries[cursor.queryIndex],input.days,cursor.after,redditCredentials());
  const fresh=await store.unseen(search.id,page.posts.filter(p=>inSearchPeriod(p.postedAt,input.days,search.created_at))),posts=fresh.map(p=>({...p,searchRole:search.role}));
  const analyzed=await analyzePosts(posts,search.role,process.env.DEEPSEEK_API_KEY,(input.locale??'ru') as Locale,input.mode??'jobs',input.language);
  const repeated=!!page.after&&page.after===cursor.after;
  const queryIndex=page.after&&!repeated?cursor.queryIndex:cursor.queryIndex+1,done=queryIndex>=job.queries.length,nextOffset=offset+page.rawCount;
  const warning=[job.warning,analyzed.warning,repeated?'Reddit повторил курсор страницы. Эта часть выдачи неполная.':''].filter(Boolean).join('\n');
  const next=done?'':await signJob({...job,offset:nextOffset,reddit:{queryIndex,after:queryIndex===cursor.queryIndex?page.after:undefined}},process.env.REDDIT_CLIENT_SECRET!);
  const first=offset===0&&cursor.queryIndex===0;
  const tokens=analyzed.usage.promptTokens+analyzed.usage.completionTokens+(first?(job.planUsage?.promptTokens??0)+(job.planUsage?.completionTokens??0):0);
  await store.append(search,analyzed.posts,offset,nextOffset,done?nextOffset:0,done,next,0,tokens,warning);
 })();finishing.set(key,work);}
 try{await work;}finally{finishing.delete(key);}return view((await store.get(search.id,userId))!,userId);
}
async function processPage(job:SearchJob,userId:string,token:string){
 const store=searchStore();let search=await store.get(job.searchId!,userId);if(!search)throw new Error('Поиск не найден.');
 if(search.status==='complete')return view(search,userId);
 if(search.job!==token)return view(search,userId);
 const offset=job.offset??0;
 if(offset<search.processed)return view(search,userId);
 if(offset!==search.processed)throw new Error('Неверная последовательность страниц поиска.');
 if(postSource(JSON.parse(search.input_json).source)!==postSource(job.source))throw new Error('Источник поиска не совпадает.');
 if(job.source==='reddit')return processRedditPage(job,userId,search);
 const run=(await apifyFetch<{data:ApifyRun}>('/actor-runs/'+job.runId,process.env.APIFY_TOKEN!)).data;
 if(run.actId!==(job.source==='threads'?THREADS_ACTOR_ID:ACTOR_ID))throw new Error('Неизвестный запуск поиска.');
 const partial=['FAILED','ABORTED','TIMED-OUT'].includes(run.status);
 if(run.status!=='SUCCEEDED'&&!partial)return view(search,userId);
 const key=search.id+':'+offset;let work=finishing.get(key);
 if(!work){const snapshot=search;work=(async()=>{
  const page=await datasetPage(run.defaultDatasetId,offset,job.total,process.env.APIFY_TOKEN!);
  if(partial&&!page.total)throw new Error('Apify остановил сбор: '+run.status+'. Проверьте баланс и запуск в Apify.');
  const normalized=job.source==='threads'?normalizeThreads(page.rows):normalize(page.rows);
  const posts=(await store.unseen(snapshot.id,normalized.filter(p=>inSearchPeriod(p.postedAt,JSON.parse(snapshot.input_json).days,snapshot.created_at)))).map(p=>({...p,searchRole:snapshot.role}));
  const analyzed=await analyzePosts(posts,snapshot.role,process.env.DEEPSEEK_API_KEY,(JSON.parse(snapshot.input_json).locale??'ru') as Locale,JSON.parse(snapshot.input_json).mode??'jobs',JSON.parse(snapshot.input_json).language);
  const warning=[job.warning,analyzed.warning,job.source==='threads'&&incompleteThreadsCoverage(page.rows)?'Threads не смог проверить часть временных интервалов. Выдача неполная.':'',partial?'Apify остановил сбор ('+run.status+'). Выдача неполная.':''].filter(Boolean).join('\n');
  const next=page.done?'':await signJob({...job,offset:page.nextOffset,total:page.total},process.env.APIFY_TOKEN!);
  const tokens=analyzed.usage.promptTokens+analyzed.usage.completionTokens+(offset===0?(job.planUsage?.promptTokens??0)+(job.planUsage?.completionTokens??0):0);
  await store.append(snapshot,analyzed.posts,offset,page.nextOffset,page.total,page.done,next,run.usageTotalUsd,tokens,warning);
 })();finishing.set(key,work);}
 try{await work;}finally{finishing.delete(key);}
 search=await store.get(search.id,userId);return view(search!,userId);
}
export async function GET(request:Request){
 const url=new URL(request.url),id=url.searchParams.get('search'),token=url.searchParams.get('job');
 const user=await getChatGPTUser();
 if(!id&&!token){const store=searchStore();return json({ready:ready(),threadsReady:ready(),redditReady:redditReady(),deepseekReady:Boolean(process.env.DEEPSEEK_API_KEY),billingReady:billingEnabled(),freeLimit:FREE_POSTS,priceCents:priceFor().amountCents,recentSearches:user?await store.recent(user.userId):[],quota:user?await store.searchQuota(user.userId):null});}
 if(!user)return json({error:'Войдите в аккаунт Offlist для доступа к поиску.'},401);
 try{
  if(id){const store=searchStore(),search=await store.get(id,user.userId);if(!search)return json({error:'Поиск не найден.'},404);
   try{await reconcilePayment(store,id,user.userId);}catch{return json({error:'Не удалось проверить оплату. Повторите позже; покупка сохранена.'},502);}
   const cursor=Number(url.searchParams.get('cursor')??0);if(!Number.isSafeInteger(cursor)||cursor<0)return json({error:'Неверная страница.'},400);
   return json(await view(search,user.userId,cursor));
  }
  let job:SearchJob|null=null;
  for(const secret of [process.env.REDDIT_CLIENT_SECRET,process.env.APIFY_TOKEN].filter((s):s is string=>!!s)){job=await readJob(token!,secret,user.userId);if(job)break;}
  if(!job?.searchId)return json({error:'Поиск устарел. Начните новый поиск.'},400);
  return json(await processPage(job,user.userId,token!));
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось загрузить поиск.'},502);}
}
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в аккаунт Offlist для поиска.'},401);
 let b:any;try{const raw=await request.text();if(raw.length>4096)return json({error:'Слишком большой запрос.'},400);b=JSON.parse(raw);}catch{return json({error:'Некорректный запрос.'},400);}
 if(!validSearchInput(b))return json({error:'Проверьте роль, язык и период.'},400);
 const provider=postSource(b.source);if(provider==='reddit'?!redditReady():!ready())return json({error:provider==='reddit'?'Reddit API пока не подключён.':'Apify пока не подключён.'},503);
 const details=b as typeof b&Partial<Filters>;
 const input:Filters&{language:string;locale:Locale}={role:b.role.trim(),aliases:b.aliases.trim(),days:b.days,language:b.language,locale:b.locale??'ru',mode:b.mode??'jobs',source:provider,location:typeof details.location==='string'?details.location.trim().slice(0,120):'',remote:details.remote===true,hrOnly:b.mode!=='hr'&&provider==='linkedin'&&details.hrOnly===true,hiringOnly:details.hiringOnly===true};
 const fingerprint=JSON.stringify(input),store=searchStore();
 const old=await store.reusable(fingerprint,user.userId);if(old)return json(await view(old,user.userId));
 if(activeUserSearches.has(user.userId)){
  return json({error:'A search is already starting. Please wait a few seconds.'},429);
 }
 activeUserSearches.add(user.userId);
 let id='',ipStamp=0;
 const ip=clientIp(request);
 try{
  const quota=await store.searchQuota(user.userId);
  const hasPass=quota.paid;
  if(quota.remaining<=0){
   const msg=hasPass?(paidLimitMessage[input.locale]??paidLimitMessage['en-ca']):(freeLimitMessage[input.locale]??freeLimitMessage['en-ca']);
   return json({error:msg,limitReached:true,quota},402);
  }
  if(!hasPass&&!checkFreeIpLimit(ip)){
   return json({error:freeLimitMessage[input.locale]??freeLimitMessage['en-ca'],limitReached:true,quota},402);
  }
  if(!hasPass)ipStamp=recordFreeIpRun(ip);
  id=crypto.randomUUID();await store.create(id,user.userId,fingerprint,input,input.role);
  const plan=await rolePlan(input.role,process.env.DEEPSEEK_API_KEY,input.language,input.mode);
  if(provider==='reddit'){
   const queries=redditQueries(input,plan.aliases),job:SearchJob={searchId:id,runId:'reddit',source:'reddit',reddit:{queryIndex:0},queries,key:fingerprint,userId:user.userId,expires:Date.now()+3600000,role:input.role,aliases:plan.aliases,planSource:plan.source,warning:plan.warning,planUsage:plan.usage};
   await store.plan(id,{queries,aliases:plan.aliases,planSource:plan.source,source:provider},await signJob(job,process.env.REDDIT_CLIENT_SECRET!));
   if(env.DB){try{await new ReferralStore(env.DB).onFirstSearch(user.userId,ip);}catch{}}
   return json(await view((await store.get(id,user.userId))!,user.userId));
  }
  const actor=provider==='threads'?threadsInput(input,plan.aliases):actorInput(input,plan.aliases,hasPass?undefined:{maxPosts:FREE_APIFY_MAX_POSTS,maxQueries:FREE_APIFY_MAX_QUERIES});
  const actorId=provider==='threads'?THREADS_ACTOR_ID:ACTOR_ID;
  const run=(await apifyFetch<{data:ApifyRun}>('/acts/'+actorId+'/runs?timeout=900&waitForFinish=1&restartOnError=false',process.env.APIFY_TOKEN!,{method:'POST',body:JSON.stringify(actor)})).data;
  const job:SearchJob={searchId:id,source:provider,runId:run.id,queries:actor.searchQueries,key:fingerprint,userId:user.userId,expires:Date.now()+3600000,role:input.role,aliases:plan.aliases,planSource:plan.source,warning:[plan.warning,provider==='threads'?threadsCoverageWarning:''].filter(Boolean).join(' ')||undefined,planUsage:plan.usage};
  await store.plan(id,{queries:actor.searchQueries,aliases:plan.aliases,planSource:plan.source},await signJob(job,process.env.APIFY_TOKEN!));
  if(env.DB){try{await new ReferralStore(env.DB).onFirstSearch(user.userId,ip);}catch{}}
  return json(await view((await store.get(id,user.userId))!,user.userId));
 }catch(e){
  if(ipStamp)rollbackFreeIpRun(ip,ipStamp);
  const message=e instanceof Error?e.message:'Не удалось начать поиск.';
  if(id)await store.fail(id,message);
  return json({error:message},502);
 }finally{
  activeUserSearches.delete(user.userId);
 }
}
