import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Radar from '../../radar';
import {isSiteLocale,localeInfo,alternateLanguages,siteOrigin} from '../../../lib/locales';
const copy={
 'en-ca':{title:'Find Freelance Projects in LinkedIn Posts | Post Radar',description:'Find freelance briefs, contract assignments and one-off projects shared in LinkedIn posts. Search by profession and reach the person behind the request. First 20 matching posts free.'},
 de:{title:'Freelance-Projekte auf LinkedIn finden | Post Radar',description:'Entdecken Sie Projektanfragen, freiberufliche Aufträge und befristete Einsätze in LinkedIn-Beiträgen. Suchen Sie nach Beruf und kontaktieren Sie den Auftraggeber. Die ersten 20 passenden Beiträge sind kostenlos.'},
 fr:{title:'Trouvez des missions freelance sur LinkedIn | Post Radar',description:'Découvrez des missions freelance, des prestations et des projets ponctuels dans les publications LinkedIn. Recherchez par métier et contactez l’auteur. Les 20 premiers posts pertinents sont gratuits.'},
};
type Props={params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();const info=copy[locale],query=await searchParams,url=siteOrigin+'/'+locale+'/freelance';
 return {...info,alternates:{canonical:url,languages:alternateLanguages('/freelance')},robots:query.search||query.checkout_session_id?{index:false,follow:false}:{index:true,follow:true},openGraph:{...info,url,type:'website',locale:localeInfo[locale].lang.replace('-','_')}};
}
export default async function FreelanceHome({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <Radar locale={locale} initialMode="freelance"/>;}
