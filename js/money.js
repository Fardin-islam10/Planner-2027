// Money: what you spend, today and this month
const taka=n=>'Tk '+n.toLocaleString('en-IN',{maximumFractionDigits:2});
function moneyView(){const m=OWN.money.filter(x=>x.d.slice(0,7)==isoNow.slice(0,7)),sum=l=>l.reduce((a,x)=>a+x.a,0);
 $('#spent').innerHTML=`<p><small>Today</small><b>${taka(sum(m.filter(x=>x.d==isoNow)))}</b></p><p><small>${M[now.getMonth()]}</small><b>${taka(sum(m))}</b></p>`;
 $('#spends').innerHTML=[...m].reverse().slice(0,40).map(x=>`<div><span>${esc(x.t)}<small>${x.d==isoNow?'Today':+x.d.slice(8)+' '+M[now.getMonth()].slice(0,3)}</small></span><b>${taka(x.a)}</b><button data-spend="${x.id}" aria-label="Delete ${esc(x.t)}, ${taka(x.a)}">Delete</button></div>`).join('')||'<p class="tiny">Nothing spent this month yet.</p>'}
$('#mform').addEventListener('submit',e=>{e.preventDefault();const f=e.target.elements,t=f.t.value.trim(),a=Math.round(+f.a.value*100)/100;if(!t){f.t.value='';f.t.reportValidity();return}if(!(a>0))return;
 OWN.money.push({id:newId(),d:isoNow,t,a});save();e.target.reset();f.t.focus();moneyView()});
$('#spends').addEventListener('click',e=>{const b=e.target.closest('[data-spend]');if(!b)return;const i=OWN.money.findIndex(x=>x.id==b.dataset.spend),x=OWN.money.splice(i,1)[0];save();moneyView();$('#mform').elements.t.focus();toast('Deleted this expense.',()=>{OWN.money.splice(i,0,x);save();moneyView()})});
VIEWS.money=moneyView;
