import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {AccessStore} from '../lib/access.ts';
import {PLANS,durationMs} from '../lib/plans.ts';
import {createSubscriptionCheckout,getSubscription,cancelSubscription,subscriptionEndsAt} from '../lib/paywall.ts';
function fixture(t){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};t.after(()=>sqlite.close());return {access:new AccessStore(db)};
}
function paypalEnv(t){const keys=['PAYPAL_CLIENT_ID','PAYPAL_CLIENT_SECRET','PAYPAL_PAYMENTS_ENABLED','PAYPAL_ENV','PAYPAL_MONTH_PLAN_ID'],old=keys.map(k=>process.env[k]);process.env.PAYPAL_CLIENT_ID='id_test';process.env.PAYPAL_CLIENT_SECRET='secret_test';process.env.PAYPAL_PAYMENTS_ENABLED='true';process.env.PAYPAL_ENV='sandbox';process.env.PAYPAL_MONTH_PLAN_ID='P-PLAN123';t.after(()=>{keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];});});}
const SUB='I-ABC123456789';
const token=()=>new Response(JSON.stringify({access_token:'test-token',expires_in:3600}));
const activeSub=(over={})=>({id:SUB,status:'ACTIVE',custom_id:'buyer',plan_id:'P-PLAN123',billing_info:{next_billing_time:new Date(Date.now()+durationMs('month')).toISOString(),last_payment:{time:new Date().toISOString()}},...over});
test('subscription checkout uses the configured plan, SUBSCRIBE_NOW and a localized account return',async t=>{
 paypalEnv(t);let requested='';
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);
  if(u.includes('/v1/oauth2/token'))return token();
  assert.equal(u,'https://api-m.sandbox.paypal.com/v1/billing/subscriptions');const body=JSON.parse(options.body);
  assert.equal(body.plan_id,'P-PLAN123');assert.equal(body.custom_id,'buyer');assert.equal(body.application_context.user_action,'SUBSCRIBE_NOW');
  assert.ok(body.application_context.return_url.startsWith('https://offlist.work/'+requested+'/account?sub=grant-1'));
  assert.ok(!u.includes('secret_test'));
  return new Response(JSON.stringify({id:SUB,status:'APPROVAL_PENDING',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/webapps/billing/subscriptions?token='+SUB}]}));});
 for(const locale of ['en-ca','de','fr','pt-br']){requested=locale;const r=await createSubscriptionCheckout('grant-1','buyer','P-PLAN123',['A','B'],'https://offlist.work',locale);assert.equal(r.id,SUB);assert.ok(r.url.startsWith('https://www.sandbox.paypal.com/'));}
});
test('an ACTIVE subscription activates a thirty-day two-role grant and sync extends it',async t=>{
 paypalEnv(t);const {access}=fixture(t);
 await access.createPending({id:'grant-1',userId:'buyer',plan:'month',mode:'jobs',roleScope:['A','B','C'],source:'paypal_subscription',referenceId:SUB});
 assert.equal((await access.entitlement('buyer','jobs',true)).plan,'free');
 t.mock.method(globalThis,'fetch',async(url)=>{const u=String(url);if(u.includes('/v1/oauth2/token'))return token();return new Response(JSON.stringify(activeSub()));});
 const sub=await getSubscription(SUB);assert.equal(sub.status,'ACTIVE');assert.equal(sub.custom_id,'buyer');
 const now=Date.now(),end=subscriptionEndsAt(sub,now);await access.activate('grant-1',now,end);
 let e=await access.entitlement('buyer','jobs',true);assert.equal(e.plan,'month');assert.equal(e.rolesAllowed,2);assert.deepEqual(e.roleScope,['A','B']);assert.equal(e.canCollect,true);assert.equal(e.grantId,'grant-1');
 const later=Date.now()+durationMs('month');
 t.mock.method(globalThis,'fetch',async(url)=>{const u=String(url);if(u.includes('/v1/oauth2/token'))return token();return new Response(JSON.stringify(activeSub({billing_info:{next_billing_time:new Date(later).toISOString(),last_payment:{time:new Date(now+durationMs('month')).toISOString()}}})));});
 const sub2=await getSubscription(SUB);await access.extend('grant-1',subscriptionEndsAt(sub2,Date.now()));
 e=await access.entitlement('buyer','jobs',true);assert.ok(e.expiresAt>=later-1000);assert.equal(e.expired,false);
});
test('a non-active subscription does not activate; cancel hits the cancel endpoint',async t=>{
 paypalEnv(t);const {access}=fixture(t);
 await access.createPending({id:'grant-2',userId:'buyer',plan:'month',mode:'jobs',roleScope:['A'],source:'paypal_subscription',referenceId:SUB});
 let cancelled=false;
 t.mock.method(globalThis,'fetch',async(url,options)=>{const u=String(url);if(u.includes('/v1/oauth2/token'))return token();
  if(u.endsWith('/cancel')){cancelled=true;assert.equal(options.method,'POST');assert.equal(JSON.parse(options.body).reason,'Cancelled by user');return new Response(null,{status:204});}
  return new Response(JSON.stringify(activeSub({status:'APPROVAL_PENDING'})));});
 const sub=await getSubscription(SUB);assert.notEqual(sub.status,'ACTIVE');
 assert.equal((await access.entitlement('buyer','jobs',true)).plan,'free');
 await cancelSubscription(SUB,'Cancelled by user');assert.equal(cancelled,true);
});
test('subscriptionEndsAt prefers next billing time, then last payment plus a month, then fallback',()=>{
 const now=Date.now(),next=now+durationMs('month'),last=now-1000;
 assert.equal(subscriptionEndsAt({billing_info:{next_billing_time:new Date(next).toISOString()}},now),next);
 assert.equal(subscriptionEndsAt({billing_info:{last_payment:{time:new Date(last).toISOString()}}},now),last+durationMs('month'));
 assert.equal(subscriptionEndsAt({},now),now+durationMs('month'));
 assert.equal(subscriptionEndsAt(null,now),now+durationMs('month'));
});