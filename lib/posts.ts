export type Post = { id:string; text:string; author:string; headline:string; url:string; profileUrl:string; postedAt:number|null; demo?:boolean };
export type Filters = { role:string; aliases:string; location:string; days:number; remote:boolean; hrOnly:boolean; hiringOnly:boolean };
const hiring = /(?:ищем|ищет|приглашаем|требуется|требуются|ваканси[яиюй]|открыт[аы]?\s+(?:позици|ваканси)|в\s+поиске\s+(?:коллег|специалист)|присоединяйтесь|we(?:['’]re| are) hiring|i(?:['’]m| am) hiring|looking for (?:a |an )?(?:new |talented )|join (?:our|the) team|open (?:role|position)|hiring|vacancy|vacancies)/iu;
const seeking = /(?:ищу\s+(?:работу|новую\s+работу|ваканси|новые\s+возможности)|в\s+поиске\s+(?:работы|новой\s+работы)|open\s+to\s+work|looking\s+for\s+(?:a\s+|my\s+next\s+)?(?:job|opportunit|new\s+role))/iu;
const closed = /(?:вакансия\s+закрыта|позиция\s+закрыта|position\s+(?:is\s+)?filled|no longer hiring)/iu;
const hr = /(?:recruit|talent acquisition|people partner|human resources|\bhr\b|рекрутер|подбор персонала|эйчар)/iu;
export function terms(f: Pick<Filters,'role'|'aliases'>) { return [...new Set([f.role,...f.aliases.split(',')].map(x=>x.trim()).filter(Boolean))].slice(0,4); }
export function queries(f: Pick<Filters,'role'|'aliases'>, language:string) { return terms(f).flatMap(role=>language==='ru'?[`${role} ищем`,`${role} вакансия`]:language==='en'?[`${role} hiring`,`${role} join our team`]:[`${role} ищем`,`${role} hiring`]).slice(0,6); }
function dateValue(v:unknown):number|null { if(typeof v==='number') { const n=v<1e11?v*1000:v;return Number.isFinite(n)&&n>0?n:null; } if(typeof v==='string'&&v.trim()) { if(/^\d{10,13}$/.test(v))return dateValue(Number(v)); const n=Date.parse(v);return Number.isFinite(n)?n:null; }return null; }
export function safeLinkedInUrl(v:unknown) { try { const u=new URL(String(v));return u.protocol==='https:'&&(u.hostname==='linkedin.com'||u.hostname.endsWith('.linkedin.com'))?u.href:''; }catch{return '';} }
export function normalize(payload:unknown):Post[] {
  const p=payload as any;const rows=Array.isArray(p)?p:p?.data?.items??p?.data?.posts??p?.data??p?.items??p?.posts;
  if(!Array.isArray(rows))throw new Error('Не распознана структура ответа. Нужен массив posts или data.items.');
  const seen=new Set<string>();return rows.flatMap((r:any)=>{
    if(!r||typeof r!=='object')return [];
    const text=String(r.text??r.commentary??r.content??'').trim();if(!text)return [];
    const a=r.author??{};const url=safeLinkedInUrl(r.linkedinUrl??r.url??r.postUrl);
    const id=String(r.urn??r.id??url)||text.toLowerCase().replace(/\s+/g,' ');
    if(seen.has(id))return [];seen.add(id);
    return [{id,text,author:String(a.name??r.authorName??([a.firstName,a.lastName].filter(Boolean).join(' ')))||'Автор не указан',headline:String(a.info??a.headline??r.headline??''),url,profileUrl:safeLinkedInUrl(a.linkedinUrl??a.profileUrl??a.url),postedAt:dateValue(r.postedAt?.timestamp??r.postedAt?.date??r.postedAt??r.postedDate??r.publishedAt??r.posted_at??r.timestamp)}];
  });
}
export function assess(p:Post,f:Filters,now=Date.now()) {
  const text=p.text.toLowerCase();const reasons:string[]=[];const matched=terms(f).find(t=>text.includes(t.toLowerCase()));
  if(!matched||closed.test(p.text))return null;
  const isHiring=hiring.test(p.text),isSeeking=seeking.test(p.text);
  if(f.hiringOnly&&(!isHiring||isSeeking))return null;
  if(f.days&&(p.postedAt===null||p.postedAt<now-f.days*86400000||p.postedAt>now+300000))return null;
  if(f.location&&!text.includes(f.location.toLowerCase().trim()))return null;
  const isRemote=/(?:remote|удал[её]н|дистанцион)/iu.test(p.text)&&!/(?:no remote|not remote|без удал[её]н)/iu.test(p.text);
  if(f.remote&&!isRemote)return null;
  const isHR=hr.test(p.headline);if(f.hrOnly&&!isHR)return null;
  reasons.push(`Роль: ${matched}`);if(isHiring)reasons.push('Есть формулировка о найме');if(isHR)reasons.push('В профиле автора есть HR / Recruiting');if(isRemote)reasons.push('Указана удалённая работа');
  if(isSeeking)reasons.push('Автор ищет работу — проверьте вручную');
  return {...p,reasons,score:(isHiring?3:0)+(isHR?1:0)+(isRemote?1:0),isHiring:isHiring&&!isSeeking};
}
