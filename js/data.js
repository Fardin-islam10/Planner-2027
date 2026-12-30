// Your saved tasks, events, goals, habits and notes. They stay in your browser, never in these files.
const KEY='my-planner-2027';let SAVED={};try{SAVED=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const wkOf=n=>Math.floor((n+3)/7); // week 0 is 1 to 3 January, then every week starts on a Monday
const wkDays=w=>Array.from({length:7},(_,i)=>w*7-3+i).filter(n=>n>=1&&n<=365);
const mOf=n=>dt(n).getMonth();
const short=n=>{const d=dt(n);return `${d.getDate()} ${M[d.getMonth()].slice(0,3)}`};

// Your own items, saved in this browser
const OWN=Object.assign({tasks:[],events:[],goals:[],habits:[],notes:[],classes:[],terms:[],exams:[],money:[],mood:{}},SAVED.own);
// OWN.name is missing until someone answers or skips the first question
const listOf=kind=>OWN[kind=='class'?'classes':kind+'s'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,w)=>`${n} ${w}${n==1?'':w=='class'?'es':'s'}`;
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const tasksOf=n=>OWN.tasks.filter(t=>t.n==n);
const editBtn=(kind,id,name)=>`<button class="ed" data-act="edit" data-kind="${kind}" data-key="${id}" aria-label="Edit ${esc(name)}">Edit</button>`;
const addBtn=(kind,label,n)=>`<button class="add" data-act="add" data-kind="${kind}" ${n?`data-on="${n}"`:''}>${label}</button>`;
const none=t=>`<div class="note"><p>${t}</p></div>`;
// Events: [day of the year, name, time and place, id, 'exam' for an exam]
const EVENTS=[];
function rebuild(){EVENTS.length=0;
 OWN.events.forEach(e=>{const ds=[];if(e.rep=='week')for(let n=e.n;n<=365;n+=7)ds.push(n);else if(e.rep=='month'){const a=dt(e.n);for(let m=a.getMonth();m<12;m++)if(a.getDate()<=new Date(2027,m+1,0).getDate())ds.push(doy(m,a.getDate()))}else ds.push(e.n);
  const info=[e.time||'all day',e.place,e.rep=='week'?'every week':e.rep=='month'?'every month':''].filter(Boolean).map(esc).join(', ');ds.forEach(n=>EVENTS.push([n,esc(e.name),info,e.id]))});
 OWN.exams.forEach(e=>EVENTS.push([e.n,esc(e.name),['exam',e.time,e.place].filter(Boolean).map(esc).join(', '),e.id,'exam']));
 EVENTS.sort((a,b)=>a[0]-b[0]||String(a[2]).localeCompare(b[2]))}
rebuild();
const on=n=>EVENTS.filter(e=>e[0]==n),away=n=>Math.round((dt(n)-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
const when=n=>{const k=away(n);return k<0?'Finished':k==0?'Today':k==1?'Tomorrow':`In ${k} days`};
// a repeating event counts once, on its next date
const once=l=>{const seen=new Set();return l.filter(e=>!e[3]||!seen.has(e[3])&&seen.add(e[3]))};
const next=()=>once(EVENTS.filter(e=>away(e[0])>=0));
const past=()=>{const up=new Set(next().map(e=>e[3]).filter(Boolean));return once(EVENTS.filter(e=>away(e[0])<0&&!up.has(e[3])).reverse()).reverse()};
const evRow=e=>{const d=dt(e[0]);return `<div class="ow evw ${e[4]||''}"><button class="ev ${away(e[0])<0?'gone':''}" data-day="${e[0]}" aria-label="${e[1]}, ${nice(e[0])}. Open this day"><span class="dt">${M[d.getMonth()].slice(0,3)}<b>${d.getDate()}</b></span><span><b class="nm">${e[1]}</b><small>${wd(d)}, ${e[2]}</small></span><span class="in">${when(e[0])}</span></button>${e[3]?`<button class="ed" data-act="edit" data-kind="${e[4]||'event'}" data-key="${e[3]}" aria-label="Edit ${e[1]}">Edit</button>`:''}</div>`};
const evCard=e=>e?`<em>${e[1]}</em>${dt(e[0]).getDate()} ${M[dt(e[0]).getMonth()]}<br>${e[2]}<br>${when(e[0])}`:'';
const pct=l=>!l.length?0:Math.round(100*l.filter(t=>t[1]).length/l.length);

function save(){try{localStorage.setItem(KEY,JSON.stringify({own:OWN}));return true}catch(e){toast('Your browser is blocking storage, so this was not saved.');return false}}
