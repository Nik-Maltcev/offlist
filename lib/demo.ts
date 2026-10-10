import type { Post } from './posts';
export function demoPosts(now=Date.now()):Post[] {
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
