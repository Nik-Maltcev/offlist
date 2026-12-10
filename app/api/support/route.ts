import {siteOrigin} from '../../../lib/locales';

export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const ipHits=new Map<string,number[]>();
let dailyHits:number[]=[];
const SUPPORT_DAILY_LIMIT=40;

function esc(v:string){
 return v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function allowIp(ip:string,now=Date.now()):boolean{
 if(!ip)return true;
 if(ipHits.size>1000){
  for(const [k,v] of ipHits){const f=v.filter(t=>now-t<15*60000);if(f.length)ipHits.set(k,f);else ipHits.delete(k);}
 }
 const recent=(ipHits.get(ip)||[]).filter(t=>now-t<15*60000);
 if(recent.length>=5)return false;
 recent.push(now);
 ipHits.set(ip,recent);
 return true;
}

function allowGlobalBudget(now=Date.now()):boolean{
 dailyHits=dailyHits.filter(t=>now-t<86400000);
 if(dailyHits.length>=SUPPORT_DAILY_LIMIT)return false;
 dailyHits.push(now);
 return true;
}

export async function POST(request:Request){
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)){
  return json({error:'Request rejected.'},403);
 }
 const ip=(request.headers.get('x-forwarded-for')||request.headers.get('cf-connecting-ip')||'').split(',')[0].trim();
 if(!allowIp(ip))return json({error:'Too many messages. Please try again in 15 minutes.'},429);

 const to=(process.env.ADMIN_ALERT_EMAIL||'').trim();
 const key=(process.env.RESEND_API_KEY||'').trim();
 const from=(process.env.RESEND_FROM||'').trim();
 if(!to||!key||!from)return json({error:'Support is temporarily unavailable. Email contact@offlist.work.'},503);

 try{
  const raw=await request.text();
  if(raw.length>4096)return json({error:'Message too long.'},400);
  const b=JSON.parse(raw||'{}');
  if(typeof b.website==='string'&&b.website.trim().length>0){
   return json({ok:true});
  }
  const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
  const message=typeof b.message==='string'?b.message.trim():'';
  const pageUrl=typeof b.pageUrl==='string'?b.pageUrl.trim().slice(0,300):'';
  const locale=typeof b.locale==='string'?b.locale.trim().slice(0,12):'en-ca';

  if(email.length>254||!/^[^\s<>@"\\]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(email)){
   return json({error:'Please enter a valid email address.'},400);
  }
  if(message.length<5||message.length>2000){
   return json({error:'Please write a short message (5–2000 characters).'},400);
  }
  if(!allowGlobalBudget()){
   return json({error:'Support form is busy right now. Please email contact@offlist.work directly.'},429);
  }

  const html=`<div style="background:#eef1f5;padding:24px;font-family:Arial,Helvetica,sans-serif">
   <div style="max-width:580px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff">
    <div style="border-bottom:1px solid #c6ccd6;padding:16px 22px">
     <strong style="font-size:20px;color:#111315">off<span style="color:#475569;font-weight:normal">list</span></strong>
     <span style="float:right;font-size:11px;font-weight:bold;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;padding:3px 8px">SUPPORT</span>
    </div>
    <div style="padding:22px;font-size:14px;line-height:1.65;color:#1e293b">
     <p style="margin:0 0 8px"><strong>From:</strong> ${esc(email)} <span style="color:#64748b">(${esc(locale)})</span></p>
     ${pageUrl?`<p style="margin:0 0 14px;font-size:12.5px;color:#64748b"><strong>Page:</strong> ${esc(pageUrl)}</p>`:''}
     <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;white-space:pre-wrap">${esc(message)}</div>
     <p style="margin:14px 0 0;font-size:12px;color:#64748b">Просто нажмите «Ответить» в Gmail — ответ уйдёт напрямую на ${esc(email)}.</p>
    </div>
   </div>
  </div>`;

  const res=await fetch('https://api.resend.com/emails',{
   method:'POST',
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({from,to:[to],reply_to:email,subject:`💬 Support Offlist (${locale}): ${email}`,html}),
   signal:AbortSignal.timeout(12000),
  });
  if(!res.ok)return json({error:'Could not send message. Please email contact@offlist.work.'},502);
  return json({ok:true});
 }catch{
  return json({error:'Could not send message. Please email contact@offlist.work.'},500);
 }
}
