import type { Post } from './posts';
import type {Locale} from './locales';
import type {SearchMode} from './freelance';
export function demoPosts(now=Date.now(),locale:Locale='ru',mode:SearchMode='jobs'):Post[] {
 if(mode==='hr'){
  const content={
   'en-ca':[
    ['Jamie Wilson','Senior Product Designer · B2B SaaS','After 4 years leading design systems in fintech, I’m open to my next Product Designer role in Canada (remote or Toronto hybrid). Happy to share case studies — feel free to DM.',2,'linkedin'],
    ['Devon Patel','Python Backend Engineer','Wrapping up my current contract next month and looking for a full-time Python / FastAPI / PostgreSQL role or long-term consulting. Remote within Canada. DMs are open!',4,'threads'],
    ['Claire Bouchard','Growth & Content Marketer','Looking for a new B2B marketing role starting this month. 6+ years in SaaS content, demand gen and launches. Montréal or remote across Canada. Grateful for any leads or intros.',6,'linkedin']
   ],
   de:[
    ['Jamie Schulz','Senior Produktdesigner · B2B SaaS','Nach 4 Jahren im Bereich Design-Systeme suche ich meine nächste Rolle als Produktdesigner in Deutschland (Homeoffice oder Berlin hybrid). Portfolio sende ich gern per Nachricht.',2,'linkedin'],
    ['Lukas Weber','Python Backend-Entwickler','Mein aktuelles Projekt endet nächsten Monat — ich bin wieder offen für Festanstellungen oder längere Mandate im Bereich Python, FastAPI und SQL. Homeoffice in DACH. Schreibt mir gern!',4,'threads'],
    ['Hannah Becker','Marketingfachkraft · B2B & Content','Ich suche ab sofort eine neue Herausforderung im B2B-Marketing. 6+ Jahre Erfahrung in Content-Strategie und Produkt-Launches. München oder Homeoffice. Ich freue mich über Hinweise.',6,'linkedin']
   ],
   fr:[
    ['Jamie Moreau','Designer produit senior · SaaS B2B','Après 4 ans sur des design systems en fintech, je suis disponible pour mon prochain poste de designer produit en France (télétravail ou Paris hybride). Portfolio disponible sur demande.',2,'linkedin'],
    ['Lucas Bernard','Développeur Backend Python','Ma mission actuelle se termine le mois prochain : je recherche un CDI ou une mission longue en Python, FastAPI et SQL. Télétravail en France. N’hésitez pas à m’écrire !',4,'threads'],
    ['Claire Laurent','Spécialiste marketing B2B & Contenu','En recherche d’un nouveau poste en marketing B2B dès ce mois-ci. 6 ans d’expérience en acquisition et lancements SaaS. Lyon ou télétravail. Merci pour vos recommandations.',6,'linkedin']
   ],
   'pt-br':[
    ['Jamie Ferreira','Product Designer Sênior · B2B SaaS','Depois de 4 anos liderando design systems em fintech, estou aberto à minha próxima oportunidade como Product Designer no Brasil (remoto ou híbrido em SP). Envio portfólio no direct.',2,'linkedin'],
    ['Lucas Almeida','Desenvolvedor Backend Python','Encerrando meu contrato atual no próximo mês e buscando uma vaga fixa ou projeto de longo prazo com Python, FastAPI e PostgreSQL. Remoto no Brasil. Pode chamar na DM!',4,'threads'],
    ['Clara Souza','Analista de Marketing B2B & Conteúdo','Estou procurando uma nova oportunidade em marketing B2B a partir deste mês. 6+ anos com conteúdo, geração de demanda e lançamentos SaaS. Remoto no Brasil. Agradeço indicações.',6,'linkedin']
   ],
   ru:[
    ['Павел Соколов','Senior Product Designer · B2B SaaS','После 4 лет в финтехе открыт к новым предложениям на роль Product Designer (удалённо или гибрид). Сильный опыт с дизайн-системами и сложными интерфейсами. Пишите в личку, пришлю кейсы.',2,'linkedin'],
    ['Дмитрий Орлов','Python Backend Developer','В следующем месяце заканчиваю текущий контракт — ищу работу в штат или долгосрочный проект на Python / FastAPI / PostgreSQL. Удалённо. Буду рад пообщаться в личных сообщениях!',4,'threads'],
    ['Мария Крылова','B2B-маркетолог · Контент и запуски','Ищу новую команду в B2B-маркетинге. 6+ лет в SaaS: контент-стратегия, лидогенерация и продуктовые запуски. Удалённо. Буду благодарна за контакты и рекомендации.',6,'linkedin']
   ]
  } as const;
  return content[locale].map(([author,headline,text,hours,source],i)=>({id:`demo-hr-${locale}-${i}`,source,author,headline,text,postedAt:now-hours*3600000,url:'',profileUrl:'',demo:true}));
 }
 if(mode==='freelance'){
  const texts={
   'en-ca':[
    'We’re hiring a Product Designer for a freelance project: redesign our booking flow in Figma. Three weeks, paid per project. Remote within Canada. Send a portfolio and estimate.',
    'We need a Product Designer to redesign five checkout screens before our launch. Please send your estimate and availability. Remote within Canada.',
    'We’re hiring a Python Developer on a short-term contract to build an API integration. Remote within Canada. Six weeks; send your rate and relevant work.',
    'We’re hiring a Marketing Specialist on a freelance basis for a four-week launch campaign. Remote within Canada. Please send your proposal.',
    'We’re hiring a Data Analyst for a paid project: three dashboards and a handover. Remote within Canada. Send your estimate.',
    'I am a freelance Product Designer looking for new clients. Available for projects. Here is my portfolio.',
    'We’re hiring a Product Designer for a permanent salaried role. Build great projects with our team. Remote within Canada.'
   ],
   de:[
    'Wir suchen einen Produktdesigner auf Projektbasis: Buchungsablauf in Figma überarbeiten. Drei Wochen, festes Projektbudget. Homeoffice in Deutschland. Bitte Portfolio und Angebot senden.',
    'Produktdesigner gesucht für einen kurzfristigen Auftrag: fünf Checkout-Seiten vor dem Launch überarbeiten. Bitte Angebot und Verfügbarkeit senden. Homeoffice möglich.',
    'Wir suchen einen Python-Entwickler für ein Freelance-Projekt: eine API-Anbindung in sechs Wochen umsetzen. Homeoffice in Deutschland. Bitte Tagessatz senden.',
    'Marketingfachkraft auf Projektbasis gesucht: vierwöchige Launch-Kampagne. Homeoffice möglich. Bitte Angebot senden.',
    'Datenanalyst für einen Auftrag gesucht: drei Dashboards und eine Übergabe. Homeoffice möglich. Bitte Projektangebot senden.',
    'Ich bin freiberuflicher Produktdesigner und suche neue Aufträge. Hier ist mein Portfolio.',
    'Wir suchen einen Produktdesigner für eine unbefristete Festanstellung. Spannende Projekte, Gehalt und Homeoffice.'
   ],
   fr:[
    'Nous recrutons un designer produit freelance : refonte du parcours de réservation dans Figma. Mission de trois semaines, budget par projet. Télétravail en France. Envoyez portfolio et devis.',
    'Nous recherchons un designer produit pour une mission ponctuelle : refaire cinq écrans de paiement avant le lancement. Envoyez votre devis et vos disponibilités. Télétravail possible.',
    'Nous recrutons un développeur Python freelance pour une intégration API en six semaines. Télétravail en France. Envoyez votre tarif et vos références.',
    'Nous recherchons un spécialiste marketing pour une prestation de quatre semaines : campagne de lancement. Télétravail possible. Envoyez votre proposition.',
    'Nous recrutons un analyste de données pour une mission freelance : trois tableaux de bord et une passation. Télétravail possible. Envoyez votre devis.',
    'Je suis designer produit freelance et je recherche des clients. Voici mon portfolio.',
    'Nous recrutons un designer produit en CDI. Salaire annuel, projets passionnants et télétravail.'
   ],
   'pt-br':[
    'Estamos contratando um Product Designer freelance para um projeto: redesenhar o fluxo de reserva no Figma. Três semanas, pagamento por projeto. Remoto no Brasil. Envie portfólio e orçamento.',
    'Precisamos de um Product Designer para redesenhar cinco telas de checkout antes do lançamento. Envie seu orçamento e disponibilidade. Remoto no Brasil.',
    'Estamos contratando um Desenvolvedor Python freelance para uma integração de API em seis semanas. Remoto no Brasil. Envie sua tarifa e trabalhos relevantes.',
    'Buscamos um Analista de Marketing freelance para uma campanha de lançamento de quatro semanas. Remoto no Brasil. Envie sua proposta.',
    'Precisamos de um Analista de Dados para um projeto pago: três dashboards e uma entrega. Remoto no Brasil. Envie seu orçamento.',
    'Sou Product Designer freelance e estou buscando novos clientes. Disponível para projetos. Aqui está meu portfólio.',
    'Estamos contratando um Product Designer para uma vaga fixa CLT. Projetos interessantes, salário e trabalho remoto.'
   ],
   ru:[
    'Ищем Product Designer на проект: переделать бронирование в Figma. Три недели, оплата за проект. Удалённо. Пришлите портфолио и оценку.',
    'Нужен Product Designer, чтобы сделать пять экранов оформления заказа к запуску. Пришлите стоимость и сроки. Удалённо.',
    'Ищем Python разработчика на проект: API-интеграция за шесть недель. Удалённо. Пришлите ставку и примеры работ.',
    'Ищем маркетолога на проект: четырёхнедельная кампания запуска. Удалённо. Пришлите предложение.',
    'Ищем Data Analyst на проект: три дашборда и передача команде. Удалённо. Нужна оценка стоимости.',
    'Я Product Designer, беру заказы и ищу клиентов. Вот моё портфолио.',
    'Ищем Product Designer в штат на постоянную работу. Зарплата, интересные проекты, удалённо.'
   ]
  }[locale];
  return texts.map((text,i)=>({id:`demo-project-${locale}-${i}`,author:['Alex Morgan','Sam Lee','Taylor Martin','Jordan Smith','Casey Brown','Jamie Wilson','Robin Green'][i],headline:'Example Studio',text,postedAt:now-(i+1)*3600000,url:'',profileUrl:'',demo:true}));
 }
 if(locale!=='ru'){
  const content={
   'en-ca':[
    ['Alex Morgan','Talent Acquisition Partner','We’re hiring a Product Designer for our B2B team in Toronto. Remote within Canada. Send your portfolio to learn about the role.',2],
    ['Sam Lee','Founder · Example Studio','Looking for a Product Designer to own discovery and delivery. Vancouver, hybrid. Reach out with your portfolio.',6],
    ['Taylor Martin','Recruiter','We are hiring a Python Developer. Python, SQL and APIs. Remote within Canada. Message me for details.',4],
    ['Jordan Smith','People Partner','We’re hiring a Marketing Specialist for our content and B2B team in Montréal. Remote within Canada.',13],
    ['Casey Brown','Recruiter','We are hiring a Data Analyst. SQL, dashboards and curiosity. Toronto, remote.',28],
    ['Jamie Wilson','Product Designer','Product Designer looking for a job. Open to work in Canada. Grateful for introductions.',3],
    ['Robin Green','Design Lead','Five lessons from working as a Product Designer: research, collaboration and better handoffs.',5],
    ['Avery Roy','Recruiter','We were hiring a Product Designer. Position filled, thank you for your interest!',12]
   ],
   de:[
    ['Alex Müller','Personalreferent','Wir suchen einen Produktdesigner für unser B2B-Team in Berlin. Homeoffice innerhalb Deutschlands. Schick uns dein Portfolio.',2],
    ['Sam Weber','Gründer · Example Studio','Produktdesigner gesucht: Gestalte mit uns ein neues digitales Produkt. Hamburg, hybrid. Melde dich mit deinem Portfolio.',6],
    ['Taylor Wagner','Recruiter','Wir stellen ein: Python-Entwickler für unser Analytics-Team. Python, SQL und APIs. Homeoffice in Deutschland.',4],
    ['Jordan Fischer','Personalwesen','Wir suchen eine Marketingfachkraft für B2B und Content-Marketing. München, Homeoffice möglich.',13],
    ['Casey Becker','Recruiter','Datenanalyst gesucht. SQL, Dashboards und Neugier. Berlin, Homeoffice möglich.',28],
    ['Jamie Schulz','Produktdesigner','Als Produktdesigner suche ich eine Stelle in Deutschland. Ich freue mich über Empfehlungen.',3],
    ['Robin Hoffmann','Design Lead','Fünf Erfahrungen als Produktdesigner: Forschung, Zusammenarbeit und bessere Übergaben.',5],
    ['Avery Koch','Recruiter','Produktdesigner gesucht. Die Stelle ist besetzt, vielen Dank für das Interesse!',12]
   ],
   fr:[
    ['Alex Martin','Ressources humaines','Nous recrutons un designer produit pour notre équipe B2B à Paris. Télétravail en France. Envoyez-nous votre portfolio.',2],
    ['Sam Bernard','Fondateur · Example Studio','Nous recherchons un designer produit pour concevoir notre prochain service. Lyon, hybride. Contactez-moi avec votre portfolio.',6],
    ['Taylor Dubois','Recrutement','Nous recrutons un développeur Python pour notre équipe data. Python, SQL et API. Télétravail en France.',4],
    ['Jordan Petit','Ressources humaines','Nous recherchons un spécialiste marketing pour notre équipe B2B et contenu. Nantes, télétravail possible.',13],
    ['Casey Laurent','Recrutement','Nous recrutons un analyste de données. SQL, tableaux de bord et curiosité. Paris, télétravail possible.',28],
    ['Jamie Moreau','Designer produit','Designer produit, je cherche un emploi en France. Merci pour vos recommandations.',3],
    ['Robin Simon','Design Lead','Cinq leçons de mon travail de designer produit : recherche, collaboration et transmission.',5],
    ['Avery Michel','Recrutement','Nous recrutons un designer produit. Le poste est pourvu, merci pour votre intérêt !',12]
   ],
   'pt-br':[
    ['Alex Moraes','Talent Acquisition','Estamos contratando um Product Designer para o nosso time B2B em São Paulo. Remoto no Brasil. Envie seu portfólio para saber mais sobre a vaga.',2],
    ['Sam Lima','Fundador · Example Studio','Procuramos um Product Designer para tocar discovery e delivery. Rio de Janeiro, híbrido. Me chama no direct com seu portfólio.',6],
    ['Taylor Martins','Recrutador','Estamos contratando um Desenvolvedor Python. Python, SQL e APIs. Remoto no Brasil. Me chama para mais detalhes.',4],
    ['Jordan Souza','People Partner','Estamos contratando um Analista de Marketing para o time de conteúdo e B2B em Belo Horizonte. Remoto no Brasil.',13],
    ['Casey Oliveira','Recrutadora','Estamos contratando um Analista de Dados. SQL, dashboards e curiosidade. São Paulo, remoto.',28],
    ['Jamie Ferreira','Product Designer','Product Designer procurando emprego. Aberto a oportunidades no Brasil. Agradeço indicações!',3],
    ['Robin Gomes','Design Lead','Cinco lições de quem trabalha como Product Designer: pesquisa, colaboração e melhores handoffs.',5],
    ['Avery Rocha','Recrutamento','Estávamos contratando um Product Designer. Vaga preenchida, obrigado pelo interesse!',12]
   ]
  } as const;
  return content[locale].map(([author,headline,text,hours],i)=>({id:`demo-${locale}-${i}`,author,headline,text,postedAt:now-hours*3600000,url:'',profileUrl:'',demo:true}));
 }
 const fixtures=[
  ['Анна Волкова','Talent Acquisition Partner','Ищем Product Designer в команду B2B-продукта. Нужен опыт с интерфейсами, исследованиями и дизайн-системами. Remote, Европа. Напишите мне с портфолио — расскажу о команде.',2],
  ['Mark Ellis','Founder · Example Studio','We’re hiring a Product Designer to help shape our next chapter. You’ll own discovery through delivery. Remote within Europe. Send your portfolio and a few words about your work.',6],
  ['Мария Белова','HR Business Partner','Вакансия: продуктовый дизайнер. Развиваем сервис для малого бизнеса. Москва, гибрид. Ищем человека, которому интересно влиять на продукт. Пишите в личные сообщения.',19],
  ['Елена Миронова','Senior Recruiter','Ищем Python разработчика в команду аналитики. Python, SQL, API. Удалённая работа. Напишите мне, если хотите обсудить задачи и условия.',4],
  ['Alex Brown','Engineering Manager','We’re hiring a frontend developer. React, TypeScript, thoughtful UI. Remote, Europe. Join our team and help us build tools people love.',9],
  ['Ольга Лебедева','People Partner','Ищем маркетолога в команду. Нужен опыт B2B и контент-маркетинга. Удалённо, Россия. Подробности и условия — в личных сообщениях.',13],
  ['Sarah Green','Recruiter','We are hiring a Data Analyst. SQL, dashboards and curiosity. Remote, Europe. Message me to learn about the opportunity.',28],
  ['Павел Соколов','Product Designer','Ищу работу Product Designer. Делаю сложные продукты понятными. Open to work. Буду благодарен за рекомендации.',3],
  ['Daria White','Design Lead','Five things I learned as a Product Designer this year. Sharing notes on collaboration, research and better handoffs.',5],
  ['Ирина Новикова','Recruiter','Ищем Product Designer. Вакансия закрыта, спасибо всем за отклики!',12],
  ['Chris Davis','Recruiter','We’re hiring a Product Designer, remote in Europe. Reach out for the details.',240],
 ] as const;
 return fixtures.map(([author,headline,text,hours],i)=>({id:`demo-${i}`,author,headline,text,postedAt:now-hours*3600000,url:'',profileUrl:'',demo:true}));
}
