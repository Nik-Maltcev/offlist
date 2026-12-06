import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import {BrandScope} from '../../../../components/brand-mark';
import {LanguageSwitch} from '../../../../components/language-switch';
import {AccountMenu} from '../../../../components/account-menu';
import {SeoPromoBanner} from '../../../../components/seo-promo-banner';
import {isSiteLocale,localeInfo,siteOrigin} from '../../../../lib/locales';
import {blogArticleAlternates,blogArticleBySlug,blogArticlesForLocale,blogLocalePaths,blogUiCopy} from '../../../../lib/blog';
import {guidePath,guidesForBlogTopic,guidesUiCopy} from '../../../../lib/guides';

type Props={params:Promise<{locale:string;slug:string}>};

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale,slug}=await params;
 if(!isSiteLocale(locale))notFound();
 const article=blogArticleBySlug(locale,slug);
 if(!article)notFound();
 const url=`${siteOrigin}/${locale}/blog/${article.slug}`;
 const ogImage={url:siteOrigin+'/og-offlist.png',width:1200,height:630,alt:article.h1};
 return {
  title:article.title,
  description:article.description,
  alternates:{canonical:url,languages:blogArticleAlternates(article.topicKey)},
  openGraph:{
   title:article.title,
   description:article.description,
   url,
   type:'article',
   publishedTime:article.publishedAt,
   modifiedTime:article.updatedAt,
   locale:localeInfo[locale].lang.replace('-','_'),
   images:[ogImage],
  },
  twitter:{card:'summary_large_image',title:article.title,description:article.description,images:[siteOrigin+'/og-offlist.png']},
 };
}

export default async function BlogArticlePage({params}:Props){
 const {locale,slug}=await params;
 if(!isSiteLocale(locale))notFound();
 const article=blogArticleBySlug(locale,slug);
 if(!article)notFound();

 const ui=blogUiCopy[locale];
 const guidesUi=guidesUiCopy[locale];
 const relatedRoleGuides=guidesForBlogTopic(locale,article.topicKey,article.mode);
 const allLocaleArticles=blogArticlesForLocale(locale);
 const related=allLocaleArticles.filter(a=>a.slug!==article.slug).slice(0,3);
 const articleUrl=`${siteOrigin}/${locale}/blog/${article.slug}`;
 const blogUrl=`${siteOrigin}/${locale}/blog`;
 const localePaths=blogLocalePaths(article.topicKey);

 const articleSchema={
  '@context':'https://schema.org',
  '@type':'Article',
  headline:article.h1,
  description:article.description,
  datePublished:article.publishedAt,
  dateModified:article.updatedAt,
  inLanguage:localeInfo[locale].lang,
  mainEntityOfPage:articleUrl,
  author:{'@type':'Organization',name:ui.authorLabel,url:siteOrigin},
  publisher:{'@id':siteOrigin+'/#organization'},
 };
 const breadcrumbSchema={
  '@context':'https://schema.org',
  '@type':'BreadcrumbList',
  itemListElement:[
   {'@type':'ListItem',position:1,name:ui.homeLabel,item:siteOrigin+'/'+locale},
   {'@type':'ListItem',position:2,name:ui.blogLabel,item:blogUrl},
   {'@type':'ListItem',position:3,name:article.h1,item:articleUrl},
  ],
 };
 const faqSchema={
  '@context':'https://schema.org',
  '@type':'FAQPage',
  inLanguage:localeInfo[locale].lang,
  mainEntity:article.faq.map(item=>({
   '@type':'Question',
   name:item.question,
   acceptedAnswer:{'@type':'Answer',text:item.answer},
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
     <LanguageSwitch locale={locale} paths={localePaths}/>
     <AccountMenu locale={locale}/>
    </div>
   </header>
   <main className="blog-main">
    <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
     <a href={'/'+locale}>{ui.homeLabel}</a>
     <span aria-hidden="true">/</span>
     <a href={'/'+locale+'/blog'}>{ui.blogLabel}</a>
     <span aria-hidden="true">/</span>
     <span aria-current="page">{article.eyebrow}</span>
    </nav>
    <article className="blog-article">
     <header className="blog-article-head">
      <div className="blog-card-meta">
       <span className={'blog-mode-badge mode-'+article.mode}>{ui.modeLabels[article.mode]}</span>
       <span className="blog-read-time">{article.readingMinutes} {ui.minRead}</span>
       <span className="blog-read-time">{ui.updatedLabel} <time dateTime={article.updatedAt}>{article.updatedAt}</time></span>
       <span className="blog-read-time">{ui.authorLabel}</span>
      </div>
      <h1>{article.h1}</h1>
      <p className="blog-lead">{article.intro}</p>
     </header>

     <nav className="toc-nav" aria-label="Contents">
      <a href="#takeaways-title">{ui.takeawaysHeading}</a>
      {article.sections.map((section,idx)=><a key={section.heading} href={`#section-${idx+1}`}>{section.heading}</a>)}
      <a href="#faq-title">{ui.faqHeading}</a>
     </nav>

     <aside className="blog-takeaways" aria-labelledby="takeaways-title">
      <h2 id="takeaways-title">{ui.takeawaysHeading}</h2>
      <ul>
       {article.keyTakeaways.map(point=><li key={point}>{point}</li>)}
      </ul>
     </aside>

     <div className="blog-body">
      {article.sections.map((section,idx)=><section key={section.heading} id={`section-${idx+1}`} className="blog-section">
       <h2>{section.heading}</h2>
       {section.paragraphs.map(p=><p key={p}>{p}</p>)}
       {section.bullets&&<ul>{section.bullets.map(item=><li key={item}>{item}</li>)}</ul>}
       {section.table&&<div className="blog-table-wrap">
        <table className="blog-table">
         <thead><tr>{section.table.headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
         <tbody>{section.table.rows.map((row,rIdx)=><tr key={rIdx}>{row.map((cell,cIdx)=>cIdx===0?<th key={cIdx} scope="row">{cell}</th>:<td key={cIdx}>{cell}</td>)}</tr>)}</tbody>
        </table>
       </div>}
       {section.example&&<div className="blog-example">
        <div className="blog-example-head">
         <span className={'provider-mark '+section.example.source}>{section.example.source==='threads'?'@':section.example.source==='reddit'?'r/':'in'}</span>
         <strong>{section.example.author}</strong>
         <span className="blog-example-tag">{section.example.label||ui.exampleBadge}</span>
        </div>
        <blockquote>{section.example.snippet}</blockquote>
        <p className="blog-example-note">{section.example.takeaway}</p>
       </div>}
      </section>)}
     </div>

     <SeoPromoBanner locale={locale} href={article.cta.href}/>

     <section className="blog-cta" aria-labelledby="cta-title">
      <div>
       <h2 id="cta-title">{article.cta.heading}</h2>
       <p>{article.cta.body}</p>
      </div>
      <a className="primary" href={article.cta.href}>{article.cta.buttonLabel}<ArrowRight size={16}/></a>
     </section>

     <section className="blog-faq" aria-labelledby="faq-title">
      <h2 id="faq-title">{ui.faqHeading}</h2>
      <div className="guide-faq">
       {article.faq.map(item=><details key={item.question}>
        <summary>{item.question}</summary>
        <p>{item.answer}</p>
       </details>)}
      </div>
     </section>
    </article>

    {relatedRoleGuides.length>0&&<section className="blog-related" aria-labelledby="role-guides-title">
     <div className="blog-related-head">
      <h2 id="role-guides-title">{guidesUi.relatedRolesHeading}</h2>
      <a className="blog-back-link" href={'/'+locale+'/guides'}>{guidesUi.backToGuides}<ArrowRight size={14}/></a>
     </div>
     <div className="guide-city-links">
      {relatedRoleGuides.map(g=><a key={g.slug} href={guidePath(locale,g.slug)}>{g.roleTitle}</a>)}
     </div>
    </section>}

    <section className="blog-related" aria-labelledby="related-title">
     <div className="blog-related-head">
      <h2 id="related-title">{ui.relatedHeading}</h2>
      <a className="blog-back-link" href={'/'+locale+'/blog'}><ArrowLeft size={14}/>{ui.backToBlog}</a>
     </div>
     <div className="blog-grid blog-grid-3">
      {related.map(item=><article key={item.slug} className="blog-card">
       <div className="blog-card-meta">
        <span className={'blog-mode-badge mode-'+item.mode}>{ui.modeLabels[item.mode]}</span>
        <span className="blog-read-time">{item.readingMinutes} {ui.minRead}</span>
       </div>
       <h3><a href={`/${locale}/blog/${item.slug}`}>{item.h1}</a></h3>
       <p>{item.description}</p>
       <div className="blog-card-foot">
        <a className="blog-card-link" href={`/${locale}/blog/${item.slug}`}>{ui.readArticle}<ArrowRight size={14}/></a>
       </div>
      </article>)}
     </div>
    </section>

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
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(articleSchema)}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbSchema)}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>
 </div>;
}
