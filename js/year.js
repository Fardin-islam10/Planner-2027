// The big 2027 on the home page
// 2027 drawn with 365 dots, in date order from left to right
const cv=$('#cv'),cx=cv.getContext('2d');let P=[],rad=4,ink,W,H,ptr=null,hot=-1,raf=0,t0=0;
function paint(){ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()}
function layout(){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;const fresh=!P.length,q=devicePixelRatio||1;W=w;H=h;cv.width=w*q;cv.height=h*q;cx.setTransform(q,0,0,q,0,0);
 const o=document.createElement('canvas');o.width=w;o.height=h;const c=o.getContext('2d',{willReadFrequently:true});let z=h*1.3;const font=()=>c.font=`700 ${z}px "Segoe UI","Onest",Arial,sans-serif`;
 font();z*=Math.min(1,(w-14)/c.measureText('2027').width);font();const m=c.measureText('2027');c.fillText('2027',(w-m.width)/2,(h+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
 const a=c.getImageData(0,0,w,h).data;let pts=[],s=0,best=null;
 // find the dot spacing that fits the digits with exactly 365 dots
 const grid=(g,ox,oy)=>{const r=[];for(let y=oy*g;y<h;y+=g)for(let x=ox*g;x<w;x+=g)if(a[((y|0)*w+(x|0))*4+3]>120)r.push([x,y]);return r};
 for(let g=w/20;g>2&&!(best&&best.length==365)&&!(best&&g<s-1.5);g-=.05)for(let k=0;k<16;k++){const r=grid(g,(k%4)/4+.1,(k>>2)/4+.1);if(r.length>=365&&(!best||r.length<best.length)){best=r;s=g}}
 pts=best;while(pts.length>365)pts.splice(Math.floor(pts.length/2),1);
 pts.sort((p,q)=>Math.round(p[0]/s*2)-Math.round(q[0]/s*2)||p[1]-q[1]);rad=s*.38;
 P=pts.map(([x,y],i)=>{const o=P[i]||{x:calm?x:Math.random()*w,y:calm?y:h*1.1+Math.random()*h*.6,vx:0,vy:0,k:1};o.hx=x;o.hy=y;o.m=dt(i+1).getMonth();return o});if(fresh)t0=performance.now()}
function frame(t){raf=0;if($('#home').hidden)return;cx.clearRect(0,0,W,H);
 for(let i=0;i<P.length;i++){const p=P[i],go=t-t0>i*1.6;if(go){p.vx=(p.vx+(p.hx-p.x)*.05)*.8;p.vy=(p.vy+(p.hy-p.y)*.05)*.8;p.x+=p.vx;p.y+=p.vy}
  const d=ptr?Math.hypot(ptr[0]-p.hx,ptr[1]-p.hy):999,want=1+Math.max(0,1-d/52)*.75;p.k+=(want-p.k)*.22;
  const same=hot>=0&&P[hot].m==p.m,isT=i+1==REAL,md=MOODS[OWN.mood[i+1]-1];
  cx.globalAlpha=isT||same||md?1:in27&&i+1<TODAY?.3:hot>=0?.45:.92;cx.fillStyle=md?md[1]:isT?'#ff7a59':same?'#4d86ff':ink;
  const z=Math.round(rad*2.15*(isT?1.2:1)*p.k),e=calm?0:Math.round(Math.sin(t/900+p.hx/60)*1.4);cx.fillRect(Math.round(p.x-z/2),Math.round(p.y-z/2)+e,z,z)}
 if(!calm)raf=requestAnimationFrame(frame)}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
function near(e){const r=cv.getBoundingClientRect();ptr=[e.clientX-r.left,e.clientY-r.top];let b=-1,m=20;P.forEach((p,i)=>{const d=Math.hypot(ptr[0]-p.hx,ptr[1]-p.hy);if(d<m){m=d;b=i}});hot=b;
 const tip=$('#tip');tip.style.opacity=b<0?0:1;if(b>=0){tip.textContent=nice(b+1)+(OWN.mood[b+1]?', '+MOODS[OWN.mood[b+1]-1][0]:'');const x=Math.max(0,Math.min(W-tip.offsetWidth,P[b].hx-tip.offsetWidth/2));tip.style.transform=`translate(${x}px,${P[b].hy-50}px)`}cv.style.cursor=b<0?'default':'pointer';wake()}
cv.onpointermove=near;cv.onpointerleave=()=>{ptr=null;hot=-1;$('#tip').style.opacity=0;wake()};
cv.onclick=e=>{near(e);if(hot>=0){day=hot+1;hot=-1;ptr=null;$('#tip').style.opacity=0;location.hash='daily'}};
new ResizeObserver(()=>{layout();wake()}).observe(cv);
