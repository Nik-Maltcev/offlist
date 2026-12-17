import test from 'node:test';
import assert from 'node:assert/strict';
import {publicLocales,localeInfo} from '../lib/locales.ts';
import {blogAllArticles,blogArticleAlternates,blogArticleBySlug,blogArticlesForLocale,blogLocalePaths,blogUiCopy} from '../lib/blog.ts';

const expectedTopics=[
 'remote-social-jobs',
 'remote-tech-data-jobs',
 'find-freelance-projects',
 'freelance-contracts-rates',
 'creative-digital-freelance',
 'open-to-work-sourcing',
 'offlist-vs-job-boards',
 'offlist-vs-freelance-marketplaces',
 'offlist-hr-vs-linkedin-recruiter',
 'best-hidden-job-market-tools-2026',
 'best-open-to-work-sourcing-tools-2026',
 'find-freelance-clients-reddit-linkedin-2026',
 'linkedin-boolean-search-hiring-posts-2026',
 'best-ai-job-search-tools-2026',
 'best-ai-recruiting-sourcing-tools-2026',
];

test('every public locale has all expected blog topics with unique URL-safe slugs',()=>{
 for(const locale of publicLocales){
  const articles=blogArticlesForLocale(locale);
  assert.equal(articles.length,expectedTopics.length,`expected ${expectedTopics.length} articles for ${locale}`);
  const seenSlugs=new Set();
  const seenTopics=new Set();
  for(const article of articles){
   assert.equal(article.locale,locale);
   assert.match(article.slug,/^[a-z0-9-]+$/i,`slug should be URL-safe: ${article.slug}`);
   assert.ok(!seenSlugs.has(article.slug),`duplicate slug ${article.slug} in ${locale}`);
   seenSlugs.add(article.slug);
   seenTopics.add(article.topicKey);
   assert.equal(blogArticleBySlug(locale,article.slug)?.slug,article.slug);
   assert.ok(article.title.length>=25,`title too short: ${article.slug}`);
   assert.ok(article.description.length>=80,`description too short: ${article.slug}`);
   assert.ok(article.keyTakeaways.length>=3,`expected >=3 takeaways: ${article.slug}`);
   assert.ok(article.sections.length>=1,`expected >=1 section: ${article.slug}`);
   assert.ok(article.faq.length>=3,`expected >=3 FAQ items: ${article.slug}`);
   assert.ok(article.cta.href.startsWith('/'+locale),`CTA href should stay in locale ${locale}: ${article.cta.href}`);
  }
  for(const topic of expectedTopics){
   assert.ok(seenTopics.has(topic),`missing topic ${topic} in ${locale}`);
  }
 }
});

test('hreflang alternates and locale paths resolve for every topic',()=>{
 for(const topic of expectedTopics){
  const alts=blogArticleAlternates(topic);
  assert.ok(alts['x-default']?.startsWith('https://offlist.work/en-ca/blog/'),`missing x-default for ${topic}`);
  const paths=blogLocalePaths(topic);
  for(const locale of publicLocales){
   assert.ok(alts[localeInfo[locale].lang]?.startsWith(`https://offlist.work/${locale}/blog/`),`missing hreflang ${locale} for ${topic}`);
   assert.ok(paths[locale]?.startsWith(`/${locale}/blog/`),`missing locale path ${locale} for ${topic}`);
  }
 }
});

test('public blog content and UI copy contain no Cyrillic characters',()=>{
 const cyrillic=/[а-яё]/i;
 for(const locale of publicLocales){
  assert.ok(!cyrillic.test(JSON.stringify(blogUiCopy[locale])),`Cyrillic found in blogUiCopy[${locale}]`);
 }
 for(const article of blogAllArticles()){
  assert.ok(!cyrillic.test(JSON.stringify(article)),`Cyrillic found in article ${article.locale}/${article.slug}`);
 }
});
