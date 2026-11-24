import type {Locale} from './locales.ts';

export type Price={currency:string;amountCents:number;label:string};

const PRICES:Record<Locale,Price>={
 'en-ca':{currency:'usd',amountCents:1000,label:'$10'},
 de:{currency:'usd',amountCents:1000,label:'$10'},
 fr:{currency:'usd',amountCents:1000,label:'$10'},
 'pt-br':{currency:'usd',amountCents:1000,label:'$10'},
 ru:{currency:'usd',amountCents:1000,label:'$10'},
};

export function priceFor(locale?:Locale|null):Price{return PRICES[(locale??'ru') as Locale]??PRICES.ru;}