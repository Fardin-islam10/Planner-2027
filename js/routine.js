// The class routine, its semesters and the exam countdown
const wdOf=n=>(dt(n).getDay()+6)%7; // 0 is Monday
const byTime=(a,b)=>(a.start||'99').localeCompare(b.start||'99');
// A semester has a first and a last day, and its classes show only between them. With no semester, classes show all year.
let seeTerm=null; // the semester open on the Class routine page
const termOn=n=>OWN.terms.find(t=>n>=t.from&&n<=t.to),nowTerm=()=>termOn(TODAY)||OWN.terms.find(t=>t.from>TODAY)||OWN.terms[OWN.terms.length-1]||null;
const viewTerm=()=>OWN.terms.find(t=>t.id==seeTerm)||nowTerm(),termClasses=t=>OWN.terms.length?OWN.classes.filter(c=>t&&c.term==t.id):OWN.classes;
function tidyTerms(){OWN.terms.sort((a,b)=>a.from-b.from);if(!OWN.terms.length)OWN.classes.forEach(c=>delete c.term);else OWN.classes.forEach(c=>{if(!OWN.terms.some(t=>t.id==c.term))c.term=OWN.terms[0].id})}
tidyTerms();
const classesFor=(d,t=viewTerm())=>termClasses(t).filter(c=>c.days.includes(d)).sort(byTime),classesOn=n=>OWN.terms.length&&!termOn(n)?[]:classesFor(wdOf(n),termOn(n));
const classInfo=c=>[c.start&&c.end?`${c.start} to ${c.end}`:c.start,c.room].filter(Boolean).map(esc).join(', ');
const classRow=c=>`<div class="ow cl"><span><b>${esc(c.name)}</b><small>${classInfo(c)||'No time set'}</small></span>${editBtn('class',c.id,c.name)}</div>`;
const leftOf=t=>{const k=away(t.to);return away(t.from)>0?`starts ${when(t.from).toLowerCase()}`:k<0?'finished':k==0?'last day today':`${k} ${k==1?'day':'days'} left`};
const routineTab=()=>{const t=nowTerm(),n=termClasses(t).length;return t&&away(t.to)<0?'Semester finished':t&&n&&away(t.from)<=0&&away(t.to)<=7?leftOf(t):n?plural(n,'class'):'Empty'};
const routineCard=()=>{const t=nowTerm();return !termClasses(t).length||t&&away(t.to)<0?`<em>${t&&away(t.to)<0?'Add your new semester':'No classes yet'}</em>`:`<span class="rt7">${D.map((d,i)=>`<span class="${REAL&&i==wdOf(REAL)?'on':''}"><em>${d.slice(0,3)}</em>${classesFor(i,t).slice(0,3).map(c=>`<span>${esc(c.name)}</span>`).join('')||'<span class="no">Free</span>'}</span>`).join('')}</span>`};
const routinePage=()=>{const t=viewTerm(),has=termClasses(t).length;return `<div class="nav"><h2>Class routine</h2>${OWN.classes.length||t?'<button class="add" data-sem="new">New semester</button>':''}<button class="add" data-pic="open">Add from picture</button>${addBtn('class','Add class')}</div>
 ${OWN.terms.length>1?`<div class="terms" role="group" aria-label="Semesters">${OWN.terms.map(x=>`<button data-sem="see" data-key="${x.id}" aria-pressed="${x==t}">${esc(x.name)}</button>`).join('')}</div>`:''}
 ${t?`<p class="semline"><span><b>${esc(t.name)}</b>, ${short(t.from)} to ${short(t.to)}, ${leftOf(t)}</span><button class="ed" data-sem="edit" data-key="${t.id}">Change dates</button></p>`:has?'<p class="semline"><span>These classes show all year. Set the dates and they stop when your semester ends.</span><button class="add" data-sem="edit">Set semester dates</button></p>':''}
 ${has?`<div class="cols">${D.map((d,i)=>classesFor(i).length?`<section><h3>${d}</h3>${classesFor(i).map(classRow).join('')}</section>`:'').join('')}</div>`:none(t?`No classes in ${esc(t.name)} yet. Add a screenshot of your new routine, or add each class.`:'No classes yet. Add a screenshot of your routine, or add each class once. They show on the right days.')}`};
// a card on the home page in the last week of a semester, and for a month after it, until the next one is added
function termCard(){const t=nowTerm();if(!t||!termClasses(t).length||away(t.from)>0||OWN.terms.some(x=>x.from>t.to))return '';const k=away(t.to);if(k>7||k<-30)return '';
 return `<button data-id="routine"><b>${k>0?k:k==0?'Today':'New'}</b><span>${k>0?`${k==1?'day':'days'} until ${esc(t.name)} ends`:k==0?`is the last day of ${esc(t.name)}`:'semester? Add your routine'}<small>${k<0?`${esc(t.name)} ended on ${nice(t.to)}`:'Then add your new routine'}</small></span></button>`}
// the next exams on the home page, nearest first
function drawExams(){const l=OWN.exams.filter(e=>away(e.n)>=0).sort((a,b)=>a.n-b.n).slice(0,4),card=termCard();$('#exams').hidden=!l.length&&!card;
 $('#exams').innerHTML=card+l.map(e=>{const k=away(e.n);return `<button data-day="${e.n}" aria-label="${esc(e.name)}, ${when(e.n)}. Open this day"><b>${k||'Today'}</b><span>${k?`${k==1?'day':'days'} to `:''}${esc(e.name)}<small>${nice(e.n)}${e.time?', '+esc(e.time):''}</small></span></button>`}).join('')}
