import {candidateQueries,assessCandidate} from './hr.ts';
import { expandedTerms, searchTerms, matchesTerm, fold } from './roles.ts';
import type { Analysis } from './deepseek.ts';
import {freelanceQueries,freelanceVerdict,type SearchMode} from './freelance.ts';
import {postSource,type PostSource} from './post-source.ts';
export type Post = { id:string; text:string; author:string; headline:string; url:string; profileUrl:string; postedAt:number|null; source?:PostSource;subreddit?:string;flair?:string; demo?:boolean; searchRole?:string; searchId?:string; searchMode?:SearchMode; analysisStatus?:'complete'|'failed'; analysis?:Analysis };
export type Filters = { role:string; aliases:string; location:string; days:number; remote:boolean; hrOnly:boolean; hiringOnly:boolean; mode?:SearchMode;source?:PostSource;language?:string };
export function mergePosts(existing:Post[],incoming:Post[]) {
 const seen=new Set(existing.map(p=>p.id));return [...existing,...incoming.filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return true;})];
}
const hiring = /(?:ищем|ищет|приглашаем|требуется|требуются|ваканси[яиюй]|открыт[аы]?\s+(?:позици|ваканси)|в\s+поиске\s+(?:коллег|специалист)|присоединяйтесь|we(?:['’]re| are) hiring|i(?:['’]m| am) hiring|looking for (?:a |an )?(?:new |talented )|join (?:our|the) team|open (?:role|position)|hiring|vacancy|vacancies|contratando|vagas?\s+(?:aberta|dispon[ií]vel)|estamos\s+buscando|procuramos)/iu;
const seeking = /(?:ищу\s+(?:работу|новую\s+работу|ваканси|новые\s+возможности)|в\s+поиске\s+(?:работы|новой\s+работы)|open\s+to\s+work|looking\s+for\s+(?:a\s+|my\s+next\s+)?(?:job|opportunit|new\s+role)|procurando\s+(?:emprego|trabalho|vaga|novas\s+oportunidades)|aberto\s+a\s+(?:novas\s+)?oportunidades|em\s+busca\s+de\s+(?:emprego|trabalho|oportunidades)|buscando\s+(?:emprego|trabalho|recoloca[cç][aã]o))/iu;
const closed = /(?:вакансия\s+закрыта|позиция\s+закрыта|position\s+(?:is\s+)?filled|no longer hiring|vaga\s+(?:foi\s+)?(?:fechada|preenchida)|posi[cç][aã]o\s+(?:foi\s+)?preenchida|n[aã]o\s+estamos\s+mais\s+contratando)/iu;
const hr = /(?:recruit|talent acquisition|people partner|human resources|personalwesen|personalreferent|ressources humaines|recrutement|recrutamento|recrutador[a]?|recursos\s+humanos|\brh\b|\bhr\b|рекрутер|подбор персонала|эйчар)/iu;
export function terms(f: Pick<Filters,'role'|'aliases'>) { return expandedTerms(f.role,f.aliases); }
export function queries(f: Pick<Filters,'role'|'aliases'|'mode'>&{location?:string}, language:string) {
  const titles=searchTerms(f.role,f.aliases,f.mode==='hr'&&language==='ru'?'both':language);
  const loc=(f.location||'').replace(/["\\\n\r]/g,' ').trim();
  const quote=(s:string)=>'"'+s.replace(/["\\\n\r]/g,' ').trim()+'"';
  if(f.mode==='hr'){
    const base=candidateQueries(titles,language);
    return loc&&base.length?[quote(titles[0])+' '+quote(loc),...base.slice(0,Math.max(1,base.length-1))]:base;
  }
  if(f.mode==='freelance'){
    const base=freelanceQueries(titles,language);
    return loc&&base.length?[quote(titles[0])+' '+quote(loc),...base.slice(0,Math.max(1,base.length-1))]:base;
  }
  // One broad query keeps inflections/unusual wording; phrase queries reduce loose keyword spam.
  const selected=titles.map((title,i)=>i>0&&/\s/.test(title)?quote(title):title);
  if(titles.length>=4){
    const translated=titles.find(title=>!/[а-я]/i.test(title))??titles[0];
    const target=fold(translated)===fold(titles[0])?quote(translated):`(${quote(translated)} OR ${quote(titles[0])})`;
    const signals=language.startsWith('de')?'hiring OR "wir suchen" OR "wir stellen ein" OR gesucht':language.startsWith('fr')?'hiring OR "nous recrutons" OR "nous recherchons" OR recrutement':language.startsWith('pt')?'hiring OR "estamos contratando" OR "vaga aberta" OR contratando':language==='en'?'hiring OR vacancy OR "join our team"':'hiring OR вакансия OR ищем OR "join our team"';
    selected[selected.length-1]=loc?`${quote(translated)} ${quote(loc)} AND (${signals})`:`${target} AND (${signals})`;
  }
  if(loc){
    const locQuery=`${quote(titles[0])} ${quote(loc)}`;
    if(!selected.includes(locQuery)){
      if(selected.length>=2)selected.splice(1,0,locQuery);
      else selected.push(locQuery);
      if(selected.length>6)selected.splice(selected.length-2,1);
    }
  }
  return selected;
}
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
    return [{id,source:'linkedin',text,author:String(a.name??r.authorName??([a.firstName,a.lastName].filter(Boolean).join(' ')))||'Автор не указан',headline:String(a.info??a.headline??r.headline??''),url,profileUrl:safeLinkedInUrl(a.linkedinUrl??a.profileUrl??a.url),postedAt:dateValue(r.postedAt?.timestamp??r.postedAt?.date??r.postedAt??r.postedDate??r.publishedAt??r.posted_at??r.timestamp)}];
  });
}
export function detectLanguage(text:string):'ru'|'pt'|'de'|'fr'|'en'|'other'{
 if((text.match(/[\u0600-\u06FF\u0590-\u05FF\u0900-\u097F\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/gu)||[]).length>=4)return 'other';
 const t=text.toLowerCase();
 if(/[а-яё]/u.test(t))return 'ru';
 if(/\b(?:vagas?|contratando|buscando|procuramos|estamos)\b/u.test(t)&&!/\b(?:buscamos|vacante|puesto|nosotros|equipo|trabajo)\b/u.test(t)||(/[ãõ]o|ões|ç[ãa]o/u.test(t)&&/\b(?:voc[eê]|obrigad[oa]|n[aã]o|empresa|equipe|para|com|sem|remoto)\b/u.test(t)))return 'pt';
 if(/\b(?:wir|suchen|stelle|und|für|mit|unsere|gesucht|einstellung|bewerben)\b/u.test(t)||(t.match(/[äöüß]/gu)||[]).length>=3)return 'de';
 if(/\b(?:nous|recrutons|recherchons|poste|pour|avec|notre|rejoignez|équipe|vous|recrutement|pourvoir|cherche|candidat|entreprise|société|emploi)\b/u.test(t)||(t.match(/[àâçéèêëîïôùûü]/gu)||[]).length>=3)return 'fr';
 const esHits=(t.match(/\b(?:buscamos|vacante|vacantes|puesto|trabajo|equipo|nosotros|empresa|únete|oferta|disponible|hola|gracias|postulate|envía)\b/gu)||[]).length;
 if(/[¿¡ñ]/u.test(t)||esHits>=2)return 'other';
 const itHits=(t.match(/\b(?:cerchiamo|cercando|lavoro|posizione|azienda|candidati|nostro|opportunità|ricerca|siamo)\b/gu)||[]).length;
 if(itHits>=2)return 'other';
 const nlHits=(t.match(/\b(?:zoeken|vacature|collega|werken|onze|wij|bedrijf|opdracht|gezocht|solliciteer)\b/gu)||[]).length;
 if(nlHits>=2)return 'other';
 const plHits=(t.match(/\b(?:szukamy|praca|stanowisko|zespołu|zespolu|dołącz|dolacz|rekrutacja|zatrudnimy|oferujemy)\b/gu)||[]).length;
 if((t.match(/[ąćęłńóśźż]/gu)||[]).length>=2||plHits>=2)return 'other';
 const trHits=(t.match(/\b(?:arıyoruz|ekibimize|başvuru|çalışma|pozisyon|ilan)\b/gu)||[]).length;
 if((t.match(/[ğış]/gu)||[]).length>=2||trHits>=2)return 'other';
 return 'en';
}
export function postLanguage(p:Post):string{
 const a=p.analysis?.language;
 if(a==='other')return 'other';
 if(a&&a!=='uncertain'&&a!=='mixed')return a;
 return detectLanguage(p.text);
}
export function allowedLanguages(language?:string):Set<string>|null{
 if(!language)return null;
 if(language==='both')return new Set(['ru','en']);
 const parts=language.split('-').filter(Boolean);
 return parts.length?new Set(parts):null;
}
export function matchesLanguage(p:Post,language?:string):boolean{
 const allowed=allowedLanguages(language);
 if(!allowed)return true;
 const a=p.analysis?.language;
 if(a==='other')return false;
 if(a==='mixed'&&p.analysis?.languages?.length){
  return p.analysis.languages.some(l=>allowed.has(l));
 }
 return allowed.has(postLanguage(p));
}
const locationAliases:Record<string,readonly string[]>={
 canada:['canada','canadian','toronto','vancouver','montreal','calgary','ottawa','edmonton','ontario','quebec','alberta','british columbia'],
 канада:['canada','canadian','toronto','vancouver','montreal','calgary','ottawa','edmonton','ontario','quebec','alberta'],
 germany:['germany','deutschland','german','dach','berlin','munich','munchen','hamburg','frankfurt','cologne','koln','stuttgart','dusseldorf'],
 deutschland:['germany','deutschland','german','dach','berlin','munich','munchen','hamburg','frankfurt','cologne','koln','stuttgart','dusseldorf'],
 германия:['germany','deutschland','german','dach','berlin','munich','munchen','hamburg','frankfurt'],
 france:['france','french','paris','lyon','marseille','toulouse','bordeaux','lille','nantes','ile-de-france'],
 франция:['france','french','paris','lyon','marseille','toulouse','bordeaux','lille','nantes'],
 brazil:['brazil','brasil','brazilian','sao paulo','rio de janeiro','belo horizonte','curitiba','florianopolis','porto alegre','brasilia'],
 brasil:['brazil','brasil','brazilian','sao paulo','rio de janeiro','belo horizonte','curitiba','florianopolis','porto alegre','brasilia'],
 бразилия:['brazil','brasil','brazilian','sao paulo','rio de janeiro','belo horizonte','curitiba'],
 uk:['united kingdom','london','manchester','edinburgh','bristol','england'],
 usa:['usa','united states','new york','san francisco','austin','seattle','boston','chicago','los angeles'],
};
function stripDiacritics(s:string):string{
 return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}
export function matchesLocation(text:string,location?:string):boolean{
 const raw=(location||'').trim();
 if(!raw)return true;
 const hay=stripDiacritics(text);
 const needle=stripDiacritics(raw);
 if(hay.includes(needle))return true;
 const aliases=locationAliases[needle];
 if(!aliases)return false;
 return aliases.some(alias=>new RegExp(`(?:^|[^\\p{L}\\p{N}])${alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?:$|[^\\p{L}\\p{N}])`,'iu').test(hay));
}
export function assess(p:Post,f:Filters,now=Date.now()) {
  if(f.source&&postSource(p.source)!==f.source)return null;
  if(f.mode==='hr')return assessCandidate(p,f,now);
  if(!matchesLanguage(p,f.language))return null;
  const reasons:string[]=[];const matched=terms(f).find(t=>matchesTerm(p.text,t));
  const retrievedForRole=!!p.searchRole&&fold(p.searchRole)===fold(f.role);
  const ai=p.analysis&&fold(p.analysis.role)===fold(f.role)?p.analysis:undefined;
  const roleMatch=!!ai&&ai.relevance==='match'&&(ai.relevanceConfidence??0)>=0.7&&!!ai.roleEvidence;
  const roleDifferent=!!ai&&ai.relevance==='different'&&(ai.relevanceConfidence??0)>=0.8&&!!ai.roleEvidence;
  const aiHiring=!!ai&&ai.kind==='hiring'&&ai.confidence>=0.7&&!!ai.evidence&&roleMatch&&ai.roleEvidenceSource!=='url';
  if(roleDifferent)return null;
  if(!matched&&!retrievedForRole&&!aiHiring)return null;
  const verifiedExclusion=!!ai?.evidence&&ai.confidence>=0.8&&['seeking','closed','discussion','unrelated'].includes(ai.kind);
  if(verifiedExclusion||(closed.test(p.text)&&!aiHiring))return null;
  // Model-reviewed posts never receive a green badge merely from another vacancy's hiring keyword.
  const localHiring=/(?:wir\s+suchen|wir\s+stellen\s+ein|gesucht|offene\s+stelle|nous\s+(?:recrutons|recherchons)|on\s+recrute|rejoignez\s+notre\s+[eé]quipe|poste\s+[aà]\s+pourvoir|estamos\s+contratando|estamos\s+buscando|procuramos|vagas?\s+(?:abertas?|dispon[ií]veis?)|junte-se\s+ao\s+(?:nosso\s+)?time|venha\s+para\s+o\s+(?:nosso\s+)?time)/iu;
  const localSeeking=/(?:suche\s+(?:ich\s+)?(?:eine[nr]?\s+)?(?:job|arbeit|stelle)|je\s+cherche\s+(?:un\s+)?(?:emploi|poste)|procurando\s+(?:emprego|trabalho)|em\s+busca\s+de\s+(?:emprego|nova\s+oportunidade)|aberto\s+a\s+oportunidades|buscando\s+recoloca[cç][aã]o)/iu;
  const localClosed=/(?:stelle\s+(?:ist\s+)?besetzt|poste\s+(?:est\s+)?pourvu|recrutement\s+termin[eé]|vaga\s+(?:foi\s+)?(?:fechada|preenchida)|posi[cç][aã]o\s+(?:foi\s+)?preenchida|recrutamento\s+(?:encerrado|finalizado))/iu;
  if(localClosed.test(p.text)&&!aiHiring)return null;
  const isHiring=ai?aiHiring:!!matched&&(hiring.test(p.text)||localHiring.test(p.text)),isSeeking=(seeking.test(p.text)||localSeeking.test(p.text))&&!aiHiring;
  if((isSeeking&&!isHiring)||(f.hiringOnly&&(!isHiring||isSeeking)))return null;
  const projectStatus=f.mode==='freelance'?freelanceVerdict(p.text,ai,roleMatch,aiHiring,postSource(p.source)==='reddit'):undefined;
  if(f.mode==='freelance'&&!projectStatus)return null;
  if(f.days&&(p.postedAt===null||p.postedAt<now-f.days*86400000||p.postedAt>now+300000))return null;
  if(!matchesLocation(p.text,f.location))return null;
  const isRemote=/(?:remote|удал[её]н|дистанцион|homeoffice|home\s?office|t[eé]l[eé]travail|[aà]\s+distance|remoto)/iu.test(p.text)&&!/(?:no remote|not remote|без удал[её]н|kein\s+(?:remote|homeoffice)|pas\s+de\s+t[eé]l[eé]travail|sans\s+t[eé]l[eé]travail|n[aã]o\s+(?:[eé]\s+)?remoto|sem\s+home\s?office|vaga\s+presencial|100%\s+presencial)/iu.test(p.text);
  if(f.remote&&!isRemote)return null;
  const isHR=postSource(p.source)==='linkedin'&&hr.test(p.headline);if(f.hrOnly&&postSource(p.source)==='linkedin'&&!isHR)return null;
  reasons.push(matched?`Роль или синоним: ${matched}`:postSource(p.source)==='reddit'?'Найден поиском Reddit по этой роли; соответствие нужно проверить':'Найден поиском LinkedIn по этой роли; соответствие нужно проверить');if(ai)reasons.push(`DeepSeek: ${ai.reason}`);if(aiHiring)reasons.push('Модель определила найм по смыслу');else if(isHiring)reasons.push('Есть формулировка о найме');else reasons.push('Найм по выбранной профессии пока не подтверждён — пост оставлен для проверки');if(isSeeking)reasons.push('Есть признаки поиска работы автором; контекст нужно проверить');if(isHR)reasons.push('В профиле автора есть HR / Recruiting');if(isRemote)reasons.push('Указана удалённая работа');
  if(projectStatus)reasons.push(projectStatus==='confirmed'?'Проектный формат подтверждён контекстом поста':'Есть признаки проекта; условия и бюджет нужно уточнить');
  return {...p,reasons,projectStatus,score:(isHiring?3:0)+(isHR?1:0)+(isRemote?1:0)+(projectStatus==='confirmed'?2:0),isHiring:isHiring&&!isSeeking};
}
