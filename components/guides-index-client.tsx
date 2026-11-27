'use client';
import {useMemo,useState} from 'react';
import {ArrowRight,Search} from 'lucide-react';
import type {GuideCategory,GuidesUiCopy} from '../lib/guides';
import type {SearchMode} from '../lib/freelance';

export type GuideIndexCard={
 slug:string;
 href:string;
 mode:SearchMode;
 category:GuideCategory;
 roleTitle:string;
 h1:string;
 description:string;
 skills:string[];
};

const modes:('all'|SearchMode)[]=['all','jobs','freelance','hr'];
const categories:('all'|GuideCategory)[]=['all','engineering','data','design-product','marketing-content','sales-customer','ops-hr-finance'];

export function GuidesIndexList({items,ui}:{items:GuideIndexCard[];ui:GuidesUiCopy}){
 const [mode,setMode]=useState<'all'|SearchMode>('all');
 const [category,setCategory]=useState<'all'|GuideCategory>('all');
 const [query,setQuery]=useState('');

 const visible=useMemo(()=>{
  const q=query.trim().toLowerCase();
  return items.filter(item=>{
   if(mode!=='all'&&item.mode!==mode)return false;
   if(category!=='all'&&item.category!==category)return false;
   if(!q)return true;
   return item.roleTitle.toLowerCase().includes(q)||item.h1.toLowerCase().includes(q)||item.skills.some(s=>s.toLowerCase().includes(q));
  });
 },[items,mode,category,query]);

 return <>
  <div className="guides-controls">
   <label className="guides-search">
    <Search size={16}/>
    <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={ui.searchPlaceholder} aria-label={ui.searchPlaceholder}/>
   </label>
   <div className="blog-filters" role="tablist" aria-label={ui.guidesLabel}>
    {modes.map(m=>{
     const count=m==='all'?items.length:items.filter(i=>i.mode===m).length;
     const label=m==='all'?ui.allModes:ui.modeLabels[m];
     return <button key={m} type="button" role="tab" aria-selected={mode===m} className={'blog-filter'+(mode===m?' active':'')} onClick={()=>setMode(m)}>{label}<span>{count}</span></button>;
    })}
   </div>
   <div className="guides-cats">
    {categories.map(c=>{
     const label=c==='all'?ui.allCategories:ui.categoryLabels[c];
     return <button key={c} type="button" className={'guides-cat'+(category===c?' active':'')} onClick={()=>setCategory(c)}>{label}</button>;
    })}
   </div>
  </div>
  {visible.length===0?<p className="guides-empty">{ui.noMatches}</p>:<div className="blog-grid blog-grid-3">
   {visible.map(item=><article key={item.slug} className="blog-card guide-card">
    <div className="blog-card-meta">
     <span className={'blog-mode-badge mode-'+item.mode}>{ui.modeLabels[item.mode]}</span>
     <span className="blog-read-time">{ui.categoryLabels[item.category]}</span>
    </div>
    <h2><a href={item.href}>{item.roleTitle}</a></h2>
    <p>{item.description}</p>
    <div className="guide-skill-pills">
     {item.skills.slice(0,4).map(skill=><span key={skill}>{skill}</span>)}
    </div>
    <div className="blog-card-foot">
     <a className="blog-card-link" href={item.href}>{ui.openGuide}<ArrowRight size={14}/></a>
    </div>
   </article>)}
  </div>}
 </>;
}
