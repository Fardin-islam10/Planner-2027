// Ticks, the theme button and starting the planner. It loads last.
// another tab changed something: show the newest version here
addEventListener('storage',e=>{if(e.key==KEY&&!dlg.open)location.reload()});
document.addEventListener('change',e=>{const s=e.target.dataset;if(!s.r)return;const [o,k]=R[s.r];o[k]=e.target.checked?1:0;if(s.g)$('#bar'+s.g).style.setProperty('--w',pct(OWN.goals[s.g].steps)+'%');save();$$('[data-ot]').forEach(i=>i.className='mine '+(OWN.tasks.find(t=>t.id==i.dataset.ot).d?'y':''));});
function theme(b){const h=document.documentElement,set=()=>{h.dataset.theme=h.dataset.theme=='dark'?'light':'dark';paint();barColour();try{localStorage.setItem('my-planner-2027-theme',h.dataset.theme)}catch(e){}};
 if(!document.startViewTransition||calm)return set();const r=b.getBoundingClientRect(),x=r.left+22,y=r.top+22;h.classList.add('th');
 const v=document.startViewTransition(set);v.ready.then(()=>h.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`]},{duration:600,easing:'cubic-bezier(.6,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});v.finished.finally(()=>h.classList.remove('th'))}


paint();layout();draw();document.fonts.ready.then(()=>{if(cur())draw()});
drawMoodKey();if(OWN.name==null)askName();
// a planner left open overnight moves to the new day when you come back to it
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!q&&!dlg.open&&new Date().toDateString()!=now.toDateString())location.reload()});
