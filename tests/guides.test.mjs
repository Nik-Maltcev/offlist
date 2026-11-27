import test from 'node:test';
import assert from 'node:assert/strict';
import {localeInfo,publicLocales} from '../lib/locales.ts';
import {guideRoles} from '../lib/guide-roles.ts';
import {guideAllEntries,guideAlternates,guideBySlug,guideLocalePaths,guideModes,guidesForLocale,guidesUiCopy} from '../lib/guides.ts';

test('guides catalog generates 150 roles x 3 modes per public locale with unique URL-safe slugs',()=>{
 assert.equal(guideRoles.length,150,'expected 150 curated roles');
 assert.equal(guideAllEntries().length,150*3*publicLocales.length,'expected 1800 total guide pages');
 for(const locale of publicLocales){
  const list=guidesForLocale(locale);
  assert.equal(list.length,450,`expected 450 guides for ${locale}`);
  const seen=new Set();
  for(const entry of list){
   assert.equal(entry.locale,locale);
   assert.match(entry.slug,/^[a-z0-9-]+$/i,`slug should be URL-safe: ${entry.slug}`);
   assert.ok(!seen.has(entry.slug),`duplicate slug ${entry.slug} in ${locale}`);
   seen.add(entry.slug);
   assert.equal(guideBySlug(locale,entry.slug)?.slug,entry.slug);
   assert.ok(entry.sampleQueries.length>=2,`missing sample queries for ${entry.slug}`);
   assert.ok(entry.signals.length>=3,`missing signals for ${entry.slug}`);
   assert.ok(entry.redFlags.length>=3,`missing red flags for ${entry.slug}`);
   assert.ok(entry.checklist.length>=3,`missing checklist for ${entry.slug}`);
   assert.ok(entry.faq.length>=3,`missing FAQ for ${entry.slug}`);
   assert.ok(entry.ctaHref.startsWith('/'+locale)&&entry.ctaHref.includes('?role='),`invalid CTA href: ${entry.ctaHref}`);
  }
 }
});

test('guides hreflang alternates and locale paths resolve for every role and mode',()=>{
 for(const role of guideRoles){
  for(const mode of guideModes){
   const alts=guideAlternates(role.id,mode);
   assert.ok(alts['x-default']?.startsWith('https://offlist.work/en-ca/guides/'));
   const paths=guideLocalePaths(role.id,mode);
   for(const locale of publicLocales){
    assert.ok(alts[localeInfo[locale].lang]?.startsWith(`https://offlist.work/${locale}/guides/`));
    assert.ok(paths[locale]?.startsWith(`/${locale}/guides/`));
   }
  }
 }
});

test('public guides content and UI copy contain no Cyrillic characters',()=>{
 const cyrillic=/[а-яё]/i;
 for(const locale of publicLocales){
  assert.ok(!cyrillic.test(JSON.stringify(guidesUiCopy[locale])),`Cyrillic found in guidesUiCopy[${locale}]`);
 }
 for(const entry of guideAllEntries()){
  assert.ok(!cyrillic.test(JSON.stringify(entry)),`Cyrillic found in guide ${entry.locale}/${entry.slug}`);
 }
});
