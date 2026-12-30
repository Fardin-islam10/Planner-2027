// Saving and loading a backup file
// backup: everything you added, in one file
const count=o=>[['tasks','task'],['events','event'],['goals','goal'],['habits','habit'],['notes','note'],['classes','class'],['terms','semester'],['exams','exam'],['money','expense'],['mood','mood']].map(([k,w])=>[k=='mood'?Object.keys(o[k]).length:o[k].length,w]).filter(x=>x[0]).map(x=>plural(...x)).join(', ')||'nothing yet';
function bkInfo(){let t='';try{t=localStorage.getItem(KEY+'-backup')||''}catch(e){}const d=t&&new Date(t);
 $('#bkInfo').textContent=d&&!isNaN(d)?`Last backup: ${wd(d)} ${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}.`:'No backup yet. Save one now and then, in case your browser data is cleared.'}
function backup(){const t=new Date(),name=`planner-2027-backup-${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,0)}-${String(t.getDate()).padStart(2,0)}.json`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:KEY,version:1,saved:t.toISOString(),own:OWN},null,1)],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 try{localStorage.setItem(KEY+'-backup',t.toISOString())}catch(e){}bkInfo();toast(`Backup saved as ${name}. Look in your Downloads folder.`)}
// read a backup strictly, so a damaged or wrong file cannot break the planner
function readBackup(text){const b=JSON.parse(text);if(!b||b.app!=KEY||!b.own||typeof b.own!='object')throw 0;
 const list=k=>Array.isArray(b.own[k])?b.own[k].filter(x=>x&&typeof x=='object'):[],str=(v,n=140)=>String(v??'').slice(0,n),okDay=n=>Number.isInteger(n)&&n>=1&&n<=365,bit=v=>v?1:0,id=x=>/^[a-z0-9]{4,40}$/.test(x.id)?x.id:newId(),obj=o=>Object.entries(o&&typeof o=='object'?o:{});
 return {own:{tasks:list('tasks').filter(t=>okDay(t.n)&&t.t).map(t=>({id:id(t),t:str(t.t),n:t.n,d:bit(t.d)})),
  events:list('events').filter(e=>okDay(e.n)&&e.name).map(e=>({id:id(e),name:str(e.name),n:e.n,time:str(e.time,5),place:str(e.place),rep:['week','month'].includes(e.rep)?e.rep:''})),
  goals:list('goals').filter(g=>g.name).map(g=>({id:id(g),name:str(g.name),steps:(Array.isArray(g.steps)?g.steps:[]).filter(Array.isArray).map(t=>[str(t[0],4000),bit(t[1])])})),
  habits:list('habits').filter(h=>h.name).map(h=>({id:id(h),name:str(h.name),days:Object.fromEntries(obj(h.days).filter(([n])=>okDay(+n)).map(([n,v])=>[n,bit(v)]))})),
  notes:list('notes').filter(n=>n.title).map(n=>({id:id(n),title:str(n.title),text:str(n.text,4000)})),
  classes:list('classes').filter(c=>c.name&&Array.isArray(c.days)).map(c=>({id:id(c),name:str(c.name),days:c.days.filter(d=>Number.isInteger(d)&&d>=0&&d<7),start:str(c.start,5),end:str(c.end,5),room:str(c.room),...(c.term?{term:str(c.term,40)}:{})})),
  terms:list('terms').filter(t=>t.name&&okDay(t.from)&&okDay(t.to)&&t.to>=t.from&&/^[a-z0-9]{4,40}$/.test(t.id)).map(t=>({id:t.id,name:str(t.name,40),from:t.from,to:t.to})),
  exams:list('exams').filter(e=>okDay(e.n)&&e.name).map(e=>({id:id(e),name:str(e.name),n:e.n,time:str(e.time,5),place:str(e.place)})),
  money:list('money').filter(m=>/^\d{4}-\d\d-\d\d$/.test(m.d)&&m.a>0&&m.a<1e8).map(m=>({id:id(m),d:m.d,t:str(m.t,60),a:+m.a})),
  mood:Object.fromEntries(obj(b.own.mood).filter(([n,v])=>okDay(+n)&&[1,2,3,4,5].includes(v))),name:str(b.own.name,24)}}}
const apply=b=>{Object.assign(OWN,b.own);tidyTerms();seeTerm=null;rebuild();const ok=save();drawTl();drawMoodKey();greet();draw();return ok};
$('#bkFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let b;
 try{if(f.size>2e7)throw 0;b=readBackup(await f.text())}catch(x){toast('That file is not a planner backup. Choose a file named planner-2027-backup.');return}
 work={load:b};dlg.innerHTML=`<h2 id="dt">Load this backup?</h2><p>It has ${count(b.own)}.</p><p class="warn">It replaces what is in your planner now: ${count(OWN)}.</p><div class="acts"><button type="button" class="ok" data-dl="load">Load backup</button><button type="button" class="add" data-dl="cancel">Cancel</button></div>`;dlg.showModal();dlg.querySelector('[data-dl=cancel]').focus()});
bkInfo();
