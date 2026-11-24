import {billingEnabled,paidOrderMatches,paypalRequest,capturePaypalOrder} from './paywall.ts';
import type {SearchStore} from './search-store.ts';
import type {Locale} from './locales.ts';
export async function reconcilePayment(store:SearchStore,searchId:string,userId:string,sessionId?:string){
 if(await store.paid(searchId,userId))return true;
 if(!billingEnabled())return false;
 const checkout=await store.checkout(searchId,userId,sessionId);if(!checkout)return false;
 const search=await store.get(searchId,userId),locale=search?(JSON.parse(search.input_json).locale as Locale):undefined;
 const orderId=checkout.session_id;
 let order=await paypalRequest('/'+encodeURIComponent(orderId));
 if(order.status==='APPROVED'){try{order=await capturePaypalOrder(orderId);}catch{order=await paypalRequest('/'+encodeURIComponent(orderId));}}
 if(!paidOrderMatches(order,searchId,userId,locale))return false;
 await store.confirm(orderId,searchId,userId);return true;
}