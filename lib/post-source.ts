export type PostSource='linkedin'|'reddit';
export function postSource(value:unknown):PostSource{return value==='reddit'?'reddit':'linkedin';}
export function sourceLabel(value:unknown){return postSource(value)==='reddit'?'Reddit':'LinkedIn';}
