'use client';
import {useEffect,useState} from 'react';
import {translate} from '../lib/i18n';
import type {Locale} from '../lib/locales';

export type FontVersion='plex'|'jetbrains'|'fira'|'hack';
const STORAGE_KEY='offlist-font-version';

const FONTS:readonly {id:FontVersion;short:string;label:string}[]=[
 {id:'plex',short:'Plex',label:'IBM Plex'},
 {id:'jetbrains',short:'JB Mono',label:'JetBrains Mono'},
 {id:'fira',short:'Fira',label:'Fira Code'},
 {id:'hack',short:'Hack',label:'Hack'},
];

export function FontSwitch({locale}:{locale:Locale}){
 const t=(v:string)=>translate(locale,v);
 const [font,setFont]=useState<FontVersion>('plex');

 useEffect(()=>{
  try{
   const current=document.documentElement.getAttribute('data-font') as FontVersion|null;
   if(current&&FONTS.some(f=>f.id===current)){setFont(current);return;}
   const saved=localStorage.getItem(STORAGE_KEY) as FontVersion|null;
   if(saved&&FONTS.some(f=>f.id===saved)){
    setFont(saved);
    if(saved==='plex')document.documentElement.removeAttribute('data-font');
    else document.documentElement.setAttribute('data-font',saved);
   }
  }catch{}
 },[]);

 function apply(next:FontVersion){
  setFont(next);
  try{
   if(next==='plex'){
    document.documentElement.removeAttribute('data-font');
    localStorage.setItem(STORAGE_KEY,'plex');
   }else{
    document.documentElement.setAttribute('data-font',next);
    localStorage.setItem(STORAGE_KEY,next);
   }
  }catch{}
 }

 return <div className="font-switch" role="group" aria-label={t('Шрифт интерфейса')}>
  {FONTS.map(f=>(
   <button
    key={f.id}
    type="button"
    className={'font-switch-btn'+(font===f.id?' active':'')}
    aria-pressed={font===f.id}
    onClick={()=>apply(f.id)}
    title={f.label}
   >
    {f.short}
   </button>
  ))}
 </div>;
}
