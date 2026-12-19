import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {accountPage} from './account-page.mjs';

const cookieName='__Host-offlist_session',oauthCookieName='__Host-offlist_oauth',digest=value=>createHash('sha256').update(value).digest('hex');
const TRUSTED_DOMAINS=new Set(['gmail.com','googlemail.com','outlook.com','hotmail.com','live.com','msn.com','icloud.com','me.com','mac.com','yahoo.com','yahoo.co.uk','yahoo.ca','yahoo.fr','yahoo.de','yahoo.com.br','proton.me','protonmail.com','pm.me','fastmail.com','hey.com','aol.com','zoho.com','yandex.ru','yandex.com','mail.ru','bk.ru','list.ru','inbox.ru','gmx.de','gmx.net','web.de','t-online.de','orange.fr','free.fr','sfr.fr','laposte.net','uol.com.br','bol.com.br','terra.com.br','globo.com','example.com']);
const DISPOSABLE_DOMAINS=new Set(['euploading.com','mailinator.com','guerrillamail.com','guerrillamail.net','guerrillamail.org','guerrillamailblock.com','sharklasers.com','grr.la','pokemail.net','spam4.me','yopmail.com','yopmail.fr','yopmail.net','10minutemail.com','10minutemail.net','temp-mail.org','temp-mail.io','tempmail.com','tempmail.net','tempmailo.com','1secmail.com','1secmail.org','1secmail.net','trashmail.com','trashmail.net','throwawaymail.com','getnada.com','nada.email','maildrop.cc','mohmal.com','dispostable.com','dropmail.me','tmpmail.org','tmpmail.net','tmailor.com','mailnesia.com','burnermail.io','inboxes.com','emailondeck.com','fakemail.net','mytemp.email','mailpoof.com','mintemail.com','tempinbox.com','fakeinbox.com','wegwerfmail.de','jetable.org','anonbox.net','disposablemail.com','mail7.io','mailcatch.com','harakirimail.com','crazymailing.com','byom.de','inboxbear.com','moakt.com','moakt.ws','tempr.email','internxt.com']);
const DISPOSABLE_RE=/(^|\.)(temp-?mail|10min(ute)?mail|throwaway|trash-?mail|guerrillamail|mailinator|yopmail|1secmail|fake-?mail|burner-?mail|disposable|dropmail|tmpmail|tmailor|euploading)\./i;
const disposableCache=new Map();
export async function isDisposableEmail(email,{remote=true}={}){
 const domain=(String(email||'').split('@')[1]||'').trim().toLowerCase();
 if(!domain)return true;
 if(TRUSTED_DOMAINS.has(domain))return false;
 if(DISPOSABLE_DOMAINS.has(domain)||DISPOSABLE_RE.test(domain))return true;
 const cached=disposableCache.get(domain);
 if(cached&&cached.exp>Date.now())return cached.val;
 if(!remote)return false;
 try{
  const r=await fetch('https://disposable.debounce.io/?email='+encodeURIComponent(email),{headers:{'User-Agent':'Offlist/1.0'},signal:AbortSignal.timeout(2500)});
  if(r.ok){
   const data=await r.json();
   const val=data?.disposable==='true'||data?.disposable===true;
   if(disposableCache.size>5000)disposableCache.clear();
   disposableCache.set(domain,{val,exp:Date.now()+86400000});
   return val;
  }
 }catch{}
 return false;
}
export function safeReturn(value){try{const url=new URL(value||'/en-ca','https://offlist.work');return url.origin==='https://offlist.work'&&!url.pathname.startsWith('/auth')?url.pathname+url.search:'/en-ca';}catch{return '/en-ca';}}
export function createGateway({database,origin='https://offlist.work',upstream='http://127.0.0.1:8787',secure=true,clock=Date.now,sendMail,mailReady=Boolean(process.env.RESEND_API_KEY&&process.env.RESEND_FROM),googleClientId=process.env.GOOGLE_CLIENT_ID||'',googleClientSecret=process.env.GOOGLE_CLIENT_SECRET||'',checkDisposable=isDisposableEmail}={}){
 const googleReady=Boolean(googleClientId&&googleClientSecret);
 const db=new DatabaseSync(database);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS email_accounts(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,created_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires_at INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires_at);
 CREATE TABLE IF NOT EXISTS magic_links(hash TEXT PRIMARY KEY,email TEXT NOT NULL,return_to TEXT NOT NULL,expires_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS oauth_states(hash TEXT PRIMARY KEY,return_to TEXT NOT NULL,expires_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY,count INTEGER NOT NULL,expires_at INTEGER NOT NULL);`);
 const sessionCookie=(value,age)=>`${secure?cookieName:'offlist_session'}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;
 const oauthCookie=(value,age)=>`${secure?oauthCookieName:'offlist_oauth'}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;
 function limited(key,max,window){const now=clock();db.prepare('DELETE FROM limits WHERE expires_at<?').run(now);db.prepare('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(key,now+window);return db.prepare('SELECT count FROM limits WHERE key=?').get(key).count>max;}
 function getCookie(req,name){return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.split('=')[1];}
 function tokenCookie(req){return getCookie(req,secure?cookieName:'offlist_session');}
 function notifyNewSignup(email,returnTo,method){
  if(!process.env.ADMIN_ALERT_EMAIL||!process.env.RESEND_API_KEY||!process.env.RESEND_FROM)return;
  const safeEmail=email.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const safePath=safeReturn(returnTo).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.RESEND_FROM,to:[process.env.ADMIN_ALERT_EMAIL],subject:`👤 Новая регистрация Offlist (${method}): ${email}`,html:`<div style="background:#eef1f5;padding:20px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:520px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff;padding:20px"><h2 style="margin:0 0 10px;font-size:18px;color:#111315">Новый пользователь на Offlist</h2><p style="margin:0 0 8px;font-size:14px;color:#1e293b"><strong>Email:</strong> ${safeEmail}</p><p style="margin:0 0 8px;font-size:13px;color:#475569"><strong>Способ:</strong> ${method}</p><p style="margin:0;font-size:13px;color:#475569"><strong>Страница входа:</strong> ${safePath}</p></div></div>`}),signal:AbortSignal.timeout(10000)}).catch(()=>{});
 }
 function identity(req){const token=tokenCookie(req);if(!token||!/^[a-f0-9]{64}$/.test(token))return null;return db.prepare('SELECT a.id,a.email FROM sessions JOIN email_accounts a ON a.id=sessions.user_id WHERE sessions.hash=? AND expires_at>?').get(digest(token),clock())??null;}
 const send=sendMail||async function({email,url}){
  let mailLocale='en';try{const rt=new URL(url).searchParams.get('return_to')||'';mailLocale=rt.startsWith('/de')?'de':rt.startsWith('/fr')?'fr':rt.startsWith('/pt-br')?'pt':'en';}catch{}
  const mailStrings={en:{h2:'Sign in to Offlist',p:'Use the button below to sign in to your Offlist account.',button:'Continue to Offlist',expiry:'This link expires in 15 minutes and can be used once. If you did not request it, ignore this email.',footer:'Offlist · Opportunities start with a conversation.'},de:{h2:'Bei Offlist anmelden',p:'Nutzen Sie die Schaltfläche unten, um sich bei Ihrem Offlist-Konto anzumelden.',button:'Weiter zu Offlist',expiry:'Dieser Link läuft in 15 Minuten ab und kann einmal verwendet werden. Wenn Sie ihn nicht angefordert haben, ignorieren Sie diese E-Mail.',footer:'Offlist · Chancen beginnen mit einem Gespräch.'},fr:{h2:'Se connecter à Offlist',p:'Utilisez le bouton ci-dessous pour vous connecter à votre compte Offlist.',button:'Continuer vers Offlist',expiry:'Ce lien expire dans 15 minutes et ne peut être utilisé qu’une fois. Si vous ne l’avez pas demandé, ignorez cet e-mail.',footer:'Offlist · Les opportunités commencent par une conversation.'},pt:{h2:'Entrar no Offlist',p:'Use o botão abaixo para entrar na sua conta Offlist.',button:'Continuar para o Offlist',expiry:'Este link expira em 15 minutos e pode ser usado uma vez. Se você não o solicitou, ignore este e-mail.',footer:'Offlist · Oportunidades começam com uma conversa.'}};
  const m=mailStrings[mailLocale];
  const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'offlist-login-'+digest(url)},body:JSON.stringify({from:process.env.RESEND_FROM,to:[email],subject:'Your Offlist sign-in link',text:`Sign in to Offlist: ${url}\n\nThis link expires in 15 minutes and can be used once. If you did not request it, ignore this email.`,html:`<div style="background:#eef1f5;padding:24px;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:600px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff;"><div style="border-bottom:1px solid #c6ccd6;padding:18px 24px;"><span style="font-family:Arial,Helvetica,sans-serif;font-weight:bold;font-size:22px;letter-spacing:-0.6px;color:#111315;">off<span style="color:#475569;font-weight:normal;">list</span></span></div><div style="background:#ffffff;padding:24px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111315;"><h2 style="font-size:18px;font-weight:bold;color:#111315;margin:0 0 12px;">${m.h2}</h2><p style="margin:0 0 18px;line-height:1.6;color:#344054;">${m.p}</p><a href="${url.replace(/&/g,'&amp;')}" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:11px 20px;border-radius:2px;text-decoration:none;font-weight:bold;font-size:13px;">${m.button}</a><p style="font-size:12px;color:#5c626b;margin:18px 0 0;line-height:1.6;">${m.expiry}</p></div><div style="border-top:1px solid #e4e8ef;padding:14px 24px;font-size:11px;color:#5c626b;background:#f8fafc;">${m.footer}</div></div></div>`}),signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw new Error('Email delivery failed.');
 };
 const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,origin),user=identity(req),ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress);
  const reply=(status,body,type='application/json')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(type==='application/json'?JSON.stringify(body):body);};
  const redirect=destination=>{res.writeHead(303,{Location:destination,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end();};
  const page=(status,options={})=>{res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");res.setHeader('X-Robots-Tag','noindex, nofollow');return reply(status,accountPage({user,mailReady,googleReady,returnTo:safeReturn(url.searchParams.get('return_to')),...options}),'text/html');};
  const form=async()=>{let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>4096)throw new Error('Form too large.');}return new URLSearchParams(raw);};
  try{
   if(url.origin!==origin||!req.url.startsWith('/')||req.url.startsWith('//'))return reply(400,{error:'Invalid request URL.'});
   if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.origin!==origin)return reply(403,{error:'Request origin rejected.'});
   if(url.pathname==='/auth/me'&&req.method==='GET')return reply(200,{enabled:true,mailReady,user:user?{id:user.id,username:user.email}:null});
   if(url.pathname==='/auth'&&req.method==='GET')return page(200);
   if(url.pathname==='/auth/logout'&&req.method==='POST'){
    const token=tokenCookie(req);if(token)db.prepare('DELETE FROM sessions WHERE hash=?').run(digest(token));res.setHeader('Set-Cookie',sessionCookie('',0));return redirect('/en-ca');
   }
   if(url.pathname==='/auth/send'&&req.method==='POST'){
    if(!mailReady)return page(503,{error:'Email sign-in is being connected. Please try again later.'});
    if(limited('send:'+ip,10,15*60000))return page(429,{error:'Too many requests. Please try again in 15 minutes.'});
    const values=await form(),email=(values.get('email')||'').trim().toLowerCase(),returnTo=safeReturn(values.get('return_to'));
    if(email.length>254||!/^[^\s<>@"\\]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(email))return page(400,{returnTo,error:'Enter a valid email address.'});
    if(await checkDisposable(email))return page(400,{returnTo,error:'Temporary or disposable email addresses are not supported. Please sign in with Google or a real personal/work email.'});
    if(limited('email:'+digest(email),1,60000))return page(429,{returnTo,error:'A link was requested recently. Wait a minute before requesting another.'});
    if(limited('mail-budget',100,86400000))return page(429,{returnTo,error:'Email sign-in is temporarily unavailable. Please try again later.'});
    db.prepare('DELETE FROM magic_links WHERE expires_at<?').run(clock());
    const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO magic_links VALUES(?,?,?,?)').run(digest(token),email,returnTo,clock()+15*60000);
    try{await send({email,url:origin+'/auth/verify?token='+token+'&return_to='+encodeURIComponent(returnTo)});}catch{db.prepare('DELETE FROM magic_links WHERE hash=?').run(digest(token));return page(502,{returnTo,error:'We could not send your sign-in email. Please try again later.'});}
    return page(200,{returnTo,sent:true});
   }
   if(url.pathname==='/auth/verify'&&req.method==='GET'){
    const token=url.searchParams.get('token')||'',link=/^[a-f0-9]{64}$/.test(token)?db.prepare('SELECT return_to FROM magic_links WHERE hash=? AND expires_at>?').get(digest(token),clock()):null;
    if(!link)return page(400,{error:'This sign-in link is invalid or expired. Request a new link.'});
    return page(200,{confirmToken:token,user:null,returnTo:link.return_to});
   }
   if(url.pathname==='/auth/verify'&&req.method==='POST'){
    if(limited('verify:'+ip,30,15*60000))return page(429,{error:'Too many attempts. Please try again later.'});
    const token=(await form()).get('token')||'';if(!/^[a-f0-9]{64}$/.test(token))return page(400,{error:'This sign-in link is invalid or expired.'});
    db.exec('BEGIN IMMEDIATE');let link,sessionToken,isNewUser=false;
    try{
     link=db.prepare('DELETE FROM magic_links WHERE hash=? AND expires_at>? RETURNING email,return_to').get(digest(token),clock());
     if(!link){db.exec('ROLLBACK');return page(400,{error:'This sign-in link is invalid or expired. Request a new link.'});}
     const ins=db.prepare('INSERT INTO email_accounts VALUES(?,?,?) ON CONFLICT(email) DO NOTHING').run('offlist-'+randomUUID(),link.email,clock());
     isNewUser=ins.changes>0;
     const account=db.prepare('SELECT id FROM email_accounts WHERE email=?').get(link.email),age=30*86400;sessionToken=randomBytes(32).toString('hex');
     db.prepare('DELETE FROM sessions WHERE expires_at<?').run(clock());db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(sessionToken),account.id,clock()+age*1000);db.exec('COMMIT');
    }catch(e){db.exec('ROLLBACK');throw e;}
    if(isNewUser)notifyNewSignup(link.email,link.return_to,'Magic Link');
    res.setHeader('Set-Cookie',sessionCookie(sessionToken,30*86400));return redirect(safeReturn(link.return_to));
   }
   if(url.pathname==='/auth/google'&&req.method==='GET'){
    if(!googleReady)return page(503,{error:'Google sign-in is not configured yet.'});
    const returnTo=safeReturn(url.searchParams.get('return_to'));
    const state=randomBytes(24).toString('hex');
    db.prepare('DELETE FROM oauth_states WHERE expires_at<?').run(clock());
    db.prepare('INSERT INTO oauth_states VALUES(?,?,?)').run(digest(state),returnTo,clock()+10*60000);
    const params=new URLSearchParams({client_id:googleClientId,redirect_uri:origin+'/auth/google/callback',response_type:'code',scope:'openid email profile',state,prompt:'select_account'});
    res.setHeader('Set-Cookie',oauthCookie(state,600));
    return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+params.toString());
   }
   if(url.pathname==='/auth/google/callback'&&req.method==='GET'){
    if(!googleReady)return page(503,{error:'Google sign-in is not configured yet.'});
    const code=url.searchParams.get('code')||'',state=url.searchParams.get('state')||'',cookieState=getCookie(req,secure?oauthCookieName:'offlist_oauth')||'';
    if(!code||!/^[a-f0-9]{48}$/.test(state)||state!==cookieState)return page(400,{error:'Google sign-in session expired. Please try again.'});
    const saved=db.prepare('DELETE FROM oauth_states WHERE hash=? AND expires_at>? RETURNING return_to').get(digest(state),clock());
    if(!saved)return page(400,{error:'Google sign-in session expired. Please try again.'});
    const tokenRes=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:googleClientId,client_secret:googleClientSecret,redirect_uri:origin+'/auth/google/callback',grant_type:'authorization_code'}),signal:AbortSignal.timeout(15000)});
    if(!tokenRes.ok)return page(502,{error:'Could not complete Google sign-in. Please try again.'});
    const tokenData=await tokenRes.json();
    const infoRes=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(tokenData.id_token||''),{signal:AbortSignal.timeout(15000)});
    if(!infoRes.ok)return page(502,{error:'Could not verify Google account. Please try again.'});
    const info=await infoRes.json();
    const email=String(info.email||'').trim().toLowerCase();
    if(info.aud!==googleClientId||info.email_verified!=='true'||!email)return page(400,{error:'Google account email could not be verified.'});
    db.exec('BEGIN IMMEDIATE');let sessionToken,isNewUser=false;
    try{
     const ins=db.prepare('INSERT INTO email_accounts VALUES(?,?,?) ON CONFLICT(email) DO NOTHING').run('offlist-'+randomUUID(),email,clock());
     isNewUser=ins.changes>0;
     const account=db.prepare('SELECT id FROM email_accounts WHERE email=?').get(email),age=30*86400;sessionToken=randomBytes(32).toString('hex');
     db.prepare('DELETE FROM sessions WHERE expires_at<?').run(clock());db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(sessionToken),account.id,clock()+age*1000);db.exec('COMMIT');
    }catch(e){db.exec('ROLLBACK');throw e;}
    if(isNewUser)notifyNewSignup(email,saved.return_to,'Google OAuth');
    res.setHeader('Set-Cookie',[sessionCookie(sessionToken,30*86400),oauthCookie('',0)]);
    return redirect(safeReturn(saved.return_to));
   }
   if(url.pathname.startsWith('/auth'))return reply(404,{error:'Not found.'});
   if(url.pathname==='/signin-with-chatgpt')return redirect('/auth?return_to='+encodeURIComponent(safeReturn(url.searchParams.get('return_to'))));
   if(url.pathname==='/signout-with-chatgpt')return redirect('/auth');
   if(url.pathname.startsWith('/api/')&&url.pathname!=='/api/support'){
    if(!user&&(req.method!=='GET'||url.search))return reply(401,{error:'Sign in to your Offlist account to continue.',signInUrl:'/auth?return_to='+encodeURIComponent(safeReturn(req.headers.referer))});
    if(user&&limited('api:'+user.id,180,60000))return reply(429,{error:'Please wait a minute before retrying.'});
   }
   const forwarded={...req.headers};
   for(const name of Object.keys(forwarded))if(name.startsWith('oai-')||['authorization','cookie','connection','host','x-forwarded-host','x-forwarded-proto','forwarded'].includes(name))delete forwarded[name];
   forwarded.host=new URL(origin).host;forwarded['x-forwarded-proto']='https';
   if(user){forwarded['oai-authenticated-user-id']=user.id;forwarded['oai-authenticated-user-email']=user.email;forwarded['oai-authenticated-user-full-name']=encodeURIComponent(user.email.split('@')[0]);forwarded['oai-authenticated-user-full-name-encoding']='percent-encoded-utf-8';}
   const target=new URL(upstream);target.pathname=url.pathname;target.search=url.search;
   const proxy=http.request(target,{method:req.method,headers:forwarded},response=>{
    const headers={...response.headers};delete headers['set-cookie'];headers['cache-control']='private, no-store';res.writeHead(response.statusCode,headers);response.pipe(res);
   });proxy.on('error',()=>{if(!res.headersSent)reply(502,{error:'The application is temporarily unavailable.'});else res.destroy();});res.on('close',()=>proxy.destroy());req.pipe(proxy);
  }catch{if(!res.headersSent)reply(500,{error:'Please try again.'});else res.destroy();}
 });
 return {server,db,close:()=>new Promise(resolve=>{server.close(()=>{db.close();resolve();});server.closeAllConnections();})};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const state=process.env.POST_RADAR_STATE||'/var/lib/post-radar';mkdirSync(state,{recursive:true,mode:0o700});
 const {server}=createGateway({database:path.join(state,'accounts.sqlite')});server.listen(Number(process.env.AUTH_PORT||8788),'127.0.0.1',()=>console.log('Offlist magic-link gateway ready on loopback'));
}
