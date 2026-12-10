import {mergeWarnings} from './warnings.ts';
import {assess,type Filters,type Post} from './posts.ts';
import {FREE_POSTS} from './paywall.ts';
import {FREE_SEARCH_LIMIT,FREE_SEARCH_WINDOW_MS} from './apify.ts';
import {isPaidPlan,searchesFor} from './plans.ts';
import type {SearchMode} from './freelance.ts';
export type SearchQuota={used:number;limit:number;remaining:number;paid:boolean};
export type LockedPreview={source:string;postedAt:number|null;isHiring:boolean};
export type StoredSearch={id:string;user_id:string;fingerprint:string;role:string;input_json:string;plan_json:string;job:string;status:string;processed:number;total:number;cost_usd:number;tokens:number;warning:string;created_at:number;updated_at:number};
const normRole=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ');
export class SearchStore{
 private db:D1Database;
 constructor(db:D1Database){this.db=db;}
 private parseRoles(value:string):string[]{try{const a=JSON.parse(value);return Array.isArray(a)?a.filter((x):x is string=>typeof x==='string').map(normRole):[];}catch{return [];}}
 private async activeGrants(userId:string){return (await this.db.prepare("SELECT plan,mode,role_scope,started_at,created_at FROM access_grants WHERE user_id=? AND status='active' AND expires_at>? ORDER BY expires_at DESC").bind(userId,Date.now()).all<{plan:string;mode:string;role_scope:string;started_at:number;created_at:number}>()).results.map(g=>({plan:g.plan,mode:g.mode,startedAt:g.started_at||g.created_at||0,roles:this.parseRoles(g.role_scope)}));}
 private async grantRoles(userId:string,mode:SearchMode){const g=(await this.activeGrants(userId)).find(x=>x.mode===mode||x.mode==='');return g?g.roles:[];}
 async get(id:string,userId:string){return this.db.prepare('SELECT * FROM searches WHERE id=? AND user_id=?').bind(id,userId).first<StoredSearch>();}
 async recent(userId:string){
  const rows=(await this.db.prepare('SELECT id,role,created_at,status,COALESCE(json_extract(input_json,\'$.source\'),\'linkedin\') AS source,COALESCE(json_extract(input_json,\'$.mode\'),\'jobs\') AS mode,(EXISTS(SELECT 1 FROM checkouts c WHERE c.search_id=searches.id AND c.user_id=searches.user_id AND c.status=\'paid\') OR EXISTS(SELECT 1 FROM referral_unlocks ru WHERE ru.search_id=searches.id AND ru.user_id=searches.user_id)) AS paid FROM searches WHERE user_id=? ORDER BY created_at DESC LIMIT 30').bind(userId).all<{id:string;role:string;created_at:number;status:string;source:string;mode:string;paid:number}>()).results;
  const grants=await this.activeGrants(userId);if(grants.length)for(const r of rows)if(!r.paid&&grants.some(g=>(g.mode===r.mode||g.mode==='')&&(g.roles.includes('*')||g.roles.includes(normRole(r.role)))))r.paid=1;
  return rows;
 }
 async unseen(id:string,posts:Post[]){
  const known=new Set<string>();for(let i=0;i<posts.length;i+=80){const ids=posts.slice(i,i+80).map(p=>p.id);if(!ids.length)continue;const rows=await this.db.prepare('SELECT post_id FROM search_posts WHERE search_id=? AND post_id IN ('+ids.map(()=>'?').join(',')+')').bind(id,...ids).all<{post_id:string}>();rows.results.forEach(r=>known.add(r.post_id));}return posts.filter(p=>!known.has(p.id));
 }
 async reusable(fingerprint:string,userId:string){return this.db.prepare("SELECT * FROM searches WHERE user_id=? AND fingerprint=? AND status!='failed' AND updated_at>? ORDER BY created_at DESC LIMIT 1").bind(userId,fingerprint,Date.now()-300000).first<StoredSearch>();}
 async nonFailedCount(userId:string,since=0){const row=await this.db.prepare("SELECT COUNT(*) AS n FROM searches WHERE user_id=? AND status!='failed' AND created_at>=?").bind(userId,since).first<{n:number}>();return row?.n??0;}
 async hasAnyActivePass(userId:string){return (await this.activeGrants(userId)).length>0;}
 async searchQuota(userId:string):Promise<SearchQuota>{
  const grants=await this.activeGrants(userId);
  if(grants.length){
   const limit=grants.reduce((sum,g)=>sum+(isPaidPlan(g.plan)?searchesFor(g.plan):3),0);
   const since=Math.min(...grants.map(g=>g.startedAt));
   const used=await this.nonFailedCount(userId,since);
   return {used,limit,remaining:Math.max(0,limit-used),paid:true};
  }
  const used=await this.nonFailedCount(userId,Date.now()-FREE_SEARCH_WINDOW_MS);
  return {used,limit:FREE_SEARCH_LIMIT,remaining:Math.max(0,FREE_SEARCH_LIMIT-used),paid:false};
 }
 async create(id:string,userId:string,fingerprint:string,input:unknown,role:string){const now=Date.now();await this.db.prepare('INSERT INTO searches(id,user_id,fingerprint,role,input_json,plan_json,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,userId,fingerprint,role,JSON.stringify(input),'{}','collecting',now,now).run();}
 async plan(id:string,plan:unknown,job:string){await this.db.prepare('UPDATE searches SET plan_json=?,job=?,updated_at=? WHERE id=?').bind(JSON.stringify(plan),job,Date.now(),id).run();}
 async fail(id:string,message:string){await this.db.prepare("UPDATE searches SET status='failed',warning=?,updated_at=? WHERE id=?").bind(message,Date.now(),id).run();}
 async append(search:StoredSearch,posts:Post[],offset:number,nextOffset:number,total:number,done:boolean,job:string,cost:number,tokens:number,warning:string){
  const input=JSON.parse(search.input_json),plan=JSON.parse(search.plan_json);
  const filters:Filters={...input,aliases:[input.aliases,...(plan.aliases??[])].join(',')};
  const writes=posts.map((post,index)=>{const a=assess(post,filters,search.created_at);return this.db.prepare('INSERT OR IGNORE INTO search_posts(search_id,post_id,post_json,ordinal,eligible,score,posted_at) VALUES(?,?,?,?,?,?,?)').bind(search.id,post.id,JSON.stringify({...post,searchMode:input.mode??'jobs'}),offset+index,a?1:0,a?.score??0,post.postedAt??0);});
  const warnings=mergeWarnings(search.warning,warning);
  writes.push(this.db.prepare('UPDATE searches SET processed=?,total=?,status=?,job=?,cost_usd=?,tokens=tokens+?,warning=?,updated_at=? WHERE id=? AND processed=?').bind(nextOffset,total,done?'complete':'analyzing',job,cost,tokens,warnings,Date.now(),search.id,offset));
  await this.db.batch(writes);
 }
 async paid(id:string,userId:string){
  if(await this.db.prepare("SELECT session_id FROM checkouts WHERE search_id=? AND user_id=? AND status='paid' LIMIT 1").bind(id,userId).first())return true;
  if(await this.db.prepare('SELECT search_id FROM referral_unlocks WHERE search_id=? AND user_id=? LIMIT 1').bind(id,userId).first())return true;
  const search=await this.get(id,userId);if(!search)return false;
  const mode=(JSON.parse(search.input_json).mode??'jobs') as SearchMode;
  const roles=await this.grantRoles(userId,mode);
  return roles.includes('*')||roles.includes(normRole(search.role));
 }
 async contactPost(id:string,userId:string,postId:string){
  const search=await this.get(id,userId);if(!search||search.status!=='complete')return null;
  if(!await this.paid(id,userId))return (await this.visible(id,false)).find(p=>p.id===postId)??null;
  const row=await this.db.prepare('SELECT post_json FROM search_posts WHERE search_id=? AND post_id=?').bind(id,postId).first<{post_json:string}>();return row?JSON.parse(row.post_json) as Post:null;
 }
 async counts(id:string){return (await this.db.prepare('SELECT COUNT(*) AS total,COALESCE(SUM(eligible),0) AS matching FROM search_posts WHERE search_id=?').bind(id).first<{total:number;matching:number}>())!;}
 async visible(id:string,paid:boolean,cursor=0){
  const query=paid?'SELECT post_json FROM search_posts WHERE search_id=? ORDER BY ordinal,post_id LIMIT 100 OFFSET ?':'SELECT post_json FROM search_posts WHERE search_id=? AND eligible=1 ORDER BY score DESC,posted_at DESC,post_id LIMIT '+FREE_POSTS;
  const statement=paid?this.db.prepare(query).bind(id,cursor):this.db.prepare(query).bind(id);
  const rows=(await statement.all<{post_json:string}>()).results;return rows.map(r=>JSON.parse(r.post_json) as Post);
 }
 async lockedPreviews(id:string,limit=3):Promise<LockedPreview[]>{
  const rows=(await this.db.prepare('SELECT post_json,score,posted_at FROM search_posts WHERE search_id=? AND eligible=1 ORDER BY score DESC,posted_at DESC,post_id LIMIT ? OFFSET ?').bind(id,limit,FREE_POSTS).all<{post_json:string;score:number;posted_at:number}>()).results;
  return rows.map(r=>{let src='linkedin';try{src=String(JSON.parse(r.post_json).source||'linkedin');}catch{}return {source:src,postedAt:r.posted_at||null,isHiring:r.score>=3};});
 }
 async saveCheckout(sessionId:string,id:string,userId:string){await this.db.prepare('INSERT OR IGNORE INTO checkouts(session_id,search_id,user_id,status,created_at) VALUES(?,?,?,?,?)').bind(sessionId,id,userId,'pending',Date.now()).run();}
 async checkout(id:string,userId:string,sessionId?:string){return sessionId?this.db.prepare('SELECT * FROM checkouts WHERE search_id=? AND user_id=? AND session_id=?').bind(id,userId,sessionId).first<{session_id:string;status:string}>():this.db.prepare('SELECT * FROM checkouts WHERE search_id=? AND user_id=? ORDER BY created_at DESC LIMIT 1').bind(id,userId).first<{session_id:string;status:string}>();}
 async confirm(sessionId:string,id:string,userId:string){await this.db.prepare("UPDATE checkouts SET status='paid',verified_at=? WHERE session_id=? AND search_id=? AND user_id=?").bind(Date.now(),sessionId,id,userId).run();}
}
