function occupied(){return [0,1,2,3].filter(ready)}
function headPlace(){return rest.front?'Голова у кабины':'Голова у кухни'}
function positionFor(i){
 const upper=i<2;
 const x=baseX[i]+(i%2?-1:1)*rest.dx[i]/100;
 const z=fit.present[i]?lengthAt(i).eyeZ:(rest.front?.737:-.759);
 const key=[i,x,z,options.upper].join('/');
 if(!probes.has(key)){
  // Вершина обивки под затылком. Берём максимум в небольшом пятне, чтобы
  // ложбинка между подушками сидений не увеличивала измеренный просвет.
  const pad=upper?bunk:night;
  pad.updateWorldMatrix(true,true);
  const hits=[-.045,0,.045].map(d=>{
   let ray=new T.Raycaster(V(x+d,upper?1.86:1.04,z),V(0,-1,0),0,.19);
   return ray.intersectObject(pad,true)[0]?.point.y||0
  });
  const base=Math.max(...hits);
  if(!base)throw new Error('Вне постели '+i);
  const obstacles=!upper&&options.upper?[[bunk,1]]:[[liningGroup,0],[bedLamp,2],[ceilingScreen,3]];
  if(!upper&&!options.upper)obstacles.push([folded,4]);
  let stop=Infinity,what;
  const ray=new T.Raycaster(V(x,base+.005,z),V(0,1,0),0,1.8);
  for(const [object,k] of obstacles){
   object.updateWorldMatrix(true,true);
   const hit=ray.intersectObject(object,true)[0];
   if(hit&&hit.point.y<stop){stop=hit.point.y;what=k}
  }
  if(!isFinite(stop))throw new Error('Нет поверхности над постелью '+i);
  probes.set(key,{base,stop,what})
 }
 const {base,stop,what}=probes.get(key);
 const span=(stop-base)*100,face=base+(rest.head+rest.pillow)/100;
 // Глаза на 4 см ниже кончика носа в условном профиле.
 return {x,z,base,stop,what,span,face,eye:[x,face-.04,z],free:span-rest.pillow-rest.head}
}
const cm=n=>'≈ '+Math.max(0,Math.round(n))+' см';
function moveBedding(){
 cushions.visible=mode==='sleep'&&rest.pillow>0;
 if(mode!=='sleep')return;
 pillows.forEach((p,i)=>{
  p.visible=ready(i);if(!p.visible)return;
  const {base,x,z}=positionFor(i);
  const cap=i<2?.114:.042;
  const inset=lengthAt(i);
  const mid=fit.present[i]?clamp(z,inset.mid-inset.length/2+.177,inset.mid+inset.length/2-.177):z;
  p.position.set(baseX[i]+(fit.present[i]?0:clamp(x-baseX[i],-cap,cap)),base,mid);
  p.scale.y=rest.pillow/100;
 });
 renderer.shadowMap.needsUpdate=true
}
function bedSection(){
 const ids=occupied().filter(i=>i%2===rest.i%2);
 const graph=$('slice');
 const rows=ids.map((i,n)=>{
  const m=positionFor(i),active=i===rest.i;
  const ink=i<2?'#235855':'#865429';
  const unit=ids.length===2?.90:Math.min(1.38,132/m.span);
  const bottom=ids.length===2?78+n*82:Math.min(154,88+m.span*unit/2);
  const top=bottom-unit*m.span,nose=bottom-unit*(rest.head+rest.pillow),neck=bottom-unit*rest.pillow;
  const h=neck-nose,mid=(nose+top)/2;
  const person=active?ink:'#778985';
  const yy=ids.length===2?18+82*n:49;
  return `<g>
    <path d="M17 ${top}H198" stroke="#647875" stroke-width="3" stroke-linecap="round"/>
    <rect x="17" y="${bottom}" width="181" height="6" rx="3" fill="${ink}"/>
    <rect x="24" y="${neck}" width="47" height="${rest.pillow*unit}" rx="4" fill="#b3c9c1"/>
    <g transform="translate(48,${nose}) scale(${h/22})"><path d="M-12 11 Q-11 3 0 3 L4 0 L6 4 Q12 4 11 9 L9 14 Q13 17 20 17 L20 22 H-2 Q-13 22-12 11Z" fill="${person}"/></g>
    <path d="M${48+h*.41} ${neck-h*.33} C83 ${bottom-21*unit} 92 ${bottom-22*unit} 122 ${bottom-15*unit} L178 ${bottom-9*unit} Q188 ${bottom-7*unit} 189 ${bottom} H${48+h*.42}Z" fill="${person}"/>
    <path d="M48 ${nose-1} V${top+2} m-3 4 3-4 3 4 M45 ${nose-5} l3 4 3-4" stroke="#a75b22" stroke-width="1.7" fill="none"/>
    <path d="M55 ${mid}h83" stroke="#b09a80" stroke-dasharray="2 4" stroke-width="1"/>
    <text x="213" y="${yy+4}" font-size="12" font-weight="570" fill="${ink}">${i<2?'Верхний':'Нижний'} ярус</text>
    <text x="211" y="${yy+31}" font-size="24" font-weight="650" fill="${ink}">${cm(m.free)}</text>
    <text x="213" y="${yy+49}" font-size="12" fill="#445954">От постели ${cm(m.span)}</text>
    </g>`
 });
 graph.innerHTML=rows.join('');
 const m=positionFor(rest.i);
 $('measurement').textContent=supports[m.what]+' над лицом. '+Math.round(m.span)+' − '+rest.pillow+' − '+rest.head+' '+cm(m.free)+'.'+(m.free<1?' Зазора почти нет.':'');
}
function updateReadout(){
 $('heightNumbers').replaceChildren();
 const m=positionFor(rest.i);
 $('overPoint').textContent=supports[m.what]+' · над лицом '+cm(m.free);
 for(const i of occupied().filter(i=>i%2===rest.i%2)){
  const s=document.createElement('span'),amt=document.createElement('strong');
  s.className=(i<2?'ceilingGap':'floorGap')+(inBed()&&rest.i===i?' currentGap':'');s.textContent=i<2?'Сверху':'Снизу';
  amt.textContent=cm(positionFor(i).free);s.append(amt);$('heightNumbers').append(s)
 }
 $('gapNote').textContent='Подушка '+rest.pillow+' см · Настроить';
 $('pillow').value=rest.pillow;$('headSize').value=rest.head;
 $('pillowValue').textContent=rest.pillow+' см';$('faceValue').textContent=rest.head+' см';
 $('across').min=rest.i<2?-26:-11;$('across').max=rest.i<2?20:10;
 const dx=rest.dx[rest.i];$('across').value=dx;
 $('acrossValue').textContent=dx===0?'По центру места':abs(dx)+' см '+(dx>0?'к борту':'к середине');
 $('flipHead').textContent=headPlace()+' ⇄';
 $('expandBoth').hidden=options.upper&&options.lower;$('tiersReady').hidden=!$('expandBoth').hidden;
 $('downHere').textContent=inBed()?'Вернуться к обзору':'Лечь здесь';
 $('seatTitle').textContent=headPlace();
 $('lieN').textContent=rest.i+1;
 $('bedName').textContent=bedNames[rest.i];
 for(let i=0;i<4;i++){
  const el=$('bed'+(i+1));pressed(el.id,rest.i===i);
  el.title=ready(i)?'Выбрать это место':'Разложить ярус и выбрать место'
 }
 if($('sleepPlan').open)bedSection()
}
function configureRest(){
 if(!ready(rest.i))rest.i=(options.upper?0:2)+rest.i%2;
 const m=positionFor(rest.i);
 alternates.lying={...views.sleep,yaw:rest.front?0:pi,tilt:-.145,fov:78,frame:0,eye:m.eye,photo:rest.i<2?31:29};
 moveBedding();arrangePeople();updateReadout()
}
function adjustBeds(){
 const active=mode==='sleep',lying=inBed();
 document.body.classList.toggle('resting',lying);
 $('sleepSet').hidden=!active||lying;
 $('restSet').hidden=!lying;
 $('zenith').hidden=true;
 $('clearance').hidden=!active;
 $('bedsOnModel').hidden=!active||!!secondary;
 if(!active){sleepers.visible=cushions.visible=false;return}
 configureRest()
}
function lie(i=rest.i){
 rest.i=i;
 if(i<2)options.upper=true;else options.lower=true;
 if($('sleepPlan').open)$('sleepPlan').close();
 configureRest();preset('sleep',false,'lying')
}
function selectBerth(i){
 rest.i=i;
 if(i<2)options.upper=true;else options.lower=true;
 if(inBed())preset('sleep',true);else refresh()
}
function shiftBerth(delta){
 const ids=occupied();lie(ids[(ids.indexOf(rest.i)+delta+ids.length)%ids.length])
}
function flipRest(){
 rest.front=!rest.front;
 configureRest();
 if(inBed())preset('sleep',true);else refresh()
}
function viewUp(){
 spin(false);
 const up=goal.tilt>-1.52;
 goal.tilt=up?-pi/2:alternates.lying.tilt;
 if(!up)goal.yaw=state.yaw+wrap(alternates.lying.yaw-state.yaw);
 if(prefs.matches){state.tilt=goal.tilt;state.yaw=goal.yaw}drawAgain()
}
function openSleepPlan(){
 spin(false);setPanel(false);$('sleepPlan').showModal();updateReadout();
 $('bed'+(rest.i+1)).focus({preventScroll:true})
}
$('lieDown').onclick=()=>lie();$('leaveBed').onclick=()=>preset('sleep');
$('clearance').onclick=$('pickBerth').onclick=openSleepPlan;
$('prevBed').onclick=()=>shiftBerth(-1);$('nextBed').onclick=()=>shiftBerth(1);
$('swapEnds').onclick=$('flipHead').onclick=flipRest;
$('lookUp').onclick=viewUp;
$('expandBoth').onclick=()=>beds(true,true);
$('downHere').onclick=()=>{if(inBed())$('sleepPlan').close();else lie()};
$('resetRest').onclick=()=>{
 rest.pillow=8;rest.head=20;rest.dx.fill(0);configureRest();drawAgain()
};
for(let id of ['pillow','headSize','across']){
 $(id).oninput=e=>{
  const n=e.target.valueAsNumber;
  if(id==='pillow')rest.pillow=n;else if(id==='headSize')rest.head=n;else rest.dx[rest.i]=n;
  configureRest();drawAgain()
 }
}
for(let i=0;i<4;i++){
 const pin=document.createElement('button');pin.className='spot'+(i<2?'':' low');
 pin.textContent=i+1;pin.id='sleepSpot'+(i+1);pin.setAttribute('aria-label','Лечь · '+bedNames[i].toLowerCase());
 pin.onclick=()=>lie(i);$('bedsOnModel').append(pin);
 $('bed'+(i+1)).onclick=()=>selectBerth(i);
 bedPins.push(pin)
}
function projectBeds(){
 if($('bedsOnModel').hidden)return;
 const used=[],limit=widthPx<=670?26:37;
 bedPins.forEach((pin,i)=>{
   pin.hidden=!ready(i);if(pin.hidden)return;
   const m=positionFor(i);
   const stagger=i%2===1?(widthPx<=670?.705:.22):0;
   const q=V(baseX[i],m.base+.055,(rest.front?1:-1)*(.447-stagger)).project(camera);
   const x=(1+q.x)*widthPx*.5;let y=(1-q.y)*heightPx*.5;
   if(q.z>1||q.z<0||x<10||x>widthPx-10||y<10||y>heightPx-10){pin.hidden=true;return}
   for(let j=0;j<8&&used.some(([u,v])=>Math.hypot(u-x,v-y)<limit);j++)y+=i<2?-limit*.72:limit*.72;
   used.push([x,y]);pin.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate(-50%,-50%)'
 })
}
