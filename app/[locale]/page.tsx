import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Radar from '../radar';
import {LocalServiceSchema} from '../../components/structured-data';
import {isSiteLocale,localeInfo,alternateLanguages,siteOrigin} from '../../lib/locales';
type Props={params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isSiteLocale(locale))notFound();const info=localeInfo[locale],query=await searchParams;
 return {title:info.title,description:info.description,alternates:{canonical:siteOrigin+'/'+locale,languages:alternateLanguages()},robots:query.search||query.checkout_session_id?{index:false,follow:false}:{index:true,follow:true},openGraph:{title:info.title,description:info.description,url:siteOrigin+'/'+locale,type:'website',locale:info.lang.replace('-','_'),alternateLocale:['en_CA','de_DE','fr_FR','pt_BR'].filter(l=>l!==info.lang.replace('-','_'))}};
}
export default async function LocalizedHome({params}:Props){const {locale}=await params;if(!isSiteLocale(locale))notFound();return <><Radar locale={locale}/><LocalServiceSchema locale={locale}/></>;}
