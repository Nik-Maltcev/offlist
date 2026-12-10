import type {SiteLocale} from './locales.ts';
import type {SearchMode} from './freelance.ts';

export const SEO_PROMO_CODE='OFFLIST30';
export const SEO_PROMO_DISCOUNT_PCT=30;
export const PROMO_50_CODE='OFFLIST50';
export const PROMO_50_DISCOUNT_PCT=50;
export const PROMO_ORDER_SOURCE='paypal_order_promo30';
export const PROMO_50_ORDER_SOURCE='paypal_order_promo50';

export function normalizePromoCode(value:unknown):string{
 return typeof value==='string'?value.trim().toUpperCase():'';
}

export function promoDiscountPct(value:unknown):number{
 const norm=normalizePromoCode(value);
 if(norm===PROMO_50_CODE)return PROMO_50_DISCOUNT_PCT;
 if(norm===SEO_PROMO_CODE)return SEO_PROMO_DISCOUNT_PCT;
 return 0;
}

export function validPromoCode(value:unknown):string{
 const norm=normalizePromoCode(value);
 if(norm===PROMO_50_CODE)return PROMO_50_CODE;
 if(norm===SEO_PROMO_CODE)return SEO_PROMO_CODE;
 return '';
}

export function isSeoPromoCode(value:unknown):boolean{
 return promoDiscountPct(value)>0;
}

export function discountedCents(amountCents:number,promoCode?:string):number{
 const pct=promoDiscountPct(promoCode);
 if(!pct)return amountCents;
 return Math.round(amountCents*(100-pct)/100);
}

export function formatUsd(cents:number):string{
 return '$'+(cents/100).toFixed(2);
}

export type SeoPromoCopy={
 badge:string;
 heading:string;
 body:string;
 codeLabel:string;
 copyLabel:string;
 copiedLabel:string;
 ctaLabel:string;
 finePrint:string;
};

export const seoPromoCopy:Record<SiteLocale,SeoPromoCopy>={
 'en-ca':{
  badge:'First-purchase offer · -30%',
  heading:'Get 30% off your first Offlist Week Pass',
  body:'Start with 10 matching posts free after sign-in, then unlock full search results and your personal board for $6.93 (instead of $9.90) — or $13.93 for FOR HR.',
  codeLabel:'Promo code',
  copyLabel:'Copy code',
  copiedLabel:'Copied!',
  ctaLabel:'Apply 30% off & search',
  finePrint:'Applies automatically on your first Week Pass checkout.',
 },
 de:{
  badge:'Erstbesteller-Angebot · -30 %',
  heading:'30 % Rabatt auf Ihren ersten Offlist-Wochenpass',
  body:'Starten Sie mit 10 kostenlosen passenden Beiträgen nach Anmeldung und schalten Sie die volle Suche für 6,93 $ (statt 9,90 $) frei — bzw. 13,93 $ für FÜR HR.',
  codeLabel:'Rabattcode',
  copyLabel:'Code kopieren',
  copiedLabel:'Kopiert!',
  ctaLabel:'30 % sichern & suchen',
  finePrint:'Wird beim ersten Wochenpass automatisch im Checkout angewendet.',
 },
 fr:{
  badge:'Offre première commande · -30 %',
  heading:'-30 % sur votre premier Pass Semaine Offlist',
  body:'Commencez avec 10 posts pertinents gratuits après connexion, puis débloquez l’accès complet pour 6,93 $ (au lieu de 9,90 $) — ou 13,93 $ en mode POUR RH.',
  codeLabel:'Code promo',
  copyLabel:'Copier le code',
  copiedLabel:'Copié !',
  ctaLabel:'Activer -30 % et chercher',
  finePrint:'Appliqué automatiquement lors de votre premier achat de Pass Semaine.',
 },
 'pt-br':{
  badge:'Oferta de primeira compra · -30%',
  heading:'Ganhe 30% OFF no seu primeiro Passe Semanal Offlist',
  body:'Comece com 10 posts compatíveis grátis após login e desbloqueie a busca completa por US$ 6,93 (em vez de US$ 9,90) — ou US$ 13,93 no modo PARA RH.',
  codeLabel:'Cupom',
  copyLabel:'Copiar cupom',
  copiedLabel:'Copiado!',
  ctaLabel:'Aplicar 30% OFF e buscar',
  finePrint:'Aplicado automaticamente na sua primeira compra do Passe Semanal.',
 },
};

export function withPromoParam(href:string):string{
 const sep=href.includes('?')?'&':'?';
 return `${href}${sep}promo=${SEO_PROMO_CODE}`;
}

export function promoPriceSummary(mode:SearchMode):{regular:string;discounted:string}{
 return mode==='hr'?{regular:'$19.90',discounted:'$13.93'}:{regular:'$9.90',discounted:'$6.93'};
}
