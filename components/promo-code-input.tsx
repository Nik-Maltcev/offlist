'use client';
import {useState} from 'react';
import {Check,Tag,X} from 'lucide-react';
import type {Locale} from '../lib/locales';
import {promoDiscountPct,validPromoCode} from '../lib/promo';
import {trackEvent} from '../lib/analytics';

type Copy={
 placeholder:string;
 apply:string;
 applied:(code:string,pct:number)=>string;
 remove:string;
 invalid:string;
};

const copyByLocale:Record<Locale,Copy>={
 'en-ca':{
  placeholder:'Promo code',
  apply:'Apply',
  applied:(code,pct)=>`${code} (-${pct}% on first 3-search pack)`,
  remove:'Remove promo code',
  invalid:'Code not recognized. Check spelling and try again.',
 },
 de:{
  placeholder:'Rabattcode',
  apply:'Anwenden',
  applied:(code,pct)=>`${code} (-${pct} % auf das erste 3-Suchen-Paket)`,
  remove:'Rabattcode entfernen',
  invalid:'Code nicht erkannt. Bitte Schreibweise prüfen.',
 },
 fr:{
  placeholder:'Code promo',
  apply:'Appliquer',
  applied:(code,pct)=>`${code} (-${pct} % sur le 1er pack 3 recherches)`,
  remove:'Retirer le code promo',
  invalid:'Code non reconnu. Vérifiez l’orthographe.',
 },
 'pt-br':{
  placeholder:'Cupom de desconto',
  apply:'Aplicar',
  applied:(code,pct)=>`${code} (-${pct}% no 1º pacote de 3 buscas)`,
  remove:'Remover cupom',
  invalid:'Cupom não reconhecido. Confira o código e tente novamente.',
 },
 ru:{
  placeholder:'Промокод',
  apply:'Применить',
  applied:(code,pct)=>`${code} (−${pct}% на первый пакет 3 поиска)`,
  remove:'Убрать промокод',
  invalid:'Промокод не найден. Проверьте написание.',
 },
};

export function PromoCodeInput({locale,promoCode,onApply,onClear}:{locale:Locale;promoCode:string;onApply:(code:string)=>void;onClear:()=>void}){
 const c=copyByLocale[locale]??copyByLocale['en-ca'];
 const [draft,setDraft]=useState('');
 const [err,setErr]=useState('');

 function submit(){
  const valid=validPromoCode(draft);
  if(valid){
   onApply(valid);
   trackEvent('promo_apply',{code:valid,locale});
   setDraft('');
   setErr('');
  }else{
   setErr(c.invalid);
  }
 }

 if(promoCode){
  const pct=promoDiscountPct(promoCode)||30;
  return <div className="promo-applied" role="status">
   <span><Check size={14}/><b>{c.applied(promoCode,pct)}</b></span>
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
