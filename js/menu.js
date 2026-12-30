// The menu and the watch
// stopwatch: it stores when it started, so it stays right while you change page, reload or close the planner
const WKEY=KEY+'-watch';let W8={start:0,acc:0},wTimer=0;
const readW=()=>{try{const w=JSON.parse(localStorage.getItem(WKEY)||'{}');W8={start:+w.start||0,acc:+w.acc||0}}catch(e){}},saveW=()=>{try{localStorage.setItem(WKEY,JSON.stringify(W8))}catch(e){}};
// 60 pixels round the edge, one for each second, clockwise from the top
$$('.ring').forEach(el=>{const w=+el.dataset.w,h=+el.dataset.h,c=[],t=w/2;for(let x=t;x<w;x++)c.push([0,x]);for(let y=1;y<h;y++)c.push([y,w-1]);for(let x=w-2;x>=0;x--)c.push([h-1,x]);for(let y=h-2;y>=0;y--)c.push([y,0]);for(let x=1;x<t;x++)c.push([0,x]);
 el.style.gridTemplate=`repeat(${h},1fr)/repeat(${w},1fr)`;el.innerHTML=c.map(([y,x])=>`<i style="grid-area:${y+1}/${x+1}"></i>`).join('')});
function showW(){const s=Math.floor(Math.max(0,W8.acc+(W8.start?Date.now()-W8.start:0))/1000),two=n=>String(n).padStart(2,0),h=Math.floor(s/3600),text=`${two(h)}:${two(Math.floor(s/60)%60)}:${two(s%60)}`,on=!!W8.start,held=!on&&W8.acc>0;
 $$('.wt').forEach(t=>{t.textContent=text;t.classList.toggle('long',h>99)});$$('.wring').forEach(g=>[...g.children].forEach((i,k)=>i.className=on&&k==s%60?'h':k<s%60?'y':''));
 $$('.wgo').forEach(b=>b.textContent=on?'Pause':held?'Continue':'Start');$$('.wreset').forEach(b=>b.disabled=!on&&!held);
 $$('.chip').forEach(b=>{b.hidden=!on&&!held;b.textContent=text;b.classList.toggle('held',held);b.setAttribute('aria-label',`Watch ${on?'running':'paused'}, open it`)});$$('.menub').forEach(b=>b.classList.toggle('run',on));
 const n=$('#mItems [data-note=watch]');if(n)n.textContent=on||held?text:'';
 clearTimeout(wTimer);if(on)wTimer=setTimeout(showW,1000-(W8.acc+Date.now()-W8.start)%1000+5)}
$$('.wgo').forEach(b=>b.onclick=()=>{if(W8.start)W8={start:0,acc:W8.acc+Date.now()-W8.start};else W8.start=Date.now();saveW();showW();awake()});
$$('.wreset').forEach(b=>b.onclick=()=>{const old=W8;W8={start:0,acc:0};saveW();showW();b.parentNode.querySelector('.wgo').focus({focusVisible:false});toast('Stopwatch reset.',()=>{W8=old;saveW();showW()})});
// full screen watch: the buttons fade while it runs and come back when you move
const wf=$('#wf');let idleT,lock=null;
function awake(){wf.classList.remove('idle');clearTimeout(idleT);if(!wf.hidden&&W8.start)idleT=setTimeout(()=>wf.classList.add('idle'),3000)}
async function openFull(){$('#menu').hidePopover();wf.hidden=false;$('.wrap').inert=true;document.documentElement.style.cssText='overflow:hidden;scrollbar-gutter:auto';showW();awake();wf.querySelector('.wgo').focus({focusVisible:false});
 try{await document.documentElement.requestFullscreen()}catch(e){}try{lock=await navigator.wakeLock.request('screen')}catch(e){}}
function closeFull(){if(wf.hidden)return;wf.hidden=true;$('.wrap').inert=false;document.documentElement.style.cssText='';clearTimeout(idleT);if(lock){lock.release();lock=null}if(document.fullscreenElement)document.exitFullscreen();const b=$$('.menub').find(x=>x.offsetWidth);if(b)b.focus({focusVisible:false})}
$('.wfull').onclick=openFull;$('.wexit').onclick=closeFull;['pointermove','pointerdown','keydown'].forEach(t=>wf.addEventListener(t,awake));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)closeFull()});document.addEventListener('keydown',e=>{if(e.key=='Escape')closeFull()});
// The menu. To add an item: add a line here and a section with the same data-view in the menu above.
// Each item is [id, name, colour, 8 by 8 pixel icon]
const MENU=[['watch','Watch','#ff7a59','..####..|.#....#.|#...#..#|#...#..#|#...##.#|#......#|.#....#.|..####..'],
['focus','Focus timer','#2cc48d','########|.#....#.|..#..#..|...##...|...##...|..#..#..|.######.|########'],
['money','Money','#ffb52e','........|########|#......#|#..##..#|#..##..#|#......#|########|........'],
['mood','Mood','#a884ff','..####..|.#....#.|#.#..#.#|#......#|#.#..#.#|#..##..#|.#....#.|..####..'],
['name','Your name','#4d86ff','...##...|..####..|..####..|...##...|.######.|########|########|........']];
// what to draw when a menu item opens
const VIEWS={mood:()=>moodView()};
$('#mItems').innerHTML=MENU.map(([id,name,c,ic])=>`<button data-go="${id}" style="--mc:${c}"><svg viewBox="0 0 8 8" aria-hidden="true">${ic.split('|').map((l,y)=>[...l].map((p,x)=>p=='#'?`<path d="M${x} ${y}h1v1h-1z"/>`:'').join('')).join('')}</svg><span>${name}</span><small data-note="${id}"></small></button>`).join('');
function menuView(id){$('#mList').hidden=!!id;$$('#menu [data-view]').forEach(v=>v.hidden=v.dataset.view!=id);if(VIEWS[id])VIEWS[id]();if($('#menu').matches(':popover-open'))placeMenu()}
$('#menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go=='name'){$('#menu').hidePopover();askName()}else if(b.dataset.go){menuView(b.dataset.go);$('#menu section:not([hidden]) .mback').focus({focusVisible:false})}else if(b.className=='mback'){menuView();$('#mItems button').focus({focusVisible:false})}});
let menuBtn;document.addEventListener('click',e=>{const b=e.target.closest('.menub,.chip');if(b){menuBtn=b;menuView(b.className.includes('chip')?'watch':'')}},true);
const placeMenu=()=>{const b=menuBtn&&menuBtn.offsetWidth?menuBtn:$$('.menub').find(x=>x.offsetWidth);if(!b)return;const r=b.getBoundingClientRect(),m=$('#menu'),w=Math.min(330,document.documentElement.clientWidth-28);m.style.left=Math.max(14,Math.min(document.documentElement.clientWidth-w-14,r.right-w))+'px';m.style.top=Math.max(14,Math.min(innerHeight-m.offsetHeight-14,r.bottom+10))+'px'};
$('#menu').addEventListener('toggle',e=>{if(e.newState=='open')placeMenu()});addEventListener('resize',()=>{if($('#menu').matches(':popover-open'))placeMenu()});
addEventListener('storage',e=>{if(e.key==WKEY){readW();showW()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden)showW()});
readW();showW();
