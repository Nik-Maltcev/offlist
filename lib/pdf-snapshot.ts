import type {Post} from './posts';
import type {Locale} from './locales';
import {classifyPostTrust} from './trust-signals';

function esc(v:string):string{
 return String(v||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

const ROLE_LABELS:Record<string,string>={
 founder:'Founder / C-Level',
 hiring_manager:'Hiring Manager / Team Lead',
 recruiter:'In-house Recruiter',
 agency:'Staffing / Agency',
 unknown:'Post Author',
};

export function buildSnapshotHtml(post:Post,locale:Locale,capturedAt=Date.now()):string{
 const trust=classifyPostTrust(post,capturedAt);
 const capturedIso=new Date(capturedAt).toUTCString();
 const postedIso=post.postedAt?new Date(post.postedAt).toUTCString():'Unknown';
 const title=locale==='ru'?'Снимок оригинального поста (Offlist Proof)':'Original Hiring Post Snapshot — Offlist Proof';
 const note=locale==='ru'
  ?'Этот снимок фиксирует исходный текст, условия и дату публикации до отклика, чтобы условия не изменились на этапе интервью.'
  :'Timestamped proof of the original hiring post captured via Offlist before applying, preserving original scope, remote terms, and requirements.';
 const safeUrl=post.url&&/^https?:\/\//i.test(post.url)?post.url:'';
 const safeProfile=post.profileUrl&&/^https?:\/\//i.test(post.profileUrl)?post.profileUrl:'';

 return `<!doctype html><html lang="${locale==='ru'?'ru':'en'}"><head><meta charset="utf-8"><title>${esc(post.author)} — ${esc(title)}</title><style>
  *{box-sizing:border-box}body{margin:0;padding:32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#141414;background:#fff;line-height:1.6}
  .sheet{max-width:740px;margin:0 auto;border:1px solid #d6d5cf;border-radius:10px;padding:28px 32px}
  .top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:1px solid #e6e5e0;padding-bottom:16px;margin-bottom:20px}
  .brand{font-weight:800;font-size:20px;letter-spacing:-0.5px}.brand span{color:#c23600}
  .meta-badge{font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#555;text-align:right}
  h1{font-size:18px;margin:0 0 6px}
  .sub{margin:0 0 18px;font-size:13px;color:#555}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;background:#f8f7f3;border:1px solid #e6e5e0;border-radius:8px;padding:14px 16px;margin-bottom:20px;font-size:13px}
  .grid div b{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#6b6b66;margin-bottom:2px}
  .body-box{border:1px solid #e6e5e0;border-radius:8px;padding:18px 20px;white-space:pre-wrap;font-size:14px;background:#fff;margin-bottom:18px}
  .foot{font-size:11px;color:#6b6b66;border-top:1px solid #e6e5e0;padding-top:12px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
  a{color:#c23600;word-break:break-all}
  @media print{body{padding:0}.sheet{border:0;padding:0}}
 </style></head><body><div class="sheet">
  <div class="top">
   <div class="brand">off<span>list</span> · Snapshot</div>
   <div class="meta-badge">Captured: ${esc(capturedIso)}<br/>Source: ${esc(String(post.source||'linkedin').toUpperCase())}</div>
  </div>
  <h1>${esc(title)}</h1>
  <p class="sub">${esc(note)}</p>
  <div class="grid">
   <div><b>Author</b>${esc(post.author)}</div>
   <div><b>Author Role</b>${esc(ROLE_LABELS[trust.authorRole]||'Post Author')}</div>
   <div><b>Headline</b>${esc(post.headline||'—')}</div>
   <div><b>Original Post Date</b>${esc(postedIso)}</div>
   ${safeUrl?`<div style="grid-column:1/-1"><b>Original Post URL</b><a href="${esc(safeUrl)}">${esc(safeUrl)}</a></div>`:''}
   ${safeProfile?`<div style="grid-column:1/-1"><b>Author Profile</b><a href="${esc(safeProfile)}">${esc(safeProfile)}</a></div>`:''}
  </div>
  <div class="body-box">${esc(post.text)}</div>
  <div class="foot">
   <span>Saved with offlist.work</span>
   <span>Scam check: ${trust.scamRisk==='suspect'?'Flagged ('+esc(trust.scamReasons.join('; '))+')':'Clean'}</span>
  </div>
 </div><script>window.onload=function(){setTimeout(function(){window.print();},150);};</script></body></html>`;
}

export function openPostSnapshot(post:Post,locale:Locale){
 const html=buildSnapshotHtml(post,locale,Date.now());
 const w=window.open('','_blank','noopener,noreferrer');
 if(w){
  w.document.open();
  w.document.write(html);
  w.document.close();
  return;
 }
 const blob=new Blob([html],{type:'text/html;charset=utf-8'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;
 a.download=`offlist-snapshot-${(post.author||'post').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40)}.html`;
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
}
