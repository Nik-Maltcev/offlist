import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {AccessStore} from '../lib/access.ts';
import {PLANS,durationMs} from '../lib/plans.ts';
import {createPassCheckout,passOrderMatches,paypalRequest,capturePaypalOrder,paypalApproveUrl} from '../lib/paywall.ts';
function fixture(t){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};t.after(()=>sqlite.close());return {db,sqlite,access:new AccessStore(db)};
}
function paypalEnv(t){const keys=['PAYPAL_CLIENT_ID','PAYPAL_CLIENT_SECRET','PAYPAL_PAYMENTS_ENABLED','PAYPAL_ENV'],old=keys.map(k=>process.env[k]);process.env.PAYPAL_CLIENT_ID='id_test';process.env.PAYPAL_CLIENT_SECRET='secret_test';process.env.PAYPAL_PAYMENTS_ENABLED='true';process.env.PAYPAL_ENV='sandbox';t.after(()=>{keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];});});}
const ORDER='5O190127TN364715T';
const completed=(passId,userId,over={})=>({id:ORDER,status:'COMPLETED',purchase_units:[{reference_id:passId,custom_id:userId,payments:{captures:[{status:'COMPLETED',amount:{currency_code:'USD',value:'9.90'}}]}}],...over});
const token=()=>new Response(JSON.stringify({access_token:'test-token',expires_in:3600}));
test('week-pass checkout charges a fixed USD 9.90 and returns to the localized account page',async t=>{
 paypalEnv(t);let requested='';
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);
  if(u.includes('/v1/oauth2/token'))return token();
  assert.equal(u,'https://api-m.sandbox.paypal.com/v2/checkout/orders');const body=JSON.parse(options.body);
  assert.equal(body.intent,'CAPTURE');assert.equal(body.purchase_units[0].amount.value,'9.90');assert.equal(body.purchase_units[0].amount.currency_code,'USD');
  assert.equal(body.purchase_units[0].reference_id,'pass-1');assert.equal(body.purchase_units[0].custom_id,'buyer');
  assert.ok(body.application_context.return_url.startsWith('https://offlist.work/'+requested+'/account?pass=pass-1'));
  assert.ok(body.application_context.cancel_url.includes('payment=cancelled'));
  assert.ok(!u.includes('secret_test'));
  return new Response(JSON.stringify({id:ORDER,status:'CREATED',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/checkoutnow?token='+ORDER}]}));});
 for(const locale of ['en-ca','de','fr','pt-br']){requested=locale;const r=await createPassCheckout('pass-1','buyer','week','Product Designer','https://offlist.work',locale);assert.equal(r.id,ORDER);assert.ok(r.url.startsWith('https://www.sandbox.paypal.com/'));}
 assert.equal(paypalApproveUrl('https://evil.example/checkout'),null);
});
test('pass payment requires exact USD 9.90, the right buyer and pass, and a completed capture',()=>{
 assert.equal(passOrderMatches(completed('pass-1','buyer'),'pass-1','buyer','week'),true);
 assert.equal(passOrderMatches(completed('pass-1','buyer',{status:'APPROVED'}),'pass-1','buyer','week'),false);
 assert.equal(passOrderMatches({status:'COMPLETED',purchase_units:[{reference_id:'pass-1',custom_id:'buyer',payments:{captures:[{status:'DECLINED',amount:{currency_code:'USD',value:'9.90'}}]}}]},'pass-1','buyer','week'),false);
 assert.equal(passOrderMatches(completed('pass-1','buyer',{purchase_units:[{reference_id:'pass-1',custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'USD',value:'0.90'}}]}}]}),'pass-1','buyer','week'),false);
 assert.equal(passOrderMatches(completed('pass-1','buyer',{purchase_units:[{reference_id:'pass-1',custom_id:'buyer',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'EUR',value:'9.90'}}]}}]}),'pass-1','buyer','week'),false);
 assert.equal(passOrderMatches(completed('other-pass','buyer'),'pass-1','buyer','week'),false);
 assert.equal(passOrderMatches(completed('pass-1','intruder'),'pass-1','buyer','week'),false);
});
test('a verified week pass activates a seven-day single-role grant; an unverified order does not',async t=>{
 paypalEnv(t);const {access}=fixture(t);const passId='pass-1';
 await access.createPending({id:passId,userId:'buyer',plan:'week',mode:'jobs',roleScope:['Product Designer'],source:'paypal_order',referenceId:ORDER});
 assert.equal((await access.entitlement('buyer','jobs',true)).plan,'free');
 assert.equal(await access.pending(passId,'intruder'),null);
 t.mock.method(globalThis,'fetch',async(url)=>{const u=String(url);if(u.includes('/v1/oauth2/token'))return token();return new Response(JSON.stringify(completed(passId,'buyer',{status:'APPROVED'})));});
 let order=await paypalRequest('/'+ORDER);
 assert.equal(passOrderMatches(order,passId,'buyer','week'),false);
 assert.equal((await access.entitlement('buyer','jobs',true)).plan,'free');
 t.mock.method(globalThis,'fetch',async(url)=>{const u=String(url);if(u.includes('/v1/oauth2/token'))return token();if(u.includes('/capture'))return new Response(JSON.stringify(completed(passId,'buyer')));return new Response(JSON.stringify(completed(passId,'buyer',{status:'APPROVED'})));});
 order=await paypalRequest('/'+ORDER);if(order.status==='APPROVED')order=await capturePaypalOrder(ORDER);
 assert.equal(passOrderMatches(order,passId,'buyer','week'),true);
 const now=Date.now();await access.activate(passId,now,now+durationMs('week'));
 const e=await access.entitlement('buyer','jobs',true);
 assert.equal(e.plan,'week');assert.equal(e.canCollect,true);assert.equal(e.rolesAllowed,1);assert.deepEqual(e.roleScope,['Product Designer']);assert.equal(e.expired,false);
 assert.ok(e.expiresAt-now>=PLANS.week.days*86400000-1000);
 const again=await access.pending(passId,'buyer');assert.equal(again.status,'active');
});