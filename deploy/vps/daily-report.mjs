import {DatabaseSync} from 'node:sqlite';
import {createSign} from 'node:crypto';
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import path from 'node:path';

const STATE_DIR=process.env.POST_RADAR_STATE||'/var/lib/post-radar';
const ACCOUNTS_DB=path.join(STATE_DIR,'accounts.sqlite');
const D1_DIR=path.join(STATE_DIR,'data','d1','miniflare-D1DatabaseObject');
const GSC_KEY_PATH=process.env.GSC_SERVICE_ACCOUNT_PATH||'/etc/post-radar/gsc-service-account.json';
const GSC_SITE_URL=process.env.GSC_SITE_URL||'https://offlist.work/';
const ADMIN_EMAIL=(process.env.ADMIN_ALERT_EMAIL||'').trim();
const RESEND_KEY=(process.env.RESEND_API_KEY||'').trim();
const RESEND_FROM=(process.env.RESEND_FROM||'').trim();

function esc(v){
 return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function findD1Sqlite(){
 if(!existsSync(D1_DIR))return null;
 const files=readdirSync(D1_DIR).filter(f=>f.endsWith('.sqlite')&&f!=='metadata.sqlite');
 return files.length?path.join(D1_DIR,files[0]):null;
}

function grantPriceUsd(plan,mode,source){
 const isHr=mode==='hr';
 if(plan==='month')return isHr?49.90:24.90;
 const base=isHr?19.90:9.90;
 return source==='paypal_order_promo30'?Math.round(base*70)/100:base;
}

function b64url(input){
 const buf=typeof input==='string'?Buffer.from(input):input;
 return buf.toString('base64').replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}

async function getGscToken(sa){
 const now=Math.floor(Date.now()/1000);
 const header=b64url(JSON.stringify({alg:'RS256',typ:'JWT'}));
 const claim=b64url(JSON.stringify({
  iss:sa.client_email,
  scope:'https://www.googleapis.com/auth/webmasters.readonly',
  aud:'https://oauth2.googleapis.com/token',
  exp:now+3600,
  iat:now,
 }));
 const unsigned=`${header}.${claim}`;
 const signer=createSign('RSA-SHA256');
 signer.update(unsigned);
 const sig=b64url(signer.sign(sa.private_key));
 const res=await fetch('https://oauth2.googleapis.com/token',{
  method:'POST',
  headers:{'Content-Type':'application/x-www-form-urlencoded'},
  body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:`${unsigned}.${sig}`}),
  signal:AbortSignal.timeout(15000),
 });
 if(!res.ok)throw new Error(`Google OAuth HTTP ${res.status}: ${await res.text()}`);
 const data=await res.json();
 return data.access_token;
}

function isoDateDaysAgo(days){
 const d=new Date(Date.now()-days*86400000);
 return d.toISOString().slice(0,10);
}

const COUNTRY_NAMES={
 fra:'Франция',can:'Канада',deu:'Германия',bra:'Бразилия',usa:'США',gbr:'Великобритания',
 che:'Швейцария',bel:'Бельгия',aut:'Австрия',nld:'Нидерланды',esp:'Испания',ita:'Италия',
 prt:'Португалия',ind:'Индия',pol:'Польша',rus:'Россия',ukr:'Украина',mar:'Марокко',
 tun:'Тунис',dza:'Алжир',mex:'Мексика',arg:'Аргентина',col:'Колумбия',aus:'Австралия',
};
function countryName(code){
 const k=String(code||'').toLowerCase();
 return COUNTRY_NAMES[k]||k.toUpperCase();
}

async function fetchGscStats(){
 if(!existsSync(GSC_KEY_PATH))return {configured:false};
 try{
  const sa=JSON.parse(readFileSync(GSC_KEY_PATH,'utf8'));
  const token=await getGscToken(sa);
  const encodedSite=encodeURIComponent(GSC_SITE_URL);
  const startDate=isoDateDaysAgo(28);
  const endDate=isoDateDaysAgo(1);
  const headers={Authorization:`Bearer ${token}`,'Content-Type':'application/json'};

  const [daysRes,queriesRes,pagesRes,countriesRes,sitemapRes]=await Promise.all([
   fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,{
    method:'POST',headers,
    body:JSON.stringify({startDate,endDate,dimensions:['date'],rowLimit:31}),
    signal:AbortSignal.timeout(15000),
   }),
   fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,{
    method:'POST',headers,
    body:JSON.stringify({startDate:isoDateDaysAgo(7),endDate,dimensions:['query'],rowLimit:5}),
    signal:AbortSignal.timeout(15000),
   }),
   fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,{
    method:'POST',headers,
    body:JSON.stringify({startDate:isoDateDaysAgo(7),endDate,dimensions:['page'],rowLimit:5}),
    signal:AbortSignal.timeout(15000),
   }),
   fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,{
    method:'POST',headers,
    body:JSON.stringify({startDate:isoDateDaysAgo(7),endDate,dimensions:['country'],rowLimit:7}),
    signal:AbortSignal.timeout(15000),
   }),
   fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/sitemaps`,{
    headers:{Authorization:`Bearer ${token}`},
    signal:AbortSignal.timeout(15000),
   }),
  ]);

  if(!daysRes.ok)throw new Error(`GSC query HTTP ${daysRes.status}: ${await daysRes.text()}`);
  const daysData=await daysRes.json();
  const queriesData=queriesRes.ok?await queriesRes.json():{rows:[]};
  const pagesData=pagesRes.ok?await pagesRes.json():{rows:[]};
  const countriesData=countriesRes.ok?await countriesRes.json():{rows:[]};
  const sitemapData=sitemapRes.ok?await sitemapRes.json():{sitemap:[]};

  const rows=(daysData.rows||[]).sort((a,b)=>a.keys[0].localeCompare(b.keys[0]));
  const latestDay=rows.length?rows[rows.length-1]:null;
  const last7=rows.slice(-7);
  const sum=(arr,k)=>arr.reduce((acc,r)=>acc+(r[k]||0),0);
  const avgPos=arr=>arr.length?arr.reduce((a,r)=>a+(r.position||0),0)/arr.length:0;

  let submitted=0,indexed=0;
  for(const sm of (sitemapData.sitemap||[])){
   for(const c of (sm.contents||[])){
    submitted+=Number(c.submitted||0);
    indexed+=Number(c.indexed||0);
   }
  }

  return {
   configured:true,
   latestDate:latestDay?.keys?.[0]||'—',
   latestClicks:latestDay?.clicks||0,
   latestImpressions:latestDay?.impressions||0,
   latestPosition:latestDay?.position||0,
   clicks7d:sum(last7,'clicks'),
   impressions7d:sum(last7,'impressions'),
   pos7d:avgPos(last7),
   clicks28d:sum(rows,'clicks'),
   impressions28d:sum(rows,'impressions'),
   topQueries:(queriesData.rows||[]).map(r=>({q:r.keys[0],clicks:r.clicks,impressions:r.impressions,pos:r.position})),
   topPages:(pagesData.rows||[]).map(r=>({url:r.keys[0].replace('https://offlist.work',''),clicks:r.clicks,impressions:r.impressions,pos:r.position})),
   topCountries:(countriesData.rows||[]).map(r=>({country:countryName(r.keys[0]),clicks:r.clicks,impressions:r.impressions,pos:r.position})),
   sitemapSubmitted:submitted,
   sitemapIndexed:indexed,
  };
 }catch(e){
  return {configured:true,error:e instanceof Error?e.message:String(e)};
 }
}

function collectProductStats(){
 const since=Date.now()-86400000;
 const emailByUser=new Map();
 let newUsers=[],totalUsers=0;

 if(existsSync(ACCOUNTS_DB)){
  const acc=new DatabaseSync(ACCOUNTS_DB,{open:true,readOnly:true});
  try{
   totalUsers=acc.prepare('SELECT COUNT(*) AS c FROM email_accounts').get().c;
   newUsers=acc.prepare('SELECT id,email,created_at FROM email_accounts WHERE created_at>=? ORDER BY created_at DESC').all(since);
   for(const row of acc.prepare('SELECT id,email FROM email_accounts').all()){
    emailByUser.set(row.id,row.email);
   }
  }finally{acc.close();}
 }

 let newPayments=[],totalPayments=0,totalRevenue=0,newRevenue=0,newPromoCount=0;
 let newSearches=0,totalSearches=0,topRoles=[];
 const d1Path=findD1Sqlite();
 if(d1Path){
  const d1=new DatabaseSync(d1Path,{open:true,readOnly:true});
  try{
   const allGrants=d1.prepare("SELECT id,user_id,plan,mode,source,role_scope,started_at,created_at FROM access_grants WHERE status='active' ORDER BY started_at DESC").all();
   totalPayments=allGrants.length;
   for(const g of allGrants){
    const usd=grantPriceUsd(g.plan,g.mode,g.source);
    totalRevenue+=usd;
    const ts=g.started_at||g.created_at||0;
    if(ts>=since){
     newRevenue+=usd;
     const isPromo=g.source==='paypal_order_promo30';
     if(isPromo)newPromoCount++;
     let roles=[];try{roles=JSON.parse(g.role_scope||'[]');}catch{}
     newPayments.push({
      email:emailByUser.get(g.user_id)||g.user_id,
      plan:g.plan,
      mode:g.mode||'jobs',
      usd,
      promo:isPromo?'OFFLIST30':'',
      roles:roles.join(', '),
     });
    }
   }
   totalSearches=d1.prepare('SELECT COUNT(*) AS c FROM searches').get().c;
   newSearches=d1.prepare('SELECT COUNT(*) AS c FROM searches WHERE created_at>=?').get(since).c;
   topRoles=d1.prepare('SELECT role,COUNT(*) AS c FROM searches WHERE created_at>=? GROUP BY role ORDER BY c DESC LIMIT 5').all(since);
  }finally{d1.close();}
 }

 return {
  totalUsers,newUsers,
  totalPayments,newPayments,totalRevenue,newRevenue,newPromoCount,
  totalSearches,newSearches,topRoles,
 };
}

function buildHtml(prod,seo,dateStr){
 const fmtUsd=n=>'$'+Number(n||0).toFixed(2);
 const fmtPos=n=>n?Number(n).toFixed(1):'—';

 const usersList=prod.newUsers.length
  ?`<ul style="margin:8px 0 0;padding-left:18px;font-size:13px;color:#334155">${prod.newUsers.slice(0,15).map(u=>`<li>${esc(u.email)}</li>`).join('')}</ul>`
  :`<p style="margin:6px 0 0;font-size:13px;color:#64748b">За последние 24ч новых регистраций не было.</p>`;

 const paymentsList=prod.newPayments.length
  ?`<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:12.5px">
     ${prod.newPayments.map(p=>`<tr><td style="padding:6px 0;border-bottom:1px solid #e4e8ef"><strong>${esc(p.email)}</strong> · ${esc(p.plan)} (${esc(p.mode)}) ${p.promo?`<span style="background:#eff6ff;color:#1d4ed8;padding:1px 5px;font-weight:bold">${esc(p.promo)}</span>`:''}</td><td style="padding:6px 0;border-bottom:1px solid #e4e8ef;text-align:right;font-weight:bold;color:#047857">${fmtUsd(p.usd)}</td></tr>`).join('')}
    </table>`
  :`<p style="margin:6px 0 0;font-size:13px;color:#64748b">За последние 24ч новых оплат не было.</p>`;

 const rolesList=prod.topRoles.length
  ?`<p style="margin:6px 0 0;font-size:12.5px;color:#475569">Топ поисков за 24ч: ${prod.topRoles.map(r=>`<strong>${esc(r.role)}</strong> (${r.c})`).join(', ')}</p>`
  :'';

 let seoBlock='';
 if(!seo.configured){
  seoBlock=`<div style="padding:14px 16px;background:#f8fafc;border:1px solid #d0d5dd;font-size:13px;color:#475569">
   <strong>Google Search Console API пока не подключён.</strong><br>
   Чтобы цифры SEO подтягивались сюда автоматически 24/7, добавьте JSON-ключ сервисного аккаунта в <code>${esc(GSC_KEY_PATH)}</code> и дайте ему доступ <em>Читатель</em> в GSC для <code>offlist.work</code>.
  </div>`;
 }else if(seo.error){
  seoBlock=`<div style="padding:14px 16px;background:#fef2f2;border:1px solid #fecaca;font-size:13px;color:#991b1b">
   <strong>Ошибка GSC API:</strong> ${esc(seo.error)}
  </div>`;
 }else{
  const topQ=seo.topQueries.length
   ?seo.topQueries.map(r=>`<tr><td style="padding:5px 0;border-bottom:1px solid #e4e8ef">${esc(r.q)}</td><td style="padding:5px 6px;border-bottom:1px solid #e4e8ef;text-align:right">${r.clicks}</td><td style="padding:5px 6px;border-bottom:1px solid #e4e8ef;text-align:right">${r.impressions}</td><td style="padding:5px 0;border-bottom:1px solid #e4e8ef;text-align:right">${fmtPos(r.pos)}</td></tr>`).join('')
   :'<tr><td colspan="4" style="padding:6px 0;color:#64748b">Нет данных</td></tr>';
  const topP=seo.topPages.length
   ?seo.topPages.map(r=>`<tr><td style="padding:5px 0;border-bottom:1px solid #e4e8ef;font-family:monospace;font-size:11.5px">${esc(r.url||'/')}</td><td style="padding:5px 6px;border-bottom:1px solid #e4e8ef;text-align:right">${r.clicks}</td><td style="padding:5px 6px;border-bottom:1px solid #e4e8ef;text-align:right">${r.impressions}</td><td style="padding:5px 0;border-bottom:1px solid #e4e8ef;text-align:right">${fmtPos(r.pos)}</td></tr>`).join('')
   :'<tr><td colspan="4" style="padding:6px 0;color:#64748b">Нет данных</td></tr>';
  const topC=(seo.topCountries||[]).length
   ?seo.topCountries.map(r=>`<tr><td style="padding:5px 0;border-bottom:1px solid #e4e8ef">${esc(r.country)}</td><td style="padding:5px 6px;border-bottom:1px solid #e4e8ef;text-align:right">${r.clicks}</td><td style="padding:5px 6px;border-bottom:1px solid #e4e8ef;text-align:right">${r.impressions}</td><td style="padding:5px 0;border-bottom:1px solid #e4e8ef;text-align:right">${fmtPos(r.pos)}</td></tr>`).join('')
   :'<tr><td colspan="4" style="padding:6px 0;color:#64748b">Нет данных</td></tr>';

  seoBlock=`
   <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:13px">
    <tr>
     <td style="padding:10px;background:#f8fafc;border:1px solid #e2e8f0;width:33%"><div style="font-size:11px;color:#64748b;text-transform:uppercase">Последний день (${esc(seo.latestDate)})</div><div style="font-size:18px;font-weight:bold;color:#111315;margin-top:4px">${seo.latestClicks} кл. / ${seo.latestImpressions} пок.</div><div style="font-size:11.5px;color:#475569">Позиция: ${fmtPos(seo.latestPosition)}</div></td>
     <td style="padding:10px;background:#f8fafc;border:1px solid #e2e8f0;width:33%"><div style="font-size:11px;color:#64748b;text-transform:uppercase">За 7 дней</div><div style="font-size:18px;font-weight:bold;color:#111315;margin-top:4px">${seo.clicks7d} кл. / ${seo.impressions7d} пок.</div><div style="font-size:11.5px;color:#475569">Ср. позиция: ${fmtPos(seo.pos7d)}</div></td>
     <td style="padding:10px;background:#f8fafc;border:1px solid #e2e8f0;width:33%"><div style="font-size:11px;color:#64748b;text-transform:uppercase">Sitemap / 28 дней</div><div style="font-size:18px;font-weight:bold;color:#111315;margin-top:4px">${seo.clicks28d} кл. / ${seo.impressions28d} пок.</div><div style="font-size:11.5px;color:#475569">Sitemap: ${seo.sitemapSubmitted} URL</div></td>
    </tr>
   </table>
   <h4 style="margin:12px 0 6px;font-size:13px;color:#111315">🌍 Топ-7 стран (7 дней)</h4>
   <table style="width:100%;border-collapse:collapse;font-size:12.5px">
    <tr style="color:#64748b;font-size:11px"><th align="left">Страна</th><th align="right">Клики</th><th align="right">Показы</th><th align="right">Поз.</th></tr>
    ${topC}
   </table>
   <h4 style="margin:14px 0 6px;font-size:13px;color:#111315">Топ-5 запросов (7 дней)</h4>
   <table style="width:100%;border-collapse:collapse;font-size:12.5px">
    <tr style="color:#64748b;font-size:11px"><th align="left">Запрос</th><th align="right">Клики</th><th align="right">Показы</th><th align="right">Поз.</th></tr>
    ${topQ}
   </table>
   <h4 style="margin:14px 0 6px;font-size:13px;color:#111315">Топ-5 страниц (7 дней)</h4>
   <table style="width:100%;border-collapse:collapse;font-size:12.5px">
    <tr style="color:#64748b;font-size:11px"><th align="left">URL</th><th align="right">Клики</th><th align="right">Показы</th><th align="right">Поз.</th></tr>
    ${topP}
   </table>`;
 }

 return `<div style="background:#eef1f5;padding:24px;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:640px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff">
   <div style="border-bottom:1px solid #c6ccd6;padding:18px 24px">
    <strong style="font-size:22px;color:#111315">off<span style="color:#475569;font-weight:normal">list</span></strong>
    <span style="float:right;font-size:12px;color:#64748b;margin-top:6px">Утренний отчёт · ${esc(dateStr)}</span>
   </div>
   <div style="padding:24px">
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
     <tr>
      <td style="padding:12px;background:#eff6ff;border:1px solid #bfdbfe;width:33%">
       <div style="font-size:11px;color:#1d4ed8;text-transform:uppercase;font-weight:bold">Новые юзеры (24ч)</div>
       <div style="font-size:24px;font-weight:bold;color:#111315;margin-top:4px">+${prod.newUsers.length}</div>
       <div style="font-size:11.5px;color:#475569">Всего: ${prod.totalUsers}</div>
      </td>
      <td style="padding:12px;background:#ecfdf5;border:1px solid #a7f3d0;width:33%">
       <div style="font-size:11px;color:#047857;text-transform:uppercase;font-weight:bold">Оплаты (24ч)</div>
       <div style="font-size:24px;font-weight:bold;color:#111315;margin-top:4px">+${prod.newPayments.length} <span style="font-size:15px;color:#047857">(${fmtUsd(prod.newRevenue)})</span></div>
       <div style="font-size:11.5px;color:#475569">Всего: ${prod.totalPayments} (${fmtUsd(prod.totalRevenue)})${prod.newPromoCount?` · OFFLIST30: ${prod.newPromoCount}`:''}</div>
      </td>
      <td style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;width:33%">
       <div style="font-size:11px;color:#475569;text-transform:uppercase;font-weight:bold">Поиски (24ч)</div>
       <div style="font-size:24px;font-weight:bold;color:#111315;margin-top:4px">+${prod.newSearches}</div>
       <div style="font-size:11.5px;color:#475569">Всего: ${prod.totalSearches}</div>
      </td>
     </tr>
    </table>

    <h3 style="margin:0 0 6px;font-size:15px;color:#111315">👤 Регистрации за 24ч</h3>
    ${usersList}

    <h3 style="margin:18px 0 6px;font-size:15px;color:#111315">💰 Оплаты за 24ч</h3>
    ${paymentsList}
    ${rolesList}

    <h3 style="margin:22px 0 10px;font-size:15px;color:#111315">📈 SEO — Google Search Console</h3>
    ${seoBlock}
   </div>
   <div style="border-top:1px solid #e4e8ef;padding:12px 24px;background:#f8fafc;font-size:11px;color:#64748b">
    Автономный отчёт Offlist VPS · <a href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fofflist.work%2F" style="color:#1d4ed8">Открыть GSC</a> · <a href="https://clarity.microsoft.com/" style="color:#1d4ed8">Открыть Clarity</a>
   </div>
  </div>
 </div>`;
}

async function main(){
 if(!ADMIN_EMAIL||!RESEND_KEY||!RESEND_FROM){
  console.error('Missing ADMIN_ALERT_EMAIL, RESEND_API_KEY, or RESEND_FROM');
  process.exit(1);
 }
 const prod=collectProductStats();
 const seo=await fetchGscStats();
 const dateStr=new Date().toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',year:'numeric'});
 const seoPart=seo.configured&&!seo.error?` · SEO: ${seo.latestClicks} кл / ${seo.latestImpressions} пок`:'';
 const subject=`Offlist Daily (${dateStr}): +${prod.newUsers.length} юз · +${prod.newPayments.length} опл ($${prod.newRevenue.toFixed(2)})${seoPart}`;
 const html=buildHtml(prod,seo,dateStr);

 const res=await fetch('https://api.resend.com/emails',{
  method:'POST',
  headers:{Authorization:'Bearer '+RESEND_KEY,'Content-Type':'application/json'},
  body:JSON.stringify({from:RESEND_FROM,to:[ADMIN_EMAIL],subject,html}),
  signal:AbortSignal.timeout(15000),
 });
 if(!res.ok){
  console.error('Resend failed:',res.status,await res.text());
  process.exit(1);
 }
 console.log('Daily report sent:',subject);
}

await main();
