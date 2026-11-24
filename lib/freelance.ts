import type {Analysis} from './deepseek.ts';
export type SearchMode='jobs'|'freelance'|'hr';
export function isSearchMode(v:unknown):v is SearchMode{return v==='jobs'||v==='freelance'||v==='hr';}
export function boardSegment(mode:SearchMode){return mode==='hr'?'/candidates':mode==='freelance'?'/tasks':'/account';}
export function searchSegment(mode:SearchMode){return mode==='hr'?'/for-hr':mode==='freelance'?'/freelance':'';}

export function freelanceQueries(titles:string[],language:string){
 if(!titles.length)return [];
 const quote=(s:string)=>'"'+s.replace(/["\\\n\r]/g,' ').trim()+'"';
 const groups=language.startsWith('de')?['freelance OR freiberuflich OR projektbasis','auftrag OR werkvertrag OR "freie mitarbeit"','contract OR "short term" OR "project based"','"paid project" OR "per project" OR "one off"']:language.startsWith('fr')?['freelance OR "mission freelance" OR prestation','ponctuel OR "courte durée" OR "à la mission"','contract OR "short term" OR "project based"','"paid project" OR "per project" OR "one off"']:language.startsWith('pt')?['freelance OR freela OR "projeto pontual"','"por projeto" OR "escopo fechado" OR "demanda pontual"','contract OR "short term" OR "project based"','"paid project" OR "per project" OR "one off"']:language==='ru'||language==='both'?['фриланс OR "на проект" OR "разовая работа"','подряд OR "проектная работа" OR "оплата за проект"','freelance OR "project based" OR "short term"','contract OR "per project" OR "one off"']:['freelance OR freelancer OR "project based"','contract OR "short term" OR "fixed term"','"one off" OR "per project" OR "paid project"','fractional OR "contract to hire" OR "outside IR35"'];
 const broad=titles.slice(0,2).map((title,i)=>i?quote(title):title);
 const focused=groups.map((signals,i)=>{
  const a=titles[i%titles.length],b=titles[(i+1)%titles.length];
  const target=a===b?quote(a):'('+quote(a)+' OR '+quote(b)+')';
  return target+' AND ('+signals+')';
 });
 return [...new Set([...broad,...focused])].slice(0,6);
}
const format=/(?:\bfreelanc(?:e|er|ers|ing)\b|\bcontractor\b|\bcontract(?:ual)?\s+(?:role|position|opportunity|work|basis)\b|\b(?:short|fixed)[-\s]term\b|\bproject[-\s]based\b|\b(?:per[-\s]project|paid project|one[-\s]off|fractional)\b|outside\s+ir35|\b1099\b|\bfreiberuflich\w*|projektbasis|auftragsbasis|werkvertrag|freie\s+mitarbeit|\bprestation\b|mission\s+(?:ponctuelle|courte|indépendante)|courte\s+dur[eé]e|\bfreelas?\b|projeto\s+pontual|projeto\s+pago|demanda\s+pontual|por\s+projeto|escopo\s+fechado|trabalho\s+por\s+projeto|contrato\s+(?:de\s+)?(?:curta\s+dura[cç][aã]o|tempor[aá]rio)|фриланс\w*|разов\w*\s+(?:работ|задач|проект|заказ)|на\s+проект\b|проектн\w*\s+(?:работ|занят|основ)|подряд\w*|оплат\w*\s+за\s+(?:проект|задач))/iu;
const task=/(?:\b(?:need|looking for)\b[^.!?\n]{0,90}\b(?:someone|designer|developer)\b[^.!?\n]{0,65}\b(?:build|redesign|revamp|create|fix|deliver)\b|(?:нужно|нужен|ищем)[^.!?\n]{0,90}(?:сделать|доработать|разработать|сверстать|нарисовать)|(?:precisamos\s+de|preciso\s+de|buscamos|estamos\s+buscando)[^.!?\n]{0,90}(?:redesenhar|criar|desenvolver|construir|entregar|fazer|refazer)|(?:budget|бюджет|budgetrahmen)[^\n]{0,60}(?:deliverable|deadline|срок|задач))/iu;
const offering=/(?:\b(?:i(?:['’]m| am)|we(?:['’]re| are))\s+(?:an?\s+)?freelance\b|available\s+for\s+(?:freelance|projects|contract work)|looking\s+for\s+(?:new\s+)?(?:clients|freelance work|freelance projects)|(?:ищу|беру|принимаю)\s+(?:новые\s+)?(?:заказы|проекты|клиентов)|предлагаю\s+(?:свои\s+)?услуги|je\s+suis\s+[^.!?\n]{0,45}freelance|(?:recherche|cherche)\s+(?:des?\s+)?(?:clients|missions)|ich\s+bin\s+[^.!?\n]{0,45}freiberuflich|suche\s+(?:neue\s+)?auftr[aä]ge|(?:estou|sou)\s+[^.!?\n]{0,45}freelanc|buscando\s+(?:freelas|projetos|clientes)|aceitando\s+(?:projetos|freelas)|dispon[ií]vel\s+para\s+(?:freelas|projetos))/iu;
const request=/(?:looking\s+for|\b(?:hiring|wanted|needed)\b|\b(?:we|i)\s+(?:need|seek)\b|send\s+(?:your\s+|a\s+)?(?:portfolio|quote|proposal)|ищем|нужен|нужна|требуется|пришлите\s+(?:портфолио|оценку|предложение)|wir\s+suchen|gesucht|nous\s+(?:recherchons|recrutons)|on\s+recrute|estamos\s+(?:contratando|buscando)|precisamos\s+de|preciso\s+de|buscamos)/iu;
export function freelanceSignals(text:string){return {format:format.test(text),task:task.test(text),offering:offering.test(text)};}
export function freelanceVerdict(text:string,analysis:Analysis|undefined,roleMatch:boolean,isHiring:boolean,preserveUncertain=false){
 const signals=freelanceSignals(text);
 const semantic=!!analysis?.engagementEvidence&&(analysis.engagementConfidence??0)>=.7&&roleMatch;
 if(semantic&&['employment','unpaid'].includes(analysis!.engagement??'')&&(analysis!.engagementConfidence??0)>=.8)return null;
 if(signals.offering&&!isHiring)return null;
 const project=semantic&&analysis!.engagement==='project';
 if(!project&&!signals.format&&!signals.task)return preserveUncertain&&request.test(text)&&(!analysis||roleMatch)?'review' as const:null;
 if(!project&&analysis){const evidence=freelanceSignals(analysis.engagementEvidence??'');if(!(roleMatch&&(evidence.format||evidence.task||signals.task)))return null;}
 if(!project&&!analysis&&!request.test(text)&&!signals.task)return null;
 return project&&isHiring?'confirmed' as const:'review' as const;
}
