import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../chatgpt-auth';
import {accessStore} from '../../../../db/access';
import {DigestStore} from '../../../../lib/digest';
import {ReferralStore} from '../../../../lib/referrals';
import {billingEnabled,createPassCheckout,passOrderMatches,paypalRequest,capturePaypalOrder} from '../../../../lib/paywall';
import {isSearchMode} from '../../../../lib/freelance';
import {durationMs,plansFor} from '../../../../lib/plans';
import {isSiteLocale,siteOrigin} from '../../../../lib/locales';
import {discountedCents,formatUsd,PROMO_50_CODE,PROMO_50_ORDER_SOURCE,PROMO_ORDER_SOURCE,SEO_PROMO_CODE,validPromoCode} from '../../../../lib/promo';
import {notifyAdminPayment} from '../../../../lib/admin-notify';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в аккаунт Offlist для оплаты.'},401);
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Запрос отклонён.'},403);
 if(!billingEnabled())return json({error:'Приём платежей ещё не подключён.'},503);
 try{
  const raw=await request.text();if(raw.length>2048)return json({error:'Слишком большой запрос.'},400);
  const b=JSON.parse(raw||'{}'),action=String(b.action??''),store=accessStore();
  if(action==='checkout'){
   if(b.plan!=='single'&&b.plan!=='week'&&b.plan!=='month')return json({error:'Недоступный тариф.'},400);
   const plan=b.plan as 'single'|'week'|'month';
   const role=typeof b.role==='string'?b.role.trim().slice(0,120):'';
   if(!role)return json({error:'Укажите роль для пропуска.'},400);
   const mode=isSearchMode(b.mode)?b.mode:'jobs';
   const locale=isSiteLocale(b.locale)?b.locale:'en-ca';
   const searchId=typeof b.searchId==='string'?b.searchId.trim().slice(0,100):'';
   const requestedPromo=plan==='single'?'':validPromoCode(b.promo);
   const appliedPromo=requestedPromo&&!(await store.hasPaidHistory(user.userId))?requestedPromo:'';
   if(appliedPromo)await store.clearPendingPromo(user.userId,[PROMO_ORDER_SOURCE,PROMO_50_ORDER_SOURCE]);
   const passId=crypto.randomUUID();
   const order=await createPassCheckout(passId,user.userId,plan,role,siteOrigin,locale,searchId||undefined,mode,appliedPromo||undefined);
   const orderSource=appliedPromo===PROMO_50_CODE?PROMO_50_ORDER_SOURCE:appliedPromo===SEO_PROMO_CODE?PROMO_ORDER_SOURCE:'paypal_order';
   await store.createPending({id:passId,userId:user.userId,plan,mode,roleScope:[role],source:orderSource,referenceId:order.id});
   if(plan==='month'&&env.DB)await new DigestStore(env.DB).upsert(user.userId,user.email,locale);
   return json({url:order.url,passId,promoApplied:Boolean(appliedPromo)});
  }
  if(action==='confirm'){
   const passId=typeof b.passId==='string'?b.passId.slice(0,100):'';if(!passId)return json({error:'Некорректный запрос.'},400);
   const grant=await store.pending(passId,user.userId);if(!grant)return json({error:'Покупка не найдена.'},404);
   if(grant.status==='active'&&grant.expires_at>Date.now())return json({active:true,plan:grant.plan,expiresAt:grant.expires_at});
   let order=await paypalRequest('/'+encodeURIComponent(grant.reference_id));
   if(order.status==='APPROVED'){try{order=await capturePaypalOrder(grant.reference_id);}catch{order=await paypalRequest('/'+encodeURIComponent(grant.reference_id));}}
   const promoForGrant=grant.source===PROMO_50_ORDER_SOURCE?PROMO_50_CODE:grant.source===PROMO_ORDER_SOURCE?SEO_PROMO_CODE:undefined;
   if(promoForGrant&&await store.hasPaidHistory(user.userId))return json({active:false,error:'Promo code applies to first purchase only.'},409);
   if(!passOrderMatches(order,passId,user.userId,grant.plan,isSearchMode(grant.mode)?grant.mode:'jobs',promoForGrant))return json({active:false});
   const now=Date.now();await store.activate(passId,now,now+durationMs(grant.plan));
   if(env.DB){try{await new ReferralStore(env.DB).onFriendPaid(user.userId);}catch{}}
   const grantMode=isSearchMode(grant.mode)?grant.mode:'jobs';
   const paidCents=discountedCents(plansFor(grantMode)[grant.plan].amountCents,promoForGrant);
   let roles:string[]=[];try{roles=JSON.parse(grant.role_scope||'[]');}catch{}
   void notifyAdminPayment({email:user.email,plan:grant.plan,mode:grantMode,amountUsd:formatUsd(paidCents),promoCode:promoForGrant,roles,referenceId:grant.reference_id});
   return json({active:true,plan:grant.plan,expiresAt:now+durationMs(grant.plan)});
  }
  return json({error:'Неизвестное действие.'},400);
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось обработать платёж.'},502);}
}