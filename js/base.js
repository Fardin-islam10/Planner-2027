// Small helpers, dates and the light or dark theme. It loads first.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
const D=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
try{document.documentElement.dataset.theme=localStorage.getItem('my-planner-2027-theme')||'light'}catch(e){}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const q=new URLSearchParams(location.search).get('today'); // ?today=2027-06-18 previews another date
const now=q?new Date(q+'T12:00'):new Date(),in27=now.getFullYear()==2027,dt=n=>new Date(2027,0,n),wd=d=>D[(d.getDay()+6)%7];
const doy=(m,d)=>Math.round((Date.UTC(2027,m,d)-Date.UTC(2027,0,0))/864e5);
const TODAY=in27?doy(now.getMonth(),now.getDate()):1;const REAL=in27?TODAY:0;let day=TODAY,month=dt(day).getMonth();
const nice=n=>{const d=dt(n);return `${wd(d)} ${d.getDate()} ${M[d.getMonth()]}`};
