// The mood of each day. A chosen mood colours that day's pixel in the big 2027.
const MOODS=[['Great','#ffd23e'],['Good','#6fd66a'],['Okay','#35b9e0'],['Tired','#a884ff'],['Bad','#ff5468']];
const moodRow=n=>`<div class="moods" role="group" aria-label="Mood for ${nice(n)}">${MOODS.map(([t,c],i)=>`<button data-mood="${i+1}" data-moodday="${n}" aria-pressed="${OWN.mood[n]==i+1}" style="--mc:${c}"><i></i>${t}</button>`).join('')}</div>`;
const moodCount=()=>MOODS.map(([t,c],i)=>[t,c,Object.values(OWN.mood).filter(v=>v==i+1).length]);
const moodKey=()=>moodCount().filter(m=>m[2]).map(([t,c,k])=>`<span style="--mc:${c}"><i></i>${t} ${k}</span>`).join('');
function drawMoodKey(){const t=moodKey();$('#moodKey').hidden=!t;$('#moodKey').innerHTML=t}
function moodView(){$('#mood').innerHTML=REAL?`<p>How was today?</p>${moodRow(REAL)}<div class="mkey">${moodKey()}</div><p class="tiny">Open any past day to change its mood. Each mood colours one pixel of your year.</p>`:`<p>${togo>0?'You can pick your first mood on 1 January 2027.':'2027 is over. Open a day to see its mood.'}</p>`}
function setMood(n,v){if(OWN.mood[n]==v)delete OWN.mood[n];else OWN.mood[n]=v;save();drawMoodKey();draw();if(!$('#menu [data-view=mood]').hidden)moodView();wake()}
