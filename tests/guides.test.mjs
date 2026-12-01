import test from 'node:test';
import assert from 'node:assert/strict';
import {localeInfo,publicLocales} from '../lib/locales.ts';
import {guideRoles} from '../lib/guide-roles.ts';
import {cityFeaturedRoleIds,guideCitiesByLocale} from '../lib/guide-cities.ts';
import {guideAllEntries,guideAllForLocale,guideAlternates,guideAlternatesForEntry,guideBySlug,guideLocalePaths,guideModes,guidesForLocale,guidesUiCopy} from '../lib/guides.ts';

test('guides catalog generates 150 base roles + 45x6 city hubs across 3 modes and 4 locales (5,040 pages)',()=>{
 assert.equal(guideRoles.length,150,'expected 150 curated roles');
 assert.equal(cityFeaturedRoleIds.length,45,'expected 45 city-featured roles');
 const expectedBasePerLocale=150*3;
 const expectedCityPerLocale=45*6*3;
 const expectedTotalPerLocale=expectedBasePerLocale+expectedCityPerLocale;
 assert.equal(guideAllEntries().length,expectedTotalPerLocale*publicLocales.length,'expected 5040 total guide pages');

 for(const locale of publicLocales){
  assert.equal(guideCitiesByLocale[locale].length,6,`expected 6 cities for ${locale}`);
  assert.equal(guidesForLocale(locale).length,expectedBasePerLocale,`expected ${expectedBasePerLocale} base guides for ${locale}`);
  const allLocale=guideAllForLocale(locale);
  assert.equal(allLocale.length,expectedTotalPerLocale,`expected ${expectedTotalPerLocale} total guides for ${locale}`);
  const seen=new Set();
  for(const entry of allLocale){
   assert.equal(entry.locale,locale);
   assert.match(entry.slug,/^[a-z0-9-]+$/i,`slug should be URL-safe: ${entry.slug}`);
   assert.ok(!seen.has(entry.slug),`duplicate slug ${entry.slug} in ${locale}`);
   seen.add(entry.slug);
   assert.equal(guideBySlug(locale,entry.slug)?.slug,entry.slug);
   assert.ok(entry.sampleQueries.length>=2,`missing sample queries for ${entry.slug}`);
   assert.ok(entry.signals.length>=3,`missing signals for ${entry.slug}`);
   assert.ok(entry.redFlags.length>=3,`missing red flags for ${entry.slug}`);
   assert.ok(entry.checklist.length>=3,`missing checklist for ${entry.slug}`);
   assert.ok(entry.playbook.exampleSnippet.length>=30,`missing example snippet for ${entry.slug}`);
   assert.ok(entry.playbook.outreachTemplate.length>=40,`missing outreach template for ${entry.slug}`);
   assert.ok(entry.playbook.domainTip.length>=25,`missing domain tip for ${entry.slug}`);
   assert.ok(entry.faq.length>=3,`missing FAQ for ${entry.slug}`);
   assert.ok(entry.ctaHref.startsWith('/'+locale)&&entry.ctaHref.includes('?role='),`invalid CTA href: ${entry.ctaHref}`);
   if(entry.city){
    assert.ok(entry.ctaHref.includes('&location='),`city guide CTA should include location: ${entry.ctaHref}`);
    assert.ok(entry.city.industries.length>=3,`city industries missing for ${entry.slug}`);
    assert.ok(entry.city.communities.length>=2,`city communities missing for ${entry.slug}`);
    assert.ok(entry.city.workStyle.length>=20,`city workStyle missing for ${entry.slug}`);
    assert.ok(entry.city.payNote.length>=20,`city payNote missing for ${entry.slug}`);
    const alts=guideAlternatesForEntry(entry);
    assert.equal(Object.keys(alts).length,1,'city guides should have self-canonical locale hreflang');
   }
  }
 }
});

test('base guides hreflang alternates and locale paths resolve for every role and mode',()=>{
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
