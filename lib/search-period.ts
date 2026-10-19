export function periodOptions(mode?:string){return mode==='freelance'?[7,14]:[1,7,30,0];}
export function inSearchPeriod(postedAt:number|null,days:number,now:number){return days===0||postedAt!==null&&postedAt>=now-days*86400000&&postedAt<=now+300000;}
