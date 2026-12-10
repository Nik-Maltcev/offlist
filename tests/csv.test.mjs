import test from 'node:test';
import assert from 'node:assert/strict';
import {toCsv,csvCell} from '../lib/csv.ts';
import {translate} from '../lib/i18n.ts';
test('CSV cells quote commas, quotes and newlines; quotes are doubled',()=>{
 assert.equal(csvCell('plain'),'"plain"');
 assert.equal(csvCell('a,b'),'"a,b"');
 assert.equal(csvCell('say "hi"'),'"say ""hi"""');
 assert.equal(csvCell('line1\nline2'),'"line1\nline2"');
 assert.equal(csvCell(''),'""');
});
test('CSV starts with a UTF-8 BOM and uses CRLF rows',()=>{
 const csv=toCsv(['Author','Role'],[['Alex','Designer'],['Sam','Dev']]);
 assert.ok(csv.startsWith('\uFEFF'));
 assert.equal(csv,'\uFEFF"Author","Role"\r\n"Alex","Designer"\r\n"Sam","Dev"\r\n');
});
test('an empty board exports just the header row',()=>{
 const csv=toCsv(['Author','Role'],[]);
 assert.equal(csv,'\uFEFF"Author","Role"\r\n');
});
test('unicode and embedded separators survive a round trip',()=>{
 const csv=toCsv(['Автор','Заметка'],[['София','написал в личку, жду ответ; "ок"']]);
 assert.ok(csv.includes('"София"'));
 assert.ok(csv.includes('"написал в личку, жду ответ; ""ок"""'));
});
test('formula-like cells are neutralized against spreadsheet formula injection',()=>{
 assert.equal(csvCell('=HYPERLINK("http://evil")'),'"\'=HYPERLINK(""http://evil"")"');
 assert.equal(csvCell('+cmd|a'),'"\'+cmd|a"');
 assert.equal(csvCell('-1+1'),'"\'-1+1"');
 assert.equal(csvCell('@SUM(A1:A2)'),'"\'@SUM(A1:A2)"');
 assert.equal(csvCell('normal text'),'"normal text"');
});
test('board export headers localize for every public locale',()=>{
 const keys=['Автор','Роль','Источник','Статус','Заметка','Приоритет','Ссылка','Дата'];
 const expected={'en-ca':['Author','Role','Source','Status','Note','Priority','Link','Date'],de:['Autor','Rolle','Quelle','Status','Notiz','Priorität','Link','Datum'],fr:['Auteur','Rôle','Source','Statut','Note','Priorité','Lien','Date'],'pt-br':['Autor','Cargo','Fonte','Status','Nota','Prioridade','Link','Data']};
 for(const locale of Object.keys(expected))assert.deepEqual(keys.map(k=>translate(locale,k)),expected[locale]);
});