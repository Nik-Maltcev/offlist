import {alternateLanguages,publicLocales,siteOrigin} from '../../lib/locales';
import {blogAllArticles,blogArticleAlternates,blogArticlePath} from '../../lib/blog';
import {guideAllEntries,guideAlternatesForEntry,guidePath} from '../../lib/guides';

function xmlLinks(map:Record<string,string>){
 return Object.entries(map).map(([lang,url])=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${url}"/>`).join('');
}

export function GET(){
 const sectionUrls=['','/freelance','/for-hr','/blog','/guides'].flatMap(section=>{
  const links=xmlLinks(alternateLanguages(section));
  return publicLocales.map(l=>`<url><loc>${siteOrigin}/${l}${section}</loc>${links}</url>`);
 });
 const articleUrls=blogAllArticles().map(article=>{
  const links=xmlLinks(blogArticleAlternates(article.topicKey));
  return `<url><loc>${siteOrigin}${blogArticlePath(article.locale,article.slug)}</loc><lastmod>${article.updatedAt}</lastmod>${links}</url>`;
 });
 const guideUrls=guideAllEntries().filter(guide=>!guide.city).map(guide=>{
  const links=xmlLinks(guideAlternatesForEntry(guide));
  return `<url><loc>${siteOrigin}${guidePath(guide.locale,guide.slug)}</loc><lastmod>${guide.updatedAt}</lastmod>${links}</url>`;
 });
 const urls=[...sectionUrls,...articleUrls,...guideUrls].join('');
 return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+urls+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
