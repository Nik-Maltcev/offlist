'use client';
import {useMemo,useState} from 'react';
import {ArrowRight,CheckCircle2,RotateCcw,Sparkles,XCircle} from 'lucide-react';
import type {SiteLocale} from '../lib/locales';
import type {SearchMode} from '../lib/freelance';
import {trackEvent} from '../lib/analytics';

type Props={
 locale:SiteLocale;
 mode:SearchMode;
 roleTitle:string;
 skill:string;
 deliverable:string;
 city?:string;
 ctaHref:string;
};

type Option={
 id:string;
 label:string;
 author?:string;
 body:string;
 correct:boolean;
 feedback:string;
};

type SimContent={
 badge:string;
 title:string;
 subtitle:string;
 step1Label:string;
 step1Prompt:string;
 step1Options:Option[];
 step2Label:string;
 step2Prompt:string;
 step2Options:Option[];
 nextBtn:string;
 retryBtn:string;
 doneTitle:(score:number)=>string;
 doneBody:string;
 ctaBtn:string;
};

function hashIndex(seed:string):number{
 let h=0;
 for(let i=0;i<seed.length;i++)h=(h*31+seed.charCodeAt(i))>>>0;
 return h%3;
}

function rotate<T>(arr:T[],shift:number):T[]{
 return arr.map((_,i)=>arr[(i+shift)%arr.length]);
}

function buildContent({locale,mode,roleTitle,skill,deliverable,city}:Omit<Props,'ctaHref'>):SimContent{
 const loc=city||(locale==='de'?'Remote / DACH':locale==='fr'?'Télétravail / France':locale==='pt-br'?'Remoto / Brasil':'Remote');
 const shift1=hashIndex(roleTitle+mode+locale);
 const shift2=hashIndex(roleTitle+skill+locale);

 if(locale==='de'){
  const isHr=mode==='hr',isFr=mode==='freelance';
  const step1Options:Option[]=isHr?[
   {id:'good',label:'LinkedIn · Vor 3 Std.',author:'Aktive Fachkraft',body:`Nach 4 Jahren mit ${skill} und ${deliverable} bin ich ab sofort auf Jobsuche als ${roleTitle} (${loc}). Portfolio & Lebenslauf gern per Nachricht.`,correct:true,feedback:`Treffer! Echte Selbstmeldung mit klarem Zeitfenster und konkretem Skill (${skill}). Genau solche Kandidaten filtert Offlist FÜR HR heraus.`},
   {id:'agency',label:'LinkedIn · Vor 5 Std.',author:'Agentur-Account',body:`Unsere Agentur hat freie Kapazitäten für ${roleTitle}-Projekte (${skill}). Buchen Sie jetzt ein unverbindliches Beratungsgespräch!`,correct:false,feedback:'Das ist Agentur-Werbung, keine einzelne verfügbare Fachkraft. Offlist sortiert Agentur-Pitches automatisch aus.'},
   {id:'hiring',label:'LinkedIn · Vor 1 Tag',author:'Recruiting-Team',body:`Wir suchen dringend einen ${roleTitle} (${loc}) für unser Team. Jetzt über unser Karriereportal bewerben.`,correct:false,feedback:'Das ist eine Stellenanzeige eines Arbeitgebers, kein verfügbarer Kandidat.'},
  ]:isFr?[
   {id:'good',label:'Reddit / LinkedIn · Vor 2 Std.',author:'Gründer · B2B SaaS',body:`Wir brauchen kurzfristig einen ${roleTitle} auf Projektbasis für ${deliverable} (${skill}, ${loc}). Festes Projektbudget — bitte kurze Einschätzung per DM.`,correct:true,feedback:`Volltreffer! Konkretes Projekt (${deliverable}), klares Budgetsignal und direkter Kontakt ohne Ausschreibungs-Flut.`},
   {id:'promo',label:'LinkedIn · Vor 4 Std.',author:'Freelancer-Profil',body:`Ich bin ${roleTitle} mit Schwerpunkt ${skill} und nehme aktuell neue Kunden an. Schreibt mir für ein Angebot!`,correct:false,feedback:'Das ist Eigenwerbung eines anderen Freelancers, kein Auftraggeber.'},
   {id:'perm',label:'LinkedIn · Vor 2 Tagen',author:'HR-Abteilung',body:`Unbefristete Festanstellung als ${roleTitle} (${loc}), 40 Std./Woche, klassischer Bewerbungsprozess.`,correct:false,feedback:'Das ist eine klassische Festanstellung — Offlist im Freelance-Modus trennt Projektanfragen von Festanstellungen.'},
  ]:[
   {id:'good',label:'LinkedIn · Vor 2 Std.',author:'Team Lead · Produktteam',body:`Wir verstärken unser Team in ${loc} um einen ${roleTitle} mit Erfahrung in ${skill} (${deliverable}). Noch keine formelle Anzeige online — schreibt mir direkt!`,correct:true,feedback:`Genau richtig! Direkter Post vom Hiring Manager noch vor der offiziellen Anzeige — deutlich weniger Konkurrenz als auf Jobportalen.`},
   {id:'closed',label:'LinkedIn · Vor 9 Tagen',author:'Recruiter',body:`Danke für die vielen Bewerbungen auf unsere ${roleTitle}-Stelle! Die Position ist inzwischen besetzt.`,correct:false,feedback:'Die Stelle ist bereits geschlossen. Offlist erkennt Abschluss-Signale und blendet solche Beiträge aus.'},
   {id:'article',label:'LinkedIn · Vor 6 Std.',author:'Branchen-Blog',body:`5 Trends, die jeder ${roleTitle} 2026 über ${skill} kennen sollte — inklusive Gratis-Webinar am Donnerstag.`,correct:false,feedback:'Reiner Content/Marketing-Beitrag ohne echtes Einstellungssignal.'},
  ];
  const step2Options:Option[]=isHr?[
   {id:'good',label:'Direkt & transparent',body:`Hi, habe deinen Beitrag zu ${roleTitle} (${skill}) gesehen. Wir suchen gerade genau dafür in ${loc} — Rahmenbedingungen & Gehaltsspanne teile ich direkt offen. Passt ein kurzer 10-Min-Call?`,correct:true,feedback:'Top! Konkreter Bezug zum Beitrag, transparente Konditionen und ein unverbindlicher nächster Schritt.'},
   {id:'vague',label:'Zu vage',body:`Hallo, ich habe eine spannende Möglichkeit in einem dynamischen Team. Hast du Interesse?`,correct:false,feedback:'Zu allgemein — Kandidaten bekommen dutzende solche Nachrichten ohne Rolle oder Rahmen und antworten selten.'},
   {id:'long',label:'Zu lang / kopiert',body:`Sehr geehrte Damen und Herren, hiermit möchte ich Ihnen unser Unternehmen mit 15 Jahren Marktgeschichte ausführlich vorstellen…`,correct:false,feedback:'Klingt nach Massenmail. Kurze, persönliche 3-Satz-Nachrichten erzielen eine deutlich höhere Antwortquote.'},
  ]:[
   {id:'good',label:'Präzise & konkret',body:`Hi, habe deinen Post zum ${roleTitle} (${deliverable}) gesehen. Ich habe zuletzt genau das mit ${skill} umgesetzt — hier ein kurzes Beispiel: [Link]. Passt ein kurzer Austausch diese Woche?`,correct:true,feedback:'Perfekt! Satz 1 beweist, dass du den Beitrag gelesen hast, danach konkreter Beleg + lockerer Call-to-Action (genau wie Offlist AI Outreach).'},
   {id:'generic',label:'Standard-Anschreiben',body:`Sehr geehrte Damen und Herren, ich bin begeistert von Ihrer Stelle als ${roleTitle} und möchte mich hiermit als hochmotivierter Teamplayer bewerben…`,correct:false,feedback:'Klingt nach KI-Massenbewerbung und wird in DMs fast immer ignoriert.'},
   {id:'short',label:'Ohne Kontext',body:`Hi, sucht ihr noch jemanden? Melde dich gern.`,correct:false,feedback:'Zu wenig Kontext — der Hiring Manager weiß nicht, ob du fachlich passt.'},
  ];
  return {
   badge:'Interaktiver 45-Sek.-Check',
   title:`Praxis-Check: ${roleTitle} (${loc})`,
   subtitle:'Üben Sie in 2 kurzen Schritten, echte Signale von Rauschen zu unterscheiden — genau so, wie Offlist filtert.',
   step1Label:'Schritt 1 von 2',
   step1Prompt:isHr?`Welcher Beitrag zeigt einen echten verfügbaren ${roleTitle}-Kandidaten?`:isFr?`Welcher Beitrag ist ein echter ${roleTitle}-Projektauftrag?`:`Welcher Beitrag ist ein echtes frühes Einstellungssignal für ${roleTitle}?`,
   step1Options:rotate(step1Options,shift1),
   step2Label:'Schritt 2 von 2',
   step2Prompt:'Welche Erstnachricht bekommt am ehesten eine Antwort?',
   step2Options:rotate(step2Options,shift2),
   nextBtn:'Weiter zu Schritt 2',
   retryBtn:'Nochmal üben',
   doneTitle:s=>`Ergebnis: ${s}/2 — bereit für echte Treffer?`,
   doneBody:`Starten Sie jetzt eine Live-Suche für ${roleTitle} (${loc}): 3 kostenlose Suchen/Monat ohne Karte + 30 % Rabatt mit OFFLIST30.`,
   ctaBtn:`Live-Suche für ${roleTitle} starten`,
  };
 }

 if(locale==='fr'){
  const isHr=mode==='hr',isFr=mode==='freelance';
  const step1Options:Option[]=isHr?[
   {id:'good',label:'LinkedIn · Il y a 3h',author:'Candidat disponible',body:`Après 4 ans sur ${skill} et ${deliverable}, je recherche un nouveau poste de ${roleTitle} (${loc}). Portfolio disponible en MP.`,correct:true,feedback:`Exact ! Disponibilité explicite, compétence précise (${skill}) et contact direct. C’est exactement ce que remonte Offlist POUR RH.`},
   {id:'agency',label:'LinkedIn · Il y a 5h',author:'Compte agence',body:`Notre agence dispose de profils ${roleTitle} (${skill}) pour vos projets. Réservez un appel découverte !`,correct:false,feedback:'C’est une publicité d’agence, pas un candidat individuel en recherche.'},
   {id:'hiring',label:'LinkedIn · Hier',author:'Équipe RH',body:`Nous recrutons un ${roleTitle} (${loc}) en CDI. Postulez sur notre site carrière.`,correct:false,feedback:'C’est une offre d’emploi d’un employeur, pas un candidat disponible.'},
  ]:isFr?[
   {id:'good',label:'Reddit / LinkedIn · Il y a 2h',author:'Fondateur · SaaS B2B',body:`Nous cherchons un ${roleTitle} freelance pour ${deliverable} (${skill}, ${loc}). Budget défini — envoyez un exemple pertinent en MP.`,correct:true,feedback:`Bravo ! Besoin concret (${deliverable}), format mission clair et contact direct avec le décideur.`},
   {id:'promo',label:'LinkedIn · Il y a 4h',author:'Profil freelance',body:`Je suis ${roleTitle} spécialisé en ${skill} et disponible pour de nouveaux clients. Contactez-moi !`,correct:false,feedback:'C’est l’autopromotion d’un autre freelance, pas un client qui recrute.'},
   {id:'perm',label:'LinkedIn · Il y a 2j',author:'Service RH',body:`Poste CDI temps plein ${roleTitle} (${loc}), processus de recrutement classique.`,correct:false,feedback:'Offre CDI classique — en mode Freelance, Offlist écarte les postes salariés.'},
  ]:[
   {id:'good',label:'LinkedIn · Il y a 2h',author:'Team Lead · Produit',body:`On cherche un ${roleTitle} (${loc}) à l’aise avec ${skill} pour ${deliverable}. L’annonce officielle n’est pas encore publiée — écrivez-moi en MP !`,correct:true,feedback:`Bien vu ! Post direct du manager avant l’offre officielle : beaucoup moins de concurrence que sur l’onglet Emplois.`},
   {id:'closed',label:'LinkedIn · Il y a 9j',author:'Recruteur',body:`Merci à tous pour vos candidatures au poste de ${roleTitle}, le recrutement est désormais clos.`,correct:false,feedback:'Le poste est pourvu. Offlist détecte automatiquement les signaux de clôture.'},
   {id:'article',label:'LinkedIn · Il y a 6h',author:'Blog métier',body:`5 compétences ${skill} indispensables pour tout ${roleTitle} en 2026 — inscrivez-vous à notre webinaire.`,correct:false,feedback:'Article promotionnel sans réel signal de recrutement.'},
  ];
  const step2Options:Option[]=isHr?[
   {id:'good',label:'Direct et transparent',body:`Bonjour, j’ai vu votre post ${roleTitle} (${skill}). Nous recrutons justement sur ce périmètre (${loc}) avec fourchette salariale transparente. Un appel rapide de 10 min cette semaine ?`,correct:true,feedback:'Parfait ! Référence concrète au post, transparence et faible friction.'},
   {id:'vague',label:'Trop flou',body:`Bonjour, j’ai une super opportunité dans une équipe dynamique. On en parle ?`,correct:false,feedback:'Trop générique — les candidats ignorent les messages sans poste ni contexte précis.'},
   {id:'long',label:'Trop formel',body:`Madame, Monsieur, permettez-moi de vous présenter longuement notre entreprise fondée il y a 15 ans…`,correct:false,feedback:'Ressemble à un envoi de masse. Un message court de 3 phrases répond beaucoup mieux.'},
  ]:[
   {id:'good',label:'Précis et humain',body:`Bonjour, j’ai vu votre post pour ${roleTitle} (${deliverable}). J’ai récemment livré un projet similaire avec ${skill} : [Lien]. Disponible pour un échange rapide cette semaine ?`,correct:true,feedback:'Top ! La 1re phrase prouve que vous avez lu le post, avec une preuve concrète — exactement le style de l’IA Offlist.'},
   {id:'generic',label:'Lettre type IA',body:`Madame, Monsieur, je suis ravi de vous soumettre ma candidature passionnée et dynamique pour le poste de ${roleTitle}…`,correct:false,feedback:'Sonne comme un copier-coller générique, quasi toujours ignoré en message privé.'},
   {id:'short',label:'Sans contexte',body:`Bonjour, le poste est toujours ouvert ?`,correct:false,feedback:'Trop vague : le manager doit deviner votre profil.'},
  ];
  return {
   badge:'Simulateur pratique · 45 sec',
   title:`Mini-test : ${roleTitle} (${loc})`,
   subtitle:'Entraînez-vous en 2 étapes rapides à repérer les vrais signaux et rédiger un message qui obtient une réponse.',
   step1Label:'Étape 1 sur 2',
   step1Prompt:isHr?`Quel post correspond à un vrai candidat ${roleTitle} disponible ?`:isFr?`Quel post est une vraie mission freelance ${roleTitle} ?`:`Quel post est un vrai signal de recrutement pour ${roleTitle} ?`,
   step1Options:rotate(step1Options,shift1),
   step2Label:'Étape 2 sur 2',
   step2Prompt:'Quel premier message a le meilleur taux de réponse ?',
   step2Options:rotate(step2Options,shift2),
   nextBtn:'Passer à l’étape 2',
   retryBtn:'Recommencer',
   doneTitle:s=>`Score : ${s}/2 — prêt pour de vrais posts ?`,
   doneBody:`Lancez une recherche live pour ${roleTitle} (${loc}) : 3 recherches gratuites/mois sans carte + -30 % avec OFFLIST30.`,
   ctaBtn:`Chercher des posts ${roleTitle}`,
  };
 }

 if(locale==='pt-br'){
  const isHr=mode==='hr',isFr=mode==='freelance';
  const step1Options:Option[]=isHr?[
   {id:'good',label:'LinkedIn · Há 3h',author:'Profissional disponível',body:`Depois de 4 anos com ${skill} e ${deliverable}, estou procurando emprego como ${roleTitle} (${loc}). Envio portfólio no direct.`,correct:true,feedback:`Acertou! Disponibilidade explícita, skill clara (${skill}) e contato direto — exatamente o que o Offlist PARA RH encontra.`},
   {id:'agency',label:'LinkedIn · Há 5h',author:'Conta de agência',body:`Nossa agência tem profissionais de ${roleTitle} (${skill}) disponíveis para projetos. Agende uma reunião comercial!`,correct:false,feedback:'É propaganda de agência vendendo equipe, não um candidato individual.'},
   {id:'hiring',label:'LinkedIn · Ontem',author:'Time de RH',body:`Estamos contratando ${roleTitle} (${loc}) CLT. Candidate-se no nosso portal de vagas.`,correct:false,feedback:'É uma vaga de empresa, não um profissional buscando oportunidade.'},
  ]:isFr?[
   {id:'good',label:'Reddit / LinkedIn · Há 2h',author:'Fundador · SaaS B2B',body:`Precisamos de um ${roleTitle} freelancer para ${deliverable} (${skill}, ${loc}). Orçamento fechado — me chama na DM com portfólio.`,correct:true,feedback:`Na mosca! Escopo real (${deliverable}), sinal de pagamento e contato direto sem leilão de plataforma.`},
   {id:'promo',label:'LinkedIn · Há 4h',author:'Perfil freelancer',body:`Sou ${roleTitle} especialista em ${skill} e estou aceitando novos clientes este mês. Chama no direct!`,correct:false,feedback:'É autopromoção de outro freelancer, não um cliente contratando.'},
   {id:'perm',label:'LinkedIn · Há 2 dias',author:'RH Corporativo',body:`Vaga CLT efetiva para ${roleTitle} (${loc}), 40h semanais e processo seletivo completo.`,correct:false,feedback:'Vaga fixa CLT — no modo Freelance, o Offlist filtra projetos pontuais.'},
  ]:[
   {id:'good',label:'LinkedIn · Há 2h',author:'Tech Lead · Produto',body:`Estamos trazendo um ${roleTitle} (${loc}) com experiência em ${skill} para tocar ${deliverable}. Ainda não abrimos vaga formal — pode chamar na DM!`,correct:true,feedback:`Perfeito! Post direto do gestor antes do anúncio oficial — muito menos concorrência do que na aba Vagas.`},
   {id:'closed',label:'LinkedIn · Há 9 dias',author:'Recrutador',body:`Obrigado a todos que se candidataram para ${roleTitle}! A vaga já foi preenchida.`,correct:false,feedback:'Vaga encerrada. O Offlist detecta sinais de fechamento automaticamente.'},
   {id:'article',label:'LinkedIn · Há 6h',author:'Blog do setor',body:`5 tendências de ${skill} que todo ${roleTitle} precisa saber em 2026 — baixe nosso e-book grátis.`,correct:false,feedback:'Conteúdo de marketing sem sinal real de contratação.'},
  ];
  const step2Options:Option[]=isHr?[
   {id:'good',label:'Direto e transparente',body:`Oi! Vi seu post sobre ${roleTitle} (${skill}). Estamos contratando exatamente esse perfil (${loc}) com faixa salarial aberta. Topa um papo rápido de 10 min?`,correct:true,feedback:'Excelente! Referência direta ao post, transparência e convite leve.'},
   {id:'vague',label:'Muito genérico',body:`Olá, tenho uma oportunidade incrível em um time inovador. Tem interesse?`,correct:false,feedback:'Vago demais — candidatos ignoram abordagens sem escopo ou detalhes.'},
   {id:'long',label:'Texto formal longo',body:`Prezado candidato, gostaria de apresentar detalhadamente os 15 anos de história da nossa empresa…`,correct:false,feedback:'Parece disparo automático. Mensagens curtas de 3 frases convertem muito mais.'},
  ]:[
   {id:'good',label:'Objetivo e humano',body:`Oi! Vi seu post sobre ${roleTitle} (${deliverable}). Recentemente entreguei algo bem parecido usando ${skill}: [Link]. Vale um papo rápido esta semana?`,correct:true,feedback:'Mandou bem! A 1ª frase mostra que você leu o post, traz prova real e fecha sem pressão — igual ao AI Outreach do Offlist.'},
   {id:'generic',label:'Modelo genérico',body:`Prezado, estou muito entusiasmado em me candidatar à posição de ${roleTitle} como profissional apaixonado e proativo…`,correct:false,feedback:'Parece texto pronto de IA e quase sempre é ignorado na DM.'},
   {id:'short',label:'Sem contexto',body:`Oi, a vaga ainda está aberta?`,correct:false,feedback:'Deixa todo o trabalho de adivinhar seu perfil para o gestor.'},
  ];
  return {
   badge:'Simulador prático · 45 seg',
   title:`Desafio rápido: ${roleTitle} (${loc})`,
   subtitle:'Pratique em 2 passos como separar sinais reais de ruído e escrever uma primeira mensagem que recebe resposta.',
   step1Label:'Passo 1 de 2',
   step1Prompt:isHr?`Qual post mostra um candidato ${roleTitle} realmente disponível?`:isFr?`Qual post é um projeto real de cliente para ${roleTitle}?`:`Qual post é um sinal real de contratação para ${roleTitle}?`,
   step1Options:rotate(step1Options,shift1),
   step2Label:'Passo 2 de 2',
   step2Prompt:'Qual primeira mensagem tem maior chance de resposta?',
   step2Options:rotate(step2Options,shift2),
   nextBtn:'Ir para o passo 2',
   retryBtn:'Tentar novamente',
   doneTitle:s=>`Placar: ${s}/2 — pronto para posts reais?`,
   doneBody:`Faça agora uma busca ao vivo para ${roleTitle} (${loc}): 3 buscas grátis/mês sem cartão + 30% OFF com OFFLIST30.`,
   ctaBtn:`Buscar posts de ${roleTitle}`,
  };
 }

 // Default: en-ca (Global English: US, UK, Canada & Remote)
 const isHr=mode==='hr',isFr=mode==='freelance';
 const step1Options:Option[]=isHr?[
  {id:'good',label:'LinkedIn · 3h ago',author:'Individual Specialist',body:`After 4 years working with ${skill} and ${deliverable}, I'm open to work and looking for my next ${roleTitle} role (${loc}). Happy to share work samples in DMs.`,correct:true,feedback:`Spot on! Explicit availability, concrete ${skill} background, and direct contact. Offlist FOR HR surfaces posts like this automatically.`},
  {id:'agency',label:'LinkedIn · 5h ago',author:'Agency Account',body:`Our studio has senior ${roleTitle} (${skill}) capacity open this month. Book a discovery call with our team!`,correct:false,feedback:'That is an agency pitching its team, not an individual candidate. Offlist filters out agency promos automatically.'},
  {id:'hiring',label:'LinkedIn · 1d ago',author:'Talent Team',body:`We're hiring a ${roleTitle} (${loc}) to join our company. Apply via our careers portal.`,correct:false,feedback:'That is an employer job post, not a candidate announcing availability.'},
 ]:isFr?[
  {id:'good',label:'Reddit / LinkedIn · 2h ago',author:'Founder · B2B SaaS',body:`Need a freelance ${roleTitle} for a 3-week sprint on ${deliverable} (${skill}, ${loc}). Fixed project budget — DM me with 2 relevant examples.`,correct:true,feedback:`Nailed it! Concrete deliverable (${deliverable}), clear paid scope, and direct founder contact without bidding-site noise.`},
  {id:'promo',label:'LinkedIn · 4h ago',author:'Freelancer Profile',body:`I'm a freelance ${roleTitle} specializing in ${skill} and taking on new clients this month. Reach out for a quote!`,correct:false,feedback:'That is another freelancer self-promoting, not a client hiring.'},
  {id:'perm',label:'LinkedIn · 2d ago',author:'HR Department',body:`Full-time salaried ${roleTitle} role (${loc}), 40h/week with standard multi-stage interview loop.`,correct:false,feedback:'Permanent salaried job — Offlist Freelance mode separates real contract briefs from full-time ads.'},
 ]:[
  {id:'good',label:'LinkedIn · 2h ago',author:'Hiring Manager · Product',body:`Looking for a ${roleTitle} (${loc}) strong in ${skill} to own ${deliverable}. Formal job ad isn't even up yet — DM me directly if interested.`,correct:true,feedback:`Spot on! Direct hiring manager post before the ATS listing goes live — a fraction of the competition on job boards.`},
  {id:'closed',label:'LinkedIn · 9d ago',author:'Recruiter',body:`Huge thanks to everyone who reached out about our ${roleTitle} opening — the role is now filled!`,correct:false,feedback:'Already closed. Offlist detects closure signals and filters out filled roles.'},
  {id:'article',label:'LinkedIn · 6h ago',author:'Industry Newsletter',body:`5 ${skill} habits every ${roleTitle} should master in 2026 — register for our free Thursday webinar.`,correct:false,feedback:'Content marketing / webinar promo with zero hiring signal.'},
 ];
 const step2Options:Option[]=isHr?[
  {id:'good',label:'Direct & transparent',body:`Hi! Saw your post about ${roleTitle} (${skill}). We're hiring for that exact scope (${loc}) and happy to share the comp range upfront. Open to a quick 10-min chat this week?`,correct:true,feedback:'Great pick! References their exact post, leads with transparency, and keeps the ask low-friction.'},
  {id:'vague',label:'Too vague',body:`Hi, I have an exciting opportunity with a fast-growing team. Are you interested?`,correct:false,feedback:'Too generic — candidates get dozens of vague recruiter DMs and ignore them.'},
  {id:'long',label:'Wall of text',body:`Dear Candidate, I am writing to formally introduce our organization founded 15 years ago with a mission to disrupt…`,correct:false,feedback:'Reads like a mass blast. Short 3-sentence peer-level notes get far higher reply rates.'},
 ]:[
  {id:'good',label:'Specific & peer-level',body:`Hi! Saw your post about needing a ${roleTitle} for ${deliverable}. I recently shipped a similar project using ${skill}: [Link]. Worth a quick 10-min chat this week?`,correct:true,feedback:'High reply rate! Sentence 1 proves you read the post, adds concrete proof, and ends with a light ask — just like Offlist AI Outreach.'},
  {id:'generic',label:'Generic AI cover letter',body:`Dear Hiring Manager, I am thrilled to express my passionate interest in the ${roleTitle} position as a results-driven team player…`,correct:false,feedback:'Screams mass-blasted template and gets ignored in direct messages.'},
  {id:'short',label:'No context',body:`Hey, are you still hiring for this? Let's connect.`,correct:false,feedback:'Too vague — forces the hiring manager to guess if you even fit the role.'},
 ];
 return {
  badge:'Interactive 45-sec drill',
  title:`Practice: spot real ${roleTitle} signals (${loc})`,
  subtitle:'Test your eye in 2 quick steps: separate real direct posts from noise, then pick the outreach message that gets replies.',
  step1Label:'Step 1 of 2',
  step1Prompt:isHr?`Which post is a real open-to-work ${roleTitle} candidate?`:isFr?`Which post is a real paid ${roleTitle} client brief?`:`Which post is a real early hiring signal for ${roleTitle}?`,
  step1Options:rotate(step1Options,shift1),
  step2Label:'Step 2 of 2',
  step2Prompt:'Which first-touch DM gets the highest reply rate?',
  step2Options:rotate(step2Options,shift2),
  nextBtn:'Continue to Step 2',
  retryBtn:'Try again',
  doneTitle:s=>`Score: ${s}/2 — ready for live ${roleTitle} posts?`,
  doneBody:`Run a real search for ${roleTitle} (${loc}): 3 free live searches/month (no card) + 30% off your first pack with OFFLIST30.`,
  ctaBtn:`Run live ${roleTitle} search`,
 };
}

export function GuideSimulator(props:Props){
 const content=useMemo(()=>buildContent(props),[props.locale,props.mode,props.roleTitle,props.skill,props.deliverable,props.city]);
 const [step,setStep]=useState<1|2|3>(1);
 const [pick1,setPick1]=useState<string>('');
 const [pick2,setPick2]=useState<string>('');

 const selected1=content.step1Options.find(o=>o.id===pick1);
 const selected2=content.step2Options.find(o=>o.id===pick2);
 const score=(selected1?.correct?1:0)+(selected2?.correct?1:0);

 function chooseStep1(id:string){
  if(pick1)return;
  setPick1(id);
  trackEvent('guide_simulator_step1',{locale:props.locale,mode:props.mode,correct:id==='good'});
 }

 function chooseStep2(id:string){
  if(pick2)return;
  setPick2(id);
  const finalScore=(selected1?.correct?1:0)+(id==='good'?1:0);
  trackEvent('guide_simulator_complete',{locale:props.locale,mode:props.mode,score:finalScore});
 }

 function reset(){
  setStep(1);
  setPick1('');
  setPick2('');
 }

 return <section id="simulator" className="guide-sim" aria-labelledby="guide-sim-title">
  <div className="guide-sim-head">
   <span className="guide-sim-badge"><Sparkles size={13}/>{content.badge}</span>
   <span className="guide-sim-progress">{step===3?'2 / 2':step===2?content.step2Label:content.step1Label}</span>
  </div>
  <h2 id="guide-sim-title">{content.title}</h2>
  <p className="guide-sim-sub">{content.subtitle}</p>

  {step===1&&<div className="guide-sim-stage">
   <p className="guide-sim-prompt">{content.step1Prompt}</p>
   <div className="guide-sim-options">
    {content.step1Options.map(opt=>{
     const picked=pick1===opt.id;
     const reveal=Boolean(pick1);
     const cls='guide-sim-card'+(picked?(opt.correct?' is-correct':' is-wrong'):reveal&&opt.correct?' is-correct-hint':'');
     return <button key={opt.id} type="button" className={cls} disabled={reveal} onClick={()=>chooseStep1(opt.id)}>
      <div className="guide-sim-card-meta">
       <strong>{opt.author}</strong>
       <span>{opt.label}</span>
      </div>
      <p>{opt.body}</p>
     </button>;
    })}
   </div>
   {selected1&&<div className={'guide-sim-feedback '+(selected1.correct?'is-good':'is-warn')} role="status">
    {selected1.correct?<CheckCircle2 size={18}/>:<XCircle size={18}/>}
    <p>{selected1.feedback}</p>
    <button type="button" className="primary" onClick={()=>setStep(2)}>{content.nextBtn}<ArrowRight size={14}/></button>
   </div>}
  </div>}

  {step===2&&<div className="guide-sim-stage">
   <p className="guide-sim-prompt">{content.step2Prompt}</p>
   <div className="guide-sim-options">
    {content.step2Options.map(opt=>{
     const picked=pick2===opt.id;
     const reveal=Boolean(pick2);
     const cls='guide-sim-card'+(picked?(opt.correct?' is-correct':' is-wrong'):reveal&&opt.correct?' is-correct-hint':'');
     return <button key={opt.id} type="button" className={cls} disabled={reveal} onClick={()=>chooseStep2(opt.id)}>
      <div className="guide-sim-card-meta">
       <strong>{opt.label}</strong>
      </div>
      <p>{opt.body}</p>
     </button>;
    })}
   </div>
   {selected2&&<div className={'guide-sim-feedback '+(selected2.correct?'is-good':'is-warn')} role="status">
    {selected2.correct?<CheckCircle2 size={18}/>:<XCircle size={18}/>}
    <p>{selected2.feedback}</p>
    <button type="button" className="primary" onClick={()=>setStep(3)}>{content.doneTitle(score).split('—')[0].trim()}<ArrowRight size={14}/></button>
   </div>}
  </div>}

  {step===3&&<div className="guide-sim-done">
   <div className="guide-sim-score">{score} / 2</div>
   <h3>{content.doneTitle(score)}</h3>
   <p>{content.doneBody}</p>
   <div className="guide-sim-done-actions">
    <a className="primary" href={props.ctaHref}>{content.ctaBtn}<ArrowRight size={15}/></a>
    <button type="button" className="secondary" onClick={reset}><RotateCcw size={14}/>{content.retryBtn}</button>
   </div>
  </div>}
 </section>;
}
