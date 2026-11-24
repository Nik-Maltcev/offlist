import {env} from 'cloudflare:workers';
import {runDigest} from '../../../../lib/digest';
import {siteOrigin} from '../../../../lib/locales';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const secret=process.env.DIGEST_SECRET;
 if(!secret||request.headers.get('x-digest-secret')!==secret)return new Response('Forbidden',{status:403,headers:{'Cache-Control':'no-store'}});
 if(!env.DB)return Response.json({error:'Storage unavailable'},{status:503});
 try{
  const result=await runDigest(env.DB,{resendKey:process.env.RESEND_API_KEY||'',from:process.env.RESEND_FROM||'',siteOrigin});
  return Response.json(result,{headers:{'Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:e instanceof Error?e.message:'Digest failed'},{status:502});}
}