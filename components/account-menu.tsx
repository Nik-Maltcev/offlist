'use client';
import {useEffect,useRef,useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {translate} from '../lib/i18n';
import type {Locale} from '../lib/locales';
export function AccountMenu({locale}:{locale:Locale}){
 const [account,setAccount]=useState<{enabled:boolean;user:{username:string}|null}|null>(null);
 const [open,setOpen]=useState(false);
 const rootRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{fetch('/auth/me').then(r=>r.ok?r.json():null).then(value=>{if(value&&typeof value==='object'&&'enabled' in value)setAccount(value as {enabled:boolean;user:{username:string}|null});else setAccount({enabled:false,user:null});}).catch(()=>setAccount({enabled:false,user:null}));},[]);
 useEffect(()=>{
  if(!open)return;
  function onKey(e:KeyboardEvent){if(e.key==='Escape')setOpen(false);}
  function onDown(e:MouseEvent){const root=rootRef.current;if(root&&!root.contains(e.target as Node))setOpen(false);}
  document.addEventListener('keydown',onKey);
  document.addEventListener('mousedown',onDown);
  return()=>{document.removeEventListener('keydown',onKey);document.removeEventListener('mousedown',onDown);};
 },[open]);
 if(!account)return null;
 const returnTo='/auth?return_to='+encodeURIComponent(typeof window==='undefined'?'/'+locale:window.location.pathname+window.location.search);
 if(!account.user){
  const label=locale==='de'?'Anmelden':locale==='fr'?'Se connecter':locale==='pt-br'?'Entrar':locale==='ru'?'Войти':'Sign in';
  return <a className="account-link" href={returnTo}>{label}</a>;
 }
 const email=account.user.username;
 const short=email.length>26?email.slice(0,24)+'…':email;
 return <div className="account-menu-wrap" ref={rootRef}>
  <button type="button" className="account-menu" aria-expanded={open} aria-label={translate(locale,'Ваш аккаунт')} title={email} onClick={()=>setOpen(o=>!o)}>{short}<ChevronDown size={14}/></button>
  {open&&<div className="account-drop">
   <span className="account-email">{email}</span>
   <a href={'/'+locale+'/account'} onClick={()=>setOpen(false)}>{translate(locale,'Мои вакансии')}</a>
   <a href={'/'+locale+'/tasks'} onClick={()=>setOpen(false)}>{translate(locale,'Задачи')}</a>
   <a href={'/'+locale+'/candidates'} onClick={()=>setOpen(false)}>{translate(locale,'Кандидаты')}</a>
   <span className="account-divider"/>
   <a href={returnTo} onClick={()=>setOpen(false)}>{translate(locale,'Мой аккаунт')}</a>
   <form method="post" action="/auth/logout"><button type="submit">{translate(locale,'Выйти')}</button></form>
  </div>}
 </div>;
}