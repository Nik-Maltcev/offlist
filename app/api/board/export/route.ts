import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../chatgpt-auth';
import {BoardStore} from '../../../../lib/board-store';
import {toCsv} from '../../../../lib/csv';
import {translate} from '../../../../lib/i18n';
import {isSiteLocale,type Locale} from '../../../../lib/locales';
import {sourceLabel} from '../../../../lib/post-source';
import {isSearchMode,type SearchMode} from '../../../../lib/freelance';
import type {BoardStatus} from '../../../../lib/board';
export const dynamic='force-dynamic';
const STATUS_RU:Record<BoardStatus,string>={new:'Новый',saved:'Сохранено',applied:'Написал',rejected:'Отказ',archived:'Архив'};
export async function GET(request:Request){
 const user=await getChatGPTUser();if(!user)return new Response('Sign in required',{status:401,headers:{'Cache-Control':'no-store'}});
 const param=new URL(request.url).searchParams.get('locale');
 const locale:Locale=isSiteLocale(param)?param:'en-ca';
 const m=new URL(request.url).searchParams.get('mode');
 const mode:SearchMode=isSearchMode(m)?m:'jobs';
 const t=(v:string)=>translate(locale,v);
 try{
  if(!env.DB)throw new Error('Storage unavailable');
  const items=await new BoardStore(env.DB).list(user.userId,mode);
  const headers=[t('Автор'),t('Роль'),t('Источник'),t('Статус'),t('Заметка'),t('Приоритет'),t('Ссылка'),t('Дата')];
  const rows=items.map(i=>[
   i.post.author??'',i.role??'',sourceLabel(i.source),t(STATUS_RU[i.status]??i.status),i.note??'',String(i.priority??0),i.post.url??'',i.postedAt?new Date(i.postedAt).toISOString().slice(0,10):''
  ]);
  const stamp=new Date().toISOString().slice(0,10);
  return new Response(toCsv(headers,rows),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="offlist-board-'+stamp+'.csv"','Cache-Control':'no-store'}});
 }catch(e){return new Response(e instanceof Error?e.message:'Export failed',{status:502,headers:{'Cache-Control':'no-store'}});}
}