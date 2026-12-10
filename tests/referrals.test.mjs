import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {ReferralStore,MAX_FREE_REFERRAL_CREDITS,normalizeRefCode} from '../lib/referrals.ts';
import {SearchStore} from '../lib/search-store.ts';

function fixture(t){
 const sqlite=new DatabaseSync(':memory:');
 for(const name of fs.readdirSync(new URL('../drizzle',import.meta.url)).filter(n=>n.endsWith('.sql')).sort()){
  sqlite.exec(fs.readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 }
 function prepare(sql,values=[]){
  return {
   bind(...args){return prepare(sql,args);},
   async first(){return sqlite.prepare(sql).get(...values)??null;},
   async all(){return {results:sqlite.prepare(sql).all(...values)};},
   async run(){const r=sqlite.prepare(sql).run(...values);return {...r,meta:{changes:r.changes}};},
  };
 }
 const db={prepare,async batch(statements){sqlite.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 t.after(()=>sqlite.close());
 return {db,referrals:new ReferralStore(db),searches:new SearchStore(db)};
}

test('normalizeRefCode accepts clean alphanumeric codes and rejects junk',()=>{
 assert.equal(normalizeRefCode(' ab12cd34 '), 'AB12CD34');
 assert.equal(normalizeRefCode('short'), '');
 assert.equal(normalizeRefCode(''), '');
 assert.equal(normalizeRefCode(null), '');
});

test('hybrid referral flow: friend first search grants unlock credit, spending unlocks search, paid friend grants 3-search pass',async t=>{
 const {referrals,searches}=fixture(t);
 const alice=await referrals.ensureCode('alice','1.1.1.1');
 assert.equal(alice.code.length,8);

 // Self-referral blocked
 assert.deepEqual(await referrals.claim('alice',alice.code,'1.1.1.1'),{claimed:false,reason:'self_referral'});

 // Friend Bob claims from a different IP
 assert.deepEqual(await referrals.claim('bob',alice.code,'2.2.2.2'),{claimed:true});
 assert.deepEqual(await referrals.claim('bob',alice.code,'2.2.2.2'),{claimed:false,reason:'already_claimed'});

 // Bob runs 1st search -> Alice earns 1 unlock credit
 assert.deepEqual(await referrals.onFirstSearch('bob','2.2.2.2'),{rewarded:true});
 // Repeat search does not double-reward
 assert.deepEqual(await referrals.onFirstSearch('bob','2.2.2.2'),{rewarded:false});

 const s1=await referrals.stats('alice');
 assert.equal(s1.signedUp,1);
 assert.equal(s1.activated,1);
 assert.equal(s1.paid,0);
 assert.equal(s1.unlockCredits,1);

 // Alice creates a search and unlocks it using her 1 referral credit
 await searches.create('search-1','alice','fp-1',{role:'Designer',mode:'jobs'},'Designer');
 assert.equal(await searches.paid('search-1','alice'),false);
 const spent=await referrals.spendUnlockCredit('alice','search-1');
 assert.deepEqual(spent,{unlocked:true,unlockCredits:0});
 assert.equal(await searches.paid('search-1','alice'),true);

 // Bob buys a pass -> Alice automatically receives an active 3-search week pass (any role)
 const paidReward=await referrals.onFriendPaid('bob');
 assert.deepEqual(paidReward,{rewarded:true,referrerUserId:'alice'});
 const quota=await searches.searchQuota('alice');
 assert.equal(quota.paid,true);
 assert.equal(quota.limit,3);
 await searches.create('search-2','alice','fp-2',{role:'Any Other Role',mode:'jobs'},'Any Other Role');
 assert.equal(await searches.paid('search-2','alice'),true);
});

test('anti-fraud: same IP as referrer, duplicate friend IP, and 3-credit cap are enforced',async t=>{
 const {referrals}=fixture(t);
 const {code}=await referrals.ensureCode('alice','10.0.0.1');

 // Same IP as referrer -> no free credit
 await referrals.claim('self-alt',code,'10.0.0.1');
 assert.deepEqual(await referrals.onFirstSearch('self-alt','10.0.0.1'),{rewarded:false});

 // Friend 1 from IP 20.0.0.1 -> rewarded (1/3)
 await referrals.claim('f1',code,'20.0.0.1');
 assert.deepEqual(await referrals.onFirstSearch('f1','20.0.0.1'),{rewarded:true});

 // Friend 2 from SAME IP 20.0.0.1 -> blocked!
 await referrals.claim('f2',code,'20.0.0.1');
 assert.deepEqual(await referrals.onFirstSearch('f2','20.0.0.1'),{rewarded:false});

 // Friends 3, 4, 5 from unique IPs -> cap at MAX_FREE_REFERRAL_CREDITS (3)
 await referrals.claim('f3',code,'20.0.0.3');
 assert.deepEqual(await referrals.onFirstSearch('f3','20.0.0.3'),{rewarded:true});
 await referrals.claim('f4',code,'20.0.0.4');
 assert.deepEqual(await referrals.onFirstSearch('f4','20.0.0.4'),{rewarded:true});
 await referrals.claim('f5',code,'20.0.0.5');
 assert.deepEqual(await referrals.onFirstSearch('f5','20.0.0.5'),{rewarded:false});

 const st=await referrals.stats('alice');
 assert.equal(st.unlockCredits,MAX_FREE_REFERRAL_CREDITS);
 assert.equal(st.freeCreditsEarned,MAX_FREE_REFERRAL_CREDITS);
});
