import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {BrandScope} from '../../../components/brand-mark';
import {LanguageSwitch} from '../../../components/language-switch';
import {AccountMenu} from '../../../components/account-menu';
import {GuidesIndexList,type GuideRoleRow} from '../../../components/guides-index-client';
import {SeoPromoBanner} from '../../../components/seo-promo-banner';
import {alternateLanguages,isSiteLocale,localeInfo,siteOrigin} from '../../../lib/locales';
import {guidePath,guideSlug,guidesUiCopy} from '../../../lib/guides';
import {guideRoles} from '../../../lib/guide-roles';

type Props={params:Promise<{locale:string}>};

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;
 if(!isSiteLocale(locale))notFound();
 const ui=guidesUiCopy[locale],url=siteOrigin+'/'+locale+'/guides';
 const ogImage={url:siteOrigin+'/og-offlist.png',width:1200,height:630,alt:ui.indexTitle};
 return {
  title:ui.indexTitle,
  description:ui.indexDescription,
  alternates:{canonical:url,languages:alternateLanguages('/guides')},
  openGraph:{title:ui.indexTitle,description:ui.indexDescription,url,type:'website',locale:localeInfo[locale].lang.replace('-','_'),images:[ogImage]},
  twitter:{card:'summary_large_image',title:ui.indexTitle,description:ui.indexDescription,images:[siteOrigin+'/og-offlist.png']},
 };
}

export default async function GuidesIndexPage({params}:Props){
 const {locale}=await params;
 if(!isSiteLocale(locale))notFound();
 const ui=guidesUiCopy[locale];
 const roles:GuideRoleRow[]=guideRoles.map(r=>({
  id:r.id,
  category:r.category,
  roleTitle:r.titles[locale],
  skills:r.skills.slice(0,3),
  links:{
   jobs:guidePath(locale,guideSlug(r.id,'jobs',locale)),
   freelance:guidePath(locale,guideSlug(r.id,'freelance',locale)),
   hr:guidePath(locale,guideSlug(r.id,'hr',locale)),
  },
 }));
 const pageUrl=siteOrigin+'/'+locale+'/guides';

 const breadcrumbSchema={
  '@context':'https://schema.org',
  '@type':'BreadcrumbList',
  itemListElement:[
   {'@type':'ListItem',position:1,name:ui.homeLabel,item:siteOrigin+'/'+locale},
   {'@type':'ListItem',position:2,name:ui.guidesLabel,item:pageUrl},
  ],
 };
 const collectionSchema={
  '@context':'https://schema.org',
  '@type':'CollectionPage',
  name:ui.indexTitle,
  description:ui.indexDescription,
  url:pageUrl,
  inLanguage:localeInfo[locale].lang,
  publisher:{'@id':siteOrigin+'/#organization'},
 };

 return <div className="app-shell">
  <div className="main">
   <header className="topbar">
    <a className="brand" href={'/'+locale}><BrandScope className="brand-scope"/>ff<span>list</span></a>
    <nav className="blog-top-nav" aria-label="Offlist">
     <a href={'/'+locale}>{ui.modeLabels.jobs}</a>
     <a href={'/'+locale+'/freelance'}>{ui.modeLabels.freelance}</a>
     <a href={'/'+locale+'/for-hr'}>{ui.modeLabels.hr}</a>
     <a href={'/'+locale+'/blog'}>{ui.blogLabel}</a>
     <a href={'/'+locale+'/guides'} aria-current="page">{ui.guidesLabel}</a>
    </nav>
    <div className="topbar-tools">
     <LanguageSwitch locale={locale} section="/guides"/>
     <AccountMenu locale={locale}/>
    </div>
   </header>
   <main className="blog-main">
    <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
     <a href={'/'+locale}>{ui.homeLabel}</a>
     <span aria-hidden="true">/</span>
     <span aria-current="page">{ui.guidesLabel}</span>
    </nav>
    <section className="blog-hero">
     <div className="eyebrow">{ui.indexEyebrow}</div>
     <h1>{ui.indexHeading}</h1>
     <p>{ui.indexIntro}</p>
    </section>
    <SeoPromoBanner locale={locale} href={'/'+locale}/>
    <GuidesIndexList roles={roles} ui={ui}/>
    <footer>
     <div>offlist <span>{ui.footerTagline}</span></div>
     <nav className="footer-links" aria-label="Footer">
      <a href={'/'+locale}>{ui.modeLabels.jobs}</a>
      <a href={'/'+locale+'/freelance'}>{ui.modeLabels.freelance}</a>
      <a href={'/'+locale+'/for-hr'}>{ui.modeLabels.hr}</a>
      <a href={'/'+locale+'/blog'}>{ui.blogLabel}</a>
      <a href={'/'+locale+'/guides'}>{ui.guidesLabel}</a>
      <a href="mailto:contact@offlist.work">contact@offlist.work</a>
     </nav>
    </footer>
   </main>
  </div>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbSchema)}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(collectionSchema)}}/>
 </div>;
}
