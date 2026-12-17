import type {SiteLocale} from './locales';
import type {SearchMode} from './freelance';

export type BlogTopicKey =
 | 'remote-social-jobs'
 | 'remote-tech-data-jobs'
 | 'find-freelance-projects'
 | 'freelance-contracts-rates'
 | 'creative-digital-freelance'
 | 'open-to-work-sourcing'
 | 'offlist-vs-job-boards'
 | 'offlist-vs-freelance-marketplaces'
 | 'offlist-hr-vs-linkedin-recruiter'
 | 'best-hidden-job-market-tools-2026'
 | 'best-open-to-work-sourcing-tools-2026'
 | 'find-freelance-clients-reddit-linkedin-2026'
 | 'linkedin-boolean-search-hiring-posts-2026'
 | 'best-ai-job-search-tools-2026'
 | 'best-ai-recruiting-sourcing-tools-2026';

export type BlogTable = {
 caption?: string;
 headers: string[];
 rows: string[][];
};

export type BlogExamplePost = {
 source: 'linkedin' | 'reddit' | 'threads';
 label: string;
 author: string;
 snippet: string;
 takeaway: string;
};

export type BlogSection = {
 heading: string;
 paragraphs: string[];
 bullets?: string[];
 table?: BlogTable;
 example?: BlogExamplePost;
};

export type BlogFaq = {
 question: string;
 answer: string;
};

export type BlogArticle = {
 topicKey: BlogTopicKey;
 locale: SiteLocale;
 slug: string;
 mode: SearchMode;
 title: string;
 description: string;
 h1: string;
 eyebrow: string;
 publishedAt: string;
 updatedAt: string;
 readingMinutes: number;
 intro: string;
 keyTakeaways: string[];
 sections: BlogSection[];
 faq: BlogFaq[];
 cta: {
  heading: string;
  body: string;
  buttonLabel: string;
  href: string;
 };
};

export type BlogUiCopy = {
 navLabel: string;
 indexTitle: string;
 indexDescription: string;
 indexEyebrow: string;
 indexHeading: string;
 indexIntro: string;
 allFilter: string;
 modeLabels: Record<SearchMode, string>;
 readArticle: string;
 minRead: string;
 updatedLabel: string;
 authorLabel: string;
 homeLabel: string;
 blogLabel: string;
 takeawaysHeading: string;
 exampleBadge: string;
 faqHeading: string;
 relatedHeading: string;
 backToBlog: string;
 footerTagline: string;
};
