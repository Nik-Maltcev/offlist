import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../chatgpt-auth';
import {accessStore} from '../../../../db/access';
import {DigestStore} from '../../../../lib/digest';
import {ReferralStore} from '../../../../lib/referrals';
import {billingEnabled,monthlyPlanId,createSubscriptionCheckout,getSubscription,cancelSubscription,subscriptionEndsAt} from '../../../../lib/paywall';
import {isSearchMode} from '../../../../lib/freelance';
import {isSiteLocale,siteOrigin} from '../../../../lib/locales';
import {plansFor} from '../../../../lib/plans';
import {notifyAdminPayment} from '../../../../lib/admin-notify';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
function cleanRoles(b:any):string[]{
 const arr=Array.isArray(b.roles)?b.roles:typeof b.role==='string'?[b.role]:[];
 return arr.filter((x:unknown):x is string=>typeof x==='string').map((x:string)=>x.trim().slice(0,120)).filter(Boolean).slice(0,2);
}
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в аккаунт Offlist для оплаты.'},401);
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Запрос отклонён.'},403);
 if(!billingEnabled())return json({error:'Приём платежей ещё не подключён.'},503);
 try{
  const raw=await request.text();if(raw.length>4096)return json({error:'Слишком большой запрос.'},400);
  const b=JSON.parse(raw||'{}'),action=String(b.action??''),store=accessStore();
  const grantId=typeof b.grantId==='string'?b.grantId.slice(0,100):'';
  if(action==='checkout'){
   if(b.plan!=='month')return json({error:'Недоступный тариф.'},400);
   const mode=isSearchMode(b.mode)?b.mode:'jobs';
   const planId=monthlyPlanId(mode);
   if(!planId)return json({error:'Подписка ещё не настроена.'},503);
   const roles=cleanRoles(b);if(!roles.length)return json({error:'Укажите хотя бы одну роль.'},400);
   const locale=isSiteLocale(b.locale)?b.locale:'en-ca';
   const searchId=typeof b.searchId==='string'?b.searchId.trim().slice(0,100):'';
   const id=crypto.randomUUID();
   const sub=await createSubscriptionCheckout(id,user.userId,planId,roles,siteOrigin,locale,searchId||undefined,mode);
   await store.createPending({id,userId:user.userId,plan:'month',mode,roleScope:roles,source:'paypal_subscription',referenceId:sub.id});
   if(env.DB)await new DigestStore(env.DB).upsert(user.userId,user.email,locale);
   return json({url:sub.url,grantId:id});
  }
  if(!grantId)return json({error:'Некорректный запрос.'},400);
  const grant=await store.pending(grantId,user.userId);
  if(!grant||grant.source!=='paypal_subscription')return json({error:'Подписка не найдена.'},404);
  const planId=monthlyPlanId(isSearchMode(grant.mode)?grant.mode:'jobs');
  if(action==='confirm'){
   if(grant.status==='active'&&grant.expires_at>Date.now())return json({active:true,plan:grant.plan,expiresAt:grant.expires_at});
   const sub=await getSubscription(grant.reference_id);
   if(sub?.custom_id&&sub.custom_id!==user.userId)return json({active:false});
   if(sub?.plan_id&&planId&&sub.plan_id!==planId)return json({active:false});
   if(sub?.status!=='ACTIVE')return json({active:false,status:sub?.status??'UNKNOWN'});
   const now=Date.now(),expiresAt=subscriptionEndsAt(sub,now);
   await store.activate(grantId,now,expiresAt);
   if(env.DB){try{await new ReferralStore(env.DB).onFriendPaid(user.userId);}catch{}}
   const grantMode=isSearchMode(grant.mode)?grant.mode:'jobs';
   let roles:string[]=[];try{roles=JSON.parse(grant.role_scope||'[]');}catch{}
   void notifyAdminPayment({email:user.email,plan:'month',mode:grantMode,amountUsd:plansFor(grantMode).month.label,roles,referenceId:grant.reference_id});
   return json({active:true,plan:grant.plan,expiresAt});
  }
  if(action==='sync'){
   const sub=await getSubscription(grant.reference_id);
   const status=String(sub?.status??'UNKNOWN');
   if(status==='ACTIVE'){const expiresAt=subscriptionEndsAt(sub,Date.now());await store.extend(grantId,expiresAt);return json({status,plan:grant.plan,expiresAt,renewing:true});}
   return json({status,plan:grant.plan,expiresAt:grant.expires_at,renewing:false});
  }
  if(action==='cancel'){
   await cancelSubscription(grant.reference_id,typeof b.reason==='string'?b.reason:'Cancelled by user');
   return json({cancelled:true,expiresAt:grant.expires_at});
  }
  return json({error:'Неизвестное действие.'},400);
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось обработать подписку.'},502);}
}