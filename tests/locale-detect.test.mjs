import test from 'node:test';
import assert from 'node:assert/strict';
import {detectLocale} from '../lib/locale-detect.ts';

test('detectLocale maps Accept-Language, country headers, and saved cookie with en-ca fallback',()=>{
 assert.equal(detectLocale({acceptLanguage:'de-DE,de;q=0.9,en-US;q=0.8'}),'de');
 assert.equal(detectLocale({acceptLanguage:'fr-CA,fr;q=0.9,en;q=0.8'}),'fr');
 assert.equal(detectLocale({acceptLanguage:'pt-BR,pt;q=0.9,en-US;q=0.8'}),'pt-br');
 assert.equal(detectLocale({acceptLanguage:'en-US,en;q=0.9,de;q=0.7'}),'en-ca');
 assert.equal(detectLocale({acceptLanguage:'ru-RU,ru;q=0.9'}),'en-ca');
 assert.equal(detectLocale({}),'en-ca');
 assert.equal(detectLocale({country:'BR'}),'pt-br');
 assert.equal(detectLocale({country:'DE'}),'de');
 assert.equal(detectLocale({country:'FR'}),'fr');
 assert.equal(detectLocale({cookieHeader:'foo=1; offlist_locale=fr',acceptLanguage:'de-DE',country:'DE'}),'fr');
 assert.equal(detectLocale({cookieHeader:'offlist_locale=invalid',acceptLanguage:'pt-PT'}),'pt-br');
});
