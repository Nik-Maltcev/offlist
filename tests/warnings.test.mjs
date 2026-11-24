import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeWarnings} from '../lib/warnings.ts';
test('polling and persisted warning snapshots do not multiply the same provider or analysis warning',()=>{
 const coverage='Threads: limited coverage.',failure='Some posts need another analysis.';
 const first=mergeWarnings(coverage,failure),second=mergeWarnings(first,coverage),third=mergeWarnings(second,first);
 assert.equal(first,second);assert.equal(second,third);assert.equal(third.split('\n').length,2);
 assert.equal(mergeWarnings(coverage+' '+coverage),coverage);
});
