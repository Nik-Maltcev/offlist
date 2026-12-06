import {localeInfo,siteOrigin,type Locale} from '../lib/locales';
import {guides} from './market-guide';
import {plansFor} from '../lib/plans';
import type {SearchMode} from '../lib/freelance';

const organization={
 '@context':'https://schema.org',
 '@type':'Organization',
 '@id':siteOrigin+'/#organization',
 name:'Offlist',
 alternateName:['offlist','offlist.work'],
 disambiguatingDescription:'Offlist (offlist.work) is a hiring-signal search tool for LinkedIn and Reddit posts, and candidate availability for recruiters. It is distinct from offlist.co, a real-estate listing service, and from offlist.today, a notes app.',
 url:siteOrigin,
 email:'contact@offlist.work',
 contactPoint:{'@type':'ContactPoint',contactType:'customer support',email:'contact@offlist.work',availableLanguage:['English','German','French','Portuguese','Russian']},
 logo:siteOrigin+'/favicon.svg',
 sameAs:['https://www.wikidata.org/wiki/Q142247265','https://www.linkedin.com/company/offlist-work/','https://www.crunchbase.com/organization/offlist-80fb'],
 description:'Offlist finds hiring signals in LinkedIn and Reddit posts for job seekers, candidate availability in LinkedIn and Threads posts for recruiters, and freelance project briefs — hiring announcements, referral requests and invitations to contact — alongside formal job ads. The first 20 matching posts of a search are free after sign-in; a pass unlocks full results and the personal board for that mode. Job-seeker and freelance passes are $9.90 for 7 days (1 role) or $24.90/month (up to 2 roles, weekly updates); HR passes are $19.90 for 7 days or $49.90/month. Paid in USD.',
};

const countryByLocale:Record<string,string>={'en-ca':'Canada',de:'Germany',fr:'France','pt-br':'Brazil'};
const audienceByMode:Record<SearchMode,string>={jobs:'Job seekers',freelance:'Freelancers and contractors',hr:'Recruiters and HR teams'};
const serviceTypeByMode:Record<SearchMode,string>={jobs:'Hiring signal discovery in social posts',freelance:'Freelance project discovery in social posts',hr:'Candidate availability discovery in social posts'};
const segmentByMode:Record<SearchMode,string>={jobs:'',freelance:'/freelance',hr:'/for-hr'};

export function OrganizationSchema(){
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(organization)}}/>;
}

export function LocalServiceSchema({locale,mode='jobs',description}:{locale:Locale;mode?:SearchMode;description?:string}){
 if(locale==='ru')return null;
 const info=localeInfo[locale],g=guides[locale],plans=plansFor(mode);
 const service={
  '@context':'https://schema.org',
  '@type':'Service',
  name:'Offlist',
  serviceType:serviceTypeByMode[mode],
  provider:{'@id':siteOrigin+'/#organization'},
  areaServed:{'@type':'Country',name:countryByLocale[locale]},
  audience:{'@type':'Audience',audienceType:audienceByMode[mode]},
  url:siteOrigin+'/'+locale+segmentByMode[mode],
  inLanguage:info.lang,
  description:description??info.description,
  offers:[
   {'@type':'Offer',price:(plans.week.amountCents/100).toFixed(2),priceCurrency:'USD',description:'Week Pass: full search results and the personal board for one mode, 1 role, 7 days. One-time payment; the first 20 matching posts of every search are free after sign-in.'},
   {'@type':'Offer',price:(plans.month.amountCents/100).toFixed(2),priceCurrency:'USD',description:'Monthly subscription: full search results and the personal board for one mode, up to 2 roles, 30 days, weekly updates. Auto-renews; cancel anytime.'},
  ],
 };
 const faq=mode==='jobs'?{
  '@context':'https://schema.org',
  '@type':'FAQPage',
  inLanguage:info.lang,
  mainEntity:g.faq.map(([question,answer])=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}})),
 }:null;
 return <>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(service)}}/>
  {faq&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faq)}}/>}
 </>;
}