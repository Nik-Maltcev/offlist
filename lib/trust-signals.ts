import type {Post} from './posts.ts';

export type AuthorRole='founder'|'hiring_manager'|'recruiter'|'agency'|'unknown';
export type ScamRisk='low'|'suspect';

export type PostTrustSignals={
 authorRole:AuthorRole;
 isFresh24h:boolean;
 scamRisk:ScamRisk;
 scamReasons:string[];
 directContact:boolean;
};

const AGENCY_RE=/\b(staffing|recruiting agency|recruitment agency|recruitment firm|executive search|headhunt(?:er|ing)?|talent agency|for (?:a|my|our) client|on behalf of (?:a|our) client|client is hiring|clients are hiring)\b/i;
const FOUNDER_RE=/\b(co-?founder|founder|ceo|cto|cpo|coo|owner|managing partner|chief executive|chief technology)\b/i;
const HM_HEADLINE_RE=/\b(vp\b|vice president|director|head of|engineering manager|hiring manager|tech lead|team lead|design lead|product lead|lead engineer|staff engineer|principal engineer|manager)\b/i;
const HM_TEXT_RE=/\b(on my team|join my team|join our team|reporting to me|i['’]m hiring for my|we['’]re hiring for my|looking for .* to join my)\b/i;
const RECRUITER_RE=/\b(recruiter|talent acquisition|people ops|people partner|hr\b|human resources|sourcer|talent partner|staffing)\b/i;
const DIRECT_CONTACT_RE=/\b(dm me|message me|reach out to me|inbox me|drop your|email me|send (?:me )?your (?:cv|resume|portfolio)|comment below)\b|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;

const SCAM_PATTERNS:[RegExp,string][]=[
 [/\b(whatsapp|wa\.me\/|telegram|t\.me\/)\b/i,'Asks to move chat to WhatsApp/Telegram'],
 [/\b(registration fee|training fee|application fee|pay to apply|equipment check|send usdt|crypto wallet)\b/i,'Mentions upfront fee or crypto payment'],
 [/\b(earn|make)\s+\$?\d{3,4}\s*(?:\/|\s*per\s*)(?:day|daily|hour|hr)\b.{0,40}\bno experience\b/i,'Unrealistic no-experience daily pay claim'],
 [/\bkindly\s+(?:dm|message|send|whatsapp|telegram|apply)\b/i,'Suspicious recruiter phrasing'],
];

export function classifyPostTrust(post:Pick<Post,'headline'|'text'|'postedAt'>,now=Date.now()):PostTrustSignals{
 const headline=String(post.headline||'');
 const text=String(post.text||'');
 const combined=headline+' '+text;

 let authorRole:AuthorRole='unknown';
 if(AGENCY_RE.test(combined))authorRole='agency';
 else if(FOUNDER_RE.test(headline))authorRole='founder';
 else if(HM_HEADLINE_RE.test(headline)||HM_TEXT_RE.test(text))authorRole='hiring_manager';
 else if(RECRUITER_RE.test(headline))authorRole='recruiter';

 const isFresh24h=typeof post.postedAt==='number'&&post.postedAt>0&&(now-post.postedAt)<=24*3600*1000&&(now-post.postedAt)>=-300000;

 const scamReasons:string[]=[];
 for(const [re,reason] of SCAM_PATTERNS){
  if(re.test(text))scamReasons.push(reason);
 }

 const directContact=DIRECT_CONTACT_RE.test(text);

 return {
  authorRole,
  isFresh24h,
  scamRisk:scamReasons.length>0?'suspect':'low',
  scamReasons,
  directContact,
 };
}
