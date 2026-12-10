import type {BoardItem,BoardStatus,BoardFilters} from './board.ts';
import type {Post} from './posts.ts';
import type {SearchMode} from './freelance.ts';
import {postSource} from './post-source.ts';

type Row={user_id:string;post_id:string;search_id:string;role:string;source:string;post_json:string;mode:string;status:string;note:string;priority:number;is_hiring:number;score:number;posted_at:number;manual:number;first_seen_at:number;updated_at:number};
function toItem(r:Row):BoardItem{
 return {postId:r.post_id,status:r.status as BoardStatus,note:r.note,priority:r.priority,role:r.role,source:postSource(r.source),searchId:r.search_id,mode:(r.mode||'jobs') as SearchMode,isHiring:!!r.is_hiring,score:r.score,postedAt:r.posted_at,firstSeenAt:r.first_seen_at,updatedAt:r.updated_at,manual:!!r.manual,post:JSON.parse(r.post_json) as Post};
}
export type NewBoardItem={postId:string;post:Post;role?:string;source?:string;searchId?:string;mode?:SearchMode;status?:BoardStatus;note?:string;priority?:number;isHiring?:boolean;score?:number;postedAt?:number;manual?:boolean;firstSeenAt?:number};

export class BoardStore{
 private db:D1Database;
 constructor(db:D1Database){this.db=db;}
 // Backfill the board from the user's matching search posts of one mode. PK(user_id,post_id)
 // with OR IGNORE is the cross-week dedup: a post already on the board is never re-added.
 // limit caps how many NEW posts this collection may add (paid 600 per mode, 0 when read-only).
 async seed(userId:string,limit:number,mode:SearchMode){
  if(limit<=0)return;
  const now=Date.now();
  await this.db.prepare(`INSERT OR IGNORE INTO board_posts(user_id,post_id,search_id,role,source,post_json,mode,status,priority,is_hiring,score,posted_at,manual,first_seen_at,updated_at)
   SELECT s.user_id,sp.post_id,sp.search_id,s.role,COALESCE(json_extract(s.input_json,'$.source'),'linkedin'),sp.post_json,?,'new',0,CASE WHEN sp.score>=3 THEN 1 ELSE 0 END,sp.score,sp.posted_at,0,?,?
   FROM search_posts sp JOIN searches s ON s.id=sp.search_id
   WHERE s.user_id=? AND sp.eligible=1 AND COALESCE(json_extract(s.input_json,'$.mode'),'jobs')=? ORDER BY sp.posted_at DESC LIMIT ?`).bind(mode,now,now,userId,mode,limit).run();
 }
 async list(userId:string,mode:SearchMode):Promise<BoardItem[]>{
  const rows=(await this.db.prepare('SELECT * FROM board_posts WHERE user_id=? AND mode=? ORDER BY priority DESC,posted_at DESC LIMIT 600').bind(userId,mode).all<Row>()).results;
  return rows.map(toItem);
 }
 async setStatus(userId:string,postId:string,status:BoardStatus){await this.db.prepare('UPDATE board_posts SET status=?,updated_at=? WHERE user_id=? AND post_id=?').bind(status,Date.now(),userId,postId).run();}
 async setNote(userId:string,postId:string,note:string){await this.db.prepare('UPDATE board_posts SET note=?,updated_at=? WHERE user_id=? AND post_id=?').bind(note,Date.now(),userId,postId).run();}
 async setPriority(userId:string,postId:string,priority:number){await this.db.prepare('UPDATE board_posts SET priority=?,updated_at=? WHERE user_id=? AND post_id=?').bind(priority,Date.now(),userId,postId).run();}
 async bulkStatus(userId:string,postIds:string[],status:BoardStatus){
  if(!postIds.length)return;const now=Date.now();
  await this.db.prepare('UPDATE board_posts SET status=?,updated_at=? WHERE user_id=? AND post_id IN ('+postIds.map(()=>'?').join(',')+')').bind(status,now,userId,...postIds).run();
 }
 async remove(userId:string,postIds:string[]){
  if(!postIds.length)return;
  await this.db.prepare('DELETE FROM board_posts WHERE user_id=? AND post_id IN ('+postIds.map(()=>'?').join(',')+')').bind(userId,...postIds).run();
 }
 async reorder(userId:string,orderedIds:string[]){
  if(!orderedIds.length)return;const now=Date.now();
  await this.db.batch(orderedIds.map((id,i)=>this.db.prepare('UPDATE board_posts SET priority=?,updated_at=? WHERE user_id=? AND post_id=?').bind(orderedIds.length-i,now,userId,id)));
 }
 async add(userId:string,item:NewBoardItem){
  const now=Date.now();
  await this.db.prepare('INSERT OR REPLACE INTO board_posts(user_id,post_id,search_id,role,source,post_json,mode,status,note,priority,is_hiring,score,posted_at,manual,first_seen_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
   .bind(userId,item.postId,item.searchId??'',item.role??'',postSource(item.source),JSON.stringify(item.post),item.mode??'jobs',item.status??'new',item.note??'',item.priority??0,item.isHiring?1:0,item.score??0,item.postedAt??0,item.manual?1:0,item.firstSeenAt??now,now).run();
 }
 async listViews(userId:string,mode:SearchMode){
  const rows=(await this.db.prepare('SELECT id,name,filters_json,created_at FROM board_views WHERE user_id=? AND mode=? ORDER BY created_at DESC LIMIT 30').bind(userId,mode).all<{id:string;name:string;filters_json:string;created_at:number}>()).results;
  return rows.map(r=>({id:r.id,name:r.name,filters:JSON.parse(r.filters_json) as BoardFilters,createdAt:r.created_at}));
 }
 async saveView(userId:string,id:string,name:string,filters:BoardFilters,mode:SearchMode){await this.db.prepare('INSERT INTO board_views(id,user_id,name,filters_json,mode,created_at) VALUES(?,?,?,?,?,?)').bind(id,userId,name,JSON.stringify(filters),mode,Date.now()).run();}
 async deleteView(userId:string,id:string){await this.db.prepare('DELETE FROM board_views WHERE id=? AND user_id=?').bind(id,userId).run();}
}