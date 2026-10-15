'use client';
import {useEffect,useState} from 'react';
import {localeInfo,publicLocales,type Locale} from '../lib/locales';
export function LanguageSwitch({locale}:{locale:Locale}){
 const [suffix,setSuffix]=useState('');
 useEffect(()=>{setSuffix(window.location.search);},[]);
 return <nav className="language-switch" aria-label={locale==='de'?'Sprache wählen':locale==='fr'?'Choisir la langue':'Choose language'}>{publicLocales.map(l=><a key={l} lang={localeInfo[l].lang} hrefLang={localeInfo[l].lang} href={'/'+l+suffix} onClick={event=>{event.currentTarget.href='/'+l+window.location.search;}} aria-current={locale===l?'page':undefined}>{localeInfo[l].label}</a>)}</nav>;
}
