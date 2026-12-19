import {isSiteLocale,type SiteLocale} from './locales.ts';

const COUNTRY_LOCALE:Record<string,SiteLocale>={
 DE:'de',AT:'de',LI:'de',
 FR:'fr',MC:'fr',
 BR:'pt-br',PT:'pt-br',AO:'pt-br',MZ:'pt-br',
};

function readCookie(cookieHeader:string|null|undefined,name:string):string{
 if(!cookieHeader)return '';
 for(const part of cookieHeader.split(';')){
  const idx=part.indexOf('=');
  if(idx===-1)continue;
  if(part.slice(0,idx).trim()===name)return decodeURIComponent(part.slice(idx+1).trim());
 }
 return '';
}

function fromAcceptLanguage(header:string|null|undefined):SiteLocale|null{
 if(!header)return null;
 const items=header.split(',').map(part=>{
  const [rawTag,...params]=part.trim().split(';');
  const tag=(rawTag||'').trim().toLowerCase();
  let q=1;
  for(const p of params){
   const m=/^\s*q\s*=\s*([0-9.]+)/i.exec(p);
   if(m)q=Number(m[1]);
  }
  return {tag,q:Number.isFinite(q)?q:0};
 }).filter(x=>x.tag&&x.q>0).sort((a,b)=>b.q-a.q);
 for(const {tag} of items){
  if(tag==='de'||tag.startsWith('de-'))return 'de';
  if(tag==='fr'||tag.startsWith('fr-'))return 'fr';
  if(tag==='pt'||tag.startsWith('pt-'))return 'pt-br';
  if(tag==='en'||tag.startsWith('en-'))return 'en-ca';
 }
 return null;
}

export function detectLocale(input:{cookieHeader?:string|null;acceptLanguage?:string|null;country?:string|null}):SiteLocale{
 const saved=readCookie(input.cookieHeader,'offlist_locale');
 if(isSiteLocale(saved))return saved;
 const byLang=fromAcceptLanguage(input.acceptLanguage);
 if(byLang)return byLang;
 const cc=(input.country||'').trim().toUpperCase();
 if(cc&&COUNTRY_LOCALE[cc])return COUNTRY_LOCALE[cc];
 return 'en-ca';
}
