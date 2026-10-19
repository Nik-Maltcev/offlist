import {uniqueTerms} from './roles.ts';
import type {Post} from './posts.ts';
export {redditQueries} from './reddit-query.ts';
export const REDDIT_USER_AGENT='web:PostRadar:1.0 (read-only post search)';
export type RedditCredentials={clientId:string;secret:string};
export type RedditCursor={queryIndex:number;after?:string};
let cachedToken:{clientId:string;secret:string;token:string;expires:number}|undefined;
export const redditReady=()=>Boolean(process.env.REDDIT_CLIENT_ID&&process.env.REDDIT_CLIENT_SECRET);
export function redditCredentials():RedditCredentials{
 if(!redditReady())throw new Error('Reddit API пока не подключён.');
 return {clientId:process.env.REDDIT_CLIENT_ID!,secret:process.env.REDDIT_CLIENT_SECRET!};
}
function providerError(status:number){return new Error(status===429?'Reddit временно ограничил запросы. Поиск сохранён; продолжите позже.':status===401||status===403?'Reddit отклонил доступ API. Проверьте подключение.':`Reddit API: HTTP ${status}. Поиск сохранён; повторите позже.`);}
async function token(credentials:RedditCredentials){
 if(cachedToken?.clientId===credentials.clientId&&cachedToken.secret===credentials.secret&&cachedToken.expires>Date.now())return cachedToken.token;
 const bytes=new TextEncoder().encode(credentials.clientId+':'+credentials.secret);
 const response=await fetch('https://www.reddit.com/api/v1/access_token',{method:'POST',redirect:'manual',headers:{Authorization:'Basic '+btoa(String.fromCharCode(...bytes)),'User-Agent':REDDIT_USER_AGENT,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'client_credentials'}),signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw providerError(response.status);
 const data=await response.json() as {access_token?:string;expires_in?:number};if(!data.access_token)throw new Error('Reddit не вернул токен доступа.');
 cachedToken={...credentials,token:data.access_token,expires:Date.now()+Math.max(0,(Number(data.expires_in)||3600)-60)*1000};return data.access_token;
}
export function safeRedditUrl(value:unknown){try{const u=new URL(String(value));return u.protocol==='https:'&&['reddit.com','www.reddit.com','old.reddit.com'].includes(u.hostname)?u.href:'';}catch{return '';}}
export function normalizeReddit(rows:unknown[]):Post[]{
 const seen=new Set<string>();return rows.flatMap((value:any)=>{
  const r=value?.kind==='t3'?value.data:value;if(!r||typeof r.id!=='string'||!r.title||!/^\w+$/.test(r.id))return [];
  const id='reddit-'+r.id;if(seen.has(id))return [];seen.add(id);
  const bodies=[r.selftext,...(Array.isArray(r.crosspost_parent_list)?r.crosspost_parent_list.map((p:any)=>p.selftext):[])].filter((v):v is string=>typeof v==='string'&&!!v.trim());
  const text=[String(r.title),...uniqueTerms(bodies)].join('\n\n');
  const author=typeof r.author==='string'?r.author:'[deleted]',subreddit=String(r.subreddit??''),flair=String(r.link_flair_text??'');
  const path=typeof r.permalink==='string'&&r.permalink.startsWith('/r/')?r.permalink:'';
  const url=path?safeRedditUrl('https://www.reddit.com'+path):'';
  if(!url)return [];
  const timestamp=Number(r.created_utc)*1000;
  return [{id,source:'reddit',text,author:'u/'+author,headline:'r/'+subreddit,subreddit,flair,url,profileUrl:author==='[deleted]'?'':'https://www.reddit.com/user/'+encodeURIComponent(author)+'/',postedAt:Number.isFinite(timestamp)&&timestamp>0?timestamp:null}];
 });
}
export async function redditPage(query:string,days:number,after:string|undefined,credentials:RedditCredentials){
 const params=new URLSearchParams({q:query,type:'link',sort:'new',t:({0:'all',1:'day',7:'week',14:'month',30:'month'} as Record<number,string>)[days]??'all',limit:'100',raw_json:'1',restrict_sr:'false'});
 if(after)params.set('after',after);
 const response=await fetch('https://oauth.reddit.com/search?'+params,{redirect:'manual',headers:{Authorization:'Bearer '+await token(credentials),'User-Agent':REDDIT_USER_AGENT},signal:AbortSignal.timeout(20000)});
 if(!response.ok){if(response.status===401)cachedToken=undefined;throw providerError(response.status);}
 const body=await response.json() as {data?:{children?:unknown[];after?:string|null}};
 if(!Array.isArray(body.data?.children))throw new Error('Reddit не вернул список постов.');
 const next=typeof body.data.after==='string'&&/^t3_[a-z0-9]+$/i.test(body.data.after)?body.data.after:undefined;
 return {posts:normalizeReddit(body.data.children),rawCount:body.data.children.length,after:next};
}
