import {postSource,type PostSource} from './post-source.ts';
import type {Post} from './posts.ts';
import type {SearchMode} from './freelance.ts';

export type BoardStatus='new'|'saved'|'applied'|'rejected'|'archived';
export const BOARD_STATUSES:BoardStatus[]=['new','saved','applied','rejected','archived'];
export const STATUS_ORDER:Record<BoardStatus,number>={new:0,saved:1,applied:2,rejected:3,archived:4};
export function isBoardStatus(v:unknown):v is BoardStatus{return typeof v==='string'&&(BOARD_STATUSES as string[]).includes(v);}

export type BoardItem={
 postId:string;status:BoardStatus;note:string;priority:number;role:string;source:PostSource;searchId:string;mode:SearchMode;
 isHiring:boolean;score:number;postedAt:number;firstSeenAt:number;updatedAt:number;manual:boolean;post:Post;
};
export type BoardSort='manual'|'fresh'|'signals'|'status';
export type BoardFilters={status:BoardStatus|'all';source:PostSource|'all';role:string;query:string;sort:BoardSort};
export type BoardView={id:string;name:string;filters:BoardFilters;createdAt:number};
export const defaultBoardFilters:BoardFilters={status:'all',source:'all',role:'',query:'',sort:'manual'};

export function filterBoard(items:BoardItem[],f:BoardFilters):BoardItem[]{
 const q=f.query.trim().toLowerCase();
 return items.filter(it=>{
  if(f.status==='all'){if(it.status==='archived')return false;}
  else if(it.status!==f.status)return false;
  if(f.source!=='all'&&postSource(it.source)!==f.source)return false;
  if(f.role&&it.role!==f.role)return false;
  if(q){const hay=(it.post.text+' '+it.post.author+' '+it.post.headline+' '+it.role+' '+it.note).toLowerCase();if(!hay.includes(q))return false;}
  return true;
 });
}
export function sortBoard(items:BoardItem[],sort:BoardSort):BoardItem[]{
 const a=[...items];
 if(sort==='fresh')a.sort((x,y)=>(y.postedAt||0)-(x.postedAt||0)||(y.updatedAt||0)-(x.updatedAt||0));
 else if(sort==='signals')a.sort((x,y)=>y.score-x.score||(y.postedAt||0)-(x.postedAt||0));
 else if(sort==='status')a.sort((x,y)=>STATUS_ORDER[x.status]-STATUS_ORDER[y.status]||(y.postedAt||0)-(x.postedAt||0));
 else a.sort((x,y)=>y.priority-x.priority||(y.postedAt||0)-(x.postedAt||0));
 return a;
}
export function countByStatus(items:BoardItem[]):Record<BoardStatus,number>&{active:number}{
 const c={new:0,saved:0,applied:0,rejected:0,archived:0,active:0};
 for(const it of items){c[it.status]++;if(it.status!=='archived')c.active++;}
 return c;
}
export function boardRoles(items:BoardItem[]):string[]{return [...new Set(items.map(i=>i.role).filter(Boolean))].sort((a,b)=>a.localeCompare(b));}