// Opening and closing folders, and what the buttons do
// moving between folders
let last;const cur=()=>F.find(x=>x[0]==location.hash.slice(1));
function draw(){const f=cur();R=[];$('#home').hidden=!!f;$('#open').hidden=!f;
 if(f){last=f[0];$('#open').style.setProperty('--c',f[3]);document.body.style.setProperty('--pg',f[3]);$('#st').textContent=f[1];$('#sheet').innerHTML=f[5]();
  const p=$('#pill');p.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.id==f[0]));
  const b=p.querySelector('[aria-current]');$('.ind').style.width=b.offsetWidth+'px';$('.ind').style.transform=`translateX(${b.offsetLeft}px)`;p.scrollTo({left:b.offsetLeft-90,behavior:calm?'auto':'smooth'})}
 else{drawGrid();$$('.f').forEach(b=>b.style.animation='none');if(last){const b=$(`.f[data-id=${last}]`);b.style.viewTransitionName='folder';b.focus({focusVisible:false,preventScroll:true})}wake()}barColour()}
// the phone's own top bar takes the colour of the page
const barDot=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true});
function barColour(){setTimeout(()=>{barDot.fillStyle=getComputedStyle(document.body).backgroundColor;barDot.fillRect(0,0,1,1);$('meta[name=theme-color]').content='#'+[...barDot.getImageData(0,0,1,1).data].slice(0,3).map(v=>v.toString(16).padStart(2,0)).join('')},400)}
function slide(x){if(!calm)$('#sheet').firstElementChild.parentNode.animate([{transform:`translateX(${x}px)`,opacity:.4},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.2,1)'})}
addEventListener('hashchange',()=>{if(location.hash=='#weekly'&&!keepWk)wk=wkOf(TODAY);keepWk=false;const f=cur(),fromHome=!$('#home').hidden;
 if(f&&!fromHome){draw();slide(0);return}
 $$('.f').forEach(b=>b.style.viewTransitionName=f&&b.dataset.id==f[0]?'folder':'');
 const go=()=>{draw();if(f)scrollTo(0,0)};document.startViewTransition&&!calm?document.startViewTransition(go):go()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
 if('id' in s)location.hash=s.id;else if(s.w){wk+=+s.w;draw();slide(40*s.w)}else if(s.m){month+=+s.m;draw();slide(40*s.m)}else if(s.d){day+=+s.d;draw();slide(40*s.d)}
 else if(s.open){month=+s.open;location.hash='monthly'}else if(s.gow){wk=+s.gow;keepWk=true;location.hash='weekly'}else if(s.day){day=+s.day;if(location.hash=='#daily'){draw();slide(20)}else location.hash='daily'}
 else if(s.hw){hw+=+s.hw;draw();slide(40*s.hw)}
 else if(s.act=='add')editor(s.kind,null,+s.on||0);else if(s.act=='edit')editor(s.kind,listOf(s.kind).find(x=>x.id==s.key));
 else if(s.mood)setMood(+s.moodday,+s.mood);
 else if(s.act=='backup')backup();else if(s.act=='restore')$('#bkFile').click();
 else if(b.className=='theme')theme(b)});
