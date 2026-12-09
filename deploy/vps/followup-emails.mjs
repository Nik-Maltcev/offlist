import {DatabaseSync} from 'node:sqlite';
import {existsSync,readdirSync} from 'node:fs';
import path from 'node:path';

const STATE_DIR=process.env.POST_RADAR_STATE||'/var/lib/post-radar';
const ACCOUNTS_DB=path.join(STATE_DIR,'accounts.sqlite');
const D1_DIR=path.join(STATE_DIR,'data','d1','miniflare-D1DatabaseObject');
const RESEND_KEY=(process.env.RESEND_API_KEY||'').trim();
const RESEND_FROM=(process.env.RESEND_FROM||'').trim();
const ADMIN_EMAIL=(process.env.ADMIN_ALERT_EMAIL||'').trim().toLowerCase();
const ORIGIN='https://offlist.work';
const PROMO='OFFLIST30';

function esc(v){
 return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function findD1Sqlite(){
 if(!existsSync(D1_DIR))return null;
 const files=readdirSync(D1_DIR).filter(f=>f.endsWith('.sqlite')&&f!=='metadata.sqlite');
 return files.length?path.join(D1_DIR,files[0]):null;
}

const copyByLocale={
 'en-ca':{
  subject:(role)=>role?`30% off to unlock 1,000+ ${role} posts on Offlist`:'Your 30% Offlist discount (OFFLIST30)',
  heading:(role)=>role?`Still looking for ${role} opportunities?`:'Ready to see the full hidden market?',
  body:(role)=>role
   ?`Yesterday you searched for <strong>${esc(role)}</strong> on Offlist. Free searches show the first 10 matches, while a full pass scans all 6 title synonyms for <strong>1,000+ more results</strong>, unlocks your personal board, and includes AI first-message replies.`
   :`Thanks for trying Offlist. Free searches show the first 10 matches, while a full pass scans all 6 title synonyms for <strong>1,000+ more results</strong>, unlocks your personal board, and includes AI first-message replies.`,
  offer:'Use code <strong>OFFLIST30</strong> for <strong>30% off</strong> your first 3-search pack — <strong>$6.93</strong> instead of $9.90.',
  cta:'Unlock 1,000+ results (-30%)',
  footer:'One-time reminder from Offlist (offlist.work). Questions? Reply to contact@offlist.work.',
 },
 de:{
  subject:(role)=>role?`30 % Rabatt für 1.000+ ${role}-Beiträge auf Offlist`:'Ihr 30 %-Rabattcode für Offlist (OFFLIST30)',
  heading:(role)=>role?`Noch auf der Suche nach ${role}-Chancen?`:'Bereit für den vollständigen verdeckten Stellenmarkt?',
  body:(role)=>role
   ?`Gestern haben Sie auf Offlist nach <strong>${esc(role)}</strong> gesucht. Kostenlose Suchen zeigen die ersten 10 Treffer — ein volles Paket prüft alle 6 Synonyme für <strong>1.000+ weitere Ergebnisse</strong> inklusive persönlicher Pinnwand und KI-Antworten.`
   :`Danke, dass Sie Offlist getestet haben. Ein volles Paket prüft alle 6 Synonyme für <strong>1.000+ weitere Ergebnisse</strong> inklusive persönlicher Pinnwand und KI-Antworten.`,
  offer:'Mit dem Code <strong>OFFLIST30</strong> erhalten Sie <strong>30 % Rabatt</strong> auf Ihr erstes 3-Suchen-Paket — <strong>6,93 $</strong> statt 9,90 $.',
  cta:'1.000+ Ergebnisse freischalten (-30 %)',
  footer:'Einmalige Erinnerung von Offlist (offlist.work). Fragen? contact@offlist.work.',
 },
 fr:{
  subject:(role)=>role?`-30 % pour débloquer 1 000+ posts ${role} sur Offlist`:'Votre code -30 % Offlist (OFFLIST30)',
  heading:(role)=>role?`Toujours en recherche sur ${role} ?`:'Prêt à voir tout le marché caché ?',
  body:(role)=>role
   ?`Hier, vous avez cherché <strong>${esc(role)}</strong> sur Offlist. Les recherches gratuites affichent les 10 premiers résultats, alors qu’un pack complet couvre les 6 synonymes pour <strong>1 000+ résultats supplémentaires</strong>, votre tableau personnel et les réponses IA.`
   :`Merci d’avoir testé Offlist. Un pack complet couvre les 6 synonymes pour <strong>1 000+ résultats supplémentaires</strong>, votre tableau personnel et les réponses IA.`,
  offer:'Utilisez le code <strong>OFFLIST30</strong> pour obtenir <strong>-30 %</strong> sur votre premier pack de 3 recherches — <strong>6,93 $</strong> au lieu de 9,90 $.',
  cta:'Débloquer 1 000+ résultats (-30 %)',
  footer:'Rappel unique envoyé par Offlist (offlist.work). Une question ? contact@offlist.work.',
 },
 'pt-br':{
  subject:(role)=>role?`30% OFF para liberar 1.000+ posts de ${role} no Offlist`:'Seu cupom de 30% OFF no Offlist (OFFLIST30)',
  heading:(role)=>role?`Ainda buscando oportunidades de ${role}?`:'Pronto para ver todo o mercado oculto?',
  body:(role)=>role
   ?`Ontem você buscou <strong>${esc(role)}</strong> no Offlist. As buscas grátis mostram os 10 primeiros resultados, enquanto um pacote completo cobre todos os 6 sinônimos com <strong>1.000+ resultados extras</strong>, quadro pessoal e respostas com IA.`
   :`Obrigado por testar o Offlist. Um pacote completo cobre todos os 6 sinônimos com <strong>1.000+ resultados extras</strong>, quadro pessoal e respostas com IA.`,
  offer:'Use o cupom <strong>OFFLIST30</strong> para ganhar <strong>30% OFF</strong> no seu primeiro pacote de 3 buscas — <strong>US$ 6,93</strong> em vez de US$ 9,90.',
  cta:'Desbloquear 1.000+ resultados (-30%)',
  footer:'Lembrete único do Offlist (offlist.work). Dúvidas? contact@offlist.work.',
 },
};

async function main(){
 if(!RESEND_KEY||!RESEND_FROM){
  console.log('Follow-up skipped: Resend not configured');
  return;
 }
 if(!existsSync(ACCOUNTS_DB)){
  console.log('Follow-up skipped: accounts.sqlite missing');
  return;
 }

 const now=Date.now();
 const minAge=24*3600000;
 const maxAge=7*86400000;

 const acc=new DatabaseSync(ACCOUNTS_DB);
 acc.exec('CREATE TABLE IF NOT EXISTS followup_sent(user_id TEXT PRIMARY KEY, sent_at INTEGER NOT NULL);');
 const candidates=acc.prepare(`
  SELECT a.id, a.email, a.created_at
  FROM email_accounts a
  LEFT JOIN followup_sent f ON f.user_id = a.id
  WHERE f.user_id IS NULL
    AND a.created_at <= ?
    AND a.created_at >= ?
  ORDER BY a.created_at ASC
  LIMIT 25
 `).all(now-minAge, now-maxAge);

 if(!candidates.length){
  acc.close();
  console.log('Follow-up: 0 eligible users');
  return;
 }

 const d1Path=findD1Sqlite();
 const paidUsers=new Set();
 const lastSearchByUser=new Map();
 if(d1Path){
  const d1=new DatabaseSync(d1Path,{open:true,readOnly:true});
  try{
   for(const r of d1.prepare("SELECT DISTINCT user_id FROM access_grants WHERE status!='pending'").all()){
    paidUsers.add(r.user_id);
   }
   for(const r of d1.prepare('SELECT user_id, role, input_json FROM searches ORDER BY created_at DESC').all()){
    if(!lastSearchByUser.has(r.user_id)){
     let locale='en-ca',mode='jobs';
     try{const inp=JSON.parse(r.input_json||'{}');locale=inp.locale||'en-ca';mode=inp.mode||'jobs';}catch{}
     lastSearchByUser.set(r.user_id,{role:r.role||'',locale,mode});
    }
   }
  }finally{d1.close();}
 }

 let sent=0,skipped=0;
 for(const u of candidates){
  const email=String(u.email||'').trim().toLowerCase();
  if(!email||email===ADMIN_EMAIL||paidUsers.has(u.id)){
   acc.prepare('INSERT OR IGNORE INTO followup_sent(user_id,sent_at) VALUES(?,?)').run(u.id,now);
   skipped++;
   continue;
  }
  const info=lastSearchByUser.get(u.id)||{role:'',locale:'en-ca',mode:'jobs'};
  const loc=copyByLocale[info.locale]?info.locale:'en-ca';
  const c=copyByLocale[loc];
  const seg=info.mode==='hr'?'/for-hr':info.mode==='freelance'?'/freelance':'';
  const ctaUrl=`${ORIGIN}/${loc}${seg}?promo=${PROMO}${info.role?'&role='+encodeURIComponent(info.role):''}`;

  const html=`<div style="background:#eef1f5;padding:24px;font-family:Arial,Helvetica,sans-serif">
   <div style="max-width:580px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff">
    <div style="border-bottom:1px solid #c6ccd6;padding:18px 24px">
     <strong style="font-size:22px;color:#111315">off<span style="color:#475569;font-weight:normal">list</span></strong>
    </div>
    <div style="padding:24px;font-size:14px;line-height:1.65;color:#1e293b">
     <h2 style="margin:0 0 12px;font-size:19px;color:#111315">${esc(c.heading(info.role))}</h2>
     <p style="margin:0 0 14px">${c.body(info.role)}</p>
     <div style="padding:14px 16px;background:#eff6ff;border-left:3px solid #1d4ed8;margin:16px 0">${c.offer}</div>
     <p style="margin:22px 0 8px"><a href="${esc(ctaUrl)}" style="display:inline-block;background:#ff4d00;color:#ffffff;padding:12px 22px;border-radius:2px;text-decoration:none;font-weight:bold;font-size:14px">${esc(c.cta)}</a></p>
    </div>
    <div style="border-top:1px solid #e4e8ef;padding:13px 24px;background:#f8fafc;font-size:11.5px;color:#64748b">${esc(c.footer)}</div>
   </div>
  </div>`;

  try{
   const res=await fetch('https://api.resend.com/emails',{
    method:'POST',
    headers:{Authorization:'Bearer '+RESEND_KEY,'Content-Type':'application/json','Idempotency-Key':'offlist-followup-'+u.id},
    body:JSON.stringify({from:RESEND_FROM,to:[email],reply_to:'contact@offlist.work',subject:c.subject(info.role),html}),
    signal:AbortSignal.timeout(15000),
   });
   if(res.ok){
    acc.prepare('INSERT OR IGNORE INTO followup_sent(user_id,sent_at) VALUES(?,?)').run(u.id,now);
    sent++;
    console.log('Follow-up sent:',email,loc,info.role);
   }else{
    console.error('Follow-up failed:',email,res.status);
   }
  }catch(e){
   console.error('Follow-up error:',email,e instanceof Error?e.message:String(e));
  }
 }
 acc.close();
 console.log(`Follow-up done: sent=${sent}, skipped=${skipped}`);
}

await main();
