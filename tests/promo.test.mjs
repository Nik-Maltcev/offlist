import test from 'node:test';
import assert from 'node:assert/strict';
import {publicLocales} from '../lib/locales.ts';
import {discountedCents,formatUsd,isSeoPromoCode,SEO_PROMO_CODE,seoPromoCopy,withPromoParam} from '../lib/promo.ts';
import {passOrderMatches} from '../lib/paywall.ts';

test('OFFLIST30 promo code calculates exact 30% discount for Jobs/Freelance and HR Week Passes',()=>{
 assert.equal(isSeoPromoCode('OFFLIST30'),true);
 assert.equal(isSeoPromoCode(' offlist30 '),true);
 assert.equal(isSeoPromoCode('INVALID'),false);
 assert.equal(discountedCents(990,'OFFLIST30'),693);
 assert.equal(formatUsd(discountedCents(990,'OFFLIST30')),'$6.93');
 assert.equal(discountedCents(1990,'OFFLIST30'),1393);
 assert.equal(formatUsd(discountedCents(1990,'OFFLIST30')),'$13.93');
 assert.equal(discountedCents(990,'OTHER'),990);
});

test('passOrderMatches validates exact discounted and full amounts securely',()=>{
 const mkOrder=(value)=>({
  status:'COMPLETED',
  purchase_units:[{reference_id:'pass-1',custom_id:'user-1',payments:{captures:[{status:'COMPLETED',amount:{currency_code:'USD',value}}]}}],
 });
 assert.equal(passOrderMatches(mkOrder('6.93'),'pass-1','user-1','week','jobs',SEO_PROMO_CODE),true);
 assert.equal(passOrderMatches(mkOrder('6.93'),'pass-1','user-1','week','jobs'),false);
 assert.equal(passOrderMatches(mkOrder('9.90'),'pass-1','user-1','week','jobs'),true);
 assert.equal(passOrderMatches(mkOrder('13.93'),'pass-1','user-1','week','hr',SEO_PROMO_CODE),true);
 assert.equal(passOrderMatches(mkOrder('19.90'),'pass-1','user-1','week','hr'),true);
});

test('withPromoParam appends promo cleanly and public promo copy has no Cyrillic',()=>{
 assert.equal(withPromoParam('/en-ca'),'/en-ca?promo=OFFLIST30');
 assert.equal(withPromoParam('/en-ca?role=Data+Analyst'),'/en-ca?role=Data+Analyst&promo=OFFLIST30');
 const cyrillic=/[а-яё]/i;
 for(const locale of publicLocales){
  assert.ok(!cyrillic.test(JSON.stringify(seoPromoCopy[locale])),`Cyrillic in seoPromoCopy[${locale}]`);
 }
});
