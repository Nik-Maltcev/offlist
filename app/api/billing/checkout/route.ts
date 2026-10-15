import {getChatGPTUser} from '../../../chatgpt-auth';
import {searchStore} from '../../../../db/searches';
import {billingEnabled,createStripeCheckout,stripeRequest,checkoutUrl} from '../../../../lib/paywall';
import {reconcilePayment} from '../../../../lib/payment-access';
import {isSiteLocale} from '../../../../lib/locales';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите для оплаты.'},401);
 if(!billingEnabled())return json({error:'Приём платежей ещё не подключён. Первые 20 постов остаются бесплатными.'},503);
 try{
  const raw=await request.text();if(raw.length>1024)return json({error:'Некорректный запрос.'},400);
  const {searchId,locale}=JSON.parse(raw),store=searchStore(),search=await store.get(String(searchId),user.userId);
  if(!search)return json({error:'Поиск не найден.'},404);
  if(search.status!=='complete')return json({error:'Дождитесь завершения поиска.'},409);
  if(await reconcilePayment(store,search.id,user.userId))return json({unlocked:true});
  if((await store.counts(search.id)).matching<=20)return json({error:'Вся подходящая выдача уже доступна бесплатно.'},409);
  const previous=await store.checkout(search.id,user.userId);
  if(previous){const session=await stripeRequest('/checkout/sessions/'+encodeURIComponent(previous.session_id));const url=checkoutUrl(session.url);if(session.status==='open'&&url)return json({url});}
  const session=await createStripeCheckout(search.id,user.userId,search.role,new URL(request.url).origin,previous?.session_id,isSiteLocale(locale)?locale:undefined);
  await store.saveCheckout(session.id,search.id,user.userId);return json({url:session.url});
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось открыть оплату.'},502);}
}
