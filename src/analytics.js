import { questions } from './questions.js';
export function safeCell(value) {
  const text = String(value ?? '');
  return /^[\s\u0000-\u001f]*[=+\-@\t\r]/u.test(text) ? "'" + text : text;
}
export function toCSV(rows) {
 const lines = [['تاریخ ثبت', ...questions.map(q=>q[0])], ...rows.map(r=>[r.created_at,...questions.map((_,i)=>r.answers?.[i+1] ?? '')])];
 return '\ufeff'+lines.map(line=>line.map(value=>'"'+safeCell(value).replaceAll('"','""')+'"').join(',')).join('\r\n');
}
export function filterRows(rows,{grade='همه',gender='همه',period='all',search=''}={}, now=Date.now()) {
 const term=search.trim().toLocaleLowerCase('fa');
 const days=period==='7'?7:period==='30'?30:null;
 return rows.filter(r=>{
  const a=r.answers || {}; const timestamp=new Date(r.created_at).getTime();
  return (grade==='همه'||a['2']===grade)&&(gender==='همه'||a['1']===gender)&&(!days||(Number.isFinite(timestamp)&&timestamp>=now-days*86400000&&timestamp<=now))&&(!term||Object.values(a).some(v=>String(v??'').toLocaleLowerCase('fa').includes(term)));
 });
}
export function distribution(rows, questionIndex) {
 const options=questions[questionIndex][1] || [];
 const valid=rows.filter(r=>options.includes(r.answers?.[questionIndex+1]));
 return {total:valid.length, values:options.map(label=>{const count=valid.filter(r=>r.answers[questionIndex+1]===label).length;return {label,count,percent:valid.length?Math.round(count/valid.length*100):0}})};
}
