// The box for a new semester, and for changing its dates
function termBox(t,fresh){const old=OWN.terms[OWN.terms.length-1],loose=!OWN.terms.length&&OWN.classes.length,from=t?t.from:fresh&&old?Math.min(365,Math.max(old.to+1,TODAY)):TODAY,to=t?t.to:Math.min(365,from+119);work={kind:'semester',t,fresh};
 dlg.innerHTML=`<h2 id="dt">${t?'Change this semester':fresh?'New semester':'Set semester dates'}</h2><div class="fd"><span id="l-sn">Name</span><input id="sn" maxlength="40" autocomplete="off" value="${esc(t?t.name:`Semester ${OWN.terms.length+(fresh&&loose?2:1)}`)}" aria-labelledby="l-sn"></div>
 <div class="fd"><span id="l-sf">First day of class</span><input id="sf" type="date" min="2027-01-01" max="2027-12-31" value="${iso(from)}" aria-labelledby="l-sf"></div><div class="fd"><span id="l-st">Last day of class</span><input id="st2" type="date" min="2027-01-01" max="2027-12-31" value="${iso(to)}" aria-labelledby="l-st"></div>
 ${fresh?`<p class="warn">${OWN.classes.length?'Your old classes stop when the new semester starts. They stay on the old days. ':''}${loose?'If it starts on 1 January, they are removed. ':''}Next, you add your new routine.</p>`:''}<p class="bad" id="sbad" role="alert" hidden></p>
 <div class="acts"><button type="button" class="ok" data-sem="save">${fresh?'Next':'Save'}</button><button type="button" class="add" data-dl="cancel">Cancel</button>${t?'<button type="button" class="add del" data-sem="delete">Delete semester</button>':''}</div>`;dlg.showModal();$('#sn').focus();$('#sn').select()}
const keepTerms=()=>JSON.stringify([OWN.terms,OWN.classes]),undoTerms=s=>()=>{[OWN.terms,OWN.classes]=JSON.parse(s);seeTerm=null;refresh()};
function saveTerm(){const bad=(m,i)=>{const p=$('#sbad');p.textContent=m;p.hidden=false;$(i).focus()},{t,fresh}=work,name=$('#sn').value.trim(),a=$('#sf').value,b=$('#st2').value;
 if(!name)return bad('Give this semester a name.','#sn');if(!/^2027-/.test(a))return bad('Choose a first day in 2027.','#sf');if(!/^2027-/.test(b))return bad('Choose a last day in 2027.','#st2');const from=fromIso(a),to=fromIso(b);if(to<=from)return bad('The last day must be after the first day.','#st2');
 const hit=OWN.terms.find(x=>x!=t&&x.from>=from&&x.from<=to);if(hit)return bad(`These dates run into ${hit.name}, which starts on ${nice(hit.from)}.`,'#st2');
 const before=keepTerms(),me=t||{id:newId()};Object.assign(me,{name,from,to});
 // the semester before stops the day before this one starts
 OWN.terms.forEach(x=>{if(x!=me&&x.from<from&&x.to>=from)x.to=from-1});
 if(!t){if(fresh&&!OWN.terms.length&&OWN.classes.length){if(from>1){const o={id:newId(),name:'Semester 1',from:1,to:from-1};OWN.classes.forEach(c=>c.term=o.id);OWN.terms.push(o)}else OWN.classes.length=0}else if(!OWN.terms.length)OWN.classes.forEach(c=>c.term=me.id);OWN.terms.push(me)}
 tidyTerms();seeTerm=me.id;refresh();
 if(fresh){pictureBox('','',`Add the classes for ${esc(name)}.`);dlg.addEventListener('close',()=>{if(!termClasses(me).length)toast(`${name} added, with no classes yet.`,undoTerms(before))},{once:true});return}
 dlg.close();toast(`Saved. Classes show from ${short(from)} to ${short(to)}.`,undoTerms(before))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sem]');if(!b)return;const s=b.dataset.sem,t=OWN.terms.find(x=>x.id==b.dataset.key);if(s=='new')termBox(null,true);else if(s=='edit')termBox(t||null,false);else if(s=='see'){seeTerm=t.id;draw();slide(20)}else if(s=='save')saveTerm();
 else if(s=='delete'){const before=keepTerms(),x=work.t;OWN.classes=OWN.classes.filter(c=>c.term!=x.id);OWN.terms.splice(OWN.terms.indexOf(x),1);tidyTerms();seeTerm=null;dlg.close();refresh();toast(`Deleted ${x.name} and its classes.`,undoTerms(before))}});
dlg.addEventListener('keydown',e=>{if(e.key=='Enter'&&work?.kind=='semester'&&e.target.matches('input')){e.preventDefault();saveTerm()}});
