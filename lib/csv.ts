export function csvCell(value:string){
 const safe=/^[=+\-@\t\r]/.test(value)?"'"+value:value;
 return '"'+safe.replace(/"/g,'""')+'"';
}
export function toCsv(headers:string[],rows:string[][]):string{
 const line=(vals:string[])=>vals.map(csvCell).join(',');
 return '\uFEFF'+[line(headers),...rows.map(line)].join('\r\n')+'\r\n';
}