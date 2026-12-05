'use client';
import {useEffect,useState} from 'react';
import {Check,Copy,RefreshCw,Sparkles,X} from 'lucide-react';
import type {Locale} from '../lib/locales';
import type {SearchMode} from '../lib/freelance';
import {trackEvent} from '../lib/analytics';

type CopyMap={
 trigger:string;
 title:string;
 bioLabel:string;
 bioPlaceholder:Record<SearchMode,string>;
 dmLabel:string;
 emailLabel:string;
 generate:string;
 regenerating:string;
 regenerate:string;
 subjectLabel:string;
 copy:string;
 copied:string;
 signInHint:string;
};

const copyByLocale:Record<Locale,CopyMap>={
 'en-ca':{
  trigger:'Draft reply',
  title:'AI first message',
  bioLabel:'About you (saved for future replies)',
  bioPlaceholder:{
   jobs:'e.g. 5 yrs Python & SQL, built analytics pipelines, based in Toronto, github.com/name',
   freelance:'e.g. Independent Webflow & Shopify dev, 20+ launches, available this week, portfolio.com',
   hr:'e.g. Hiring at Acme (Series A fintech, remote Canada, $130–150k CAD)',
  },
  dmLabel:'Short DM',
  emailLabel:'Email',
  generate:'Generate reply',
  regenerating:'Writing…',
  regenerate:'Regenerate',
  subjectLabel:'Subject',
  copy:'Copy',
  copied:'Copied',
  signInHint:'Sign in to generate personalized replies.',
 },
 de:{
  trigger:'Antwort entwerfen',
  title:'KI-Erstnachricht',
  bioLabel:'Kurz zu Ihnen (wird gespeichert)',
  bioPlaceholder:{
   jobs:'z. B. 5 J. Python & SQL, Data Pipelines, Standort Berlin/Remote, github.com/name',
   freelance:'z. B. Freelance Webflow-Entwickler, 20+ Projekte, ab sofort verfügbar, portfolio.de',
   hr:'z. B. Wir suchen bei Acme (B2B-SaaS, 100 % Remote DACH, 75–90k €)',
  },
  dmLabel:'Kurze DM',
  emailLabel:'E-Mail',
  generate:'Nachricht erstellen',
  regenerating:'Schreibe…',
  regenerate:'Neu erstellen',
  subjectLabel:'Betreff',
  copy:'Kopieren',
  copied:'Kopiert',
  signInHint:'Bitte anmelden, um personalisierte Antworten zu erstellen.',
 },
 fr:{
  trigger:'Rédiger une réponse',
  title:'Premier message IA',
  bioLabel:'À propos de vous (enregistré)',
  bioPlaceholder:{
   jobs:'ex. 5 ans Python & SQL, pipelines data, basé à Paris/remote, github.com/nom',
   freelance:'ex. Développeur Webflow indépendant, 20+ sites livrés, dispo cette semaine, portfolio.fr',
   hr:'ex. Recrutement chez Acme (SaaS B2B, full remote France, 55–65k €)',
  },
  dmLabel:'Message privé',
  emailLabel:'E-mail',
  generate:'Générer',
  regenerating:'Rédaction…',
  regenerate:'Régénérer',
  subjectLabel:'Objet',
  copy:'Copier',
  copied:'Copié',
  signInHint:'Connectez-vous pour générer des messages personnalisés.',
 },
 'pt-br':{
  trigger:'Escrever abordagem',
  title:'Primeira mensagem com IA',
  bioLabel:'Sobre você (salvo automaticamente)',
  bioPlaceholder:{
   jobs:'ex. 5 anos com Python e SQL, remoto Brasil, github.com/nome',
   freelance:'ex. Dev Webflow/Shopify freelancer, 20+ entregas, agenda aberta esta semana',
   hr:'ex. Vaga na Acme (Fintech, 100% remoto, faixa R$ 12–15k PJ)',
  },
  dmLabel:'DM curta',
  emailLabel:'E-mail',
  generate:'Gerar mensagem',
  regenerating:'Escrevendo…',
  regenerate:'Gerar outra',
  subjectLabel:'Assunto',
  copy:'Copiar',
  copied:'Copiado',
  signInHint:'Faça login para gerar mensagens personalizadas.',
 },
 ru:{
  trigger:'Написать отклик',
  title:'Первое сообщение (ИИ)',
  bioLabel:'Коротко о себе (сохраняется автоматически)',
  bioPlaceholder:{
   jobs:'напр.: 5 лет в Python/SQL, делал аналитику и dbt, удалённо, github.com/name',
   freelance:'напр.: фриланс Webflow/Shopify, 20+ проектов, свободен на этой неделе, portfolio.com',
   hr:'напр.: ищем в Acme (B2B SaaS, 100% удалёнка, вилка $4–5k)',
  },
  dmLabel:'Короткий DM',
  emailLabel:'Email',
  generate:'Сгенерировать',
  regenerating:'Пишем…',
  regenerate:'Другой вариант',
  subjectLabel:'Тема',
  copy:'Копировать',
  copied:'Скопировано',
  signInHint:'Войдите в аккаунт, чтобы генерировать персональные отклики.',
 },
};

const BIO_STORAGE_KEY='offlist_sender_bio';

export function OutreachDrawer({locale,postText,author,headline,role,mode,source,signedIn}:{locale:Locale;postText:string;author:string;headline?:string;role:string;mode:SearchMode;source?:string;signedIn:boolean}){
 const c=copyByLocale[locale]??copyByLocale['en-ca'];
 const [open,setOpen]=useState(false);
 const [format,setFormat]=useState<'dm'|'email'>('dm');
 const [bio,setBio]=useState('');
 const [subject,setSubject]=useState('');
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [err,setErr]=useState('');
 const [copied,setCopied]=useState(false);

 useEffect(()=>{
  if(!open)return;
  try{const saved=localStorage.getItem(BIO_STORAGE_KEY);if(saved)setBio(saved);}catch{}
 },[open]);

 function onBioChange(v:string){
  setBio(v);
  try{localStorage.setItem(BIO_STORAGE_KEY,v);}catch{}
 }

 async function generate(){
  if(!signedIn){
   window.location.assign('/auth?return_to='+encodeURIComponent(window.location.pathname+window.location.search));
   return;
  }
  setBusy(true);setErr('');
  try{
   const res=await fetch('/api/outreach',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({postText,author,headline,role,mode,format,senderBio:bio,source}),
   });
   const data=await res.json() as {subject?:string;message?:string;error?:string;signInUrl?:string};
   if(res.status===401&&data.signInUrl){window.location.assign('/auth?return_to='+encodeURIComponent(window.location.pathname+window.location.search));return;}
   if(!res.ok)throw new Error(data.error||'Could not generate reply.');
   setSubject(data.subject||'');
   setMessage(data.message||'');
   trackEvent('outreach_generate',{mode,format});
  }catch(e){
   setErr(e instanceof Error?e.message:'Could not generate reply.');
  }finally{
   setBusy(false);
  }
 }

 async function copyResult(){
  const full=format==='email'&&subject?`${c.subjectLabel}: ${subject}\n\n${message}`:message;
  try{
   await navigator.clipboard.writeText(full);
   trackEvent('outreach_copy',{mode,format});
   setCopied(true);
   setTimeout(()=>setCopied(false),2000);
  }catch{}
 }

 if(!open){
  return <button type="button" className="outreach-trigger" onClick={()=>setOpen(true)}>
   <Sparkles size={14}/>{c.trigger}
  </button>;
 }

 return <div className="outreach-panel">
  <div className="outreach-head">
   <strong><Sparkles size={14}/>{c.title}</strong>
   <div className="outreach-format">
    <button type="button" className={format==='dm'?'active':undefined} onClick={()=>setFormat('dm')}>{c.dmLabel}</button>
    <button type="button" className={format==='email'?'active':undefined} onClick={()=>setFormat('email')}>{c.emailLabel}</button>
   </div>
   <button type="button" className="outreach-close" aria-label="Close" onClick={()=>setOpen(false)}><X size={14}/></button>
  </div>
  <label className="outreach-bio">
   <span>{c.bioLabel}</span>
   <input type="text" value={bio} maxLength={600} onChange={e=>onBioChange(e.target.value)} placeholder={c.bioPlaceholder[mode]}/>
  </label>
  {err&&<p className="outreach-err" role="alert">{err}</p>}
  {message?<>
   {format==='email'&&subject&&<div className="outreach-subject"><span>{c.subjectLabel}:</span><input type="text" value={subject} onChange={e=>setSubject(e.target.value)}/></div>}
   <textarea className="outreach-output" rows={format==='email'?6:4} value={message} onChange={e=>setMessage(e.target.value)}/>
   <div className="outreach-actions">
    <button type="button" className="primary outreach-copy" onClick={()=>void copyResult()}>
     {copied?<><Check size={14}/>{c.copied}</>:<><Copy size={14}/>{c.copy}</>}
    </button>
    <button type="button" className="secondary outreach-regen" disabled={busy} onClick={()=>void generate()}>
     <RefreshCw size={13}/>{busy?c.regenerating:c.regenerate}
    </button>
   </div>
  </>:<div className="outreach-actions">
   <button type="button" className="primary outreach-gen" disabled={busy} onClick={()=>void generate()}>
    <Sparkles size={14}/>{busy?c.regenerating:c.generate}
   </button>
   {!signedIn&&<small className="outreach-hint">{c.signInHint}</small>}
  </div>}
 </div>;
}
