import {uiCopy} from './ui-copy.ts';
import {serverCopy} from './server-copy.ts';
import type {Locale} from './locales.ts';
export const translationRows=[...uiCopy,...serverCopy];
const maps=Object.fromEntries((['en-ca','de','fr','pt-br'] as const).map((locale,i)=>[locale,new Map(translationRows.map(row=>[row[0],row[i+1]]))])) as Record<Exclude<Locale,'ru'>,Map<string,string>>;
const fragments=[...translationRows].filter(row=>row[0].length>=4).sort((a,b)=>b[0].length-a[0].length);
export function translate(locale:Locale,value:string){
 if(locale==='ru'||!value)return value;
 const exact=maps[locale].get(value);if(exact!==undefined)return exact;
 let out=value;for(const row of fragments){if(out.includes(row[0]))out=out.replaceAll(row[0],()=>maps[locale].get(row[0])!);}
 return out;
}
