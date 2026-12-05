'use client';
import {useState} from 'react';
import {ArrowRight,Check,Copy,Tag} from 'lucide-react';
import type {SiteLocale} from '../lib/locales';
import {SEO_PROMO_CODE,seoPromoCopy,withPromoParam} from '../lib/promo';
import {trackEvent} from '../lib/analytics';

export function SeoPromoBanner({locale,href}:{locale:SiteLocale;href:string}){
 const [copied,setCopied]=useState(false);
 const copy=seoPromoCopy[locale];
 const target=withPromoParam(href);

 async function copyCode(){
  try{
   await navigator.clipboard.writeText(SEO_PROMO_CODE);
   trackEvent('promo_copy',{code:SEO_PROMO_CODE,locale});
   setCopied(true);
   setTimeout(()=>setCopied(false),2500);
  }catch{}
 }

 return <aside className="seo-promo-banner" aria-label={copy.badge}>
  <div className="seo-promo-copy">
   <span className="seo-promo-badge"><Tag size={12}/>{copy.badge}</span>
   <strong>{copy.heading}</strong>
   <p>{copy.body}</p>
   <small>{copy.finePrint}</small>
  </div>
  <div className="seo-promo-actions">
   <button type="button" className="seo-promo-code" onClick={()=>void copyCode()} aria-label={`${copy.codeLabel}: ${SEO_PROMO_CODE}`}>
    <span>{SEO_PROMO_CODE}</span>
    {copied?<Check size={14}/>:<Copy size={14}/>}
    <em>{copied?copy.copiedLabel:copy.copyLabel}</em>
   </button>
   <a className="primary seo-promo-cta" href={target} onClick={()=>trackEvent('promo_cta_click',{code:SEO_PROMO_CODE,locale})}>{copy.ctaLabel}<ArrowRight size={15}/></a>
  </div>
 </aside>;
}
