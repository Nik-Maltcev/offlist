import {BoardStore} from './board-store.ts';
import {PAID_BOARD_CAP} from './plans.ts';
import {isSearchMode,type SearchMode} from './freelance.ts';
import {translate} from './i18n.ts';
import {isSiteLocale,type Locale} from './locales.ts';
import {sourceLabel} from './post-source.ts';
import type {BoardItem} from './board.ts';

export type DigestUser={user_id:string;email:string;locale:string;last_sent_at:number;plan:string;expires_at:number;modes:SearchMode[]};
export type DigestOptions={resendKey:string;from:string;siteOrigin:string};

export class DigestStore{
 private db:D1Database;
 constructor(db:D1Database){this.db=db;}
 async upsert(userId:string,email:string,locale:string){await this.db.prepare('INSERT INTO digest_state(user_id,email,locale,last_sent_at) VALUES(?,?,?,0) ON CONFLICT(user_id) DO UPDATE SET email=excluded.email,locale=excluded.locale').bind(userId,email,locale).run();}
 async subscribers():Promise<DigestUser[]>{
  const rows=(await this.db.prepare("SELECT g.user_id,g.plan,g.mode,g.expires_at,COALESCE(d.email,'') AS email,COALESCE(d.locale,'en-ca') AS locale,COALESCE(d.last_sent_at,0) AS last_sent_at FROM access_grants g LEFT JOIN digest_state d ON d.user_id=g.user_id WHERE g.plan='month' AND g.status='active' AND g.expires_at>? ORDER BY g.expires_at DESC").bind(Date.now()).all<{user_id:string;plan:string;mode:string;expires_at:number;email:string;locale:string;last_sent_at:number}>()).results;
  const seen=new Map<string,DigestUser>();
  for(const r of rows){const mode=r.mode as SearchMode;const u=seen.get(r.user_id);if(u){if(!u.modes.includes(mode))u.modes.push(mode);}else seen.set(r.user_id,{user_id:r.user_id,email:r.email,locale:r.locale,last_sent_at:r.last_sent_at,plan:r.plan,expires_at:r.expires_at,modes:[mode]});}
  return [...seen.values()];
 }
 async markSent(userId:string,at:number){await this.db.prepare('UPDATE digest_state SET last_sent_at=? WHERE user_id=?').bind(at,userId).run();}
}

function escapeHtml(v:string){return v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
export function digestHtml(posts:BoardItem[],locale:Locale,origin:string){
 const t=(v:string)=>translate(locale,v),boardUrl=origin+'/'+locale+'/account';
 const rows=posts.map(i=>{
  const text=i.post.text.length>180?i.post.text.slice(0,180)+'…':i.post.text;
  const link=i.post.url?'<a href="'+escapeHtml(i.post.url)+'" style="color:#1d4ed8;text-decoration:underline;font-size:13px">'+t('Открыть пост')+'</a>':'';
  return '<tr><td style="padding:12px 0;border-bottom:1px solid #e4e8ef"><strong style="font-size:13px;color:#111315">'+escapeHtml(i.post.author)+'</strong><span style="font-size:12px;color:#5c626b"> · '+escapeHtml(i.role||sourceLabel(i.source))+'</span><br><span style="font-size:13px;color:#1e293b">'+escapeHtml(text)+'</span><br>'+link+'</td></tr>';
 }).join('');
 return '<div style="background:#eef1f5;padding:24px;font-family:Arial,Helvetica,sans-serif">'
  +'<div style="max-width:600px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff">'
  +'<div style="border-bottom:1px solid #c6ccd6;padding:18px 24px"><span style="font-family:Arial,Helvetica,sans-serif;font-weight:bold;font-size:22px;letter-spacing:-0.6px;color:#111315">off<span style="color:#475569;font-weight:normal">list</span></span></div>'
  +'<div style="background:#ffffff;padding:24px">'
  +'<h2 style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#111315">'+t('Новые вакансии на вашем радаре')+'</h2>'
  +'<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#344054">'+t('Свежие посты о найме, собранные за неделю. Отмечайте статусы и ведите заметки в кабинете.')+'</p>'
  +'<table style="width:100%;border-collapse:collapse">'+rows+'</table>'
  +'<p style="margin:22px 0"><a href="'+escapeHtml(boardUrl)+'" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:11px 20px;border-radius:2px;text-decoration:none;font-weight:bold;font-size:13px">'+t('Открыть доску')+'</a></p>'
  +'</div>'
  +'<p style="margin:0;padding:14px 24px;border-top:1px solid #e4e8ef;background:#f8fafc;font-size:11px;color:#5c626b">'+t('Вы получаете это письмо, потому что оформили подписку Offlist. Отменить автопродление можно в кабинете.')+'</p>'
  +'</div></div>';
}
export async function sendDigestEmail(to:string,posts:BoardItem[],locale:Locale,opts:DigestOptions){
 if(!opts.resendKey||!opts.from||!to)return false;
 const t=(v:string)=>translate(locale,v);
 const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+opts.resendKey,'Content-Type':'application/json'},
  body:JSON.stringify({from:opts.from,to:[to],subject:t('Ваш недельный дайджест вакансий'),html:digestHtml(posts,locale,opts.siteOrigin)}),signal:AbortSignal.timeout(15000)});
 return res.ok;
}
export async function runDigest(db:D1Database,opts:DigestOptions){
 const digest=new DigestStore(db),board=new BoardStore(db),users=await digest.subscribers();
 let sent=0,skipped=0;
 for(const u of users){
  if(!u.email){skipped++;continue;}
  const locale:Locale=isSiteLocale(u.locale)?u.locale:'en-ca';
  const modes:SearchMode[]=u.modes.includes('' as SearchMode)?['jobs','hr','freelance']:u.modes.filter(isSearchMode);
  const fresh:BoardItem[]=[],seenPosts=new Set<string>();
  for(const mode of modes){
   const before=await board.list(u.user_id,mode);
   await board.seed(u.user_id,Math.max(0,PAID_BOARD_CAP-before.length),mode);
   for(const i of await board.list(u.user_id,mode))if(i.firstSeenAt>u.last_sent_at&&!seenPosts.has(i.postId)){seenPosts.add(i.postId);fresh.push(i);}
  }
  const top=fresh.slice(0,20);
  if(!top.length){skipped++;continue;}
  try{if(await sendDigestEmail(u.email,top,locale,opts)){await digest.markSent(u.user_id,Date.now());sent++;}else skipped++;}catch{skipped++;}
 }
 return {users:users.length,sent,skipped};
}