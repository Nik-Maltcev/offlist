import test from 'node:test';
import assert from 'node:assert/strict';
import {detectLanguage,matchesLanguage,matchesLocation,assess,type Post,type Filters} from '../lib/posts.ts';

const basePost=(text:string,extra:Partial<Post>={}):Post=>({
 id:'p1',
 text,
 author:'Jane Doe',
 headline:'Hiring Manager',
 url:'https://www.linkedin.com/posts/p1',
 profileUrl:'https://www.linkedin.com/in/janedoe',
 postedAt:Date.now()-3600000,
 source:'linkedin',
 ...extra,
});

const baseFilters=(extra:Partial<Filters>={}):Filters=>({
 role:'Data Analyst',
 aliases:'',
 location:'',
 days:7,
 remote:false,
 hrOnly:false,
 hiringOnly:false,
 mode:'jobs',
 source:'linkedin',
 language:'en',
 ...extra,
});

test('detectLanguage rejects Spanish, Polish, Dutch, Italian, Arabic, and CJK as other instead of en',()=>{
 assert.equal(detectLanguage('Estamos buscando un Data Analyst para nuestro equipo en Madrid. Vacante remota!'),'other');
 assert.equal(detectLanguage('Szukamy Data Analyst do naszego zespołu! Praca zdalna, dołącz do nas.'),'other');
 assert.equal(detectLanguage('Wij zoeken een nieuwe collega als Data Analyst voor ons bedrijf. Vacature!'),'other');
 assert.equal(detectLanguage('Cerchiamo un Data Analyst per la nostra azienda. Posizione aperta!'),'other');
 assert.equal(detectLanguage('نحن نبحث عن محلل بيانات للانضمام إلى فريقنا عن بعد'),'other');
 assert.equal(detectLanguage('我们正在招聘一名远程数据分析师加入团队'),'other');
 assert.equal(detectLanguage('We are hiring a Data Analyst to join our remote team in Toronto.'),'en');
 assert.equal(detectLanguage('Wir suchen eine Data Analyst für unser Team in Berlin.'),'de');
 assert.equal(detectLanguage('Nous recrutons un Data Analyst pour rejoindre notre équipe à Paris.'),'fr');
 assert.equal(detectLanguage('Estamos contratando Data Analyst para vaga remota no Brasil!'),'pt');
 assert.equal(detectLanguage('Ищем Data Analyst в команду, удалённая работа.'),'ru');
});

test('matchesLanguage enforces AI other verdict and never falls back to English',()=>{
 const spanishWithAi=basePost('Buscamos Data Analyst para nuestro equipo',{
  analysis:{role:'Data Analyst',kind:'hiring',confidence:0.95,reason:'Hiring',evidence:'Buscamos Data Analyst',relevance:'match',relevanceConfidence:0.95,roleEvidence:'Data Analyst',roleEvidenceSource:'text',language:'other'},
 });
 assert.equal(matchesLanguage(spanishWithAi,'en'),false);
 assert.equal(matchesLanguage(spanishWithAi,'de-en'),false);
 assert.equal(assess(spanishWithAi,baseFilters({language:'en'})),null);

 const englishPost=basePost('We are hiring a Data Analyst in Toronto',{
  analysis:{role:'Data Analyst',kind:'hiring',confidence:0.95,reason:'Hiring',evidence:'hiring a Data Analyst',relevance:'match',relevanceConfidence:0.95,roleEvidence:'Data Analyst',roleEvidenceSource:'text',language:'en'},
 });
 assert.equal(matchesLanguage(englishPost,'en'),true);
 assert.equal(matchesLanguage(englishPost,'fr'),false);
 assert.ok(assess(englishPost,baseFilters({language:'en'})));
 assert.equal(assess(englishPost,baseFilters({language:'fr'})),null);
});

test('matchesLocation expands country names to major cities and strips diacritics',()=>{
 assert.equal(matchesLocation('Hiring a Data Analyst in Toronto (hybrid)','Canada'),true);
 assert.equal(matchesLocation('Hiring a Data Analyst in Montréal','Canada'),true);
 assert.equal(matchesLocation('Hiring a Data Analyst in Austin, TX','Canada'),false);
 assert.equal(matchesLocation('Wir suchen einen Data Analyst in München','Germany'),true);
 assert.equal(matchesLocation('Nous recrutons un Data Analyst à Lyon','France'),true);
 assert.equal(matchesLocation('Vaga de Data Analyst em São Paulo','Brazil'),true);
 assert.equal(matchesLocation('Remote Data Analyst in Berlin','Berlin'),true);
});
