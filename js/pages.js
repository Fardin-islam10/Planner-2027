// What each folder shows. The list F holds the folders in order.
let R=[]; // items behind the tick boxes on screen
const tick=(o,k,name,extra='')=>`<label><input type="checkbox" data-r="${R.push([o,k])-1}" ${extra} ${o[k]?'checked':''}><span>${esc(name)}</span></label>`;
const ownTask=t=>`<div class="ow">${tick(t,'d',t.t)}${editBtn('task',t.id,t.t)}</div>`;
const squares=n=>tasksOf(n).map(t=>`<i data-ot="${t.id}" class="mine ${t.d?'y':''}"></i>`).join('');
const classLines=n=>classesOn(n).map(c=>`<p class="clp">${esc(c.name)}${classInfo(c)?', '+classInfo(c):''}</p>`).join('');
const dayRow=n=>{const d=dt(n);return `<section class="dr ${n==REAL?'now':''}"><button class="dt" data-day="${n}" aria-label="Open ${nice(n)}">${wd(d).slice(0,3)}<b>${d.getDate()}</b>${M[d.getMonth()].slice(0,3)}</button><div><h3>${tasksOf(n).length?'My tasks':on(n).length?'Event day':classesOn(n).length?'Class day':'Free day'}</h3>${on(n).map(e=>`<p class="evl">${e[1]}, ${e[2]}</p>`).join('')}${classLines(n)}${tasksOf(n).map(ownTask).join('')}${addBtn('task','Add task',n)}</div></section>`};
let wk=wkOf(TODAY),keepWk=false;
const wkName=w=>w?`Week ${w}`:'First days';
const strip=n=>`<div class="strip7">${wkDays(wkOf(n)).map(x=>`<button data-day="${x}" class="${x==n?'sel':''} ${x==REAL?'on':''}" aria-label="${nice(x)}">${wd(dt(x)).slice(0,3)}<b>${dt(x).getDate()}</b><span class="tk3">${squares(x)}</span></button>`).join('')}</div>`;
const weekPage=()=>{const ns=wkDays(wk);return `<div class="nav"><h2>${wkName(wk)}</h2><button data-w="-1" ${wk?'':'disabled'}>Previous</button><button data-w="1" ${wk<52?'':'disabled'}>Next</button></div><p class="sub">${short(ns[0])} to ${short(ns[ns.length-1])}</p>${ns.map(dayRow).join('')}`};
const lead=m=>(new Date(2027,m,1).getDay()+6)%7,len=m=>new Date(2027,m+1,0).getDate();
const mini=m=>'<span></span>'.repeat(lead(m))+Array.from({length:len(m)},(_,i)=>`<span class="${doy(m,i+1)==REAL?'on':''}">${i+1}</span>`).join('');
const pt=l=>l.map(t=>`<span class="t ${t[1]?'y':''}"><i></i>${t[0]}</span>`).join('');

const todayList=()=>tasksOf(TODAY).map(t=>[esc(t.t),t.d]);
const dayPage=()=>`<div class="nav"><h2>${nice(day)}</h2>${addBtn('event','Add event',day)}<button data-d="-1" ${day>1?'':'disabled'}>Previous</button><button data-d="1" ${day<365?'':'disabled'}>Next</button></div>${strip(day)}${on(day).map(evRow).join('')}
 <div class="cols dayc">${classesOn(day).length?`<section><h3>Classes</h3>${classesOn(day).map(classRow).join('')}</section>`:''}
 <section><h3>My tasks</h3>${tasksOf(day).map(ownTask).join('')}<form class="quick" data-on="${day}"><input name="t" maxlength="140" autocomplete="off" placeholder="Write a task" aria-label="New task for ${nice(day)}" required><button>Add task</button></form></section>${day<=REAL?`<section><h3>How was this day?</h3>${moodRow(day)}</section>`:''}</div>`;
let hw=wkOf(TODAY);
const habitPage=()=>{const ns=Array.from({length:7},(_,i)=>hw*7-3+i),ok=n=>n>=1&&n<=365;return `<div class="nav"><h2>Habits</h2>${addBtn('habit','Add habit')}<button data-hw="-1" ${hw?'':'disabled'}>Previous</button><button data-hw="1" ${hw<52?'':'disabled'}>Next</button></div><p class="sub">${short(ns.find(ok))} to ${short(ns.filter(ok).pop())}. Tick each day you keep a habit.</p>
 ${OWN.habits.length?`<div class="hg"><span></span>${ns.map((n,i)=>`<span class="h ${n&&n==REAL?'now':''}">${D[i].slice(0,2)}<br>${ok(n)?dt(n).getDate():''}</span>`).join('')}${OWN.habits.map(h=>`<button class="hn" data-act="edit" data-kind="habit" data-key="${h.id}" aria-label="Edit ${esc(h.name)}">${esc(h.name)}</button>${ns.map(n=>ok(n)?`<input type="checkbox" data-r="${R.push([h.days,n])-1}" aria-label="${esc(h.name)}, ${nice(n)}" ${h.days[n]?'checked':''}>`:'<span></span>').join('')}`).join('')}</div><p class="sub hint">Click a habit's name to change or delete it.</p>`:none('No habits yet. Add one you want to keep every day, like reading or walking.')}`};

// id, name, line on the tab, colour, sheet, page
const F=[
['daily','Daily',()=>{const a=todayList();return a.length?`${a.filter(t=>t[1]).length} of ${a.length} done`:classesOn(TODAY).length?plural(classesOn(TODAY).length,'class'):'Nothing planned'},'#4d86ff',()=>`<em>${tasksOf(TODAY).length?'My tasks':classesOn(TODAY).length?'Classes':'Free day'}</em>${pt(todayList())}${classesOn(TODAY).map(c=>`<span class="wl">${esc([c.start,c.name].filter(Boolean).join(' '))}</span>`).join('')}`,
 dayPage],
['weekly','Weekly',()=>wkOf(TODAY)?`Week ${wkOf(TODAY)}`:'First days','#2cc48d',()=>`<em>This week</em>${wkDays(wkOf(TODAY)).filter(n=>n>=TODAY).concat(wkDays(wkOf(TODAY)+1)).slice(0,5).map(n=>`<span class="wl">${wd(dt(n)).slice(0,3)} ${on(n)[0]?on(n)[0][1]:tasksOf(n)[0]?esc(tasksOf(n)[0].t):classesOn(n)[0]?esc(classesOn(n)[0].name):'Free'}</span>`).join('')}`,
 weekPage],
['monthly','Monthly',()=>M[mOf(TODAY)],'#ff7a59',()=>`<em>${M[mOf(TODAY)]}</em><span class="mini">${mini(dt(TODAY).getMonth())}</span>`,
 ()=>{const cells=[...Array(lead(month)).fill(0),...Array.from({length:len(month)},(_,i)=>doy(month,i+1))];while(cells.length%7)cells.push(0);
  const cell=n=>n?`<button data-day="${n}" aria-label="Plan ${nice(n)}${tasksOf(n).length?`, ${tasksOf(n).length} of your tasks`:''}${classesOn(n).length?', '+plural(classesOn(n).length,'class'):''}${on(n).map(e=>', '+e[1]).join('')}" class="${n==REAL?'on':''} ${on(n).length?'has':''}">${dt(n).getDate()}${on(n).length?on(n).map(e=>`<span class="el ee">${e[1]}</span>`).join(''):tasksOf(n).length?`<span class="el rt">${esc(tasksOf(n)[0].t)}</span>`:''}${classesOn(n).length?`<span class="el clm">${plural(classesOn(n).length,'class')}</span>`:''}${squares(n)?`<span class="tk3">${squares(n)}</span>`:''}</button>`:'<span></span>';
  const rows=[];for(let i=0;i<cells.length;i+=7){const w=wkOf(cells.slice(i,i+7).find(n=>n)),k=wkDays(w).reduce((a,n)=>a+tasksOf(n).length,0);rows.push(`<button class="cw" data-gow="${w}" aria-label="Open ${wkName(w)}"><b>${w?'Week '+w:'Start'}</b><small>${k?k+(k==1?' task':' tasks'):'Free'}</small></button>`+cells.slice(i,i+7).map(cell).join(''))}
  return `<div class="nav"><h2>${M[month]}</h2><button data-m="-1" ${month?'':'disabled'}>Previous</button><button data-m="1" ${month<11?'':'disabled'}>Next</button></div><div class="cal wks"><span class="cwh"></span>${D.map(d=>`<span>${d.slice(0,3)}</span>`).join('')}${rows.join('')}</div>`}],
['goals','Goals',()=>OWN.goals.length?`${OWN.goals.length} ${OWN.goals.length==1?'goal':'goals'}`:'Empty','#ffb52e',()=>!OWN.goals.length?'<em>No goals yet</em>':`<span class="gl">${OWN.goals.map(g=>`<span>${esc(g.name)}<i style="--w:${pct(g.steps)}%"></i></span>`).join('')}</span>`,
 ()=>`<div class="nav"><h2>Goals for 2027</h2>${addBtn('goal','Add goal')}</div>${OWN.goals.length?`<div class="cols">${OWN.goals.map((g,i)=>`<section><div class="hd"><h3>${esc(g.name)}</h3>${editBtn('goal',g.id,g.name)}</div><span class="bar" id="bar${i}" style="--w:${pct(g.steps)}%"></span>${g.steps.map(t=>tick(t,1,t[0],`data-g="${i}"`)).join('')||'<p class="sub hint">No steps yet. Edit this goal to add some.</p>'}</section>`).join('')}</div>`:none('No goals yet. Add one, with small steps you can tick.')}`],
['events','Events',()=>next().length?`${next().length} coming up`:'Empty','#a9dc3c',()=>evCard(next()[0])||`<em>${OWN.events.length+OWN.exams.length?'No more events':'No events yet'}</em>`,
 ()=>{const a=next(),b=past();return `<div class="nav"><h2>Events</h2>${addBtn('event','Add event')}${addBtn('exam','Add exam')}</div>${a.map(evRow).join('')||none('Nothing coming up. Add an event to see it here, on the calendar and on the timeline. Add an exam and the home page counts the days to it.')}${b.length?`<h3 class="mh">Finished</h3>${b.map(evRow).join('')}`:''}`}],
['yearly','Yearly',()=>'12 months','#9d7bff',()=>`<span class="yr">${M.map((m,i)=>`<span class="${in27&&i==now.getMonth()?'on':''}">${m.slice(0,3)}</span>`).join('')}</span>`,
 ()=>`<div class="nav"><h2>All of 2027</h2></div><div class="year">${M.map((m,i)=>`<button data-open="${i}" aria-label="Open ${m}"><b>${m}</b><span class="mini">${mini(i)}</span></button>`).join('')}</div>`],
['habits','Habits',()=>OWN.habits.length?`${OWN.habits.length} ${OWN.habits.length==1?'habit':'habits'}`:'Empty','#ff6fae',()=>!OWN.habits.length?'<em>No habits yet</em>':`<span class="hb">${OWN.habits.map(h=>`<span>${esc(h.name)}</span>${D.map((_,i)=>`<i class="${h.days[wkOf(TODAY)*7-3+i]?'y':''}"></i>`).join('')}`).join('')}</span>`,
 habitPage],
['notes','Notes',()=>OWN.notes.length?`${OWN.notes.length} ${OWN.notes.length==1?'note':'notes'}`:'Empty','#2fc3e0',()=>OWN.notes.length?`<em>${esc(OWN.notes[0].title)}</em><span class="pl">${esc(OWN.notes[0].text)}</span>`:'<em>No notes yet</em>',
 ()=>`<div class="nav"><h2>Notes</h2>${addBtn('note','Add note')}</div>${OWN.notes.length?`<div class="cols">${OWN.notes.map(n=>`<div class="note"><div class="hd"><h3>${esc(n.title)}</h3>${editBtn('note',n.id,n.title)}</div><p>${esc(n.text)}</p></div>`).join('')}</div>`:none('No notes yet. Add one for ideas, lists or anything you want to keep.')}`],
['routine','Class routine',routineTab,'#ff5468',routineCard,
 routinePage]
];
function drawGrid(){$('#grid').innerHTML=F.map((f,i)=>{const daily=f[0]=='daily',evs=f[0]=='events',big=daily||evs,N=next(),d=daily?dt(TODAY):N[0]?dt(N[0][0]):null;
 return `<button class="f ${big?'big':''} ${f[0]=='routine'?'full':''}" data-id="${f[0]}" aria-label="${f[1]}, ${f[2]()}" style="--c:${f[3]};--i:${i}"><span class="tb">${f[2]()}</span><span class="bk"></span>
 <span class="sh s1">${big&&d?`<em>${daily?wd(d):M[d.getMonth()]}</em><span class="n">${d.getDate()}</span>`:''}</span><span class="sh s2">${daily?(TODAY<365?`<em>${wd(dt(TODAY+1))}</em>${tasksOf(TODAY+1)[0]?esc(tasksOf(TODAY+1)[0].t):classesOn(TODAY+1).length?plural(classesOn(TODAY+1).length,'class'):'Nothing planned'}`:''):evs?evCard(N[1]):''}</span><span class="sh s3">${f[4]()}</span><span class="fr"><b>${f[1]}</b></span></button>`}).join('')}
drawGrid();
$('#pill').innerHTML='<i class="ind"></i>'+F.map(f=>`<button data-id="${f[0]}">${f[1]}</button>`).join('');
const togo=Math.round((new Date(2027,0,1)-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
function greet(){const h=new Date().getHours(),hi=h<5?'Hello':h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 $('#when').textContent=(OWN.name?`${hi}, ${OWN.name}. `:'')+(togo>0?`2027 starts in ${togo} ${togo==1?'day':'days'}`:in27?nice(TODAY):'2027')}
greet();
$('#grid').addEventListener('pointermove',e=>{const b=e.target.closest('.f');if(b&&!calm){const r=b.getBoundingClientRect();b.style.setProperty('--mx',((e.clientX-r.left)/r.width*2-1).toFixed(2))}});
