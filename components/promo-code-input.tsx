'use client';
import {useState} from 'react';
import {Check,Tag,X} from 'lucide-react';
import type {Locale} from '../lib/locales';
import {isSeoPromoCode,SEO_PROMO_CODE,SEO_PROMO_DISCOUNT_PCT} from '../lib/promo';
import {trackEvent} from '../lib/analytics';

type Copy={
 placeholder:string;
 apply:string;
 applied:string;
 remove:string;
 invalid:string;
};

const copyByLocale:Record<Locale,Copy>={
 'en-ca':{
  placeholder:'Promo code',
  apply:'Apply',
  applied:`${SEO_PROMO_CODE} (-${SEO_PROMO_DISCOUNT_PCT}% on first Week Pass)`,
  remove:'Remove promo code',
  invalid:'Code not recognized. Check spelling and try again.',
 },
 de:{
  placeholder:'Rabattcode',
  apply:'Anwenden',
  applied:`${SEO_PROMO_CODE} (-${SEO_PROMO_DISCOUNT_PCT} % auf den ersten Wochenpass)`,
  remove:'Rabattcode entfernen',
  invalid:'Code nicht erkannt. Bitte Schreibweise prüfen.',
 },
 fr:{
  placeholder:'Code promo',
  apply:'Appliquer',
  applied:`${SEO_PROMO_CODE} (-${SEO_PROMO_DISCOUNT_PCT} % sur le 1er Pass Semaine)`,
  remove:'Retirer le code promo',
  invalid:'Code non reconnu. Vérifiez l’orthographe.',
 },
 'pt-br':{
  placeholder:'Cupom de desconto',
  apply:'Aplicar',
  applied:`${SEO_PROMO_CODE} (-${SEO_PROMO_DISCOUNT_PCT}% no 1º Passe Semanal)`,
  remove:'Remover cupom',
  invalid:'Cupom não reconhecido. Confira o código e tente novamente.',
 },
 ru:{
  placeholder:'Промокод',
  apply:'Применить',
  applied:`${SEO_PROMO_CODE} (−${SEO_PROMO_DISCOUNT_PCT}% на первый недельный пропуск)`,
  remove:'Убрать промокод',
  invalid:'Промокод не найден. Проверьте написание.',
 },
};

export function PromoCodeInput({locale,promoCode,onApply,onClear}:{locale:Locale;promoCode:string;onApply:(code:string)=>void;onClear:()=>void}){
 const c=copyByLocale[locale]??copyByLocale['en-ca'];
 const [draft,setDraft]=useState('');
 const [err,setErr]=useState('');

 function submit(){
  if(isSeoPromoCode(draft)){
   onApply(SEO_PROMO_CODE);
   trackEvent('promo_apply',{code:SEO_PROMO_CODE,locale});
   setDraft('');
   setErr('');
  }else{
   setErr(c.invalid);
  }
 }

 if(promoCode){
  return <div className="promo-applied" role="status">
   <span><Check size={14}/><b>{c.applied}</b></span>
   <button type="button" className="promo-clear" aria-label={c.remove} onClick={()=>{onClear();setErr('');}}><X size={14}/></button>
  </div>;
 }

 return <div className="promo-input-wrap">
  <div className="promo-input-row">
   <Tag size={14} className="promo-input-icon"/>
   <input
    type="text"
    value={draft}
    onChange={e=>{setDraft(e.target.value);if(err)setErr('');}}
    onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();submit();}}}
    placeholder={c.placeholder}
    aria-label={c.placeholder}
    maxLength={32}
    autoComplete="off"
    spellCheck={false}
   />
   <button type="button" className="secondary promo-apply-btn" onClick={submit} disabled={!draft.trim()}>{c.apply}</button>
  </div>
  {err&&<p className="promo-error" role="alert">{err}</p>}
 </div>;
}
