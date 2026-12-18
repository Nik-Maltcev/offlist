import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {isSiteLocale,localeInfo,siteOrigin} from '../../lib/locales';
import {OrganizationSchema} from '../../components/structured-data';
import {SupportWidget} from '../../components/support-widget';
import '../globals.css';

const ogImage={url:siteOrigin+'/og-offlist.png',width:1200,height:630,alt:'Offlist — Opportunities start before the job listing'};
export const metadata:Metadata={
 openGraph:{images:[ogImage]},
 twitter:{card:'summary_large_image',images:[siteOrigin+'/og-offlist.png']},
};
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isSiteLocale(locale))notFound();
 const gaId=process.env.GA_MEASUREMENT_ID,ga=gaId&&/^G-[A-Z0-9]+$/.test(gaId)?gaId:'';
 const clarityId=process.env.CLARITY_PROJECT_ID,clarity=clarityId&&/^[a-z0-9]{6,20}$/i.test(clarityId)?clarityId:'';
 return <html lang={localeInfo[locale].lang}><body><link rel="icon" type="image/svg+xml" href="/favicon.svg"/><meta name="theme-color" content="#eef1f5"/><meta name="google-site-verification" content="l8_6VYDikmwEDjoSVQqCNNEMt4DebJQzM3V-_isHamY"/><OrganizationSchema/>{children}<SupportWidget locale={locale}/>{ga&&<><script async src={'https://www.googletagmanager.com/gtag/js?id='+ga}/><script dangerouslySetInnerHTML={{__html:"window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','"+ga+"');(function(){var h='';try{h=new URL(document.referrer).hostname;}catch(e){}if(/(^|\\.)(chatgpt\\.com|openai\\.com|perplexity\\.ai|claude\\.ai|anthropic\\.com|gemini\\.google\\.com|copilot\\.microsoft\\.com)$/.test(h))gtag('event','ai_referral',{ai_source:h});})();"}}/></>}{clarity&&<script dangerouslySetInnerHTML={{__html:"(function(w,d,id){if(w.navigator&&w.navigator.webdriver)return;w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};var loaded=false,timer=0,evs=['pointerdown','keydown','scroll','touchstart','mousemove'];function cleanup(){if(timer){clearTimeout(timer);timer=0;}for(var i=0;i<evs.length;i++)w.removeEventListener(evs[i],load);d.removeEventListener('visibilitychange',onVis);w.removeEventListener('pagehide',cleanup);}function load(){if(loaded||d.visibilityState==='hidden')return;loaded=true;cleanup();var t=d.createElement('script');t.async=1;t.src='https://www.clarity.ms/tag/'+id;var y=d.getElementsByTagName('script')[0];if(y&&y.parentNode)y.parentNode.insertBefore(t,y);else d.head.appendChild(t);}function arm(){if(loaded||timer||d.visibilityState==='hidden')return;timer=setTimeout(load,3000);}function onVis(){if(d.visibilityState==='visible')arm();else if(timer){clearTimeout(timer);timer=0;}}for(var i=0;i<evs.length;i++)w.addEventListener(evs[i],load,{passive:true});d.addEventListener('visibilitychange',onVis);w.addEventListener('pagehide',cleanup);arm();})(window,document,'"+clarity+"');"}}/>}</body></html>;
}
