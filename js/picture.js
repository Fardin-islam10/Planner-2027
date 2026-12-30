// Add classes from a picture. The picture is read inside the browser and is not uploaded.
// The reader is Tesseract.js, a free tool. It downloads once, so the first time needs internet.
const READER='https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js',READER_HASH='sha384-2BQ3U3OdKOb0Uczxqr41I9UvZkzr4V9Hv8uSzMMZAlmhsFClvdZX5wi5fDCzG+tM';
const ASK_AI=`Read the class routine in this picture. Answer with one line for each class and nothing else, in this form:
Day | start | end | class name | room
Use the 24 hour clock. If a class is on two days, write two lines. If something is missing, leave it empty.
Example: Sunday | 08:00 | 09:30 | Physics | 204`;

// ---- finding classes in text
const DAY='(?:sat|sun|mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri)(?:ur|nes)?(?:day)?s?',CLOCK='(\\d{1,2})\\s*[:.;]\\s*(\\d{1,2})\\s*([ap]\\s*\\.?\\s*m\\b\\.?)?';
const dayNo=t=>['mon','tue','wed','thu','fri','sat','sun'].indexOf(t.toLowerCase().slice(0,3)),two=n=>String(n).padStart(2,0);
const clock=(h,m,ap)=>{h=+h;m=+m;if(ap)h=/^p/i.test(ap)?(h<12?h+12:h):h==12?0:h;return h<24&&m<60?h*60+m:null};
// "8:0 - 10:0" and "12:40 PM - 3:0 PM" become minutes; without AM or PM, a class that would end before it starts, or start before 7, is in the afternoon
function times(a,b){let s=a&&clock(...a),e=b&&clock(...b);if(s!=null&&!a[2]&&s<420&&s>0)s+=720;if(e!=null&&!b[2]&&s!=null&&e<=s&&e+720>s&&e<720)e+=720;return [s,e].map(x=>x==null?'':`${two(Math.floor(x/60))}:${two(x%60)}`)}
function niceName(t){t=t.replace(/^[^\p{L}\p{N}]+/u,'').replace(/\s+/g,' ').trim();let sec='';t=t.replace(/\s*[[({|]\s*([A-Z][A-Z0-9]?)\s*[\])}|Il1J]{0,3}\s*$|\s+[[({|Il1]{0,2}([A-Za-z])\s*[\])}|]{1,3}\s*$/,(_,x,y)=>{sec=` (${(x||y).toUpperCase()})`;return ''});
 if(t.length>3&&t==t.toUpperCase())t=t.split(' ').map((w,i)=>/^[IVX]+$/.test(w)||w.length<5&&!/[AEIOUY]/.test(w)?w:i&&/^(OF|AND|TO|IN|FOR|THE|ON|WITH)$/.test(w)?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join(' ');
 return (t.replace(/[\s,:;-]+$/,'')+sec).slice(0,140)}
function findClasses(text){const L=text.replace(/(\d\s*[:.;]\s*)[oO]\b/g,'$10').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),out=[];
 const portal=new RegExp(`\\b(${DAY})\\W*${CLOCK}\\s*(?:-|–|—|~|to)+\\s*(?:${DAY})?\\W*${CLOCK}(.*)$`,'i'),skip=/^(today|tomorrow|no class|class schedule|class routine|time\b|room\b|\d{1,2}\W[a-z]{3,9}\W\d{4})/i;
 L.forEach((l,i)=>{
  if(l.split('|').length>3){const c=l.replace(/^\||\|$/g,'').split('|').map(x=>x.trim()),days=c[0].match(new RegExp(DAY,'gi'));if(!days||!c[3])return;const t=x=>{const m=(x||'').match(new RegExp(CLOCK,'i'));return m?m.slice(1,4):null},[start,end]=times(t(c[1]),t(c[2]));
   days.forEach(d=>out.push({name:niceName(c[3]),day:dayNo(d),start,end,room:(c[4]||'').slice(0,40)}));return}
  const m=l.match(portal);if(!m)return;const before=l.slice(0,m.index).replace(/\btime\b\W*$/i,'').trim();let name=before.length>2?before:'';
  for(let k=i-1;!name&&k>=0&&k>i-4;k--){if(portal.test(L[k]))break;if(!skip.test(L[k])&&/\p{L}{2}/u.test(L[k]))name=L[k]}
  let room=(m[8]||'').match(/room\W*([\p{L}\p{N}][\p{L}\p{N}-]*)/iu);if(!room&&L[i+1]&&/^room/i.test(L[i+1]))room=L[i+1].match(/room\W*([\p{L}\p{N}][\p{L}\p{N}-]*)/iu);
  const [start,end]=times(m.slice(2,5),m.slice(5,8));out.push({name:niceName(name),day:dayNo(m[1]),start,end,room:room?room[1]:''})});
 // a blurred section letter is taken from the same class on another day
 const clean=[...new Set(out.map(c=>c.name).filter(n=>/ \(\w+\)$/.test(n)))];out.forEach(c=>{if(/ \(\w+\)$/.test(c.name))return;const m=clean.filter(n=>{const b=n.replace(/ \(\w+\)$/,'');const x=c.name.toLowerCase(),y=b.toLowerCase();return x==y||x.startsWith(y+' ')&&x.length-y.length<=4});if(m.length==1)c.name=m[0]});
 // the same class at the same time in the same room on several days is one class
 const all=[];out.forEach(c=>{const s=all.find(x=>x.name==c.name&&x.start==c.start&&x.end==c.end&&x.room==c.room);if(!s)all.push({...c,days:[c.day]});else if(!s.days.includes(c.day))s.days.push(c.day)});
 return all.map(({day,...c})=>({...c,days:c.days.sort()}))}

// ---- reading the picture
let reading=null;
const loadReader=()=>window.Tesseract?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=READER;s.integrity=READER_HASH;s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{s.remove();no(Error('offline'))};document.head.append(s)});
// bigger, grey and with strong contrast; a dark picture is turned to dark text on white
async function cleanPicture(file){const b=await createImageBitmap(file),z=Math.min(3,Math.max(1,1800/b.width),Math.sqrt(16e6/(b.width*b.height))),c=document.createElement('canvas');c.width=Math.round(b.width*z);c.height=Math.round(b.height*z);const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);
 const im=x.getImageData(0,0,c.width,c.height),d=im.data;let sum=0;for(let i=0;i<d.length;i+=4){const g=Math.min(d[i],d[i+1],d[i+2])*.6+(d[i]+d[i+1]+d[i+2])/3*.4;d[i]=g;sum+=g}
 const dark=sum/(d.length/4)<110;for(let i=0;i<d.length;i+=4){const g=dark?255-d[i]:d[i],v=Math.max(0,Math.min(255,(g-90)*1.55));d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}x.putImageData(im,0,0);return c}
async function readPicture(file,say,live){const go=()=>{if(!live())throw Error('cancelled')};await loadReader();go();const w=await Tesseract.createWorker('eng',1,{logger:m=>say(m.status=='recognizing text'?`Reading the picture, ${Math.round(m.progress*100)}%`:'Getting the reader ready')});
 let ended=false;try{go();await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});const c=await cleanPicture(file);go();reading={stop(){ended=true;w.terminate()}};return (await w.recognize(c)).data.text}finally{reading=null;if(!ended)w.terminate()}}

// ---- the box: choose, read, check, save
function pictureBox(note='',text='',hello=''){work={kind:'picture'};dlg.innerHTML=`<h2 id="dt">Add classes from a picture</h2>${note?`<p class="bad" role="alert">${note}</p>`:''}${hello?`<p class="hello">${hello}</p>`:''}<p>Choose a clear screenshot of your class list. You check everything before it is saved.</p>
 <div class="acts"><button type="button" class="ok" data-pic="choose">Choose a picture</button><button type="button" class="add" data-dl="cancel">Cancel</button></div><p class="warn">The picture is read in this browser and is not uploaded. The first time needs internet.</p>
 <div class="or"><h3>Or paste the text</h3><p class="warn">Copy your class list from your university website and paste it here. For a table or a photo, give the picture to ChatGPT or Claude with our message, then paste the answer.</p>
 <textarea rows="4" id="ptext" aria-label="Class list text" placeholder="Paste here">${esc(text)}</textarea><div class="acts"><button type="button" class="add" data-pic="text">Find my classes</button><button type="button" class="add" data-pic="copy">Copy the message</button></div></div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.querySelector('.ok').focus()}
async function takePicture(file){if(!file||!/^image\//.test(file.type))return pictureBox('That file is not a picture. Choose a PNG or JPG.');const mine=work={kind:'picture'};
 dlg.innerHTML='<h2 id="dt">Reading your routine</h2><p id="psay" role="status">Getting the reader ready</p><div class="acts"><button type="button" class="add" data-dl="cancel">Cancel</button></div>';if(!dlg.open)dlg.showModal();
 let text;try{text=await readPicture(file,t=>{const p=$('#psay');if(p&&work==mine)p.textContent=t},()=>work==mine&&dlg.open)}catch(e){if(work==mine&&dlg.open)pictureBox(e.message=='offline'?'The reader could not download. Check your internet, or paste the text below.':'This picture could not be read. Try a clearer screenshot, or paste the text below.');return}
 if(work!=mine||!dlg.open)return;const l=findClasses(text);l.length?checkBox(l):pictureBox('No classes were found in this picture. Try a clearer screenshot, or use the message below.')}
const oddTime=c=>!c.start||!c.end||c.end<=c.start;
function checkBox(list){work={kind:'picture',list};const mine=termClasses(viewTerm()),have=c=>mine.some(o=>o.name==c.name&&o.start==c.start&&o.days.join()==c.days.join()),odd=list.filter(c=>oddTime(c)||!c.name).length;
 dlg.innerHTML=`<h2 id="dt">Found ${plural(list.length,'class')}</h2><p>Check them against your picture. Change anything that is wrong.</p>${odd?`<p class="bad">${odd==1?'1 class needs':odd+' classes need'} a look. Its box is red.</p>`:''}
 <div class="found">${list.map((c,i)=>`<fieldset data-i="${i}" class="${oddTime(c)||!c.name?'odd':''}"><label class="use"><input type="checkbox" name="use" ${have(c)?'':'checked'}><span>${have(c)?'Already added':'Add this class'}</span></label><input name="name" maxlength="140" value="${esc(c.name)}" aria-label="Class name">
 <div class="dys">${D.map((d,k)=>`<label><input type="checkbox" name="day" value="${k}" ${c.days.includes(k)?'checked':''}><span>${d.slice(0,3)}</span></label>`).join('')}</div><div class="tr"><input name="start" type="time" value="${c.start}" aria-label="Starts"><input name="end" type="time" value="${c.end}" aria-label="Ends"><input name="room" maxlength="40" value="${esc(c.room)}" placeholder="Room" aria-label="Room"></div></fieldset>`).join('')}</div>
 ${mine.length?`<label class="swap"><input type="checkbox" id="swap"><span>Remove my ${mine.length+(mine.length==1?' old class':' old classes')}${viewTerm()?' from '+esc(viewTerm().name):''} first</span></label>`:''}<p class="bad" id="pbad" role="alert" hidden></p><div class="acts"><button type="button" class="ok" data-pic="save">Save classes</button><button type="button" class="add" data-pic="again">Choose another picture</button><button type="button" class="add" data-dl="cancel">Cancel</button></div>`;dlg.scrollTop=0;dlg.querySelector('[data-pic=save]').focus({preventScroll:true})}
function saveFound(){const l=[];for(const f of dlg.querySelectorAll('.found fieldset')){const g=n=>f.querySelector(`[name=${n}]`);if(!g('use').checked)continue;const c={id:newId(),name:g('name').value.trim(),days:[...f.querySelectorAll('[name=day]:checked')].map(x=>+x.value),start:g('start').value,end:g('end').value,room:g('room').value.trim()};
  if(!c.name||!c.days.length){const p=$('#pbad');p.textContent=`${c.name||'One class'} needs ${c.name?'a day':'a name'}.`;p.hidden=false;g(c.name?'day':'name').focus();return}l.push(c)}
 const before=JSON.stringify(OWN.classes),swap=$('#swap')?.checked;if(!l.length&&!swap){dlg.close();return}const t=viewTerm();if(t)l.forEach(c=>c.term=t.id);if(swap)OWN.classes=OWN.classes.filter(c=>t&&c.term!=t.id);OWN.classes.push(...l);dlg.close();refresh();toast(`Added ${plural(l.length,'class')}.`,()=>{OWN.classes=JSON.parse(before);refresh()})}
const picFile=document.createElement('input');picFile.type='file';picFile.accept='image/*';picFile.id='picFile';picFile.hidden=true;document.body.append(picFile);picFile.onchange=()=>{const f=picFile.files[0];picFile.value='';if(f)takePicture(f)};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pic]');if(!b)return;const p=b.dataset.pic;if(p=='open')pictureBox();else if(p=='choose'||p=='again')picFile.click();else if(p=='save')saveFound();
 else if(p=='text'){const t=$('#ptext').value,l=findClasses(t);l.length?checkBox(l):pictureBox(t.trim()?'No classes were found in this text. Use the message below with ChatGPT or Claude, then paste the answer.':'Paste your class list first.',t)}
 else if(p=='copy'){try{await navigator.clipboard.writeText(ASK_AI);b.textContent='Copied'}catch(x){$('#ptext').value=ASK_AI;$('#ptext').select();b.textContent=document.execCommand('copy')?'Copied':'Copy it from the box';if(b.textContent=='Copied')$('#ptext').value=''}}});
dlg.addEventListener('close',()=>{if(reading)reading.stop()});
// a screenshot can also be pasted straight into the box
dlg.addEventListener('paste',e=>{if(work?.kind!='picture')return;const f=[...e.clipboardData.files].find(x=>/^image\//.test(x.type));if(f){e.preventDefault();takePicture(f)}});
