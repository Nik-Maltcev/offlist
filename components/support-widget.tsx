'use client';
import {useState} from 'react';
import {Check,MessageSquare,Send,X} from 'lucide-react';
import type {SiteLocale} from '../lib/locales';
import {trackEvent} from '../lib/analytics';

type Copy={
 trigger:string;
 title:string;
 sub:string;
 emailLabel:string;
 msgLabel:string;
 msgPlaceholder:string;
 send:string;
 sending:string;
 doneTitle:string;
 doneBody:string;
 orEmail:string;
};

const copyByLocale:Record<SiteLocale,Copy>={
 'en-ca':{
  trigger:'Help',
  title:'Need a hand?',
  sub:'Ask anything about searches, passes, or billing. We usually reply within a few hours.',
  emailLabel:'Your email',
  msgLabel:'Message',
  msgPlaceholder:'How can we help?',
  send:'Send message',
  sending:'Sending…',
  doneTitle:'Message sent',
  doneBody:'Thanks! We’ll reply directly to your email shortly.',
  orEmail:'Or email',
 },
 de:{
  trigger:'Hilfe',
  title:'Fragen zu Offlist?',
  sub:'Schreiben Sie uns zu Suche, Paketen oder Abrechnung. Wir antworten meist innerhalb weniger Stunden.',
  emailLabel:'Ihre E-Mail',
  msgLabel:'Nachricht',
  msgPlaceholder:'Wie können wir helfen?',
  send:'Nachricht senden',
  sending:'Sende…',
  doneTitle:'Nachricht gesendet',
  doneBody:'Danke! Wir antworten Ihnen in Kürze direkt per E-Mail.',
  orEmail:'Oder per E-Mail:',
 },
 fr:{
  trigger:'Aide',
  title:'Besoin d’aide ?',
  sub:'Une question sur une recherche, un pack ou un paiement ? Réponse rapide par e-mail.',
  emailLabel:'Votre e-mail',
  msgLabel:'Message',
  msgPlaceholder:'Comment pouvons-nous vous aider ?',
  send:'Envoyer',
  sending:'Envoi…',
  doneTitle:'Message envoyé',
  doneBody:'Merci ! Nous vous répondrons très vite par e-mail.',
  orEmail:'Ou écrivez à',
 },
 'pt-br':{
  trigger:'Ajuda',
  title:'Precisa de ajuda?',
  sub:'Dúvidas sobre buscas, pacotes ou pagamento? Respondemos rápido direto no seu e-mail.',
  emailLabel:'Seu e-mail',
  msgLabel:'Mensagem',
  msgPlaceholder:'Como podemos ajudar?',
  send:'Enviar mensagem',
  sending:'Enviando…',
  doneTitle:'Mensagem enviada',
  doneBody:'Obrigado! Responderemos diretamente no seu e-mail em breve.',
  orEmail:'Ou escreva para',
 },
};

export function SupportWidget({locale}:{locale:SiteLocale}){
 const c=copyByLocale[locale]??copyByLocale['en-ca'];
 const [open,setOpen]=useState(false);
 const [email,setEmail]=useState('');
 const [message,setMessage]=useState('');
 const [website,setWebsite]=useState('');
 const [busy,setBusy]=useState(false);
 const [sent,setSent]=useState(false);
 const [err,setErr]=useState('');

 async function onSubmit(e:React.FormEvent){
  e.preventDefault();
  if(busy)return;
  setBusy(true);setErr('');
  try{
   const res=await fetch('/api/support',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email,message,website,locale,pageUrl:typeof window!=='undefined'?window.location.href:''}),
   });
   const data=await res.json() as {ok?:boolean;error?:string};
   if(!res.ok)throw new Error(data.error||'Could not send message.');
   setSent(true);
   setMessage('');
   trackEvent('support_message_sent',{locale});
  }catch(e){
   setErr(e instanceof Error?e.message:'Could not send message.');
  }finally{
   setBusy(false);
  }
 }

 return <div className="support-root">
  {open&&<section className="support-card" role="dialog" aria-label={c.title}>
   <div className="support-head">
    <div>
     <strong>{c.title}</strong>
     <p>{c.sub}</p>
    </div>
    <button type="button" className="support-close" aria-label="Close" onClick={()=>{setOpen(false);setSent(false);setErr('');}}><X size={16}/></button>
   </div>
   {sent?<div className="support-done" role="status">
    <span className="support-done-icon"><Check size={18}/></span>
    <strong>{c.doneTitle}</strong>
    <p>{c.doneBody}</p>
   </div>:<form className="support-form" onSubmit={e=>void onSubmit(e)}>
    <input type="text" name="website" value={website} onChange={e=>setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:'absolute',left:'-9999px',width:1,height:1,opacity:0,pointerEvents:'none'}}/>
    <label>
     <span>{c.emailLabel}</span>
     <input type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
    </label>
    <label>
     <span>{c.msgLabel}</span>
     <textarea required rows={3} minLength={5} maxLength={2000} value={message} onChange={e=>setMessage(e.target.value)} placeholder={c.msgPlaceholder}/>
    </label>
    {err&&<p className="support-err" role="alert">{err}</p>}
    <button type="submit" className="primary support-send" disabled={busy}>
     <Send size={14}/>{busy?c.sending:c.send}
    </button>
   </form>}
   <div className="support-foot">
    {c.orEmail} <a href="mailto:contact@offlist.work">contact@offlist.work</a>
   </div>
  </section>}
  <button type="button" className="support-fab" aria-expanded={open} onClick={()=>{setOpen(v=>!v);if(sent)setSent(false);}}>
   {open?<X size={16}/>:<MessageSquare size={16}/>}
   <span>{c.trigger}</span>
  </button>
 </div>;
}
