import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Board from '../../board';
import {isSiteLocale,siteOrigin} from '../../../lib/locales';
type Props={params:Promise<{locale:string}>};
const titles:Record<string,string>={'en-ca':'Candidates | Offlist',de:'Kandidaten | Offlist',fr:'Candidats | Offlist','pt-br':'Candidatos | Offlist'};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();
 return {title:titles[locale]??'Candidates | Offlist',description:'Your personal Offlist candidate board: track people open to work, mark statuses and keep notes without duplicates.',robots:{index:false,follow:false},alternates:{canonical:siteOrigin+'/'+locale+'/candidates'}};
}
export default async function CandidatesPage({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <Board locale={locale} mode="hr"/>;}