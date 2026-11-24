import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Radar from '../../radar';
import {LocalServiceSchema} from '../../../components/structured-data';
import {isSiteLocale,alternateLanguages,siteOrigin} from '../../../lib/locales';
const copy={
 'en-ca':{title:'FOR HR — Find People Open to Work | Offlist',description:'Find public candidate posts on LinkedIn and Threads. Search by profession and post language, including English, German, French, Portuguese and Russian. AI checks personal availability.'},
 de:{title:'FÜR HR — Menschen auf Jobsuche finden | Offlist',description:'Finden Sie öffentliche Kandidatenbeiträge auf LinkedIn und Threads. Suchen Sie nach Beruf und Sprache: Englisch, Deutsch, Französisch, Portugiesisch und Russisch.'},
 fr:{title:'POUR RH — Trouver des candidats disponibles | Offlist',description:'Trouvez des posts publics de candidats sur LinkedIn et Threads. Recherchez par métier et langue : anglais, allemand, français, portugais et russe.'},
 'pt-br':{title:'PARA RH — Encontre pessoas abertas a trabalho | Offlist',description:'Encontre posts públicos de candidatos no LinkedIn e Threads. Busque por profissão e idioma do post: inglês, alemão, francês, português e russo. A IA verifica a disponibilidade pessoal.'},
};
type Props={params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();const query=await searchParams;
 return {...copy[locale],alternates:{canonical:siteOrigin+'/'+locale+'/for-hr',languages:alternateLanguages('/for-hr')},robots:query.search?{index:false,follow:false}:{index:true,follow:true}};
}
export default async function HRHome({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <><Radar locale={locale} initialMode="hr"/><LocalServiceSchema locale={locale} mode="hr" description={copy[locale].description}/></>;}
