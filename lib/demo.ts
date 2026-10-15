import type { Post } from './posts';
import type {Locale} from './locales';
export function demoPosts(now=Date.now(),locale:Locale='ru'):Post[] {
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
