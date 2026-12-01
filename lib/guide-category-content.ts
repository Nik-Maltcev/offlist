import type {SiteLocale} from './locales.ts';
import type {SearchMode} from './freelance.ts';
import type {GuideCategory} from './guide-roles.ts';

export type CategoryPlaybook = {
 exampleSource: 'linkedin' | 'reddit' | 'threads';
 exampleAuthor: string;
 exampleSnippet: string;
 outreachTemplate: string;
 domainTip: string;
};

type Vars = {
 role: string;
 skill1: string;
 skill2: string;
 deliverable: string;
 city?: string;
};

function fill(tpl: string, v: Vars): string {
 return tpl
  .replace(/\{role\}/g, v.role)
  .replace(/\{skill1\}/g, v.skill1)
  .replace(/\{skill2\}/g, v.skill2)
  .replace(/\{deliverable\}/g, v.deliverable)
  .replace(/\{city\}/g, v.city || '');
}

const byCategory: Record<GuideCategory, Record<SiteLocale, Record<SearchMode, CategoryPlaybook>>> = {
 engineering: {
  'en-ca': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP of Engineering · B2B SaaS',
    exampleSnippet: 'Hiring a {role} comfortable with {skill1} and {skill2} to own {deliverable}. Remote-friendly across Canada — skip the portal and DM me a link to something you shipped.',
    outreachTemplate: 'Hi [Name] — saw your post about hiring a {role}. I have hands-on production experience with {skill1} and {skill2}, including leading {deliverable}. Based in Canada (aligned with your time zone) — happy to share my GitHub/architecture notes if you are still interviewing.',
    domainTip: 'Engineering leads respond fastest to concrete production proof (GitHub repo, latency/scale metric, or shipped system) rather than a generic skills list.',
   },
   freelance: {
    exampleSource: 'reddit',
    exampleAuthor: 'CTO · Startup (r/forhire)',
    exampleSnippet: '[Hiring] Need a freelance {role} for a 4–6 week sprint focused on {deliverable} ({skill1} / {skill2}). Direct contract, weekly milestones. Share 2 shipped links + rate.',
    outreachTemplate: 'Hi [Name] — I saw your brief for a freelance {role} to help with {deliverable}. I specialize in {skill1} and {skill2} and have availability starting this week. Here are 2 similar builds: [Link 1], [Link 2]. Open to a quick 15-min scoping call?',
    domainTip: 'Clarify repository access, staging environment, and milestone acceptance criteria in writing before quoting a fixed sprint price.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Senior {role} · Open to new roles',
    exampleSnippet: 'Wrapping up my current engagement focused on {deliverable} ({skill1}, {skill2}). Open to full-time or contract {role} roles — DMs open for direct team leads and recruiters.',
    outreachTemplate: 'Hi [Name] — saw your update about wrapping up your {skill1}/{skill2} work. We are hiring a {role} to own {deliverable} (remote/hybrid, transparent comp band [Range]). Would you be open to a 15-min chat this week?',
    domainTip: 'Engineers ignore vague InMails — include tech stack, team size, remote policy, and salary/rate band in the first 3 lines.',
   },
  },
  de: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP Engineering · B2B-SaaS',
    exampleSnippet: 'Wir suchen eine/n {role} mit Fokus auf {skill1} & {skill2} für {deliverable}. 100 % Remote in DACH möglich — schreibt mir gern direkt mit GitHub oder kurzem Profil.',
    outreachTemplate: 'Hallo [Name], ich habe Ihren Beitrag zur Suche nach einem {role} gesehen. Ich arbeite produktiv mit {skill1} und {skill2} und habe zuletzt {deliverable} umgesetzt. Standort Deutschland (CET) — gern sende ich GitHub oder einen kurzen Überblick.',
    domainTip: 'Tech-Leads reagieren am schnellsten auf konkrete Produktionsbeispiele (GitHub, Architektur-Entscheidung, Performance-Gewinn) statt Standard-Anschreiben.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CTO · Digitalagentur / Scale-up',
    exampleSnippet: 'Für einen 6-Wochen-Sprint rund um {deliverable} ({skill1}, {skill2}) suchen wir kurzfristig einen Freelance {role} (Remote, Abrechnung auf Rechnung). Gern mit Stundensatz melden.',
    outreachTemplate: 'Hallo [Name], zu Ihrer Anfrage für einen Freelance {role} ({deliverable}): Ich habe ab sofort Kapazität und viel Praxis in {skill1} und {skill2}. Zwei relevante Referenzen: [Link 1], [Link 2]. Passt ein kurzes 15-Min.-Gespräch zum Scope?',
    domainTip: 'Klären Sie vor Projektstart Repo-Zugänge, Abnahmekriterien und Zahlungsziel (z. B. 14 Tage netto) schriftlich.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Senior {role} · Verfügbar ab sofort',
    exampleSnippet: 'Nach einem großen Projekt rund um {deliverable} ({skill1}, {skill2}) suche ich eine neue Rolle als {role} (Festanstellung oder langfristig Freelance, Remote DACH). Freue mich über direkte Nachrichten.',
    outreachTemplate: 'Hallo [Name], ich habe Ihren Verfügbarkeits-Post ({skill1}/{skill2}) gesehen. Wir suchen eine/n {role} für {deliverable} (Remote-Regelung + Gehaltsspanne [Spanne]). Hätten Sie diese Woche 15 Minuten für einen kurzen Austausch?',
    domainTip: 'Nennen Sie bei Tech-Kandidaten direkt Tech-Stack, Produktkontext, Remote-Regelung und Gehaltsband — das verdoppelt die Antwortquote.',
   },
  },
  fr: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CTO · Scale-up SaaS',
    exampleSnippet: 'On recrute un(e) {role} à l’aise sur {skill1} et {skill2} pour prendre en main {deliverable}. Full remote France possible — écrivez-moi directement en MP.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post pour le poste de {role}. J’ai une expérience concrète en production sur {skill1} et {skill2}, notamment sur {deliverable}. Basé en France — ravi de partager mon GitHub ou d’échanger 15 min.',
    domainTip: 'Les CTO privilégient une preuve technique concrète (dépôt GitHub, migration ou mise en prod) plutôt qu’un long message générique.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Lead Tech · Studio Produit',
    exampleSnippet: 'Recherche renfort freelance {role} pendant 6 semaines sur {deliverable} ({skill1} / {skill2}), 100 % remote. Merci d’envoyer TJM et 2 réalisations.',
    outreachTemplate: 'Bonjour [Prénom], je suis disponible pour votre besoin freelance {role} sur {deliverable}. Je maîtrise {skill1} et {skill2} — voici 2 projets proches : [Lien 1], [Lien 2]. Disponible pour un rapide point de cadrage de 15 min ?',
    domainTip: 'Validez par écrit le périmètre technique, les accès environnement et les conditions de facturation (TJM ou forfait) avant de démarrer.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Senior · Disponible',
    exampleSnippet: 'Fin de mission sur {deliverable} ({skill1}, {skill2}). Disponible dès maintenant pour un CDI ou une mission longue comme {role} en télétravail France.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post de disponibilité ({skill1}/{skill2}). Nous recrutons un(e) {role} pour {deliverable} (télétravail, fourchette [Fourchette]). Seriez-vous ouvert(e) à un appel de 15 min cette semaine ?',
    domainTip: 'Indiquez stack, client final vs ESN, télétravail et fourchette salariale/TJM dès le premier message.',
   },
  },
  'pt-br': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Tech Lead · SaaS / Fintech',
    exampleSnippet: 'Abrimos vaga para {role} com domínio em {skill1} e {skill2} para atuar em {deliverable}. 100% remoto — pode mandar DM direto com GitHub ou resumo.',
    outreachTemplate: 'Oi [Nome], vi seu post sobre a vaga de {role}. Tenho experiência prática em produção com {skill1} e {skill2}, incluindo entregas de {deliverable}. Segue meu GitHub/LinkedIn — fico à disposição para uma conversa rápida.',
    domainTip: 'Líderes técnicos valorizam provas reais (repositório, arquitetura, melhoria de performance) muito mais do que listas genéricas de ferramentas.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CTO · Agência / Startup',
    exampleSnippet: 'Buscamos {role} freelancer PJ para sprint de 4–6 semanas focado em {deliverable} ({skill1} / {skill2}). Remoto, pagamento por marco. Mande portfólio e valor.',
    outreachTemplate: 'Oi [Nome], vi sua demanda de {role} freelancer para {deliverable}. Trabalho com {skill1} e {skill2} e tenho agenda aberta esta semana. Dois projetos parecidos: [Link 1], [Link 2]. Podemos alinhar o escopo em 15 min?',
    domainTip: 'Alinhe por escrito acessos ao repositório, entregas por etapa e sinal inicial antes de começar o sprint.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Sênior · Disponível',
    exampleSnippet: 'Encerrando projeto focado em {deliverable} ({skill1}, {skill2}). Disponível para novas vagas CLT/PJ ou contratos remotos como {role}.',
    outreachTemplate: 'Oi [Nome], vi seu post de disponibilidade em {skill1}/{skill2}. Estamos contratando {role} para atuar em {deliverable} (100% remoto, faixa [Faixa]). Topa um papo rápido de 15 min?',
    domainTip: 'Informe stack real, modelo (CLT/PJ/USD), regime remoto e faixa salarial já na primeira abordagem.',
   },
  },
 },

 data: {
  'en-ca': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Data · E-commerce / Fintech',
    exampleSnippet: 'Looking for a {role} strong in {skill1} and {skill2} to own {deliverable} alongside product and finance. Remote across Canada — DM me directly.',
    outreachTemplate: 'Hi [Name] — saw your post for a {role}. I have built {deliverable} using {skill1} and {skill2} for growth and finance teams. Based in Canada — happy to share a concise case study or jump on a quick call.',
    domainTip: 'Data leaders hire for business impact, not just queries: mention a decision or revenue/cost metric your analysis directly influenced.',
   },
   freelance: {
    exampleSource: 'reddit',
    exampleAuthor: 'Founder · SaaS (r/forhire)',
    exampleSnippet: '[Hiring] Need a freelance {role} to set up {deliverable} using {skill1} and {skill2}. 20–40 hour scoped project. Share 1–2 anonymized dashboard/model examples.',
    outreachTemplate: 'Hi [Name] — saw your post needing a freelance {role} for {deliverable}. I work daily in {skill1} and {skill2} and can start this week. Happy to walk through a similar anonymized setup on a 15-min call.',
    domainTip: 'Ask early about their current data warehouse, data cleanliness, and stakeholder owners — messy source tables double project hours.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Senior {role} · Open to Work',
    exampleSnippet: 'After 3+ years owning {deliverable} ({skill1}, {skill2}), I am exploring my next {role} opportunity (remote Canada/NA, full-time or contract).',
    outreachTemplate: 'Hi [Name] — saw your post about your {skill1}/{skill2} background. We are hiring a {role} to lead {deliverable} (remote, comp [Range]). Open to a brief intro call this week?',
    domainTip: 'Specify whether the role is BI/stakeholder-facing, analytics engineering, or ML-heavy — data specialists filter fast on actual day-to-day scope.',
   },
  },
  de: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Data · E-Commerce / SaaS',
    exampleSnippet: 'Wir suchen eine/n {role} mit starkem Fokus auf {skill1} und {skill2} für {deliverable}. Remote in Deutschland, enge Arbeit mit Produkt & Finance. Gern per DM melden.',
    outreachTemplate: 'Hallo [Name], zu Ihrem Beitrag für eine/n {role}: Ich habe zuletzt {deliverable} mit {skill1} und {skill2} aufgebaut und direkt mit Fachbereichen gearbeitet. Gern schicke ich ein kurzes Praxisbeispiel.',
    domainTip: 'Zeigen Sie bei Data-Rollen immer den geschäftlichen Nutzen Ihrer Analysen (z. B. Umsatz-, Churn- oder Effizienzeffekt) statt nur Tool-Namen.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CFO / Head of BI · Mittelstand / Startup',
    exampleSnippet: 'Suchen kurzfristig Freelance {role} ({skill1}, {skill2}) für {deliverable}. Ca. 2–4 Wochen, 100 % remote auf Rechnung.',
    outreachTemplate: 'Hallo [Name], ich habe freie Kapazitäten für Ihr Projekt als {role} ({deliverable}) mit {skill1} und {skill2}. Gern zeige ich 1–2 anonymisierte Beispiele in einem 15-Min.-Call.',
    domainTip: 'Klären Sie Datenquellen, Datenqualität und Zugänge vor dem Festpreis-Angebot — unbereinigte Rohdaten sind der häufigste Zeitfresser.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Senior {role} · Offen für Neues',
    exampleSnippet: 'Nach 4 Jahren Verantwortung für {deliverable} ({skill1}, {skill2}) suche ich ab nächstem Monat eine neue {role}-Position (Remote DACH).',
    outreachTemplate: 'Hallo [Name], Ihr Hintergrund in {skill1}/{skill2} passt sehr gut zu unserer offenen {role}-Rolle mit Fokus auf {deliverable} (Remote, [Spanne]). Haben Sie Zeit für ein kurzes Kennenlernen?',
    domainTip: 'Trennen Sie in der Ansprache klar zwischen Reporting/BI, Data Engineering und Data Science — das spart beiden Seiten Zeit.',
   },
  },
  fr: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Data · Scale-up',
    exampleSnippet: 'On cherche un(e) {role} solide en {skill1} et {skill2} pour piloter {deliverable} avec les équipes produit et finance. Télétravail France. Écrivez-moi en MP.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post pour un(e) {role}. J’ai conçu et maintenu {deliverable} en {skill1}/{skill2} pour des équipes métier. Ravi d’échanger 15 min sur vos enjeux data.',
    domainTip: 'Mettez en avant une décision business concrète éclairée par vos analyses plutôt qu’une simple liste d’outils BI.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Directeur Data · E-commerce',
    exampleSnippet: 'Besoin d’un(e) {role} freelance 3–5 semaines pour livrer {deliverable} ({skill1}, {skill2}). Full remote. Merci de partager votre TJM et 2 expériences.',
    outreachTemplate: 'Bonjour [Prénom], je suis disponible pour votre mission {role} ({deliverable}) sur {skill1} et {skill2}. Je peux partager 2 exemples anonymisés lors d’un court appel de cadrage.',
    domainTip: 'Vérifiez l’état du data warehouse et des accès dès le premier appel avant de vous engager sur un forfait.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Confirmé · Disponible',
    exampleSnippet: 'Disponible dès le mois prochain pour un poste de {role} ({skill1}, {skill2} — {deliverable}), CDI ou mission longue en télétravail.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post ({skill1}/{skill2}). Nous recrutons un(e) {role} pour piloter {deliverable} (full remote, fourchette [Fourchette]). Partant(e) pour un échange de 15 min ?',
    domainTip: 'Précisez la maturité de la stack data et la répartition entre analyse métier, modélisation et engineering.',
   },
  },
  'pt-br': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Gerente de Dados · Fintech',
    exampleSnippet: 'Vaga aberta para {role} com experiência em {skill1} e {skill2} para liderar {deliverable}. 100% remoto Brasil — mande DM com resumo.',
    outreachTemplate: 'Oi [Nome], vi seu post de {role}. Tenho experiência construindo {deliverable} com {skill1} e {skill2} junto a produto e negócios. Fico à disposição para conversar 15 min.',
    domainTip: 'Em entrevistas de dados, destaque o impacto de negócio (conversão, receita, eficiência) gerado pelos seus dashboards ou modelos.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head de Operações · E-commerce',
    exampleSnippet: 'Busco {role} freelancer para estruturar {deliverable} em {skill1} e {skill2}. Projeto pontual remoto com emissão de NF.',
    outreachTemplate: 'Oi [Nome], tenho agenda aberta para estruturar {deliverable} como {role} ({skill1}/{skill2}). Posso mostrar 2 projetos semelhantes (anonimizados) em uma call rápida de 15 min.',
    domainTip: 'Avalie a qualidade das bases de dados antes de fechar preço fixo — limpeza de dados costuma consumir metade do escopo.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Pleno/Sênior · Disponível',
    exampleSnippet: 'Disponível para novas oportunidades remotas como {role} com foco em {deliverable} ({skill1}, {skill2}). CLT ou PJ.',
    outreachTemplate: 'Oi [Nome], vi seu post de disponibilidade ({skill1}/{skill2}). Temos vaga remota para {role} focado em {deliverable} (faixa [Faixa]). Topa conversar 15 min?',
    domainTip: 'Deixe claro se a vaga é mais focada em BI/negócios, engenharia de pipelines ou ciência de dados.',
   },
  },
 },

 'design-product': {
  'en-ca': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP of Product · SaaS',
    exampleSnippet: 'Adding a {role} to our team to own {deliverable} ({skill1}, {skill2}). Remote in Canada — send a short note with 1–2 shipped case studies.',
    outreachTemplate: 'Hi [Name] — saw your post for a {role}. I recently led {deliverable} using {skill1} and {skill2}, with measurable impact on activation/retention. Here is my portfolio: [Link]. Happy to chat!',
    domainTip: 'Link directly to 1–2 relevant case studies (problem → process → measurable outcome) rather than making hiring managers dig through 15 projects.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Founder · Early-Stage SaaS',
    exampleSnippet: 'Looking for a freelance {role} to deliver {deliverable} ({skill1}, {skill2}) over the next 3–4 weeks. Remote. Drop your portfolio or DM.',
    outreachTemplate: 'Hi [Name] — saw your brief for a freelance {role} on {deliverable}. I work in {skill1}/{skill2} and have bandwidth this month. Two relevant pieces: [Link 1], [Link 2]. Open to a 15-min call?',
    domainTip: 'Always define revision rounds, source-file handoff (Figma/Adobe), and usage rights before starting creative or product sprints.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: 'Senior {role} · Available',
    exampleSnippet: 'Just wrapped a major engagement on {deliverable} ({skill1}, {skill2}). Open to full-time or fractional {role} roles — portfolio in bio, DMs open.',
    outreachTemplate: 'Hi [Name] — loved your work on {deliverable}. We are hiring a {role} ({skill1}/{skill2}, remote, comp [Range]). Would you be open to a quick 15-min intro?',
    domainTip: 'Designers and PMs check Threads and LinkedIn frequently — reference one specific piece from their portfolio to stand out immediately.',
   },
  },
  de: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Product · SaaS',
    exampleSnippet: 'Wir suchen eine/n {role} für {deliverable} ({skill1}, {skill2}). 100 % Remote in Deutschland — schreibt mir direkt mit Portfolio oder kurzem Case.',
    outreachTemplate: 'Hallo [Name], zu Ihrem Beitrag für eine/n {role}: Ich habe zuletzt {deliverable} mit {skill1} und {skill2} verantwortet. Zwei passende Cases finden Sie hier: [Link]. Freue mich auf einen kurzen Austausch!',
    domainTip: 'Verlinken Sie gezielt 1–2 relevante Case Studies (Problem → Lösung → Ergebnis) statt eines unübersichtlichen Gesamtportfolios.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Gründer · B2B-Startup',
    exampleSnippet: 'Suchen kurzfristig Freelance {role} ({skill1}, {skill2}) für {deliverable} in den nächsten 3–4 Wochen. Remote auf Rechnung.',
    outreachTemplate: 'Hallo [Name], ich habe Kapazität für Ihr {role}-Projekt ({deliverable}) mit {skill1} und {skill2}. Zwei relevante Referenzen: [Link 1], [Link 2]. Passt ein kurzes 15-Min.-Gespräch?',
    domainTip: 'Halten Sie Korrekturschleifen, offene Dateien (Figma/Adobe) und Nutzungsrechte im Angebot sauber fest.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: 'Senior {role} · Verfügbar',
    exampleSnippet: 'Nach Abschluss eines Projekts zu {deliverable} ({skill1}, {skill2}) bin ich offen für neue {role}-Rollen oder Freelance-Mandate (Remote DACH).',
    outreachTemplate: 'Hallo [Name], Ihr Profil rund um {deliverable} ({skill1}/{skill2}) passt hervorragend zu unserer {role}-Stelle (Remote, [Spanne]). Haben Sie Lust auf ein kurzes Gespräch?',
    domainTip: 'Ein kurzer konkreter Bezug auf ein Case im Portfolio hebt Ihre Nachricht sofort von Standard-Recruiting-Texten ab.',
   },
  },
  fr: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Product · Scale-up',
    exampleSnippet: 'On recrute un(e) {role} pour piloter {deliverable} ({skill1}, {skill2}). Télétravail France — envoyez un MP avec 2 réalisations.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post pour un(e) {role}. J’ai récemment mené {deliverable} ({skill1}, {skill2}) avec des résultats concrets. Voici mon portfolio : [Lien]. Disponible pour un échange de 15 min.',
    domainTip: 'Partagez 1 à 2 études de cas ciblées (problème → démarche → impact) plutôt qu’un portfolio fourre-tout.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Fondateur · SaaS / Agence',
    exampleSnippet: 'Cherche freelance {role} ({skill1}, {skill2}) pour {deliverable} sous 3–4 semaines. Full remote. Envoyez portfolio + TJM.',
    outreachTemplate: 'Bonjour [Prénom], je suis disponible pour votre besoin freelance {role} ({deliverable}) en {skill1}/{skill2}. Deux projets proches : [Lien 1], [Lien 2]. On en parle 15 min ?',
    domainTip: 'Précisez toujours le nombre d’allers-retours inclus, les fichiers sources et la cession de droits sur le devis.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: '{role} Senior · Disponible',
    exampleSnippet: 'Fin de mission sur {deliverable} ({skill1}, {skill2}). À l’écoute de nouvelles opportunités CDI ou freelance en {role}.',
    outreachTemplate: 'Bonjour [Prénom], j’ai parcouru vos réalisations sur {deliverable}. Nous recrutons un(e) {role} ({skill1}/{skill2}, remote, [Fourchette]). Ouvert(e) à un court appel ?',
    domainTip: 'Les profils produit et design publient souvent sur Threads et LinkedIn : citez un projet précis de leur portfolio.',
   },
  },
  'pt-br': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head de Produto · SaaS',
    exampleSnippet: 'Estamos contratando {role} para liderar {deliverable} ({skill1}, {skill2}). 100% remoto — mande DM com 2 cases.',
    outreachTemplate: 'Oi [Nome], vi seu post de {role}. Recentemente liderei {deliverable} usando {skill1} e {skill2} com foco em conversão e retenção. Meu portfólio: [Link]. Fico à disposição!',
    domainTip: 'Mostre 1–2 cases bem estruturados (contexto → decisões → resultado) em vez de apenas telas soltas.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Sócio · Agência / Startup',
    exampleSnippet: 'Precisamos de {role} freelancer ({skill1}, {skill2}) para entregar {deliverable} nas próximas 3 semanas. Remoto.',
    outreachTemplate: 'Oi [Nome], tenho agenda disponível para entregar {deliverable} como {role} ({skill1}/{skill2}). Dois trabalhos similares: [Link 1], [Link 2]. Podemos fazer uma call de 15 min?',
    domainTip: 'Combine antes do início o número de rodadas de revisão, arquivos abertos (Figma/Adobe) e prazos de aprovação.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: '{role} Sênior · Disponível',
    exampleSnippet: 'Finalizei um ciclo focado em {deliverable} ({skill1}, {skill2}) e estou disponível para vagas remotas ou projetos como {role}.',
    outreachTemplate: 'Oi [Nome], gostei muito dos seus cases de {deliverable}. Estamos contratando {role} ({skill1}/{skill2}, remoto, faixa [Faixa]). Topa conversar 15 min?',
    domainTip: 'Mencionar um case real do portfólio na primeira frase aumenta drasticamente a taxa de resposta.',
   },
  },
 },

 'marketing-content': {
  'en-ca': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP of Marketing · B2B SaaS',
    exampleSnippet: 'Hiring a {role} who owns {deliverable} ({skill1}, {skill2}) end-to-end. Remote in Canada — send 2 published samples or results.',
    outreachTemplate: 'Hi [Name] — saw your post for a {role}. I have driven measurable pipeline/growth through {deliverable} using {skill1} and {skill2}. Here are 2 live examples: [Link 1], [Link 2]. Open to a quick chat?',
    domainTip: 'Marketing leaders care about metrics (pipeline, organic traffic, ROAS, conversion lift) — lead with 1 real number.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Growth · SaaS / DTC',
    exampleSnippet: 'Looking for a freelance {role} for an ongoing monthly retainer covering {deliverable} ({skill1}, {skill2}). Remote. Drop 2 samples below or DM.',
    outreachTemplate: 'Hi [Name] — saw your post for a freelance {role} on {deliverable}. I specialize in {skill1}/{skill2} and have room for 1 new retainer this month. Samples: [Link 1], [Link 2]. Happy to share a quick idea on a 15-min call.',
    domainTip: 'Propose a clear monthly retainer scope after a small paid audit or starter deliverable — agencies love predictable monthly output.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: 'Senior {role} · Open to Roles',
    exampleSnippet: 'Available for a new {role} role or fractional retainer focused on {deliverable} ({skill1}, {skill2}). Remote friendly — DMs open.',
    outreachTemplate: 'Hi [Name] — saw your update on {deliverable} ({skill1}/{skill2}). We are hiring a {role} (remote, comp [Range]) to scale our acquisition. Open to a quick intro this week?',
    domainTip: 'Share current channel maturity and monthly budget/targets upfront so strong marketers know the role is set up to succeed.',
   },
  },
  de: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Marketing · B2B-SaaS',
    exampleSnippet: 'Wir suchen eine/n {role} mit Praxis in {skill1} & {skill2} für {deliverable}. 100 % Remote in DACH — gern mit 2 Beispielen per DM melden.',
    outreachTemplate: 'Hallo [Name], zu Ihrem Beitrag für eine/n {role}: Ich habe zuletzt {deliverable} mit {skill1} und {skill2} aufgebaut und messbar Wachstum erzielt. Zwei Beispiele: [Link 1], [Link 2]. Gern tauschen wir uns kurz aus.',
    domainTip: 'Marketing-Leads achten auf messbare Ergebnisse (Leads, ROAS, organischer Traffic, Conversion-Rate) — nennen Sie eine konkrete Kennzahl.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Marketing-Leitung · E-Commerce / SaaS',
    exampleSnippet: 'Suchen Freelance {role} ({skill1}, {skill2}) für laufende Unterstützung bei {deliverable}. Langfristiger Retainer möglich.',
    outreachTemplate: 'Hallo [Name], für Ihre Suche nach einem Freelance {role} ({deliverable}): Ich arbeite schwerpunktmäßig mit {skill1} und {skill2} und habe monatliche Kapazität frei. Zwei Referenzen: [Link 1], [Link 2].',
    domainTip: 'Ein kleines bezahltes Audit oder Starter-Paket ist der beste Einstieg in einen langfristigen monatlichen Retainer.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: '{role} · Verfügbar',
    exampleSnippet: 'Offen für neue {role}-Rollen oder laufende Mandate im Bereich {deliverable} ({skill1}, {skill2}), Remote DACH.',
    outreachTemplate: 'Hallo [Name], Ihr Schwerpunkt in {skill1}/{skill2} passt ideal zu unserer offenen {role}-Position ({deliverable}, Remote, [Spanne]). Interesse an einem kurzen Call?',
    domainTip: 'Nennen Sie Budgetrahmen, Kanal-Reifegrad und Ziel-KPIs direkt in der ersten Nachricht.',
   },
  },
  fr: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Directrice Marketing · SaaS B2B',
    exampleSnippet: 'Nous recrutons un(e) {role} pour prendre en charge {deliverable} ({skill1}, {skill2}). Télétravail France. Envoyez 2 exemples ou résultats en MP.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post pour un(e) {role}. J’ai déjà piloté {deliverable} ({skill1}, {skill2}) avec des résultats chiffrés. Voici 2 exemples : [Lien 1], [Lien 2]. Disponible pour un rapide échange.',
    domainTip: 'Appuyez votre message sur un résultat concret (trafic organique, CPL, ROAS, taux de conversion) plutôt que des adjectifs.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head of Growth · SaaS / E-commerce',
    exampleSnippet: 'Cherche freelance {role} ({skill1}, {skill2}) pour un accompagnement mensuel sur {deliverable}. Full remote. Partagez 2 références en MP.',
    outreachTemplate: 'Bonjour [Prénom], je suis disponible pour un accompagnement freelance {role} sur {deliverable} ({skill1}/{skill2}). Voici 2 réalisations : [Lien 1], [Lien 2]. Disponible pour un point de 15 min ?',
    domainTip: 'Proposez un premier livrable cadré (audit ou lot initial) débouchant sur un forfait mensuel récurrent.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: '{role} · Disponible',
    exampleSnippet: 'Disponible pour un poste ou une mission récurrente de {role} autour de {deliverable} ({skill1}, {skill2}).',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post ({skill1}/{skill2}). Nous cherchons un(e) {role} pour {deliverable} (remote, [Fourchette]). Partant(e) pour un appel de 15 min ?',
    domainTip: 'Précisez les objectifs marketing et les ressources disponibles pour attirer les profils seniors.',
   },
  },
  'pt-br': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head de Marketing · SaaS / E-commerce',
    exampleSnippet: 'Vaga remota para {role} com foco em {deliverable} ({skill1}, {skill2}). Mande DM com 2 cases ou resultados.',
    outreachTemplate: 'Oi [Nome], vi seu post de {role}. Já gerei resultados mensuráveis em {deliverable} com {skill1} e {skill2}. Seguem 2 exemplos: [Link 1], [Link 2]. Vamos conversar 15 min?',
    domainTip: 'Líderes de marketing filtram por números reais (ROAS, tráfego orgânico, CAC, taxa de conversão) — cite pelo menos um.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Gestor de Growth · Agência / SaaS',
    exampleSnippet: 'Buscamos {role} freelancer ({skill1}, {skill2}) para pacote mensal recorrente em {deliverable}. 100% remoto.',
    outreachTemplate: 'Oi [Nome], tenho agenda para atuar como {role} freelancer em {deliverable} ({skill1}/{skill2}). Dois resultados recentes: [Link 1], [Link 2]. Topa uma call de 15 min para alinharmos?',
    domainTip: 'Ofereça um diagnóstico inicial ou entrega-piloto que evolua naturalmente para contrato mensal recorrente.',
   },
   hr: {
    exampleSource: 'threads',
    exampleAuthor: '{role} · Disponível',
    exampleSnippet: 'Aberto a vagas remotas ou pacotes mensais como {role} com foco em {deliverable} ({skill1}, {skill2}).',
    outreachTemplate: 'Oi [Nome], vi seu post sobre {deliverable} ({skill1}/{skill2}). Estamos contratando {role} (remoto, faixa [Faixa]). Podemos conversar 15 min?',
    domainTip: 'Informe verba média, canais ativos e metas para atrair profissionais experientes.',
   },
  },
 },

 'sales-customer': {
  'en-ca': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP of Sales / CS · B2B SaaS',
    exampleSnippet: 'Hiring a {role} with strong {skill1} and {skill2} skills to drive {deliverable}. Remote Canada/NA — DM me with one quota or retention highlight.',
    outreachTemplate: 'Hi [Name] — saw your post for a {role}. In my last role I consistently delivered {deliverable} using {skill1} and {skill2} (happy to share attainment/NRR numbers). Based in Canada — open to a quick 15-min call?',
    domainTip: 'Sales and CS leaders read your first message as a live demo of how you write to prospects and customers — keep it crisp and metric-led.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Founder · B2B Startup',
    exampleSnippet: 'Looking for a fractional/contract {role} to build {deliverable} ({skill1}, {skill2}) over the next 2–3 months. Remote.',
    outreachTemplate: 'Hi [Name] — saw your post looking for a contract {role} to build {deliverable}. I have set up {skill1} and {skill2} systems for B2B teams and have availability now. Open to a 15-min scoping chat?',
    domainTip: 'Define clear base retainer vs commission/bonus terms in writing before starting any fractional sales or outbound engagement.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Senior {role} · Open to Work',
    exampleSnippet: 'Open to my next B2B {role} role ({skill1}, {skill2} — track record in {deliverable}). Remote across North America.',
    outreachTemplate: 'Hi [Name] — saw your post highlighting {deliverable} ({skill1}/{skill2}). We are hiring a {role} with realistic OTE [Range] and warm inbound/outbound support. Open to a brief chat?',
    domainTip: 'Always state base/OTE split, ACV range, and inbound vs outbound mix upfront — top AEs and CSMs ask this first.',
   },
  },
  de: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP Sales / CS · B2B-SaaS',
    exampleSnippet: 'Wir suchen eine/n {role} ({skill1}, {skill2}) für {deliverable}. Remote in DACH — schreib mir direkt mit einem konkreten Vertriebs- oder Kunden-Erfolg.',
    outreachTemplate: 'Hallo [Name], zu Ihrem Beitrag für eine/n {role}: Ich habe zuletzt {deliverable} mit {skill1} und {skill2} verantwortet (konkrete Zielerreichung teile ich gern). Haben Sie Zeit für 15 Minuten?',
    domainTip: 'Vertriebs- und CS-Leiter werten Ihre Erstnachricht wie eine echte Kundenansprache — kurz, strukturiert und mit Kennzahl.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Geschäftsführer · B2B-Startup',
    exampleSnippet: 'Suchen Interim/Freelance {role} ({skill1}, {skill2}) für {deliverable} über 2–3 Monate. Remote.',
    outreachTemplate: 'Hallo [Name], ich unterstütze B2B-Teams als Freelance {role} beim Aufbau von {deliverable} ({skill1}/{skill2}). Gern klären wir Ihren Bedarf in 15 Minuten.',
    domainTip: 'Vereinbaren Sie bei Sales-Mandaten immer ein faires Basis-Tagessatz-/Retainer-Modell statt reiner Provision.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Senior {role} · Offen für Neues',
    exampleSnippet: 'Nach erfolgreicher Verantwortung für {deliverable} ({skill1}, {skill2}) suche ich eine neue {role}-Rolle im B2B-Umfeld (Remote DACH).',
    outreachTemplate: 'Hallo [Name], Ihr Track-Record bei {deliverable} passt super zu unserer {role}-Rolle (Fixum + OTE [Spanne], Remote). Passt ein kurzes Gespräch?',
    domainTip: 'Fixum/OTE-Split, durchschnittliche Dealgröße und Lead-Quellen sofort transparent nennen.',
   },
  },
  fr: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'VP Sales / CS · SaaS B2B',
    exampleSnippet: 'On recrute un(e) {role} ({skill1}, {skill2}) pour accélérer {deliverable}. Full remote France — écrivez-moi directement.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post pour un(e) {role}. J’ai piloté {deliverable} ({skill1}, {skill2}) avec des objectifs dépassés. Disponible pour un échange rapide de 15 min ?',
    domainTip: 'Votre message est votre premier test commercial : soyez concis, structuré et citez un indicateur (quota, rétention, NRR).',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Fondateur · Startup B2B',
    exampleSnippet: 'Recherche {role} freelance / temps partagé pour structurer {deliverable} ({skill1}, {skill2}) sur 2–3 mois.',
    outreachTemplate: 'Bonjour [Prénom], j’accompagne des équipes B2B en freelance comme {role} sur {deliverable} ({skill1}/{skill2}). Disponible pour un point rapide de 15 min ?',
    domainTip: 'Privilégiez un forfait mensuel ou TJM clair plutôt qu’une rémunération 100 % variable sans garantie de leads.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Senior · Disponible',
    exampleSnippet: 'Ouvert à une nouvelle opportunité B2B en {role} ({skill1}, {skill2} — {deliverable}), télétravail France.',
    outreachTemplate: 'Bonjour [Prénom], votre parcours sur {deliverable} correspond à notre poste de {role} (fixe + variable [Fourchette], remote). On échange 15 min ?',
    domainTip: 'Mentionnez le split fixe/variable, le panier moyen et le flux inbound/outbound dès le premier contact.',
   },
  },
  'pt-br': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Head Comercial / CS · SaaS B2B',
    exampleSnippet: 'Vaga aberta para {role} ({skill1}, {skill2}) com foco em {deliverable}. Remoto Brasil — mande DM com um resultado recente.',
    outreachTemplate: 'Oi [Nome], vi seu post de {role}. Atuei com {deliverable} usando {skill1} e {skill2}, mantendo metas consistentes de receita/retenção. Podemos conversar 15 min?',
    domainTip: 'Em vendas e CS, sua abordagem já funciona como demonstração prática — vá direto ao ponto com números reais.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Fundador · Startup B2B',
    exampleSnippet: 'Buscamos consultor/freelancer {role} ({skill1}, {skill2}) para estruturar {deliverable} por 2–3 meses.',
    outreachTemplate: 'Oi [Nome], atuo como {role} consultor estruturando {deliverable} ({skill1}/{skill2}) para times B2B. Tenho agenda aberta — podemos alinhar em 15 min?',
    domainTip: 'Combine valor fixo de estruturação + bônus claro em vez de trabalhar apenas por comissão sem base.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Sênior · Disponível',
    exampleSnippet: 'Disponível para novas oportunidades B2B remotas como {role} ({skill1}, {skill2} — {deliverable}).',
    outreachTemplate: 'Oi [Nome], vi seu histórico em {deliverable}. Estamos contratando {role} (remoto, fixo + variável [Faixa]). Topa um bate-papo de 15 min?',
    domainTip: 'Informe composição fixo + variável, ticket médio e maturidade do funil logo na primeira mensagem.',
   },
  },
 },

 'ops-hr-finance': {
  'en-ca': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'COO / Founder · Growing Scale-up',
    exampleSnippet: 'Looking for a detail-oriented {role} experienced in {skill1} and {skill2} to own {deliverable}. Remote in Canada — DM me directly.',
    outreachTemplate: 'Hi [Name] — saw your post for a {role}. I have owned {deliverable} using {skill1} and {skill2} for remote teams, keeping processes clean and audit-ready. Based in Canada — happy to connect for 15 min.',
    domainTip: 'Ops, HR, and finance leaders look for reliability and clean systems: mention the scale of the team, budget, or close cycle you managed.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CEO · Remote SaaS',
    exampleSnippet: 'Need a fractional/freelance {role} (10–15 hrs/week) to manage {deliverable} ({skill1}, {skill2}). Remote, direct contract.',
    outreachTemplate: 'Hi [Name] — saw your need for a fractional {role} covering {deliverable}. I work in {skill1} and {skill2} for remote companies and have capacity for a recurring monthly retainer. Open to a quick call?',
    domainTip: 'Clarify software stack, NDA/confidentiality terms, and monthly recurring cadence right from the intro call.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Experienced {role} · Available',
    exampleSnippet: 'Open to full-time or fractional {role} opportunities focused on {deliverable} ({skill1}, {skill2}). Remote across Canada.',
    outreachTemplate: 'Hi [Name] — saw your post about {deliverable} ({skill1}/{skill2}). We are hiring a {role} (remote, comp [Range]) for our growing team. Would you be open to a brief chat?',
    domainTip: 'Share company headcount, jurisdictions supported, and reporting line (e.g. reporting to CEO/CFO/COO) upfront.',
   },
  },
  de: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'COO / Geschäftsführer · Scale-up',
    exampleSnippet: 'Wir suchen eine/n {role} mit Erfahrung in {skill1} und {skill2} für {deliverable}. Remote in Deutschland — schreibt mir gern direkt.',
    outreachTemplate: 'Hallo [Name], zu Ihrem Beitrag für eine/n {role}: Ich habe zuletzt {deliverable} mit {skill1} und {skill2} für verteilte Teams verantwortet. Gern tauschen wir uns 15 Minuten aus.',
    domainTip: 'Nennen Sie bei Ops-, HR- und Finance-Rollen konkrete Größenordnungen (Teamgröße, Monatsabschluss-Dauer, Audit-Erfahrung).',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Gründer · Remote-Unternehmen',
    exampleSnippet: 'Suchen Freelance/Interim {role} (1–2 Tage/Woche) für {deliverable} ({skill1}, {skill2}). Remote auf Rechnung.',
    outreachTemplate: 'Hallo [Name], ich unterstütze Wachstumsunternehmen als Freelance {role} bei {deliverable} ({skill1}/{skill2}). Passt ein kurzes 15-Min.-Kennenlernen?',
    domainTip: 'Klären Sie Tool-Stack, Vertraulichkeitsvereinbarung (NDA) und monatliches Stundenkontingent vorab.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: 'Erfahrene/r {role} · Verfügbar',
    exampleSnippet: 'Verfügbar für Festanstellung oder Interim-Mandate als {role} mit Schwerpunkt {deliverable} ({skill1}, {skill2}).',
    outreachTemplate: 'Hallo [Name], Ihr Hintergrund in {deliverable} ({skill1}/{skill2}) passt sehr gut zu unserer {role}-Stelle (Remote, [Spanne]). Interesse an einem kurzen Austausch?',
    domainTip: 'Teamgröße, Berichtslinie und Tool-Landschaft direkt im ersten Kontakt erwähnen.',
   },
  },
  fr: {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'COO / Fondateur · Scale-up',
    exampleSnippet: 'Nous recrutons un(e) {role} rigoureux(se) en {skill1} et {skill2} pour piloter {deliverable}. Télétravail France — écrivez-moi en MP.',
    outreachTemplate: 'Bonjour [Prénom], j’ai vu votre post pour un(e) {role}. J’ai structuré {deliverable} avec {skill1} et {skill2} dans des environnements en croissance. Disponible pour un échange de 15 min.',
    domainTip: 'Précisez l’échelle gérée (taille d’équipe, nombre de pays, délais de clôture ou conformité) pour rassurer immédiatement.',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CEO · Startup SaaS',
    exampleSnippet: 'Recherche {role} freelance / temps partagé (1–2 j/sem.) pour gérer {deliverable} ({skill1}, {skill2}). Full remote.',
    outreachTemplate: 'Bonjour [Prénom], j’interviens en temps partagé comme {role} sur {deliverable} ({skill1}/{skill2}). Disponible pour un premier échange de 15 min ?',
    domainTip: 'Cadrez les outils, la confidentialité (NDA) et le rythme mensuel dès l’appel de découverte.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Confirmé · Disponible',
    exampleSnippet: 'Disponible pour un poste ou une mission en temps partagé de {role} ({skill1}, {skill2} — {deliverable}).',
    outreachTemplate: 'Bonjour [Prénom], votre expérience sur {deliverable} correspond à notre besoin {role} (remote, [Fourchette]). Ouvert(e) à un appel de 15 min ?',
    domainTip: 'Indiquez l’effectif de l’entreprise, le rattachement hiérarchique et les outils utilisés.',
   },
  },
  'pt-br': {
   jobs: {
    exampleSource: 'linkedin',
    exampleAuthor: 'COO / Fundador · Startup',
    exampleSnippet: 'Vaga remota para {role} com vivência em {skill1} e {skill2} para liderar {deliverable}. Mande DM direta.',
    outreachTemplate: 'Oi [Nome], vi seu post de {role}. Já estruturei {deliverable} usando {skill1} e {skill2} para times remotos com foco em previsibilidade e compliance. Podemos conversar 15 min?',
    domainTip: 'Em Ops, RH e Finanças, destaque escala e organização (tamanho do time, fechamento mensal, auditorias ou automações).',
   },
   freelance: {
    exampleSource: 'linkedin',
    exampleAuthor: 'CEO · Empresa Remota',
    exampleSnippet: 'Buscamos {role} fracionado/freelancer (10–15h/semana) para tocar {deliverable} ({skill1}, {skill2}). Remoto PJ.',
    outreachTemplate: 'Oi [Nome], atuo como {role} fracionado cuidando de {deliverable} ({skill1}/{skill2}) para empresas remotas. Tenho espaço para novo contrato mensal — falamos 15 min?',
    domainTip: 'Alinhe confidencialidade (NDA), ferramentas usadas e rotina mensal de entregas antes de fechar.',
   },
   hr: {
    exampleSource: 'linkedin',
    exampleAuthor: '{role} Experiente · Disponível',
    exampleSnippet: 'Disponível para vagas remotas ou atuação fracionada como {role} ({skill1}, {skill2} — {deliverable}).',
    outreachTemplate: 'Oi [Nome], vi seu post sobre {deliverable} ({skill1}/{skill2}). Estamos contratando {role} (remoto, faixa [Faixa]). Topa conversar 15 min?',
    domainTip: 'Informe porte da empresa, estrutura do time e reporte direto (CEO/CFO/COO) já na primeira mensagem.',
   },
  },
 },
};

export function categoryPlaybookFor(
 category: GuideCategory,
 locale: SiteLocale,
 mode: SearchMode,
 vars: Vars,
): CategoryPlaybook {
 const tpl = byCategory[category][locale][mode];
 return {
  exampleSource: tpl.exampleSource,
  exampleAuthor: fill(tpl.exampleAuthor, vars),
  exampleSnippet: fill(tpl.exampleSnippet, vars),
  outreachTemplate: fill(tpl.outreachTemplate, vars),
  domainTip: fill(tpl.domainTip, vars),
 };
}
