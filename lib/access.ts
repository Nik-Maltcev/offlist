import {rolesFor,type PlanId,type PaidPlan} from './plans.ts';
import type {SearchMode} from './freelance.ts';

export type Grant={id:string;user_id:string;plan:PaidPlan;status:string;role_scope:string;source:string;reference_id:string;mode:string;started_at:number;expires_at:number;created_at:number;updated_at:number};
export type Entitlement={plan:PlanId;expiresAt:number;rolesAllowed:number;roleScope:string[];canCollect:boolean;freeRemaining:number;expired:boolean;billingReady:boolean;grantId:string};
export type NewGrant={id:string;userId:string;plan:PaidPlan;mode:SearchMode;roleScope:string[];source:string;referenceId:string;startedAt:number;expiresAt:number};

function safeRoles(value:string,max:number):string[]{try{const a=JSON.parse(value);return Array.isArray(a)?a.filter((x):x is string=>typeof x==='string').slice(0,max):[];}catch{return [];}}

export class AccessStore{
 private db:D1Database;
 constructor(db:D1Database){this.db=db;}
 async active(userId:string,mode:SearchMode){return this.db.prepare("SELECT * FROM access_grants WHERE user_id=? AND status='active' AND expires_at>? AND (mode=? OR mode='') ORDER BY expires_at DESC LIMIT 1").bind(userId,Date.now(),mode).first<Grant>();}
 async latest(userId:string,mode:SearchMode){return this.db.prepare("SELECT * FROM access_grants WHERE user_id=? AND status!='pending' AND (mode=? OR mode='') ORDER BY created_at DESC LIMIT 1").bind(userId,mode).first<Grant>();}
 async hasPaidHistory(userId:string){const row=await this.db.prepare("SELECT id FROM access_grants WHERE user_id=? AND status!='pending' LIMIT 1").bind(userId).first<{id:string}>();return Boolean(row);}
 async clearPendingPromo(userId:string,sources:string[]){if(!sources.length)return;await this.db.prepare("DELETE FROM access_grants WHERE user_id=? AND status='pending' AND source IN ("+sources.map(()=>'?').join(',')+')').bind(userId,...sources).run();}
 async pending(id:string,userId:string){return this.db.prepare('SELECT * FROM access_grants WHERE id=? AND user_id=?').bind(id,userId).first<Grant>();}
 async byReference(source:string,referenceId:string){return this.db.prepare('SELECT * FROM access_grants WHERE source=? AND reference_id=? LIMIT 1').bind(source,referenceId).first<Grant>();}
 async boardCount(userId:string,mode:SearchMode){const row=await this.db.prepare('SELECT COUNT(*) AS n FROM board_posts WHERE user_id=? AND mode=?').bind(userId,mode).first<{n:number}>();return row?.n??0;}
 async createGrant(g:NewGrant){const now=Date.now();await this.db.prepare('INSERT INTO access_grants(id,user_id,plan,status,role_scope,source,reference_id,mode,started_at,expires_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(g.id,g.userId,g.plan,'active',JSON.stringify(g.roleScope.slice(0,rolesFor(g.plan))),g.source,g.referenceId,g.mode,g.startedAt,g.expiresAt,now,now).run();}
 async createPending(g:{id:string;userId:string;plan:PaidPlan;mode:SearchMode;roleScope:string[];source:string;referenceId:string}){const now=Date.now();await this.db.prepare("INSERT INTO access_grants(id,user_id,plan,status,role_scope,source,reference_id,mode,started_at,expires_at,created_at,updated_at) VALUES(?,?,?,'pending',?,?,?,?,?,0,?,?)").bind(g.id,g.userId,g.plan,JSON.stringify(g.roleScope.slice(0,rolesFor(g.plan))),g.source,g.referenceId,g.mode,now,now,now).run();}
 async activate(id:string,startedAt:number,expiresAt:number){await this.db.prepare("UPDATE access_grants SET status='active',started_at=?,expires_at=?,updated_at=? WHERE id=?").bind(startedAt,expiresAt,Date.now(),id).run();}
 async setStatus(id:string,status:string){await this.db.prepare('UPDATE access_grants SET status=?,updated_at=? WHERE id=?').bind(status,Date.now(),id).run();}
 async extend(id:string,expiresAt:number){await this.db.prepare("UPDATE access_grants SET expires_at=?,status='active',updated_at=? WHERE id=?").bind(expiresAt,Date.now(),id).run();}
 async entitlement(userId:string,mode:SearchMode,billingReady:boolean):Promise<Entitlement>{
  const grant=await this.active(userId,mode);
  if(grant)return {plan:grant.plan,expiresAt:grant.expires_at,rolesAllowed:rolesFor(grant.plan),roleScope:safeRoles(grant.role_scope,rolesFor(grant.plan)),canCollect:true,freeRemaining:0,expired:false,billingReady,grantId:grant.id};
  const past=await this.latest(userId,mode);
  if(past)return {plan:'free',expiresAt:past.expires_at,rolesAllowed:0,roleScope:[],canCollect:false,freeRemaining:0,expired:true,billingReady,grantId:past.id};
  return {plan:'free',expiresAt:0,rolesAllowed:0,roleScope:[],canCollect:false,freeRemaining:0,expired:false,billingReady,grantId:''};
 }
}