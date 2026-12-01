import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {isSiteLocale,localeInfo,siteOrigin} from '../../lib/locales';
import {OrganizationSchema} from '../../components/structured-data';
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
 const tawkSrc={'en-ca':process.env.TAWK_TO_SRC,de:process.env.TAWK_TO_SRC_DE,fr:process.env.TAWK_TO_SRC_FR,'pt-br':process.env.TAWK_TO_SRC_PTBR}[locale]??process.env.TAWK_TO_SRC,tawk=tawkSrc&&/^https:\/\/embed\.tawk\.to\/[A-Za-z0-9]+\/[A-Za-z0-9]+$/.test(tawkSrc)?tawkSrc:'';
 return <html lang={localeInfo[locale].lang}><body><link rel="icon" type="image/svg+xml" href="/favicon.svg"/><meta name="theme-color" content="#eef1f5"/><meta name="google-site-verification" content="l8_6VYDikmwEDjoSVQqCNNEMt4DebJQzM3V-_isHamY"/>{ga&&<><script async src={'https://www.googletagmanager.com/gtag/js?id='+ga}/><script dangerouslySetInnerHTML={{__html:"window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','"+ga+"');(function(){var h='';try{h=new URL(document.referrer).hostname;}catch(e){}if(/(^|\\.)(chatgpt\\.com|openai\\.com|perplexity\\.ai|claude\\.ai|anthropic\\.com|gemini\\.google\\.com|copilot\\.microsoft\\.com)$/.test(h))gtag('event','ai_referral',{ai_source:h});})();"}}/></>}{clarity&&<script dangerouslySetInnerHTML={{__html:"(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','"+clarity+"');"}}/>}{tawk&&<script dangerouslySetInnerHTML={{__html:"var Tawk_API=Tawk_API||{},Tawk_LoadStart=new Date();(function(){var s1=document.createElement('script'),s0=document.getElementsByTagName('script')[0];s1.async=true;s1.src='"+tawk+"';s1.charset='UTF-8';s1.setAttribute('crossorigin','*');s0.parentNode.insertBefore(s1,s0);})();"}}/>}<OrganizationSchema/>{children}</body></html>;
}
