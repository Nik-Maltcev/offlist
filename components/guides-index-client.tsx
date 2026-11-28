'use client';
import {useMemo,useState} from 'react';
import {Search} from 'lucide-react';
import type {GuideCategory,GuidesUiCopy} from '../lib/guides';
import type {SearchMode} from '../lib/freelance';

export type GuideRoleRow={
 id:string;
 category:GuideCategory;
 roleTitle:string;
 skills:string[];
 links:Record<SearchMode,string>;
};

const modes:('all'|SearchMode)[]=['all','jobs','freelance','hr'];
const categories:readonly GuideCategory[]=['engineering','data','design-product','marketing-content','sales-customer','ops-hr-finance'];

export function GuidesIndexList({roles,ui}:{roles:GuideRoleRow[];ui:GuidesUiCopy}){
 const [mode,setMode]=useState<'all'|SearchMode>('all');
 const [category,setCategory]=useState<'all'|GuideCategory>('all');
 const [query,setQuery]=useState('');

 const grouped=useMemo(()=>{
  const q=query.trim().toLowerCase();
  const filtered=roles.filter(r=>{
   if(category!=='all'&&r.category!==category)return false;
   if(!q)return true;
   return r.roleTitle.toLowerCase().includes(q)||r.skills.some(s=>s.toLowerCase().includes(q));
  });
  return categories
   .map(cat=>({cat,items:filtered.filter(r=>r.category===cat)}))
   .filter(g=>g.items.length>0);
 },[roles,category,query]);

 const activeModes:SearchMode[]=mode==='all'?['jobs','freelance','hr']:[mode];

 return <>
  <div className="guides-controls">
   <label className="guides-search">
    <Search size={16}/>
    <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={ui.searchPlaceholder} aria-label={ui.searchPlaceholder}/>
   </label>
   <div className="blog-filters" role="tablist" aria-label={ui.guidesLabel}>
    {modes.map(m=>{
     const count=m==='all'?roles.length*3:roles.length;
     const label=m==='all'?ui.allModes:ui.modeLabels[m];
     return <button key={m} type="button" role="tab" aria-selected={mode===m} className={'blog-filter'+(mode===m?' active':'')} onClick={()=>setMode(m)}>{label}<span>{count}</span></button>;
    })}
   </div>
   <div className="guides-cats">
    <button type="button" className={'guides-cat'+(category==='all'?' active':'')} onClick={()=>setCategory('all')}>{ui.allCategories}</button>
    {categories.map(c=><button key={c} type="button" className={'guides-cat'+(category===c?' active':'')} onClick={()=>setCategory(c)}>{ui.categoryLabels[c]}</button>)}
   </div>
  </div>
  {grouped.length===0?<p className="guides-empty">{ui.noMatches}</p>:<div className="guide-cat-sections">
   {grouped.map(({cat,items})=><section key={cat} id={`cat-${cat}`} className="guide-cat-section">
    <div className="guide-cat-head">
     <h2>{ui.categoryLabels[cat]}</h2>
     <span>{items.length}</span>
    </div>
    <div className="guide-role-grid">
     {items.map(role=><div key={role.id} className="guide-role-row">
      <div className="guide-role-name">
       <a href={role.links[activeModes[0]]}>{role.roleTitle}</a>
       <small>{role.skills.slice(0,3).join(' · ')}</small>
      </div>
      <div className="guide-role-links">
       {activeModes.map(m=><a key={m} className={'guide-mode-pill mode-'+m} href={role.links[m]}>{ui.modeLabels[m]}</a>)}
      </div>
     </div>)}
    </div>
   </section>)}
  </div>}
 </>;
}
