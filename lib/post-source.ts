export type PostSource='linkedin'|'reddit'|'threads';
export function postSource(value:unknown):PostSource{return value==='threads'?'threads':value==='reddit'?'reddit':'linkedin';}
export function sourceLabel(value:unknown){return postSource(value)==='threads'?'Threads':postSource(value)==='reddit'?'Reddit':'LinkedIn';}
