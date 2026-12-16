import {localeInfo,publicLocales,siteOrigin,type SiteLocale} from './locales.ts';
import type {BlogArticle,BlogTopicKey,BlogUiCopy} from './blog-types.ts';
import {enBlogArticles} from './blog-en.ts';
import {deBlogArticles} from './blog-de.ts';
import {frBlogArticles} from './blog-fr.ts';
import {ptBlogArticles} from './blog-pt.ts';
import {comparisonBlogArticles} from './blog-comparisons.ts';
import {aioBlogArticles} from './blog-aio.ts';

export type {BlogArticle,BlogExamplePost,BlogFaq,BlogSection,BlogTable,BlogTopicKey,BlogUiCopy} from './blog-types.ts';

const articlesByLocale:Record<SiteLocale,BlogArticle[]>={
 'en-ca':[...enBlogArticles,...comparisonBlogArticles['en-ca'],...aioBlogArticles['en-ca']],
 de:[...deBlogArticles,...comparisonBlogArticles.de,...aioBlogArticles.de],
 fr:[...frBlogArticles,...comparisonBlogArticles.fr,...aioBlogArticles.fr],
 'pt-br':[...ptBlogArticles,...comparisonBlogArticles['pt-br'],...aioBlogArticles['pt-br']],
};

export const blogUiCopy:Record<SiteLocale,BlogUiCopy>={
 'en-ca':{
  navLabel:'Blog',
  indexTitle:'Offlist Blog — Remote Jobs, Freelance Briefs & Direct Hiring Guides',
  indexDescription:'Practical, people-first guides on finding remote jobs in LinkedIn and Reddit posts, winning direct freelance briefs, and sourcing open-to-work candidates.',
  indexEyebrow:'Field Guides · Offlist Blog',
  indexHeading:'Practical guides to finding opportunities before job boards',
  indexIntro:'Actionable playbooks for job seekers, independent contractors, and hiring teams using LinkedIn, Reddit, and Threads posts.',
  allFilter:'All guides',
  modeLabels:{jobs:'Jobs',freelance:'Freelance',hr:'FOR HR'},
  readArticle:'Read guide',
  minRead:'min read',
  updatedLabel:'Updated',
  authorLabel:'Offlist Editorial Team',
  homeLabel:'Home',
  blogLabel:'Blog',
  takeawaysHeading:'Key takeaways',
  exampleBadge:'Example signal',
  faqHeading:'Frequently asked questions',
  relatedHeading:'More guides',
  backToBlog:'All guides',
  footerTagline:'Opportunities start with a conversation.',
 },
 de:{
  navLabel:'Blog',
  indexTitle:'Offlist Blog — Remote-Jobs, Freelance-Projekte & Direkt-Sourcing',
  indexDescription:'Praxisnahe Leitfäden für Remote-Jobs über LinkedIn- und Reddit-Beiträge, direkte Freelance-Aufträge ohne Plattformgebühren und Kandidaten-Sourcing.',
  indexEyebrow:'Praxis-Leitfäden · Offlist Blog',
  indexHeading:'Praxisnahe Leitfäden für Chancen vor der Stellenanzeige',
  indexIntro:'Konkrete Strategien für Jobsuchende, Freelancer und HR-Teams, die LinkedIn-, Reddit- und Threads-Beiträge gezielt nutzen.',
  allFilter:'Alle Leitfäden',
  modeLabels:{jobs:'Stellen',freelance:'Freelance',hr:'FÜR HR'},
  readArticle:'Leitfaden lesen',
  minRead:'Min. Lesezeit',
  updatedLabel:'Aktualisiert',
  authorLabel:'Offlist Redaktion',
  homeLabel:'Startseite',
  blogLabel:'Blog',
  takeawaysHeading:'Das Wichtigste in Kürze',
  exampleBadge:'Beispiel-Signal',
  faqHeading:'Häufige Fragen',
  relatedHeading:'Weitere Leitfäden',
  backToBlog:'Alle Leitfäden',
  footerTagline:'Chancen beginnen mit einem Gespräch.',
 },
 fr:{
  navLabel:'Blog',
  indexTitle:'Blog Offlist — Emploi à distance, missions freelance et sourcing direct',
  indexDescription:'Guides pratiques pour repérer les emplois à distance dans les posts LinkedIn et Reddit, trouver des missions freelance directes et sourcer des candidats disponibles.',
  indexEyebrow:'Guides pratiques · Blog Offlist',
  indexHeading:'Guides pratiques pour repérer les opportunités avant les annonces',
  indexIntro:'Méthodes concrètes pour candidats, freelances et équipes RH qui exploitent les posts LinkedIn, Reddit et Threads.',
  allFilter:'Tous les guides',
  modeLabels:{jobs:'Emploi',freelance:'Freelance',hr:'POUR RH'},
  readArticle:'Lire le guide',
  minRead:'min de lecture',
  updatedLabel:'Mis à jour',
  authorLabel:'Équipe éditoriale Offlist',
  homeLabel:'Accueil',
  blogLabel:'Blog',
  takeawaysHeading:'Points clés à retenir',
  exampleBadge:'Exemple de signal',
  faqHeading:'Questions fréquentes',
  relatedHeading:'Autres guides',
  backToBlog:'Tous les guides',
  footerTagline:'Les opportunités commencent par un échange.',
 },
 'pt-br':{
  navLabel:'Blog',
  indexTitle:'Blog Offlist — Vagas Remotas, Projetos Freelance e Recrutamento Direto',
  indexDescription:'Guias práticos para encontrar vagas remotas em posts do LinkedIn e Reddit, fechar projetos freelancer diretos e localizar candidatos disponíveis.',
  indexEyebrow:'Guias Práticos · Blog Offlist',
  indexHeading:'Guias práticos para encontrar oportunidades antes dos portais',
  indexIntro:'Estratégias diretas para quem busca trabalho remoto, projetos freelancer ou profissionais disponíveis no LinkedIn, Reddit e Threads.',
  allFilter:'Todos os guias',
  modeLabels:{jobs:'Vagas',freelance:'Freelance',hr:'PARA RH'},
  readArticle:'Ler guia',
  minRead:'min de leitura',
  updatedLabel:'Atualizado em',
  authorLabel:'Equipe Editorial Offlist',
  homeLabel:'Início',
  blogLabel:'Blog',
  takeawaysHeading:'Principais pontos',
  exampleBadge:'Exemplo de sinal',
  faqHeading:'Perguntas frequentes',
  relatedHeading:'Mais guias',
  backToBlog:'Todos os guias',
  footerTagline:'As oportunidades começam com uma conversa.',
 },
};

export function blogArticlesForLocale(locale:SiteLocale):BlogArticle[]{
 return articlesByLocale[locale];
}

export function blogArticleBySlug(locale:SiteLocale,slug:string):BlogArticle|undefined{
 return articlesByLocale[locale].find(article=>article.slug===slug);
}

export function blogArticleByTopic(locale:SiteLocale,topicKey:BlogTopicKey):BlogArticle|undefined{
 return articlesByLocale[locale].find(article=>article.topicKey===topicKey);
}

export function blogAllArticles():BlogArticle[]{
 return publicLocales.flatMap(locale=>articlesByLocale[locale]);
}

export function blogArticlePath(locale:SiteLocale,slug:string):string{
 return `/${locale}/blog/${slug}`;
}

export function blogArticleAlternates(topicKey:BlogTopicKey):Record<string,string>{
 const entries:[string,string][]=[];
 for(const locale of publicLocales){
  const article=blogArticleByTopic(locale,topicKey);
  if(article)entries.push([localeInfo[locale].lang,siteOrigin+blogArticlePath(locale,article.slug)]);
 }
 const fallback=blogArticleByTopic('en-ca',topicKey);
 if(fallback)entries.push(['x-default',siteOrigin+blogArticlePath('en-ca',fallback.slug)]);
 return Object.fromEntries(entries);
}

export function blogLocalePaths(topicKey:BlogTopicKey):Partial<Record<SiteLocale,string>>{
 const out:Partial<Record<SiteLocale,string>>={};
 for(const locale of publicLocales){
  const article=blogArticleByTopic(locale,topicKey);
  if(article)out[locale]=blogArticlePath(locale,article.slug);
 }
 return out;
}
