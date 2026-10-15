import {notFound} from 'next/navigation';
import {isSiteLocale,localeInfo} from '../../lib/locales';
import '../globals.css';
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isSiteLocale(locale))notFound();
 return <html lang={localeInfo[locale].lang}><body>{children}</body></html>;
}
