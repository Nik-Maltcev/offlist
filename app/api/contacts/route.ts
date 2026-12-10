import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {searchStore} from '../../../db/searches';
import {ContactStore} from '../../../lib/contact-store';
import {contactLookup} from '../../../lib/contact-service';
import {profileUrl,type ContactProvider} from '../../../lib/contacts';
import {siteOrigin} from '../../../lib/locales';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const contactHits=new Map<string,number[]>();
const FREE_CONTACT_DAILY_LIMIT=2;
const PAID_CONTACT_HOURLY_LIMIT=30;
function allowContactStart(userId:string,paid:boolean,now=Date.now()):boolean{
 const windowMs=paid?3600000:86400000;
 const limit=paid?PAID_CONTACT_HOURLY_LIMIT:FREE_CONTACT_DAILY_LIMIT;
 if(contactHits.size>1000){
  for(const [k,v] of contactHits){const f=v.filter(t=>now-t<86400000);if(f.length)contactHits.set(k,f);else contactHits.delete(k);}
 }
 const recent=(contactHits.get(userId)||[]).filter(t=>now-t<windowMs);
 if(recent.length>=limit){contactHits.set(userId,recent);return false;}
 recent.push(now);
 contactHits.set(userId,recent);
 return true;
}
async function handle(request:Request,start:boolean){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите для поиска контактов.'},401);
 const origin=request.headers.get('Origin');
 if(start&&origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Запрос отклонён.'},403);
 try{
  const raw=start?await request.text():null;if(raw&&raw.length>1024)return json({error:'Некорректный запрос.'},400);
  const input=start?JSON.parse(raw||'{}'):Object.fromEntries(new URL(request.url).searchParams);
  const {searchId,postId}=input,provider=input.provider as ContactProvider;
  if(typeof searchId!=='string'||searchId.length>100||typeof postId!=='string'||postId.length>500||!['apify','fullenrich'].includes(provider))return json({error:'Некорректный запрос.'},400);
  const searches=searchStore();
  const visiblePost=await searches.contactPost(searchId,user.userId,postId);
  if(!visiblePost)return json({error:'Пост недоступен.'},404);
  const url=profileUrl(visiblePost.profileUrl);if(!url)return json({error:'У автора нет ссылки на личный профиль LinkedIn.'},400);
  if(start){
   const isPaid=await searches.paid(searchId,user.userId)||await searches.hasAnyActivePass(user.userId);
   if(!allowContactStart(user.userId,isPaid)){
    return json({error:isPaid?'Contact lookup hourly limit reached. Please try again later.':'Free accounts include up to 2 contact lookups per day. Upgrade to a search pass for more.'},isPaid?429:402);
   }
  }
  const store=new ContactStore(env.DB!),result=await contactLookup(store,url,provider,start);
  return json({result,fullenrichReady:Boolean(process.env.FULLENRICH_API_KEY)});
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось найти контакт.'},502);}
}
export const GET=(request:Request)=>handle(request,false);
export const POST=(request:Request)=>handle(request,true);
