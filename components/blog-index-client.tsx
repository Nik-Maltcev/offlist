'use client';
import {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import type {BlogArticle,BlogUiCopy} from '../lib/blog-types';
import type {SearchMode} from '../lib/freelance';

const modes:('all'|SearchMode)[]=['all','jobs','freelance','hr'];

export function BlogIndexList({articles,ui}:{articles:BlogArticle[];ui:BlogUiCopy}){
 const [filter,setFilter]=useState<'all'|SearchMode>('all');
 const visible=filter==='all'?articles:articles.filter(a=>a.mode===filter);
 return <>
  <div className="blog-filters" role="tablist" aria-label={ui.blogLabel}>
   {modes.map(m=>{
    const count=m==='all'?articles.length:articles.filter(a=>a.mode===m).length;
    const label=m==='all'?ui.allFilter:ui.modeLabels[m];
    return <button key={m} type="button" role="tab" aria-selected={filter===m} className={'blog-filter'+(filter===m?' active':'')} onClick={()=>setFilter(m)}>{label}<span>{count}</span></button>;
   })}
  </div>
  <div className="blog-grid">
   {visible.map(article=><article key={article.slug} className="blog-card">
    <div className="blog-card-meta">
     <span className={'blog-mode-badge mode-'+article.mode}>{ui.modeLabels[article.mode]}</span>
     <span className="blog-read-time">{article.readingMinutes} {ui.minRead}</span>
    </div>
    <h2><a href={`/${article.locale}/blog/${article.slug}`}>{article.h1}</a></h2>
    <p>{article.description}</p>
    <div className="blog-card-foot">
     <time dateTime={article.updatedAt}>{ui.updatedLabel} {article.updatedAt}</time>
     <a className="blog-card-link" href={`/${article.locale}/blog/${article.slug}`}>{ui.readArticle}<ArrowRight size={14}/></a>
    </div>
   </article>)}
  </div>
 </>;
}
