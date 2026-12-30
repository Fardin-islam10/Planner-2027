// The calendar and the clock that open when you choose a date or a time.
// They sit on top of the normal date and time boxes, which still hold the value.
const PKI={date:'.#....#.|########|#......#|#.#.#..#|#......#|#..#.#.#|#......#|########',time:'..####..|.#....#.|#...#..#|#...#..#|#...##.#|#......#|.#....#.|..####..'};
const pkIcon=n=>`<svg viewBox="0 0 8 8" aria-hidden="true">${PKI[n].split('|').map((l,y)=>[...l].map((p,x)=>p=='#'?`<path d="M${x} ${y}h1v1h-1z"/>`:'').join('')).join('')}</svg>`;
const say12=v=>{const [h,m]=v.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,0)} ${h<12?'AM':'PM'}`};
const pkText=i=>i.type=='time'?(i.value?say12(i.value):'No time'):i.value?nice(fromIso(i.value)):'Choose a day';
function dress(i){if(i.closest('.pk'))return;const had=document.activeElement==i,w=document.createElement('div'),b=document.createElement('button'),lab=i.getAttribute('aria-labelledby');w.className='pk';b.type='button';b.className='pkb';b.dataset.kind=i.type;
 const show=()=>{b.innerHTML=`<span>${pkText(i)}</span>${pkIcon(i.type)}`;b.classList.toggle('blank',!i.value);b.setAttribute('aria-label',`${lab?document.getElementById(lab).textContent:i.getAttribute('aria-label')||''}, ${pkText(i)}`)};
 i.replaceWith(w);w.append(i,b);i.tabIndex=-1;i.setAttribute('aria-hidden','true');i.addEventListener('focus',()=>b.focus());i.addEventListener('change',show);b.onclick=()=>openPk(i,b);show();if(had)b.focus()}
new MutationObserver(()=>dlg.querySelectorAll('input[type=date],input[type=time]').forEach(dress)).observe(dlg,{childList:true,subtree:true});

let pk=null,pkI,pkB,pkM=0,pkDay=1,pkMonths=false;
const setPk=v=>{pkI.value=v;pkI.dispatchEvent(new Event('change',{bubbles:true}))},closePk=()=>{if(pk&&pk.matches(':popover-open'))pk.hidePopover()};
function openPk(i,b){pk?.remove();pkI=i;pkB=b;pk=document.createElement('div');pk.id='pk';pk.popover='auto';pk.setAttribute('role','dialog');pk.setAttribute('aria-label',i.type=='date'?'Calendar':'Clock');dlg.append(pk);
 if(i.type=='date'){pkDay=i.value?fromIso(i.value):TODAY;pkM=dt(pkDay).getMonth();pkMonths=false;drawCal()}else drawClock();
 pk.onclick=pkClick;pk.onkeydown=pkKeys;pk.addEventListener('toggle',e=>{if(e.newState=='closed'){e.target.remove();if(dlg.open&&(document.activeElement==document.body||document.activeElement==dlg))pkB.focus()}});pk.showPopover();placePk();(pk.querySelector('[tabindex="0"]')||pk.querySelector('.sel,button')).focus({preventScroll:true})}
function placePk(){const r=pkB.getBoundingClientRect(),w=pk.offsetWidth,h=pk.offsetHeight,down=innerHeight-r.bottom-22>=h;pk.style.left=Math.max(10,Math.min(document.documentElement.clientWidth-w-10,r.left))+'px';pk.style.top=Math.max(10,Math.min(innerHeight-h-10,down?r.bottom+8:r.top-h-8))+'px'}
// the days that already hold something have a small mark
const pkBusy=n=>on(n).some(e=>e[4])?'x':on(n).length?'e':tasksOf(n).length?'t':'';
function drawCal(){const sel=pkI.value?fromIso(pkI.value):0;
 pk.innerHTML=`<div class="pkh"><button type="button" data-pk="prev" aria-label="Month before" ${pkM?'':'disabled'}><i class="ar l"></i></button><button type="button" class="pkm" data-pk="months" aria-expanded="${pkMonths}">${M[pkM]} 2027</button><button type="button" data-pk="next" aria-label="Month after" ${pkM<11?'':'disabled'}><i class="ar"></i></button></div>`+
 (pkMonths?`<div class="pkms">${M.map((m,i)=>`<button type="button" data-pkm="${i}" class="${i==pkM?'sel':''}">${m.slice(0,3)}</button>`).join('')}</div>`:
 `<div class="pkg">${D.map((d,i)=>`<b>${d.slice(0,2)}</b>`).join('')}${'<span></span>'.repeat(lead(pkM))}${Array.from({length:len(pkM)},(_,i)=>{const n=doy(pkM,i+1),k=pkBusy(n);return `<button type="button" data-pkd="${n}" tabindex="${n==pkDay?0:-1}" class="${n==sel?'sel':''} ${n==REAL?'now':''}" aria-label="${nice(n)}${n==sel?', chosen':''}${k?', '+(k=='x'?'exam':k=='e'?'event':'tasks')+' on this day':''}">${i+1}${k?`<i class="${k}"></i>`:''}</button>`}).join('')}</div><div class="pkf">${REAL?`<button type="button" data-pkd="${REAL}">Today</button>`:''}${REAL&&REAL<365?`<button type="button" data-pkd="${REAL+1}">Tomorrow</button>`:''}<span class="pkk"><i class="x"></i>Exam <i class="e"></i>Event <i class="t"></i>Task</span></div>`)}
function drawClock(){const v=pkI.value,[h,m]=v?v.split(':').map(Number):[-1,-1],h12=h<0?0:h%12||12,five=Array.from({length:12},(_,i)=>i*5);
 pk.innerHTML=`<div class="pkh"><span class="pkt">${v?say12(v):'No time'}</span><div class="pkap"><button type="button" data-ap="0" class="${h>=0&&h<12?'sel':''}" ${v?'':'disabled'}>AM</button><button type="button" data-ap="12" class="${h>=12?'sel':''}" ${v?'':'disabled'}>PM</button></div></div>
 <small>Hour</small><div class="pkc">${Array.from({length:12},(_,i)=>`<button type="button" data-h="${i+1}" class="${h12==i+1?'sel':''}">${i+1}</button>`).join('')}</div>
 <small>Minutes</small><div class="pkc">${five.map(x=>`<button type="button" data-mi="${x}" class="${m==x?'sel':''}" ${v?'':'disabled'}>${String(x).padStart(2,0)}</button>`).join('')}</div>
 <div class="pkf"><button type="button" data-pk="less" ${v?'':'disabled'} aria-label="One minute earlier">-1</button><button type="button" data-pk="more" ${v?'':'disabled'} aria-label="One minute later">+1</button><button type="button" data-pk="clear" class="end" ${v?'':'disabled'}>No time</button><button type="button" data-pk="done" class="ok">Done</button></div>`}
function pkClick(e){const b=e.target.closest('button');if(!b)return;e.stopPropagation();const s=b.dataset,put=(h,m)=>setPk(`${String(h).padStart(2,0)}:${String(m).padStart(2,0)}`),[h,m]=(pkI.value||'0:0').split(':').map(Number);
 if(s.pkd){setPk(iso(+s.pkd));closePk();pkB.focus();return}if(s.pk=='done'){closePk();pkB.focus();return}
 let back='';if(s.pk=='months'){pkMonths=!pkMonths;back='[data-pk=months]'}else if(s.pkm){pkM=+s.pkm;pkMonths=false;pkDay=doy(pkM,1);back='[data-pk=months]'}else if(s.pk=='prev'||s.pk=='next'){pkM+=s.pk=='next'?1:-1;pkDay=doy(pkM,1);back=`[data-pk=${s.pk}]`}
 // a new time guesses morning or afternoon: 7 to 11 is AM, 12 to 6 is PM
 else if(s.h){const x=+s.h,pm=pkI.value?h>=12:x<7||x==12;put(x%12+(pm?12:0),m);back=`[data-h="${x}"]`}else if(s.mi){put(h,+s.mi);back=`[data-mi="${s.mi}"]`}else if(s.ap){put(h%12+ +s.ap,m);back=`[data-ap="${s.ap}"]`}
 else if(s.pk=='less'||s.pk=='more'){const t=(h*60+m+(s.pk=='more'?1:-1)+1440)%1440;put(Math.floor(t/60),t%60);back=`[data-pk=${s.pk}]`}else if(s.pk=='clear'){setPk('');back='[data-h="8"]'}
 pkI.type=='date'?drawCal():drawClock();const f=pk.querySelector(back);(f&&!f.disabled?f:pk.querySelector('button:not(:disabled)')).focus({preventScroll:true})}
function pkKeys(e){if(e.key=='Enter')e.stopPropagation();if(pkI.type!='date'||pkMonths||!e.target.dataset.pkd||e.target.closest('.pkf'))return;const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];let n=+e.target.dataset.pkd;
 if(step)n+=step;else if(e.key=='PageUp'||e.key=='PageDown'){const m=dt(n).getMonth()+(e.key=='PageDown'?1:-1);if(m<0||m>11)return;n=doy(m,Math.min(dt(n).getDate(),len(m)))}else return;
 e.preventDefault();if(n<1||n>365)return;pkDay=n;pkM=dt(n).getMonth();drawCal();pk.querySelector(`.pkg [data-pkd="${n}"]`).focus({preventScroll:true})}
// a click beside the calendar closes only the calendar, not the form behind it
let pkWas=false;dlg.addEventListener('pointerdown',()=>pkWas=!!pk&&pk.isConnected&&pk.matches(':popover-open'),true);dlg.addEventListener('click',e=>{if(e.target==dlg&&pkWas){pkWas=false;e.stopImmediatePropagation()}},true);
addEventListener('resize',()=>{if(pk?.isConnected&&pk.matches(':popover-open'))placePk()});
