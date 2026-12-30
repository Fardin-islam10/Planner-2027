// The focus timer: 25 minutes of work, then a 5 minute break. It stores when it ends, so it stays right after a reload.
const FKEY=KEY+'-focus',FLEN={focus:1500,break:300},isoNow=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,0)}-${String(now.getDate()).padStart(2,0)}`;
let FO={mode:'focus',end:0,left:FLEN.focus,day:isoNow,done:0},fTimer=0,fSound=null;const pageTitle=document.title;
const readF=()=>{try{const f=JSON.parse(localStorage.getItem(FKEY)||'{}'),mode=f.mode=='break'?'break':'focus';FO={mode,end:+f.end||0,left:Math.min(FLEN[mode],Math.max(1,+f.left||FLEN[mode])),day:isoNow,done:f.day==isoNow?+f.done||0:0}}catch(e){}},saveF=()=>{try{localStorage.setItem(FKEY,JSON.stringify(FO))}catch(e){}};
// the sound is booked when you press Start, so it is on time even when another tab is open
function bookSound(on){if(fSound){fSound.close();fSound=null}if(!on)return;try{const a=fSound=new AudioContext(),wait=(FO.end-Date.now())/1000;
 for(const at of FO.mode=='focus'?[wait,wait+FLEN.break]:[wait])[0,.25,.5].forEach(x=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at+x;o.type='square';o.frequency.value=x==.5?880:660;g.gain.value=.06;o.connect(g).connect(a.destination);o.start(t);o.stop(t+.16)})}catch(e){}}
function stepF(){ // move on when the time is over; more than one step can have passed while the planner was closed
 while(FO.end&&FO.end<=Date.now()){const late=Date.now()-FO.end>60000;
  if(FO.mode=='focus'){FO.done++;FO.mode='break';FO.end+=FLEN.break*1000;FO.left=FLEN.break;if(!late)toast('Focus session done. Take a 5 minute break.')}
  else{FO.mode='focus';FO.end=0;FO.left=FLEN.focus;if(!late)toast('Break is over. Start again when you are ready.')}saveF()}}
function showF(){stepF();const run=!!FO.end,s=run?Math.ceil((FO.end-Date.now())/1000):FO.left,all=FLEN[FO.mode],text=`${String(Math.floor(s/60)).padStart(2,0)}:${String(s%60).padStart(2,0)}`,held=!run&&s<all;
 $('.ft').textContent=text;$('.fmode').textContent=FO.mode=='break'?'Break':'Focus';$('.fgo').textContent=run?'Pause':held?'Continue':'Start';$('.fskip').textContent=FO.mode=='break'?'Skip break':'Reset';$('.fskip').disabled=FO.mode=='focus'&&!run&&!held;
 $('.fdone').textContent=FO.done?`${FO.done} ${FO.done==1?'session':'sessions'} today`:'No sessions yet today';const k=Math.floor((all-s)/all*60);[...$('.fring').children].forEach((i,n)=>i.className=n<k?'y':'');
 const n=$('#mItems [data-note=focus]');if(n)n.textContent=run||held?text:'';document.title=run?`${text} ${FO.mode=='break'?'Break':'Focus'}`:pageTitle;clearTimeout(fTimer);if(run)fTimer=setTimeout(showF,(FO.end-Date.now())%1000+5)}
$('.fgo').onclick=()=>{if(FO.end){FO.left=Math.max(1,Math.ceil((FO.end-Date.now())/1000));FO.end=0;bookSound(false)}else{FO.end=Date.now()+FO.left*1000;bookSound(true)}saveF();showF()};
$('.fskip').onclick=()=>{FO.mode='focus';FO.end=0;FO.left=FLEN.focus;bookSound(false);saveF();showF()};
VIEWS.focus=showF;addEventListener('storage',e=>{if(e.key==FKEY){readF();showF()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden)showF()});
readF();showF();
