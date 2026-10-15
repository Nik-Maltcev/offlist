'use client';
import {useEffect,useState,useRef} from 'react';
import {Mail,Search,LoaderCircle} from 'lucide-react';
import {translate} from '../lib/i18n';
import {localeInfo,type Locale} from '../lib/locales';
import {profileUrl,type ContactProvider,type ContactResult} from '../lib/contacts';
type Props={locale?:Locale;postId:string;searchId?:string;profile:string;demo?:boolean;text:string};
export function AuthorContact({locale='ru',postId,searchId,profile,demo,text}:Props){
 const t=(value:string)=>translate(locale,value);
 const [results,setResults]=useState<Partial<Record<ContactProvider,ContactResult>>>({}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[extraReady,setExtraReady]=useState(false);
 const alive=useRef(true),active=useRef(false);const linked=profileUrl(profile),emailInPost=text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 async function request(provider:ContactProvider,start=false){
  if(!searchId||active.current)return;active.current=true;setBusy(true);setError('');
  try{const data={searchId,postId,provider},response=await fetch('/api/contacts'+(start?'':'?'+new URLSearchParams(data)),start?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:undefined),body=await response.json() as {error?:string;result:ContactResult;fullenrichReady:boolean};
   if(!response.ok)throw new Error(body.error||t("Не удалось найти почту."));
   if(alive.current){setResults(r=>({...r,[provider]:body.result}));setExtraReady(body.fullenrichReady);if(body.result.error)setError(body.result.error);}
  }catch(e){if(alive.current)setError(e instanceof Error?e.message:t("Не удалось найти почту."));}finally{active.current=false;if(alive.current)setBusy(false);}
 }
 useEffect(()=>{if(searchId&&!demo&&linked){void request('apify').then(()=>request('fullenrich'));}},[searchId,postId,linked,demo]);
 const primary=results.apify,extra=results.fullenrich,pending=extra?.status==='starting'||extra?.status==='running'?'fullenrich':primary?.status==='starting'||primary?.status==='running'?'apify':null;
 useEffect(()=>{if(!pending)return;const timer=setTimeout(()=>void request(pending),Math.max(5,results[pending]?.retryAfter??30)*1000);return()=>clearTimeout(timer);},[pending,results,busy]);
 useEffect(()=>{if(primary?.status==='not_found'&&!extra)void request('fullenrich');},[primary?.status]);
 if(demo)return null;
 if(emailInPost)return <div className="author-contact"><Mail size={15}/><a href={'mailto:'+emailInPost}>{emailInPost}</a><small>{t("Указана в посте")}</small></div>;
 if(!searchId||!linked)return null;
 const result=extra?.status==='found'?extra:primary?.status==='found'?primary:null;
 return <section className="author-contact" aria-label={t("Рабочая почта автора")}>
  <div className="contact-heading"><Mail size={15}/><b>{t("Связаться с автором")}</b></div>
  {result?<div className="contact-results">{result.emails.map(e=><div key={e.email}><a href={'mailto:'+e.email}>{e.email}</a><span>{e.verified?t("Подтверждена сервисом"):t("Доставляемость не подтверждена")}</span></div>)}<small>{result.provider==='apify'?'Apify':'FullEnrich'} · {result.checkedAt?new Date(result.checkedAt).toLocaleDateString(localeInfo[locale].lang):''}</small></div>:pending?<p role="status"><LoaderCircle size={14} className="contact-spinner"/> {pending==='apify'?t("Apify ищет рабочую почту…"):t("FullEnrich ищет в дополнительных источниках…")} {' '}{t("Можно вернуться к посту позже.")}</p>:primary?.status==='not_found'?<><p>{t("Apify не нашёл рабочую почту.")}</p>{extra?.status==='not_found'?<p>{t("FullEnrich тоже не нашёл почту.")}</p>:<button className="secondary" disabled={busy||!extraReady} onClick={()=>void request('fullenrich',true)}><Search size={13}/>{extra?.status==='failed'?t("Повторить поиск FullEnrich"):t("Поискать через FullEnrich")}</button>}{!extraReady&&<small>{t("Дополнительный поиск пока недоступен.")}</small>}</>:<button className="secondary" disabled={busy} onClick={()=>void request('apify',true)}><Search size={13}/>{busy?t("Проверяем…"):primary?.status==='failed'?t("Повторить поиск почты"):t("Найти рабочую почту")}</button>}
  {error&&<p role="alert" className="contact-error">{t(error)}</p>}
  {!result&&!pending&&<small>{t("Поиск запускается по нажатию. Найденные контакты сохраняются.")}</small>}
 </section>;
}
