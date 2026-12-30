// The month timeline on the home page
// month timeline: one bar per month, one tick per day
let popEl=null;
function drawTl(){const y=now.getFullYear(),d=now.getDate(),cm=now.getMonth();
 const seg=(yy,m,pre)=>{const n=new Date(yy,m+1,0).getDate(),here=yy==y&&m==cm,past=yy<y||yy==y&&m<cm;
  const pos=(d-.5)/n*100,right=pre?d>n/2:m%6>=3,pill=here?`<span style="${right?`right:${Math.max(0,100-pos-4)}%`:`left:${Math.max(0,pos-4)}%`}">Today, ${d} ${M[m].slice(0,3)}</span>`:'';
  return `<button class="${here?'cur':''} ${pre?'pre':''}" ${pre?'data-day="1"':`data-open="${m}"`} aria-label="${pre?`Today is ${d} ${M[m]} ${yy}. Open 1 January 2027`:`Open ${M[m]}${here?`, today is the ${d}`:''}${EVENTS.filter(e=>dt(e[0]).getMonth()==m).map(e=>`, ${e[1]} on the ${dt(e[0]).getDate()}`).join('')}`}"><b>${pre?M[m]+' '+yy:here?`<span>${M[m].slice(0,3)}</span>`:M[m].slice(0,3)}</b><span class="days">${Array.from({length:n},(_,i)=>`<i class="${here&&i+1==d?'t':past||here&&i+1<d?'p':''} ${yy==2027&&on(doy(m,i+1)).length&&!(here&&i+1==d)?(on(doy(m,i+1)).some(e=>e[4])?'e x':'e'):''}"${yy==2027&&on(doy(m,i+1)).length?` data-ev="${doy(m,i+1)}"`:''}></i>`).join('')}</span><span class="here">${pill}</span></button>`};
 $('#tl').innerHTML=(y<2027?seg(y,cm,1):'')+M.map((_,m)=>seg(2027,m)).join('');
 $('#sum').textContent=in27?`Day ${REAL} of 365, ${365-REAL} left`:y<2027?'2027 has not started yet':'2027 is complete';if(popEl){popEl.classList.remove('show');$('#tl').append(popEl)}drawExams()}
drawTl();

// point at an event day on the timeline and the event appears
(()=>{const tl=$('#tl'),pop=document.createElement('div');pop.className='pop';pop.setAttribute('role','status');tl.append(pop);popEl=pop;let at=0;
 const hide=()=>{at=0;pop.classList.remove('show');tl.querySelectorAll('.lit').forEach(i=>i.classList.remove('lit'))};
 const find=(e,reach)=>{const b=e.target.closest('button');let best=null,m=reach;if(b)b.querySelectorAll('[data-ev]').forEach(i=>{const r=i.getBoundingClientRect(),d=Math.max(r.left-e.clientX,e.clientX-r.right,0);if(d<m){m=d;best=i}});return best};
 const show=i=>{const n=+i.dataset.ev;if(n==at)return;hide();at=n;i.classList.add('lit');
  pop.innerHTML=on(n).map(e=>`<b>${e[1]}</b>${nice(n)}<br>${e[2]}<br>${when(n)}`).join('');
  const t=tl.getBoundingClientRect(),r=i.closest('.days').getBoundingClientRect(),q=i.getBoundingClientRect(),x=q.left+q.width/2-t.left,w=pop.offsetWidth,l=Math.max(0,Math.min(t.width-w,x-w/2));
  pop.style.left=l+'px';pop.style.top=r.top-t.top-pop.offsetHeight-16+'px';pop.style.setProperty('--ox',Math.max(16,Math.min(w-16,x-l))+'px');pop.classList.add('show')};
 tl.addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;const i=find(e,8);i?show(i):hide()});
 tl.addEventListener('pointerleave',e=>{if(e.pointerType!='touch')hide()});
 // a mouse click opens the day; on a touch screen the first tap shows the event and the second opens the day
 tl.addEventListener('click',e=>{if(!e.detail)return;const touch=e.pointerType=='touch',i=find(e,touch?14:8);if(!i){hide();return}e.stopPropagation();
  if(touch&&at!=+i.dataset.ev)return show(i);day=+i.dataset.ev;hide();location.hash='daily'});
 document.addEventListener('pointerdown',e=>{if(at&&!tl.contains(e.target))hide()})})();
