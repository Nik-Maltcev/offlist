import { getChatGPTUser } from '../../chatgpt-auth';
import { normalize, queries } from '../../../lib/posts';
export const dynamic='force-dynamic';
const ready=()=>Boolean(process.env.RAPIDAPI_KEY&&process.env.RAPIDAPI_CONTRACT_VERIFIED==='true');
const cache=new Map<string,{at:number;posts:ReturnType<typeof normalize>}>();
export async function GET(){return Response.json({ready:ready()});}
export async function POST(request:Request){
 if(!ready())return Response.json({error:'Search Posts пока не подключён. Используйте демо или импорт JSON.'},{status:503});
 if(!await getChatGPTUser())return Response.json({error:'Войдите в ChatGPT для использования API.'},{status:401});
 let b:any;try {const raw=await request.text();if(raw.length>4096)return Response.json({error:'Слишком большой запрос'},{status:400});b=JSON.parse(raw);}catch{return Response.json({error:'Некорректный запрос'},{status:400});}
 if(typeof b.role!=='string'||!b.role.trim()||b.role.length>120||typeof b.aliases!=='string'||b.aliases.length>300||!['ru','en','both'].includes(b.language))return Response.json({error:'Проверьте роль и язык поиска.'},{status:400});
 const queryList=queries(b,b.language);const key=JSON.stringify(queryList);const old=cache.get(key);
 if(old&&Date.now()-old.at<300000)return Response.json({posts:old.posts,queries:queryList,cached:true});
 const posts=[];let calls=0;
 try {
  for(const keyword of queryList){
   calls++;
   const res=await fetch('https://linkedin-data-api.p.rapidapi.com/search-posts',{method:'POST',headers:{'Content-Type':'application/json','x-rapidapi-host':'linkedin-data-api.p.rapidapi.com','x-rapidapi-key':process.env.RAPIDAPI_KEY!},body:JSON.stringify({keyword,sortBy:'date_posted',page:1}),signal:AbortSignal.timeout(15000)});
   if(!res.ok)return Response.json({error:res.status===429?'Лимит RapidAPI исчерпан. Повторите позже.':`RapidAPI вернул ошибку ${res.status}. Проверьте подписку и контракт.`,calls},{status:502});
   const data=await res.json() as {success?:boolean};if(data.success===false)return Response.json({error:'Провайдер не выполнил поиск. Проверьте контракт.',calls},{status:502});
   posts.push(...normalize(data));
  }
  const unique=[...new Map(posts.map(p=>[p.id,p])).values()];if(cache.size>=100)cache.delete(cache.keys().next().value!);cache.set(key,{at:Date.now(),posts:unique});
  return Response.json({posts:unique,queries:queryList,calls,cached:false});
 }catch{return Response.json({error:'Не удалось получить посты. Проверьте доступность API и формат ответа.',calls},{status:502});}
}

