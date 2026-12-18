import test from 'node:test';
import assert from 'node:assert/strict';
import {actorInput,FREE_APIFY_MAX_POSTS,FREE_APIFY_MAX_QUERIES,FREE_SEARCH_LIMIT,MAX_POSTS_PER_QUERY,PAID_APIFY_MAX_QUERIES} from '../lib/apify.ts';
import {PLANS,HR_PLANS,searchesFor} from '../lib/plans.ts';

test('free tier caps Apify actorInput to 40x3 and paid tier uses 150x6 with 1/3/10 search packs',()=>{
 assert.equal(FREE_SEARCH_LIMIT,3);
 assert.equal(MAX_POSTS_PER_QUERY,150);
 assert.equal(PAID_APIFY_MAX_QUERIES,6);
 assert.equal(searchesFor('single'),1);
 assert.equal(PLANS.single.amountCents,290);
 assert.equal(HR_PLANS.single.amountCents,590);
 assert.equal(searchesFor('week'),3);
 assert.equal(searchesFor('month'),10);

 const base={role:'Data Analyst',aliases:'BI Analyst, Analytics Engineer',language:'en',days:7,locale:'en-ca',mode:'jobs',source:'linkedin'};
 const freeInput=actorInput(base,['SQL Analyst','Product Analyst'],{maxPosts:FREE_APIFY_MAX_POSTS,maxQueries:FREE_APIFY_MAX_QUERIES});
 assert.equal(freeInput.maxPosts,40);
 assert.ok(freeInput.searchQueries.length<=3,'free search should cap query count to 3');

 const paidInput=actorInput(base,['SQL Analyst','Product Analyst']);
 assert.equal(paidInput.maxPosts,150);
 assert.ok(paidInput.searchQueries.length<=6,'paid search should cap query count to 6');
 assert.ok(paidInput.searchQueries.length>=freeInput.searchQueries.length);

 const locInput=actorInput({...base,role:'AI Engineer',aliases:'',location:'Canada'},['Machine Learning Engineer','ML Engineer','LLM Engineer'],{maxPosts:FREE_APIFY_MAX_POSTS,maxQueries:FREE_APIFY_MAX_QUERIES});
 assert.equal(locInput.searchQueries.length,3);
 assert.ok(locInput.searchQueries.some(q=>q.includes('"Canada"')),'location must be included in Apify search queries');
 assert.ok(locInput.searchQueries.some(q=>q.includes('AND (')),'free query slice must keep the hiring-focused query');
});
