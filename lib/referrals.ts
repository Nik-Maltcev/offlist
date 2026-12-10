import {durationMs} from './plans.ts';

export const MAX_FREE_REFERRAL_CREDITS=3;
export const REFERRAL_REWARD_SOURCE='referral_reward';

export type ReferralStats={
 code:string;
 unlockCredits:number;
 freeCreditsEarned:number;
 maxFreeCredits:number;
 signedUp:number;
 activated:number;
 paid:number;
};

export function normalizeRefCode(value:unknown):string{
 if(typeof value!=='string')return '';
 const clean=value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
 return clean.length>=6&&clean.length<=16?clean:'';
}

function generateCode():string{
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const bytes=new Uint8Array(8);
 crypto.getRandomValues(bytes);
 let out='';
 for(const b of bytes)out+=alphabet[b%alphabet.length];
 return out;
}

export class ReferralStore{
 private db:D1Database;
 constructor(db:D1Database){this.db=db;}

 async ensureCode(userId:string,ip=''):Promise<{code:string;unlockCredits:number;freeCreditsEarned:number}>{
  const existing=await this.db.prepare('SELECT code,referrer_ip,unlock_credits,free_credits_earned FROM referral_codes WHERE user_id=?').bind(userId).first<{code:string;referrer_ip:string;unlock_credits:number;free_credits_earned:number}>();
  if(existing){
   if(ip&&!existing.referrer_ip){
    await this.db.prepare('UPDATE referral_codes SET referrer_ip=? WHERE user_id=?').bind(ip,userId).run();
   }
   return {code:existing.code,unlockCredits:existing.unlock_credits,freeCreditsEarned:existing.free_credits_earned};
  }
  const now=Date.now();
  for(let attempt=0;attempt<5;attempt++){
   const code=generateCode();
   try{
    await this.db.prepare('INSERT OR IGNORE INTO referral_codes(user_id,code,referrer_ip,unlock_credits,free_credits_earned,created_at) VALUES(?,?,?,0,0,?)').bind(userId,code,ip,now).run();
    const row=await this.db.prepare('SELECT code,unlock_credits,free_credits_earned FROM referral_codes WHERE user_id=?').bind(userId).first<{code:string;unlock_credits:number;free_credits_earned:number}>();
    if(row)return {code:row.code,unlockCredits:row.unlock_credits,freeCreditsEarned:row.free_credits_earned};
   }catch{}
  }
  throw new Error('Could not generate referral code.');
 }

 async stats(userId:string,ip=''):Promise<ReferralStats>{
  const own=await this.ensureCode(userId,ip);
  const rows=(await this.db.prepare('SELECT status,COUNT(*) AS n FROM referrals WHERE referrer_user_id=? GROUP BY status').bind(userId).all<{status:string;n:number}>()).results;
  let signedUp=0,activated=0,paid=0;
  for(const r of rows){
   signedUp+=r.n;
   if(r.status==='activated'||r.status==='paid')activated+=r.n;
   if(r.status==='paid')paid+=r.n;
  }
  return {
   code:own.code,
   unlockCredits:own.unlockCredits,
   freeCreditsEarned:own.freeCreditsEarned,
   maxFreeCredits:MAX_FREE_REFERRAL_CREDITS,
   signedUp,
   activated,
   paid,
  };
 }

 async claim(referredUserId:string,rawCode:string,referredIp=''):Promise<{claimed:boolean;reason?:string}>{
  const code=normalizeRefCode(rawCode);
  if(!code)return {claimed:false,reason:'invalid_code'};
  const owner=await this.db.prepare('SELECT user_id FROM referral_codes WHERE code=?').bind(code).first<{user_id:string}>();
  if(!owner)return {claimed:false,reason:'not_found'};
  if(owner.user_id===referredUserId)return {claimed:false,reason:'self_referral'};
  const existing=await this.db.prepare('SELECT referred_user_id FROM referrals WHERE referred_user_id=?').bind(referredUserId).first<{referred_user_id:string}>();
  if(existing)return {claimed:false,reason:'already_claimed'};
  await this.db.prepare("INSERT OR IGNORE INTO referrals(referred_user_id,referrer_user_id,code,referred_ip,status,created_at,activated_at,paid_at) VALUES(?,?,?,?,'signed_up',?,0,0)").bind(referredUserId,owner.user_id,code,referredIp,Date.now()).run();
  return {claimed:true};
 }

 async onFirstSearch(referredUserId:string,ip=''):Promise<{rewarded:boolean}>{
  const ref=await this.db.prepare("SELECT referrer_user_id,referred_ip,status FROM referrals WHERE referred_user_id=? AND status='signed_up'").bind(referredUserId).first<{referrer_user_id:string;referred_ip:string;status:string}>();
  if(!ref)return {rewarded:false};
  const now=Date.now();
  const effectiveIp=ip||ref.referred_ip||'';
  const upd=await this.db.prepare("UPDATE referrals SET status='activated',activated_at=?,referred_ip=CASE WHEN referred_ip='' THEN ? ELSE referred_ip END WHERE referred_user_id=? AND status='signed_up'").bind(now,effectiveIp,referredUserId).run();
  if(upd.meta.changes!==1)return {rewarded:false};

  const owner=await this.db.prepare('SELECT referrer_ip,free_credits_earned FROM referral_codes WHERE user_id=?').bind(ref.referrer_user_id).first<{referrer_ip:string;free_credits_earned:number}>();
  if(!owner||owner.free_credits_earned>=MAX_FREE_REFERRAL_CREDITS)return {rewarded:false};

  // Anti-fraud: block same-IP self-referrals or duplicate IP activations for same referrer
  if(effectiveIp){
   if(owner.referrer_ip&&owner.referrer_ip===effectiveIp)return {rewarded:false};
   const dupIp=await this.db.prepare("SELECT COUNT(*) AS n FROM referrals WHERE referrer_user_id=? AND referred_ip=? AND status IN ('activated','paid') AND referred_user_id!=?").bind(ref.referrer_user_id,effectiveIp,referredUserId).first<{n:number}>();
   if((dupIp?.n??0)>0)return {rewarded:false};
  }

  const credit=await this.db.prepare('UPDATE referral_codes SET unlock_credits=unlock_credits+1,free_credits_earned=free_credits_earned+1 WHERE user_id=? AND free_credits_earned<?').bind(ref.referrer_user_id,MAX_FREE_REFERRAL_CREDITS).run();
  return {rewarded:credit.meta.changes===1};
 }

 async onFriendPaid(referredUserId:string):Promise<{rewarded:boolean;referrerUserId?:string}>{
  const ref=await this.db.prepare("SELECT referrer_user_id,status FROM referrals WHERE referred_user_id=? AND status!='paid'").bind(referredUserId).first<{referrer_user_id:string;status:string}>();
  if(!ref)return {rewarded:false};
  const now=Date.now();
  const upd=await this.db.prepare("UPDATE referrals SET status='paid',paid_at=?,activated_at=CASE WHEN activated_at=0 THEN ? ELSE activated_at END WHERE referred_user_id=? AND status!='paid'").bind(now,now,referredUserId).run();
  if(upd.meta.changes!==1)return {rewarded:false};

  const grantId=crypto.randomUUID();
  const expiresAt=now+durationMs('week');
  await this.db.prepare("INSERT INTO access_grants(id,user_id,plan,status,role_scope,source,reference_id,mode,started_at,expires_at,created_at,updated_at) VALUES(?,?,'week','active','[\"*\"]',?,?,'',?,?,?,?)")
   .bind(grantId,ref.referrer_user_id,REFERRAL_REWARD_SOURCE,'ref:'+referredUserId,now,expiresAt,now,now).run();
  return {rewarded:true,referrerUserId:ref.referrer_user_id};
 }

 async spendUnlockCredit(userId:string,searchId:string):Promise<{unlocked:boolean;unlockCredits:number}>{
  const search=await this.db.prepare('SELECT id FROM searches WHERE id=? AND user_id=?').bind(searchId,userId).first<{id:string}>();
  if(!search)throw new Error('Search not found.');
  const already=await this.db.prepare('SELECT search_id FROM referral_unlocks WHERE search_id=? AND user_id=?').bind(searchId,userId).first<{search_id:string}>();
  if(already){
   const own=await this.ensureCode(userId);
   return {unlocked:true,unlockCredits:own.unlockCredits};
  }
  const spend=await this.db.prepare('UPDATE referral_codes SET unlock_credits=unlock_credits-1 WHERE user_id=? AND unlock_credits>0').bind(userId).run();
  if(spend.meta.changes!==1){
   const own=await this.ensureCode(userId);
   return {unlocked:false,unlockCredits:own.unlockCredits};
  }
  await this.db.prepare('INSERT OR IGNORE INTO referral_unlocks(search_id,user_id,created_at) VALUES(?,?,?)').bind(searchId,userId,Date.now()).run();
  const own=await this.ensureCode(userId);
  return {unlocked:true,unlockCredits:own.unlockCredits};
 }
}
