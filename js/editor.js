// The box for adding, changing and deleting items
// adding, changing and deleting your own items
const iso=n=>{const d=dt(n);return `2027-${String(d.getMonth()+1).padStart(2,0)}-${String(d.getDate()).padStart(2,0)}`},fromIso=v=>{const [y,m,d]=v.split('-').map(Number);return doy(m-1,d)};
const FORM={task:['task',[['t','Task','text'],['n','Day','date']]],
 event:['event',[['name','Name','text'],['n','Date','date'],['time','Time (optional)','time'],['place','Place (optional)','text',1],['rep','Repeat','rep']]],
 goal:['goal',[['name','Goal','text'],['steps','Steps, one on each line','area',1]]],
 habit:['habit',[['name','Habit','text']]],note:['note',[['title','Title','text'],['text','Note','area',1]]],
 exam:['exam',[['name','Exam','text'],['n','Date','date'],['time','Time (optional)','time'],['place','Place (optional)','text',1]]],
 class:['class',[['name','Class','text'],['days','Days','days'],['start','Starts (optional)','time'],['end','Ends (optional)','time'],['room','Room (optional)','text',1]]],
 name:['name',[['name','Your name','text']]]};
const dlg=$('#dlg');let work=null;
function refresh(){rebuild();save();drawTl();draw()}
function editor(kind,item,n){work={kind,item};const [label,fields]=FORM[kind];
 const val=k=>k=='n'?iso(item?item.n:n||Math.max(TODAY,1)):item?(k=='steps'?item.steps.map(t=>t[0]).join('\n'):item[k]||''):'';
 dlg.innerHTML=`<form method="dialog"><h2 id="dt">${(item?'Edit ':'Add ')+label}</h2>${fields.map(([k,l,t,opt])=>`<div class="fd"><span id="l-${k}">${l}</span>${t=='area'?`<textarea name="${k}" rows="6" maxlength="4000" aria-labelledby="l-${k}">${esc(val(k))}</textarea>`:t=='days'?`<div class="dys" role="group" aria-labelledby="l-${k}">${D.map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" ${item&&item.days.includes(i)?'checked':''}><span>${d.slice(0,3)}</span></label>`).join('')}</div>`:t=='rep'?`<select name="${k}" aria-labelledby="l-${k}">${[['','Does not repeat'],['week','Every week'],['month','Every month']].map(o=>`<option value="${o[0]}" ${val(k)==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>`:`<input name="${k}" type="${t}" value="${esc(val(k))}" aria-labelledby="l-${k}" autocomplete="off" ${t=='text'?'maxlength="140"':t=='date'?'min="2027-01-01" max="2027-12-31"':''} ${opt||t=='time'?'':'required'}>`}</div>`).join('')}
 <div class="acts"><button class="ok" value="save">${item?'Save changes':'Add '+label}</button><button type="button" class="add" data-dl="cancel">Cancel</button>${item?`<button type="button" class="add del" data-dl="delete">Delete ${label}</button>`:''}</div></form>`;
 dlg.showModal();const i=dlg.querySelector('input');i.focus();if(i.type=='text')i.setSelectionRange(i.value.length,i.value.length)}
dlg.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),g=k=>String(f.get(k)||'').trim(),{kind,item}=work,first=FORM[kind][1][0][0];
 if(kind=='name'){OWN.name=g('name').slice(0,24);save();dlg.close();greet();return}
 if(!g(first)){const i=e.target.elements[first];i.value='';i.reportValidity();return}
 const days=f.getAll('days').map(Number),bx=e.target.querySelector('[name=days]');if(kind=='class'&&!days.length){bx.setCustomValidity('Choose at least one day.');bx.reportValidity();bx.closest('.dys').onchange=()=>bx.setCustomValidity('');return}
 const o=item||{id:newId()};
 if(kind=='task'){o.t=g('t');o.n=fromIso(g('n'));o.d=o.d||0}
 else if(kind=='event')Object.assign(o,{name:g('name'),n:fromIso(g('n')),time:g('time'),place:g('place'),rep:g('rep')});
 else if(kind=='exam')Object.assign(o,{name:g('name'),n:fromIso(g('n')),time:g('time'),place:g('place')});
 else if(kind=='class')Object.assign(o,{name:g('name'),days,start:g('start'),end:g('end'),room:g('room'),...(!item&&viewTerm()?{term:viewTerm().id}:{})});
 else if(kind=='goal'){const old=o.steps||[];o.name=g('name');o.steps=g('steps').split('\n').map(t=>t.trim()).filter(Boolean).map(t=>[t,(old.find(x=>x[0]==t)||[0,0])[1]])}
 else if(kind=='habit'){o.name=g('name');o.days=o.days||{}}else if(kind=='note'){o.title=g('title');o.text=g('text')}
 if(!item)listOf(kind).push(o);dlg.close();refresh();if(kind=='event'||kind=='task'||kind=='exam')toast(`${item?'Saved for':'Added to'} ${nice(o.n)}.`)});
dlg.addEventListener('click',e=>{if(e.target==dlg)return dlg.close();const d=e.target.dataset.dl;if(d=='cancel')dlg.close();
 if(d=='load'){const old=JSON.parse(JSON.stringify({own:OWN})),b=work.load;dlg.close();if(apply(b))toast('Backup loaded.',()=>apply(old))}
 if(d=='delete'){const before=JSON.stringify(OWN),l=listOf(work.kind);l.splice(l.indexOf(work.item),1);dlg.close();refresh();toast(`Deleted this ${work.kind}.`,()=>{Object.assign(OWN,JSON.parse(before));refresh()})}});
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches('.quick'))return;e.preventDefault();const t=f.elements.t.value.trim();if(!t){f.elements.t.value='';return}
 OWN.tasks.push({id:newId(),t,n:+f.dataset.on,d:0});refresh();$('.quick input').focus()});
// the first question, and the Your name item in the menu
function askName(){work={kind:'name'};dlg.innerHTML=`<form method="dialog"><h2 id="dt">${OWN.name==null?'Welcome to your 2027 planner':'Your name'}</h2><div class="fd"><span id="l-name">What should it call you?</span><input name="name" maxlength="24" autocomplete="given-name" value="${esc(OWN.name||'')}" aria-labelledby="l-name"></div><p class="warn">Your name and plans stay in this browser. Nobody else can see them.</p><div class="acts"><button class="ok">Save</button><button type="button" class="add" data-dl="cancel">${OWN.name==null?'Skip':'Cancel'}</button></div></form>`;
 dlg.showModal();dlg.querySelector('input').focus()}
dlg.addEventListener('close',()=>{if(OWN.name==null){OWN.name='';save()}});
let toastT;function toast(text,undo){const t=$('#toast');t.innerHTML=`<span>${esc(text)}</span>${undo?'<button>Undo</button>':''}`;t.hidden=false;if(t.matches(':popover-open'))t.hidePopover();t.showPopover();clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,undo?8000:3500);if(undo)t.querySelector('button').onclick=()=>{undo();t.hidden=true}}
