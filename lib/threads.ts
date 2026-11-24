import {searchTerms} from './roles.ts';
import type {SearchInput} from './apify.ts';
import type {Post} from './posts.ts';
export const THREADS_ACTOR_ID='2t5jksngatt9l8pW7';
export function threadsQueries(input:SearchInput,aliases:string[]=[]){
 const titles=searchTerms(input.role,[input.aliases,...aliases].join(','),input.mode==='hr'&&input.language==='ru'?'both':input.language);
 // Threads uses natural search strings, not LinkedIn Boolean operators.
 const signals=input.language==='ru'?['ищу работу','открыт к предложениям','беру проекты','готов к сотрудничеству']:input.language.startsWith('de')?['auf Jobsuche','neue Herausforderung','freie Kapazitäten','suche Aufträge']:input.language.startsWith('fr')?['recherche emploi','nouvelles opportunités','disponible','recherche missions']:input.language.startsWith('pt')?['procurando emprego','aberto a oportunidades','disponível para projetos','buscando freelas']:['open to work','new opportunities','available for work','taking on clients'];
 return [...new Set([...titles.slice(0,2),...signals.map((s,i)=>titles[i%Math.max(1,titles.length)]+' '+s)])];
}
export function threadsInput(input:SearchInput,aliases:string[]=[],now=Date.now()){
 return {searchQueries:threadsQueries(input,aliases),searchMode:'windows',windowHours:'24',postedAfter:new Date(now-input.days*86400000).toISOString().slice(0,16),postedBefore:new Date(now).toISOString().slice(0,16),requireKeywordInText:false,dropUnknownLanguage:false,minLikes:0,excludeReplies:false,onlyWithMedia:false,maxPostsPerQuery:5000,maxPosts:100000,proxyConfiguration:{useApifyProxy:true,apifyProxyGroups:['RESIDENTIAL']}};
}
export function safeThreadsUrl(value:unknown){try{const u=new URL(String(value));return u.protocol==='https:'&&['threads.com','www.threads.com','threads.net','www.threads.net'].includes(u.hostname)?u.href:'';}catch{return '';}}
export function normalizeThreads(rows:unknown):Post[]{
 if(!Array.isArray(rows))throw new Error('Threads не вернул список постов.');
 const seen=new Set<string>();return rows.flatMap(r=>{
  if(!r||typeof r!=='object'||r.type&&r.type!=='post')return [];
  const text=typeof r.text==='string'?r.text.trim():'',url=safeThreadsUrl(r.url);
  if(!text||!url||!new URL(url).pathname.includes('/post/'))return [];
  const id='threads:'+String(r.postId??url);if(seen.has(id))return [];seen.add(id);
  const raw=r.postedAt??r.postedAtUnix,n=typeof raw==='number'?(raw<1e11?raw*1000:raw):Date.parse(String(raw));
  return [{id,text,url,source:'threads' as const,author:String(r.authorFullName||r.authorUsername||'Автор не указан'),headline:r.isReply?'Ответ в обсуждении':'',profileUrl:safeThreadsUrl(r.authorUrl),postedAt:Number.isFinite(n)&&n>0?n:null}];
 });
}
export const threadsCoverageWarning='Threads: по одной странице на дневной интервал; полнота индекса не гарантируется.';
export function incompleteThreadsCoverage(rows:unknown[]){return rows.some((r:any)=>r?.type==='coverage'&&r.status&&!['ok','no_posts','completed','success','succeeded'].includes(String(r.status).toLowerCase()));}
