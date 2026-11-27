'use client';
import {useEffect,useState} from 'react';
import {localeInfo,publicLocales,type Locale,type SiteLocale} from '../lib/locales';
export function LanguageSwitch({locale,section='',paths}:{locale:Locale;section?:string;paths?:Partial<Record<SiteLocale,string>>}){
 const [suffix,setSuffix]=useState('');
 useEffect(()=>{setSuffix(paths?'':window.location.search);},[paths]);
 return <nav className="language-switch" aria-label={locale==='de'?'Sprache wählen':locale==='fr'?'Choisir la langue':locale==='pt-br'?'Escolher idioma':'Choose language'}>{publicLocales.map(l=>{const target=paths?.[l]??('/'+l+section);return <a key={l} lang={localeInfo[l].lang} hrefLang={localeInfo[l].lang} href={target+suffix} onClick={event=>{if(!paths)event.currentTarget.href=target+window.location.search;}} aria-current={locale===l?'page':undefined}>{localeInfo[l].label}</a>;})}</nav>;
}
