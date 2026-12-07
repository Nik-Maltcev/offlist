'use client';
import {ArrowRight} from 'lucide-react';
import {demoPosts} from '../lib/demo';
import {translate} from '../lib/i18n';
import {isSiteLocale,type Locale} from '../lib/locales';
import {popularGuidesForLanding} from '../lib/guide-links';
import type {SearchMode} from '../lib/freelance';
import {MarketGuide} from './market-guide';

type Props={
 locale:Locale;
 mode:SearchMode;
 onRunDemo:()=>void;
 onSelectMode:(mode:SearchMode)=>void;
 onSelectPlan:(plan:'week'|'month')=>void;
 promoCode?:string;
 onApplyPromo?:(code:string)=>void;
 onClearPromo?:()=>void;
 busy?:boolean;
 checkoutBusy?:boolean;
};

export function LandingShowcase({locale,mode,onRunDemo,onSelectMode,onSelectPlan,promoCode,onApplyPromo,onClearPromo,busy,checkoutBusy}:Props){
 const t=(v:string)=>translate(locale,v);
 const samples=demoPosts(Date.now(),locale,mode).slice(0,3);
 const forHr=mode==='hr',freelance=mode==='freelance';

 return <div className="landing-showcase">
  <section className="landing-grid" aria-label={t('Примеры сигналов в постах')}>
   <div className="landing-samples">
    <div className="landing-section-head">
     <div>
      <h2>{forHr?t('Примеры постов кандидатов в ленте'):freelance?t('Примеры проектных задач в постах'):t('Как выглядят сигналы найма до публикации вакансии')}</h2>
      <p>{forHr?t('Живые посты специалистов, открытых к работе и проектам в LinkedIn и Threads.'):t('Живые посты руководителей, основателей и рекрутеров в LinkedIn, Reddit и Threads.')}</p>
     </div>
     {!forHr&&<button type="button" className="secondary" disabled={busy} onClick={onRunDemo}>{t('Открыть интерактивное демо')}<ArrowRight size={14}/></button>}
    </div>
    <div className="posts landing-sample-list">
     {samples.map((p,idx)=>{
      const cardSource=forHr?(p.source==='threads'?'threads':'linkedin'):idx===1&&freelance?'reddit':'linkedin';
      const glyph=cardSource==='threads'?'@':cardSource==='reddit'?'r/':'in';
      const label=cardSource==='threads'?'Threads':cardSource==='reddit'?'Reddit':'LinkedIn';
      return (
      <article className="post-card landing-sample-card" key={p.id} role="button" tabIndex={0} onClick={()=>{const el=document.getElementById('role');el?.scrollIntoView({behavior:'smooth',block:'center'});el?.focus();}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const el=document.getElementById('role');el?.scrollIntoView({behavior:'smooth',block:'center'});el?.focus();}}}>
       <div className="post-head">
        <span className={'provider-mark '+cardSource}>{glyph}</span>
        <div className="author">
         <strong>{p.author}</strong>
         <p>{p.headline}</p>
        </div>
        <span className="post-date">{idx===0?'2h':idx===1?'4h':'6h'}</span>
       </div>
       <div className="post-flags">
        <span className={'source-tag '+cardSource}>{label}</span>
        <span className="tag">{forHr?t('Ищет работу / проекты'):freelance?t('Фриланс / проект'):t('Найм по выбранной профессии')}</span>
       </div>
       <p className="post-text">{p.text}</p>
      </article>
      );
     })}
    </div>
   </div>

   <aside className="landing-side">
    <div className="landing-compare">
     <h3>{t('Обычные job-борды vs. Поиск по постам')}</h3>
     <div className="compare-block muted">
      <b>{t('Вкладка Вакансии (Job Boards)')}</b>
      <ul>
       <li>{t('Формальное объявление выходит через 1–2 недели после начала поиска')}</li>
       <li>{t('Сотни откликов в первые часы после публикации')}</li>
       <li>{t('Отклик попадает в общую очередь ATS, а не человеку')}</li>
      </ul>
     </div>
     <div className="compare-block active">
      <b>{t('Сигналы в постах (Offlist)')}</b>
      <ul>
       <li>{t('Руководитель пишет «ищем в команду, пишите в личку» в день появления задачи')}</li>
       <li>{t('Прямой контакт с автором поста и поиск рабочей почты по клику')}</li>
       <li>{t('Личная доска без дублей при повторных поисках неделю за неделей')}</li>
      </ul>
     </div>
    </div>

    <div className="landing-modes">
     <h3>{t('Три режима работы')}</h3>
     <div className="mode-cards">
      <button type="button" className={'mode-card'+(mode==='jobs'?' active':'')} disabled={busy} onClick={()=>onSelectMode('jobs')}>
       <div className="mode-card-top"><b>{t('Вакансии')}</b><span>LinkedIn · Reddit</span></div>
       <p>{t('Ранние сигналы найма в постах руководителей, команд и рекрутеров.')}</p>
      </button>
      <button type="button" className={'mode-card'+(mode==='freelance'?' active':'')} disabled={busy} onClick={()=>onSelectMode('freelance')}>
       <div className="mode-card-top"><b>{t('Фриланс и проекты')}</b><span>Reddit · LinkedIn</span></div>
       <p>{t('Разовые задачи, контракты и проектные брифы без рекламы чужих услуг.')}</p>
      </button>
      <button type="button" className={'mode-card'+(mode==='hr'?' active':'')} disabled={busy} onClick={()=>onSelectMode('hr')}>
       <div className="mode-card-top"><b>{t('FOR HR')}</b><span>LinkedIn · Threads</span></div>
       <p>{t('Публичные посты специалистов о поиске работы и открытости к предложениям.')}</p>
      </button>
     </div>
    </div>
   </aside>
  </section>

  <MarketGuide locale={locale} mode={mode} promoCode={promoCode} onApplyPromo={onApplyPromo} onClearPromo={onClearPromo} onSelectPlan={onSelectPlan} busy={checkoutBusy}/>

  {isSiteLocale(locale)&&<section className="landing-guides-strip" aria-labelledby="landing-guides-heading">
   <div className="landing-guides-head">
    <div>
     <h2 id="landing-guides-heading">{t('Популярные гайды по профессиям')}</h2>
     <p>{t('Готовые поисковые запросы, синонимы и сигналы по ролям.')}</p>
    </div>
    <div className="landing-guides-actions">
     <a href={'/'+locale+'/guides'}>{t('Все гайды')}<ArrowRight size={14}/></a>
     <a href={'/'+locale+'/blog'}>{t('Блог')}<ArrowRight size={14}/></a>
    </div>
   </div>
   <div className="guide-city-links">
    {popularGuidesForLanding(locale,mode).map(link=><a key={link.slug} href={link.href}>{link.label}</a>)}
   </div>
  </section>}
 </div>;
}
