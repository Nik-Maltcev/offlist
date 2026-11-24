import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Board from '../../board';
import {isSiteLocale,siteOrigin} from '../../../lib/locales';
type Props={params:Promise<{locale:string}>};
const titles:Record<string,string>={'en-ca':'My vacancies | Offlist',de:'Meine Stellen | Offlist',fr:'Mes offres | Offlist','pt-br':'Minhas vagas | Offlist'};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();
 return {title:titles[locale]??'My vacancies | Offlist',description:'Your personal Offlist board: track hiring posts, mark statuses and keep notes without duplicates.',robots:{index:false,follow:false},alternates:{canonical:siteOrigin+'/'+locale+'/account'}};
}
export default async function AccountPage({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <Board locale={locale} mode="jobs"/>;}