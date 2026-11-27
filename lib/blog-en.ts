import type {BlogArticle} from './blog-types';

export const enBlogArticles: BlogArticle[] = [
 {
  topicKey: 'remote-social-jobs',
  locale: 'en-ca',
  slug: 'find-remote-jobs-canada-reddit-linkedin-posts',
  mode: 'jobs',
  eyebrow: 'Remote Job Search · Canada',
  title: 'How to Find Remote Jobs in Canada on Reddit & LinkedIn Posts | Offlist',
  description: 'A practical guide to finding remote jobs in Canada through LinkedIn and Reddit posts before roles get flooded on job boards. Search patterns, red flags, and outreach tips.',
  h1: 'How to Find Remote Jobs in Canada on Reddit & LinkedIn Posts',
  publishedAt: '2026-11-27',
  updatedAt: '2026-11-27',
  readingMinutes: 6,
  intro: 'By the time a remote role in Canada appears on a major job board, it often attracts hundreds of applications within 24 hours. Many hiring managers and founders first mention an opening casually in a LinkedIn update or a Reddit hiring thread to see who is in their network. Learning how to spot those early posts — and filter out scams — gives you a real head start.',
  keyTakeaways: [
   'Hiring managers often post informally on LinkedIn 3 to 10 days before HR publishes a formal job listing.',
   'On Reddit, legitimate remote roles cluster in moderated hiring threads and niche profession subreddits, not generic “easy money” boards.',
   'Always check time-zone alignment (EST/PST) and Canadian payroll eligibility before investing time in an application.',
   'Short, specific outreach referencing the post beats attaching a generic resume with no context.',
  ],
  sections: [
   {
    heading: 'Why remote jobs show up in social posts before job boards',
    paragraphs: [
     'Publishing a formal listing takes approvals, ATS setup, and budget sign-off. When a team lead in Toronto, Vancouver, or Montreal gets headcount approved, their fastest move is to write a three-sentence LinkedIn post asking for referrals or direct messages.',
     'That creates a short window where competition is a fraction of what it will be once the job hits aggregators. Even when a formal link already exists, the person who wrote the post is usually the hiring manager or an internal recruiter who reads their own inbox directly.',
    ],
    example: {
     source: 'linkedin',
     label: 'Illustrative hiring signal',
     author: 'VP of Product · B2B SaaS (Toronto, remote across Canada)',
     snippet: 'We are adding a Senior Product Manager to own our billing & onboarding workflows. Fully remote in Canada (EST/CST overlap). No agency DMs please — send a short note with one product flow you shipped recently.',
     takeaway: 'Notice there is no formal job board link yet, the geographic rule (“remote in Canada”) is stated explicitly, and the author tells you exactly how to stand out.',
    },
   },
   {
    heading: 'Where legitimate remote jobs appear on Reddit',
    paragraphs: [
     'Searching “remote jobs reddit” returns a mix of helpful communities and noisy spam. The highest-signal posts come from profession-specific subreddits (for example, engineering, design, analytics, or customer success communities) and moderated hiring subreddits that enforce budget or salary rules.',
     'When scanning Reddit posts for Canadian remote work, look for three details immediately: the company name or verifiable domain, whether they hire Canadian residents (T4 payroll or EOR like Deel/Remote), and a concrete work email or application page rather than a Telegram handle.',
    ],
    bullets: [
     'Filter by recency (past 24 hours to 7 days) — older Reddit hiring threads are usually filled.',
     'Search by your exact role and common synonyms (e.g., “Customer Success Manager”, “CSM”, “Account Manager”) rather than just the word “hiring”.',
     'Check the author’s post history to verify they represent a real product or team.',
    ],
   },
   {
    heading: 'Red flags to skip immediately',
    paragraphs: [
     'Social feeds also attract commission-only schemes, data-entry scams, and vague “work from your phone” pitches. A real hiring post describes a specific team problem, mentions real tools or deliverables, and never asks you to pay for equipment or training.',
    ],
    bullets: [
     'No company name, no website, and a request to move straight to WhatsApp or Telegram.',
     'Unrealistic hourly pay for unskilled “data entry” or “package forwarding”.',
     'Posts that are actually self-promotion by agencies or courses disguised as job openings.',
    ],
   },
   {
    heading: 'How to reply to a hiring post without sounding automated',
    paragraphs: [
     'Keep your first message under 90 words. Reference the exact post, confirm you are based in Canada and match the time-zone overlap, and share one relevant outcome or portfolio link. If the post includes a work email, email is usually more reliable than a LinkedIn connection request.',
    ],
   },
  ],
  faq: [
   {
    question: 'Are remote jobs posted on Reddit actually legitimate?',
    answer: 'Yes, many startups and small engineering or product teams post directly on Reddit to reach specialists without paying high job-board fees. Always verify the company domain, the author’s profile, and the hiring process before sharing personal documents.',
   },
   {
    question: 'Can Canadians apply to US remote jobs posted on LinkedIn?',
    answer: 'Only if the employer supports Canadian payroll, uses an Employer of Record (EOR), or hires Canadian contractors. Look for phrases like “US or Canada”, “North America remote”, or “remote in Canada” in the post text.',
   },
   {
    question: 'How fresh should a LinkedIn hiring post be when I reach out?',
    answer: 'Ideally under 7 days old. Posts from the last 24 to 72 hours get the highest reply rates because the hiring manager is actively reviewing incoming messages.',
   },
  ],
  cta: {
   heading: 'Search fresh LinkedIn & Reddit hiring posts by profession',
   body: 'Offlist scans LinkedIn and Reddit posts for real hiring signals, filters out noise and self-promotion, and shows the first 20 matching posts free after sign-in.',
   buttonLabel: 'Search remote job posts',
   href: '/en-ca',
  },
 },
 {
  topicKey: 'remote-tech-data-jobs',
  locale: 'en-ca',
  slug: 'remote-software-qa-data-analyst-jobs-canada',
  mode: 'jobs',
  eyebrow: 'Tech & Data Roles · Canada',
  title: 'Remote Software, QA & Data Analyst Jobs in Canada: Finding Direct Team Posts | Offlist',
  description: 'How developers, QA engineers, and data analysts in Canada uncover direct hiring posts from engineering managers before roles saturate job boards.',
  h1: 'Remote Software, QA & Data Analyst Jobs in Canada: Spotting Direct Team Posts',
  publishedAt: '2026-11-27',
  updatedAt: '2026-11-27',
  readingMinutes: 6,
  intro: 'Technical roles like Software Engineer, QA Automation Engineer, and Data Analyst receive some of the heaviest automated application volume on traditional job portals. Engineering managers and analytics leads know this, which is why many quietly ask their LinkedIn networks or niche communities for recommendations first.',
  keyTakeaways: [
   'Search for stack and domain keywords alongside role titles — hiring managers often write “looking for a strong dbt + SQL person” instead of “Data Analyst”.',
   'Do not restrict your search only to recruiters; CTOs, Staff Engineers, and Analytics Managers frequently post openings themselves.',
   'Check whether the role expects Canadian residency, specific cloud/compliance clearance, or North American working hours.',
  ],
  sections: [
   {
    heading: 'Why title-only searches miss technical openings',
    paragraphs: [
     'In software, QA, and analytics, the same job wears five different titles depending on company size. A 30-person startup might call the role “Analytics Engineer” or “BI Developer”, while a mid-market Canadian fintech calls it “Data Analyst”.',
     'Similarly, QA roles appear under “SDET”, “QA Automation”, “Quality Engineer”, or “Playwright / Cypress specialist”. Searching multiple equivalent titles across social posts surfaces roles that keyword-rigid job alerts miss.',
    ],
    example: {
     source: 'linkedin',
     label: 'Illustrative tech team post',
     author: 'Head of Data · E-commerce (Remote, Canada)',
     snippet: 'Hiring a mid-to-senior Data Analyst who is comfortable in SQL, dbt, and Looker and likes working directly with growth & finance. Fully remote in Canada, CAD 105k–120k. Comment or email me directly.',
     takeaway: 'Specific tools (SQL, dbt, Looker) and a transparent CAD salary band signal a serious, budget-approved opening.',
    },
   },
   {
    heading: 'Evaluating remote tech posts in Canada',
    paragraphs: [
     'Before sending a message, read the post carefully for scope and seniority cues. Look for the core stack, whether the team is remote-first or hybrid-optional, and whether they need immediate overlap with Eastern or Pacific hours.',
    ],
    bullets: [
     'Software roles: look for language/framework mentions, production ownership, and team size.',
     'QA roles: check whether they want manual exploratory testing, automated CI/CD suites, or both.',
     'Data roles: distinguish reporting/dashboarding roles from data engineering or ML-heavy positions.',
    ],
   },
   {
    heading: 'What to include when messaging an engineering or data lead',
    paragraphs: [
     'Technical leads scan for proof of work, not buzzwords. Mention two concrete things: a system, test suite, or analytics model you built with their stack, and a link to GitHub, a concise case study, or your LinkedIn profile. Keep the note direct and respectful of their time.',
    ],
   },
  ],
  faq: [
   {
    question: 'Should I filter only for HR authors when searching tech posts?',
    answer: 'No. In software, QA, and data, a large share of early posts are written by Engineering Managers, CTOs, or Leads who do not have “HR” or “Recruiter” in their headline.',
   },
   {
    question: 'Are entry-level remote QA and data analyst posts available on LinkedIn?',
    answer: 'Yes, though competition is higher. Look for posts mentioning “junior”, “associate”, “early career”, or small growing teams looking for their first dedicated analyst or QA hire.',
   },
   {
    question: 'How does Offlist handle synonyms like SDET or Analytics Engineer?',
    answer: 'Offlist automatically expands your profession into equivalent role titles and runs multiple post searches so you see relevant posts even when the author uses a different title.',
   },
  ],
  cta: {
   heading: 'Find direct tech, QA & data hiring posts',
   body: 'Run a search for your exact role — Software Engineer, QA Engineer, or Data Analyst — and review live hiring posts with automatic title expansion.',
   buttonLabel: 'Search tech & data posts',
   href: '/en-ca',
  },
 },
 {
  topicKey: 'find-freelance-projects',
  locale: 'en-ca',
  slug: 'where-to-find-freelance-and-contract-jobs-canada',
  mode: 'freelance',
  eyebrow: 'Freelance & Contract · Canada',
  title: 'Where to Find Freelance & Contract Jobs Without Crowded Bidding Platforms | Offlist',
  description: 'How independent consultants and freelancers in Canada find direct contract work and client briefs in LinkedIn and Reddit posts without race-to-the-bottom bidding.',
  h1: 'Where to Find Freelance & Contract Jobs Without Competing on Crowded Marketplaces',
  publishedAt: '2026-11-27',
  updatedAt: '2026-11-27',
  readingMinutes: 6,
  intro: 'Freelance marketplaces make it easy to start, but they also force experienced specialists to compete against dozens of low-cost bids while paying platform fees. A quieter, higher-margin channel is direct client briefs posted on LinkedIn and Reddit by founders, agency directors, and department heads who need help this month.',
  keyTakeaways: [
   'Direct client posts skip marketplace commissions and usually involve decision-makers with a real deadline.',
   'Separate genuine client briefs (“looking for a freelance developer for a 6-week migration”) from self-promotion (“I am a freelance developer available for work”).',
   'Respond with a brief diagnostic question and 2 relevant examples — not a 5-paragraph pitch.',
  ],
  sections: [
   {
    heading: 'Why clients post briefs on LinkedIn and Reddit',
    paragraphs: [
     'When a founder or marketing director needs a 4-week sprint, a fractional specialist, or an overflow contractor, posting on a bidding platform often brings 80 generic proposals in an hour. Instead, many ask their LinkedIn network or a focused Reddit community for a recommendation.',
     'Because these posts are written in plain language, they rarely look like formal RFPs. You will see phrases like “need a contract UX designer for 2 months”, “anyone recommend a freelance Shopify dev?”, or “looking for a fractional CFO for a Canadian SaaS”.',
    ],
    example: {
     source: 'reddit',
     label: 'Illustrative freelance brief',
     author: 'Founder · r/forhire (North America)',
     snippet: '[Hiring] Looking for a freelance Webflow + technical SEO specialist to rebuild 15 landing pages over 3 weeks. Budget $3,000–$4,500 USD. Please share 2 live B2B sites you built.',
     takeaway: 'Clear deliverables, timeline, and budget range make this a high-signal client brief worth a tailored reply.',
    },
   },
   {
    heading: 'How to filter real briefs from noise',
    paragraphs: [
     'If you search “freelance designer” on LinkedIn, 80% of results are other freelancers advertising their availability. To find buyers, focus on intent signals: requests for recommendations, project timelines, contract duration, or urgent overflow work.',
    ],
    bullets: [
     'Look for buyer cues: “looking for”, “need a contractor”, “anyone know a good…”, “6-month contract”, “fractional”.',
     'Check recency: freelance briefs move fast — most clients shortlist within 48 to 72 hours.',
     'Verify scope before quoting: clarify deliverables, ownership, and payment schedule on a 15-minute call.',
    ],
   },
   {
    heading: 'A simple 3-line outreach structure that gets replies',
    paragraphs: [
     'Line 1: Reference the exact project they mentioned. Line 2: Share 1–2 links to closely related work and state your availability window. Line 3: Ask one smart scoping question or propose a quick 15-minute call. Clients hiring contractors value clarity and speed over polished sales copy.',
    ],
   },
  ],
  faq: [
   {
    question: 'Does “remote” in a post automatically mean freelance or contract?',
    answer: 'No. Many remote posts are full-time salaried roles. Look for explicit contract, freelance, fractional, or fixed-scope language — or confirm the engagement model in your first message.',
   },
   {
    question: 'How do I avoid unpaid spec work from social media briefs?',
    answer: 'Share existing portfolio pieces instead of doing custom unpaid tests. For paid work, use a simple written statement of work (SOW) and request a 30%–50% deposit before starting.',
   },
   {
    question: 'Can Offlist separate client briefs from freelancers promoting themselves?',
    answer: 'Yes. Offlist’s Freelance mode specifically evaluates post context to highlight clients looking for help and filter out service self-promotion.',
   },
  ],
  cta: {
   heading: 'Scan live freelance briefs on LinkedIn & Reddit',
   body: 'Switch to Offlist Freelance mode to find direct project briefs and contract openings by profession without wading through agency ads.',
   buttonLabel: 'Explore freelance briefs',
   href: '/en-ca/freelance',
  },
 },
 {
  topicKey: 'freelance-contracts-rates',
  locale: 'en-ca',
  slug: 'contract-vs-permanent-jobs-canada-guide',
  mode: 'freelance',
  eyebrow: 'Contracts & Rates · Canada',
  title: 'Contract vs. Permanent Jobs in Canada: Pay, Benefits & When to Switch | Offlist',
  description: 'A clear comparison of contract vs permanent jobs in Canada: how to compare hourly rates against T4 salaries, factor in vacation and benefits, and spot good contract terms.',
  h1: 'Contract vs. Permanent Jobs in Canada: Pay, Benefits, Notice & When to Switch',
  publishedAt: '2026-11-27',
  updatedAt: '2026-11-27',
  readingMinutes: 7,
  intro: 'When you browse direct hiring posts in Canada, you will often see both full-time permanent roles and 6-to-12-month contracts side by side. A higher hourly contract rate can look immediately attractive — until you account for vacation pay, health benefits, employer CPP contributions, and bench time between engagements.',
  keyTakeaways: [
   'A common rule of thumb in Canada is that an independent contract rate should be roughly 25% to 40% higher than the equivalent salaried hourly rate to break even on benefits, vacation, and downtime.',
   'Distinguish between T4 fixed-term contracts (on payroll) and incorporated / sole-proprietor B2B contracts.',
   'Always review termination notice, payment terms (Net 15 vs Net 30/60), and IP/non-compete clauses before signing.',
  ],
  sections: [
   {
    heading: 'How to compare a contract hourly rate to a Canadian T4 salary',
    paragraphs: [
     'A full-time employee earning $100,000 CAD per year works roughly 1,920 to 2,000 hours, which looks like ~$50/hour on paper. However, the employer also pays statutory vacation, public holidays, employer-side CPP/EI, and often extended health/dental benefits and RRSP matching.',
     'As an independent contractor, you cover both halves of CPP, your own health insurance, unpaid vacation/sick days, accounting, and unpaid time spent finding your next contract. As a practical baseline, dividing your target annual salary by 1,400 to 1,500 billable hours gives a much more realistic minimum hourly rate than dividing by 2,000.',
    ],
    bullets: [
     'Check whether the role is T4 contract (payroll, tax withheld) or Corp-to-Corp / Sole Proprietor (invoiced + GST/HST once above the small-supplier threshold).',
     'Factor in 2–4 weeks of vacation plus 10–12 statutory holidays as non-billable time.',
     'Confirm whether the contract is paid in CAD or USD and how FX fees are handled.',
    ],
   },
   {
    heading: 'When a contract role is genuinely worth it',
    paragraphs: [
     'Contracting works best when you want higher cash flow, faster exposure to different stacks or industries, or a bridge into a company that currently has permanent headcount frozen but has project budget approved.',
     'Permanent roles usually win when you are planning a mortgage application, want paid parental leave or strong extended health coverage, or prefer long-term equity and career-ladder progression.',
    ],
   },
   {
    heading: 'Contract clauses to check before saying yes',
    paragraphs: [
     'Even for a 3-month remote contract found through a LinkedIn post, put the basics in writing. Confirm invoicing cadence (bi-weekly or monthly), payment window (Net 15 or Net 30), notice period for early termination, and whether overtime requires prior written approval. Note: this guide is for practical orientation, not formal legal or tax advice — consult a Canadian CPA or employment lawyer for your specific situation.',
    ],
   },
  ],
  faq: [
   {
    question: 'Do I need to incorporate to take a contract job in Canada?',
    answer: 'Not always. Many clients accept sole proprietors, while some large enterprises or staffing agencies require an incorporated entity (Corp-to-Corp). Ask early in the interview process.',
   },
   {
    question: 'Can a 6-month contract turn into a permanent job?',
    answer: 'Yes, contract-to-hire is common in Canadian tech, finance, and marketing. Ask directly during screening whether there is realistic budget to convert or extend.',
   },
   {
    question: 'What is a fair payment term for freelance contracts?',
    answer: 'Net 15 or Net 30 is standard for Canadian B2B contracts. For shorter fixed-scope projects, requesting an upfront milestone deposit reduces non-payment risk.',
   },
  ],
  cta: {
   heading: 'Compare live contract & freelance briefs in your field',
   body: 'See what companies and teams are actively requesting in LinkedIn and Reddit posts right now.',
   buttonLabel: 'Find contract projects',
   href: '/en-ca/freelance',
  },
 },
 {
  topicKey: 'creative-digital-freelance',
  locale: 'en-ca',
  slug: 'freelance-design-writing-marketing-gigs-canada',
  mode: 'freelance',
  eyebrow: 'Creative & Digital · Canada',
  title: 'Freelance Design, Writing & Digital Marketing Gigs: Spotting Real Client Briefs | Offlist',
  description: 'How freelance graphic designers, copywriters, and digital marketers find direct client briefs on LinkedIn and Reddit without race-to-the-bottom agencies.',
  h1: 'Freelance Design, Copywriting & Digital Marketing Gigs: Spotting Real Client Briefs',
  publishedAt: '2026-11-27',
  updatedAt: '2026-11-27',
  readingMinutes: 5,
  intro: 'Creative and digital specialists — graphic designers, brand designers, B2B copywriters, SEO consultants, and paid-media marketers — rarely find their best retainers on generic job boards. The strongest briefs usually come from agency founders facing overflow or SaaS marketing leads launching a new campaign.',
  keyTakeaways: [
   'Target decision-makers who feel immediate delivery pressure: Marketing Directors, Creative Directors, and Founders.',
   'Search for deliverable names (“pitch deck”, “landing page copy”, “Meta ads audit”, “brand refresh”) alongside your title.',
   'Lead with 2–3 curated samples that match the client’s industry rather than a massive general portfolio.',
  ],
  sections: [
   {
    heading: 'What high-value creative briefs look like in social posts',
    paragraphs: [
     'Strong briefs rarely say “need cheap logo”. Instead, they describe a business milestone: a Series A rebrand, a product launch landing page, a Q1 paid acquisition push, or a retainer for four technical blog posts per month.',
    ],
    example: {
     source: 'linkedin',
     label: 'Illustrative marketing brief',
     author: 'Head of Growth · B2B SaaS (Vancouver)',
     snippet: 'Looking for a freelance B2B SaaS copywriter who can interview our product leads and write 2–3 deep-dive guides + landing page refreshes per month. Remote, flexible hours. Drop your portfolio or DM.',
     takeaway: 'Recurring monthly cadence + domain specificity (B2B SaaS) signals a healthy retainer rather than a one-off commodity gig.',
    },
   },
   {
    heading: 'Filtering out low-budget and speculative pitches',
    paragraphs: [
     'Creative feeds have plenty of “revenue share only” or “great for your portfolio” posts. Save your outreach energy for posts that mention a real company, a clear deliverable, and paid compensation. If the budget is not listed, ask for their target range early before drafting a proposal.',
    ],
    bullets: [
     'Graphic & UI design: confirm whether brand guidelines and source files (Figma/Illustrator) are included.',
     'Copywriting & content: clarify research depth, revision rounds, and whether SME interviews are expected.',
     'Digital marketing & SEO: verify current ad spend or analytics access so you know the scope is realistic.',
    ],
   },
   {
    heading: 'Turning a one-off post reply into a long-term retainer',
    paragraphs: [
     'When you reply to a post for a single project (like a landing page or campaign audit), deliver cleanly on time and proactively suggest the logical next step — for example, monthly CRO iterations or ongoing content refreshes. Most agencies and startups prefer expanding a trusted freelancer over searching again.',
    ],
   },
  ],
  faq: [
   {
    question: 'Should I attach a PDF resume when replying to a freelance creative brief?',
    answer: 'A concise link to 2–3 relevant work samples is far more effective than a traditional resume. Clients care most about whether you have solved a similar creative or growth problem.',
   },
   {
    question: 'Are Reddit communities good for freelance design and writing work?',
    answer: 'Moderated hiring communities can yield great startup clients, especially when you filter for posts with stated budgets and verifiable websites.',
   },
   {
    question: 'How often should I check for new freelance posts?',
    answer: 'Checking 2–3 times a week (or filtering by the last 7 days) keeps you among the first qualified replies before the author closes the thread.',
   },
  ],
  cta: {
   heading: 'Find fresh design, writing & marketing briefs',
   body: 'Search LinkedIn and Reddit posts for active client requests in graphic design, copywriting, SEO, and digital marketing.',
   buttonLabel: 'Search creative briefs',
   href: '/en-ca/freelance',
  },
 },
 {
  topicKey: 'open-to-work-sourcing',
  locale: 'en-ca',
  slug: 'open-to-work-linkedin-threads-recruiter-sourcing',
  mode: 'hr',
  eyebrow: 'FOR HR · Direct Sourcing',
  title: '“Open to Work” on LinkedIn & Threads: How Recruiters Find Available Candidates | Offlist',
  description: 'A practical guide for recruiters and hiring managers on finding candidates who publicly announce availability on LinkedIn and Threads — and how to reach out effectively.',
  h1: '“Open to Work” on LinkedIn & Threads: How Recruiters Find Available Candidates Early',
  publishedAt: '2026-11-27',
  updatedAt: '2026-11-27',
  readingMinutes: 6,
  intro: 'Standard sourcing tools rely heavily on static profiles and passive cold InMails, which often suffer from low reply rates. Meanwhile, thousands of experienced professionals publicly post on LinkedIn and Threads when their contract ends, after a layoff, or when they are ready for their next move. Spotting those posts early lets recruiters connect with warm, responsive talent.',
  keyTakeaways: [
   'Public availability posts give richer context than a profile badge: exact target roles, availability dates, remote/location preferences, and recent achievements.',
   'The “Open to Work (Recruiters Only)” setting only surfaces inside LinkedIn Recruiter seats; public posts are discoverable across LinkedIn and Threads by any hiring team.',
   'Separate genuine candidate posts from recruiters posting on behalf of companies or career coaches sharing tips.',
  ],
  sections: [
   {
    heading: 'Why public candidate posts outperform cold passive outreach',
    paragraphs: [
     'When a candidate writes an availability post, they have already decided to take interviews. They typically tell you their exact craft, years of experience, preferred work setup, and how quickly they can start — eliminating three rounds of back-and-forth qualification.',
     'Hiring managers and lean recruiting teams who monitor these posts can reach strong candidates within hours of a layoff announcement or contract wrap-up, before the candidate’s inbox becomes unmanageable.',
    ],
    example: {
     source: 'linkedin',
     label: 'Illustrative candidate availability post',
     author: 'Senior Product Designer · Montreal (Open to remote)',
     snippet: 'After 3 great years leading design systems at a fintech scale-up, my role was impacted by a restructure. I am open to Senior/Staff Product Designer roles or fractional design-system engagements across Canada/US.',
     takeaway: 'Clear seniority, domain expertise, and immediate availability — a warm candidate who will welcome a relevant, transparent message.',
    },
   },
   {
    heading: 'What to verify before reaching out',
    paragraphs: [
     'Because social posts are informal, always confirm three basics: that the author is speaking for themselves (not reposting someone else’s job ad), that the post is recent (ideally under 14–30 days), and that their location or work authorization aligns with your role.',
    ],
    bullets: [
     'Check post date: strong candidates often land interviews within 2 weeks of posting.',
     'Note language vs location: writing in English or French does not automatically indicate country of residence or work permit status — verify politely.',
     'Look beyond the green banner: many senior specialists never turn on the “Open to Work” frame, even when they publish an availability update.',
    ],
   },
   {
    heading: 'Writing a recruiter message that gets a same-day reply',
    paragraphs: [
     'Lead with transparency: mention their post, state the company (or industry + stage if confidential), share the compensation range and remote/hybrid policy, and explain in one sentence why their specific background fits. Candidates actively posting appreciate directness far more than vague “let’s connect to discuss an exciting opportunity” templates.',
    ],
   },
  ],
  faq: [
   {
    question: 'What is the difference between “Open to Work — Recruiters only” and a public post?',
    answer: '“Recruiters only” is a private LinkedIn profile flag visible mainly to LinkedIn Recruiter license holders. A public availability post on LinkedIn or Threads is visible to everyone and usually includes much more context about what the candidate wants next.',
   },
   {
    question: 'Why search Threads in addition to LinkedIn for candidates?',
    answer: 'Designers, developers, marketers, and creators frequently share informal availability updates on Threads before updating their formal resume or LinkedIn profile.',
   },
   {
    question: 'How does Offlist FOR HR filter out job ads when searching for candidates?',
    answer: 'Offlist FOR HR analyzes each post to verify that the author is personally looking for work or projects, separating candidate availability posts from company hiring ads and career advice.',
   },
  ],
  cta: {
   heading: 'Discover candidates openly looking for their next role',
   body: 'Search public LinkedIn and Threads candidate posts by profession and language in Offlist FOR HR. The first 20 matching posts are free after sign-in.',
   buttonLabel: 'Open Offlist FOR HR',
   href: '/en-ca/for-hr',
  },
 },
];
