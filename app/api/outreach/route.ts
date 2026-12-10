import {getChatGPTUser} from '../../chatgpt-auth';
import {searchStore} from '../../../db/searches';
import {isSearchMode} from '../../../lib/freelance';
import {siteOrigin} from '../../../lib/locales';
import {generateOutreachMessage,type OutreachFormat} from '../../../lib/outreach';

export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const outreachHits=new Map<string,number[]>();
const FREE_OUTREACH_HOURLY_LIMIT=10;
const PAID_OUTREACH_HOURLY_LIMIT=60;

function allowOutreach(userId:string,paid:boolean,now=Date.now()):boolean{
 const limit=paid?PAID_OUTREACH_HOURLY_LIMIT:FREE_OUTREACH_HOURLY_LIMIT;
 if(outreachHits.size>1000){
  for(const [k,v] of outreachHits){const f=v.filter(t=>now-t<3600000);if(f.length)outreachHits.set(k,f);else outreachHits.delete(k);}
 }
 const recent=(outreachHits.get(userId)||[]).filter(t=>now-t<3600000);
 if(recent.length>=limit){outreachHits.set(userId,recent);return false;}
 recent.push(now);
 outreachHits.set(userId,recent);
 return true;
}

export async function POST(request:Request){
 const user=await getChatGPTUser();
 if(!user)return json({error:'Sign in to your Offlist account to generate outreach replies.',signInUrl:'/auth'},401);
 const origin=request.headers.get('Origin');
 if(origin&&origin!==siteOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))return json({error:'Request rejected.'},403);
 if(!process.env.DEEPSEEK_API_KEY)return json({error:'AI reply generator is temporarily unavailable.'},503);
 let isPaid=false;
 try{isPaid=await searchStore().hasAnyActivePass(user.userId);}catch{}
 if(!allowOutreach(user.userId,isPaid)){
  return json({error:'Too many AI outreach replies generated. Please wait an hour before trying again.'},429);
 }
 try{
  const raw=await request.text();
  if(raw.length>8192)return json({error:'Request too large.'},400);
  const b=JSON.parse(raw||'{}');
  const postText=typeof b.postText==='string'?b.postText.trim():'';
  if(postText.length<10)return json({error:'Post text is required.'},400);
  const format:OutreachFormat=b.format==='email'?'email':'dm';
  const mode=isSearchMode(b.mode)?b.mode:'jobs';
  const result=await generateOutreachMessage({
   postText,
   author:typeof b.author==='string'?b.author:'Author',
   headline:typeof b.headline==='string'?b.headline:'',
   role:typeof b.role==='string'?b.role:'',
   mode,
   format,
   senderBio:typeof b.senderBio==='string'?b.senderBio:'',
   source:typeof b.source==='string'?b.source:'linkedin',
  },process.env.DEEPSEEK_API_KEY);
  return json(result);
 }catch(e){
  return json({error:e instanceof Error?e.message:'Could not generate outreach reply.'},502);
 }
}
