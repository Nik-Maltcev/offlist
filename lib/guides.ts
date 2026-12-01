import {localeInfo,publicLocales,siteOrigin,type SiteLocale} from './locales.ts';
import type {SearchMode} from './freelance.ts';
import {automaticAliases} from './roles.ts';
import {queries} from './posts.ts';
import {redditQueries} from './reddit-query.ts';
import {threadsQueries} from './threads.ts';
import {guideRoles,type GuideCategory,type GuideRoleSpec} from './guide-roles.ts';
import {cityFeaturedRoleIds,guideCitiesByLocale,type GuideCitySpec} from './guide-cities.ts';
import {categoryPlaybookFor,type CategoryPlaybook} from './guide-category-content.ts';
import {blogArticleByTopic,type BlogTopicKey} from './blog.ts';

export type {GuideCategory,GuideRoleSpec} from './guide-roles.ts';
export type {GuideCitySpec} from './guide-cities.ts';
export type {CategoryPlaybook} from './guide-category-content.ts';

export const guideModes:readonly SearchMode[]=['jobs','freelance','hr'];

export type GuideEntry={
 role:GuideRoleSpec;
 city?:GuideCitySpec;
 mode:SearchMode;
 locale:SiteLocale;
 slug:string;
 roleTitle:string;
 title:string;
 h1:string;
 description:string;
 intro:string;
 aliases:string[];
 sampleQueries:string[];
 signals:string[];
 redFlags:string[];
 checklist:string[];
 playbook:CategoryPlaybook;
 faq:{question:string;answer:string}[];
 ctaHref:string;
 ctaLabel:string;
 updatedAt:string;
 relatedBlogTopics:BlogTopicKey[];
};

export type GuidesUiCopy={
 navLabel:string;
 indexTitle:string;
 indexDescription:string;
 indexEyebrow:string;
 indexHeading:string;
 indexIntro:string;
 searchPlaceholder:string;
 allModes:string;
 allCategories:string;
 modeLabels:Record<SearchMode,string>;
 categoryLabels:Record<GuideCategory,string>;
 homeLabel:string;
 guidesLabel:string;
 blogLabel:string;
 openGuide:string;
 aliasesHeading:string;
 aliasesSub:string;
 queriesHeading:string;
 queriesSub:string;
 copyLabel:string;
 copiedLabel:string;
 exampleHeading:string;
 domainTipLabel:string;
 outreachHeading:string;
 outreachSub:string;
 localMarketHeading:string;
 industriesLabel:string;
 communitiesLabel:string;
 workStyleLabel:string;
 payNoteLabel:string;
 timezoneLabel:string;
 signalsHeading:string;
 redFlagsHeading:string;
 checklistHeading:string;
 skillsHeading:string;
 deliverablesHeading:string;
 otherModesHeading:string;
 relatedRolesHeading:string;
 relatedBlogHeading:string;
 faqHeading:string;
 backToGuides:string;
 cityHubsHeading:string;
 nationalGuideLabel:string;
 updatedLabel:string;
 noMatches:string;
 footerTagline:string;
};

export const guidesUiCopy:Record<SiteLocale,GuidesUiCopy>={
 'en-ca':{
  navLabel:'Guides',
  indexTitle:'Role Guides — Remote Jobs, Freelance Briefs & Candidate Sourcing | Offlist',
  indexDescription:'Browse 450+ role-specific playbooks for Canada and North America: real search queries, title synonyms, and hiring signals on LinkedIn, Reddit, and Threads.',
  indexEyebrow:'Role Playbooks · Offlist Guides',
  indexHeading:'Role-by-role search playbooks for LinkedIn, Reddit & Threads',
  indexIntro:'Pick your profession and mode to get exact title synonyms, ready-to-use post search queries, signal checklists, and a 1-click Offlist search.',
  searchPlaceholder:'Filter by role (e.g. Data Analyst, Python, QA, Designer)…',
  allModes:'All modes',
  allCategories:'All fields',
  modeLabels:{jobs:'Jobs',freelance:'Freelance',hr:'FOR HR'},
  categoryLabels:{engineering:'Engineering & Tech',data:'Data & Analytics','design-product':'Design & Product','marketing-content':'Marketing & Content','sales-customer':'Sales & Customer','ops-hr-finance':'Ops, HR & Finance'},
  homeLabel:'Home',
  guidesLabel:'Guides',
  blogLabel:'Blog',
  openGuide:'Open playbook',
  aliasesHeading:'Equivalent titles used in social posts',
  aliasesSub:'Hiring managers and founders rarely stick to one HR title. Offlist automatically searches these variants together:',
  queriesHeading:'Ready-to-use post search queries',
  queriesSub:'Built with Offlist’s query engine for this profession and mode:',
  copyLabel:'Copy',
  copiedLabel:'Copied',
  exampleHeading:'What a real high-signal post looks like',
  domainTipLabel:'Field tip',
  outreachHeading:'Ready-to-send outreach template',
  outreachSub:'Personalize the bracketed fields and reply directly to the post author while the thread is still fresh:',
  localMarketHeading:'Local market snapshot',
  industriesLabel:'Active hiring sectors',
  communitiesLabel:'Local channels & communities',
  workStyleLabel:'Remote & hybrid norms',
  payNoteLabel:'Compensation & contracting',
  timezoneLabel:'Time zone',
  signalsHeading:'High-signal post cues to prioritize',
  redFlagsHeading:'Noise and red flags to skip',
  checklistHeading:'Outreach checklist for better reply rates',
  skillsHeading:'Core skills frequently mentioned',
  deliverablesHeading:'Typical deliverables & scope',
  otherModesHeading:'Switch mode for this role',
  relatedRolesHeading:'Related role playbooks',
  relatedBlogHeading:'In-depth articles from the blog',
  faqHeading:'Frequently asked questions',
  backToGuides:'All role guides',
  cityHubsHeading:'Local city playbooks',
  nationalGuideLabel:'All of Canada (Remote)',
  updatedLabel:'Updated',
  noMatches:'No guides match this filter. Try another role or reset filters.',
  footerTagline:'Opportunities start with a conversation.',
 },
 de:{
  navLabel:'Guides',
  indexTitle:'Berufs-Guides — Remote-Jobs, Freelance-Projekte & Direkt-Sourcing | Offlist',
  indexDescription:'450+ praxisnahe Berufs-Guides für Deutschland & DACH: echte Suchanfragen, Titel-Synonyme und Einstellungssignale auf LinkedIn, Reddit und Threads.',
  indexEyebrow:'Berufs-Playbooks · Offlist Guides',
  indexHeading:'Such-Playbooks nach Beruf für LinkedIn, Reddit & Threads',
  indexIntro:'Wählen Sie Beruf und Modus für passende Titel-Varianten, fertige Beitragssuchen, Signal-Checklisten und den 1-Klick-Start in Offlist.',
  searchPlaceholder:'Nach Beruf filtern (z. B. Data Analyst, Python, QA, Designer)…',
  allModes:'Alle Modi',
  allCategories:'Alle Bereiche',
  modeLabels:{jobs:'Stellen',freelance:'Freelance',hr:'FÜR HR'},
  categoryLabels:{engineering:'IT & Entwicklung',data:'Daten & Analyse','design-product':'Design & Produkt','marketing-content':'Marketing & Content','sales-customer':'Vertrieb & Kunden','ops-hr-finance':'Ops, HR & Finanzen'},
  homeLabel:'Startseite',
  guidesLabel:'Guides',
  blogLabel:'Blog',
  openGuide:'Guide öffnen',
  aliasesHeading:'Synonyme & Titel-Varianten in Beiträgen',
  aliasesSub:'Teamleads nutzen selten nur einen offiziellen HR-Titel. Offlist durchsucht diese Varianten automatisch gemeinsam:',
  queriesHeading:'Fertige Suchanfragen für Beiträge',
  queriesSub:'Direkt aus der Offlist-Suchlogik für diesen Beruf und Modus:',
  copyLabel:'Kopieren',
  copiedLabel:'Kopiert',
  exampleHeading:'So sieht ein starker Originalbeitrag aus',
  domainTipLabel:'Praxis-Tipp',
  outreachHeading:'Fertige Erstnachricht zum Kopieren',
  outreachSub:'Passen Sie die Platzhalter kurz an und schreiben Sie dem Autor direkt, solange der Beitrag frisch ist:',
  localMarketHeading:'Lokaler Markt-Überblick',
  industriesLabel:'Starke Branchen vor Ort',
  communitiesLabel:'Lokale Kanäle & Communities',
  workStyleLabel:'Remote- & Hybrid-Praxis',
  payNoteLabel:'Vergütung & Abrechnung',
  timezoneLabel:'Zeitzone',
  signalsHeading:'Starke Signale mit Priorität',
  redFlagsHeading:'Rauschen & Warnsignale aussortieren',
  checklistHeading:'Checkliste für eine überzeugende Erstnachricht',
  skillsHeading:'Häufig genannte Skills & Tools',
  deliverablesHeading:'Typische Aufgaben & Deliverables',
  otherModesHeading:'Modus für diesen Beruf wechseln',
  relatedRolesHeading:'Ähnliche Berufs-Guides',
  relatedBlogHeading:'Vertiefende Artikel aus dem Blog',
  faqHeading:'Häufige Fragen',
  backToGuides:'Alle Berufs-Guides',
  cityHubsHeading:'Lokale Stadt-Guides',
  nationalGuideLabel:'Ganz Deutschland (Remote)',
  updatedLabel:'Aktualisiert',
  noMatches:'Keine Guides für diesen Filter gefunden. Versuchen Sie einen anderen Beruf.',
  footerTagline:'Chancen beginnen mit einem Gespräch.',
 },
 fr:{
  navLabel:'Guides',
  indexTitle:'Guides métiers — Emploi à distance, missions freelance & sourcing RH | Offlist',
  indexDescription:'Plus de 450 guides par métier pour la France : requêtes de recherche prêtes à l’emploi, synonymes d’intitulés et signaux sur LinkedIn, Reddit et Threads.',
  indexEyebrow:'Playbooks métiers · Guides Offlist',
  indexHeading:'Guides de recherche par métier sur LinkedIn, Reddit et Threads',
  indexIntro:'Choisissez votre métier et votre mode pour obtenir les intitulés équivalents, des requêtes prêtes à l’emploi et lancer la recherche Offlist en un clic.',
  searchPlaceholder:'Filtrer par métier (ex. Data Analyst, Python, QA, Designer)…',
  allModes:'Tous les modes',
  allCategories:'Tous les domaines',
  modeLabels:{jobs:'Emploi',freelance:'Freelance',hr:'POUR RH'},
  categoryLabels:{engineering:'Tech & Développement',data:'Data & Analyse','design-product':'Design & Produit','marketing-content':'Marketing & Contenu','sales-customer':'Vente & Relation client','ops-hr-finance':'Ops, RH & Finance'},
  homeLabel:'Accueil',
  guidesLabel:'Guides',
  blogLabel:'Blog',
  openGuide:'Ouvrir le guide',
  aliasesHeading:'Intitulés équivalents utilisés dans les posts',
  aliasesSub:'Les managers utilisent rarement un seul intitulé officiel. Offlist recherche automatiquement ces variantes ensemble :',
  queriesHeading:'Requêtes prêtes à l’emploi',
  queriesSub:'Générées par le moteur de recherche Offlist pour ce métier et ce mode :',
  copyLabel:'Copier',
  copiedLabel:'Copié',
  exampleHeading:'Exemple de post à fort signal',
  domainTipLabel:'Conseil terrain',
  outreachHeading:'Modèle de premier message prêt à copier',
  outreachSub:'Adaptez les éléments entre crochets et répondez directement à l’auteur pendant que le post est récent :',
  localMarketHeading:'Aperçu du marché local',
  industriesLabel:'Secteurs qui recrutent',
  communitiesLabel:'Canaux & communautés locales',
  workStyleLabel:'Télétravail & hybride',
  payNoteLabel:'Rémunération & facturation',
  timezoneLabel:'Fuseau horaire',
  signalsHeading:'Signaux forts à traiter en priorité',
  redFlagsHeading:'Bruit et signaux d’alerte à écarter',
  checklistHeading:'Checklist pour un premier message efficace',
  skillsHeading:'Compétences et outils fréquents',
  deliverablesHeading:'Livrables et périmètres typiques',
  otherModesHeading:'Changer de mode pour ce métier',
  relatedRolesHeading:'Guides métiers associés',
  relatedBlogHeading:'Articles approfondis du blog',
  faqHeading:'Questions fréquentes',
  backToGuides:'Tous les guides métiers',
  cityHubsHeading:'Guides par ville',
  nationalGuideLabel:'Toute la France (Télétravail)',
  updatedLabel:'Mis à jour',
  noMatches:'Aucun guide ne correspond à ce filtre. Essayez un autre métier.',
  footerTagline:'Les opportunités commencent par un échange.',
 },
 'pt-br':{
  navLabel:'Guias',
  indexTitle:'Guias por Profissão — Vagas Remotas, Projetos Freelance e Busca RH | Offlist',
  indexDescription:'Mais de 450 guias práticos por profissão para o Brasil: sinônimos de cargos, consultas prontas e sinais reais no LinkedIn, Reddit e Threads.',
  indexEyebrow:'Playbooks por Cargo · Guias Offlist',
  indexHeading:'Guias de busca por profissão no LinkedIn, Reddit e Threads',
  indexIntro:'Escolha sua profissão e modo para ver sinônimos reais de cargo, consultas prontas de posts, checklists e abrir a busca no Offlist em 1 clique.',
  searchPlaceholder:'Filtrar por profissão (ex.: Analista de Dados, Python, QA, Designer)…',
  allModes:'Todos os modos',
  allCategories:'Todas as áreas',
  modeLabels:{jobs:'Vagas',freelance:'Freelance',hr:'PARA RH'},
  categoryLabels:{engineering:'TI & Desenvolvimento',data:'Dados & Analytics','design-product':'Design & Produto','marketing-content':'Marketing & Conteúdo','sales-customer':'Vendas & Clientes','ops-hr-finance':'Ops, RH & Finanças'},
  homeLabel:'Início',
  guidesLabel:'Guias',
  blogLabel:'Blog',
  openGuide:'Abrir guia',
  aliasesHeading:'Títulos equivalentes usados em posts',
  aliasesSub:'Gestores raramente usam um único nome de cargo. O Offlist busca automaticamente estas variações juntas:',
  queriesHeading:'Consultas de posts prontas para usar',
  queriesSub:'Geradas pelo motor de busca do Offlist para esta profissão e modo:',
  copyLabel:'Copiar',
  copiedLabel:'Copiado',
  exampleHeading:'Exemplo de post com alto sinal',
  domainTipLabel:'Dica prática',
  outreachHeading:'Modelo de primeira mensagem pronto para copiar',
  outreachSub:'Personalize os trechos entre colchetes e fale direto com o autor enquanto o post ainda está quente:',
  localMarketHeading:'Panorama do mercado local',
  industriesLabel:'Setores que mais contratam',
  communitiesLabel:'Canais e comunidades locais',
  workStyleLabel:'Remoto e híbrido',
  payNoteLabel:'Remuneração e contratação',
  timezoneLabel:'Fuso horário',
  signalsHeading:'Sinais fortes para priorizar',
  redFlagsHeading:'Ruído e sinais de alerta para descartar',
  checklistHeading:'Checklist para uma abordagem com mais resposta',
  skillsHeading:'Habilidades e ferramentas frequentes',
  deliverablesHeading:'Entregas e escopos típicos',
  otherModesHeading:'Trocar modo para esta profissão',
  relatedRolesHeading:'Guias de profissões relacionadas',
  relatedBlogHeading:'Artigos completos no blog',
  faqHeading:'Perguntas frequentes',
  backToGuides:'Todos os guias',
  cityHubsHeading:'Guias por cidade',
  nationalGuideLabel:'Todo o Brasil (Remoto)',
  updatedLabel:'Atualizado em',
  noMatches:'Nenhum guia encontrado para este filtro. Tente outro cargo.',
  footerTagline:'As oportunidades começam com uma conversa.',
 },
};

const UPDATED_AT='2026-12-01';

export function guideSlug(roleId:string,mode:SearchMode,locale:SiteLocale,cityId?:string):string{
 const base=locale==='de'
  ?(mode==='jobs'?`${roleId}-remote-jobs`:mode==='freelance'?`${roleId}-freelance-projekte`:`${roleId}-kandidaten-finden`)
  :locale==='fr'
   ?(mode==='jobs'?`${roleId}-emploi-a-distance`:mode==='freelance'?`${roleId}-missions-freelance`:`recruter-${roleId}-candidats`)
   :locale==='pt-br'
    ?(mode==='jobs'?`${roleId}-vagas-remotas`:mode==='freelance'?`${roleId}-projetos-freelancer`:`contratar-${roleId}-candidatos`)
    :(mode==='jobs'?`${roleId}-remote-jobs`:mode==='freelance'?`${roleId}-freelance-projects`:`hire-${roleId}-candidates`);
 return cityId?`${base}-${cityId}`:base;
}

function queryLanguageFor(locale:SiteLocale,mode:SearchMode):string{
 if(mode==='hr')return locale==='de'?'de':locale==='fr'?'fr':locale==='pt-br'?'pt':'en';
 return localeInfo[locale].queryLanguage;
}

function relatedTopicsFor(category:GuideCategory,mode:SearchMode):BlogTopicKey[]{
 if(mode==='hr')return ['open-to-work-sourcing','remote-tech-data-jobs','remote-social-jobs'];
 if(mode==='freelance'){
  if(category==='design-product'||category==='marketing-content')return ['creative-digital-freelance','find-freelance-projects','freelance-contracts-rates'];
  return ['find-freelance-projects','freelance-contracts-rates','remote-tech-data-jobs'];
 }
 if(category==='engineering'||category==='data')return ['remote-tech-data-jobs','remote-social-jobs','freelance-contracts-rates'];
 return ['remote-social-jobs','remote-tech-data-jobs','find-freelance-projects'];
}

function buildEntry(role:GuideRoleSpec,mode:SearchMode,locale:SiteLocale):GuideEntry{
 const roleTitle=role.titles[locale];
 const slug=guideSlug(role.id,mode,locale);
 const lang=queryLanguageFor(locale,mode);
 const aliases=automaticAliases(role.roleKey,lang).slice(0,10);
 const linkedinQ=queries({role:roleTitle,aliases:aliases.slice(0,2).join(','),mode},lang);
 const secondaryQ=mode==='hr'
  ?threadsQueries({role:roleTitle,aliases:'',days:7,language:lang,mode:'hr'} as Parameters<typeof threadsQueries>[0],aliases.slice(0,2))
  :redditQueries({role:roleTitle,aliases:'',language:lang,mode},aliases.slice(0,2));
 const sampleQueries=[...new Set([...linkedinQ,...secondaryQ])].slice(0,8);
 const skillsList=role.skills.slice(0,5).join(', ');
 const delivList=role.deliverables.slice(0,3).join(', ');
 const basePath=mode==='hr'?`/${locale}/for-hr`:mode==='freelance'?`/${locale}/freelance`:`/${locale}`;
 const ctaHref=`${basePath}?role=${encodeURIComponent(roleTitle)}`;
 const playbook=categoryPlaybookFor(role.category,locale,mode,{
  role:roleTitle,
  skill1:role.skills[0]||roleTitle,
  skill2:role.skills[1]||role.skills[0]||roleTitle,
  deliverable:role.deliverables[0]||roleTitle,
 });

 if(locale==='de'){
  const title=mode==='jobs'
   ?`${roleTitle} Remote Jobs (DE) | Offlist`
   :mode==='freelance'
    ?`${roleTitle} Freelance-Projekte | Offlist`
    :`${roleTitle} Kandidaten finden (HR) | Offlist`;
  const h1=mode==='jobs'
   ?`${roleTitle} Remote Jobs: Direkte Beiträge auf LinkedIn & Reddit finden`
   :mode==='freelance'
    ?`${roleTitle} Freelance-Projekte: Direkte Kundenanfragen ohne Plattformgebühren`
    :`${roleTitle} sourcen: Verfügbare Kandidaten auf LinkedIn & Threads finden`;
  const description=mode==='jobs'
   ?`Praxis-Guide für ${roleTitle} in Deutschland: echte Titel-Synonyme, fertige LinkedIn- & Reddit-Suchanfragen und klare Einstellungssignale für Remote-Stellen.`
   :mode==='freelance'
    ?`So finden ${roleTitle} direkte Freelance-Aufträge auf LinkedIn und Reddit: Suchmuster für echte Kundenanfragen, wichtige Skills (${skillsList}) und Checkliste.`
    :`Für Recruiter & HR: Wie Sie verfügbare ${roleTitle} über öffentliche „Open to Work“-Beiträge auf LinkedIn und Threads frühzeitig entdecken.`;
  const intro=mode==='jobs'
   ?`Viele Teams in Deutschland suchen ${roleTitle} zuerst informell über LinkedIn- oder Reddit-Beiträge, bevor eine offizielle Anzeige auf großen Jobbörsen erscheint. Mit den passenden Synonymen und klaren Signalen rund um ${skillsList} erreichen Sie Teamleads deutlich früher.`
   :mode==='freelance'
    ?`Statt auf Bieterplattformen gegen Dutzende Angebote anzutreten, finden erfahrene ${roleTitle} lukrative Projekte direkt in LinkedIn- und Reddit-Beiträgen von Agenturen, Startups und Fachabteilungen — typischerweise rund um ${delivList}.`
    :`Anstatt nur passive Profile kalt anzuschreiben, können HR-Teams und Fachabteilungen gezielt nach öffentlichen Verfügbarkeits-Beiträgen von ${roleTitle} auf LinkedIn und Threads suchen — inklusive Kontext zu Skills (${skillsList}) und Starttermin.`;
  const signals=mode==='jobs'
   ?[
     `Direkte Ansprache durch Teamlead, Gründer oder internen Recruiter mit konkretem Bezug zu ${skillsList}.`,
     `Klare Angabe zu Remote-Modus (100 % Remote in Deutschland/DACH oder Hybrid) und Arbeitssprache (Deutsch/Englisch).`,
     `Konkrete Aufgabenbeschreibung (${delivList}) statt generischer Agentur-Vorlage.`,
    ]
   :mode==='freelance'
    ?[
      `Auftraggeber nennt konkreten Bedarf, Zeitraum oder Kontingent für ${delivList}.`,
      `Hinweise wie „auf Rechnung“, „Freelance“, „Projektunterstützung“ oder „Empfehlung gesucht“.`,
      `Verifizierbares Unternehmen oder Agenturprofil mit echtem Projektkontext.`,
     ]
    :[
      `Der Autor schreibt persönlich über eigene Verfügbarkeit („ab nächsten Monat verfügbar“, „suche neue Rolle“).`,
      `Konkrete Angaben zu Erfahrung, Schwerpunkten (${skillsList}) und gewünschtem Modell (Festanstellung oder Freelance).`,
      `Beitrag ist frisch (idealerweise unter 14–30 Tagen), sodass noch Gesprächsbereitschaft besteht.`,
     ];
  const redFlags=mode==='jobs'
   ?[
     `Reine Branchen-Artikel, Zertifikats-Posts oder Eigenwerbung ohne echten Einstellungsbedarf.`,
     `Vage „Remote-Verdienst“-Posts ohne Firmenname oder mit sofortiger Weiterleitung zu Telegram.`,
     `Stellen ohne passende Zeitzone oder ohne Anstellungsmöglichkeit in Deutschland/EU.`,
    ]
   :mode==='freelance'
    ?[
      `Beiträge anderer ${roleTitle}, die lediglich ihre eigenen Leistungen bewerben.`,
      `Unbezahlte „Testprojekte“ oder vage Beteiligungsmodelle ohne klares Budget.`,
      `Festanstellungen, bei denen „Remote“ fälschlich mit Freelance verwechselt wird.`,
     ]
    :[
      `Stellenanzeigen anderer Recruiter, die denselben Berufstitel erwähnen.`,
      `Veraltete Posts (älter als 1–2 Monate), bei denen die Person oft schon unterschrieben hat.`,
      `Annahmen über Standort oder Arbeitserlaubnis allein anhand der Beitragssprache.`,
     ];
  const checklist=mode==='jobs'
   ?[
     `Beziehen Sie sich in Satz 1 direkt auf den konkreten Beitrag und das Team.`,
     `Nennen Sie 1–2 relevante Ergebnisse mit ${role.skills.slice(0,3).join(', ')} statt allgemeiner Floskeln.`,
     `Bestätigen Sie kurz Standort (Deutschland/CET), Sprachniveau und möglichen Starttermin.`,
    ]
   :mode==='freelance'
    ?[
      `Bestätigen Sie sofort Ihre Verfügbarkeit im genannten Projektzeitraum.`,
      `Schicken Sie maximal 2 passende Arbeitsproben zu ${role.deliverables[0]} oder ${role.deliverables[1]}.`,
      `Stellen Sie eine konkrete Rückfrage zum Umfang und schlagen Sie ein 15-Minuten-Gespräch vor.`,
     ]
    :[
      `Nennen Sie Unternehmen (oder Branche + Größe), Aufgabenbereich und Remote-Regelung transparent.`,
      `Teilen Sie bereits in der ersten Nachricht eine realistische Gehalts- oder Stundensatzspanne.`,
      `Erklären Sie in einem Satz, warum das Profil (${role.skills.slice(0,2).join(', ')}) konkret passt.`,
     ];
  const faq=[
   {
    question:`Welche Berufsbezeichnungen sollte ich für ${roleTitle} mitsuchen?`,
    answer:`Neben „${roleTitle}“ erscheinen relevante Beiträge oft unter Varianten wie ${aliases.slice(0,5).join(', ')||'englischen und deutschen Synonymen'}. Eine kombinierte Suche verhindert blinde Flecken.`,
   },
   {
    question:`Wie frisch sollten Beiträge für ${roleTitle} sein?`,
    answer:mode==='hr'?`Bei Kandidatenbeiträgen sind die letzten 7 bis 30 Tage ideal — starke Profile sind oft nach zwei Wochen bereits im finalen Prozess.`:`Die besten Antwortquoten erzielen Beiträge aus den letzten 24 Stunden bis 7 Tagen, solange der Autor aktiv Nachrichten liest.`,
   },
   {
    question:`Kann ich ${roleTitle}-Beiträge direkt in Offlist testen?`,
    answer:`Ja. Über den Button unten öffnen Sie Offlist bereits mit „${roleTitle}“ vorausgefüllt. Die ersten 20 passenden Beiträge sind nach der Anmeldung kostenlos.`,
   },
  ];
  return {role,mode,locale,slug,roleTitle,title,h1,description,intro,aliases,sampleQueries,signals,redFlags,checklist,playbook,faq,ctaHref,ctaLabel:`„${roleTitle}“ in Offlist suchen`,updatedAt:UPDATED_AT,relatedBlogTopics:relatedTopicsFor(role.category,mode)};
 }

 if(locale==='fr'){
  const title=mode==='jobs'
   ?`${roleTitle} en télétravail (FR) | Offlist`
   :mode==='freelance'
    ?`Missions freelance ${roleTitle} | Offlist`
    :`Recruter un ${roleTitle} (RH) | Offlist`;
  const h1=mode==='jobs'
   ?`${roleTitle} à distance : repérer les recrutements directs sur LinkedIn et Reddit`
   :mode==='freelance'
    ?`Missions freelance ${roleTitle} : capter les demandes clients sans plateforme`
    :`Sourcer un ${roleTitle} : repérer les candidats disponibles sur LinkedIn et Threads`;
  const description=mode==='jobs'
   ?`Guide pratique ${roleTitle} en France : intitulés équivalents, requêtes prêtes à l’emploi sur LinkedIn et Reddit et signaux de recrutement en télétravail.`
   :mode==='freelance'
    ?`Comment trouver des missions freelance directes en ${roleTitle} sur LinkedIn et Reddit : requêtes clients, compétences clés (${skillsList}) et checklist d’approche.`
    :`Pour recruteurs et managers : trouvez des ${roleTitle} qui annoncent publiquement leur disponibilité sur LinkedIn et Threads.`;
  const intro=mode==='jobs'
   ?`De nombreux managers et fondateurs en France publient un simple post LinkedIn ou Reddit pour recruter un(e) ${roleTitle} avant même la mise en ligne sur les jobboards. En combinant les bons intitulés et les signaux liés à ${skillsList}, vous répondez avant la saturation.`
   :mode==='freelance'
    ?`Plutôt que de dépendre uniquement des plateformes à commission, les freelances ${roleTitle} trouvent des missions directes dans les posts d’agences, startups et directions métiers autour de : ${delivList}.`
    :`Au lieu de chasser uniquement à froid, les équipes RH peuvent repérer les posts publics de ${roleTitle} disponibles sur LinkedIn et Threads — avec leur spécialité (${skillsList}), leur disponibilité et le format souhaité.`;
  const signals=mode==='jobs'
   ?[
     `Post publié directement par un manager, fondateur ou recruteur interne mentionnant ${skillsList}.`,
     `Politique de télétravail explicite (full remote France ou hybride) et cadre contractuel clair.`,
     `Enjeu concret (${delivList}) plutôt qu’une annonce générique copiée-collée.`,
    ]
   :mode==='freelance'
    ?[
      `Besoin client clair avec durée, charge ou livrable (${delivList}).`,
      `Formulations d’acheteur : « cherche un freelance », « renfort ponctuel », « recommandation », « TJM ».`,
      `Entreprise ou agence identifiable avec un vrai contexte projet.`,
     ]
    :[
      `L’auteur annonce sa propre disponibilité (« disponible dès… », « à l’écoute d’un nouveau poste »).`,
      `Précisions utiles sur son parcours (${skillsList}) et son format (CDI ou freelance).`,
      `Publication récente (moins de 14 à 30 jours) garantissant une réactivité élevée.`,
     ];
  const redFlags=mode==='jobs'
   ?[
     `Articles d’opinion, certifications ou autopromotion contenant le titre sans recrutement réel.`,
     `Promesses floues de travail à domicile sans nom d’entreprise ni site vérifiable.`,
     `Annonces hors fuseau horaire ou sans possibilité d’embauche en France/UE.`,
    ]
   :mode==='freelance'
    ?[
      `Posts d’autres ${roleTitle} qui font la promotion de leurs propres services.`,
      `Demandes de tests sur mesure gratuits ou budgets inexistants.`,
      `Offres en CDI mentionnant le télétravail mais non ouvertes aux indépendants.`,
     ]
    :[
      `Offres d’emploi publiées par des cabinets ou entreprises citant le même métier.`,
      `Posts anciens (plus de 1 à 2 mois) dont les auteurs sont déjà en poste.`,
      `Supposer la résidence ou le droit au travail uniquement à partir de la langue du post.`,
     ];
  const checklist=mode==='jobs'
   ?[
     `Citez le post précis dès la première ligne pour montrer que le message n’est pas automatisé.`,
     `Mettez en avant 1 à 2 réalisations concrètes en ${role.skills.slice(0,3).join(', ')}.`,
     `Confirmez votre localisation (France/CET), votre disponibilité et joignez un lien pertinent.`,
    ]
   :mode==='freelance'
    ?[
      `Confirmez immédiatement votre disponibilité sur la période demandée.`,
      `Partagez 2 références ciblées proches de : ${role.deliverables[0]}, ${role.deliverables[1]}.`,
      `Posez une question pertinente sur le périmètre et proposez un appel de 15 minutes.`,
     ]
    :[
      `Présentez clairement l’entreprise (ou secteur + taille), le poste et le télétravail.`,
      `Partagez une fourchette de rémunération ou de TJM dès le premier échange.`,
      `Expliquez en une phrase pourquoi ses compétences (${role.skills.slice(0,2).join(', ')}) correspondent.`,
     ];
  const faq=[
   {
    question:`Quels intitulés équivalents rechercher pour ${roleTitle} ?`,
    answer:`En plus de « ${roleTitle} », les posts utilisent souvent ${aliases.slice(0,5).join(', ')||'des variantes françaises et anglaises'}. Les rechercher ensemble évite de rater la moitié des opportunités.`,
   },
   {
    question:`Quelle fraîcheur privilégier pour les posts ${roleTitle} ?`,
    answer:mode==='hr'?`Les 7 à 30 derniers jours sont idéaux pour contacter des candidats encore disponibles.`:`Les posts des dernières 24 heures à 7 jours offrent le meilleur taux de réponse.`,
   },
   {
    question:`Puis-je lancer la recherche ${roleTitle} directement dans Offlist ?`,
    answer:`Oui : le bouton ci-dessous ouvre Offlist avec « ${roleTitle} » prérempli. Les 20 premiers posts pertinents sont gratuits après connexion.`,
   },
  ];
  return {role,mode,locale,slug,roleTitle,title,h1,description,intro,aliases,sampleQueries,signals,redFlags,checklist,playbook,faq,ctaHref,ctaLabel:`Rechercher « ${roleTitle} » sur Offlist`,updatedAt:UPDATED_AT,relatedBlogTopics:relatedTopicsFor(role.category,mode)};
 }

 if(locale==='pt-br'){
  const title=mode==='jobs'
   ?`Vagas remotas de ${roleTitle} | Offlist`
   :mode==='freelance'
    ?`Projetos freelancer ${roleTitle} | Offlist`
    :`Contratar ${roleTitle} (RH) | Offlist`;
  const h1=mode==='jobs'
   ?`Vagas remotas de ${roleTitle}: como encontrar posts diretos no LinkedIn e Reddit`
   :mode==='freelance'
    ?`Projetos freelancer de ${roleTitle}: demandas reais sem leilão de preço`
    :`Encontrar ${roleTitle} disponíveis: busca ativa no LinkedIn e Threads`;
  const description=mode==='jobs'
   ?`Guia prático de ${roleTitle} no Brasil: sinônimos de cargo, consultas prontas no LinkedIn e Reddit e sinais reais de contratação remota (inclusive em dólar).`
   :mode==='freelance'
    ?`Onde encontrar projetos freelancer de ${roleTitle} no LinkedIn e Reddit: consultas prontas, habilidades valorizadas (${skillsList}) e checklist de abordagem.`
    :`Para recrutadores e gestores: encontre ${roleTitle} que anunciam disponibilidade no LinkedIn e Threads com contexto real.`;
  const intro=mode==='jobs'
   ?`Muitos gestores e recrutadores no Brasil e no exterior publicam vagas de ${roleTitle} primeiro em posts do LinkedIn e do Reddit antes de abrir nos portais. Usando os sinônimos certos e filtrando sinais ligados a ${skillsList}, você chega antes da concorrência.`
   :mode==='freelance'
    ?`Em vez de disputar preço em plataformas cheias de taxas, profissionais de ${roleTitle} fecham projetos diretos em posts de agências, startups e empresas buscando entregas como ${delivList}.`
    :`Em vez de depender só de abordagem fria, times de RH podem localizar posts públicos de ${roleTitle} disponíveis no LinkedIn e Threads — já com senioridade, stack (${skillsList}) e modelo desejado.`;
  const signals=mode==='jobs'
   ?[
     `Post escrito por gestor, tech lead ou recrutador interno citando ${skillsList}.`,
     `Regime claro (100% remoto Brasil, LATAM em dólar ou híbrido) e formato CLT/PJ.`,
     `Escopo concreto (${delivList}) em vez de anúncio genérico sem detalhes.`,
    ]
   :mode==='freelance'
    ?[
      `Cliente descreve prazo, demanda ou escopo claro para ${delivList}.`,
      `Expressões de demanda real: “busco freelancer”, “freela”, “indicação”, “projeto pontual”, “PJ”.`,
      `Empresa ou agência verificável com perfil real e contexto do projeto.`,
     ]
    :[
      `O próprio autor anuncia disponibilidade (“aberto a oportunidades”, “disponível para projetos”).`,
      `Detalhes objetivos sobre experiência (${skillsList}) e formato desejado (CLT, PJ ou freela).`,
      `Post recente (idealmente até 14–30 dias), com alta chance de resposta rápida.`,
     ];
  const redFlags=mode==='jobs'
   ?[
     `Artigos, certificados ou posts de opinião que apenas citam o nome do cargo.`,
     `Promessas vagas de “renda extra em casa” sem empresa identificável ou levando direto ao Telegram.`,
     `Vagas estrangeiras restritas a residentes nos EUA/UE sem contratação LATAM.`,
    ]
   :mode==='freelance'
    ?[
      `Posts de outros profissionais de ${roleTitle} divulgando o próprio serviço.`,
      `Pedidos de “teste grátis” extenso ou pagamento apenas por promessa futura.`,
      `Vagas fixas remotas que não aceitam contrato freelancer.`,
     ]
    :[
      `Anúncios de vagas publicados por empresas ou consultorias citando o mesmo cargo.`,
      `Posts antigos (mais de 1–2 meses) em que o profissional já se recolocou.`,
      `Presumir cidade ou regime de trabalho sem confirmar diretamente com o candidato.`,
     ];
  const checklist=mode==='jobs'
   ?[
     `Cite o post específico logo na primeira frase para mostrar atenção real.`,
     `Destaque 1 ou 2 resultados práticos com ${role.skills.slice(0,3).join(', ')}.`,
     `Confirme disponibilidade, fuso/localização e envie portfólio, GitHub ou LinkedIn.`,
    ]
   :mode==='freelance'
    ?[
      `Confirme de cara que você tem agenda disponível no prazo citado.`,
      `Envie 2 amostras bem alinhadas a ${role.deliverables[0]} ou ${role.deliverables[1]}.`,
      `Faça uma pergunta objetiva de escopo e sugira uma call rápida de 15 minutos.`,
     ]
    :[
      `Informe empresa (ou segmento e porte), escopo da vaga e política de home office.`,
      `Compartilhe faixa salarial ou orçamento logo na primeira mensagem.`,
      `Explique em uma frase por que a experiência em ${role.skills.slice(0,2).join(', ')} chamou atenção.`,
     ];
  const faq=[
   {
    question:`Quais sinônimos de cargo buscar para ${roleTitle}?`,
    answer:`Além de “${roleTitle}”, muitos posts usam ${aliases.slice(0,5).join(', ')||'variações em português e inglês'}. Buscar essas variações juntas evita perder boas oportunidades.`,
   },
   {
    question:`Qual período de publicação funciona melhor para ${roleTitle}?`,
    answer:mode==='hr'?`Posts dos últimos 7 a 30 dias trazem o melhor equilíbrio entre volume e profissionais ainda disponíveis.`:`Posts das últimas 24 horas a 7 dias têm a maior taxa de resposta porque o autor está filtrando mensagens agora.`,
   },
   {
    question:`Posso buscar posts de ${roleTitle} direto no Offlist?`,
    answer:`Sim. O botão abaixo abre o Offlist já preenchido com “${roleTitle}”. Os primeiros 20 posts compatíveis são grátis após o login.`,
   },
  ];
  return {role,mode,locale,slug,roleTitle,title,h1,description,intro,aliases,sampleQueries,signals,redFlags,checklist,playbook,faq,ctaHref,ctaLabel:`Buscar “${roleTitle}” no Offlist`,updatedAt:UPDATED_AT,relatedBlogTopics:relatedTopicsFor(role.category,mode)};
 }

 // en-ca (default)
 const title=mode==='jobs'
  ?`Remote ${roleTitle} Jobs in Canada | Offlist`
  :mode==='freelance'
   ?`Freelance ${roleTitle} Projects | Offlist`
   :`Hire ${roleTitle} Candidates (HR) | Offlist`;
 const h1=mode==='jobs'
  ?`How to Find Remote ${roleTitle} Jobs in LinkedIn & Reddit Posts`
  :mode==='freelance'
   ?`How to Find Freelance ${roleTitle} Projects Without Bidding Platforms`
   :`How to Source Available ${roleTitle} Candidates on LinkedIn & Threads`;
 const description=mode==='jobs'
  ?`Actionable playbook for remote ${roleTitle} roles in Canada: equivalent job titles, ready-to-use LinkedIn & Reddit search queries, and direct hiring signals.`
  :mode==='freelance'
   ?`Find direct freelance ${roleTitle} briefs on LinkedIn and Reddit: buyer intent signals, core skills (${skillsList}), ready search queries, and outreach tips.`
   :`Recruiter playbook for finding ${roleTitle} candidates publicly announcing availability on LinkedIn and Threads, with ready search queries and outreach tips.`;
 const intro=mode==='jobs'
  ?`Many Canadian and North American teams look for a ${roleTitle} informally in LinkedIn or Reddit posts days before a formal listing hits job boards. Searching equivalent titles alongside core signals like ${skillsList} lets you reach hiring managers while competition is still low.`
  :mode==='freelance'
   ?`Instead of competing in crowded bidding marketplaces, independent ${roleTitle} specialists win higher-margin work by spotting direct client briefs on LinkedIn and Reddit — typically for ${delivList}.`
   :`Rather than relying solely on cold passive InMails, recruiters and hiring managers can discover ${roleTitle} professionals who publicly share availability on LinkedIn and Threads, complete with their focus (${skillsList}) and start window.`;
 const signals=mode==='jobs'
  ?[
    `Written directly by a hiring manager, founder, or internal recruiter referencing ${skillsList}.`,
    `Explicit remote eligibility (“remote in Canada”, “North America remote”, EST/PST overlap).`,
    `Concrete team scope (${delivList}) rather than a recycled staffing template.`,
   ]
  :mode==='freelance'
   ?[
     `Client specifies a concrete timeline, retainer, or deliverable such as ${delivList}.`,
     `Clear buyer phrasing: “looking for a freelance…”, “need a contractor”, “anyone recommend…”, or stated budget.`,
     `Verifiable company, agency, or founder profile with real project context.`,
    ]
   :[
     `Author is personally announcing availability (“open to new roles”, “wrapping up a contract”).`,
     `Specific domain cues (${skillsList}) and engagement preference (full-time, contract, or fractional).`,
     `Fresh publication date (ideally within 14–30 days) so the candidate is still actively interviewing.`,
    ];
 const redFlags=mode==='jobs'
  ?[
    `Industry articles, course promotions, or career advice posts that mention ${roleTitle} without hiring.`,
    `Vague “work from home” pitches with no company domain or requests to move straight to Telegram.`,
    `US-only remote posts that do not support Canadian payroll, EOR, or contractor billing.`,
   ]
  :mode==='freelance'
   ?[
     `Self-promotion posts from other ${roleTitle} freelancers advertising their own services.`,
     `Requests for unpaid custom spec work or vague “equity / exposure only” offers.`,
     `Full-time remote job ads where “remote” is mistaken for a freelance engagement.`,
    ]
   :[
     `Company job ads or agency posts mentioning ${roleTitle} rather than an individual seeking work.`,
     `Older posts (more than 1–2 months old) where the candidate has likely already accepted an offer.`,
     `Assuming work authorization or location solely from the language of the post — confirm politely.`,
    ];
 const checklist=mode==='jobs'
  ?[
    `Reference the exact post in your first sentence so the author knows it is not an automated blast.`,
    `Highlight 1–2 concrete outcomes using ${role.skills.slice(0,3).join(', ')}.`,
    `Confirm you are based in Canada (or match their time-zone overlap) and include a clean portfolio/LinkedIn link.`,
   ]
  :mode==='freelance'
   ?[
     `Confirm upfront that you have availability for their timeline.`,
     `Share 2 curated samples directly relevant to ${role.deliverables[0]} or ${role.deliverables[1]}.`,
     `Ask one sharp scoping question and suggest a quick 15-minute intro call.`,
    ]
   :[
     `Share the company (or industry + stage), role scope, and remote/hybrid setup clearly.`,
     `Include a realistic compensation or contract rate range in the first message.`,
     `Explain in one sentence why their background in ${role.skills.slice(0,2).join(', ')} stands out.`,
    ];
 const faq=[
  {
   question:`What equivalent job titles should I search alongside ${roleTitle}?`,
   answer:`Hiring posts frequently use variants such as ${aliases.slice(0,5).join(', ')||'related specialty titles'}. Searching multiple equivalent titles captures openings that rigid keyword alerts miss.`,
  },
  {
   question:`How recent should ${roleTitle} posts be when I reach out?`,
   answer:mode==='hr'?`Posts from the past 7 to 30 days work best — strong candidates often enter final rounds within two weeks.`:`Posts from the last 24 hours to 7 days consistently generate the highest reply rates.`,
  },
  {
   question:`Can I search live ${roleTitle} posts directly in Offlist?`,
   answer:`Yes. Click the button below to launch Offlist pre-filled with “${roleTitle}”. Your first 20 matching posts are free after sign-in.`,
  },
 ];
 return {role,mode,locale,slug,roleTitle,title,h1,description,intro,aliases,sampleQueries,signals,redFlags,checklist,playbook,faq,ctaHref,ctaLabel:`Search “${roleTitle}” in Offlist`,updatedAt:UPDATED_AT,relatedBlogTopics:relatedTopicsFor(role.category,mode)};
}

function buildCityEntry(base:GuideEntry,city:GuideCitySpec):GuideEntry{
 const {locale,mode,roleTitle,role}=base;
 const slug=guideSlug(role.id,mode,locale,city.id);
 const basePath=mode==='hr'?`/${locale}/for-hr`:mode==='freelance'?`/${locale}/freelance`:`/${locale}`;
 const ctaHref=`${basePath}?role=${encodeURIComponent(roleTitle)}&location=${encodeURIComponent(city.name)}`;
 const primarySector=city.industries[0]||city.region;
 const cityQueries=[`"${roleTitle}" "${city.name}"`,`"${city.name}" ${role.skills[0]}`,`"${roleTitle}" "${primarySector}" "${city.name}"`,...base.sampleQueries.slice(0,5)].slice(0,8);
 const cityLoc=city.region&&city.region!==city.name?`${city.name} (${city.region})`:city.name;
 const sectorsText=city.industries.join(', ');
 const communitiesText=city.communities.join(', ');

 if(locale==='de'){
  const title=mode==='jobs'
   ?`${roleTitle} Jobs in ${city.name} | Offlist`
   :mode==='freelance'
    ?`${roleTitle} Freelance in ${city.name} | Offlist`
    :`${roleTitle} in ${city.name} finden | Offlist`;
  const h1=mode==='jobs'
   ?`${roleTitle} Jobs in ${city.name} (Hybrid & Remote): Direkte Beiträge finden`
   :mode==='freelance'
    ?`${roleTitle} Freelance-Projekte in ${city.name}: Direkte Kundenanfragen`
    :`${roleTitle} in ${city.name} sourcen: Verfügbare Kandidaten auf LinkedIn & Threads`;
  const description=mode==='jobs'
   ?`${roleTitle} Stellen in ${cityLoc} direkt über LinkedIn- und Reddit-Beiträge entdecken — inklusive Suchanfragen, Synonymen und Markt-Hinweisen.`
   :mode==='freelance'
    ?`Direkte Freelance-Aufträge für ${roleTitle} in ${cityLoc}: Kundenanfragen auf LinkedIn und Reddit ohne Plattformgebühren.`
    :`Verfügbare ${roleTitle} in ${cityLoc} über öffentliche „Open to Work“-Beiträge auf LinkedIn und Threads finden.`;
  const intro=`${city.marketNote} ${city.workStyle} ${base.intro}`;
  const citySignals=[
   `Lokaler Fokus auf ${city.name} (${sectorsText}) sowie relevante Kanäle wie ${communitiesText}.`,
   ...base.signals.slice(0,2),
  ];
  const cityPlaybook:CategoryPlaybook={
   ...base.playbook,
   exampleAuthor:`${base.playbook.exampleAuthor} · ${city.name}`,
   outreachTemplate:`${base.playbook.outreachTemplate} (Verfügbar für ${city.name} / ${city.timezone}.)`,
   domainTip:`${city.payNote} ${base.playbook.domainTip}`,
  };
  const cityFaqs=[
   {
    question:`Welche Branchen suchen ${roleTitle} in ${city.name} besonders häufig?`,
    answer:`In ${cityLoc} kommen direkte Beiträge vor allem aus den Bereichen ${sectorsText}. ${city.workStyle} ${city.payNote}`,
   },
   {
    question:`Lohnt sich der Ortsfilter „${city.name}“ bei der Beitragssuche?`,
    answer:`Ja — Offlist prüft „${city.name}“ direkt im Beitragstext und ergänzt lokale Communities (${communitiesText}). Für deutschlandweite Remote-Beiträge können Sie das Ortsfeld jederzeit leeren.`,
   },
  ];
  return {...base,city,slug,title,h1,description,intro,signals:citySignals,playbook:cityPlaybook,sampleQueries:cityQueries,ctaHref,ctaLabel:`„${roleTitle}“ in ${city.name} suchen`,faq:[...cityFaqs,base.faq[0]]};
 }

 if(locale==='fr'){
  const title=mode==='jobs'
   ?`Emploi ${roleTitle} à ${city.name} | Offlist`
   :mode==='freelance'
    ?`Freelance ${roleTitle} à ${city.name} | Offlist`
    :`Recruter ${roleTitle} à ${city.name} | Offlist`;
  const h1=mode==='jobs'
   ?`${roleTitle} à ${city.name} (Hybride & Télétravail) : repérer les posts directs`
   :mode==='freelance'
    ?`Missions freelance ${roleTitle} à ${city.name} : demandes clients directes`
    :`Sourcer un ${roleTitle} à ${city.name} : candidats sur LinkedIn & Threads`;
  const description=mode==='jobs'
   ?`Repérez les recrutements ${roleTitle} à ${cityLoc} directement dans les posts LinkedIn et Reddit avec requêtes prêtes à l’emploi.`
   :mode==='freelance'
    ?`Trouvez des missions freelance ${roleTitle} à ${cityLoc} sans commission de plateforme grâce aux posts clients sur LinkedIn et Reddit.`
    :`Découvrez des ${roleTitle} disponibles à ${cityLoc} via leurs posts publics sur LinkedIn et Threads.`;
  const intro=`${city.marketNote} ${city.workStyle} ${base.intro}`;
  const citySignals=[
   `Ancrage local à ${city.name} (${sectorsText}) et relais actifs dans ${communitiesText}.`,
   ...base.signals.slice(0,2),
  ];
  const cityPlaybook:CategoryPlaybook={
   ...base.playbook,
   exampleAuthor:`${base.playbook.exampleAuthor} · ${city.name}`,
   outreachTemplate:`${base.playbook.outreachTemplate} (Disponible sur ${city.name} / ${city.timezone}.)`,
   domainTip:`${city.payNote} ${base.playbook.domainTip}`,
  };
  const cityFaqs=[
   {
    question:`Quels secteurs recrutent des ${roleTitle} à ${city.name} ?`,
    answer:`À ${cityLoc}, les posts directs proviennent surtout des secteurs : ${sectorsText}. ${city.workStyle} ${city.payNote}`,
   },
   {
    question:`Comment fonctionne le filtre « ${city.name} » dans Offlist ?`,
    answer:`Offlist recherche « ${city.name} » directement dans le texte des posts en complément des communautés locales (${communitiesText}). Videz le champ lieu pour élargir à toute la France en télétravail.`,
   },
  ];
  return {...base,city,slug,title,h1,description,intro,signals:citySignals,playbook:cityPlaybook,sampleQueries:cityQueries,ctaHref,ctaLabel:`Rechercher « ${roleTitle} » à ${city.name}`,faq:[...cityFaqs,base.faq[0]]};
 }

 if(locale==='pt-br'){
  const title=mode==='jobs'
   ?`Vagas ${roleTitle} em ${city.name} | Offlist`
   :mode==='freelance'
    ?`Freelancer ${roleTitle} em ${city.name} | Offlist`
    :`Contratar ${roleTitle} em ${city.name} | Offlist`;
  const h1=mode==='jobs'
   ?`Vagas de ${roleTitle} em ${city.name} (Híbrido e Remoto): posts no LinkedIn e Reddit`
   :mode==='freelance'
    ?`Projetos freelancer de ${roleTitle} em ${city.name}: demandas diretas de clientes`
    :`Encontrar ${roleTitle} em ${city.name}: busca ativa no LinkedIn e Threads`;
  const description=mode==='jobs'
   ?`Encontre vagas de ${roleTitle} em ${cityLoc} em posts diretos do LinkedIn e Reddit, com consultas prontas e sinônimos de cargo.`
   :mode==='freelance'
    ?`Projetos freelancer de ${roleTitle} em ${cityLoc} direto com clientes e agências no LinkedIn e Reddit.`
    :`Localize ${roleTitle} disponíveis em ${cityLoc} em posts públicos do LinkedIn e Threads.`;
  const intro=`${city.marketNote} ${city.workStyle} ${base.intro}`;
  const citySignals=[
   `Demanda local em ${city.name} (${sectorsText}) e movimentação frequente em ${communitiesText}.`,
   ...base.signals.slice(0,2),
  ];
  const cityPlaybook:CategoryPlaybook={
   ...base.playbook,
   exampleAuthor:`${base.playbook.exampleAuthor} · ${city.name}`,
   outreachTemplate:`${base.playbook.outreachTemplate} (Disponível em ${city.name} / ${city.timezone}.)`,
   domainTip:`${city.payNote} ${base.playbook.domainTip}`,
  };
  const cityFaqs=[
   {
    question:`Quais setores mais contratam ${roleTitle} em ${city.name}?`,
    answer:`Em ${cityLoc}, os posts diretos se concentram em ${sectorsText}. ${city.workStyle} ${city.payNote}`,
   },
   {
    question:`Como usar o filtro de local “${city.name}” no Offlist?`,
    answer:`O Offlist verifica “${city.name}” diretamente no texto do post, além dos canais locais (${communitiesText}). Para ver também vagas 100% remotas no Brasil ou exterior, limpe o campo de local.`,
   },
  ];
  return {...base,city,slug,title,h1,description,intro,signals:citySignals,playbook:cityPlaybook,sampleQueries:cityQueries,ctaHref,ctaLabel:`Buscar “${roleTitle}” em ${city.name}`,faq:[...cityFaqs,base.faq[0]]};
 }

 // en-ca
 const title=mode==='jobs'
  ?`${roleTitle} Jobs in ${city.name} | Offlist`
  :mode==='freelance'
   ?`Freelance ${roleTitle} in ${city.name} | Offlist`
   :`Hire ${roleTitle} in ${city.name} | Offlist`;
 const h1=mode==='jobs'
  ?`${roleTitle} Jobs in ${city.name} (Hybrid & Remote): Direct Social Posts`
  :mode==='freelance'
   ?`Freelance ${roleTitle} Projects in ${city.name}: Spotting Local & Remote Briefs`
   :`Source Available ${roleTitle} Candidates in ${city.name} on LinkedIn & Threads`;
 const description=mode==='jobs'
  ?`Find ${roleTitle} openings in ${city.name}, ${city.region} (${city.timezone}) directly in LinkedIn and Reddit posts with ready search queries and title synonyms.`
  :mode==='freelance'
   ?`Discover direct freelance ${roleTitle} briefs from teams and agencies in ${city.name}, ${city.region} without crowded bidding marketplaces.`
   :`Find ${roleTitle} candidates in ${city.name}, ${city.region} publicly sharing availability on LinkedIn and Threads.`;
 const intro=`${city.marketNote} ${city.workStyle} ${base.intro}`;
 const citySignals=[
  `Local ${city.name} hiring momentum across ${sectorsText}, plus active threads in ${communitiesText}.`,
  ...base.signals.slice(0,2),
 ];
 const cityPlaybook:CategoryPlaybook={
  ...base.playbook,
  exampleAuthor:`${base.playbook.exampleAuthor} · ${city.name}`,
  outreachTemplate:`${base.playbook.outreachTemplate} (Aligned with ${city.name} / ${city.timezone}.)`,
  domainTip:`${city.payNote} ${base.playbook.domainTip}`,
 };
 const cityFaqs=[
  {
   question:`Which sectors actively hire ${roleTitle} talent in ${city.name}?`,
   answer:`In ${city.name}, ${city.region}, direct social hiring posts frequently come from ${sectorsText}. ${city.workStyle} ${city.payNote}`,
  },
  {
   question:`How does the “${city.name}” location filter work in Offlist?`,
   answer:`Offlist matches “${city.name}” directly inside the post text alongside local communities (${communitiesText}). Clear the location field anytime to widen to all of Canada.`,
  },
 ];
 return {...base,city,slug,title,h1,description,intro,signals:citySignals,playbook:cityPlaybook,sampleQueries:cityQueries,ctaHref,ctaLabel:`Search “${roleTitle}” in ${city.name}`,faq:[...cityFaqs,base.faq[0]]};
}

const featuredCityRoleSet=new Set(cityFeaturedRoleIds);
const baseCache=new Map<SiteLocale,GuideEntry[]>();
const allCache=new Map<SiteLocale,GuideEntry[]>();
const slugIndex=new Map<string,GuideEntry>();

function ensureLocale(locale:SiteLocale):{base:GuideEntry[];all:GuideEntry[]}{
 const existingBase=baseCache.get(locale),existingAll=allCache.get(locale);
 if(existingBase&&existingAll)return {base:existingBase,all:existingAll};
 const baseList:GuideEntry[]=[];
 const allList:GuideEntry[]=[];
 const cities=guideCitiesByLocale[locale];
 for(const role of guideRoles){
  for(const mode of guideModes){
   const entry=buildEntry(role,mode,locale);
   baseList.push(entry);
   allList.push(entry);
   slugIndex.set(`${locale}:${entry.slug}`,entry);
   if(featuredCityRoleSet.has(role.id)){
    for(const city of cities){
     const cityEntry=buildCityEntry(entry,city);
     allList.push(cityEntry);
     slugIndex.set(`${locale}:${cityEntry.slug}`,cityEntry);
    }
   }
  }
 }
 baseCache.set(locale,baseList);
 allCache.set(locale,allList);
 return {base:baseList,all:allList};
}

export function guidesForLocale(locale:SiteLocale):GuideEntry[]{
 return ensureLocale(locale).base;
}

export function guideAllForLocale(locale:SiteLocale):GuideEntry[]{
 return ensureLocale(locale).all;
}

export function guideBySlug(locale:SiteLocale,slug:string):GuideEntry|undefined{
 ensureLocale(locale);
 return slugIndex.get(`${locale}:${slug}`);
}

export function guideAllEntries():GuideEntry[]{
 return publicLocales.flatMap(locale=>ensureLocale(locale).all);
}

export function guidePath(locale:SiteLocale,slug:string):string{
 return `/${locale}/guides/${slug}`;
}

export function guideAlternates(roleId:string,mode:SearchMode):Record<string,string>{
 const entries:[string,string][]=[];
 for(const locale of publicLocales){
  entries.push([localeInfo[locale].lang,siteOrigin+guidePath(locale,guideSlug(roleId,mode,locale))]);
 }
 entries.push(['x-default',siteOrigin+guidePath('en-ca',guideSlug(roleId,mode,'en-ca'))]);
 return Object.fromEntries(entries);
}

export function guideAlternatesForEntry(entry:GuideEntry):Record<string,string>{
 if(entry.city){
  return {[localeInfo[entry.locale].lang]:siteOrigin+guidePath(entry.locale,entry.slug)};
 }
 return guideAlternates(entry.role.id,entry.mode);
}

export function guideLocalePaths(roleId:string,mode:SearchMode):Partial<Record<SiteLocale,string>>{
 const out:Partial<Record<SiteLocale,string>>={};
 for(const locale of publicLocales){
  out[locale]=guidePath(locale,guideSlug(roleId,mode,locale));
 }
 return out;
}

export function cityGuidesForRole(locale:SiteLocale,roleId:string,mode:SearchMode):GuideEntry[]{
 if(!featuredCityRoleSet.has(roleId))return [];
 ensureLocale(locale);
 return guideCitiesByLocale[locale]
  .map(city=>slugIndex.get(`${locale}:${guideSlug(roleId,mode,locale,city.id)}`))
  .filter((x):x is GuideEntry=>Boolean(x));
}

export function relatedGuidesFor(entry:GuideEntry,limit=6):GuideEntry[]{
 const all=ensureLocale(entry.locale).base;
 const sameCategory=all.filter(g=>g.mode===entry.mode&&g.role.category===entry.role.category&&g.role.id!==entry.role.id);
 if(sameCategory.length>=limit)return sameCategory.slice(0,limit);
 const fallback=all.filter(g=>g.mode===entry.mode&&g.role.id!==entry.role.id&&!sameCategory.includes(g));
 return [...sameCategory,...fallback].slice(0,limit);
}

export function otherModeGuidesFor(entry:GuideEntry):GuideEntry[]{
 return guideModes
  .filter(m=>m!==entry.mode)
  .map(m=>guideBySlug(entry.locale,guideSlug(entry.role.id,m,entry.locale,entry.city?.id)))
  .filter((x):x is GuideEntry=>Boolean(x));
}

export function relatedBlogArticlesFor(entry:GuideEntry){
 return entry.relatedBlogTopics
  .map(topic=>blogArticleByTopic(entry.locale,topic))
  .filter((a):a is NonNullable<typeof a>=>Boolean(a));
}

const topicRoleIds:Record<BlogTopicKey,readonly string[]>={
 'remote-social-jobs':['software-developer','product-manager','customer-success-manager','digital-marketer','project-manager','executive-assistant'],
 'remote-tech-data-jobs':['software-developer','data-analyst','qa-engineer','python-developer','frontend-developer','devops-engineer'],
 'find-freelance-projects':['fullstack-developer','webflow-developer','shopify-developer','product-designer','performance-marketer','automation-engineer'],
 'freelance-contracts-rates':['software-developer','data-engineer','product-manager','fractional-cfo','devops-engineer','ux-designer'],
 'creative-digital-freelance':['graphic-designer','copywriter','seo-specialist','social-media-manager','video-editor','brand-designer'],
 'open-to-work-sourcing':['product-designer','software-developer','data-analyst','product-manager','performance-marketer','recruiter'],
 'offlist-vs-job-boards':['software-developer','data-analyst','product-designer','product-manager','qa-engineer','digital-marketer'],
 'offlist-vs-freelance-marketplaces':['fullstack-developer','webflow-developer','graphic-designer','copywriter','seo-specialist','video-editor'],
 'offlist-hr-vs-linkedin-recruiter':['software-developer','product-designer','data-analyst','devops-engineer','product-manager','recruiter'],
};

export function guidesForBlogTopic(locale:SiteLocale,topicKey:BlogTopicKey,mode:SearchMode):GuideEntry[]{
 const ids=topicRoleIds[topicKey]??[];
 return ids
  .map(roleId=>guideBySlug(locale,guideSlug(roleId,mode,locale)))
  .filter((x):x is GuideEntry=>Boolean(x));
}
