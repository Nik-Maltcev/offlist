export type ContactProvider='apify'|'fullenrich';
export type WorkEmail={email:string;status:string;verified:boolean};
export type ContactResult={provider:ContactProvider;status:'idle'|'starting'|'running'|'found'|'not_found'|'failed';emails:WorkEmail[];checkedAt?:number;error?:string;retryAfter?:number};
export const CONTACT_ACTOR='LpVuK3Zozwuipa5bp';
export const CONTACT_CACHE_MS=30*86400000;
export function profileUrl(value:unknown){
 try{const u=new URL(String(value));if(u.protocol!=='https:'||u.username||u.password||u.port||!(u.hostname==='linkedin.com'||u.hostname.endsWith('.linkedin.com')))return null;
 const match=u.pathname.match(/^\/in\/([^/]+)\/?$/);if(!match)return null;
 const slug=decodeURIComponent(match[1]).normalize('NFC').toLowerCase();if(!slug||slug.length>200||/[\s/?#\\\x00-\x1f]/u.test(slug))return null;
 return 'https://www.linkedin.com/in/'+encodeURIComponent(slug);
 }catch{return null;}
}
export function workEmails(rows:unknown,provider:ContactProvider):WorkEmail[]{
 if(!Array.isArray(rows))return [];const seen=new Set<string>();return rows.flatMap(row=>{
  if(!row||typeof row!=='object')return [];const e=row as Record<string,unknown>,email=String(e.email??'').trim().toLowerCase(),status=String(e.status??'UNKNOWN').toUpperCase();
  if(!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)||email.length>320||seen.has(email)||e.free===true||['INVALID','UNDELIVERABLE'].includes(status))return [];
  const verified=provider==='apify'?(status==='VALID'&&e.deliverable===true&&e.catchAllDomain!==true):status==='DELIVERABLE';
  if(provider==='apify'&&e.deliverable===false&&e.catchAllDomain!==true)return [];
  seen.add(email);return [{email,status,verified}];
 });
}
export function fallbackAllowed(primary:ContactResult|null){return primary?.status==='not_found';}
export async function fullenrichFetch(path:string,key:string,body?:unknown){
 const response=await fetch('https://app.fullenrich.com/api/v2'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw new Error(response.status===402?'Закончились кредиты FullEnrich.':response.status===429?'FullEnrich просит подождать. Повторите позже.':response.status===401||response.status===403?'FullEnrich отклонил доступ к API.':'FullEnrich временно не отвечает.');return response.json() as Promise<any>;
}
