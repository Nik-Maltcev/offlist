import {createRequire} from 'node:module';
import {readFile,readdir,mkdir,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=path.resolve(process.env.POST_RADAR_RELEASE??path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'));
const runtimeRequire=createRequire(import.meta.url);
// The fallback lets the same runner be checked in the existing development checkout.
let modulePath;try{modulePath=runtimeRequire.resolve('miniflare');}catch{modulePath=createRequire(await realpath(path.join(root,'node_modules/wrangler/package.json'))).resolve('miniflare');}
const {Miniflare}=await import(pathToFileURL(modulePath).href);
const server=path.join(root,'dist/server'),client=path.join(root,'dist/client');
const modules=[];
async function collect(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await collect(file);else if(/\.m?js$/.test(entry.name))modules.push({type:'ESModule',path:file});}}
await collect(server);
const index=modules.findIndex(m=>m.path===path.join(server,'index.js'));if(index<0)throw new Error('Missing built worker entrypoint');
modules.unshift(...modules.splice(index,1));
const state=path.resolve(process.env.POST_RADAR_STATE??path.join(root,'.sites-runtime/vps-data'));
await mkdir(state,{recursive:true});
const keys=['APIFY_TOKEN','DEEPSEEK_API_KEY','FULLENRICH_API_KEY','REDDIT_CLIENT_ID','REDDIT_CLIENT_SECRET','PAYPAL_CLIENT_ID','PAYPAL_CLIENT_SECRET','PAYPAL_ENV','PAYPAL_PAYMENTS_ENABLED','PAYPAL_MONTH_PLAN_ID','PAYPAL_MONTH_PLAN_ID_HR','RESEND_API_KEY','RESEND_FROM','DIGEST_SECRET','ADMIN_ALERT_EMAIL','GA_MEASUREMENT_ID','CLARITY_PROJECT_ID','TAWK_TO_SRC','TAWK_TO_SRC_DE','TAWK_TO_SRC_FR','TAWK_TO_SRC_PTBR'];
const bindings=Object.fromEntries(keys.filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
const mf=new Miniflare({host:'127.0.0.1',port:Number(process.env.PORT??8787),inspectorPort:undefined,logRequests:false,modules,modulesRoot:server,
 compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],bindings,
 assets:{directory:client,binding:'ASSETS',routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:true}},
 d1Databases:{DB:'post-radar'},d1Persist:path.join(state,'d1')});
await mf.ready;
const db=await mf.getD1Database('DB');
await db.prepare('CREATE TABLE IF NOT EXISTS _vps_migrations(name TEXT PRIMARY KEY,applied_at INTEGER NOT NULL)').run();
const migrations=path.join(root,'drizzle');
for(const name of (await readdir(migrations)).filter(n=>n.endsWith('.sql')).sort()){
 if(await db.prepare('SELECT name FROM _vps_migrations WHERE name=?').bind(name).first())continue;
 const sql=await readFile(path.join(migrations,name),'utf8');
 for(const statement of sql.split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(statement).run();
 await db.prepare('INSERT INTO _vps_migrations(name,applied_at) VALUES(?,?)').bind(name,Date.now()).run();
}
console.log('Post Radar runtime ready on loopback port '+(process.env.PORT??8787));
let stopping=false;async function stop(){if(stopping)return;stopping=true;await mf.dispose();process.exit(0);}
process.on('SIGTERM',stop);process.on('SIGINT',stop);
