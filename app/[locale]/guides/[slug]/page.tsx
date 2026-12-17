import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,Search} from 'lucide-react';
import {BrandScope} from '../../../../components/brand-mark';
import {LanguageSwitch} from '../../../../components/language-switch';
import {AccountMenu} from '../../../../components/account-menu';
import {SeoPromoBanner} from '../../../../components/seo-promo-banner';
import {CopyableQueryGrid,OutreachTemplateBox} from '../../../../components/guide-copy-widgets';
import {GuideSimulator} from '../../../../components/guide-simulator';
import {isSiteLocale,localeInfo,siteOrigin} from '../../../../lib/locales';
import {cityGuidesForRole,guideAlternatesForEntry,guideBySlug,guideLocalePaths,guidePath,guideSlug,guidesUiCopy,otherModeGuidesFor,relatedBlogArticlesFor,relatedGuidesFor} from '../../../../lib/guides';

type Props={params:Promise<{locale:string;slug:string}>};

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale,slug}=await params;
 if(!isSiteLocale(locale))notFound();
 const entry=guideBySlug(locale,slug);
 if(!entry)notFound();
 const url=siteOrigin+guidePath(locale,entry.slug);
 const ogImage={url:siteOrigin+'/og-offlist.png',width:1200,height:630,alt:entry.h1};
 return {
  title:entry.title,
  description:entry.description,
  alternates:{canonical:url,languages:guideAlternatesForEntry(entry)},
  openGraph:{title:entry.title,description:entry.description,url,type:'article',modifiedTime:entry.updatedAt,locale:localeInfo[locale].lang.replace('-','_'),images:[ogImage]},
  twitter:{card:'summary_large_image',title:entry.title,description:entry.description,images:[siteOrigin+'/og-offlist.png']},
 };
}

export default async function GuideDetailPage({params}:Props){
 const {locale,slug}=await params;
 if(!isSiteLocale(locale))notFound();
 const entry=guideBySlug(locale,slug);
 if(!entry)notFound();

 const ui=guidesUiCopy[locale];
 const otherModes=otherModeGuidesFor(entry);
 const cityGuides=cityGuidesForRole(locale,entry.role.id,entry.mode);
 const nationalPath=guidePath(locale,guideSlug(entry.role.id,entry.mode,locale));
 const relatedRoles=relatedGuidesFor(entry,6);
 const relatedBlog=relatedBlogArticlesFor(entry);
 const pageUrl=siteOrigin+guidePath(locale,entry.slug);
 const guidesUrl=siteOrigin+'/'+locale+'/guides';
 const localePaths=entry.city?undefined:guideLocalePaths(entry.role.id,entry.mode);

 const webPageSchema={
  '@context':'https://schema.org',
  '@type':'WebPage',
  name:entry.h1,
  description:entry.description,
  url:pageUrl,
  dateModified:entry.updatedAt,
  inLanguage:localeInfo[locale].lang,
  isPartOf:{'@type':'WebSite',name:'Offlist',url:siteOrigin},
  publisher:{'@id':siteOrigin+'/#organization'},
 };
 const breadcrumbSchema={
  '@context':'https://schema.org',
  '@type':'BreadcrumbList',
  itemListElement:[
   {'@type':'ListItem',position:1,name:ui.homeLabel,item:siteOrigin+'/'+locale},
   {'@type':'ListItem',position:2,name:ui.guidesLabel,item:guidesUrl},
   {'@type':'ListItem',position:3,name:entry.roleTitle,item:pageUrl},
  ],
 };
 const faqSchema={
  '@context':'https://schema.org',
  '@type':'FAQPage',
  inLanguage:localeInfo[locale].lang,
  mainEntity:entry.faq.map(item=>({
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
     <a href={'/'+locale+'/blog'}>{ui.blogLabel}</a>
     <a href={'/'+locale+'/guides'} aria-current="page">{ui.guidesLabel}</a>
    </nav>
    <div className="topbar-tools">
     <LanguageSwitch locale={locale} section="/guides" paths={localePaths}/>
     <AccountMenu locale={locale}/>
    </div>
   </header>
   <main className="blog-main">
    <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
     <a href={'/'+locale}>{ui.homeLabel}</a>
     <span aria-hidden="true">/</span>
     <a href={'/'+locale+'/guides'}>{ui.guidesLabel}</a>
     <span aria-hidden="true">/</span>
     <span aria-current="page">{entry.roleTitle}</span>
    </nav>

    <article className="blog-article">
     <header className="blog-article-head">
      <div className="blog-card-meta">
       <span className={'blog-mode-badge mode-'+entry.mode}>{ui.modeLabels[entry.mode]}</span>
       <span className="blog-read-time">{ui.categoryLabels[entry.role.category]}</span>
       <span className="blog-read-time">{ui.updatedLabel} <time dateTime={entry.updatedAt}>{entry.updatedAt}</time></span>
      </div>
      <h1>{entry.h1}</h1>
      <p className="blog-lead">{entry.intro}</p>
      <div className="guide-hero-actions">
       <a className="primary guide-launch-btn" href={entry.ctaHref}><Search size={15}/>{entry.ctaLabel}<ArrowRight size={15}/></a>
       {otherModes.map(alt=><a key={alt.slug} className="secondary" href={guidePath(locale,alt.slug)}>{ui.modeLabels[alt.mode]}: {alt.roleTitle}</a>)}
      </div>
      <nav className="toc-nav" aria-label="Contents">
       {entry.city&&<a href="#local-market">{ui.localMarketHeading}</a>}
       {entry.aliases.length>0&&<a href="#aliases">{ui.aliasesHeading}</a>}
       <a href="#queries">{ui.queriesHeading}</a>
       <a href="#example">{ui.exampleHeading}</a>
       <a href="#template">{ui.outreachHeading}</a>
       <a href="#signals">{ui.signalsHeading}</a>
       <a href="#checklist">{ui.checklistHeading}</a>
       {cityGuides.length>0&&<a href="#cities">{ui.cityHubsHeading}</a>}
       <a href="#guide-faq-title">{ui.faqHeading}</a>
      </nav>
     </header>

     <div className="guide-meta-grid">
      <section className="guide-box">
       <h2>{ui.skillsHeading}</h2>
       <div className="guide-skill-pills">
        {entry.role.skills.map(skill=><span key={skill}>{skill}</span>)}
       </div>
      </section>
      <section className="guide-box">
       <h2>{ui.deliverablesHeading}</h2>
       <div className="guide-skill-pills">
        {entry.role.deliverables.map(item=><span key={item}>{item}</span>)}
       </div>
      </section>
     </div>

     {entry.city&&<section id="local-market" className="guide-city-snapshot">
      <div className="guide-city-head">
       <h2>{ui.localMarketHeading}: {entry.city.name}</h2>
       <span className="guide-city-tz">{entry.city.region} · {entry.city.timezone}</span>
      </div>
      <p className="guide-city-lead">{entry.city.marketNote}</p>
      <div className="guide-city-grid">
       <div className="guide-city-cell">
        <h3>{ui.industriesLabel}</h3>
        <div className="guide-skill-pills">
         {entry.city.industries.map(item=><span key={item}>{item}</span>)}
        </div>
       </div>
       <div className="guide-city-cell">
        <h3>{ui.communitiesLabel}</h3>
        <div className="guide-skill-pills">
         {entry.city.communities.map(item=><span key={item}>{item}</span>)}
        </div>
       </div>
       <div className="guide-city-cell">
        <h3>{ui.workStyleLabel}</h3>
        <p>{entry.city.workStyle}</p>
       </div>
       <div className="guide-city-cell">
        <h3>{ui.payNoteLabel}</h3>
        <p>{entry.city.payNote}</p>
       </div>
      </div>
     </section>}

     {entry.aliases.length>0&&<section id="aliases" className="guide-block">
      <h2>{ui.aliasesHeading}</h2>
      <p>{ui.aliasesSub}</p>
      <div className="guide-alias-list">
       <a className="guide-alias-primary" href={entry.ctaHref}>{entry.roleTitle}</a>
       {entry.aliases.map(alias=>{
        const base='/'+locale+(entry.mode==='hr'?'/for-hr':entry.mode==='freelance'?'/freelance':'');
        const q=new URLSearchParams({role:alias,promo:'OFFLIST30'});
        if(entry.city)q.set('location',entry.city.name);
        return <a key={alias} href={`${base}?${q.toString()}`}>{alias}</a>;
       })}
      </div>
     </section>}

     <GuideSimulator locale={locale} mode={entry.mode} roleTitle={entry.roleTitle} skill={entry.role.skills[0]??entry.roleTitle} deliverable={entry.role.deliverables[0]??entry.roleTitle} city={entry.city?.name} ctaHref={entry.ctaHref}/>

     <section id="queries" className="guide-block">
      <h2>{ui.queriesHeading}</h2>
      <p>{ui.queriesSub}</p>
      <CopyableQueryGrid queries={entry.sampleQueries} copyLabel={ui.copyLabel} copiedLabel={ui.copiedLabel}/>
     </section>

     <section id="example" className="guide-block">
      <h2>{ui.exampleHeading}</h2>
      <div className="blog-example">
       <div className="blog-example-head">
        <span className={'blog-source-badge source-'+entry.playbook.exampleSource}>{entry.playbook.exampleSource}</span>
        <strong>{entry.playbook.exampleAuthor}</strong>
       </div>
       <blockquote>{entry.playbook.exampleSnippet}</blockquote>
      </div>
      <div className="guide-domain-tip">
       <strong>{ui.domainTipLabel}:</strong> {entry.playbook.domainTip}
      </div>
     </section>

     <section id="template" className="guide-block">
      <h2>{ui.outreachHeading}</h2>
      <p>{ui.outreachSub}</p>
      <OutreachTemplateBox template={entry.playbook.outreachTemplate} copyLabel={ui.copyLabel} copiedLabel={ui.copiedLabel}/>
     </section>

     <div id="signals" className="guide-two-col">
      <section className="guide-signal-card is-good">
       <h2>{ui.signalsHeading}</h2>
       <ul>{entry.signals.map(item=><li key={item}>{item}</li>)}</ul>
      </section>
      <section className="guide-signal-card is-warn">
       <h2>{ui.redFlagsHeading}</h2>
       <ul>{entry.redFlags.map(item=><li key={item}>{item}</li>)}</ul>
      </section>
     </div>

     <section id="checklist" className="blog-takeaways guide-checklist">
      <h2>{ui.checklistHeading}</h2>
      <ul>{entry.checklist.map(step=><li key={step}>{step}</li>)}</ul>
     </section>

     {cityGuides.length>0&&<section id="cities" className="guide-block guide-cities-block">
      <h2>{ui.cityHubsHeading}</h2>
      <div className="guide-city-links">
       <a href={nationalPath} className={!entry.city?'active':undefined}>{ui.nationalGuideLabel}</a>
       {cityGuides.map(cg=><a key={cg.slug} href={guidePath(locale,cg.slug)} className={entry.city?.id===cg.city?.id?'active':undefined}>{cg.city?.name}</a>)}
      </div>
     </section>}

     <SeoPromoBanner locale={locale} href={entry.ctaHref}/>

     <section className="blog-cta">
      <div>
       <h2>{entry.ctaLabel}</h2>
       <p>{entry.description}</p>
      </div>
      <a className="primary" href={entry.ctaHref}>{entry.ctaLabel}<ArrowRight size={16}/></a>
     </section>

     <section className="blog-faq" aria-labelledby="guide-faq-title">
      <h2 id="guide-faq-title">{ui.faqHeading}</h2>
      <div className="guide-faq">
       {entry.faq.map(item=><details key={item.question}>
        <summary>{item.question}</summary>
        <p>{item.answer}</p>
       </details>)}
      </div>
     </section>
    </article>

    <section className="blog-related">
     <div className="blog-related-head">
      <h2>{ui.relatedRolesHeading}</h2>
      <a className="blog-back-link" href={'/'+locale+'/guides'}><ArrowLeft size={14}/>{ui.backToGuides}</a>
     </div>
     <div className="blog-grid blog-grid-3">
      {relatedRoles.map(item=><article key={item.slug} className="blog-card">
       <div className="blog-card-meta">
        <span className={'blog-mode-badge mode-'+item.mode}>{ui.modeLabels[item.mode]}</span>
       </div>
       <h3><a href={guidePath(locale,item.slug)}>{item.roleTitle}</a></h3>
       <p>{item.description}</p>
       <div className="blog-card-foot">
        <a className="blog-card-link" href={guidePath(locale,item.slug)}>{ui.openGuide}<ArrowRight size={14}/></a>
       </div>
      </article>)}
     </div>
    </section>

    {relatedBlog.length>0&&<section className="blog-related">
     <div className="blog-related-head">
      <h2>{ui.relatedBlogHeading}</h2>
      <a className="blog-back-link" href={'/'+locale+'/blog'}>{ui.blogLabel}<ArrowRight size={14}/></a>
     </div>
     <div className="blog-grid blog-grid-3">
      {relatedBlog.map(article=><article key={article.slug} className="blog-card">
       <div className="blog-card-meta">
        <span className={'blog-mode-badge mode-'+article.mode}>{ui.modeLabels[article.mode]}</span>
       </div>
       <h3><a href={`/${locale}/blog/${article.slug}`}>{article.h1}</a></h3>
       <p>{article.description}</p>
      </article>)}
     </div>
    </section>}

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
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(webPageSchema)}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbSchema)}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>
 </div>;
}
