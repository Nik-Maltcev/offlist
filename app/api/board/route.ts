import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {BoardStore,type NewBoardItem} from '../../../lib/board-store';
import {accessStore} from '../../../db/access';
import {PAID_BOARD_CAP} from '../../../lib/plans';
import {isSearchMode,type SearchMode} from '../../../lib/freelance';
import {isBoardStatus,type BoardFilters,type BoardSort} from '../../../lib/board';
import {siteOrigin} from '../../../lib/locales';
import {billingEnabled} from '../../../lib/paywall';
import {postSource} from '../../../lib/post-source';
import {safeLinkedInUrl,type Post} from '../../../lib/posts';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
function store(){if(!env.DB)throw new Error('Хранилище пока недоступно. Повторите позже.');return new BoardStore(env.DB);}
const SORTS:BoardSort[]=['manual','fresh','signals','status'];
function cleanFilters(v:any):BoardFilters{
 const f=v&&typeof v==='object'?v:{};
 return {status:isBoardStatus(f.status)?f.status:'all',source:f.source==='all'?'all':postSource(f.source),role:typeof f.role==='string'?f.role.slice(0,120):'',query:typeof f.query==='string'?f.query.slice(0,200):'',sort:SORTS.includes(f.sort)?f.sort:'manual'};
}
function httpsUrl(v:unknown){try{const u=new URL(String(v??''));return u.protocol==='https:'?u.href:'';}catch{return '';}}
export async function GET(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в аккаунт Offlist, чтобы открыть личный кабинет.'},401);
 try{const s=store(),access=accessStore(),url=new URL(request.url),m=url.searchParams.get('mode');
  const mode:SearchMode=isSearchMode(m)?m:'jobs';
  const ent=await access.entitlement(user.userId,mode,billingEnabled());
  if(ent.plan==='free'&&!ent.expired)return json({items:[],views:[],access:ent,mode});
  const collectLimit=ent.canCollect?Math.max(0,PAID_BOARD_CAP-await access.boardCount(user.userId,mode)):0;
  if(url.searchParams.get('seed')!=='0')await s.seed(user.userId,collectLimit,mode);
  const items=await s.list(user.userId,mode),views=await s.listViews(user.userId,mode);
  return json({items,views,access:ent,mode});
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось загрузить кабинет.'},502);}
}
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите в аккаунт Offlist.'},401);
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Запрос отклонён.'},403);
 try{
  const raw=await request.text();if(raw.length>65536)return json({error:'Слишком большой запрос.'},400);
  const b=JSON.parse(raw||'{}'),s=store(),action=String(b.action??'');
  const mode:SearchMode=isSearchMode(b.mode)?b.mode:'jobs';
  const ent=await accessStore().entitlement(user.userId,mode,billingEnabled());
  if(ent.plan==='free'&&!ent.expired)return json({error:'Доска доступна после покупки пропуска.'},403);
  const postId=typeof b.postId==='string'&&b.postId.length<=500?b.postId:'';
  const ids=Array.isArray(b.postIds)?b.postIds.filter((x:unknown):x is string=>typeof x==='string'&&x.length<=500).slice(0,600):[];
  if(action==='status'){if(!postId||!isBoardStatus(b.status))return json({error:'Некорректный запрос.'},400);await s.setStatus(user.userId,postId,b.status);return json({ok:true});}
  if(action==='note'){if(!postId||typeof b.note!=='string'||b.note.length>2000)return json({error:'Некорректный запрос.'},400);await s.setNote(user.userId,postId,b.note);return json({ok:true});}
  if(action==='priority'){if(!postId||!Number.isSafeInteger(b.priority)||b.priority<0||b.priority>100000)return json({error:'Некорректный запрос.'},400);await s.setPriority(user.userId,postId,b.priority);return json({ok:true});}
  if(action==='bulk'){if(!ids.length||!isBoardStatus(b.status))return json({error:'Некорректный запрос.'},400);await s.bulkStatus(user.userId,ids,b.status);return json({ok:true});}
  if(action==='remove'){if(!ids.length)return json({error:'Некорректный запрос.'},400);await s.remove(user.userId,ids);return json({ok:true});}
  if(action==='reorder'){const order=Array.isArray(b.orderedIds)?b.orderedIds.filter((x:unknown):x is string=>typeof x==='string'&&x.length<=500).slice(0,600):[];if(!order.length)return json({error:'Некорректный запрос.'},400);await s.reorder(user.userId,order);return json({ok:true});}
  if(action==='add'){
   if(!postId)return json({error:'Некорректный запрос.'},400);const p=b.post&&typeof b.post==='object'?b.post:{};
   const text=String(p.text??'').slice(0,8000);if(!text.trim())return json({error:'Добавьте текст вакансии.'},400);
   const post:Post={id:postId,text,author:String(p.author??'').slice(0,200)||'Автор не указан',headline:String(p.headline??'').slice(0,300),url:httpsUrl(p.url),profileUrl:safeLinkedInUrl(p.profileUrl),postedAt:typeof p.postedAt==='number'&&Number.isFinite(p.postedAt)?p.postedAt:null,source:postSource(b.source??p.source),demo:false};
   const item:NewBoardItem={postId,post,role:typeof b.role==='string'?b.role.slice(0,120):'',source:postSource(b.source??p.source),searchId:typeof b.searchId==='string'?b.searchId.slice(0,100):'',mode,status:isBoardStatus(b.status)?b.status:'new',note:typeof b.note==='string'?b.note.slice(0,2000):'',priority:Number.isSafeInteger(b.priority)?b.priority:0,isHiring:b.isHiring===true,score:Number.isSafeInteger(b.score)?b.score:0,postedAt:post.postedAt??0,manual:b.manual===true,firstSeenAt:Number.isSafeInteger(b.firstSeenAt)?b.firstSeenAt:undefined};
   await s.add(user.userId,item);return json({ok:true,postId});
  }
  if(action==='saveView'){const name=typeof b.name==='string'?b.name.trim().slice(0,80):'';if(!name)return json({error:'Введите название вида.'},400);const id=crypto.randomUUID(),filters=cleanFilters(b.filters);await s.saveView(user.userId,id,name,filters,mode);return json({ok:true,view:{id,name,filters,createdAt:Date.now()}});}
  if(action==='deleteView'){if(typeof b.id!=='string'||b.id.length>100)return json({error:'Некорректный запрос.'},400);await s.deleteView(user.userId,b.id);return json({ok:true});}
  return json({error:'Неизвестное действие.'},400);
 }catch(e){return json({error:e instanceof Error?e.message:'Не удалось сохранить изменение.'},502);}
}