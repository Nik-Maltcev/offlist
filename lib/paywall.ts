export const FREE_POSTS=20;
export const UNLOCK_PRICE_CENTS=1000;
export const UNLOCK_CURRENCY='usd';
export function billingEnabled(){return !!process.env.STRIPE_SECRET_KEY&&process.env.STRIPE_PAYMENTS_ENABLED==='true';}
export function paidSessionMatches(session:any,searchId:string,userId:string){
 return session?.object==='checkout.session'&&session.mode==='payment'&&session.status==='complete'&&session.payment_status==='paid'&&
  session.amount_total===UNLOCK_PRICE_CENTS&&session.currency===UNLOCK_CURRENCY&&session.client_reference_id===searchId&&
  session.metadata?.search_id===searchId&&session.metadata?.user_id===userId;
}
export function checkoutUrl(value:unknown){try{const url=new URL(String(value));return url.protocol==='https:'&&url.hostname==='checkout.stripe.com'?url.href:null;}catch{return null;}}
export async function stripeRequest(path:string,options:RequestInit={}){
 if(!billingEnabled())throw new Error('Приём платежей ещё не подключён. Бесплатные 20 постов доступны.');
 const response=await fetch('https://api.stripe.com/v1'+path,{...options,headers:{Authorization:'Bearer '+process.env.STRIPE_SECRET_KEY,...options.headers},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error('Платёжный сервис временно недоступен. Доступ не изменён, повторите позже.');
 return response.json() as Promise<any>;
}
export async function createStripeCheckout(searchId:string,userId:string,role:string,origin:string,previousSession='first',locale?:'en-ca'|'de'|'fr'){
 const base=new URL(origin);if(base.protocol!=='https:'&&base.hostname!=='localhost'&&base.hostname!=='127.0.0.1')throw new Error('Некорректный адрес возврата.');
 const path=locale?'/'+locale:'/';
 const product=locale==='de'?'Post Radar: vollständige Suchergebnisse — ':locale==='fr'?'Post Radar : tous les résultats — ':locale==='en-ca'?'Post Radar: full search results — ':'Post Radar: полная выдача — ';
 const form=new URLSearchParams({mode:'payment','payment_method_types[0]':'card',client_reference_id:searchId,
  'metadata[search_id]':searchId,'metadata[user_id]':userId,'line_items[0][quantity]':'1',
  'line_items[0][price_data][currency]':UNLOCK_CURRENCY,'line_items[0][price_data][unit_amount]':String(UNLOCK_PRICE_CENTS),
  'line_items[0][price_data][product_data][name]':product+role.slice(0,120),
  success_url:base.origin+path+'?search='+encodeURIComponent(searchId)+'&checkout_session_id={CHECKOUT_SESSION_ID}',
  cancel_url:base.origin+path+'?search='+encodeURIComponent(searchId)+'&payment=cancelled'});
 if(locale)form.set('locale',locale==='en-ca'?'en':locale);
 const session=await stripeRequest('/checkout/sessions',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':'unlock:'+searchId+':'+previousSession},body:form.toString()});
 const url=checkoutUrl(session.url);if(!url||typeof session.id!=='string'||!/^cs_(?:test_|live_)?[A-Za-z0-9]+$/.test(session.id))throw new Error('Платёжный сервис не вернул безопасную ссылку на оплату.');
 return {id:session.id,url};
}
