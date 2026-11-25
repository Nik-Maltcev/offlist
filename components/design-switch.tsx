'use client';
import {useEffect,useState} from 'react';
import {translate} from '../lib/i18n';
import type {Locale} from '../lib/locales';

export type DesignVersion='v1'|'v2';
const STORAGE_KEY='offlist-design-version';

export function DesignSwitch({locale}:{locale:Locale}){
 const t=(v:string)=>translate(locale,v);
 const [version,setVersion]=useState<DesignVersion>('v1');

 useEffect(()=>{
  try{
   const current=document.documentElement.getAttribute('data-design');
   if(current==='v2'){setVersion('v2');return;}
   const saved=localStorage.getItem(STORAGE_KEY);
   if(saved==='v2'){
    setVersion('v2');
    document.documentElement.setAttribute('data-design','v2');
   }
  }catch{}
 },[]);

 function apply(next:DesignVersion){
  setVersion(next);
  try{
   if(next==='v2'){
    document.documentElement.setAttribute('data-design','v2');
    localStorage.setItem(STORAGE_KEY,'v2');
   }else{
    document.documentElement.removeAttribute('data-design');
    localStorage.setItem(STORAGE_KEY,'v1');
   }
  }catch{}
 }

 return <div className="design-switch" role="group" aria-label={t('Версия дизайна')}>
  <button type="button" className={'design-switch-btn'+(version==='v1'?' active':'')} aria-pressed={version==='v1'} onClick={()=>apply('v1')} title={t('Минималистичная светлая тема')}>
   <span className="design-dot v1"/>
   <span>V1</span>
  </button>
  <button type="button" className={'design-switch-btn'+(version==='v2'?' active':'')} aria-pressed={version==='v2'} onClick={()=>apply('v2')} title={t('Контрастная студийная тема')}>
   <span className="design-dot v2"/>
   <span>V2</span>
  </button>
 </div>;
}
