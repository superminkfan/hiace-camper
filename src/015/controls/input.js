const pointers=new Map();
function tiltMin(){return mode==='climate'?-1.551:inBed()?-pi/2:secondary?-1.42:.025}
let prevTouch,when=0;
function zoom(f){goal.zoom=clamp(goal.zoom*f,.59,mode==='galley'?3.88:5.2);drawAgain()}
function moveBy(dx,dy){
 if(mode==="seats"||inBed())return;
 let px=mode==='climate'?climate9.unit:Math.max(state.depth/heightPx,state.span/widthPx)/state.zoom;
 goal.panX=clamp(goal.panX-dx*px,-3.6,3.6);goal.panY=clamp(goal.panY+dy*px,-2.36,2.36)}
function pinchData(){let [a,b]=Array.from(pointers.values());return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}}
canvas.addEventListener('pointerdown',e=>{
 if(e.button>2||fit.top)return;
 if(mode==='walk'){canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,len:0});return}
 spin(false);canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});when=performance.now();if(pointers.size===2)prevTouch=pinchData()
});
canvas.addEventListener('pointermove',e=>{
 let p=pointers.get(e.pointerId);if(!p)return;
 let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(mode==='walk'){
  p.len+=Math.hypot(dx,dy);let scale=clamp(5/widthPx,.0035,.009);
  wt.yaw-=dx*scale;wt.tilt=clamp(wt.tilt+dy*scale,-1.564,1.56);drawAgain();return
 }
 let now=performance.now(),dt=Math.max(9,now-when);when=now;
 if(pointers.size===2){let cur=pinchData();if(prevTouch.d>1)zoom(cur.d/prevTouch.d);
 moveBy(cur.x-prevTouch.x,cur.y-prevTouch.y);prevTouch=cur;vel=drift=0}
 else if(e.buttons===2||e.buttons===4||e.shiftKey){moveBy(dx,dy);vel=drift=0}
 else{let coeff=clamp(5.2/widthPx,.0046,.011)/Math.max(1,state.zoom*.47);
 goal.yaw-=dx*coeff;goal.tilt=clamp(goal.tilt+dy*coeff,tiltMin(),1.551);
 vel=clamp(-dx*coeff*490/dt,-2.85,2.85);drift=clamp(dy*coeff*390/dt,-1.74,1.74)}
 drawAgain()
});
function release(e){
 if(mode==='walk'&&!wt.travel&&e.type==='pointerup'&&pointers.get(e.pointerId)?.len<6){
  walkPick(e.clientX*2/widthPx-1,1-e.clientY*2/heightPx)?.fn()
 }
 pointers.delete(e.pointerId);if(performance.now()-when>78||prefs.matches)vel=drift=0;drawAgain()}
for(let k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,release);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();if(fit.top||specialMode())return;zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1)*(e.ctrlKey?.009:.0016),-.55,.55)))},{passive:false});
canvas.ondblclick=()=>{if(!specialMode())preset(mode,true)};
for(let name in views)$(name).onclick=()=>preset(name);
$('seats').onclick=()=>sit(activeSeat);
$('spin').onclick=()=>spin(!rotate);$('plus').onclick=()=>zoom(1.24);$('minus').onclick=()=>zoom(1/1.24);
$('home').onclick=()=>preset(mode,true);
if(!document.fullscreenEnabled){$('full').hidden=true;$('full').previousElementSibling.hidden=true}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
document.addEventListener('fullscreenchange',()=>{$('full').title=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран';$('full').setAttribute('aria-label',$('full').title);size()});
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.target.type==='number'&&e.key!=='Escape')return;
 if(e.key==='Escape'&&!$('awningPanel8').hidden){shadePanel8(false);e.preventDefault();return}
 if(e.key==='Escape'&&!$('dusk7').hidden){panel7(false);e.preventDefault();return}
 if(site7.edit){if(e.key==='Escape')editPlot7(false);return}
 if(mode==='climate'&&climate9.key(e)){e.preventDefault();return}
 if(e.key==='9'&&!specialMode()){if(mode==='climate'&&climate9.driving)$('climate10').click();preset('climate');e.preventDefault();return}
 if((e.target.matches('select,input')||mode!=='walk'&&e.target.closest('#dusk7,#bar7'))&&(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End'))return;
 if(key6(e)){e.preventDefault();return}
 if(specialMode())return;
 if(e.target.type==='range'&&(e.key.startsWith('Arrow')||['Home','End'].includes(e.key)))return;
 if(fit.open&&e.key==='Escape'){if(!$('curtainPanel').hidden)setPanel(false);else $('fitDone').click();return}
 if(fit.top&&(e.key.startsWith('Arrow')||['+','-','='].includes(e.key)))return;
 if((mode==='seats'||inBed())&&e.code==='KeyH'){cleanView(!document.body.classList.contains('clean'));e.preventDefault();return}
 let k=e.key;if(k==='Escape'){if(document.body.classList.contains('clean'))cleanView(false);else if(!$('curtainPanel').hidden)setPanel(false);else if(mode==='seats')preset('lounge');else if(secondary)preset(mode);return}if(k==='0'||k==='Home')preset(mode,true);else if(k==='+'||k==='=')zoom(1.18);else if(k==='-')zoom(1/1.18);
 else if(k==='6'){sit(activeSeat)}
 else if(inBed()&&e.code==='KeyU')viewUp()
 else if(inBed()&&(e.code==='BracketLeft'||e.code==='BracketRight'))shiftBerth(e.code==='BracketLeft'?-1:1);else if(mode==='seats'&&(e.code==='BracketLeft'||e.code==='BracketRight'))moveSeat(e.code==='BracketLeft'?-1:1);
 else if(k.startsWith('Arrow')){spin(false);goal.yaw+=(secondary?-1:1)*(k==='ArrowRight'?.153:k==='ArrowLeft'?-.153:0);goal.tilt=clamp(goal.tilt+(secondary?-1:1)*(k==='ArrowUp'?.116:k==='ArrowDown'?-.116:0),tiltMin(),1.551);drawAgain()}
 else if('12345'.includes(k)&&k.length===1)preset(Object.keys(views)[Number(k)-1]);else return;
 e.preventDefault()
});
addEventListener('resize',()=>{
 size();
 if(mode==='draft'&&(innerWidth<1000||innerHeight<550)){
  $('sheet6').classList.add('mini6');$('collapse6').textContent='+'
 }
});
canvas.addEventListener('webglcontextrestored',()=>{lastReflection="";renderer.shadowMap.needsUpdate=true;drawAgain()});
