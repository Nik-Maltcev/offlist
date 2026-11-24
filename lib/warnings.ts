export function mergeWarnings(...values:(string|undefined)[]){
 return [...new Set(values.flatMap(value=>(value??'').split(/\n+|(?<=[.!?…])\s+/u)).map(s=>s.trim()).filter(Boolean))].join('\n');
}
