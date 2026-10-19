import type {Filters} from './posts.ts';
export function sourceViewKey(filters:Filters,language:string){
 return JSON.stringify({role:filters.role,aliases:filters.aliases,location:filters.location,days:filters.days,remote:filters.remote,hiringOnly:filters.hiringOnly,mode:filters.mode??'jobs',language});
}
