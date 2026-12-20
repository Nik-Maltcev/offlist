import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyPostTrust} from '../lib/trust-signals.ts';

test('classifyPostTrust identifies founders, hiring managers, agencies, freshness, and scam signals',()=>{
 const now=Date.now();
 const founder=classifyPostTrust({headline:'Co-Founder & CTO at Acme',text:'Hiring a Senior Rust engineer, DM me!',postedAt:now-3*3600*1000},now);
 assert.equal(founder.authorRole,'founder');
 assert.equal(founder.isFresh24h,true);
 assert.equal(founder.scamRisk,'low');
 assert.equal(founder.directContact,true);

 const hm=classifyPostTrust({headline:'Engineering Manager at Stripe',text:'Looking for a backend dev to join my team.',postedAt:now-48*3600*1000},now);
 assert.equal(hm.authorRole,'hiring_manager');
 assert.equal(hm.isFresh24h,false);

 const agency=classifyPostTrust({headline:'Senior Recruiter at Apex Staffing',text:'Hiring for our client in fintech.',postedAt:now-2*3600*1000},now);
 assert.equal(agency.authorRole,'agency');

 const scam=classifyPostTrust({headline:'Hiring Coordinator',text:'Kindly DM me on WhatsApp to earn $500/day no experience needed!',postedAt:now-1000},now);
 assert.equal(scam.scamRisk,'suspect');
 assert.ok(scam.scamReasons.length>=2);
});
