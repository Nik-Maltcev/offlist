'use client';
import {useEffect,useState} from 'react';
import {localeInfo,publicLocales,type Locale,type SiteLocale} from '../lib/locales';
const shortLabel:Record<SiteLocale,string>={'en-ca':'EN',de:'DE',fr:'FR','pt-br':'PT'};
export function LanguageSwitch({locale,section='',paths}:{locale:Locale;section?:string;paths?:Partial<Record<SiteLocale,string>>}){
 const [suffix,setSuffix]=useState('');
 useEffect(()=>{setSuffix(paths?'':window.location.search);},[paths]);
 const aria=locale==='de'?'Sprache wählen':locale==='fr'?'Choisir la langue':locale==='pt-br'?'Escolher idioma':'Choose language';
 const remember=(l:SiteLocale)=>{try{document.cookie='offlist_locale='+encodeURIComponent(l)+'; path=/; max-age=31536000; SameSite=Lax';}catch{}};
 return <>
  <nav className="language-switch" aria-label={aria}>{publicLocales.map(l=>{const target=paths?.[l]??('/'+l+section);return <a key={l} lang={localeInfo[l].lang} hrefLang={localeInfo[l].lang} href={target+suffix} onClick={event=>{remember(l);if(!paths)event.currentTarget.href=target+window.location.search;}} aria-current={locale===l?'page':undefined}>{localeInfo[l].label}</a>;})}</nav>
  <select className="language-select-mobile" aria-label={aria} value={publicLocales.includes(locale as SiteLocale)?locale:'en-ca'} onChange={e=>{const l=e.target.value as SiteLocale;remember(l);const target=paths?.[l]??('/'+l+section);window.location.assign(target+(paths?'':window.location.search));}}>{publicLocales.map(l=><option key={l} value={l}>{shortLabel[l]}</option>)}</select>
 </>;
}
