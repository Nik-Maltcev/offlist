import test from 'node:test';
import assert from 'node:assert/strict';
import {actorInput,FREE_APIFY_MAX_POSTS,FREE_APIFY_MAX_QUERIES,FREE_SEARCH_LIMIT,MAX_POSTS_PER_QUERY} from '../lib/apify.ts';

test('free tier caps Apify actorInput to 40 posts x 3 queries while paid keeps full power',()=>{
 assert.equal(FREE_SEARCH_LIMIT,2);
 const base={role:'Data Analyst',aliases:'BI Analyst, Analytics Engineer',language:'en',days:7,locale:'en-ca',mode:'jobs',source:'linkedin'};
 const freeInput=actorInput(base,['SQL Analyst','Product Analyst'],{maxPosts:FREE_APIFY_MAX_POSTS,maxQueries:FREE_APIFY_MAX_QUERIES});
 assert.equal(freeInput.maxPosts,40);
 assert.ok(freeInput.searchQueries.length<=3,'free search should cap query count to 3');

 const paidInput=actorInput(base,['SQL Analyst','Product Analyst']);
 assert.equal(paidInput.maxPosts,MAX_POSTS_PER_QUERY);
 assert.ok(paidInput.searchQueries.length>=freeInput.searchQueries.length);
});
