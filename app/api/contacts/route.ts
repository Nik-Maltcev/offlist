import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {searchStore} from '../../../db/searches';
import {ContactStore} from '../../../lib/contact-store';
import {contactLookup} from '../../../lib/contact-service';
import {profileUrl,type ContactProvider} from '../../../lib/contacts';
import {siteOrigin} from '../../../lib/locales';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function handle(request:Request,start:boolean){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите для поиска контактов.'},401);
 const origin=request.headers.get('Origin');
 if(start&&origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Запрос отклонён.'},403);
 try{
  const raw=start?await request.text():null;if(raw&&raw.length>1024)return json({error:'Некорректный запрос.'},400);
  const input=start?JSON.parse(raw||'{}'):Object.fromEntries(new URL(request.url).searchParams);
  const {searchId,postId}=input,provider=input.provider as ContactProvider;
  if(typeof searchId!=='string'||searchId.length>100||typeof postId!=='string'||postId.length>500||!['apify','fullenrich'].includes(provider))return json({error:'Некорректный запрос.'},400);
  const visiblePost=await searchStore().contactPost(searchId,user.userId,postId);
  if(!visiblePost)return json({error:'Пост недоступен.'},404);
  const url=profileUrl(visiblePost.profileUrl);if(!url)return json({error:'У автора нет ссылки на личный профиль LinkedIn.'},400);
  const store=new ContactStore(env.DB!),result=await contactLookup(store,url,provider,start);
  return json({result,fullenrichReady:Boolean(process.env.FULLENRICH_API_KEY)});
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось найти контакт.'},502);}
}
export const GET=(request:Request)=>handle(request,false);
export const POST=(request:Request)=>handle(request,true);
