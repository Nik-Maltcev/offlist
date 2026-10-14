import {billingEnabled,paidSessionMatches,stripeRequest} from './paywall.ts';
import type {SearchStore} from './search-store.ts';
export async function reconcilePayment(store:SearchStore,searchId:string,userId:string,sessionId?:string){
 if(await store.paid(searchId,userId))return true;
 if(!billingEnabled())return false;
 const checkout=await store.checkout(searchId,userId,sessionId);if(!checkout)return false;
 const session=await stripeRequest('/checkout/sessions/'+encodeURIComponent(checkout.session_id));
 if(!paidSessionMatches(session,searchId,userId))return false;
 await store.confirm(checkout.session_id,searchId,userId);return true;
}
