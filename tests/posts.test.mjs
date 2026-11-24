import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize, assess, queries, detectLanguage, allowedLanguages} from '../lib/posts.ts';
const now=Date.parse('2026-10-10T10:00:00Z');
const filters={role:'designer',aliases:'дизайнер',location:'',days:7,remote:false,hrOnly:false,hiringOnly:true};
const p={id:'x',text:'We are hiring a designer, remote',author:'A',headline:'Founder',url:'',profileUrl:'',postedAt:now-3600000};
test('keeps hiring by founders without forcing HR restriction',()=>assert.ok(assess(p,filters,now)));
test('rejects seeker posts, closed vacancies and unrelated posts',()=>{
 for(const text of ['Designer looking for a job. Open to work.','We are hiring a designer. Position filled.','Designer: my thoughts on hiring trends. Open to work.','We are hiring an analyst'])assert.equal(assess({...p,text},filters,now),null);
});
test('freshness excludes old, missing and future dates',()=>{
 for(const postedAt of [null,now-8*86400000,now+3600000])assert.equal(assess({...p,postedAt},filters,now),null);
 assert.ok(assess({...p,postedAt:null},{...filters,days:0},now));
});
test('normalization removes duplicates, parses timestamps and blocks non-LinkedIn links',()=>{
 const rows=normalize({data:{items:[{urn:'a',text:p.text,postedAt:now/1000,url:'https://www.linkedin.com/posts/example'},{urn:'a',text:p.text},{text:'other',url:'javascript:alert(1)',postedAt:'invalid'}]}});
 assert.equal(rows.length,2);assert.equal(rows[0].postedAt,now);assert.equal(rows[1].url,'');assert.equal(rows[1].postedAt,null);
 assert.equal(normalize([{text:'one'},{text:'two'}]).length,2);
});
test('local filters require geography, remote terms and HR headline',()=>{
 assert.equal(assess(p,{...filters,hrOnly:true},now),null);
 assert.equal(assess(p,{...filters,location:'London'},now),null);
 assert.equal(assess({...p,text:'We are hiring a designer. No remote.'},{...filters,remote:true},now),null);
});
test('query expansion caps paid requests and supports any role',()=>{
 assert.deepEqual(queries({role:'accountant',aliases:'бухгалтер'},'both'),['accountant','бухгалтер']);
 assert.equal(queries({role:'a',aliases:'b,c,d,e,f'},'both').length,6);
});
test('HarvestAPI response preserves post URL, author headline and publication date',()=>{
 const [post]=normalize([{id:'7514739756799455233',content:'We are hiring a product designer',linkedinUrl:'https://www.linkedin.com/posts/example',author:{name:'Recruiter',info:'Talent Acquisition',linkedinUrl:'https://www.linkedin.com/in/example'},postedAt:{timestamp:now,date:new Date(now).toISOString()}}]);
 assert.equal(post.url,'https://www.linkedin.com/posts/example');
 assert.equal(post.profileUrl,'https://www.linkedin.com/in/example');
 assert.equal(post.headline,'Talent Acquisition');
 assert.equal(post.postedAt,now);
 assert.ok(assess(post,{...filters,hrOnly:true},now));
});
test('detectLanguage separates ru/pt/de/fr from English hiring posts',()=>{
 assert.equal(detectLanguage('Ищем дизайнера в команду, удалённо'),'ru');
 assert.equal(detectLanguage('Estamos contratando um designer, remoto'),'pt');
 assert.equal(detectLanguage('Vaga aberta: designer. Remoto.'),'pt');
 assert.equal(detectLanguage('Wir suchen einen Designer, remote'),'de');
 assert.equal(detectLanguage('Nous recrutons un designer, poste à pourvoir'),'fr');
 assert.equal(detectLanguage('We are hiring a designer, remote'),'en');
 assert.equal(detectLanguage('We are hiring a designer in São Paulo, remote'),'en');
});
test('allowedLanguages maps locale combos to post-language sets',()=>{
 assert.deepEqual([...allowedLanguages('en')],['en']);
 assert.deepEqual([...allowedLanguages('both')].sort(),['en','ru']);
 assert.deepEqual([...allowedLanguages('de-en')].sort(),['de','en']);
 assert.deepEqual([...allowedLanguages('pt-en')].sort(),['en','pt']);
 assert.equal(allowedLanguages(undefined),null);
});
test('assess filters post language to the selected combo',()=>{
 const ru={...p,text:'Ищем дизайнера в команду, удалённо'};
 const pt={...p,text:'Estamos contratando um designer, remoto'};
 const de={...p,text:'Wir suchen einen Designer, remote'};
 assert.equal(assess(ru,{...filters,language:'en'},now),null);
 assert.equal(assess(pt,{...filters,language:'en'},now),null);
 assert.ok(assess(p,{...filters,language:'en'},now));
 assert.ok(assess(ru,{...filters,language:'both'},now));
 assert.equal(assess(pt,{...filters,language:'both'},now),null);
 assert.ok(assess(de,{...filters,language:'de-en'},now));
 assert.ok(assess(pt,{...filters,language:'pt-en'},now));
 assert.equal(assess(ru,{...filters,language:'pt-en'},now),null);
 assert.ok(assess(ru,{...filters,language:undefined},now));
});
