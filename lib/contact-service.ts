import {ContactStore,type ContactRow} from './contact-store.ts';
import {CONTACT_ACTOR,profileUrl,workEmails,fullenrichFetch,type ContactProvider,fallbackAllowed} from './contacts.ts';
import {apifyFetch} from './apify.ts';
export async function contactLookup(store:ContactStore,url:string,provider:ContactProvider,start=false){
 let row=await store.get(url,provider);const previous=store.view(row,provider);
 if(start&&(previous.status==='idle'||previous.status==='failed')){
  if(provider==='fullenrich'&&!fallbackAllowed(store.view(await store.get(url,'apify'),'apify')))throw new Error('Сначала выполните поиск Apify. FullEnrich доступен, если почта не найдена.');
  const key=provider==='apify'?process.env.APIFY_TOKEN:process.env.FULLENRICH_API_KEY;if(!key)throw new Error(provider==='apify'?'Apify пока не подключён.':'FullEnrich пока не подключён.');
  const id=crypto.randomUUID();if(await store.claim(url,provider,id)){
   row=(await store.get(url,provider))!;
   try{
    const runId=provider==='apify'?(await apifyFetch<any>('/acts/'+CONTACT_ACTOR+'/runs?timeout=600&waitForFinish=1&restartOnError=false',key,{method:'POST',body:JSON.stringify({profileScraperMode:'Profile details + email search ($10 per 1k)',queries:[url]})})).data?.id:(await fullenrichFetch('/contact/enrich/bulk',key,{name:'Post Radar — рабочая почта автора',data:[{linkedin_url:url,enrich_fields:['contact.work_emails'],custom:{contact_lookup_id:id}}]})).enrichment_id;
    if(typeof runId!=='string'||!runId)throw new Error('Сервис не подтвердил запуск.');await store.running(row,runId);
   }catch(e){await store.fail(row,e instanceof Error?e.message:'Не удалось начать поиск контакта.');}
   return store.view(await store.get(url,provider),provider);
  }
 }
 row=await store.get(url,provider);if(!row)return store.view(null,provider);
 if(row.status==='starting'&&Date.now()-row.updated_at>120000){await store.fail(row,'Сервис не подтвердил запуск. Повторный поиск можно запустить вручную.');return store.view(await store.get(url,provider),provider);}
 if(row.status!=='running')return store.view(row,provider);
 try{
  if(provider==='apify'){
   const key=process.env.APIFY_TOKEN;if(!key)throw new Error('Apify пока не подключён.');
   const run=(await apifyFetch<any>('/actor-runs/'+encodeURIComponent(row.run_id),key)).data;
   if(run.actId!==CONTACT_ACTOR)throw new Error('Сервис вернул другой запуск.');
   if(['FAILED','ABORTED','TIMED-OUT'].includes(run.status)){await store.fail(row,'Apify не завершил поиск контакта. Можно повторить поиск.');}
   else if(run.status==='SUCCEEDED'){
    const records=await apifyFetch<any[]>('/datasets/'+encodeURIComponent(run.defaultDatasetId)+'/items?format=json&clean=true',key);
    const person=records.find(p=>profileUrl(p.linkedinUrl)===url);
    if(!person)await store.fail(row,'Сервис не подтвердил профиль автора.');else await store.finish(row,workEmails(person.emails,'apify'),Number(run.usageTotalUsd)||0);
   }
  }else{
   const key=process.env.FULLENRICH_API_KEY;if(!key)throw new Error('FullEnrich пока не подключён.');
   const result=await fullenrichFetch('/contact/enrich/bulk/'+encodeURIComponent(row.run_id),key);
   if(result.status==='FINISHED'){
    const person=result.data?.find((p:any)=>p.custom?.contact_lookup_id===row!.request_id&&profileUrl(p.input?.professional_network_url)===url);
    if(!person)await store.fail(row,'FullEnrich не подтвердил профиль автора.');else await store.finish(row,workEmails(person.contact_info?.work_emails,'fullenrich'),0,Number(result.cost?.credits)||0);
   }else if(['FAILED','CANCELED','CANCELLED'].includes(result.status))await store.fail(row,'FullEnrich не завершил поиск контакта. Можно повторить поиск.');
  }
 }catch(e){return {...store.view(row,provider),error:e instanceof Error?e.message:'Не удалось проверить поиск. Повторите позже.'};}
 return store.view(await store.get(url,provider),provider);
}
