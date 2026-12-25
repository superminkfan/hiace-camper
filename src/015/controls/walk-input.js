function walkPick(x=0,y=0){
 const ray=new T.Raycaster();ray.setFromCamera({x,y},camera);
 const dir=ray.ray,start=wt.p;
 let action=null,limit=3.12;
 function target(point,title,fn){
  if(!point)return;
  const d=point.distanceTo(start);if(d<.042||d>=limit)return;
  limit=d;action={title,fn}
 }
 function cube(x,y,z,w,h,d,title,fn){
  const half=V(w,h,d).multiplyScalar(.5);
  target(dir.intersectBox(new T.Box3(V(x,y,z).sub(half),V(x,y,z).add(half)),V()),title,fn)
 }
 const near=abs(start.x)<.81&&start.z<2.35&&start.z> -2.396;
 for(let id in hinges){
  if(lockers[id]&&!near&&!(start.z< -2.315&&wt.open.hatch))continue;
  let g=lockers[id]?.g||({slide:door,hatch:gate,driver:cabDoors[-1],passenger:cabDoors[1]})[id];
  const hit=ray.intersectObject(g,true)[0];
  target(hit?.point,(wt.open[id]?'Закрыть · ':'Открыть · ')+hinges[id],()=>flip6(id))
 }
 if(near||start.x>0&&wt.open.slide&&abs(start.z)<.65||start.z< -2.315&&wt.open.hatch){
  if(near){
   cube(0,2.281,-.547,.366,.107,.232,wt.light?'Погасить свет':'Включить свет',toggleLight6);
   for(const tr of tracks){
    const hit=ray.intersectObject(tr.cloth,false)[0];
    target(hit?.point,'Шторки · '+tr.name,()=>{
     $(tr.zone).value=+$(tr.zone).value>50?0:100;updateDrapes()
    })
   }
  }
  if(wt.baby)cube(-.467,1.232,-.45,.435,.6,.698,'Автолюлька № 7',()=>$('babyBtn').click());
  if(!wt.lower&&wt.table)cube(-.19,1.175,0,.81,.106,.54,'Убрать стол',setDining);
  if(wt.pose==='free'||wt.pose==='sit'){
   places.forEach(([name,,[x]],i)=>{
    if(i===wt.seat||wt.lower&&i>1||wt.baby&&i===6)return;
    cube(x,1.149,i<2?1.459:i<5?.692:-.692,i<2?.49:.445,.574,.509,'Сесть · № '+(i+1)+' '+name,()=>seating6(i))
   });
   for(let i=0;i<4;i++)if(i<2?wt.upper:wt.lower)cube(baseX[i],i<2?1.7:.856,0,i<2?.686:.463,.133,1.98,bedNames[i],()=>climb6(i));
   if(!wt.upper)for(let s of both)cube(s*.614,2.087,-.099,.244,.391,1.981,'Подняться на полку',()=>climb6(s>0?0:1))
  }
 }
 if(!near&&start.x>.8){
  cube(.864,2.158,tent.z,.142,.19,tent.length,site7.canopy?'Свернуть маркизу':'Развернуть маркизу',toggleShade8)
 }
 if(!near&&canopy.visible){
  const pos=endBar.position;
  cube(pos.x,pos.y-.069,pos.z,.14,.275,3.124,'Свет под маркизой',()=>$('awning7').click())
 }
 if(!near)for(let s of both)if(s*start.x>.8&&wt.open[s<0?'driver':'passenger'])cube(.42*s,1.12,1.51,.52,.685,.556,'Сесть в кабину',()=>seating6(s<0?0:1));
 if(wt.open.shutter&&wt.open.hatch&&start.z< -2.37)cube(-.51,1.331,-2.36,.349,1.49,.045,'Закрыть · Жалюзи шкафа',()=>flip6('shutter'));
 if(wt.open.hatch)target(ray.intersectObject(leaf,true)[0]?.point,wt.flap?'Сложить столик':'Разложить столик',flap6);
 return action
}
function drawWalk(){
 const a=wt.amount;
 unfold(a.hatch,wt.reach,options.ground,a.slide);setLeaf(wt.flap?clamp((a.hatch-.8)*5):0);
 for(let s of both)cabDoors[s].parent.rotation.y=-s*1.138*a[s===1?'passenger':'driver'];
 for(let [k,{g,angle}] of Object.entries(lockers)){
  if(g===shutter)g.scale.y=1-.978*a[k];else g.parent.rotation.y=angle*a[k]
 }
 day.visible=!wt.lower;night.visible=wt.lower;bunk.visible=upperNight.visible=wt.upper;folded.visible=!wt.upper;
 infant.visible=wt.baby;dining.visible=wt.table;placeCurtains(state);
 frost.emissiveIntensity=wt.light?1.18:0;lensLight.emissiveIntensity=wt.light?.84:0;
 roofShade.value=wt.light?.153:1;lampGlow.intensity=wt.light?.23:0;walkLight.intensity=wt.light?1.02:0;
 tint.opacity=inLounge6(wt.p.x,wt.p.z)?.344:.806;wind.opacity=.235;
 if(!usingLight7()){if(!horizon)horizon=outsideWindows();horizon.visible=true}
 setWeather7();
 camera.position.copy(wt.p);camera.rotation.set(-wt.tilt,wt.yaw,0,'YXZ');
 camera.clearViewOffset();camera.aspect=aspect;camera.fov=aspect<.8?97:76;camera.updateProjectionMatrix();
 renderer.render(scene,camera);mapWalk();
 const action=wt.target=wt.travel?null:walkPick();$('use6').hidden=!action;
 if(action&&action.title!==wt.focus)$('use6').textContent='E  ·  '+action.title;
 wt.focus=action?.title||''
}
$('use6').onclick=()=>wt.target?.fn();
const joy=$('joy6');
function joystick(e){
 const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const d=Math.max(r.width*.29,Math.hypot(x,y));
 wt.jx=x/d;wt.jy=y/d;joy.firstChild.style.transform='translate('+wt.jx*68+'%,'+wt.jy*68+'%)';drawAgain()
}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joystick(e)};
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))joystick(e)};
joy.onlostpointercapture=joy.onpointercancel=stopWalking;
window.addEventListener('blur',stopWalking);
window.addEventListener('keyup',e=>wt.keys.delete(e.code));
function key6(e){
 if(!specialMode()&&['7','8'].includes(e.key)){special6(e.key==='7'?'walk':'draft');return true}
 if(!specialMode())return false;
 if(e.key==='Escape'){$('leave6').click();return true}
 if(mode==='draft'){
  if(e.key==='0')resetSheet();
  if(['+','=','-'].includes(e.key))zoomSheet(e.key==='-'?.8:1.25);
  if(e.key==='Backspace')$('undo6').click();
  return false
 }
 if(e.code==='KeyE'&&!e.repeat)wt.target?.fn();
 else if(e.code==='KeyC'&&!e.repeat&&!$('duck6').hidden)$('duck6').click();
 else if(e.code==='KeyR'&&!e.repeat&&!$('rise6').hidden)getUp6();
 else if(e.key==='0')jump6('entrance');
 else if(['KeyW','KeyS','KeyA','KeyD'].includes(e.code)||e.key.startsWith('Arrow')){wt.keys.add(e.code);drawAgain()}
 else return false;
 return true
}
