import {localRoleTitles} from './local-role-titles.ts';
// Common titles used in hiring posts. Related specialties are separate groups.
const families = [
 ['Product Designer','продуктовый дизайнер','дизайнер продукта','UX Designer','UX/UI Designer','UX-дизайнер'],
 ['UI Designer','UI-дизайнер','дизайнер интерфейсов','interface designer'],
 ['Graphic Designer','графический дизайнер','графдизайнер'],
 ['Designer','дизайнер'],
 ['Product Manager','продакт менеджер','менеджер продукта','product owner','владелец продукта'],
 ['Project Manager','проектный менеджер','менеджер проектов','руководитель проектов'],
 ['Business Analyst','бизнес аналитик','бизнес-аналитик'],
 ['System Analyst','Systems Analyst','системный аналитик'],
 ['Data Analyst','аналитик данных','аналитик дата','data analytics specialist'],
 ['Data Scientist','дата сайентист','специалист по анализу данных'],
 ['Data Engineer','инженер данных','дата инженер'],
 ['ML Engineer','Machine Learning Engineer','AI Engineer','Artificial Intelligence Engineer','LLM Engineer','GenAI Engineer','Applied AI Engineer','инженер машинного обучения'],
 ['Frontend Developer','Front-end Developer','Frontend Engineer','фронтенд разработчик','frontend разработчик'],
 ['Backend Developer','Back-end Developer','Backend Engineer','бэкенд разработчик','backend разработчик'],
 ['Fullstack Developer','Full-stack Developer','Full Stack Engineer','фулстек разработчик'],
 ['Software Developer','Software Engineer','разработчик ПО','программист','разработчик программного обеспечения'],
 ['Python','Python Developer','Python Engineer','python разработчик','разработчик python'],
 ['Java','Java Developer','Java Engineer','java разработчик','разработчик java'],
 ['JavaScript','JavaScript Developer','javascript разработчик'],
 ['React','React Developer','react разработчик'],
 ['Golang','Go Developer','Golang Developer','go разработчик','golang разработчик'],
 ['C#','.NET Developer','C# Developer','c# разработчик','разработчик .net'],
 ['C++','C++ Developer','c++ разработчик'],
 ['PHP','PHP Developer','php разработчик'],
 ['iOS Developer','iOS Engineer','ios разработчик','разработчик ios'],
 ['Android Developer','Android Engineer','android разработчик','разработчик android'],
 ['QA Engineer','QA Tester','Quality Assurance Engineer','тестировщик','инженер по тестированию'],
 ['DevOps','DevOps Engineer','девопс','инженер devops'],
 ['SRE','Site Reliability Engineer','инженер надежности'],
 ['System Administrator','системный администратор','сисадмин'],
 ['Security Engineer','специалист по информационной безопасности','инженер информационной безопасности'],
 ['Recruiter','рекрутер','специалист по подбору персонала','Talent Acquisition'],
 ['HR Manager','HR Generalist','менеджер по персоналу','эйчар','Human Resources Manager'],
 ['Marketer','Marketing Specialist','маркетолог','специалист по маркетингу'],
 ['Digital Marketer','Digital Marketing Specialist','интернет маркетолог','digital маркетолог'],
 ['SMM Manager','Social Media Manager','smm специалист','smm менеджер'],
 ['SEO Specialist','SEO Manager','seo специалист','seo оптимизатор'],
 ['Copywriter','копирайтер','автор текстов'],
 ['Editor','редактор'],
 ['Content Manager','контент менеджер','менеджер по контенту'],
 ['Sales Manager','Sales Representative','менеджер по продажам','специалист по продажам'],
 ['Account Manager','аккаунт менеджер','менеджер по работе с клиентами'],
 ['Customer Support','Support Specialist','специалист поддержки','оператор поддержки'],
 ['Customer Success Manager','Customer Success','менеджер по сопровождению клиентов'],
 ['Accountant','бухгалтер'],
 ['Financial Analyst','финансовый аналитик'],
 ['Lawyer','Legal Counsel','юрист','юрисконсульт'],
 ['Operations Manager','операционный менеджер','менеджер по операционной деятельности'],
 ['Executive Assistant','Personal Assistant','ассистент руководителя','личный ассистент'],
 ['Office Manager','офис менеджер'],
 ['Logistics Specialist','Logistician','логист','специалист по логистике'],
 ['Procurement Specialist','Purchasing Manager','специалист по закупкам','менеджер по закупкам'],
 ['Architect','архитектор'],
 ['Civil Engineer','инженер строитель','инженер-строитель'],
 ['Mechanical Engineer','инженер механик','инженер-механик'],
 ['Electrical Engineer','инженер электрик','инженер-электрик'],
 ['Teacher','преподаватель','учитель'],
 ['Nurse','медсестра','медицинская сестра'],
 ['Doctor','Physician','врач'],
 ['Chef','Cook','повар'],
 ['Driver','водитель'],
 ['Electrician','электрик'],
 ['Welder','сварщик'],
] as const;

export function fold(value:string) { return value.normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/[-–—/]/g,' ').replace(/\s+/g,' ').trim(); }
function titleKey(value:string) {return fold(value).replace(/^(?:(?:senior|junior|middle|lead|staff|principal|старший|младший|ведущий)\s+)+/,'');}
export function uniqueTerms(values:readonly string[]) { const seen=new Set<string>();return values.map(s=>s.trim()).filter(s=>{const key=fold(s);if(!key||seen.has(key))return false;seen.add(key);return true;}); }
function familyFor(role:string) {const key=titleKey(role);return families.find(group=>[...group,...(localRoleTitles[group[0]]?.de??[]),...(localRoleTitles[group[0]]?.fr??[]),...(localRoleTitles[group[0]]?.pt??[])].some(title=>titleKey(title)===key));}
export function automaticAliases(role:string,language='all') {
 const group=familyFor(role);if(!group)return [];
 const localized=localRoleTitles[group[0]],english=group.filter(t=>!/[а-я]/i.test(t)),russian=group.filter(t=>/[а-я]/i.test(t));
 const de=localized?.de??[],fr=localized?.fr??[],pt=localized?.pt??[];
 const values=language==='en'?english:language==='de'?de:language==='fr'?fr:language==='pt'?pt:language==='de-en'?uniqueTerms(de.flatMap((t,i)=>[t,english[i]??'']).concat(english)):language==='fr-en'?uniqueTerms(fr.flatMap((t,i)=>[t,english[i]??'']).concat(english)):language==='pt-en'?uniqueTerms(pt.flatMap((t,i)=>[t,english[i]??'']).concat(english)):language==='ru'?russian:language==='both'?[...group]:[...group,...de,...fr,...pt];
 return uniqueTerms(values).filter(title=>fold(title)!==fold(role));
}
export function expandedTerms(role:string,aliases:string) {return uniqueTerms([role,...aliases.split(','),...automaticAliases(role)]).slice(0,24);}
export function searchTerms(role:string,aliases:string,language:string) {
 if(['de','fr','pt','de-en','fr-en','pt-en','en'].includes(language)){
  // Keep local titles near the front; user/model variants remain available for rare professions.
  return uniqueTerms([role.trim(),...automaticAliases(role,language),...aliases.split(',').filter(t=>!/[а-я]/i.test(t))]).slice(0,6);
 }
 const all=uniqueTerms([role,...aliases.split(','),...automaticAliases(role,language)]).filter(term=>fold(term)!==fold(role));
 const latin=all.filter(term=>!/[а-я]/i.test(term)),cyrillic=all.filter(term=>/[а-я]/i.test(term));
 // Keep the user's role first; alternate languages so neither consumes the cap.
 const selected=[role.trim()];
 if(language==='both')for(let i=0;i<Math.max(latin.length,cyrillic.length);i++){if(latin[i])selected.push(latin[i]);if(cyrillic[i])selected.push(cyrillic[i]);}
 else selected.push(...(language==='ru'?cyrillic:latin));
 return uniqueTerms(selected).slice(0,6);
}
// Tolerate common Russian endings and English plurals, while respecting word boundaries.
export function matchesTerm(text:string,term:string) {
 const tokenize=(value:string)=>(fold(value).match(/[\p{L}\p{N}+#.]+/gu)??[]).map(word=>word.replace(/\.+$/,''));
 const words=tokenize(text);
 const target=tokenize(term);
 if(!target.length)return false;
 const stem=(word:string)=>/^[а-я]+$/u.test(word)&&word.length>=5?word.replace(/(?:иями|ями|ами|ого|ему|ому|ыми|ими|ий|ый|ая|яя|ое|ее|ые|ие|ым|им|ом|ем|ов|ев|ам|ям|ах|ях|а|я|у|ю|ы|и|е)$/u,''):word;
 return words.some((_,i)=>target.every((word,j)=>{const candidate=words[i+j];if(!candidate)return false;return candidate===word||(word.length>=4&&candidate===word+'s')||(/^[а-я]+$/u.test(word)&&stem(candidate)===stem(word));}));
}
