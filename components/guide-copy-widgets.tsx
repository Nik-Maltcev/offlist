'use client';
import {useState} from 'react';
import {Check,Copy} from 'lucide-react';

export function CopyableQueryGrid({queries,copyLabel,copiedLabel}:{queries:string[];copyLabel:string;copiedLabel:string}){
 const [copiedIdx,setCopiedIdx]=useState<number|null>(null);

 async function copyQuery(q:string,idx:number){
  try{
   await navigator.clipboard.writeText(q);
   setCopiedIdx(idx);
   setTimeout(()=>setCopiedIdx(cur=>cur===idx?null:cur),2000);
  }catch{}
 }

 return <div className="guide-query-grid">
  {queries.map((q,idx)=><div key={q} className="guide-query-item">
   <code>{q}</code>
   <button type="button" className="guide-copy-btn" onClick={()=>void copyQuery(q,idx)} aria-label={`${copyLabel}: ${q}`}>
    {copiedIdx===idx?<><Check size={13}/><span>{copiedLabel}</span></>:<><Copy size={13}/><span>{copyLabel}</span></>}
   </button>
  </div>)}
 </div>;
}

export function OutreachTemplateBox({template,copyLabel,copiedLabel}:{template:string;copyLabel:string;copiedLabel:string}){
 const [copied,setCopied]=useState(false);

 async function copyTpl(){
  try{
   await navigator.clipboard.writeText(template);
   setCopied(true);
   setTimeout(()=>setCopied(false),2500);
  }catch{}
 }

 return <div className="guide-template-box">
  <blockquote>{template}</blockquote>
  <button type="button" className="secondary guide-template-copy" onClick={()=>void copyTpl()}>
   {copied?<><Check size={14}/>{copiedLabel}</>:<><Copy size={14}/>{copyLabel}</>}
  </button>
 </div>;
}
