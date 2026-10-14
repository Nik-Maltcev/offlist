import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {ContactStore} from '../lib/contact-store.ts';
import {SearchStore} from '../lib/search-store.ts';
import {contactLookup} from '../lib/contact-service.ts';
import {profileUrl,workEmails,CONTACT_ACTOR} from '../lib/contacts.ts';
function fixture(t){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};t.after(()=>sqlite.close());return {db,sqlite,store:new ContactStore(db)};
}
function secrets(t){for(const name of ['APIFY_TOKEN','FULLENRICH_API_KEY']){const old=process.env[name];process.env[name]='test-only';t.after(()=>{if(old===undefined)delete process.env[name];else process.env[name]=old;});}}
const url='https://www.linkedin.com/in/test-recruiter';
const reply=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
test('only canonical personal LinkedIn profiles are accepted; tracking, host and Unicode normalize',()=>{
 assert.equal(profileUrl('https://uk.linkedin.com/in/Test-Recruiter/?miniProfileUrn=abc'),url);
 assert.equal(profileUrl('https://www.linkedin.com/in/sof%C3%ADa'),profileUrl('https://linkedin.com/in/sofía'));
 for(const input of ['https://linkedin.com.evil/in/person','https://www.linkedin.com/company/acme','https://user:password@linkedin.com/in/person','https://linkedin.com:444/in/person','http://linkedin.com/in/person','https://linkedin.com/in/person/extra','https://linkedin.com/in/x%2Fy'])assert.equal(profileUrl(input),null);
});
test('verification labels are conservative and malformed, invalid and personal emails are excluded',()=>{
 assert.deepEqual(workEmails([{email:'HR@company.test',status:'valid',deliverable:true,catchAllDomain:false}], 'apify'),[{email:'hr@company.test',status:'VALID',verified:true}]);
 assert.equal(workEmails([{email:'a@company.test',status:'HIGH_PROBABILITY'}],'fullenrich')[0].verified,false);
 assert.equal(workEmails([{email:'a@company.test',status:'INVALID'},{email:'a@gmail.com',free:true},{email:'javascript:alert(1)'}],'apify').length,0);
});
test('the same author is claimed once and completed data is shared durably across searches',async t=>{
 const {store,db}=fixture(t);const claims=await Promise.all([store.claim(url,'apify','one'),store.claim(url,'apify','two')]);assert.deepEqual(claims,[true,false]);
 await store.finish(await store.get(url,'apify'),[{email:'hr@company.test',status:'VALID',verified:true}],.01);
 assert.equal(await store.claim(url,'apify','three'),false);assert.equal(new ContactStore(db).view(await store.get(url,'apify'),'apify').emails[0].email,'hr@company.test');
});
test('contact authorization respects ownership and the fixed twenty free posts, including paid posts after page 100',async t=>{
 const {db}=fixture(t),searches=new SearchStore(db),input={role:'Recruiter',aliases:'',days:0,location:'',remote:false,hrOnly:false,hiringOnly:false};
 await searches.create('search','owner','f',input,'Recruiter');const posts=Array.from({length:110},(_,i)=>({id:String(i),author:'Recruiter',text:'We are hiring a recruiter '+i,headline:'HR',url:'',profileUrl:url,postedAt:Date.now()-i}));
 await searches.append(await searches.get('search','owner'),posts,0,110,110,true,'',0,0,'');
 assert.equal((await searches.contactPost('search','owner','0')).id,'0');assert.equal(await searches.contactPost('search','owner','20'),null);assert.equal(await searches.contactPost('search','intruder','0'),null);
 await searches.saveCheckout('paid','search','owner');await searches.confirm('paid','search','owner');assert.equal((await searches.contactPost('search','owner','109')).id,'109');assert.equal(await searches.contactPost('search','intruder','109'),null);
});
test('Apify starts once, resumes across requests, records no-match and permits explicit FullEnrich fallback only then',async t=>{
 secrets(t);const {store}=fixture(t);let starts=0,fullId;
 t.mock.method(globalThis,'fetch',async(endpoint,options)=>{
  if(endpoint.includes('/acts/')){starts++;const body=JSON.parse(options.body);assert.deepEqual(body.queries,[url]);assert.match(body.profileScraperMode,/email search/);assert.ok(!endpoint.includes('test-only'));return reply({data:{id:'run'}});}
  if(endpoint.includes('/actor-runs/'))return reply({data:{actId:CONTACT_ACTOR,status:'SUCCEEDED',defaultDatasetId:'dataset',usageTotalUsd:.01}});
  if(endpoint.includes('/datasets/'))return reply([{linkedinUrl:url,emails:null}]);
  if(endpoint.endsWith('/contact/enrich/bulk')){const body=JSON.parse(options.body);assert.deepEqual(body.data[0].enrich_fields,['contact.work_emails']);fullId=body.data[0].custom.contact_lookup_id;return reply({enrichment_id:'full-run'});}
  return reply({status:'FINISHED',cost:{credits:1},data:[{custom:{contact_lookup_id:fullId},input:{professional_network_url:url},contact_info:{work_emails:[{email:'hr@company.test',status:'DELIVERABLE'}],personal_emails:[{email:'private@example.test'}]}}]});
 });
 await assert.rejects(()=>contactLookup(store,url,'fullenrich',true),/Сначала/);
 assert.equal((await contactLookup(store,url,'apify',true)).status,'running');await contactLookup(store,url,'apify',true);assert.equal(starts,1);
 assert.equal((await contactLookup(store,url,'apify')).status,'not_found');await contactLookup(store,url,'fullenrich',true);const final=await contactLookup(store,url,'fullenrich');assert.equal(final.status,'found');assert.equal(final.emails.length,1);assert.equal(final.emails[0].email,'hr@company.test');assert.equal((await store.get(url,'fullenrich')).credits,1);
});
test('reading a never-looked-up contact makes no provider request',async t=>{
 const {store}=fixture(t);t.mock.method(globalThis,'fetch',()=>{throw new Error('unexpected paid request');});assert.equal((await contactLookup(store,url,'apify')).status,'idle');assert.equal((await contactLookup(store,url,'fullenrich')).status,'idle');
});
