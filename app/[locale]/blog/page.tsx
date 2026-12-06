import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {BrandScope} from '../../../components/brand-mark';
import {LanguageSwitch} from '../../../components/language-switch';
import {AccountMenu} from '../../../components/account-menu';
import {BlogIndexList} from '../../../components/blog-index-client';
import {SeoPromoBanner} from '../../../components/seo-promo-banner';
import {alternateLanguages,isSiteLocale,localeInfo,siteOrigin} from '../../../lib/locales';
import {blogArticlesForLocale,blogUiCopy} from '../../../lib/blog';

type Props={params:Promise<{locale:string}>};

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;
 if(!isSiteLocale(locale))notFound();
 const ui=blogUiCopy[locale],url=siteOrigin+'/'+locale+'/blog';
 const ogImage={url:siteOrigin+'/og-offlist.png',width:1200,height:630,alt:ui.indexTitle};
 return {
  title:ui.indexTitle,
  description:ui.indexDescription,
  alternates:{canonical:url,languages:alternateLanguages('/blog')},
  openGraph:{title:ui.indexTitle,description:ui.indexDescription,url,type:'website',locale:localeInfo[locale].lang.replace('-','_'),images:[ogImage]},
  twitter:{card:'summary_large_image',title:ui.indexTitle,description:ui.indexDescription,images:[siteOrigin+'/og-offlist.png']},
 };
}

export default async function BlogIndexPage({params}:Props){
 const {locale}=await params;
 if(!isSiteLocale(locale))notFound();
 const ui=blogUiCopy[locale];
 const articles=blogArticlesForLocale(locale);
 const pageUrl=siteOrigin+'/'+locale+'/blog';
 const breadcrumbSchema={
  '@context':'https://schema.org',
  '@type':'BreadcrumbList',
  itemListElement:[
   {'@type':'ListItem',position:1,name:ui.homeLabel,item:siteOrigin+'/'+locale},
   {'@type':'ListItem',position:2,name:ui.blogLabel,item:pageUrl},
  ],
 };
 const blogSchema={
  '@context':'https://schema.org',
  '@type':'Blog',
  name:ui.indexTitle,
  description:ui.indexDescription,
  url:pageUrl,
  inLanguage:localeInfo[locale].lang,
  publisher:{'@id':siteOrigin+'/#organization'},
  blogPost:articles.map(article=>({
   '@type':'BlogPosting',
   headline:article.h1,
   description:article.description,
   datePublished:article.publishedAt,
   dateModified:article.updatedAt,
   url:`${siteOrigin}/${locale}/blog/${article.slug}`,
  })),
 };

 return <div className="app-shell">
  <div className="main">
   <header className="topbar">
    <a className="brand" href={'/'+locale}><BrandScope className="brand-scope"/>ff<span>list</span></a>
    <nav className="blog-top-nav" aria-label="Offlist">
     <a href={'/'+locale}>{ui.modeLabels.jobs}</a>
     <a href={'/'+locale+'/freelance'}>{ui.modeLabels.freelance}</a>
     <a href={'/'+locale+'/for-hr'}>{ui.modeLabels.hr}</a>
     <a href={'/'+locale+'/blog'} aria-current="page">{ui.blogLabel}</a>
     <a href={'/'+locale+'/guides'}>{locale==='pt-br'?'Guias':'Guides'}</a>
    </nav>
    <div className="topbar-tools">
     <LanguageSwitch locale={locale} section="/blog"/>
     <AccountMenu locale={locale}/>
    </div>
   </header>
   <main className="blog-main">
    <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
     <a href={'/'+locale}>{ui.homeLabel}</a>
     <span aria-hidden="true">/</span>
     <span aria-current="page">{ui.blogLabel}</span>
    </nav>
    <section className="blog-hero">
     <div className="eyebrow">{ui.indexEyebrow}</div>
     <h1>{ui.indexHeading}</h1>
     <p>{ui.indexIntro}</p>
    </section>
    <SeoPromoBanner locale={locale} href={'/'+locale}/>
    <BlogIndexList articles={articles} ui={ui}/>
    <footer>
     <div>offlist <span>{ui.footerTagline}</span></div>
     <nav className="footer-links" aria-label="Footer">
      <a href={'/'+locale}>{ui.modeLabels.jobs}</a>
      <a href={'/'+locale+'/freelance'}>{ui.modeLabels.freelance}</a>
      <a href={'/'+locale+'/for-hr'}>{ui.modeLabels.hr}</a>
      <a href={'/'+locale+'/blog'}>{ui.blogLabel}</a>
      <a href={'/'+locale+'/guides'}>Guides</a>
      <a href="mailto:contact@offlist.work">contact@offlist.work</a>
     </nav>
    </footer>
   </main>
  </div>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbSchema)}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(blogSchema)}}/>
 </div>;
}
