import {type ContactProvider,type ContactResult,CONTACT_CACHE_MS} from './contacts.ts';
export type ContactRow={profile_url:string;provider:ContactProvider;status:ContactResult['status'];request_id:string;run_id:string;result_json:string;error:string;cost_usd:number;credits:number;created_at:number;updated_at:number;expires_at:number};
export class ContactStore{
 private db:D1Database;
 constructor(db:D1Database){this.db=db;}
 async get(url:string,provider:ContactProvider){return this.db.prepare('SELECT * FROM author_contacts WHERE profile_url=? AND provider=?').bind(url,provider).first<ContactRow>();}
 view(row:ContactRow|null,provider:ContactProvider):ContactResult{
  if(!row)return {provider,status:'idle',emails:[]};
  if((row.status==='found'||row.status==='not_found')&&row.expires_at<Date.now())return {provider,status:'idle',emails:[]};
  return {provider,status:row.status,emails:JSON.parse(row.result_json),checkedAt:row.updated_at,error:row.error||undefined,retryAfter:provider==='apify'?5:30};
 }
 async claim(url:string,provider:ContactProvider,id:string){const now=Date.now();const result=await this.db.prepare("INSERT INTO author_contacts(profile_url,provider,status,request_id,run_id,result_json,error,cost_usd,credits,created_at,updated_at,expires_at) VALUES(?,?,'starting',?,'','[]','',0,0,?,?,0) ON CONFLICT(profile_url,provider) DO UPDATE SET status='starting',request_id=excluded.request_id,run_id='',result_json='[]',error='',cost_usd=0,credits=0,created_at=excluded.created_at,updated_at=excluded.updated_at,expires_at=0 WHERE author_contacts.status='failed' OR (author_contacts.status IN ('found','not_found') AND author_contacts.expires_at<?)").bind(url,provider,id,now,now,now).run();return result.meta.changes===1;}
 async running(row:ContactRow,id:string){await this.db.prepare("UPDATE author_contacts SET status='running',run_id=?,updated_at=? WHERE profile_url=? AND provider=? AND request_id=? AND status='starting'").bind(id,Date.now(),row.profile_url,row.provider,row.request_id).run();}
 async finish(row:ContactRow,emails:ContactResult['emails'],cost=0,credits=0){const now=Date.now();await this.db.prepare("UPDATE author_contacts SET status=?,result_json=?,error='',cost_usd=?,credits=?,updated_at=?,expires_at=? WHERE profile_url=? AND provider=? AND request_id=?").bind(emails.length?'found':'not_found',JSON.stringify(emails),cost,credits,now,now+(emails.length?CONTACT_CACHE_MS:86400000),row.profile_url,row.provider,row.request_id).run();}
 async fail(row:ContactRow,message:string){await this.db.prepare("UPDATE author_contacts SET status='failed',error=?,updated_at=? WHERE profile_url=? AND provider=? AND request_id=?").bind(message,Date.now(),row.profile_url,row.provider,row.request_id).run();}
}
