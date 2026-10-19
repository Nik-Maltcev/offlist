import {searchTerms,uniqueTerms} from './roles.ts';
import type {SearchInput} from './apify.ts';
export function redditQueries(input:Pick<SearchInput,'role'|'aliases'|'language'|'mode'>,aliases:string[]=[]){
 const titles=searchTerms(input.role,[input.aliases,...aliases].join(','),input.language);
 const quote=(s:string)=>'"'+s.replace(/["\\\n\r]/g,' ').trim()+'"';
 const broad=titles.map(t=>/\s/.test(t)?quote(t):t);
 const signals=input.mode==='freelance'?'hiring OR commission OR budget OR freelance OR "paid project"':'hiring OR vacancy OR "looking for" OR "we need"';
 return uniqueTerms([...broad,...titles.slice(0,3).map(t=>quote(t)+' AND ('+signals+')')]);
}
