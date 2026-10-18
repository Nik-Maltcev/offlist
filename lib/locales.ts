export const siteOrigin='https://post-radar-hiring.candymacaw4.chatgpt.site';
export const publicLocales=['en-ca','de','fr'] as const;
export type SiteLocale=typeof publicLocales[number];
export type Locale=SiteLocale|'ru';
export const localeInfo={
 'en-ca':{lang:'en-CA',label:'English (CA)',queryLanguage:'en',title:'Find Hiring Posts on LinkedIn in Canada | Post Radar',description:'Explore hiring opportunities shared in LinkedIn posts. Search by profession, review fresh posts and find the author’s work email when available. First 20 matching posts free.'},
 de:{lang:'de-DE',label:'Deutsch',queryLanguage:'de-en',title:'Verdeckte Stellen auf LinkedIn finden | Post Radar',description:'Entdecken Sie Stellenangebote in LinkedIn-Beiträgen. Suchen Sie nach Beruf, prüfen Sie aktuelle Beiträge und finden Sie verfügbare berufliche E-Mail-Adressen. Die ersten 20 passenden Beiträge sind kostenlos.'},
 fr:{lang:'fr-FR',label:'Français',queryLanguage:'fr-en',title:'Trouvez des offres cachées sur LinkedIn | Post Radar',description:'Explorez les opportunités publiées dans les posts LinkedIn. Recherchez par métier et trouvez l’adresse professionnelle de l’auteur lorsqu’elle est disponible. Les 20 premiers posts pertinents sont gratuits.'},
 ru:{lang:'ru-RU',label:'Русский',queryLanguage:'both',title:'Post Radar — вакансии между строк',description:'Находите публикации LinkedIn о найме по любой профессии.'},
} satisfies Record<Locale,{lang:string;label:string;queryLanguage:string;title:string;description:string}>;
export function isSiteLocale(value:unknown):value is SiteLocale{return publicLocales.includes(value as SiteLocale);}
export const alternateLanguages=(section='')=>Object.fromEntries([...publicLocales.map(l=>[localeInfo[l].lang,siteOrigin+'/'+l+section]),['x-default',siteOrigin+'/en-ca'+section]]);
export function localeForLanguage(language:string):Locale{return language.startsWith('de')?'de':language.startsWith('fr')?'fr':language==='en'?'en-ca':'ru';}
export function examplesFor(locale:Locale):[string,string][]{return (locale==='de'?['Produktdesigner','Python-Entwickler','Marketingfachkraft','Datenanalyst']:locale==='fr'?['Designer produit','Développeur Python','Spécialiste marketing','Analyste de données']:['Product Designer','Python Developer','Marketing Specialist','Data Analyst']).map(role=>[role,'']);}
