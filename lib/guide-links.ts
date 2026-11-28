import type {SiteLocale} from './locales.ts';
import type {SearchMode} from './freelance.ts';

export type LandingGuideLink={
 slug:string;
 href:string;
 label:string;
};

const topRoles:readonly {id:string;titles:Record<SiteLocale,string>}[]=[
 {id:'software-developer',titles:{'en-ca':'Software Engineer',de:'Softwareentwickler',fr:'Développeur logiciel','pt-br':'Desenvolvedor de Software'}},
 {id:'data-analyst',titles:{'en-ca':'Data Analyst',de:'Data Analyst',fr:'Analyste de données','pt-br':'Analista de Dados'}},
 {id:'product-designer',titles:{'en-ca':'Product Designer',de:'Produktdesigner',fr:'Designer produit','pt-br':'Product Designer'}},
 {id:'python-developer',titles:{'en-ca':'Python Developer',de:'Python-Entwickler',fr:'Développeur Python','pt-br':'Desenvolvedor Python'}},
 {id:'frontend-developer',titles:{'en-ca':'Frontend Developer',de:'Frontend-Entwickler',fr:'Développeur frontend','pt-br':'Desenvolvedor Front-end'}},
 {id:'qa-engineer',titles:{'en-ca':'QA Engineer',de:'QA-Ingenieur',fr:'Ingénieur QA','pt-br':'Analista de QA'}},
 {id:'devops-engineer',titles:{'en-ca':'DevOps Engineer',de:'DevOps-Ingenieur',fr:'Ingénieur DevOps','pt-br':'Engenheiro DevOps'}},
 {id:'product-manager',titles:{'en-ca':'Product Manager',de:'Produktmanager',fr:'Chef de produit','pt-br':'Product Manager'}},
 {id:'digital-marketer',titles:{'en-ca':'Digital Marketing',de:'Online-Marketing',fr:'Marketing digital','pt-br':'Marketing Digital'}},
 {id:'seo-specialist',titles:{'en-ca':'SEO Specialist',de:'SEO-Spezialist',fr:'Consultant SEO','pt-br':'Especialista em SEO'}},
 {id:'copywriter',titles:{'en-ca':'Copywriter',de:'Copywriter',fr:'Concepteur-rédacteur','pt-br':'Copywriter / Redator'}},
 {id:'graphic-designer',titles:{'en-ca':'Graphic Designer',de:'Grafikdesigner',fr:'Graphiste','pt-br':'Designer Gráfico'}},
];

function slugFor(roleId:string,mode:SearchMode,locale:SiteLocale):string{
 if(locale==='de')return mode==='jobs'?`${roleId}-remote-jobs`:mode==='freelance'?`${roleId}-freelance-projekte`:`${roleId}-kandidaten-finden`;
 if(locale==='fr')return mode==='jobs'?`${roleId}-emploi-a-distance`:mode==='freelance'?`${roleId}-missions-freelance`:`recruter-${roleId}-candidats`;
 if(locale==='pt-br')return mode==='jobs'?`${roleId}-vagas-remotas`:mode==='freelance'?`${roleId}-projetos-freelancer`:`contratar-${roleId}-candidatos`;
 return mode==='jobs'?`${roleId}-remote-jobs`:mode==='freelance'?`${roleId}-freelance-projects`:`hire-${roleId}-candidates`;
}

export function popularGuidesForLanding(locale:SiteLocale,mode:SearchMode):LandingGuideLink[]{
 return topRoles.map(role=>{
  const slug=slugFor(role.id,mode,locale);
  return {slug,href:`/${locale}/guides/${slug}`,label:role.titles[locale]};
 });
}
