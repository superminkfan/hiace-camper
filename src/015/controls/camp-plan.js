// Вид сверху с перетаскиванием в плоскости участка. Оси листа Z вправо и X вверх.
const marks7=$('marks7'),pen7=marks7.getContext('2d'),planCam7=new T.OrthographicCamera(-1,1,1,-1,.1,60);
const frame7={k:10,cx:0,cy:0,drag:null};
const sideOpen7=()=>!site7.privacy&&site7.slide;
const rearOpen7=()=>!site7.privacy&&site7.hatch;
const reach7=()=>!site7.privacy&&site7.canopy?options.reach:0;
const metres7=v=>v.toFixed(2).replace('.',',');
const parkedBody7=new T.Box3().setFromObject(body,true);
const hatchLimits7=new T.Box3();
let measuredHatch7=NaN;
function boundaries7(){
 // Кузов и крайние выступы закрытой машины. Движущиеся группы замеряем отдельно.
 const rect=parkedBody7.clone();
 if(measuredHatch7!==tail.rotation.x){
  measuredHatch7=tail.rotation.x;hatchLimits7.setFromObject(tail,true)
 }
 rect.union(hatchLimits7);
 // Световые ореолы у ламп не занимают места. Край задают подпятник либо колба.
 if(canopy.visible)rect.max.x=Math.max(rect.max.x,endBar.position.x+(options.ground?.0575:.05));
 for(const item of objects7)if(item.visible){
  for(const p of item.corners)rect.expandByPoint(p.clone().applyMatrix4(item.g.matrixWorld))
 }
 const width=rect.max.x-rect.min.x,length=rect.max.z-rect.min.z;
 return {width,length,area:length*width,rect}
}
function syncCamp7(){
 $('campSet').hidden=mode!=='camp'||site7.privacy||!site7.canopy;
 if(mode==='camp'){
  goal.frame=rearOpen7()?1:0;goal.reach=reach7();goal.slide=sideOpen7()?1:0;
  if(site7.edit||prefs.matches){state.frame=goal.frame;state.slide=goal.slide;state.reach=goal.reach}
 }
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
function privacy7(on){
 site7.privacy=on;
 if(on){
  Object.assign(goal,{yaw:state.yaw+wrap(1.77-state.yaw),tilt:.024,span:6.62,depth:3.62,fov:32,aim:[0,1.205,-.39],panX:0,panY:0,zoom:1});
  if(prefs.matches)Object.assign(state,goal,{aim:[...goal.aim]})
 }else preset('camp');
 syncCamp7();syncSky7()
}
$('privacy7').onclick=()=>privacy7(!site7.privacy);
function editPlot7(on){
 frame7.drag=null;panel7(false);spin(false);pointers.clear();
 if(site7.privacy)privacy7(false);
 site7.edit=on;
 if(on){
  makeGear7();site7.selected=0;
  $('object7').replaceChildren(...objects7.map((q,i)=>new Option(q.name,i)));
  $('plot7').hidden=false;
 }
 syncCamp7()
}
$('plan7').onclick=()=>editPlot7(true);
$('finish7').onclick=()=>editPlot7(false);
for(let [name,k] of [['roof7','canopy'],['hatch7','hatch'],['slide7','slide']])$(name).onclick=()=>{site7[k]=!site7[k];syncCamp7()};
$('reset7').onclick=()=>{site7.fireOff=false;resetItems7();site7.hatch=site7.canopy=site7.slide=true;syncCamp7()};
$('object7').onchange=e=>{site7.selected=e.target.selectedIndex;drawAgain()};
$('visible7').onclick=()=>{
 const obj=objects7[site7.selected];obj.visible=!obj.visible;
 if(site7.selected===4)site7.fireOff=!obj.visible;
 placeObject7(obj);drawAgain()
};
for(let id of ['ccw7','cw7'])$(id).onclick=()=>{
 const obj=objects7[site7.selected];obj.angle=(obj.angle+(id==='cw7'?-15:15)+360)%360;
 placeObject7(obj);drawAgain()
};
const project7=(x,z)=>[frame7.cx+z*frame7.k,frame7.cy-x*frame7.k];
const ground7=(u,v)=>[(frame7.cy-v)/frame7.k,(u-frame7.cx)/frame7.k];
function nearItem7(obj,x,z,pad=0){
 const p=V(x-obj.x,0,z-obj.z).applyAxisAngle(V(0,1,0),-obj.angle*pi/180);
 const a=obj.corners[0],b=obj.corners[3];
 return p.x>a.x-pad&&p.x<b.x+pad&&p.z>a.z-pad&&p.z<b.z+pad
}
function conflicts7(obj){
 if(!obj.visible)return '';
 // Проверка пересечений прямоугольников методом разделяющих осей.
 const vertices=q=>[0,1,3,2].map(i=>q.corners[i].clone().applyMatrix4(q.g.matrixWorld));
 const a=vertices(obj);
 function hits(b){
  for(const arr of [a,b])for(const i of [0,1]){
   const axis=arr[i].clone().sub(arr[i+1]).normalize(),A=a.map(p=>p.dot(axis)),B=b.map(p=>p.dot(axis));
   if(Math.min(...A)>=Math.max(...B)-.001||Math.min(...B)>=Math.max(...A)-.001)return false
  }
  return true
 }
 const rect=(x,z,X,Z)=>[V(x,0,z),V(x,0,Z),V(X,0,Z),V(X,0,z)];
 if(hits(rect(-.86,-2.61,.86,2.7)))return 'Пересечение с машиной';
 for(const item of objects7)if(item!==obj&&item.visible&&hits(vertices(item)))return 'Пересечение · '+item.name;
 if(site7.hatch&&hits(rect(-.72,-4.32,.72,-2.61)))return 'В зоне задней двери';
 if(site7.slide&&hits(rect(.83,-.47,1.47,.885)))return 'В зоне входа';
 if(site7.canopy)for(let s of both){
  const z=tent.z+s*(tent.length/2-.099);
  if(hits(rect(options.ground?tent.x+options.reach-.06:.88,z-.066,tent.x+options.reach+.06,z+.066)))return 'В зоне опоры маркизы'
 }
 return ''
}
function drawPlot7(){
 const {rect,area,length,width}=boundaries7(),u=widthPx,v=heightPx;
 const narrow=u<=760&&v>=u,margin=$('edit7').getBoundingClientRect();
 const left=narrow?0:margin.right+11,bottom=narrow?margin.top:v;
 const item=objects7[site7.selected];
 pressed('roof7',site7.canopy);pressed('slide7',site7.slide);pressed('hatch7',site7.hatch);
 $('dim7').textContent=metres7(length)+' × '+metres7(width)+' м · '+fmt6(area,1)+' м²';
 $('object7').value=site7.selected;
 $('visible7').textContent=item.visible?'Убрать':'Добавить';
 $('angle7').textContent=(item.angle+360)%360+'°';
 const conflict=conflicts7(item);
 let warning=conflict;
 if(!warning)for(const q of objects7){
  const reason=conflicts7(q);
  if(reason){warning=q.name+' · '+reason;break}
 }
 $('warning7').textContent=warning||'Сетка 0,5 м. Перетащите предмет.';
 $('warning7').classList.toggle('hot',!!warning);
 if(marks7.width!==canvas.width||marks7.height!==canvas.height){marks7.width=canvas.width;marks7.height=canvas.height}
 if(!frame7.drag){
  frame7.k=Math.max(9,Math.min((u-left-54)/Math.max(8.15,length+1.15),(bottom-45)/Math.max(6.7,width+1.32)));
  frame7.cx=(u+left)*.5-frame7.k*(rect.max.z+rect.min.z)*.5;
  frame7.cy=bottom*.5+frame7.k*(rect.max.x+rect.min.x)*.5
 }
 const {cx,cy,k}=frame7,c=planCam7;
 c.left=-cx/k;c.right=(u-cx)/k;c.top=cy/k;c.bottom=(cy-v)/k;
 c.position.set(0,20,0);c.up.set(1,0,0);c.lookAt(0,0,0);c.updateProjectionMatrix();
 // Сквозь лёгкую заливку на плане видны и мебель, и зона вылета.
 const open=canopy.visible,was=awningShadow.visible;
 canopy.visible=awningShadow.visible=false;
 try{renderer.render(scene,c)}finally{canopy.visible=open;awningShadow.visible=was}
 const ctx=pen7;
 ctx.setTransform(marks7.width/u,0,0,marks7.height/v,0,0);ctx.clearRect(0,0,u,v);
 if(open){
  const [a,b]=project7(tent.x+options.reach,tent.z-tent.length/2);
  ctx.fillStyle='#1477711f';ctx.fillRect(a,b,tent.length*k,options.reach*k);
  ctx.strokeStyle='#137168';ctx.setLineDash([5,4]);ctx.strokeRect(a,b,tent.length*k,options.reach*k);ctx.setLineDash([])
 }
 ctx.beginPath();
 for(let i=-44;i<=44;i++){
  const [x,y]=project7(i/2,i/2);
  ctx.moveTo(x,0);ctx.lineTo(x,v);ctx.moveTo(0,y);ctx.lineTo(u,y)
 }
 ctx.strokeStyle='#36615b22';ctx.lineWidth=1;ctx.stroke();
 const [x0,y0]=project7(rect.max.x,rect.min.z),[x1,y1]=project7(rect.min.x,rect.max.z);
 ctx.strokeStyle='#24665b';ctx.lineWidth=1.6;ctx.setLineDash([6,4]);ctx.strokeRect(x0,y0,x1-x0,y1-y0);ctx.setLineDash([]);
 function tag(x,y,text,a=0,col='#1d4441'){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  ctx.font='600 12px Arial';ctx.textBaseline='middle';ctx.textAlign='center';
  let w=ctx.measureText(text).width+18;ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-w/2,-11,w,22,10);ctx.fill();
  ctx.fillStyle='white';ctx.fillText(text,0,1);ctx.restore()
 }
 tag((x0+x1)/2,y0-13,metres7(length)+' м');tag(x0-13,(y0+y1)/2,metres7(width)+' м',-pi/2);
 if(item.visible){
  const [px,py]=project7(item.x,item.z),col=conflict?'#af491c':'#127168';
  ctx.save();ctx.translate(px,py);ctx.rotate(-item.angle*pi/180);
  const a=item.corners[0],b=item.corners[3];
  ctx.lineWidth=2.75;ctx.strokeStyle=col;
  ctx.strokeRect(a.z*k-5,-b.x*k-5,(b.z-a.z)*k+10,(b.x-a.x)*k+10);
  ctx.restore();tag(px,py+(py+69>bottom?-1:1)*Math.min(78,k*.58+15),item.name,0,col)
 }
}
marks7.onpointerdown=e=>{
 if(frame7.drag)return;
 const [x,z]=ground7(e.clientX,e.clientY);
 let choice=objects7.filter(q=>q.visible&&nearItem7(q,x,z,Math.max(.06,10/frame7.k))).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
 if(!choice)return;
 site7.selected=objects7.indexOf(choice);frame7.drag={choice,x:x-choice.x,z:z-choice.z,id:e.pointerId};
 marks7.setPointerCapture(e.pointerId);drawAgain()
};
marks7.onpointermove=e=>{
 const drag=frame7.drag;if(!drag||e.pointerId!==drag.id)return;
 const [x,z]=ground7(e.clientX,e.clientY);
 const snap=v=>Math.round(clamp(v,-6.1,6.1)*20)/20;
 drag.choice.x=snap(x-drag.x);drag.choice.z=snap(z-drag.z);placeObject7(drag.choice);drawAgain()
};
marks7.onlostpointercapture=marks7.onpointercancel=()=>{frame7.drag=null;drawAgain()};
