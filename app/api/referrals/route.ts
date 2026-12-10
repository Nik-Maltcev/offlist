import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {ReferralStore} from '../../../lib/referrals';
import {siteOrigin} from '../../../lib/locales';

export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

function clientIp(request:Request):string{
 return (request.headers.get('x-forwarded-for')||request.headers.get('cf-connecting-ip')||'').split(',')[0].trim();
}

function store(){
 if(!env.DB)throw new Error('Storage unavailable.');
 return new ReferralStore(env.DB);
}

export async function GET(request:Request){
 const user=await getChatGPTUser();
 if(!user)return json({error:'Sign in to view your referral link.'},401);
 try{
  const stats=await store().stats(user.userId,clientIp(request));
  return json(stats);
 }catch(e){
  return json({error:e instanceof Error?e.message:'Could not load referral details.'},502);
 }
}

export async function POST(request:Request){
 const user=await getChatGPTUser();
 if(!user)return json({error:'Sign in to continue.'},401);
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)){
  return json({error:'Request rejected.'},403);
 }
 try{
  const raw=await request.text();
  if(raw.length>1024)return json({error:'Invalid request.'},400);
  const b=JSON.parse(raw||'{}');
  const action=String(b.action??'');
  const s=store();
  if(action==='claim'){
   const code=typeof b.code==='string'?b.code:'';
   const res=await s.claim(user.userId,code,clientIp(request));
   return json(res);
  }
  if(action==='unlock'){
   const searchId=typeof b.searchId==='string'?b.searchId.trim().slice(0,100):'';
   if(!searchId)return json({error:'Invalid search ID.'},400);
   const res=await s.spendUnlockCredit(user.userId,searchId);
   if(!res.unlocked)return json({error:'No referral unlock credits available.',unlockCredits:res.unlockCredits},402);
   return json({ok:true,unlockCredits:res.unlockCredits});
  }
  return json({error:'Unknown action.'},400);
 }catch(e){
  return json({error:e instanceof Error?e.message:'Could not process referral action.'},502);
 }
}
