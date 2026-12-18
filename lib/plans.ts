import type {SearchMode} from './freelance.ts';

export type PlanId='free'|'single'|'week'|'month';
export type PaidPlan='single'|'week'|'month';
export type Plan={id:PaidPlan;amountCents:number;currency:string;days:number;roles:number;searches:number;label:string};

export const PLANS:Record<PaidPlan,Plan>={
 single:{id:'single',amountCents:290,currency:'usd',days:7,roles:1,searches:1,label:'$2.90'},
 week:{id:'week',amountCents:990,currency:'usd',days:7,roles:1,searches:3,label:'$9.90'},
 month:{id:'month',amountCents:2490,currency:'usd',days:30,roles:2,searches:10,label:'$24.90'},
};

export const HR_PLANS:Record<PaidPlan,Plan>={
 single:{id:'single',amountCents:590,currency:'usd',days:7,roles:1,searches:1,label:'$5.90'},
 week:{id:'week',amountCents:1990,currency:'usd',days:7,roles:1,searches:3,label:'$19.90'},
 month:{id:'month',amountCents:4990,currency:'usd',days:30,roles:2,searches:10,label:'$49.90'},
};

export const PAID_BOARD_CAP=600;

export function isPaidPlan(value:unknown):value is PaidPlan{return value==='single'||value==='week'||value==='month';}
export function plansFor(mode:SearchMode):Record<PaidPlan,Plan>{return mode==='hr'?HR_PLANS:PLANS;}
export function planFor(value:unknown):Plan|null{return isPaidPlan(value)?PLANS[value]:null;}
export function planForMode(value:unknown,mode:SearchMode):Plan|null{return isPaidPlan(value)?plansFor(mode)[value]:null;}
export function rolesFor(plan:PaidPlan):number{return PLANS[plan].roles;}
export function searchesFor(plan:PaidPlan):number{return PLANS[plan].searches;}
export function durationMs(plan:PaidPlan):number{return PLANS[plan].days*86400000;}