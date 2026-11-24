import {createMonthlyPlan} from '../lib/paywall.ts';
const mode=process.argv[2]==='hr'?'hr':'jobs';
const id=await createMonthlyPlan(mode);
console.log((mode==='hr'?'PAYPAL_MONTH_PLAN_ID_HR=':'PAYPAL_MONTH_PLAN_ID=')+id);