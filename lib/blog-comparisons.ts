import type {SiteLocale} from './locales.ts';
import type {BlogArticle} from './blog-types.ts';

export const comparisonBlogArticles: Record<SiteLocale, BlogArticle[]> = {
 'en-ca': [
  {
   topicKey: 'offlist-vs-job-boards',
   locale: 'en-ca',
   slug: 'offlist-vs-linkedin-jobs-indeed-comparison',
   mode: 'jobs',
   eyebrow: 'Comparison · Jobs',
   title: 'Offlist vs LinkedIn Jobs & Indeed: Where to Apply First | Offlist',
   description: 'Direct comparison of searching social hiring posts with Offlist vs applying on LinkedIn Jobs and Indeed. Timing, competition, direct contact, and pricing compared.',
   h1: 'Offlist vs LinkedIn Jobs & Indeed: Which Finds Remote Roles Faster?',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist and traditional job boards solve different stages of the hiring timeline. Offlist scans LinkedIn and Reddit posts written by hiring managers and founders days before a formal listing hits portals, while LinkedIn Jobs and Indeed aggregate formal ATS listings after HR publishes them.',
   keyTakeaways: [
    'Use Offlist to reach hiring managers directly while a role has fewer than 20–30 replies.',
    'Traditional job boards remain useful for large enterprise roles with mandatory ATS intake.',
    'Offlist includes automatic title synonyms and optional work-email lookup, starting with 20 free matching posts per search.',
   ],
   sections: [
    {
     heading: 'How does Offlist compare to LinkedIn Jobs and Indeed?',
     paragraphs: [
      'The core difference is where the opportunity lives: Offlist searches unstructured social posts on LinkedIn and Reddit where decision-makers ask for direct messages or referrals, whereas Indeed and LinkedIn Jobs index formal job-board ads.',
     ],
     table: {
      headers: ['Criterion', 'Offlist (Post Search)', 'LinkedIn Jobs', 'Indeed'],
      rows: [
       ['Typical timing', '3–10 days before formal listing', 'After HR/ATS approval', 'After syndication to portals'],
       ['Who you contact', 'Hiring manager, founder, or internal recruiter directly', 'ATS queue / Easy Apply inbox', 'ATS queue / portal form'],
       ['Sources covered', 'LinkedIn posts + Reddit posts (separate feeds)', 'LinkedIn job ads only', 'Aggregated job ads'],
       ['Title expansion', 'Automatic profession synonyms across languages', 'Literal title / manual filters', 'Keyword matching'],
       ['Work email lookup', 'Built-in on-demand author email lookup', 'Not included', 'Not included'],
       ['Pricing', 'First 20 matching posts free; $9.90/week or $24.90/month', 'Free (Premium ~$40+/mo)', 'Free'],
      ],
     },
    },
    {
     heading: 'When should you choose Offlist over a job board?',
     paragraphs: [
      'Choose Offlist when you want higher reply rates on competitive remote or hybrid roles in Canada and North America. Reaching a VP of Engineering or Head of Marketing right after they post “we are hiring a Data Analyst, DM me” avoids competing against 400 automated Easy Apply resumes.',
     ],
     bullets: [
      'Best for tech, data, design, product, marketing, sales, and startup/scale-up roles.',
      'Ideal when your job title has multiple synonyms (e.g. Data Analyst / BI Developer / Analytics Engineer).',
      'Saves weekly time with a personal deduplicated board so you never review the same post twice.',
     ],
    },
    {
     heading: 'When are traditional job boards still the better choice?',
     paragraphs: [
      'Government, healthcare, unionized, and Fortune 500 roles almost always require a formal ATS application. The strongest job-search workflow combines both: check Offlist 2–3 times a week for early direct posts, and use job boards for formal enterprise pipelines.',
     ],
    },
   ],
   faq: [
    {
     question: 'Does Offlist replace LinkedIn Jobs or Indeed completely?',
     answer: 'No — it complements them by uncovering informal hiring posts on LinkedIn and Reddit that never appear on job boards or appear days earlier.',
    },
    {
     question: 'How much does Offlist cost for job seekers?',
     answer: 'The first 20 matching posts of every search are free after sign-in. Full search results and the personal board cost $9.90 USD for a 7-day Week Pass (1 role) or $24.90/month (up to 2 roles, cancel anytime).',
    },
    {
     question: 'Can Offlist find hiring posts from founders who do not have HR in their title?',
     answer: 'Yes. By default Offlist searches across founders, team leads, and recruiters so you do not miss manager-written posts.',
    },
   ],
   cta: {
    heading: 'Try searching live hiring posts for your profession',
    body: 'See the first 20 matching LinkedIn and Reddit hiring posts free after sign-in.',
    buttonLabel: 'Search hiring posts',
    href: '/en-ca',
   },
  },
  {
   topicKey: 'offlist-vs-freelance-marketplaces',
   locale: 'en-ca',
   slug: 'offlist-vs-upwork-fiverr-freelance-comparison',
   mode: 'freelance',
   eyebrow: 'Comparison · Freelance',
   title: 'Offlist vs Upwork & Fiverr: Direct Briefs Without Fees | Offlist',
   description: 'Compare finding direct freelance clients on LinkedIn & Reddit with Offlist vs bidding on Upwork and Fiverr. Fees, margins, competition, and client quality compared.',
   h1: 'Offlist vs Upwork & Fiverr: Comparing Direct Client Briefs and Bidding Platforms',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist helps freelancers find direct client briefs published on Reddit and LinkedIn with zero commission on your invoices, whereas Upwork and Fiverr act as intermediaries that charge platform fees and place dozens of bidders in price competition.',
   keyTakeaways: [
    'Offlist charges zero commission on your client contracts — you invoice clients directly.',
    'AI filtering separates real client briefs from other freelancers promoting their own services.',
    'Upwork and Fiverr remain useful for built-in escrow when you are just building your first portfolio.',
   ],
   sections: [
    {
     heading: 'How does Offlist Freelance compare to Upwork and Fiverr?',
     paragraphs: [
      'Freelance marketplaces monetize by taking a percentage of every invoice or charging for proposal credits (Connects). Offlist is a flat-rate discovery tool that surfaces public briefs so you negotiate and bill directly.',
     ],
     table: {
      headers: ['Criterion', 'Offlist Freelance', 'Upwork', 'Fiverr'],
      rows: [
       ['Commission on invoices', '0% (direct client billing)', '10% service fee + Connects', '20% seller fee'],
       ['How you get clients', 'Reply directly to LinkedIn & Reddit client posts', 'Bid against 20–80 proposals', 'Wait for buyers to pick your gig'],
       ['Noise filtering', 'AI separates buyer briefs from self-promotion', 'Manual filtering', 'Marketplace catalog'],
       ['Escrow / payment protection', 'Your own contract & deposit (30–50%)', 'Built-in escrow', 'Built-in escrow'],
       ['Pricing', 'First 20 matching posts free; $9.90/wk or $24.90/mo', 'Connects + 10% fee', '20% of revenue'],
      ],
     },
    },
    {
     heading: 'Who gets the highest ROI from Offlist Freelance?',
     paragraphs: [
      'Experienced designers, developers, marketers, copywriters, video editors, and consultants who already have 2–3 strong portfolio samples benefit most. Winning a single $2,000–$5,000 direct project avoids $200–$1,000 in marketplace commissions.',
     ],
    },
   ],
   faq: [
    {
     question: 'Does Offlist take a percentage of my freelance contracts?',
     answer: 'Never. Offlist charges 0% commission — you negotiate, contract, and invoice your client directly.',
    },
    {
     question: 'How does Offlist filter out other freelancers advertising themselves?',
     answer: 'Offlist’s Freelance mode evaluates each post’s intent to distinguish clients requesting help from freelancers promoting their own services.',
    },
    {
     question: 'Are Reddit and LinkedIn feeds searched separately?',
     answer: 'Yes. You can switch between Reddit and LinkedIn with the exact same role search without mixing results.',
    },
   ],
   cta: {
    heading: 'Discover direct freelance briefs without bidding fees',
    body: 'Review the first 20 matching freelance posts on Reddit and LinkedIn free after sign-in.',
    buttonLabel: 'Explore freelance briefs',
    href: '/en-ca/freelance',
   },
  },
  {
   topicKey: 'offlist-hr-vs-linkedin-recruiter',
   locale: 'en-ca',
   slug: 'offlist-for-hr-vs-linkedin-recruiter-comparison',
   mode: 'hr',
   eyebrow: 'Comparison · FOR HR',
   title: 'Offlist FOR HR vs LinkedIn Recruiter: Direct Sourcing | Offlist',
   description: 'Compare sourcing open-to-work candidates with Offlist FOR HR vs LinkedIn Recruiter. Cost, candidate intent, Threads + LinkedIn coverage, and reply rates.',
   h1: 'Offlist FOR HR vs LinkedIn Recruiter: Comparing Candidate Sourcing Tools',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist FOR HR focuses specifically on professionals who publicly post that they are open to work or taking on projects on LinkedIn and Threads, at a fraction of the cost of an enterprise LinkedIn Recruiter seat.',
   keyTakeaways: [
    'Offlist FOR HR costs $19.90/week or $49.90/month vs $170–$900+/month for LinkedIn Recruiter.',
    'Public candidate posts provide immediate context on availability, target roles, and remote preferences.',
    'AI verification filters out company job ads so recruiters only see real people seeking work.',
   ],
   sections: [
    {
     heading: 'How does Offlist FOR HR compare to LinkedIn Recruiter?',
     paragraphs: [
      'LinkedIn Recruiter is built for large enterprise sourcing teams messaging passive profiles at scale. Offlist FOR HR is built for lean recruiters, agencies, and hiring managers who want fast access to warm, actively available candidates.',
     ],
     table: {
      headers: ['Criterion', 'Offlist FOR HR', 'LinkedIn Recruiter Lite / Corp'],
      rows: [
       ['Primary signal', 'Public availability posts on LinkedIn & Threads', 'Static profiles + private Open-to-Work flag'],
       ['Candidate intent', 'High (author actively announced availability)', 'Mixed (mostly passive profiles)'],
       ['Sources covered', 'LinkedIn posts + Threads posts', 'LinkedIn only'],
       ['Noise filtering', 'AI confirms author is personally seeking work', 'Boolean filters'],
       ['Pricing', 'First 20 matching posts free; $19.90/wk or $49.90/mo', '~$170/mo (Lite) to $900+/mo (Corporate)'],
      ],
     },
    },
    {
     heading: 'When should a recruiting team use Offlist FOR HR?',
     paragraphs: [
      'Use Offlist FOR HR when you need to build a warm shortlist quickly without paying enterprise seat fees, or when you want to monitor fresh availability posts in English, German, French, Portuguese, or Russian across LinkedIn and Threads.',
     ],
    },
   ],
   faq: [
    {
     question: 'Does Offlist FOR HR show job ads mixed in with candidates?',
     answer: 'No. Offlist FOR HR verifies that the post author is personally looking for work or projects and excludes company job listings.',
    },
    {
     question: 'What languages can I search in Offlist FOR HR?',
     answer: 'You can search candidate posts in English, German, French, Portuguese, and Russian by profession.',
    },
    {
     question: 'How much does Offlist FOR HR cost?',
     answer: 'The first 20 matching candidate posts are free after sign-in. Full access is $19.90 USD for 7 days (1 role) or $49.90/month (up to 2 roles).',
    },
   ],
   cta: {
    heading: 'Find open-to-work candidates on LinkedIn & Threads',
    body: 'Run a profession search in Offlist FOR HR and review the first 20 matching candidate posts free.',
    buttonLabel: 'Open Offlist FOR HR',
    href: '/en-ca/for-hr',
   },
  },
 ],

 de: [
  {
   topicKey: 'offlist-vs-job-boards',
   locale: 'de',
   slug: 'offlist-vs-linkedin-jobs-stepstone-vergleich',
   mode: 'jobs',
   eyebrow: 'Vergleich · Stellen',
   title: 'Offlist vs. LinkedIn Jobs & Jobbörsen: Vergleich | Offlist',
   description: 'Direkter Vergleich: Beitragssuche mit Offlist vs. klassische Stellenanzeigen auf LinkedIn Jobs und Jobbörsen. Timing, Antwortquote und Preise im Überblick.',
   h1: 'Offlist vs. LinkedIn Jobs & Jobbörsen: Wo bewerben Sie sich zuerst?',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist durchsucht persönliche LinkedIn- und Reddit-Beiträge von Teamleads, Gründern und Recruitern — oft Tage bevor eine offizielle Stellenanzeige auf klassischen Jobbörsen erscheint.',
   keyTakeaways: [
    'Mit Offlist erreichen Sie Entscheider direkt, bevor Hunderte Portal-Bewerbungen eingehen.',
    'Klassische Jobbörsen bleiben wichtig für Konzerne mit festem ATS-Bewerbungsprozess.',
    'Die ersten 20 passenden Beiträge jeder Suche sind nach Anmeldung kostenlos.',
   ],
   sections: [
    {
     heading: 'Wie unterscheidet sich Offlist von LinkedIn Jobs und Jobbörsen?',
     paragraphs: [
      'Während Jobbörsen formelle Stellenanzeigen sammeln, findet Offlist informelle Einstellungssignale in normalen Beiträgen — inklusive automatischer deutscher und englischer Titel-Synonyme.',
     ],
     table: {
      headers: ['Kriterium', 'Offlist (Beitragssuche)', 'LinkedIn Jobs', 'Klassische Jobbörsen'],
      rows: [
       ['Zeitpunkt', '3–10 Tage vor formeller Anzeige', 'Nach interner HR-Freigabe', 'Nach Portal-Veröffentlichung'],
       ['Ansprechpartner', 'Teamlead, Gründer oder interner Recruiter direkt', 'ATS-Warteschlange / Easy Apply', 'Bewerbungsformular'],
       ['Quellen', 'LinkedIn- & Reddit-Beiträge (getrennt)', 'Nur LinkedIn-Anzeigen', 'Aggregierte Anzeigen'],
       ['Titel-Varianten', 'Automatische DE + EN Synonyme', 'Manuelle Suche', 'Stichwortsuche'],
       ['Kosten', '20 passende Beiträge gratis; 9,90 $/Wo. oder 24,90 $/Mo.', 'Kostenlos (Premium ab ~40 $/Mo.)', 'Kostenlos'],
      ],
     },
    },
    {
     heading: 'Wann lohnt sich Offlist besonders?',
     paragraphs: [
      'Besonders stark ist Offlist bei gefragten Remote- und Digitalrollen (IT, Daten, Produkt, Design, Marketing, Vertrieb), bei denen frühe Direktnachrichten an Teamleads deutlich höhere Antwortquoten erzielen als Massenbewerbungen.',
     ],
    },
   ],
   faq: [
    {
     question: 'Ersetzt Offlist klassische Jobbörsen komplett?',
     answer: 'Nein — Offlist ergänzt sie perfekt, indem es frühe Beiträge findet, die auf Jobbörsen noch gar nicht oder nie erscheinen.',
    },
    {
     question: 'Was kostet Offlist für Jobsuchende?',
     answer: 'Die ersten 20 passenden Beiträge jeder Suche sind kostenlos. Vollzugriff kostet 9,90 $ für 7 Tage (1 Beruf) oder 24,90 $/Monat (bis zu 2 Berufe).',
    },
    {
     question: 'Findet Offlist auch englischsprachige Remote-Beiträge für Deutschland?',
     answer: 'Ja. Die voreingestellte Kombination „Deutsch + Englisch“ deckt beide Sprachen in einem Durchlauf ab.',
    },
   ],
   cta: {
    heading: 'Aktuelle Einstellungsbeiträge für Ihren Beruf testen',
    body: 'Prüfen Sie die ersten 20 passenden LinkedIn- und Reddit-Beiträge kostenlos nach Anmeldung.',
    buttonLabel: 'Beiträge suchen',
    href: '/de',
   },
  },
  {
   topicKey: 'offlist-vs-freelance-marketplaces',
   locale: 'de',
   slug: 'offlist-vs-upwork-fiverr-freelance-vergleich',
   mode: 'freelance',
   eyebrow: 'Vergleich · Freelance',
   title: 'Offlist vs. Upwork & Fiverr: Aufträge ohne Gebühren | Offlist',
   description: 'Vergleich für Freelancer in Deutschland: Direkte Projektanfragen über Offlist vs. Bieterplattformen wie Upwork und Fiverr. Provisionen, Wettbewerb und Marge.',
   h1: 'Offlist vs. Upwork & Fiverr: Direkte Kundenanfragen ohne Plattform-Provision',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist findet direkte Kundenanfragen auf LinkedIn und Reddit ohne jede Umsatzprovision, während Freelance-Plattformen 10–20 % Gebühren verlangen und Dutzende Angebote in einen Preiswettbewerb zwingen.',
   keyTakeaways: [
    '0 % Provision auf Ihre Rechnungen — Sie rechnen direkt mit dem Auftraggeber ab.',
    'KI-Prüfung trennt echte Projektanfragen von Eigenwerbung anderer Freelancer.',
    'Pauschalpreis statt prozentualer Abgaben an Marktplätze.',
   ],
   sections: [
    {
     heading: 'Wie schneidet Offlist Freelance im Vergleich zu Upwork und Fiverr ab?',
     paragraphs: [
      'Der Hauptunterschied liegt im Geschäftsmodell: Marktplätze verdienen an jedem einzelnen Projekt mit, während Offlist Ihnen direkten Zugang zu öffentlichen Kundenanfragen gibt.',
     ],
     table: {
      headers: ['Kriterium', 'Offlist Freelance', 'Upwork', 'Fiverr'],
      rows: [
       ['Umsatzprovision', '0 % (direkte Rechnungsstellung)', '10 % Gebühr + Connects', '20 % Verkäufergebühr'],
       ['Akquise-Weg', 'Direkte Antwort auf LinkedIn- & Reddit-Posts', 'Bieterwettbewerb (20–80 Angebote)', 'Katalog-Listing'],
       ['Filterung', 'KI trennt Kundenbedarf von Eigenwerbung', 'Manuell', 'Marktplatz'],
       ['Preis', '20 passende Beiträge gratis; 9,90 $/Wo. oder 24,90 $/Mo.', 'Connects + 10 %', '20 % vom Umsatz'],
      ],
     },
    },
    {
     heading: 'Für wen lohnt sich der direkte Weg am meisten?',
     paragraphs: [
      'Für erfahrene Freelancer in IT, Design, Marketing, SEO, Copywriting und Beratung: Schon ein einziges direktes Projekt spart hunderte Euro an Plattformgebühren.',
     ],
    },
   ],
   faq: [
    {
     question: 'Berechnet Offlist eine Provision auf gewonnene Aufträge?',
     answer: 'Nein, 0 % Provision. Vertrag und Abrechnung laufen direkt zwischen Ihnen und dem Kunden.',
    },
    {
     question: 'Wie trennt Offlist echte Auftraggeber von Freelancer-Werbung?',
     answer: 'Der Freelance-Modus prüft den Kontext jedes Beitrags, um echten Projektbedarf von Eigenwerbung zu unterscheiden.',
    },
    {
     question: 'Kann ich Reddit und LinkedIn getrennt durchsuchen?',
     answer: 'Ja, beide Quellen bleiben getrennt und lassen sich mit demselben Beruf sofort umschalten.',
    },
   ],
   cta: {
    heading: 'Direkte Freelance-Anfragen ohne Provision finden',
    body: 'Die ersten 20 passenden Projektbeiträge sind nach der Anmeldung kostenlos.',
    buttonLabel: 'Projekte ansehen',
    href: '/de/freelance',
   },
  },
  {
   topicKey: 'offlist-hr-vs-linkedin-recruiter',
   locale: 'de',
   slug: 'offlist-fuer-hr-vs-linkedin-recruiter-vergleich',
   mode: 'hr',
   eyebrow: 'Vergleich · FÜR HR',
   title: 'Offlist FÜR HR vs. LinkedIn Recruiter: Vergleich | Offlist',
   description: 'Vergleich für HR-Teams und Recruiter: Verfügbare Kandidaten auf LinkedIn & Threads mit Offlist FÜR HR vs. LinkedIn Recruiter Lizenzen.',
   h1: 'Offlist FÜR HR vs. LinkedIn Recruiter: Direkt-Sourcing im Vergleich',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist FÜR HR findet Fachkräfte, die auf LinkedIn und Threads öffentlich ihre Verfügbarkeit teilen — zu einem Bruchteil der Kosten einer LinkedIn-Recruiter-Lizenz.',
   keyTakeaways: [
    '19,90 $/Woche oder 49,90 $/Monat statt 170–900+ $/Monat für Enterprise-Recruiter-Sitze.',
    'Öffentliche Verfügbarkeits-Posts liefern sofort Kontext zu Rolle, Starttermin und Remote-Wunsch.',
    'KI-Filter trennt echte Kandidaten von Stellenanzeigen anderer Unternehmen.',
   ],
   sections: [
    {
     heading: 'Wo liegen die Unterschiede zwischen Offlist FÜR HR und LinkedIn Recruiter?',
     paragraphs: [
      'LinkedIn Recruiter richtet sich an große Teams mit Fokus auf passive Kaltansprache. Offlist FÜR HR fokussiert sich auf aktiv suchende Kandidaten mit hoher Antwortbereitschaft.',
     ],
     table: {
      headers: ['Kriterium', 'Offlist FÜR HR', 'LinkedIn Recruiter Lite / Corp'],
      rows: [
       ['Hauptsignal', 'Öffentliche Verfügbarkeits-Beiträge (LinkedIn & Threads)', 'Profile + privates Open-to-Work-Flag'],
       ['Wechselbereitschaft', 'Hoch (Autor meldet Verfügbarkeit aktiv)', 'Gemischt (meist passiv)'],
       ['Quellen', 'LinkedIn + Threads', 'Nur LinkedIn'],
       ['Preis', '20 passende Beiträge gratis; 19,90 $/Wo. oder 49,90 $/Mo.', 'ca. 170 $/Mo. bis 900+ $/Mo.'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'Filtert Offlist FÜR HR Stellenanzeigen von Unternehmen heraus?',
     answer: 'Ja. Offlist FÜR HR prüft, ob die Person selbst Arbeit oder Projekte sucht, und blendet Unternehmensanzeigen aus.',
    },
    {
     question: 'Welche Sprachen werden unterstützt?',
     answer: 'Deutsch, Englisch, Französisch, Portugiesisch und Russisch.',
    },
    {
     question: 'Kann ich Offlist FÜR HR kostenlos testen?',
     answer: 'Ja, die ersten 20 passenden Kandidatenbeiträge jeder Suche sind nach Anmeldung kostenlos.',
    },
   ],
   cta: {
    heading: 'Verfügbare Kandidaten auf LinkedIn & Threads finden',
    body: 'Starten Sie eine Berufssuche in Offlist FÜR HR — die ersten 20 passenden Beiträge sind kostenlos.',
    buttonLabel: 'Offlist FÜR HR öffnen',
    href: '/de/for-hr',
   },
  },
 ],

 fr: [
  {
   topicKey: 'offlist-vs-job-boards',
   locale: 'fr',
   slug: 'offlist-vs-linkedin-jobs-indeed-comparatif',
   mode: 'jobs',
   eyebrow: 'Comparatif · Emploi',
   title: 'Offlist vs LinkedIn Jobs & Indeed : Comparatif | Offlist',
   description: 'Comparatif entre la recherche de posts LinkedIn/Reddit avec Offlist et les jobboards classiques (LinkedIn Jobs, Indeed). Timing, concurrence et tarifs.',
   h1: 'Offlist vs LinkedIn Jobs & Indeed : où postuler en premier ?',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist repère les posts LinkedIn et Reddit publiés par des managers et fondateurs plusieurs jours avant la mise en ligne officielle sur les jobboards comme LinkedIn Jobs ou Indeed.',
   keyTakeaways: [
    'Contactez directement le manager avant que l’annonce ne reçoive des centaines de CV.',
    'Les jobboards restent utiles pour les grands groupes avec processus ATS obligatoire.',
    'Les 20 premiers posts pertinents de chaque recherche sont gratuits après connexion.',
   ],
   sections: [
    {
     heading: 'Comment Offlist se compare-t-il à LinkedIn Jobs et Indeed ?',
     paragraphs: [
      'Offlist analyse les signaux de recrutement informels dans les posts sociaux, tandis que les jobboards agrègent des annonces formelles déjà largement diffusées.',
     ],
     table: {
      headers: ['Critère', 'Offlist (Posts)', 'LinkedIn Jobs', 'Indeed'],
      rows: [
       ['Timing', '3 à 10 jours avant l’annonce officielle', 'Après validation RH/ATS', 'Après syndication'],
       ['Contact', 'Manager, fondateur ou recruteur en direct', 'File ATS / Candidature simplifiée', 'Formulaire ATS'],
       ['Sources', 'Posts LinkedIn + Reddit (séparés)', 'Annonces LinkedIn', 'Annonces agrégées'],
       ['Tarif', '20 posts gratuits ; 9,90 $/sem. ou 24,90 $/mois', 'Gratuit (Premium ~40+ $/mois)', 'Gratuit'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'Offlist remplace-t-il totalement Indeed ou LinkedIn Jobs ?',
     answer: 'Non, il les complète en révélant des recrutements directs dans les posts qui n’apparaissent pas encore sur les portails.',
    },
    {
     question: 'Combien coûte Offlist ?',
     answer: 'Les 20 premiers posts pertinents sont gratuits. L’accès complet coûte 9,90 $ pour 7 jours ou 24,90 $/mois (jusqu’à 2 métiers).',
    },
    {
     question: 'Puis-je chercher en français et en anglais en même temps ?',
     answer: 'Oui, la combinaison « Français + English » est activée par défaut pour la France.',
    },
   ],
   cta: {
    heading: 'Testez la recherche de posts pour votre métier',
    body: 'Consultez gratuitement les 20 premiers posts pertinents sur LinkedIn et Reddit.',
    buttonLabel: 'Chercher des posts',
    href: '/fr',
   },
  },
  {
   topicKey: 'offlist-vs-freelance-marketplaces',
   locale: 'fr',
   slug: 'offlist-vs-malt-upwork-fiverr-comparatif',
   mode: 'freelance',
   eyebrow: 'Comparatif · Freelance',
   title: 'Offlist vs Malt, Upwork & Fiverr : Comparatif | Offlist',
   description: 'Comparez la prospection directe de missions freelance avec Offlist face aux plateformes à commission (Malt, Upwork, Fiverr).',
   h1: 'Offlist vs Malt, Upwork & Fiverr : missions directes sans commission',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist vous permet de repérer des demandes clients publiées directement sur LinkedIn et Reddit avec 0 % de commission sur vos factures, contrairement aux plateformes freelance classiques.',
   keyTakeaways: [
    '0 % de commission sur votre chiffre d’affaires — facturation directe au client.',
    'L’IA distingue les vrais besoins clients de l’autopromotion d’autres freelances.',
    'Abonnement fixe accessible (9,90 $/semaine ou 24,90 $/mois) après 20 posts gratuits.',
   ],
   sections: [
    {
     heading: 'Comparaison entre Offlist Freelance, Malt, Upwork et Fiverr',
     paragraphs: [
      'Sur une mission de 5 000 €, une commission de 10 % à 20 % représente 500 à 1 000 € de frais. Offlist supprime cet intermédiaire en vous donnant accès directement aux posts clients.',
     ],
     table: {
      headers: ['Critère', 'Offlist Freelance', 'Malt / Upwork', 'Fiverr'],
      rows: [
       ['Commission', '0 % (facturation directe)', '5–10 % + frais', '20 %'],
       ['Acquisition', 'Réponse directe aux posts LinkedIn & Reddit', 'Mise en concurrence sur profil/offres', 'Catalogue de services'],
       ['Filtrage du bruit', 'IA sépare clients et autopromotion', 'Modération plateforme', 'Catalogue'],
       ['Coût fixe', '20 posts gratuits ; 9,90 $/sem. ou 24,90 $/mois', 'Commission par mission', 'Commission par commande'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'Offlist prélève-t-il une commission sur mes missions ?',
     answer: 'Jamais : 0 % de commission. Vous contractualisez et facturez directement votre client.',
    },
    {
     question: 'Comment éviter les posts d’autres freelances qui cherchent du travail ?',
     answer: 'Le mode Freelance d’Offlist analyse l’intention du post pour ne retenir que les clients qui expriment un besoin.',
    },
    {
     question: 'Puis-je basculer entre Reddit et LinkedIn avec le même métier ?',
     answer: 'Oui, chaque source reste séparée et commutable en un clic.',
    },
   ],
   cta: {
    heading: 'Trouvez des missions directes sans commission',
    body: 'Les 20 premiers posts freelance pertinents sont gratuits après connexion.',
    buttonLabel: 'Voir les missions',
    href: '/fr/freelance',
   },
  },
  {
   topicKey: 'offlist-hr-vs-linkedin-recruiter',
   locale: 'fr',
   slug: 'offlist-pour-rh-vs-linkedin-recruiter-comparatif',
   mode: 'hr',
   eyebrow: 'Comparatif · POUR RH',
   title: 'Offlist POUR RH vs LinkedIn Recruiter | Offlist',
   description: 'Comparatif pour recruteurs : sourcer les candidats disponibles sur LinkedIn et Threads avec Offlist POUR RH vs LinkedIn Recruiter.',
   h1: 'Offlist POUR RH vs LinkedIn Recruiter : sourcing de candidats disponibles',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'Offlist POUR RH cible les professionnels qui annoncent publiquement leur disponibilité sur LinkedIn et Threads, avec un coût mensuel largement inférieur à une licence LinkedIn Recruiter.',
   keyTakeaways: [
    '19,90 $/semaine ou 49,90 $/mois contre 170 à 900+ $/mois pour LinkedIn Recruiter.',
    'Candidats actifs et immédiatement réactifs plutôt que chasse à froid.',
    'Vérification IA qui exclut les offres d’emploi d’entreprises.',
   ],
   sections: [
    {
     heading: 'Offlist POUR RH vs LinkedIn Recruiter en un coup d’œil',
     paragraphs: [
      'Si votre priorité est d’identifier rapidement des profils immédiatement disponibles en CDI ou freelance sans budget licence entreprise, Offlist POUR RH va droit au but.',
     ],
     table: {
      headers: ['Critère', 'Offlist POUR RH', 'LinkedIn Recruiter Lite / Corp'],
      rows: [
       ['Signal clé', 'Posts publics de disponibilité (LinkedIn & Threads)', 'Profils statiques + badge privé'],
       ['Intention candidat', 'Élevée (recherche annoncée)', 'Mixte (majoritairement passif)'],
       ['Sources', 'LinkedIn + Threads', 'LinkedIn uniquement'],
       ['Tarif', '20 posts gratuits ; 19,90 $/sem. ou 49,90 $/mois', '~170 $/mois à 900+ $/mois'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'Offlist POUR RH mélange-t-il offres d’emploi et candidats ?',
     answer: 'Non, l’IA vérifie que l’auteur cherche personnellement un poste ou une mission.',
    },
    {
     question: 'Quelles langues sont disponibles ?',
     answer: 'Français, anglais, allemand, portugais et russe.',
    },
    {
     question: 'Puis-je tester gratuitement ?',
     answer: 'Oui, les 20 premiers posts candidats pertinents sont gratuits après connexion.',
    },
   ],
   cta: {
    heading: 'Repérez des candidats disponibles sur LinkedIn & Threads',
    body: 'Testez Offlist POUR RH avec 20 posts candidats gratuits.',
    buttonLabel: 'Ouvrir Offlist POUR RH',
    href: '/fr/for-hr',
   },
  },
 ],

 'pt-br': [
  {
   topicKey: 'offlist-vs-job-boards',
   locale: 'pt-br',
   slug: 'offlist-vs-linkedin-jobs-gupy-comparativo',
   mode: 'jobs',
   eyebrow: 'Comparativo · Vagas',
   title: 'Offlist vs LinkedIn Jobs e Portais de Vagas | Offlist',
   description: 'Compare buscar vagas em posts do LinkedIn e Reddit com o Offlist versus se candidatar em portais tradicionais. Tempo de resposta, concorrência e preços.',
   h1: 'Offlist vs LinkedIn Jobs e Portais: onde você tem mais chance de resposta?',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'O Offlist encontra sinais de contratação em posts do LinkedIn e Reddit dias antes de a vaga ir para portais lotados, conectando você diretamente ao gestor ou recrutador que publicou o post.',
   keyTakeaways: [
    'Chegue antes da fila de centenas de currículos automatizados nos portais.',
    'Portais tradicionais continuam úteis para grandes empresas com ATS obrigatório.',
    'Os primeiros 20 posts compatíveis de cada busca são grátis após login.',
   ],
   sections: [
    {
     heading: 'Como o Offlist se compara ao LinkedIn Jobs e portais tradicionais?',
     paragraphs: [
      'Enquanto portais reúnem anúncios formais já concorridos, o Offlist monitora posts espontâneos em português e inglês onde líderes pedem indicações e mensagens diretas.',
     ],
     table: {
      headers: ['Critério', 'Offlist (Busca em Posts)', 'LinkedIn Jobs', 'Portais tradicionais'],
      rows: [
       ['Momento da vaga', '3–10 dias antes do anúncio formal', 'Após aprovação no ATS', 'Após publicação no portal'],
       ['Contato', 'Direto com gestor, fundador ou RH', 'Fila de ATS / Candidatura simplificada', 'Formulário de ATS'],
       ['Fontes', 'Posts do LinkedIn + Reddit (separados)', 'Apenas anúncios LinkedIn', 'Anúncios agregados'],
       ['Preço', '20 posts grátis; US$ 9,90/sem ou US$ 24,90/mês', 'Grátis (Premium ~US$ 40+/mês)', 'Grátis'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'O Offlist substitui completamente os portais de vagas?',
     answer: 'Não — ele complementa sua busca trazendo oportunidades ocultas em posts que ainda não foram para portais.',
    },
    {
     question: 'Quanto custa usar o Offlist?',
     answer: 'Os primeiros 20 posts compatíveis são grátis. O acesso completo custa US$ 9,90 por 7 dias (1 cargo) ou US$ 24,90/mês (até 2 cargos).',
    },
    {
     question: 'O Offlist busca vagas remotas em dólar em inglês também?',
     answer: 'Sim. O modo padrão para o Brasil busca em Português + Inglês ao mesmo tempo.',
    },
   ],
   cta: {
    heading: 'Teste a busca em posts para sua profissão',
    body: 'Veja os primeiros 20 posts compatíveis no LinkedIn e Reddit grátis após login.',
    buttonLabel: 'Buscar posts de vagas',
    href: '/pt-br',
   },
  },
  {
   topicKey: 'offlist-vs-freelance-marketplaces',
   locale: 'pt-br',
   slug: 'offlist-vs-workana-upwork-fiverr-comparativo',
   mode: 'freelance',
   eyebrow: 'Comparativo · Freelance',
   title: 'Offlist vs Workana, Upwork e Fiverr | Offlist',
   description: 'Compare fechar projetos freelancer direto em posts do LinkedIn e Reddit com o Offlist versus pagar taxas na Workana, Upwork e Fiverr.',
   h1: 'Offlist vs Workana, Upwork e Fiverr: projetos diretos sem comissão',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'O Offlist encontra demandas diretas de clientes e agências no LinkedIn e Reddit com 0% de comissão sobre seus projetos, sem leilão de preço nem taxas de 10% a 20% das plataformas.',
   keyTakeaways: [
    '0% de comissão sobre o valor fechado — negociação e faturamento direto com o cliente.',
    'IA separa pedidos reais de clientes de propaganda de outros freelancers.',
    'Acesso grátis aos primeiros 20 posts compatíveis de cada busca.',
   ],
   sections: [
    {
     heading: 'Comparação direta: Offlist Freelance vs plataformas tradicionais',
     paragraphs: [
      'Ao fechar apenas um projeto direto de R$ 5.000 ou US$ 2.000 sem intermediário, você economiza centenas de reais ou dólares que ficariam presos em taxas de plataforma.',
     ],
     table: {
      headers: ['Critério', 'Offlist Freelance', 'Workana / Upwork', 'Fiverr'],
      rows: [
       ['Comissão por projeto', '0% (contrato direto)', '10%–20% + planos/Connects', '20%'],
       ['Concorrência', 'Contato direto com autor do post', 'Leilão com dezenas de propostas', 'Catálogo saturado'],
       ['Filtro de ruído', 'IA separa clientes de autopromoção', 'Manual', 'Catálogo'],
       ['Custo', '20 posts grátis; US$ 9,90/sem ou US$ 24,90/mês', 'Comissão recorrente', '20% da receita'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'O Offlist cobra comissão sobre projetos fechados?',
     answer: 'Nunca. 0% de comissão — você negocia e recebe diretamente do cliente.',
    },
    {
     question: 'Como o Offlist filtra anúncios de outros freelancers?',
     answer: 'O modo Freelance avalia o contexto do post para destacar clientes com demanda real.',
    },
    {
     question: 'Posso buscar no Reddit e no LinkedIn separadamente?',
     answer: 'Sim, você alterna entre as duas fontes com o mesmo cargo em 1 clique.',
    },
   ],
   cta: {
    heading: 'Encontre clientes diretos sem taxas de plataforma',
    body: 'Veja os primeiros 20 posts freelance compatíveis grátis após login.',
    buttonLabel: 'Ver projetos freelance',
    href: '/pt-br/freelance',
   },
  },
  {
   topicKey: 'offlist-hr-vs-linkedin-recruiter',
   locale: 'pt-br',
   slug: 'offlist-para-rh-vs-linkedin-recruiter-comparativo',
   mode: 'hr',
   eyebrow: 'Comparativo · PARA RH',
   title: 'Offlist PARA RH vs LinkedIn Recruiter | Offlist',
   description: 'Compare a busca ativa de candidatos disponíveis no LinkedIn e Threads com Offlist PARA RH versus licenças caras do LinkedIn Recruiter.',
   h1: 'Offlist PARA RH vs LinkedIn Recruiter: comparativo de busca ativa',
   publishedAt: '2026-11-28',
   updatedAt: '2026-11-28',
   readingMinutes: 5,
   intro: 'O Offlist PARA RH encontra profissionais que publicam abertamente sua disponibilidade no LinkedIn e Threads por uma fração do custo de uma licença corporativa do LinkedIn Recruiter.',
   keyTakeaways: [
    'US$ 19,90/semana ou US$ 49,90/mês contra US$ 170–900+/mês no LinkedIn Recruiter.',
    'Profissionais ativamente abertos a conversar, com contexto real no próprio post.',
    'IA filtra anúncios de vagas de empresas para exibir apenas candidatos.',
   ],
   sections: [
    {
     heading: 'Offlist PARA RH vs LinkedIn Recruiter lado a lado',
     paragraphs: [
      'Para consultorias enxutas, tech recruiters e gestores que precisam montar uma shortlist quente rápido, os posts públicos de disponibilidade convertem muito melhor que mensagens frias.',
     ],
     table: {
      headers: ['Critério', 'Offlist PARA RH', 'LinkedIn Recruiter Lite / Corp'],
      rows: [
       ['Sinal principal', 'Posts públicos de disponibilidade (LinkedIn & Threads)', 'Perfis estáticos + selo privado'],
       ['Abertura do candidato', 'Alta (autor anunciou disponibilidade)', 'Mista (maioria passiva)'],
       ['Fontes', 'LinkedIn + Threads', 'Apenas LinkedIn'],
       ['Preço', '20 posts grátis; US$ 19,90/sem ou US$ 49,90/mês', '~US$ 170/mês a US$ 900+/mês'],
      ],
     },
    },
   ],
   faq: [
    {
     question: 'O Offlist PARA RH mistura vagas de empresas com candidatos?',
     answer: 'Não. A IA verifica se o próprio autor está buscando trabalho ou projetos.',
    },
    {
     question: 'Quais idiomas posso buscar no modo PARA RH?',
     answer: 'Português, inglês, alemão, francês e russo.',
    },
    {
     question: 'Posso testar gratuitamente?',
     answer: 'Sim, os primeiros 20 posts compatíveis de candidatos são grátis após login.',
    },
   ],
   cta: {
    heading: 'Encontre candidatos disponíveis no LinkedIn e Threads',
    body: 'Teste o Offlist PARA RH com os primeiros 20 posts de candidatos grátis.',
    buttonLabel: 'Abrir Offlist PARA RH',
    href: '/pt-br/for-hr',
   },
  },
 ],
};
