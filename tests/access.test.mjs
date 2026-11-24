import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {AccessStore} from '../lib/access.ts';
import {PLANS} from '../lib/plans.ts';
function fixture(t){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};t.after(()=>sqlite.close());return {db,sqlite,access:new AccessStore(db)};
}
function boardPosts(sqlite,userId,n){const now=Date.now();const stmt=sqlite.prepare('INSERT INTO board_posts(user_id,post_id,post_json,first_seen_at,updated_at) VALUES(?,?,?,?,?)');for(let i=0;i<n;i++)stmt.run(userId,'p'+i,'{}',now,now);}
const DAY=86400000;
test('free users have no board access until they buy a pass',async t=>{
 const {access,sqlite}=fixture(t);
 let e=await access.entitlement('u1','jobs',true);
 assert.equal(e.plan,'free');assert.equal(e.canCollect,false);assert.equal(e.freeRemaining,0);assert.equal(e.rolesAllowed,0);assert.equal(e.expired,false);
 boardPosts(sqlite,'u1',100);
 e=await access.entitlement('u1','jobs',true);
 assert.equal(e.canCollect,false);assert.equal(e.freeRemaining,0);assert.equal(e.expired,false);assert.equal(e.plan,'free');
});
test('an active week pass unlocks one role, expires to read-only, and renews',async t=>{
 const {access}=fixture(t);const now=Date.now();
 await access.createGrant({id:'g1',userId:'u1',plan:'week',mode:'jobs',roleScope:['Product Designer'],source:'paypal_order',referenceId:'ORDER1',startedAt:now,expiresAt:now+PLANS.week.days*DAY});
 let e=await access.entitlement('u1','jobs',true);
 assert.equal(e.plan,'week');assert.equal(e.canCollect,true);assert.equal(e.rolesAllowed,1);assert.deepEqual(e.roleScope,['Product Designer']);assert.equal(e.expired,false);
 await access.extend('g1',now-1000);
 e=await access.entitlement('u1','jobs',true);
 assert.equal(e.expired,true);assert.equal(e.canCollect,false);assert.equal(e.plan,'free');
 await access.extend('g1',Date.now()+PLANS.week.days*DAY);
 e=await access.entitlement('u1','jobs',true);
 assert.equal(e.plan,'week');assert.equal(e.canCollect,true);assert.equal(e.expired,false);
});
test('a monthly pass allows two roles (extra roles trimmed) and is found by payment reference',async t=>{
 const {access}=fixture(t);const now=Date.now();
 await access.createGrant({id:'g2',userId:'u2',plan:'month',mode:'jobs',roleScope:['A','B','C','D'],source:'paypal_subscription',referenceId:'SUB1',startedAt:now,expiresAt:now+PLANS.month.days*DAY});
 const e=await access.entitlement('u2','jobs',true);
 assert.equal(e.plan,'month');assert.equal(e.rolesAllowed,2);assert.deepEqual(e.roleScope,['A','B']);assert.equal(e.canCollect,true);
 const g=await access.byReference('paypal_subscription','SUB1');assert.equal(g.id,'g2');assert.equal(g.user_id,'u2');
});
test('cancelling stops collection and grants never leak across users',async t=>{
 const {access}=fixture(t);const now=Date.now();
 await access.createGrant({id:'g3',userId:'u3',plan:'week',mode:'jobs',roleScope:['X'],source:'paypal_order',referenceId:'O3',startedAt:now,expiresAt:now+DAY});
 assert.equal((await access.entitlement('u3','jobs',true)).plan,'week');
 const other=await access.entitlement('u4','jobs',true);assert.equal(other.plan,'free');assert.equal(other.canCollect,false);
 await access.setStatus('g3','cancelled');
 const e=await access.entitlement('u3','jobs',true);assert.equal(e.expired,true);assert.equal(e.canCollect,false);
});
test('a pass is scoped to its mode; legacy grants cover every mode',async t=>{
 const {access}=fixture(t);const now=Date.now();
 await access.createGrant({id:'gj',userId:'u5',plan:'week',mode:'jobs',roleScope:['Product Designer'],source:'paypal_order',referenceId:'OJ',startedAt:now,expiresAt:now+DAY});
 assert.equal((await access.entitlement('u5','jobs',true)).plan,'week');
 const hr=await access.entitlement('u5','hr',true);assert.equal(hr.plan,'free');assert.equal(hr.canCollect,false);assert.equal(hr.expired,false);
 const fl=await access.entitlement('u5','freelance',true);assert.equal(fl.plan,'free');assert.equal(fl.canCollect,false);
 await access.createGrant({id:'gl',userId:'u6',plan:'month',mode:'',roleScope:['A','B'],source:'paypal_subscription',referenceId:'OL',startedAt:now,expiresAt:now+PLANS.month.days*DAY});
 for(const m of ['jobs','hr','freelance']){const e=await access.entitlement('u6',m,true);assert.equal(e.plan,'month');assert.equal(e.canCollect,true);}
});