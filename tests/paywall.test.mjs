import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {SearchStore} from '../lib/search-store.ts';
import {AccessStore} from '../lib/access.ts';
import {paidOrderMatches,passOrderMatches,createPassCheckout,createMonthlyPlan,monthlyPlanId,paypalApproveUrl} from '../lib/paywall.ts';
import {reconcilePayment} from '../lib/payment-access.ts';
function fixture(){
 const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){return sqlite.prepare(sql).run(...values);}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const result=[];for(const statement of statements)result.push(await statement.run());sqlite.exec('COMMIT');return result;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 return {store:new SearchStore(db),access:new AccessStore(db),close:()=>sqlite.close()};
}
const input={role:'Product Manager',aliases:'',location:'',language:'both',days:7,remote:false,hrOnly:false,hiringOnly:false};
const post=i=>({id:String(i),author:'Recruiter '+i,headline:'Founder',text:'We are hiring a Product Manager. '+i,url:'https://www.linkedin.com/posts/job-'+i,profileUrl:'',postedAt:Date.now()-i*1000,searchRole:input.role});
async function populate(store,id='search-1',owner='buyer',extra={}){
 const data={...input,...extra};
 await store.create(id,owner,'fingerprint'+id,data,data.role);await store.plan(id,{aliases:[]},'job');
 const search=await store.get(id,owner);await store.append(search,Array.from({length:35},(_,i)=>post(i)),0,35,35,true,'',.07,100,'');return await store.get(id,owner);
}
const ORDER='5O190127TN364715T';
function paypalEnv(t){const keys=['PAYPAL_CLIENT_ID','PAYPAL_CLIENT_SECRET','PAYPAL_PAYMENTS_ENABLED','PAYPAL_ENV'],old=keys.map(k=>process.env[k]);process.env.PAYPAL_CLIENT_ID='id_test';process.env.PAYPAL_CLIENT_SECRET='secret_test';process.env.PAYPAL_PAYMENTS_ENABLED='true';process.env.PAYPAL_ENV='sandbox';t.after(()=>{keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];});});}
const completed=(currency='USD',value='10.00',over={})=>({id:ORDER,status:'COMPLETED',purchase_units:[{reference_id:'search-1',custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:currency,value}}]}}],...over});
function mockPaypal(t,getOrder,captureOrder){let orderCalls=0,captureCalls=0;
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);
  if(u.includes('/v1/oauth2/token'))return new Response(JSON.stringify({access_token:'test-token',expires_in:3600}));
  if(u.includes('/capture')){captureCalls++;assert.equal(options.headers.Authorization,'Bearer test-token');return new Response(JSON.stringify(captureOrder??getOrder));}
  orderCalls++;assert.equal(options.headers.Authorization,'Bearer test-token');assert.ok(!u.includes('secret_test'));return new Response(JSON.stringify(getOrder));});
 return {orderCalls:()=>orderCalls,captureCalls:()=>captureCalls};
}
test('free access returns a fixed twenty eligible posts, regardless of requested cursor',async t=>{
 const {store,close}=fixture();t.after(close);await populate(store);
 const free=await store.visible('search-1',false);assert.equal(free.length,20);assert.deepEqual(free.map(p=>p.id),Array.from({length:20},(_,i)=>String(i)));
 assert.deepEqual(await store.visible('search-1',false,20),free);assert.deepEqual(await store.visible('search-1',false,500),free);
 assert.equal(JSON.stringify(free).includes('posts/job-34'),false);
 assert.equal((await store.counts('search-1')).matching,35);
});
test('owner isolation, unpaid checkouts and independent searches do not grant access',async t=>{
 const {store,close}=fixture();t.after(close);await populate(store);await populate(store,'search-2');
 assert.equal(await store.get('search-1','another-user'),null);
 await store.saveCheckout(ORDER,'search-1','buyer');assert.equal(await store.paid('search-1','buyer'),false);
 await store.confirm(ORDER,'search-1','buyer');assert.equal(await store.paid('search-1','buyer'),true);
 assert.equal(await store.paid('search-1','another-user'),false);assert.equal(await store.paid('search-2','buyer'),false);
 assert.equal((await store.visible('search-1',true)).length,35);
 await store.confirm(ORDER,'search-1','buyer');assert.equal(await store.paid('search-1','buyer'),true);
});
test('payment requires exact amount, currency, user, search and a completed captured order',()=>{
 assert.equal(paidOrderMatches(completed(),'search-1','buyer'),true);
 assert.equal(paidOrderMatches(completed('USD','10.00',{status:'APPROVED'}),'search-1','buyer'),false);
 assert.equal(paidOrderMatches({status:'COMPLETED',purchase_units:[{reference_id:'search-1',custom_id:'buyer',payments:{captures:[{status:'DECLINED',amount:{currency_code:'USD',value:'10.00'}}]}}]},'search-1','buyer'),false);
 assert.equal(paidOrderMatches(completed('USD','0.10'),'search-1','buyer'),false);
 assert.equal(paidOrderMatches(completed('EUR','9.00'),'search-1','buyer'),false);
 assert.equal(paidOrderMatches({status:'COMPLETED',purchase_units:[{reference_id:'other-search',custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'USD',value:'10.00'}}]}}]},'search-1','buyer'),false);
 assert.equal(paidOrderMatches({status:'COMPLETED',purchase_units:[{reference_id:'search-1',custom_id:'other-user',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'USD',value:'10.00'}}]}}]},'search-1','buyer'),false);
 assert.equal(paidOrderMatches(completed('USD','10.00'),'search-1','buyer','en-ca'),true);
 assert.equal(paidOrderMatches(completed('USD','10.00'),'search-1','buyer','de'),true);
 assert.equal(paidOrderMatches(completed('USD','10.00'),'search-1','buyer','fr'),true);
 assert.equal(paidOrderMatches(completed('USD','10.00'),'search-1','buyer','pt-br'),true);
 assert.equal(paidOrderMatches(completed('EUR','9.00'),'search-1','buyer','en-ca'),false);
 assert.equal(paidOrderMatches(completed('CAD','14.00'),'search-1','buyer','pt-br'),false);
});
test('client claims and an uncaptured PayPal order cannot unlock a search',async t=>{
 paypalEnv(t);const {store,close}=fixture();t.after(close);await populate(store);await store.saveCheckout(ORDER,'search-1','buyer');
 mockPaypal(t,{status:'APPROVED',purchase_units:[{reference_id:'search-1',custom_id:'buyer',payments:{captures:[{status:'DECLINED',amount:{currency_code:'USD',value:'10.00'}}]}}]});
 assert.equal(await reconcilePayment(store,'search-1','buyer',ORDER),false);assert.equal(await store.paid('search-1','buyer'),false);
 assert.equal(await reconcilePayment(store,'search-1','buyer','9UNOWNEDORDER12'),false);
});
test('verified payment survives a later visit and only opens the purchased search',async t=>{
 paypalEnv(t);const {store,close}=fixture();t.after(close);await populate(store);await populate(store,'search-2');await store.saveCheckout(ORDER,'search-1','buyer');
 const m=mockPaypal(t,completed());
 assert.equal(await reconcilePayment(store,'search-1','buyer'),true);assert.equal(await reconcilePayment(store,'search-1','buyer'),true);assert.equal(m.orderCalls(),1);assert.equal(m.captureCalls(),0);
 assert.equal(await store.paid('search-2','buyer'),false);assert.equal((await store.visible('search-1',true)).length,35);
});
test('reconcile captures an approved order once',async t=>{
 paypalEnv(t);const {store,close}=fixture();t.after(close);await populate(store);await store.saveCheckout(ORDER,'search-1','buyer');
 const m=mockPaypal(t,{status:'APPROVED',purchase_units:[{reference_id:'search-1',custom_id:'buyer'}]},completed());
 assert.equal(await reconcilePayment(store,'search-1','buyer',ORDER),true);assert.equal(m.captureCalls(),1);assert.equal(await store.paid('search-1','buyer'),true);
});
test('reconcile validates the search currency (pt-br search unlocks with a USD capture)',async t=>{
 paypalEnv(t);const {store,close}=fixture();t.after(close);await populate(store,'search-br','buyer',{locale:'pt-br'});
 await store.saveCheckout('8BR190127TN364715','search-br','buyer');
 mockPaypal(t,{id:'8BR190127TN364715',status:'COMPLETED',purchase_units:[{reference_id:'search-br',custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'USD',value:'10.00'}}]}}]});
 assert.equal(await reconcilePayment(store,'search-br','buyer','8BR190127TN364715'),true);assert.equal(await store.paid('search-br','buyer'),true);
});
test('a EUR capture cannot unlock a USD search',async t=>{
 paypalEnv(t);const {store,close}=fixture();t.after(close);await populate(store,'search-br2','buyer',{locale:'pt-br'});
 await store.saveCheckout('8BR290127TN364715','search-br2','buyer');
 mockPaypal(t,{id:'8BR290127TN364715',status:'COMPLETED',purchase_units:[{reference_id:'search-br2',custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'EUR',value:'9.00'}}]}}]});
 assert.equal(await reconcilePayment(store,'search-br2','buyer','8BR290127TN364715'),false);assert.equal(await store.paid('search-br2','buyer'),false);
});
test('an active week pass unlocks the full results of a matching-role search',async t=>{
 const {store,access,close}=fixture();t.after(close);await populate(store);
 assert.equal(await store.paid('search-1','buyer'),false);
 const now=Date.now();
 await access.createGrant({id:'grant-1',userId:'buyer',plan:'week',mode:'jobs',roleScope:['Product Manager'],source:'paypal_order',referenceId:ORDER,startedAt:now,expiresAt:now+7*86400000});
 assert.equal(await store.paid('search-1','buyer'),true);
 assert.equal((await store.visible('search-1',true)).length,35);
 assert.equal(await store.paid('search-1','another-user'),false);
 assert.equal((await store.recent('buyer')).find(r=>r.id==='search-1').paid,1);
});
test('a pass only unlocks its own roles, ignores case and spacing, and expires',async t=>{
 const {store,access,close}=fixture();t.after(close);await populate(store);await populate(store,'search-2','buyer',{role:'Data Scientist'});
 const now=Date.now();
 await access.createGrant({id:'grant-2',userId:'buyer',plan:'week',mode:'jobs',roleScope:['product  manager'],source:'paypal_order',referenceId:ORDER,startedAt:now,expiresAt:now+7*86400000});
 assert.equal(await store.paid('search-1','buyer'),true);
 assert.equal(await store.paid('search-2','buyer'),false);
 await access.setStatus('grant-2','cancelled');
 assert.equal(await store.paid('search-1','buyer'),false);
 await access.createGrant({id:'grant-3',userId:'buyer',plan:'week',mode:'jobs',roleScope:['Product Manager'],source:'paypal_order',referenceId:'5O190127TN364715U',startedAt:now-2*86400000,expiresAt:now-1000});
 assert.equal(await store.paid('search-1','buyer'),false);
});
test('a monthly pass unlocks searches for both of its roles',async t=>{
 const {store,access,close}=fixture();t.after(close);await populate(store);await populate(store,'search-2','buyer',{role:'Data Scientist'});
 const now=Date.now();
 await access.createGrant({id:'grant-4',userId:'buyer',plan:'month',mode:'jobs',roleScope:['Product Manager','Data Scientist'],source:'paypal_subscription',referenceId:'I-TESTSUB12345',startedAt:now,expiresAt:now+30*86400000});
 assert.equal(await store.paid('search-1','buyer'),true);
 assert.equal(await store.paid('search-2','buyer'),true);
 assert.equal((await store.recent('buyer')).every(r=>r.paid===1),true);
});
test('pass checkout charges USD 9.90 and returns to the search that started it',async t=>{
 paypalEnv(t);
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);
  if(u.includes('/v1/oauth2/token'))return new Response(JSON.stringify({access_token:'test-token',expires_in:3600}));
  assert.equal(u,'https://api-m.sandbox.paypal.com/v2/checkout/orders');const body=JSON.parse(options.body);
  assert.equal(body.intent,'CAPTURE');assert.equal(body.purchase_units[0].amount.value,'9.90');assert.equal(body.purchase_units[0].amount.currency_code,'USD');
  assert.equal(body.purchase_units[0].reference_id,'pass-1');assert.equal(body.purchase_units[0].custom_id,'buyer');
  assert.equal(body.application_context.return_url,'https://example.com/en-ca/account?pass=pass-1&search=search-1');
  assert.equal(body.application_context.cancel_url,'https://example.com/en-ca/account?pass=pass-1&search=search-1&payment=cancelled');
  return new Response(JSON.stringify({id:ORDER,status:'CREATED',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/checkoutnow?token='+ORDER}]}));});
 const r=await createPassCheckout('pass-1','buyer','week','Product Manager','https://example.com','en-ca','search-1');
 assert.ok(r.url.startsWith('https://www.sandbox.paypal.com/'));
 assert.equal(paypalApproveUrl('https://evil.example/checkout'),null);assert.equal(paypalApproveUrl('javascript:alert(1)'),null);
});
test('payments disabled by default cause no checkout calls',async t=>{
 const previous=process.env.PAYPAL_PAYMENTS_ENABLED;delete process.env.PAYPAL_PAYMENTS_ENABLED;t.after(()=>{if(previous!==undefined)process.env.PAYPAL_PAYMENTS_ENABLED=previous;});
 let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;return new Response('{}');});
 await assert.rejects(()=>createPassCheckout('pass-1','buyer','week','Product Manager','https://example.com','en-ca'),/не подключён/);assert.equal(calls,0);
});
const passOrder=(passId,value,currency='USD',over={})=>({id:ORDER,status:'COMPLETED',purchase_units:[{reference_id:passId,custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:currency,value}}]}}],...over});
test('pass amount validation is mode-aware: an HR pass cannot unlock at the seeker price',()=>{
 assert.equal(passOrderMatches(passOrder('pass-1','9.90'),'pass-1','buyer','week'),true);
 assert.equal(passOrderMatches(passOrder('pass-1','9.90'),'pass-1','buyer','week','freelance'),true);
 assert.equal(passOrderMatches(passOrder('pass-1','24.90'),'pass-1','buyer','month'),true);
 assert.equal(passOrderMatches(passOrder('pass-1','19.90'),'pass-1','buyer','week','hr'),true);
 assert.equal(passOrderMatches(passOrder('pass-1','49.90'),'pass-1','buyer','month','hr'),true);
 assert.equal(passOrderMatches(passOrder('pass-1','9.90'),'pass-1','buyer','week','hr'),false);
 assert.equal(passOrderMatches(passOrder('pass-1','24.90'),'pass-1','buyer','month','hr'),false);
 assert.equal(passOrderMatches(passOrder('pass-1','19.90'),'pass-1','buyer','week'),false);
 assert.equal(passOrderMatches(passOrder('pass-1','49.90'),'pass-1','buyer','month'),false);
 assert.equal(passOrderMatches(passOrder('other','19.90'),'pass-1','buyer','week','hr'),false);
 assert.equal(passOrderMatches(passOrder('pass-1','19.90','EUR'),'pass-1','buyer','week','hr'),false);
});
test('HR pass checkout charges USD 19.90 and returns to the candidates board',async t=>{
 paypalEnv(t);
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);
  if(u.includes('/v1/oauth2/token'))return new Response(JSON.stringify({access_token:'test-token',expires_in:3600}));
  assert.equal(u,'https://api-m.sandbox.paypal.com/v2/checkout/orders');const body=JSON.parse(options.body);
  assert.equal(body.purchase_units[0].amount.value,'19.90');assert.equal(body.purchase_units[0].amount.currency_code,'USD');
  assert.equal(body.purchase_units[0].reference_id,'pass-hr');assert.equal(body.purchase_units[0].custom_id,'buyer');
  assert.equal(body.application_context.return_url,'https://example.com/en-ca/candidates?pass=pass-hr&search=search-1');
  return new Response(JSON.stringify({id:ORDER,status:'CREATED',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/checkoutnow?token='+ORDER}]}));});
 const r=await createPassCheckout('pass-hr','buyer','week','Product Manager','https://example.com','en-ca','search-1','hr');
 assert.ok(r.url.startsWith('https://www.sandbox.paypal.com/'));
});
test('monthlyPlanId reads the HR plan env only for hr mode',()=>{
 const oldJobs=process.env.PAYPAL_MONTH_PLAN_ID,oldHr=process.env.PAYPAL_MONTH_PLAN_ID_HR;
 process.env.PAYPAL_MONTH_PLAN_ID='P-JOBS';process.env.PAYPAL_MONTH_PLAN_ID_HR='P-HR';
 try{
  assert.equal(monthlyPlanId(),'P-JOBS');assert.equal(monthlyPlanId('jobs'),'P-JOBS');
  assert.equal(monthlyPlanId('freelance'),'P-JOBS');assert.equal(monthlyPlanId('hr'),'P-HR');
 }finally{if(oldJobs===undefined)delete process.env.PAYPAL_MONTH_PLAN_ID;else process.env.PAYPAL_MONTH_PLAN_ID=oldJobs;if(oldHr===undefined)delete process.env.PAYPAL_MONTH_PLAN_ID_HR;else process.env.PAYPAL_MONTH_PLAN_ID_HR=oldHr;}
});
test('createMonthlyPlan for HR bills USD 49.90 under an HR product',async t=>{
 paypalEnv(t);const bodies=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);
  if(u.includes('/v1/oauth2/token'))return new Response(JSON.stringify({access_token:'test-token',expires_in:3600}));
  const body=JSON.parse(options.body);bodies.push({u,body});
  if(u.includes('/v1/catalogs/products'))return new Response(JSON.stringify({id:'PROD-HR'}));
  if(u.includes('/v1/billing/plans'))return new Response(JSON.stringify({id:'P-HRPLAN'}));
  throw new Error('unexpected '+u);});
 const id=await createMonthlyPlan('hr');assert.equal(id,'P-HRPLAN');
 const planReq=bodies.find(b=>b.u.includes('/v1/billing/plans'));
 assert.equal(planReq.body.billing_cycles[0].pricing_scheme.fixed_price.value,'49.90');
 assert.equal(planReq.body.billing_cycles[0].pricing_scheme.fixed_price.currency_code,'USD');
 assert.equal(planReq.body.product_id,'PROD-HR');
 assert.equal(bodies.find(b=>b.u.includes('/v1/catalogs/products')).body.name,'Offlist HR Monthly');
});
