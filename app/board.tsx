'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Search,Radar as RadarIcon,ArrowUpRight,X,Check,ArrowRight,BriefcaseBusiness,Plus,Trash2,Archive,GripVertical,Undo2,Inbox,Send,Bookmark,Ban,Save,Filter,StickyNote,Star,CreditCard,Lock,Download} from 'lucide-react';
import {BrandScope} from '../components/brand-mark';
import {translate} from '../lib/i18n';
import {localeInfo,type Locale} from '../lib/locales';
import {plansFor} from '../lib/plans';
import {boardSegment,searchSegment,type SearchMode} from '../lib/freelance';
import {LanguageSwitch} from '../components/language-switch';
import {AccountMenu} from '../components/account-menu';
import {AuthorContact} from '../components/author-contact';
import {sourceLabel,type PostSource} from '../lib/post-source';
import {filterBoard,sortBoard,countByStatus,boardRoles,defaultBoardFilters,BOARD_STATUSES,type BoardItem,type BoardFilters,type BoardStatus,type BoardView,type BoardSort} from '../lib/board';
import type {Post} from '../lib/posts';

const STATUS_META:Record<BoardStatus,{label:string;icon:any;cls:string}>={
 new:{label:'Новый',icon:Inbox,cls:'st-new'},
 saved:{label:'Сохранено',icon:Bookmark,cls:'st-saved'},
 applied:{label:'Написал',icon:Send,cls:'st-applied'},
 rejected:{label:'Отказ',icon:Ban,cls:'st-rejected'},
 archived:{label:'Архив',icon:Archive,cls:'st-archived'},
};
const SOURCE_GLYPH:Record<PostSource,string>={linkedin:'in',reddit:'r/',threads:'@'};
function arrayMove<T>(arr:T[],from:number,to:number){const a=[...arr];const [x]=a.splice(from,1);a.splice(to,0,x);return a;}
type Access={plan:string;expiresAt:number;rolesAllowed:number;roleScope:string[];canCollect:boolean;freeRemaining:number;expired:boolean;billingReady:boolean;grantId:string};
const FREE_ACCESS:Access={plan:'free',expiresAt:0,rolesAllowed:0,roleScope:[],canCollect:false,freeRemaining:0,expired:false,billingReady:false,grantId:''};

export default function Board({locale='en-ca',mode='jobs'}:{locale?:Locale;mode?:SearchMode}){
 const t=(v:string)=>translate(locale,v);const ui=localeInfo[locale];
 const seg=boardSegment(mode),searchSeg=searchSegment(mode);
 const plans=plansFor(mode);
 const boardName=mode==='hr'?t('Кандидаты'):mode==='freelance'?t('Задачи'):t('Мои вакансии');
 const addLabel=mode==='hr'?t('Добавить кандидата'):mode==='freelance'?t('Добавить задачу'):t('Добавить вакансию');
 const hiringTag=mode==='hr'?t('Ищет работу'):t('Найм');
 const drawerHiringTag=mode==='hr'?t('Открыт к предложениям'):t('Найм по выбранной профессии');
 const [items,setItems]=useState<BoardItem[]>([]),[views,setViews]=useState<BoardView[]>([]),[filters,setFilters]=useState<BoardFilters>(defaultBoardFilters);
 const [selected,setSelected]=useState<Set<string>>(new Set()),[drawer,setDrawer]=useState<string|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[limit,setLimit]=useState(40);
 const [toast,setToast]=useState<{msg:string;undo?:()=>void}|null>(null),[manual,setManual]=useState(false),[savingView,setSavingView]=useState(false),[viewName,setViewName]=useState('');
 const [access,setAccess]=useState<Access>(FREE_ACCESS),[dragId,setDragId]=useState<string|null>(null),[overId,setOverId]=useState<string|null>(null),[noteDraft,setNoteDraft]=useState('');
 const [upgrade,setUpgrade]=useState(false),[upgradePlan,setUpgradePlan]=useState<'week'|'month'>('week'),[upgradeRoles,setUpgradeRoles]=useState<string[]>(['']),[paying,setPaying]=useState(false),[renewing,setRenewing]=useState(true),[cancelling,setCancelling]=useState(false);
 const [form,setForm]=useState({role:'',author:'',url:'',text:'',source:'linkedin' as PostSource,note:''});
 const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const drawerRef=useRef<HTMLElement|null>(null);

 useEffect(()=>{void (async()=>{
  try{const res=await fetch('/api/board?mode='+mode);
   if(res.status===401){window.location.assign('/auth?return_to='+encodeURIComponent(window.location.pathname+window.location.search));return;}
   const d=await res.json();if(!res.ok)throw new Error(d.error||t('Не удалось загрузить кабинет.'));
   let acc:Access=d.access??FREE_ACCESS;
   setItems(d.items??[]);setViews(d.views??[]);setAccess(acc);
   const params=new URLSearchParams(window.location.search),passId=params.get('pass'),subId=params.get('sub'),backSearch=params.get('search');
   if(passId||subId){
    window.history.replaceState({},'',window.location.pathname);
    if(params.get('payment')==='cancelled')notify(t('Оплата отменена. Пропуск не активирован.'));
    else{
     const cr=await fetch(passId?'/api/billing/pass':'/api/billing/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(passId?{action:'confirm',passId}:{action:'confirm',grantId:subId})});
     const cd=await cr.json().catch(()=>({}));
     if(cd.active){
      if(backSearch){window.location.assign('/'+locale+searchSeg+'?search='+encodeURIComponent(backSearch));return;}
      notify(passId?t('Пропуск активирован! Новые посты снова собираются.'):t('Подписка активирована! Обновления приходят каждую неделю.'));
      const r2=await fetch('/api/board?mode='+mode),d2=await r2.json().catch(()=>({}));
      if(r2.ok){acc=d2.access??acc;setItems(d2.items??[]);setViews(d2.views??[]);setAccess(acc);}
     }else notify(t('Платёж пока не подтверждён. Если вы оплатили, обновите страницу через минуту.'));
    }
   }
   if(acc.plan==='month'&&acc.grantId)void syncSub(acc.grantId);
  }catch(e){setError(e instanceof Error?e.message:t('Не удалось загрузить кабинет.'));}finally{setLoading(false);}
 })();},[]);
 useEffect(()=>{function onKey(e:KeyboardEvent){if(e.key==='Escape'){setDrawer(null);setManual(false);setSavingView(false);if(!paying)setUpgrade(false);}}window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[paying]);
 useEffect(()=>()=>{if(toastTimer.current)clearTimeout(toastTimer.current);},[]);
 useEffect(()=>{const it=items.find(i=>i.postId===drawer);setNoteDraft(it?.note??'');},[drawer]);
 useEffect(()=>{
  const aside=drawerRef.current;if(!drawer||!aside)return;
  const box:HTMLElement=aside;
  const prevOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  box.querySelector<HTMLButtonElement>('button.close')?.focus();
  function trap(e:KeyboardEvent){
   if(e.key!=='Tab')return;
   const nodes=Array.from(box.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(el=>el.getClientRects().length>0);
   if(!nodes.length)return;
   const first=nodes[0],last=nodes[nodes.length-1],active=document.activeElement;
   if(e.shiftKey&&(active===first||!box.contains(active))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(active===last||!box.contains(active))){e.preventDefault();first.focus();}
  }
  document.addEventListener('keydown',trap);
  return()=>{document.removeEventListener('keydown',trap);document.body.style.overflow=prevOverflow;};
 },[drawer]);
 useEffect(()=>{setLimit(40);},[filters]);

 const roles=useMemo(()=>boardRoles(items),[items]);
 const counts=useMemo(()=>countByStatus(items),[items]);
 const visible=useMemo(()=>sortBoard(filterBoard(items,filters),filters.sort),[items,filters]);
 const shown=visible.slice(0,limit);
 const drawerItem=items.find(i=>i.postId===drawer)??null;
 const allVisibleSelected=visible.length>0&&visible.every(i=>selected.has(i.postId));

 function notify(msg:string,undo?:()=>void){setToast({msg,undo});if(toastTimer.current)clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(null),6500);}
 async function api(body:Record<string,unknown>){const res=await fetch('/api/board',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,mode})});const d=await res.json().catch(()=>({}));if(!res.ok)throw new Error(d.error||t('Не удалось сохранить изменение.'));return d;}
 function fail(e:unknown){setError(e instanceof Error?e.message:t('Не удалось сохранить изменение.'));}

 function changeStatus(postId:string,status:BoardStatus){
  const prev=items.find(i=>i.postId===postId)?.status;
  setItems(list=>list.map(i=>i.postId===postId?{...i,status,updatedAt:Date.now()}:i));
  void api({action:'status',postId,status}).catch(e=>{setItems(list=>list.map(i=>i.postId===postId?{...i,status:prev??i.status}:i));fail(e);});
 }
 function changePriority(postId:string,delta:number){
  const it=items.find(i=>i.postId===postId);if(!it)return;const priority=Math.max(0,it.priority+delta);
  setItems(list=>list.map(i=>i.postId===postId?{...i,priority}:i));
  void api({action:'priority',postId,priority}).catch(fail);
 }
 function saveNote(postId:string,note:string){setItems(list=>list.map(i=>i.postId===postId?{...i,note}:i));void api({action:'note',postId,note}).catch(fail);}
 function bulkStatus(status:BoardStatus){
  const ids=[...selected];if(!ids.length)return;const prev=new Map(items.filter(i=>selected.has(i.postId)).map(i=>[i.postId,i.status]));
  setItems(list=>list.map(i=>selected.has(i.postId)?{...i,status,updatedAt:Date.now()}:i));setSelected(new Set());
  notify(t('Статус обновлён: ')+ids.length+t(' записей.'));
  void api({action:'bulk',postIds:ids,status}).catch(e=>{setItems(list=>list.map(i=>prev.has(i.postId)?{...i,status:prev.get(i.postId)!}:i));fail(e);});
 }
 function removePosts(ids:string[]){
  const removed=items.filter(i=>ids.includes(i.postId));if(!removed.length)return;
  setItems(list=>list.filter(i=>!ids.includes(i.postId)));setSelected(new Set());if(drawer&&ids.includes(drawer))setDrawer(null);
  const restore=()=>setItems(list=>{const have=new Set(list.map(i=>i.postId));return [...removed.filter(r=>!have.has(r.postId)),...list];});
  const undo=()=>{restore();void Promise.all(removed.map(r=>api({action:'add',postId:r.postId,post:r.post,role:r.role,source:r.source,searchId:r.searchId,status:r.status,note:r.note,priority:r.priority,isHiring:r.isHiring,score:r.score,postedAt:r.postedAt,manual:r.manual,firstSeenAt:r.firstSeenAt}))).catch(fail);};
  notify(t('Удалено: ')+removed.length+'. ',undo);
  void api({action:'remove',postIds:ids}).catch(e=>{restore();setToast(null);fail(e);});
 }
 function onDrop(targetId:string){
  if(!dragId||dragId===targetId){setDragId(null);setOverId(null);return;}
  const visibleIds=visible.map(i=>i.postId),from=visibleIds.indexOf(dragId),to=visibleIds.indexOf(targetId);
  if(from<0||to<0){setDragId(null);setOverId(null);return;}
  const newVisible=arrayMove(visibleIds,from,to),rest=sortBoard(items,'manual').map(i=>i.postId).filter(id=>!newVisible.includes(id)),full=[...newVisible,...rest];
  const prio=new Map(full.map((id,i)=>[id,full.length-i]));
  setItems(list=>list.map(i=>({...i,priority:prio.get(i.postId)??i.priority})));setFilters(f=>({...f,sort:'manual'}));setDragId(null);setOverId(null);
  void api({action:'reorder',orderedIds:full}).catch(fail);
 }
 function toggleSelect(postId:string){setSelected(s=>{const n=new Set(s);if(n.has(postId))n.delete(postId);else n.add(postId);return n;});}
 function toggleAll(){setSelected(allVisibleSelected?new Set():new Set(visible.map(i=>i.postId)));}
 function submitManual(){
  if(!form.text.trim()){setError(t('Добавьте текст поста.'));return;}
  const postId='manual-'+crypto.randomUUID(),now=Date.now();
  const post:Post={id:postId,text:form.text.trim(),author:form.author.trim()||t('Автор не указан'),headline:'',url:form.url.trim(),profileUrl:'',postedAt:now,source:form.source,demo:false};
  const item:BoardItem={postId,status:'new',note:form.note,priority:items.length+1,role:form.role.trim()||t('Без роли'),source:form.source,searchId:'',mode,isHiring:false,score:0,postedAt:now,firstSeenAt:now,updatedAt:now,manual:true,post};
  setItems(list=>[item,...list]);setManual(false);setForm({role:'',author:'',url:'',text:'',source:'linkedin',note:''});notify(t('Добавлено на доску.'));
  void api({action:'add',postId,post,role:item.role,source:item.source,note:item.note,status:'new',priority:item.priority,manual:true,postedAt:now}).catch(e=>{setItems(list=>list.filter(i=>i.postId!==postId));fail(e);});
 }
 function saveCurrentView(){const name=viewName.trim();if(!name)return;void api({action:'saveView',name,filters}).then(d=>{setViews(v=>[d.view,...v]);setSavingView(false);setViewName('');notify(t('Вид сохранён.'));}).catch(fail);}
 function applyView(v:BoardView){setFilters(v.filters);setSelected(new Set());}
 function deleteView(id:string){setViews(v=>v.filter(x=>x.id!==id));void api({action:'deleteView',id}).catch(fail);}
 function openUpgrade(){setUpgradePlan(access.plan==='month'?'month':'week');setUpgradeRoles(access.roleScope.length?access.roleScope:[roles[0]||'']);setUpgrade(true);setError('');}
 function setRoleAt(i:number,v:string){setUpgradeRoles(r=>r.map((x,j)=>j===i?v:x));}
 function addRole(){setUpgradeRoles(r=>r.length<2?[...r,'']:r);}
 function removeRole(i:number){setUpgradeRoles(r=>r.length>1?r.filter((_,j)=>j!==i):r);}
 async function startCheckout(){
  const list=upgradeRoles.map(r=>r.trim()).filter(Boolean);
  if(!list.length){setError(t('Укажите роль для пропуска.'));return;}
  setPaying(true);setError('');
  try{
   const week=upgradePlan==='week';
   const body=week?{action:'checkout',plan:'week',role:list[0],locale,mode}:{action:'checkout',plan:'month',roles:list.slice(0,2),locale,mode};
   const res=await fetch(week?'/api/billing/pass':'/api/billing/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   const d=await res.json().catch(()=>({}));
   if(!res.ok||typeof d.url!=='string')throw new Error(d.error||t('Не удалось начать оплату.'));
   window.location.assign(d.url);
  }catch(e){setPaying(false);setError(e instanceof Error?e.message:t('Не удалось начать оплату.'));}
 }
 async function syncSub(grantId:string){
  try{const res=await fetch('/api/billing/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'sync',grantId})});const d=await res.json().catch(()=>({}));
   if(res.ok){setRenewing(d.renewing!==false);if(typeof d.expiresAt==='number')setAccess(a=>({...a,expiresAt:d.expiresAt}));}
  }catch{}
 }
 async function cancelSub(){
  if(!access.grantId)return;setCancelling(true);setError('');
  try{
   const res=await fetch('/api/billing/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'cancel',grantId:access.grantId,reason:'Cancelled by user'})});
   const d=await res.json().catch(()=>({}));if(!res.ok)throw new Error(d.error||t('Не удалось отменить подписку.'));
   setRenewing(false);notify(t('Автопродление отменено. Доступ сохранится до конца оплаченного периода.'));
  }catch(e){setError(e instanceof Error?e.message:t('Не удалось отменить подписку.'));}finally{setCancelling(false);}
 }
 const fmtDate=(ms:number)=>ms?new Date(ms).toLocaleDateString(ui.lang,{day:'numeric',month:'short'}):t('Дата неизвестна');
 const paid=access.plan==='single'||access.plan==='week'||access.plan==='month';
 const noBoard=access.plan==='free'&&!access.expired;
 const locked=access.expired||noBoard;
 const planLabel=access.expired?t('Пропуск истёк'):access.plan==='single'?(locale==='ru'?'Разовый поиск':'Single Search'):access.plan==='week'?t('Недельный пропуск'):access.plan==='month'?t('Месячная подписка'):t('Доска не открыта');
 const planMessage=access.expired?t('Пропуск истёк: новые посты не собираются, а выдача поиска снова ограничена 20 постами. Данные сохранены — отмечайте статусы и ведите заметки.'):paid?t('Пропуск открывает полную выдачу поисков по его ролям и собирает новые посты на эту доску.'):t('Доска открывается после покупки пропуска. В поиске первые 20 постов бесплатно после входа.');
 const showUpgrade=access.billingReady&&access.plan!=='month';
 const upgradeLabel=access.expired||paid?t('Продлить пропуск'):t('Купить пропуск');

 return <div className="app-shell lk">
  <div className="main"><header className="topbar"><a className="brand" href={'/'+locale}><BrandScope className="brand-scope"/>ff<span>list</span></a><span><b>{boardName}</b></span><div className="topbar-tools"><AccountMenu locale={locale}/><LanguageSwitch locale={locale} section={seg}/></div></header>
  <main>
   <section className="lk-hero"><div className="lk-hero-top"><div><div className="eyebrow">{t('ЛИЧНЫЙ КАБИНЕТ')}</div><h1>{mode==='jobs'?<>{t('Мои')} <em>{t('вакансии')}</em></>:<em>{boardName}</em>}</h1><p>{t('Доска ваших находок: отмечайте статусы, ведите заметки и возвращайтесь к ним неделя за неделей — без дублей.')}</p></div><div className="lk-hero-actions"><a className="secondary" href={'/'+locale+searchSeg}><Search size={16}/>{t('Запустить поиск')}</a>{!noBoard&&<button className="primary" type="button" onClick={()=>{setManual(true);setError('');}}><Plus size={16}/>{addLabel}</button>}</div></div>
    <div className="lk-plan"><div className="lk-plan-row"><span className={'lk-plan-badge'+(locked?' muted':'')}>{locked?<Lock size={14}/>:<RadarIcon size={14}/>}{planLabel}</span>{paid&&access.expiresAt>0&&<span className="lk-plan-expiry">{t('Действует до')} {fmtDate(access.expiresAt)}</span>}{showUpgrade&&<button type="button" className="primary lk-plan-cta" onClick={openUpgrade}><CreditCard size={16}/>{upgradeLabel}</button>}{!access.billingReady&&!paid&&<span className="lk-plan-expiry">{t('Оплата пока недоступна')}</span>}</div><p>{planMessage}</p>{paid&&access.roleScope.length>0&&<p className="lk-plan-roles"><BriefcaseBusiness size={12}/>{access.roleScope.join(' · ')}</p>}{access.plan==='month'&&!access.expired&&<div className="lk-plan-row lk-sub-row"><span className="lk-plan-expiry">{renewing?t('Автопродление включено'):t('Автопродление отключено')}</span>{renewing&&<button type="button" className="text-button lk-cancel-sub" onClick={()=>void cancelSub()} disabled={cancelling}>{cancelling?t('Проверяем…'):t('Отменить подписку')}</button>}</div>}</div>
   </section>
   {error&&<p role="alert" className="error lk-error">{t(error)}<button type="button" onClick={()=>setError('')} aria-label={t('Закрыть')}><X size={14}/></button></p>}
   {noBoard?<section className="lk-gate"><div className="lk-gate-card"><Lock size={22}/><h2>{t('Доска доступна после покупки')}</h2><p>{t('Пропуск открывает эту доску и полную выдачу поиска по выбранным профессиям. Первые 20 постов в поиске — бесплатно после входа.')}</p><div className="lk-gate-actions">{access.billingReady?<button type="button" className="primary" onClick={openUpgrade}><CreditCard size={16}/>{t('Купить пропуск')}</button>:<span className="lk-plan-expiry">{t('Оплата пока недоступна')}</span>}<a className="secondary" href={'/'+locale+searchSeg}><Search size={16}/>{t('Запустить поиск')}</a></div></div></section>:<>
   <section className="lk-stats" role="tablist" aria-label={t('Статусы')}>
    <button type="button" role="tab" aria-selected={filters.status==='all'} className={'lk-chip'+(filters.status==='all'?' active':'')} onClick={()=>setFilters(f=>({...f,status:'all'}))}>{t('Все активные')}<b>{counts.active}</b></button>
    {BOARD_STATUSES.map(s=>{const M=STATUS_META[s];return <button type="button" role="tab" key={s} aria-selected={filters.status===s} className={'lk-chip '+M.cls+(filters.status===s?' active':'')} onClick={()=>setFilters(f=>({...f,status:s}))}>{t(M.label)}<b>{counts[s]}</b></button>;})}
   </section>
   <section className="lk-toolbar">
    <div className="lk-search"><Search size={16}/><input value={filters.query} onChange={e=>setFilters(f=>({...f,query:e.target.value}))} placeholder={t('Поиск по доске: текст, автор, заметка…')} aria-label={t('Поиск по доске')}/>{filters.query&&<button type="button" onClick={()=>setFilters(f=>({...f,query:''}))} aria-label={t('Очистить')}><X size={14}/></button>}</div>
    <label className="lk-filter"><span>{t('Источник')}</span><select value={filters.source} onChange={e=>setFilters(f=>({...f,source:e.target.value as BoardFilters['source']}))}><option value="all">{t('Все')}</option><option value="linkedin">LinkedIn</option><option value="reddit">Reddit</option><option value="threads">Threads</option></select></label>
    <label className="lk-filter"><span>{t('Роль')}</span><select value={filters.role} onChange={e=>setFilters(f=>({...f,role:e.target.value}))}><option value="">{t('Все роли')}</option>{roles.map(r=><option key={r} value={r}>{r}</option>)}</select></label>
    <label className="lk-filter"><span>{t('Сортировка')}</span><select value={filters.sort} onChange={e=>setFilters(f=>({...f,sort:e.target.value as BoardSort}))}><option value="manual">{t('Мой порядок')}</option><option value="fresh">{t('Сначала свежие')}</option><option value="signals">{t('По признакам найма')}</option><option value="status">{t('По статусу')}</option></select></label>
   </section>
   <div className="lk-views"><span className="lk-views-label"><Filter size={14}/>{t('Виды')}</span>{views.map(v=><span className="lk-view-chip" key={v.id}><button type="button" onClick={()=>applyView(v)}>{v.name}</button><button type="button" className="lk-view-x" onClick={()=>deleteView(v.id)} aria-label={t('Удалить вид')}><X size={12}/></button></span>)}<button type="button" className="text-button" onClick={()=>setSavingView(s=>!s)}><Save size={14}/>{t('Сохранить вид')}</button>{savingView&&<span className="lk-view-save"><input value={viewName} onChange={e=>setViewName(e.target.value)} maxLength={80} placeholder={t('Название вида')} aria-label={t('Название вида')} onKeyDown={e=>{if(e.key==='Enter')saveCurrentView();}}/><button type="button" className="primary" onClick={saveCurrentView}>{t('ОК')}</button></span>}</div>
   {selected.size>0&&<div className="lk-bulk"><span className="lk-bulk-count"><Check size={14}/>{t('Выбрано: ')+selected.size}</span><div className="lk-bulk-actions">{BOARD_STATUSES.map(s=><button type="button" key={s} className={'lk-bulk-btn '+STATUS_META[s].cls} onClick={()=>bulkStatus(s)}>{t(STATUS_META[s].label)}</button>)}<button type="button" className="lk-danger" onClick={()=>removePosts([...selected])}><Trash2 size={14}/>{t('Удалить')}</button><button type="button" className="text-button" onClick={()=>setSelected(new Set())}>{t('Снять выделение')}</button></div></div>}
   <section className="lk-list">
    <div className="lk-list-head"><label className="lk-check"><input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} disabled={!visible.length} aria-label={t('Выбрать все')}/></label><h2>{t('На доске')} <span>{visible.length}</span></h2><span className="lk-hint">{filters.sort==='manual'?t('Перетаскивайте карточки, чтобы расставить приоритеты'):t('Выберите «Мой порядок», чтобы перетаскивать карточки')}</span><a className="text-button lk-csv" href={'/api/board/export?locale='+locale+'&mode='+mode} download><Download size={14}/>{t('Скачать CSV')}</a></div>
    {loading?<div className="lk-cards">{[0,1,2,3].map(i=><div className="lk-skel" key={i}/>)}</div>:visible.length?<div className="lk-cards">{shown.map(i=>{const M=STATUS_META[i.status];return <article key={i.postId} className={'lk-card '+M.cls+(selected.has(i.postId)?' selected':'')+(overId===i.postId&&dragId?' drag-over':'')+(dragId===i.postId?' dragging':'')} draggable onDragStart={()=>setDragId(i.postId)} onDragEnd={()=>{setDragId(null);setOverId(null);}} onDragOver={e=>{e.preventDefault();if(overId!==i.postId)setOverId(i.postId);}} onDrop={()=>onDrop(i.postId)}>
     <span className="lk-grip" title={t('Перетащите, чтобы изменить порядок')} aria-label={t('Перетащите, чтобы изменить порядок')}><GripVertical size={16}/></span>
     <label className="lk-check"><input type="checkbox" checked={selected.has(i.postId)} onChange={()=>toggleSelect(i.postId)} aria-label={t('Выбрать вакансию')}/></label>
     <button type="button" className="lk-card-main" onClick={()=>setDrawer(i.postId)}>
      <div className="lk-card-head"><span className={'provider-mark '+i.source}>{SOURCE_GLYPH[i.source]}</span><div className="author"><strong>{i.post.author}</strong><p>{i.post.headline||i.role||t('Должность не указана')}</p></div><span className={'source-tag '+i.source}>{sourceLabel(i.source)}</span><span className="post-date">{fmtDate(i.postedAt)}</span></div>
      <p className="lk-card-text">{i.post.text.length>200?i.post.text.slice(0,200)+'…':i.post.text}</p>
      <div className="lk-card-foot"><span className="lk-role"><BriefcaseBusiness size={12}/>{i.role||t('Без роли')}</span>{i.isHiring&&<span className="tag"><Check size={12}/>{hiringTag}</span>}{i.note&&<span className="lk-note-flag"><StickyNote size={12}/>{t('Заметка')}</span>}{i.manual&&<span className="demo-tag">{t('добавлено вручную')}</span>}{Date.now()-i.firstSeenAt<7*24*60*60*1000?<span className="badge-new">{t('Новое на этой неделе')}</span>:i.updatedAt>i.firstSeenAt?<span className="badge-updated">{t('Обновлено')}</span>:null}</div>
     </button>
     <div className={'lk-status '+M.cls}><select value={i.status} onChange={e=>changeStatus(i.postId,e.target.value as BoardStatus)} aria-label={t('Статус вакансии')}>{BOARD_STATUSES.map(s=><option key={s} value={s}>{t(STATUS_META[s].label)}</option>)}</select></div>
    </article>;})}</div>:<div className="empty lk-empty"><h3><Inbox size={20}/>{items.length?t('Ничего не найдено'):t('Доска пока пуста')}</h3><p>{items.length?t('Сбросьте фильтры или измените запрос.'):t('Запустите поиск — подходящие посты автоматически появятся здесь и не будут повторяться неделя за неделей.')}</p>{items.length?<button type="button" className="secondary" onClick={()=>setFilters(defaultBoardFilters)}>{t('Сбросить фильтры')}</button>:<a className="primary" href={'/'+locale+searchSeg}><Search size={16}/>{t('Запустить поиск')}</a>}</div>}
    {!loading&&visible.length>limit&&<div className="lk-more-wrap"><button type="button" className="secondary lk-more" onClick={()=>setLimit(l=>l+40)}>{t('Показать ещё')}<span>{visible.length-limit}</span></button><p className="lk-more-hint">{t('Показано')} {shown.length} {t('из')} {visible.length}</p></div>}
   </section>
   </>}
   <footer>offlist <span>{t('Возможности начинаются с разговора.')}</span></footer>
  </main></div>
  {drawerItem&&<div className="lk-drawer-overlay" onClick={()=>setDrawer(null)}><aside ref={drawerRef} className={'lk-drawer '+STATUS_META[drawerItem.status].cls} role="dialog" aria-modal="true" aria-label={t('Вакансия')} onClick={e=>e.stopPropagation()}>
   <button type="button" className="close" onClick={()=>setDrawer(null)} aria-label={t('Закрыть')}><X/></button>
   <div className="lk-drawer-head"><span className={'provider-mark '+drawerItem.source}>{SOURCE_GLYPH[drawerItem.source]}</span><div className="author"><strong>{drawerItem.post.author}</strong><p>{drawerItem.post.headline||t('Должность не указана')}</p></div></div>
   <div className="lk-drawer-meta"><span className={'source-tag '+drawerItem.source}>{sourceLabel(drawerItem.source)}</span><span className="lk-role"><BriefcaseBusiness size={12}/>{drawerItem.role||t('Без роли')}</span><span className="post-date">{fmtDate(drawerItem.postedAt)}</span>{drawerItem.isHiring&&<span className="tag"><Check size={12}/>{drawerHiringTag}</span>}</div>
   <div className="lk-status-row">{BOARD_STATUSES.map(s=>{const M=STATUS_META[s],Icon=M.icon;return <button type="button" key={s} className={'lk-status-btn '+M.cls+(drawerItem.status===s?' active':'')} onClick={()=>changeStatus(drawerItem.postId,s)}><Icon size={16}/>{t(M.label)}</button>;})}</div>
   <div className="lk-drawer-text">{drawerItem.post.text}</div>
   {drawerItem.post.analysis?.reason&&<p className="lk-reason"><RadarIcon size={14}/>{drawerItem.post.analysis.reason}</p>}
   {drawerItem.source==='linkedin'&&<AuthorContact locale={locale} postId={drawerItem.postId} searchId={drawerItem.searchId||undefined} profile={drawerItem.post.profileUrl} text={drawerItem.post.text}/>}
   <div className="lk-note"><label htmlFor="lk-note"><StickyNote size={14}/>{t('Заметка')}</label><textarea id="lk-note" value={noteDraft} onChange={e=>setNoteDraft(e.target.value)} onBlur={()=>{if(noteDraft!==(drawerItem.note??''))saveNote(drawerItem.postId,noteDraft);}} maxLength={2000} placeholder={t('Например: написал в личку, жду ответ…')}/></div>
   <div className="lk-priority"><span><Star size={14}/>{t('Приоритет')}</span><div className="lk-stepper"><button type="button" onClick={()=>changePriority(drawerItem.postId,-1)} aria-label={t('Понизить приоритет')}>−</button><b>{drawerItem.priority}</b><button type="button" onClick={()=>changePriority(drawerItem.postId,1)} aria-label={t('Повысить приоритет')}>+</button></div></div>
   <div className="lk-drawer-actions">{drawerItem.post.url?<a className="primary" href={drawerItem.post.url} target="_blank" rel="noopener noreferrer">{t('Открыть пост')}<ArrowUpRight size={16}/></a>:<span className="lk-nolink">{t('Ссылка не передана')}</span>}<button type="button" className="secondary" onClick={()=>changeStatus(drawerItem.postId,'archived')}><Archive size={14}/>{t('В архив')}</button><button type="button" className="lk-danger" onClick={()=>removePosts([drawerItem.postId])}><Trash2 size={14}/>{t('Удалить')}</button></div>
  </aside></div>}
  {manual&&<div className="modal-overlay" onClick={()=>setManual(false)}><section className="modal lk-manual" role="dialog" aria-modal="true" aria-labelledby="lk-manual-title" onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setManual(false)} aria-label={t('Закрыть')}><X/></button><h2 id="lk-manual-title">{addLabel}</h2><p>{t('Добавьте находку вручную — она появится на доске рядом с остальными.')}</p>
   <div className="lk-form"><label>{t('Роль / должность')}<input value={form.role} maxLength={120} onChange={e=>setForm(f=>({...f,role:e.target.value}))} placeholder={t('Например: Product Designer')}/></label><label>{t('Автор / компания')}<input value={form.author} maxLength={200} onChange={e=>setForm(f=>({...f,author:e.target.value}))}/></label><label>{t('Ссылка')}<input value={form.url} maxLength={500} onChange={e=>setForm(f=>({...f,url:e.target.value}))} placeholder="https://…"/></label><label>{t('Источник')}<select value={form.source} onChange={e=>setForm(f=>({...f,source:e.target.value as PostSource}))}><option value="linkedin">LinkedIn</option><option value="reddit">Reddit</option><option value="threads">Threads</option></select></label><label className="lk-form-wide">{t('Текст поста')}<textarea value={form.text} maxLength={8000} onChange={e=>setForm(f=>({...f,text:e.target.value}))} placeholder={t('Вставьте текст поста или описание')}/></label><label className="lk-form-wide">{t('Заметка')}<input value={form.note} maxLength={2000} onChange={e=>setForm(f=>({...f,note:e.target.value}))}/></label></div>
   {error&&<p className="error" role="alert">{t(error)}</p>}
   <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setManual(false)}>{t('Отмена')}</button><button type="button" className="primary" onClick={submitManual}>{t('Добавить')}<ArrowRight size={16}/></button></div>
  </section></div>}
  {upgrade&&<div className="modal-overlay" onClick={()=>{if(!paying)setUpgrade(false);}}><section className="modal lk-upgrade" role="dialog" aria-modal="true" aria-labelledby="lk-upgrade-title" onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setUpgrade(false)} disabled={paying} aria-label={t('Закрыть')}><X/></button><h2 id="lk-upgrade-title">{upgradeLabel}</h2><p>{t('Пропуск открывает эту доску и полную выдачу поиска по выбранным профессиям.')}</p>
   <div className="lk-plan-toggle" role="tablist"><button type="button" role="tab" aria-selected={upgradePlan==='week'} className={'lk-plan-opt'+(upgradePlan==='week'?' active':'')} onClick={()=>setUpgradePlan('week')}><b>{plans.week.label}</b><span>{t('7 дней · 1 роль')}</span></button><button type="button" role="tab" aria-selected={upgradePlan==='month'} className={'lk-plan-opt'+(upgradePlan==='month'?' active':'')} onClick={()=>setUpgradePlan('month')}><b>{plans.month.label}</b><span>{t('30 дней · до 2 ролей')}</span></button></div>
   <div className="lk-form lk-roles">{upgradeRoles.slice(0,upgradePlan==='week'?1:2).map((r,i)=>(<label className="lk-form-wide" key={i}>{t('Роль')+' '+(i+1)}<span className="lk-role-input"><input value={r} maxLength={120} onChange={e=>setRoleAt(i,e.target.value)} placeholder={t('Например: Product Designer')} onKeyDown={e=>{if(e.key==='Enter'&&!paying)void startCheckout();}}/>{upgradePlan==='month'&&upgradeRoles.length>1&&<button type="button" className="lk-role-x" onClick={()=>removeRole(i)} aria-label={t('Удалить')}><X size={14}/></button>}</span></label>))}{upgradePlan==='month'&&upgradeRoles.length<2&&<button type="button" className="text-button lk-add-role" onClick={addRole}><Plus size={14}/>{t('Добавить роль')}</button>}</div>
   {error&&<p className="error" role="alert">{t(error)}</p>}
   <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setUpgrade(false)} disabled={paying}>{t('Отмена')}</button><button type="button" className="primary" onClick={()=>void startCheckout()} disabled={paying}>{paying?t('Открываем оплату…'):upgradePlan==='week'?t('Купить недельный пропуск'):t('Оформить подписку')}<ArrowRight size={16}/></button></div>
   <p className="lk-upgrade-note"><CreditCard size={14}/>{t('Оплата через PayPal')}{upgradePlan==='month'?' · '+t('Автопродление включено'):''}</p>
  </section></div>}
  {toast&&<div className="lk-toast" role="status"><span>{toast.msg}</span>{toast.undo&&<button type="button" onClick={()=>{toast.undo?.();setToast(null);}}><Undo2 size={14}/>{t('Отменить')}</button>}<button type="button" className="lk-toast-x" onClick={()=>setToast(null)} aria-label={t('Закрыть')}><X size={14}/></button></div>}
 </div>;
}