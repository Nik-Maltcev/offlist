import { queries } from './posts.ts';
import type {PostSource} from './post-source.ts';
import {periodOptions} from './search-period.ts';

export const ACTOR_ID = 'buIWk2uOUzTmcLsuB';
export const APIFY_ROOT = 'https://api.apify.com/v2';
export const MAX_POSTS_PER_QUERY = 150;
export const PAID_APIFY_MAX_QUERIES = 6;
export const FREE_SEARCH_LIMIT = 3;
export const FREE_SEARCH_WINDOW_MS = 30 * 86400000;
export const FREE_APIFY_MAX_POSTS = 40;
export const FREE_APIFY_MAX_QUERIES = 3;
export const DATASET_PAGE_SIZE = 100;
export type SearchInput = {role:string; aliases:string; language:string; days:number; location?:string; locale?:'ru'|'en-ca'|'de'|'fr'|'pt-br';mode?:'jobs'|'freelance'|'hr';source?:PostSource};
export type SearchJob = {runId:string; source?:PostSource;reddit?:{queryIndex:number;after?:string};queries:string[]; key:string; userId:string; expires:number; searchId?:string; offset?:number; total?:number; role?:string; aliases?:string[]; planSource?:string; warning?:string; planUsage?:{promptTokens:number;completionTokens:number}};
export type ApifyRun = {id:string; actId:string; status:string; defaultDatasetId:string; usageTotalUsd:number};
const encoder = new TextEncoder();

export function validSearchInput(b:any): b is SearchInput {
 return !!b && typeof b.role==='string' && !!b.role.trim() && b.role.length<=120 && typeof b.aliases==='string' && b.aliases.length<=300 && ['ru','en','both','de','fr','pt','de-en','fr-en','pt-en'].includes(b.language) && periodOptions(b.mode).includes(b.days) && (b.locale===undefined||['ru','en-ca','de','fr','pt-br'].includes(b.locale)) && (b.mode===undefined||['jobs','freelance','hr'].includes(b.mode)) && (b.source===undefined||['linkedin','reddit','threads'].includes(b.source)) && (b.source!=='threads'||b.mode==='hr') && (b.mode!=='hr'||(b.source!=='reddit'&&b.days!==0&&['ru','en','de','fr','pt'].includes(b.language)));
}
export function actorInput(b:SearchInput,aliases:string[]=[],opts?:{maxPosts?:number;maxQueries?:number}) {
 // Verified 2026-10-28: this provider returned zero for nine Russian date-sorted
 // searches, but 150 records for Russian relevance-sorted controls. The exact
 // selected date range is still enforced server-side before AI analysis.
 const allQueries=queries({...b,aliases:[b.aliases,...aliases].join(',')},b.language);
 const maxQueries=opts?.maxQueries??PAID_APIFY_MAX_QUERIES;
 const searchQueries=allQueries.length>maxQueries
  ?[...allQueries.slice(0,maxQueries-1),allQueries[allQueries.length-1]]
  :allQueries;
 const maxPosts=opts?.maxPosts??MAX_POSTS_PER_QUERY;
 return {searchQueries,maxPosts,postedLimit:({0:'any',1:'24h',7:'week',14:'month',30:'month'} as Record<number,string>)[b.days],sortBy:b.mode==='hr'&&b.language==='ru'?'relevance':'date',profileScraperMode:'short',scrapeComments:false,scrapeReactions:false};
}
function encode(bytes:Uint8Array) {return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decode(s:string) {return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}
async function signingKey(secret:string) {return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
export async function signJob(job:SearchJob,secret:string) {
 const body=encode(encoder.encode(JSON.stringify(job)));
 const signature=await crypto.subtle.sign('HMAC',await signingKey(secret),encoder.encode(body));
 return `${body}.${encode(new Uint8Array(signature))}`;
}
export async function readJob(token:string,secret:string,userId:string,now=Date.now()):Promise<SearchJob|null> {
 try {
  if(token.length>6000)return null;
  const parts=token.split('.');if(parts.length!==2)return null;
  if(!await crypto.subtle.verify('HMAC',await signingKey(secret),decode(parts[1]),encoder.encode(parts[0])))return null;
  const job=JSON.parse(new TextDecoder().decode(decode(parts[0])));
  if(job.userId!==userId||typeof job.expires!=='number'||job.expires<now||!Array.isArray(job.queries)||!job.queries.length||job.queries.some((q:unknown)=>typeof q!=='string'||q.length>1000)||typeof job.key!=='string')return null;
  if(job.source==='reddit'){if(job.runId!=='reddit'||!Number.isSafeInteger(job.reddit?.queryIndex)||job.reddit.queryIndex<0||job.reddit.queryIndex>=job.queries.length||(job.reddit.after!==undefined&&!/^t3_[a-z0-9]+$/i.test(job.reddit.after)))return null;}
  else if((job.source!==undefined&&job.source!=='linkedin'&&job.source!=='threads')||!/^\w{17}$/.test(job.runId))return null;
  if(job.offset!==undefined&&(!Number.isSafeInteger(job.offset)||job.offset<0))return null;
  if(job.total!==undefined&&(!Number.isSafeInteger(job.total)||job.total<0))return null;
  return job;
 }catch{return null;}
}
export async function datasetPage(datasetId:string,offset:number,total:number|undefined,secret:string) {
 const count=total??(await apifyFetch<{data:{itemCount:number}}>('/datasets/'+datasetId,secret)).data.itemCount;
 if(!Number.isSafeInteger(count)||count<0)throw new Error('Не удалось определить размер выдачи Apify.');
 const rows=await apifyFetch<unknown[]>('/datasets/'+datasetId+'/items?format=json&offset='+offset+'&limit='+DATASET_PAGE_SIZE,secret);
 if(!Array.isArray(rows))throw new Error('Apify не вернул список постов.');
 if(!rows.length&&offset<count)throw new Error('Apify вернул пустую страницу до конца выдачи. Уже полученные посты сохранены.');
 const nextOffset=offset+rows.length;
 // Dataset metadata can lag behind newly committed post/coverage rows. A full
 // page must be followed even when the original itemCount has been reached.
 const observedTotal=Math.max(count,nextOffset);
 return {rows,total:observedTotal,nextOffset,done:rows.length<DATASET_PAGE_SIZE&&nextOffset>=count};
}
export async function apifyFetch<T=unknown>(path:string,secret:string,options:RequestInit={}):Promise<T> {
 const headers=new Headers(options.headers);headers.set('Authorization',`Bearer ${secret}`);
 if(options.body)headers.set('Content-Type','application/json');
 const res=await fetch(`${APIFY_ROOT}${path}`,{...options,headers,signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw new Error(res.status===402?'Бесплатный баланс Apify исчерпан.':res.status===429?'Apify временно ограничил запросы. Повторите позже.':res.status===401||res.status===403?'Apify отклонил ключ или доступ к Actor.':`Apify вернул ошибку ${res.status}.`);
 return res.json() as Promise<T>;
}
