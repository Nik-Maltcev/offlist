import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Radar from '../../radar';
import {LocalServiceSchema} from '../../../components/structured-data';
import {isSiteLocale,localeInfo,alternateLanguages,siteOrigin} from '../../../lib/locales';
const copy={
 'en-ca':{title:'Freelance Projects on Reddit & LinkedIn | Offlist',description:'Find freelance briefs, contract assignments and one-off projects in Reddit and LinkedIn posts. Switch between separate sources with the same profession. First 20 matching posts free.'},
 de:{title:'Freelance-Projekte auf Reddit & LinkedIn | Offlist',description:'Entdecken Sie Aufträge und Freelance-Projekte auf Reddit und LinkedIn. Wechseln Sie mit derselben Berufssuche zwischen getrennten Quellen. Die ersten 20 passenden Beiträge sind kostenlos.'},
 fr:{title:'Missions freelance sur Reddit et LinkedIn | Offlist',description:'Trouvez des missions et projets sur Reddit et LinkedIn. Consultez chaque source séparément en gardant le même métier. Les 20 premiers posts pertinents sont gratuits.'},
 'pt-br':{title:'Projetos freelance no Reddit e LinkedIn | Offlist',description:'Encontre projetos freelance e demandas pontuais em posts do Reddit e LinkedIn. Alterne entre fontes separadas com a mesma profissão. Os primeiros 20 posts compatíveis são grátis.'},
};
type Props={params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();const info=copy[locale],query=await searchParams,url=siteOrigin+'/'+locale+'/freelance';
 return {...info,alternates:{canonical:url,languages:alternateLanguages('/freelance')},robots:query.search||query.checkout_session_id?{index:false,follow:false}:{index:true,follow:true},openGraph:{...info,url,type:'website',locale:localeInfo[locale].lang.replace('-','_')}};
}
export default async function FreelanceHome({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <><Radar locale={locale} initialMode="freelance"/><LocalServiceSchema locale={locale} mode="freelance" description={copy[locale].description}/></>;}
