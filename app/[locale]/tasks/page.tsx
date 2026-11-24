import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Board from '../../board';
import {isSiteLocale,siteOrigin} from '../../../lib/locales';
type Props={params:Promise<{locale:string}>};
const titles:Record<string,string>={'en-ca':'Tasks | Offlist',de:'Aufgaben | Offlist',fr:'Tâches | Offlist','pt-br':'Tarefas | Offlist'};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();
 return {title:titles[locale]??'Tasks | Offlist',description:'Your personal Offlist task board: track freelance briefs and projects, mark statuses and keep notes without duplicates.',robots:{index:false,follow:false},alternates:{canonical:siteOrigin+'/'+locale+'/tasks'}};
}
export default async function TasksPage({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <Board locale={locale} mode="freelance"/>;}