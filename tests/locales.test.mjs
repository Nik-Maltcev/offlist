import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {automaticAliases} from '../lib/roles.ts';
import {assess,queries} from '../lib/posts.ts';
import {validSearchInput} from '../lib/apify.ts';
import {uiCopy} from '../lib/ui-copy.ts';
import {serverCopy} from '../lib/server-copy.ts';

test('all interface copy has English, German and French translations',()=>{
 const rows=[...uiCopy,...serverCopy],dictionary=new Map(rows.map(r=>[r[0],r]));
 for(const file of ['app/radar.tsx','components/author-contact.tsx','components/market-guide.tsx','components/landing-showcase.tsx']){
  const tree=ts.createSourceFile(file,readFileSync(new URL('../'+file,import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const visit=node=>{if(ts.isCallExpression(node)&&node.expression.getText(tree)==='t'&&ts.isStringLiteral(node.arguments[0])){
   const key=node.arguments[0].text,row=dictionary.get(key);assert.ok(row,'Missing copy: '+key);
   for(const text of row.slice(1))assert.ok(text&&!/[а-яё]/i.test(text),'Untranslated copy: '+key);
  }ts.forEachChild(node,visit);};visit(tree);
 }
});
test('local titles preserve profession and queries use the selected languages',()=>{
 for(const [role,language,expected] of [['Produktmanager','de-en','Product Manager'],['Chef de produit','fr-en','Product Manager'],['Comptable','fr-en','Accountant']]){
  const aliases=automaticAliases(role,language);assert.ok(aliases.includes(expected));assert.ok(!aliases.includes('Project Manager'));
  const q=queries({role,aliases:''},language);assert.ok(q.length<=6&&q.length>0);assert.ok(q.every(s=>!/[а-яё]/i.test(s)));
  assert.ok(validSearchInput({role,aliases:'',language,days:7,locale:language.startsWith('de')?'de':'fr'}));
 }
 assert.equal(validSearchInput({role:'Designer',aliases:'',language:'invalid',days:7}),false);
});
test('German and French hiring, seeker and closed posts classify locally',()=>{
 const now=Date.now(),p={id:'local',author:'Example',headline:'Ressources humaines / Personalwesen',url:'',profileUrl:'',postedAt:now};
 for(const [role,text] of [['Produktdesigner','Wir suchen einen Produktdesigner. Homeoffice in Deutschland.'],['Designer produit','Nous recrutons un designer produit. Télétravail en France.']]){
  const f={role,aliases:'',location:'',days:7,remote:true,hrOnly:true,hiringOnly:true};
  assert.ok(assess({...p,text},f,now));
  for(const closed of ['Die Stelle ist besetzt.','Le poste est pourvu.'])assert.equal(assess({...p,text:text+' '+closed},f,now),null);
 }
 for(const text of ['Als Produktdesigner suche ich eine Stelle.','Designer produit, je cherche un emploi.'])assert.equal(assess({...p,text},{role:text.startsWith('Als')?'Produktdesigner':'Designer produit',aliases:'',location:'',days:7,remote:false,hrOnly:false,hiringOnly:false},now),null);
});
