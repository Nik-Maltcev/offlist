import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {SearchStore} from '../lib/search-store.ts';
import {paidSessionMatches,createStripeCheckout,checkoutUrl} from '../lib/paywall.ts';
import {reconcilePayment} from '../lib/payment-access.ts';
function fixture(){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec(fs.readFileSync(new URL('../drizzle/0000_left_kang.sql',import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){return sqlite.prepare(sql).run(...values);}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const result=[];for(const statement of statements)result.push(await statement.run());sqlite.exec('COMMIT');return result;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 return {store:new SearchStore(db),close:()=>sqlite.close()};
}
const input={role:'Product Manager',aliases:'',location:'',language:'both',days:7,remote:false,hrOnly:false,hiringOnly:false};
const post=i=>({id:String(i),author:'Recruiter '+i,headline:'Founder',text:'We are hiring a Product Manager. '+i,url:'https://www.linkedin.com/posts/job-'+i,profileUrl:'',postedAt:Date.now()-i*1000,searchRole:input.role});
async function populate(store,id='search-1',owner='buyer'){
 await store.create(id,owner,'fingerprint',input,input.role);await store.plan(id,{aliases:[]},'job');
 const search=await store.get(id,owner);await store.append(search,Array.from({length:35},(_,i)=>post(i)),0,35,35,true,'',.07,100,'');return await store.get(id,owner);
}
function stripeEnv(t){const oldKey=process.env.STRIPE_SECRET_KEY,oldEnabled=process.env.STRIPE_PAYMENTS_ENABLED;process.env.STRIPE_SECRET_KEY='sk_test_only';process.env.STRIPE_PAYMENTS_ENABLED='true';t.after(()=>{if(oldKey===undefined)delete process.env.STRIPE_SECRET_KEY;else process.env.STRIPE_SECRET_KEY=oldKey;if(oldEnabled===undefined)delete process.env.STRIPE_PAYMENTS_ENABLED;else process.env.STRIPE_PAYMENTS_ENABLED=oldEnabled;});}
const session={id:'cs_test_fixture',object:'checkout.session',mode:'payment',status:'complete',payment_status:'paid',amount_total:1000,currency:'usd',client_reference_id:'search-1',metadata:{search_id:'search-1',user_id:'buyer'}};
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
 await store.saveCheckout('cs_test_fixture','search-1','buyer');assert.equal(await store.paid('search-1','buyer'),false);
 await store.confirm('cs_test_fixture','search-1','buyer');assert.equal(await store.paid('search-1','buyer'),true);
 assert.equal(await store.paid('search-1','another-user'),false);assert.equal(await store.paid('search-2','buyer'),false);
 assert.equal((await store.visible('search-1',true)).length,35);
 await store.confirm('cs_test_fixture','search-1','buyer');assert.equal(await store.paid('search-1','buyer'),true);
});
test('payment requires exact amount, currency, user, search and a completed paid one-off session',()=>{
 assert.equal(paidSessionMatches(session,'search-1','buyer'),true);
 for(const patch of [{payment_status:'unpaid'},{payment_status:'no_payment_required'},{status:'open'},{amount_total:10},{currency:'eur'},{mode:'subscription'},{client_reference_id:'other-search'},{metadata:{search_id:'search-1',user_id:'other-user'}}])assert.equal(paidSessionMatches({...session,...patch},'search-1','buyer'),false);
});
test('client claims and unpaid Stripe sessions cannot unlock a search',async t=>{
 stripeEnv(t);const {store,close}=fixture();t.after(close);await populate(store);await store.saveCheckout('cs_test_fixture','search-1','buyer');
 t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({...session,payment_status:'unpaid'})));
 assert.equal(await reconcilePayment(store,'search-1','buyer','cs_test_fixture'),false);assert.equal(await store.paid('search-1','buyer'),false);
 assert.equal(await reconcilePayment(store,'search-1','buyer','cs_test_unowned'),false);
});
test('verified payment survives a later visit and only opens the purchased search',async t=>{
 stripeEnv(t);const {store,close}=fixture();t.after(close);await populate(store);await populate(store,'search-2');await store.saveCheckout('cs_test_fixture','search-1','buyer');
 let calls=0;t.mock.method(globalThis,'fetch',async(url,options)=>{calls++;assert.equal(options.headers.Authorization,'Bearer sk_test_only');assert.ok(!url.includes('sk_test_only'));return new Response(JSON.stringify(session));});
 assert.equal(await reconcilePayment(store,'search-1','buyer'),true);assert.equal(await reconcilePayment(store,'search-1','buyer'),true);assert.equal(calls,1);
 assert.equal(await store.paid('search-2','buyer'),false);assert.equal((await store.visible('search-1',true)).length,35);
});
test('checkout uses server-fixed USD 10, single payment and stable idempotency',async t=>{
 stripeEnv(t);t.mock.method(globalThis,'fetch',async(url,options)=>{assert.equal(url,'https://api.stripe.com/v1/checkout/sessions');const body=new URLSearchParams(options.body);assert.equal(body.get('mode'),'payment');assert.equal(body.get('line_items[0][price_data][unit_amount]'),'1000');assert.equal(body.get('line_items[0][price_data][currency]'),'usd');assert.equal(body.get('metadata[user_id]'),'buyer');assert.equal(options.headers['Idempotency-Key'],'unlock:search-1:first');assert.ok(body.get('success_url').startsWith('https://example.com/?search=search-1'));return new Response(JSON.stringify({id:'cs_test_fixture',url:'https://checkout.stripe.com/c/pay/cs_test_fixture'}));});
 assert.ok((await createStripeCheckout('search-1','buyer','Product Manager','https://example.com')).url.startsWith('https://checkout.stripe.com/'));
 assert.equal(checkoutUrl('https://evil.example/checkout'),null);assert.equal(checkoutUrl('javascript:alert(1)'),null);
});
test('localized checkout returns to the same language without changing price or access',async t=>{
 stripeEnv(t);let requested='';t.mock.method(globalThis,'fetch',async(_url,options)=>{const body=new URLSearchParams(options.body);assert.ok(body.get('success_url').startsWith('https://example.com/'+requested+'?search=search-1'));assert.ok(body.get('cancel_url').includes('/'+requested+'?search=search-1&payment=cancelled'));assert.equal(body.get('locale'),requested==='en-ca'?'en':requested);assert.equal(body.get('line_items[0][price_data][unit_amount]'),'1000');assert.equal(body.get('line_items[0][price_data][currency]'),'usd');assert.equal(body.get('metadata[user_id]'),'buyer');return new Response(JSON.stringify({id:'cs_test_fixture',url:'https://checkout.stripe.com/c/pay/cs_test_fixture'}));});
 for(const locale of ['en-ca','de','fr']){requested=locale;await createStripeCheckout('search-1','buyer','Designer','https://example.com','first',locale);}
});
test('payments disabled by default cause no checkout calls',async t=>{
 const previous=process.env.STRIPE_PAYMENTS_ENABLED;delete process.env.STRIPE_PAYMENTS_ENABLED;t.after(()=>{if(previous!==undefined)process.env.STRIPE_PAYMENTS_ENABLED=previous;});let calls=0;t.mock.method(globalThis,'fetch',async()=>{calls++;return new Response('{}');});
 await assert.rejects(()=>createStripeCheckout('search-1','buyer','Product Manager','https://example.com'),/не подключён/);assert.equal(calls,0);
});
