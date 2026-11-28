#!/usr/bin/env node
// Reddit Subreddit Discovery & Daily Marketing Opportunity Monitor for Offlist.
// Read-only: NEVER posts automatically. Outputs a shortlist of high-intent threads for human review & approval.
import fs from 'node:fs';
import path from 'node:path';

const USER_AGENT = 'web:PostRadar:1.0 (read-only community monitor)';
const STATE_DIR = process.env.REDDIT_MONITOR_DIR || '/var/lib/post-radar/reddit-monitor';
const SUBS_FILE = path.join(STATE_DIR, 'subreddits.json');
const SEEN_FILE = path.join(STATE_DIR, 'seen.json');

const SEED_SUBREDDITS = [
 // Global Jobs, Remote & Career
 'remotework', 'remotejobs', 'WorkOnline', 'DigitalNomad', 'jobs', 'jobsearchhacks',
 'careerguidance', 'careers', 'resumes', 'cscareerquestions', 'cscareerquestionsEU',
 'cscareerquestionsCAD', 'ExperiencedDevs', 'ITCareerQuestions', 'dataanalysis',
 'analytics', 'datascience', 'ProductManagement', 'UXDesign', 'webdev', 'softwaretesting',
 'QualityAssurance', 'devops', 'techsales', 'sales', 'CustomerSuccess', 'marketing',
 'digital_marketing', 'SEO', 'copywriting', 'graphic_design', 'VideoEditing',
 // Freelance & Contracting
 'freelance', 'freelanceWriters', 'forhire', 'HireaWriter', 'DesignJobs', 'RemoteJS',
 'Upwork', 'Fiverr', 'consulting', 'solopreneur', 'Entrepreneur', 'SaaS', 'startups',
 // Recruiting & HR
 'recruiting', 'humanresources', 'recruitinghell', 'talentacquisition', 'AskHR',
 // Canada (en-ca)
 'PersonalFinanceCanada', 'CanadaJobs', 'torontoJobs', 'vancouverjobs', 'montreal',
 // Germany (de)
 'arbeitsleben', 'Finanzen', 'de_EDV', 'germany', 'berlin', 'Munich', 'FreelanceDE',
 // France (fr)
 'vosfinances', 'france', 'besoindeparler', 'developpeurs', 'conseiljuridique', 'AntiTaff',
 // Brazil (pt-br)
 'brdev', 'VagasArrombadas', 'empreendedorismo', 'investimentos', 'brasil', 'conselhodecarreira',
];

const DISCOVERY_QUERIES = [
 'remote jobs', 'work from home jobs', 'job search', 'career advice',
 'freelance', 'freelancing', 'upwork', 'hiring', 'recruiting', 'human resources',
 'canada jobs', 'germany jobs', 'arbeitsleben', 'emploi france', 'vagas remoto',
 'brdev', 'data analyst', 'software engineer career', 'ux design career',
];

// High-intent patterns where a genuinely helpful reply (and natural Offlist mention if fitting) adds real value.
const INTENT_RULES = [
 {
  tag: 'jobs-frustration',
  weight: 5,
  re: /\b(ghosted|ghosting|hundreds of applicants|500 applicants|easy apply|ats|job boards? (suck|broken|dead|useless|don'?t work)|tired of indeed|tired of linkedin jobs|where (do you|to) find (remote )?jobs|how (do you|to) find (remote )?jobs|hidden job market|bypass ats|reach hiring manager|cold dm|direct outreach)\b/i,
 },
 {
  tag: 'freelance-clients',
  weight: 5,
  re: /\b(upwork (fees?|connects|dead|saturated)|fiverr (dead|fees?)|alternatives? to upwork|where to find (freelance|contract|direct) (clients?|jobs?|work|projects?)|how to get (freelance|first|direct) clients?|finding freelance work|stop using upwork|without upwork)\b/i,
 },
 {
  tag: 'hr-sourcing',
  weight: 5,
  re: /\b(linkedin recruiter (alternative|expensive|worth it|too expensive)|how to source candidates|find open to work|boolean search|sourcing (tools?|candidates?|engineers?)|finding (good )?candidates|recruiting tools?)\b/i,
 },
 {
  tag: 'remote-regional',
  weight: 4,
  re: /\b(remote jobs? (in )?canada|canadian remote|vagas? remotas?|vagas? em d[oó]lar|trabalhar para o exterior|home office (jobs?|stellen)|quereinsteiger remote|100% t[eé]l[eé]travail|trouver (un )?emploi [àa] distance|mission freelance|trouver des missions)\b/i,
 },
 {
  tag: 'seeking-advice',
  weight: 2,
  re: /\b(any advice|recommendations?\??|what tools?|how did you (find|land)|where should i look|anyone have tips|struggling to find|been applying for \d+)\b/i,
 },
];

const EXCLUDE_RE = /\b(\[for hire\]|\[hiring\]|nsfw|onlyfans|crypto pump|airdrop|referral code|promo code|survey|homework|assignment)\b/i;

function loadEnvFile(filePath) {
 if (!fs.existsSync(filePath)) return;
 for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) {
   process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
 }
}

loadEnvFile('/etc/post-radar/app.env');
loadEnvFile(path.join(process.cwd(), '.env'));

async function getToken() {
 const id = process.env.REDDIT_CLIENT_ID;
 const secret = process.env.REDDIT_CLIENT_SECRET;
 if (!id || !secret) {
  throw new Error('Missing REDDIT_CLIENT_ID or REDDIT_CLIENT_SECRET');
 }
 const auth = Buffer.from(`${id}:${secret}`).toString('base64');
 const res = await fetch('https://www.reddit.com/api/v1/access_token', {
  method: 'POST',
  headers: {
   Authorization: `Basic ${auth}`,
   'User-Agent': USER_AGENT,
   'Content-Type': 'application/x-www-form-urlencoded',
  },
  body: new URLSearchParams({grant_type: 'client_credentials'}),
  signal: AbortSignal.timeout(20000),
 });
 if (!res.ok) throw new Error(`Reddit token HTTP ${res.status}`);
 const data = await res.json();
 if (!data.access_token) throw new Error('No access_token returned');
 return data.access_token;
}

async function redditGet(token, endpoint) {
 const res = await fetch(`https://oauth.reddit.com${endpoint}`, {
  headers: {Authorization: `Bearer ${token}`, 'User-Agent': USER_AGENT},
  signal: AbortSignal.timeout(20000),
 });
 if (!res.ok) throw new Error(`HTTP ${res.status} on ${endpoint}`);
 return res.json();
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function discoverSubreddits(token) {
 const found = new Map();
 const addSub = (d) => {
  if (!d || !d.display_name || d.over18 || d.subreddit_type === 'private') return;
  const subs = Number(d.subscribers || 0);
  if (subs < 1500) return;
  const key = d.display_name.toLowerCase();
  if (!found.has(key)) {
   found.set(key, {
    name: d.display_name,
    subscribers: subs,
    title: String(d.title || '').slice(0, 120),
    description: String(d.public_description || '').replace(/\s+/g, ' ').slice(0, 200),
    lang: String(d.lang || 'en'),
   });
  }
 };

 // 1. Validate seed subreddits in batches via /api/info
 for (let i = 0; i < SEED_SUBREDDITS.length; i += 25) {
  const chunk = SEED_SUBREDDITS.slice(i, i + 25);
  for (const name of chunk) {
   try {
    const res = await redditGet(token, `/r/${encodeURIComponent(name)}/about?raw_json=1`);
    addSub(res?.data);
   } catch {}
  }
  await sleep(300);
 }

 // 2. Discover additional subreddits via /subreddits/search
 for (const q of DISCOVERY_QUERIES) {
  try {
   const res = await redditGet(token, `/subreddits/search?q=${encodeURIComponent(q)}&limit=25&sort=relevance&raw_json=1`);
   for (const child of res?.data?.children || []) {
    addSub(child?.data);
   }
  } catch {}
  await sleep(350);
 }

 const sorted = [...found.values()].sort((a, b) => b.subscribers - a.subscribers);
 fs.mkdirSync(STATE_DIR, {recursive: true});
 fs.writeFileSync(SUBS_FILE, JSON.stringify({updatedAt: new Date().toISOString(), count: sorted.length, subreddits: sorted}, null, 2));
 return sorted;
}

function loadSeen() {
 try {
  const raw = JSON.parse(fs.readFileSync(SEEN_FILE, 'utf8'));
  return new Set(Array.isArray(raw.ids) ? raw.ids : []);
 } catch {
  return new Set();
 }
}

function saveSeen(set) {
 fs.mkdirSync(STATE_DIR, {recursive: true});
 const ids = [...set].slice(-5000);
 fs.writeFileSync(SEEN_FILE, JSON.stringify({updatedAt: new Date().toISOString(), ids}, null, 2));
}

async function scanSubreddits(token, {hours = 28, limit = 15, markSeen = false} = {}) {
 let subs = [];
 if (fs.existsSync(SUBS_FILE)) {
  const saved = JSON.parse(fs.readFileSync(SUBS_FILE, 'utf8'));
  subs = (saved.subreddits || []).map(s => s.name);
 }
 if (!subs.length) {
  const discovered = await discoverSubreddits(token);
  subs = discovered.map(s => s.name);
 }
 // Prioritize seed subreddits first + top discovered up to 120 subreddits
 const seedSet = new Set(SEED_SUBREDDITS.map(s => s.toLowerCase()));
 const prioritized = [
  ...subs.filter(s => seedSet.has(s.toLowerCase())),
  ...subs.filter(s => !seedSet.has(s.toLowerCase())),
 ].slice(0, 120);

 const seen = loadSeen();
 const cutoff = Date.now() / 1000 - hours * 3600;
 const candidates = [];
 const dedup = new Set();

 // Fetch in multi-subreddit chunks of 15 (only ~8 API requests!)
 for (let i = 0; i < prioritized.length; i += 15) {
  const multi = prioritized.slice(i, i + 15).join('+');
  try {
   const res = await redditGet(token, `/r/${multi}/new?limit=100&raw_json=1`);
   for (const child of res?.data?.children || []) {
    const p = child?.data;
    if (!p || !p.id || p.over_18 || p.stickied || p.locked) continue;
    if (Number(p.created_utc || 0) < cutoff) continue;
    if (seen.has(p.id) || dedup.has(p.id)) continue;
    const title = String(p.title || '').trim();
    const body = String(p.selftext || '').trim();
    const full = `${title}\n${body}`;
    if (EXCLUDE_RE.test(full)) continue;
    let score = 0;
    const tags = [];
    for (const rule of INTENT_RULES) {
     if (rule.re.test(full)) {
      score += rule.weight;
      tags.push(rule.tag);
     }
    }
    if (score < 4) continue;
    // Prefer question posts with manageable comment count (0-35 comments so reply is visible)
    if (/\?/.test(title) || /\?/.test(body.slice(0, 300))) score += 2;
    const comments = Number(p.num_comments || 0);
    if (comments <= 25) score += 2;
    else if (comments > 80) score -= 2;
    if (seedSet.has(String(p.subreddit || '').toLowerCase())) score += 1;

    dedup.add(p.id);
    candidates.push({
     id: p.id,
     subreddit: p.subreddit,
     title,
     excerpt: body.replace(/\s+/g, ' ').slice(0, 360),
     url: `https://www.reddit.com${p.permalink}`,
     author: p.author,
     upvotes: Number(p.ups || 0),
     comments,
     ageHours: Math.round(((Date.now() / 1000 - Number(p.created_utc)) / 3600) * 10) / 10,
     intentScore: score,
     tags,
    });
   }
  } catch (err) {
   console.error(`Chunk error (${i}):`, err.message);
  }
  await sleep(300);
 }

 candidates.sort((a, b) => b.intentScore - a.intentScore || a.ageHours - b.ageHours);
 const top = candidates.slice(0, limit);
 if (markSeen) {
  for (const item of top) seen.add(item.id);
  saveSeen(seen);
 }
 return {totalSubredditsScanned: prioritized.length, totalMatched: candidates.length, top};
}

async function main() {
 const args = new Set(process.argv.slice(2));
 const token = await getToken();
 if (args.has('--discover')) {
  const subs = await discoverSubreddits(token);
  console.log(JSON.stringify({action: 'discover', count: subs.length, file: SUBS_FILE, top30: subs.slice(0, 30)}, null, 2));
  if (!args.has('--scan')) return;
 }
 const hoursArg = process.argv.find(a => a.startsWith('--hours='));
 const limitArg = process.argv.find(a => a.startsWith('--limit='));
 const hours = hoursArg ? Number(hoursArg.split('=')[1]) : 28;
 const limit = limitArg ? Number(limitArg.split('=')[1]) : 15;
 const markSeen = args.has('--mark-seen');
 const result = await scanSubreddits(token, {hours, limit, markSeen});
 console.log(JSON.stringify({action: 'scan', hours, ...result}, null, 2));
}

main().catch(err => {
 console.error(err);
 process.exit(1);
});
