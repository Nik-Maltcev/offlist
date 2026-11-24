import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {AccessStore} from '../lib/access.ts';
import {BoardStore} from '../lib/board-store.ts';
import {SearchStore} from '../lib/search-store.ts';
import {PAID_BOARD_CAP,durationMs} from '../lib/plans.ts';
function fixture(t){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 function prepare(sql,values=[]){return {bind(...args){return prepare(sql,args);},async first(){return sqlite.prepare(sql).get(...values)??null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};}};}
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};t.after(()=>sqlite.close());return {db,sqlite,access:new AccessStore(db),board:new BoardStore(db),searches:new SearchStore(db)};
}
const input={role:'Recruiter',aliases:'',days:0,location:'',remote:false,hrOnly:false,hiringOnly:false};
async function seedSearch(searches,userId,n){
 await searches.create('s1',userId,'fp',input,'Recruiter');
 const posts=Array.from({length:n},(_,i)=>({id:String(i),author:'Recruiter',text:'We are hiring a recruiter '+i,headline:'HR',url:'',profileUrl:'',postedAt:Date.now()-i}));
 await searches.append(await searches.get('s1',userId),posts,0,n,n,true,'',0,0,'');
}
const collectLimit=(ent,count)=>ent.canCollect?Math.max(0,PAID_BOARD_CAP-count):0;
async function collect(access,board,userId,mode='jobs'){const ent=await access.entitlement(userId,mode,true);const count=await access.boardCount(userId,mode);await board.seed(userId,collectLimit(ent,count),mode);return access.boardCount(userId,mode);}
test('free users collect nothing: the board opens only after a pass',async t=>{
 const {access,board,searches}=fixture(t);await seedSearch(searches,'free',150);
 assert.equal(await collect(access,board,'free'),0);
 const ent=await access.entitlement('free','jobs',true);assert.equal(ent.canCollect,false);assert.equal(ent.freeRemaining,0);assert.equal(ent.expired,false);
 assert.equal(await collect(access,board,'free'),0);
 assert.equal((await board.list('free','jobs')).length,0);
});
test('an active week pass collects beyond the old free cap up to the paid ceiling',async t=>{
 const {access,board,searches}=fixture(t);await seedSearch(searches,'paid',150);const now=Date.now();
 await access.createGrant({id:'g',userId:'paid',plan:'week',mode:'jobs',roleScope:['Recruiter'],source:'paypal_order',referenceId:'O',startedAt:now,expiresAt:now+durationMs('week')});
 assert.equal(await collect(access,board,'paid'),150);
 const ent=await access.entitlement('paid','jobs',true);assert.equal(ent.plan,'week');assert.equal(ent.canCollect,true);
});
test('an expired pass is read-only: no new collection, but the board keeps its posts',async t=>{
 const {access,board,searches}=fixture(t);await seedSearch(searches,'exp',150);const now=Date.now();
 await access.createGrant({id:'g',userId:'exp',plan:'week',mode:'jobs',roleScope:['Recruiter'],source:'paypal_order',referenceId:'O',startedAt:now-2*durationMs('week'),expiresAt:now-1000});
 assert.equal(await collect(access,board,'exp'),0);
 const ent=await access.entitlement('exp','jobs',true);assert.equal(ent.expired,true);assert.equal(ent.canCollect,false);
 await board.add('exp',{postId:'manual-1',mode:'jobs',post:{id:'manual-1',text:'kept',author:'A',headline:'',url:'',profileUrl:'',postedAt:now},manual:true});
 assert.equal((await board.list('exp','jobs')).length,1);
});
test('collection limit never exceeds the paid ceiling even with many eligible posts',async t=>{
 const {access,board,searches}=fixture(t);await seedSearch(searches,'big',700);const now=Date.now();
 await access.createGrant({id:'g',userId:'big',plan:'month',mode:'jobs',roleScope:['Recruiter'],source:'paypal_subscription',referenceId:'S',startedAt:now,expiresAt:now+durationMs('month')});
 assert.equal(await collect(access,board,'big'),PAID_BOARD_CAP);
});
test('boards are isolated per mode: a jobs pass never fills the hr board',async t=>{
 const {access,board,searches}=fixture(t);const now=Date.now();
 await seedSearch(searches,'iso',10);
 await access.createGrant({id:'gj',userId:'iso',plan:'week',mode:'jobs',roleScope:['Recruiter'],source:'paypal_order',referenceId:'OJ',startedAt:now,expiresAt:now+durationMs('week')});
 assert.equal(await collect(access,board,'iso','jobs'),10);
 assert.equal(await collect(access,board,'iso','hr'),0);
 assert.equal((await board.list('iso','hr')).length,0);
 assert.equal((await board.list('iso','jobs')).length,10);
 await access.createGrant({id:'gh',userId:'iso',plan:'week',mode:'hr',roleScope:['Recruiter'],source:'paypal_order',referenceId:'OH',startedAt:now,expiresAt:now+durationMs('week')});
 assert.equal(await collect(access,board,'iso','hr'),0);
 await board.add('iso',{postId:'manual-hr',mode:'hr',post:{id:'manual-hr',text:'open to work',author:'B',headline:'',url:'',profileUrl:'',postedAt:now},manual:true});
 assert.equal((await board.list('iso','hr')).length,1);
 assert.equal((await board.list('iso','jobs')).length,10);
});