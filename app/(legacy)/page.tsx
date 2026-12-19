import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {detectLocale} from '../../lib/locale-detect';
export const dynamic='force-dynamic';
export default async function Home({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const h=await headers();
 const locale=detectLocale({
  cookieHeader:h.get('cookie'),
  acceptLanguage:h.get('accept-language'),
  country:h.get('cf-ipcountry')||h.get('x-country-code')||h.get('x-vercel-ip-country'),
 });
 const query=new URLSearchParams();for(const [key,value] of Object.entries(await searchParams)){if(Array.isArray(value))for(const item of value)query.append(key,item);else if(value!==undefined)query.set(key,value);}
 redirect('/'+locale+(query.size?'?'+query:''));
}
