import test from 'node:test';
import assert from 'node:assert/strict';
import {filterBoard,sortBoard,countByStatus,boardRoles,isBoardStatus,defaultBoardFilters,STATUS_ORDER} from '../lib/board.ts';

const item=(over={})=>({postId:'p1',status:'new',note:'',priority:0,role:'Product Designer',source:'linkedin',searchId:'s1',isHiring:true,score:3,postedAt:1000,firstSeenAt:1,updatedAt:1,manual:false,post:{id:'p1',text:'We are hiring a Product Designer in Toronto',author:'Alex Morgan',headline:'Recruiter',url:'',profileUrl:'',postedAt:1000},...over});

test('isBoardStatus accepts only the five pipeline statuses',()=>{
 for(const s of ['new','saved','applied','rejected','archived'])assert.ok(isBoardStatus(s));
 for(const s of ['ALL','deleted','',null,undefined,'active'])assert.equal(isBoardStatus(s),false);
});

test('default "all" view hides archived but keeps the active pipeline',()=>{
 const items=[item({postId:'a'}),item({postId:'b',status:'applied'}),item({postId:'c',status:'archived'})];
 const out=filterBoard(items,defaultBoardFilters);
 assert.deepEqual(out.map(i=>i.postId),['a','b']);
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,status:'archived'}).map(i=>i.postId),['c']);
});

test('status, source and role filters narrow the board',()=>{
 const items=[item({postId:'a',status:'applied',source:'linkedin',role:'Product Designer'}),item({postId:'b',status:'new',source:'reddit',role:'Python Developer'}),item({postId:'c',status:'applied',source:'reddit',role:'Product Designer'})];
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,status:'applied'}).map(i=>i.postId),['a','c']);
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,source:'reddit'}).map(i=>i.postId),['b','c']);
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,role:'Python Developer'}).map(i=>i.postId),['b']);
});

test('query searches text, author, headline, role and note',()=>{
 const items=[item({postId:'a'}),item({postId:'b',post:{...item().post,text:'Python role',author:'Sam Lee'},note:'follow up Tuesday'})];
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,query:'toronto'}).map(i=>i.postId),['a']);
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,query:'sam lee'}).map(i=>i.postId),['b']);
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,query:'tuesday'}).map(i=>i.postId),['b']);
 assert.deepEqual(filterBoard(items,{...defaultBoardFilters,query:'nomatch'}),[]);
});

test('sort modes order by manual priority, freshness, signals and pipeline status',()=>{
 const items=[item({postId:'a',priority:1,postedAt:1000,score:3,status:'new'}),item({postId:'b',priority:5,postedAt:500,score:1,status:'applied'}),item({postId:'c',priority:0,postedAt:2000,score:5,status:'saved'})];
 assert.deepEqual(sortBoard(items,'manual').map(i=>i.postId),['b','a','c']);
 assert.deepEqual(sortBoard(items,'fresh').map(i=>i.postId),['c','a','b']);
 assert.deepEqual(sortBoard(items,'signals').map(i=>i.postId),['c','a','b']);
 assert.deepEqual(sortBoard(items,'status').map(i=>i.postId),['a','c','b']);
 assert.ok(STATUS_ORDER.new<STATUS_ORDER.archived);
});

test('countByStatus tallies each bucket and the active total',()=>{
 const items=[item({postId:'a'}),item({postId:'b',status:'applied'}),item({postId:'c',status:'applied'}),item({postId:'d',status:'archived'})];
 const c=countByStatus(items);
 assert.equal(c.new,1);assert.equal(c.applied,2);assert.equal(c.archived,1);assert.equal(c.active,3);
});

test('boardRoles returns sorted unique roles',()=>{
 const items=[item({postId:'a',role:'Python Developer'}),item({postId:'b',role:'Product Designer'}),item({postId:'c',role:'Python Developer'}),item({postId:'d',role:''})];
 assert.deepEqual(boardRoles(items),['Product Designer','Python Developer']);
});