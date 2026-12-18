import {priceFor} from './pricing.ts';
import {planForMode,plansFor,PLANS,type PaidPlan} from './plans.ts';
import {boardSegment,type SearchMode} from './freelance.ts';
import type {Locale} from './locales.ts';
import {discountedCents,promoDiscountPct,validPromoCode} from './promo.ts';
export const FREE_POSTS=10;
export function paypalEnabled(){return !!process.env.PAYPAL_CLIENT_ID&&!!process.env.PAYPAL_CLIENT_SECRET&&process.env.PAYPAL_PAYMENTS_ENABLED==='true';}
export function billingEnabled(){return paypalEnabled();}
export function paypalBase(){return process.env.PAYPAL_ENV==='live'?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';}
const DISABLED='Приём платежей ещё не подключён. Бесплатные 10 постов доступны.';
const UNAVAILABLE='Платёжный сервис временно недоступен. Доступ не изменён, повторите позже.';
let tokenCache:{value:string;expires:number}|null=null;
async function paypalToken(){
 if(tokenCache&&tokenCache.expires>Date.now())return tokenCache.value;
 const auth='Basic '+btoa(process.env.PAYPAL_CLIENT_ID+':'+process.env.PAYPAL_CLIENT_SECRET);
 const response=await fetch(paypalBase()+'/v1/oauth2/token',{method:'POST',headers:{Authorization:auth,'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error(UNAVAILABLE);
 const data=await response.json() as any;
 if(typeof data.access_token!=='string')throw new Error(UNAVAILABLE);
 tokenCache={value:data.access_token,expires:Date.now()+((Number(data.expires_in)||300)-60)*1000};
 return tokenCache.value;
}
async function paypalCall(path:string,options:RequestInit={}){
 if(!paypalEnabled())throw new Error(DISABLED);
 const token=await paypalToken();
 const response=await fetch(paypalBase()+path,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...options.headers},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error(UNAVAILABLE);
 if(response.status===204)return null;
 return response.json() as Promise<any>;
}
export async function paypalRequest(path:string,options:RequestInit={}){return paypalCall('/v2/checkout/orders'+path,options);}
export function paypalApproveUrl(value:unknown){try{const url=new URL(String(value));const host=url.hostname==='www.paypal.com'||url.hostname==='paypal.com'||url.hostname==='www.sandbox.paypal.com'||url.hostname==='sandbox.paypal.com';return url.protocol==='https:'&&host?url.href:null;}catch{return null;}}
export function paidOrderMatches(order:any,searchId:string,userId:string,locale?:Locale){
 const price=priceFor(locale),unit=order?.purchase_units?.[0],capture=unit?.payments?.captures?.[0];
 return order?.status==='COMPLETED'&&capture?.status==='COMPLETED'&&unit?.reference_id===searchId&&unit?.custom_id===userId&&
  capture?.amount?.currency_code===price.currency.toUpperCase()&&capture?.amount?.value===(price.amountCents/100).toFixed(2);
}
export async function capturePaypalOrder(orderId:string){return paypalRequest('/'+encodeURIComponent(orderId)+'/capture',{method:'POST'});}
export function passOrderMatches(order:any,passId:string,userId:string,plan:PaidPlan,mode:SearchMode='jobs',promoCode?:string){
 const p=planForMode(plan,mode);if(!p)return false;
 const expectedCents=discountedCents(p.amountCents,promoCode);
 const unit=order?.purchase_units?.[0],capture=unit?.payments?.captures?.[0];
 return order?.status==='COMPLETED'&&capture?.status==='COMPLETED'&&unit?.reference_id===passId&&unit?.custom_id===userId&&
  capture?.amount?.currency_code===p.currency.toUpperCase()&&capture?.amount?.value===(expectedCents/100).toFixed(2);
}
export async function createPassCheckout(passId:string,userId:string,plan:PaidPlan,role:string,origin:string,locale:Locale,searchId?:string,mode:SearchMode='jobs',promoCode?:string){
 const base=new URL(origin);if(base.protocol!=='https:'&&base.hostname!=='localhost'&&base.hostname!=='127.0.0.1')throw new Error('Некорректный адрес возврата.');
 const p=plansFor(mode)[plan];if(!p)throw new Error('Неизвестный тариф.');
 const validPromo=validPromoCode(promoCode);
 const pct=promoDiscountPct(validPromo);
 const amountCents=validPromo?discountedCents(p.amountCents,validPromo):p.amountCents;
 const path='/'+locale+boardSegment(mode),q='?pass='+encodeURIComponent(passId)+(searchId?'&search='+encodeURIComponent(searchId.slice(0,100)):'');
 const desc=('Offlist '+(plan==='single'?'Single Search':plan==='week'?'Week Pass':'Monthly')+(validPromo?` (${validPromo} -${pct}%)`:'')+' — '+role).slice(0,127);
 const order=await paypalRequest('',{method:'POST',body:JSON.stringify({intent:'CAPTURE',
  purchase_units:[{reference_id:passId,custom_id:userId,description:desc,amount:{currency_code:p.currency.toUpperCase(),value:(amountCents/100).toFixed(2)}}],
  application_context:{brand_name:'Offlist',landing_page:'BILLING',user_action:'PAY_NOW',shipping_preference:'NO_SHIPPING',
   return_url:base.origin+path+q,cancel_url:base.origin+path+q+'&payment=cancelled'}})});
 const link=(order.links||[]).find((l:any)=>l.rel==='approve'||l.rel==='payer-action');
 const url=paypalApproveUrl(link?.href);
 if(!url||typeof order.id!=='string'||!/^[A-Z0-9]{10,25}$/.test(order.id))throw new Error('Платёжный сервис не вернул безопасную ссылку на оплату.');
 return {id:order.id,url};
}
export function monthlyPlanId(mode:SearchMode='jobs'){return (mode==='hr'?process.env.PAYPAL_MONTH_PLAN_ID_HR:process.env.PAYPAL_MONTH_PLAN_ID)||'';}
export async function createMonthlyPlan(mode:SearchMode='jobs'){
 const p=plansFor(mode).month;
 const label=mode==='hr'?'Offlist HR Monthly':'Offlist Monthly';
 const product=await paypalCall('/v1/catalogs/products',{method:'POST',body:JSON.stringify({name:label,description:mode==='hr'?'Offlist — weekly candidate-post updates for HR':'Offlist — weekly hiring-post updates',type:'SERVICE',category:'SOFTWARE'})});
 const plan=await paypalCall('/v1/billing/plans',{method:'POST',body:JSON.stringify({product_id:product.id,name:label+' '+p.label,description:'Weekly updates, up to 2 roles',status:'ACTIVE',
  billing_cycles:[{frequency:{interval_unit:'MONTH',interval_count:1},tenure_type:'REGULAR',sequence:1,total_cycles:0,pricing_scheme:{fixed_price:{value:(p.amountCents/100).toFixed(2),currency_code:p.currency.toUpperCase()}}}],
  payment_preferences:{auto_bill_outstanding:true,setup_fee_failure_action:'CONTINUE',payment_failure_threshold:3}})});
 if(typeof plan.id!=='string')throw new Error('Платёжный сервис не вернул план подписки.');
 return plan.id as string;
}
export async function createSubscriptionCheckout(grantId:string,userId:string,planId:string,roles:string[],origin:string,locale:Locale,searchId?:string,mode:SearchMode='jobs'){
 const base=new URL(origin);if(base.protocol!=='https:'&&base.hostname!=='localhost'&&base.hostname!=='127.0.0.1')throw new Error('Некорректный адрес возврата.');
 if(!planId)throw new Error('Подписка ещё не настроена.');
 const path='/'+locale+boardSegment(mode),q='?sub='+encodeURIComponent(grantId)+(searchId?'&search='+encodeURIComponent(searchId.slice(0,100)):'');
 const sub=await paypalCall('/v1/billing/subscriptions',{method:'POST',body:JSON.stringify({plan_id:planId,custom_id:userId,
  application_context:{brand_name:'Offlist',user_action:'SUBSCRIBE_NOW',shipping_preference:'NO_SHIPPING',
   return_url:base.origin+path+q,cancel_url:base.origin+path+q+'&payment=cancelled'}})});
 const link=(sub.links||[]).find((l:any)=>l.rel==='approve'||l.rel==='payer-action');
 const url=paypalApproveUrl(link?.href);
 if(!url||typeof sub.id!=='string'||!/^I-[A-Z0-9]{8,24}$/.test(sub.id))throw new Error('Платёжный сервис не вернул безопасную ссылку на подписку.');
 return {id:sub.id,url};
}
export async function getSubscription(subId:string){return paypalCall('/v1/billing/subscriptions/'+encodeURIComponent(subId));}
export async function cancelSubscription(subId:string,reason:string){await paypalCall('/v1/billing/subscriptions/'+encodeURIComponent(subId)+'/cancel',{method:'POST',body:JSON.stringify({reason:reason.slice(0,200)})});}
export function subscriptionEndsAt(sub:any,fallbackNow:number){
 const bi=sub?.billing_info,next=bi?.next_billing_time?Date.parse(bi.next_billing_time):NaN,last=bi?.last_payment?.time?Date.parse(bi.last_payment.time):NaN;
 if(Number.isFinite(next)&&next>0)return next;
 if(Number.isFinite(last)&&last>0)return last+PLANS.month.days*86400000;
 return fallbackNow+PLANS.month.days*86400000;
}