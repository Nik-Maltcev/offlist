import {getChatGPTUser} from '../../../chatgpt-auth';
import {searchStore} from '../../../../db/searches';
import {reconcilePayment} from '../../../../lib/payment-access';
import {siteOrigin} from '../../../../lib/locales';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите для проверки покупки.'},401);
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Запрос отклонён.'},403);
 try{const raw=await request.text();if(raw.length>1024)return json({error:'Некорректный запрос.'},400);
  const {searchId,sessionId}=JSON.parse(raw),store=searchStore();
  if(!await store.get(String(searchId),user.userId))return json({error:'Поиск не найден.'},404);
  return json({paid:await reconcilePayment(store,String(searchId),user.userId,typeof sessionId==='string'?sessionId:undefined)});
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось проверить покупку.'},502);}
}
