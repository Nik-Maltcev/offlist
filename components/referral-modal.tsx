'use client';
import {useEffect,useState} from 'react';
import {Check,Copy,Gift,Sparkles,Users,X} from 'lucide-react';
import type {Locale} from '../lib/locales';
import type {ReferralStats} from '../lib/referrals';
import {trackEvent} from '../lib/analytics';

type CopyMap={
 title:string;
 subtitle:string;
 tier1Title:string;
 tier1Body:string;
 tier2Title:string;
 tier2Body:string;
 linkLabel:string;
 copy:string;
 copied:string;
 statInvited:string;
 statActive:string;
 statPaid:string;
 statCredits:string;
 signInTitle:string;
 signInBody:string;
 signInCta:string;
 note:string;
};

const copyByLocale:Record<Locale,CopyMap>={
 'en-ca':{
  title:'Invite friends, unlock searches free',
  subtitle:'Share your personal link. Your friends get 30% off ($6.93), and you earn free unlocks and full packs.',
  tier1Title:'Friend signs up & runs 1st search',
  tier1Body:'You get +1 full search unlock (all hidden posts in any search, up to 3x). Your friend gets 30% off.',
  tier2Title:'Friend buys any pack',
  tier2Body:'You automatically get 3 full searches ($9.90 value) free — unlimited friends!',
  linkLabel:'Your personal invite link',
  copy:'Copy link',
  copied:'Copied!',
  statInvited:'Invited',
  statActive:'Searched',
  statPaid:'Paid',
  statCredits:'Unlock credits',
  signInTitle:'Sign in to get your personal link',
  signInBody:'Invite friends to Offlist — they get 30% off and you unlock hidden posts and full search packs for free.',
  signInCta:'Sign in to get link',
  note:'Friend must be a new user on a different device/IP. Free unlock credits cap at 3; paid-friend rewards are unlimited.',
 },
 de:{
  title:'Freunde einladen, Suchen kostenlos freischalten',
  subtitle:'Teilen Sie Ihren Link. Freunde erhalten 30 % Rabatt (6,93 $), Sie erhalten kostenlose Freischaltungen und Pakete.',
  tier1Title:'Freund meldet sich an & startet 1. Suche',
  tier1Body:'Sie erhalten +1 Such-Freischaltung (alle verborgenen Beiträge einer Suche, bis zu 3×). Ihr Freund spart 30 %.',
  tier2Title:'Freund kauft ein Paket',
  tier2Body:'Sie erhalten automatisch 3 komplette Suchen (Wert 9,90 $) gratis — unbegrenzt!',
  linkLabel:'Ihr persönlicher Einladungslink',
  copy:'Link kopieren',
  copied:'Kopiert!',
  statInvited:'Eingeladen',
  statActive:'Gesucht',
  statPaid:'Bezahlt',
  statCredits:'Guthaben',
  signInTitle:'Anmelden für Ihren Einladungslink',
  signInBody:'Laden Sie Freunde zu Offlist ein — 30 % Rabatt für sie, kostenlose Freischaltungen und Pakete für Sie.',
  signInCta:'Anmelden & Link erhalten',
  note:'Gilt für neue Nutzer (andere IP). Bis zu 3 Gratis-Freischaltungen; Belohnungen für zahlende Freunde sind unbegrenzt.',
 },
 fr:{
  title:'Invitez des amis, débloquez vos recherches gratuitement',
  subtitle:'Partagez votre lien. Vos amis ont -30 % (6,93 $) et vous gagnez des déblocages et packs complets gratuits.',
  tier1Title:'Un ami s’inscrit et lance sa 1re recherche',
  tier1Body:'Vous recevez +1 déblocage complet de recherche (tous les posts cachés, jusqu’à 3×). Votre ami reçoit -30 %.',
  tier2Title:'Un ami achète un pack',
  tier2Body:'Vous recevez automatiquement 3 recherches complètes (valeur 9,90 $) gratuites — sans limite !',
  linkLabel:'Votre lien de parrainage',
  copy:'Copier le lien',
  copied:'Copié !',
  statInvited:'Invités',
  statActive:'Recherches',
  statPaid:'Payés',
  statCredits:'Crédits',
  signInTitle:'Connectez-vous pour obtenir votre lien',
  signInBody:'Invitez des amis sur Offlist : -30 % pour eux, déblocages et packs complets gratuits pour vous.',
  signInCta:'Se connecter',
  note:'Nouveaux utilisateurs uniquement (IP différente). Jusqu’à 3 déblocages gratuits ; récompenses illimitées sur achat.',
 },
 'pt-br':{
  title:'Convide amigos, desbloqueie buscas grátis',
  subtitle:'Compartilhe seu link. Seus amigos ganham 30% OFF (US$ 6,93) e você ganha desbloqueios e pacotes grátis.',
  tier1Title:'Amigo cria conta e faz a 1ª busca',
  tier1Body:'Você ganha +1 desbloqueio completo de busca (todos os posts ocultos, até 3×). Seu amigo ganha 30% OFF.',
  tier2Title:'Amigo compra qualquer pacote',
  tier2Body:'Você ganha automaticamente 3 buscas completas (valor US$ 9,90) grátis — sem limite!',
  linkLabel:'Seu link de convite',
  copy:'Copiar link',
  copied:'Copiado!',
  statInvited:'Convidados',
  statActive:'Buscaram',
  statPaid:'Pagaram',
  statCredits:'Créditos',
  signInTitle:'Entre para pegar seu link de convite',
  signInBody:'Convide amigos para o Offlist: 30% OFF para eles e buscas completas grátis para você.',
  signInCta:'Entrar para pegar link',
  note:'Válido para novos usuários (IP diferente). Até 3 desbloqueios grátis; recompensas por amigos pagantes são ilimitadas.',
 },
 ru:{
  title:'Приглашайте друзей — открывайте поиски бесплатно',
  subtitle:'Поделитесь личной ссылкой. Друг получит скидку −30% ($6.93), а вы — бесплатные разблокировки и пакеты.',
  tier1Title:'Друг зарегистрировался и сделал 1-й поиск',
  tier1Body:'Вы получаете +1 разблокировку всех скрытых постов в любом поиске (до 3 раз). Другу сразу −30%.',
  tier2Title:'Друг оплатил любой пакет',
  tier2Body:'Вам автоматически начисляется пакет на 3 полных поиска ($9.90) бесплатно — без лимита!',
  linkLabel:'Ваша реферальная ссылка',
  copy:'Копировать',
  copied:'Скопировано!',
  statInvited:'Приглашено',
  statActive:'Искали',
  statPaid:'Оплатили',
  statCredits:'Разблокировок',
  signInTitle:'Войдите, чтобы получить реферальную ссылку',
  signInBody:'Приглашайте друзей в Offlist — им скидка −30%, вам бесплатные разблокировки и полные поиски.',
  signInCta:'Войти и получить ссылку',
  note:'Засчитываются новые пользователи с другого IP. До 3 бесплатных разблокировок; награды за оплативших друзей не ограничены.',
 },
};

export function ReferralModal({open,onClose,locale,signedIn,stats,onRefresh}:{open:boolean;onClose:()=>void;locale:Locale;signedIn:boolean;stats:ReferralStats|null;onRefresh:()=>void}){
 const c=copyByLocale[locale]??copyByLocale['en-ca'];
 const [copied,setCopied]=useState(false);

 useEffect(()=>{
  if(!open)return;
  if(signedIn&&!stats)onRefresh();
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[open,signedIn,stats,onRefresh,onClose]);

 if(!open)return null;

 const inviteUrl=stats?`https://offlist.work/${locale==='ru'?'en-ca':locale}?ref=${stats.code}`:'';

 async function copyLink(){
  if(!inviteUrl)return;
  try{
   await navigator.clipboard.writeText(inviteUrl);
   setCopied(true);
   trackEvent('referral_link_copied',{locale});
   setTimeout(()=>setCopied(false),2200);
  }catch{}
 }

 return <div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <section role="dialog" aria-modal="true" aria-labelledby="ref-modal-title" className="modal ref-modal">
   <button type="button" className="close" aria-label="Close" onClick={onClose}><X size={18}/></button>
   <div className="ref-modal-head">
    <span className="ref-badge"><Gift size={14}/> Invite &amp; Earn</span>
    <h2 id="ref-modal-title">{c.title}</h2>
    <p>{c.subtitle}</p>
   </div>

   <div className="ref-tiers">
    <div className="ref-tier">
     <span className="ref-tier-num">1</span>
     <div>
      <strong>{c.tier1Title}</strong>
      <p>{c.tier1Body}</p>
     </div>
    </div>
    <div className="ref-tier is-highlight">
     <span className="ref-tier-num"><Sparkles size={13}/></span>
     <div>
      <strong>{c.tier2Title}</strong>
      <p>{c.tier2Body}</p>
     </div>
    </div>
   </div>

   {signedIn?<>
    <div className="ref-link-box">
     <label htmlFor="ref-link-input">{c.linkLabel}</label>
     <div className="ref-link-row">
      <input id="ref-link-input" type="text" readOnly value={inviteUrl||'Loading…'} onFocus={e=>e.currentTarget.select()}/>
      <button type="button" className="primary" disabled={!inviteUrl} onClick={()=>void copyLink()}>
       {copied?<><Check size={14}/>{c.copied}</>:<><Copy size={14}/>{c.copy}</>}
      </button>
     </div>
    </div>
    {stats&&<div className="ref-stats">
     <div><b>{stats.signedUp}</b><span>{c.statInvited}</span></div>
     <div><b>{stats.activated}</b><span>{c.statActive}</span></div>
     <div><b>{stats.paid}</b><span>{c.statPaid}</span></div>
     <div className="is-accent"><b>{stats.unlockCredits}</b><span>{c.statCredits}</span></div>
    </div>}
   </>:<div className="ref-signin-box">
    <Users size={18}/>
    <div>
     <strong>{c.signInTitle}</strong>
     <p>{c.signInBody}</p>
    </div>
    <a className="primary" href={'/auth?return_to='+encodeURIComponent(typeof window!=='undefined'?window.location.pathname+window.location.search:'/'+locale)}>{c.signInCta}</a>
   </div>}

   <p className="ref-note">{c.note}</p>
  </section>
 </div>;
}
