const galleyLight=new T.PointLight(0xffead1,0,3.8,1.9);galleyLight.position.set(.13,1.81,-3.53);scene.add(galleyLight);
const views={
 outside: {yaw:.87,tilt:.196,fov:26.3,span:7.92,depth:4.89,aim:[0,1.18,.06],frame:0,photo:0},
 camp: {yaw:1.034,tilt:.159,fov:38,span:10.36,depth:5.66,aim:[1.21,1.14,-.691],frame:1,photo:10},
 lounge:{yaw:1.923,tilt:.821,fov:27,span:7.81,depth:5.54,aim:[0,1.023,-.067],frame:0,photo:21},
 sleep:{yaw:1.335,tilt:.458,fov:26.6,span:7.62,depth:5.34,aim:[0,1.064,-.069],frame:0,photo:29},
 galley:{yaw:pi+.171,tilt:.217,fov:33.9,span:3.55,depth:3.972,aim:[-.018,1.363,-1.905],frame:1,photo:11},
 climate:{yaw:-1.235,tilt:.193,fov:24,span:6.42,depth:3.96,aim:[0,1.12,.04],frame:0,photo:27}
};
const alternates={
  back:{...views.sleep,yaw:pi+.04,tilt:.20,fov:70,frame:0,photo:31,eye:[.063,1.935,-2.30]},
  cabin:{...views.galley,yaw:.053,tilt:.179,fov:53,frame:0,photo:24,eye:[.11,1.715,.763]},
  sink:{...views.galley,yaw:pi+.105,tilt:.808,fov:62,frame:1,photo:14,eye:[.387,2.135,-2.923]}
};
// Нумерация со стороны кабины. Взгляд каждого пассажира направлен по его сиденью.
const places=[
 ['Водитель','Кабина · Справа',[-frontX,1.592,1.37],pi+.12,.665,77,35],
 ['Пассажир','Кабина · Слева',[frontX,1.592,1.37],pi-.237,.578,74,35],
 ['Слева','Спиной к кабине',[.035+1.345/3,1.604,.635],.272,.219,72,25],
 ['По центру','Спиной к кабине',[.035,1.604,.635],.082,.229,72,24],
 ['Справа','Спиной к кабине',[.035-1.345/3,1.604,.635],-.154,.232,72,24],
 ['Слева','Лицом к кабине',[-.212+1.021/4,1.604,-.635],pi-.084,.222,72,23],
 ['Справа','Лицом к кабине',[-.212-1.021/4,1.604,-.635],pi+.178,.221,72,23]
];
let activeSeat=0;
const pins=[];
places.forEach(([name,area,eye,yaw,tilt,fov,photo],i)=>{
 const title=area+' · '+name.toLowerCase(),id='seat'+(i+1);
 alternates[id]={...views.lounge,eye,yaw,tilt,fov,photo:photo-1};
 const pin=document.createElement('button');
 pin.textContent=i+1;pin.id='spot'+(i+1);pin.className='spot';pin.setAttribute('aria-label',i<2?name:title);
 pin.onclick=$(id).onclick=()=>sit(i);
 $(id).setAttribute('aria-label',(i+1)+' · '+title);
 $('spots').append(pin);
 pins.push({pin,p:V(eye[0],1.034,i<2?1.528:i<5?.683:-.683)})
});
alternates.dashOverview={...views.lounge,eye:[.015,1.738,1.142],yaw:pi-.018,tilt:.507,fov:70,photo:34};
function sit(i){
 if($('chairMap').open)$('chairMap').close();
 if(i>=0)activeSeat=i;
 preset('seats',false,i<0?'dashOverview':'seat'+(i+1))
}
function moveSeat(n){sit(secondary==='dashOverview'?(n>0?0:places.length-1):(activeSeat+n+places.length)%places.length)}
function cleanView(hide){
 if(hide)setPanel(false);
 document.body.classList.toggle('clean',hide);
 const btn=$('clearView');btn.setAttribute('aria-pressed',String(hide));
 btn.title=hide?'Показать панели':'Скрыть панели';btn.setAttribute('aria-label',btn.title)
}
$('clearView').onclick=()=>{cleanView(!document.body.classList.contains('clean'));$('clearView').blur()};
$('prevSeat').onclick=()=>moveSeat(-1);$('nextSeat').onclick=()=>moveSeat(1);
$('chooseSeat').onclick=()=>{
 $('chairMap').showModal();$(secondary).focus()
};
$('chairMap').onclick=e=>{if(e.target===$('chairMap')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('chairMap').close()}};
$('dashOverview').onclick=()=>sit(-1);
$('reverse').onclick=()=>{
 spin(false);goal.yaw+=pi;
 const v=alternates[secondary];goal.tilt=cos(goal.yaw-v.yaw)<0?.066:v.tilt;
 if(prefs.matches){state.yaw=goal.yaw;state.tilt=goal.tilt}drawAgain()
};
function adjustPlaces(){
 const seated=mode==='seats',overview=secondary==='dashOverview';
 if(!seated&&!inBed())cleanView(false);
 $('seatSet').hidden=!seated;
 $('spots').hidden=mode!=='lounge';
 document.body.classList.toggle('seated',seated||inBed());
 document.body.classList.toggle('cutaway',mode==='lounge');
 seatHeads.forEach((head,i)=>head.visible=secondary!=='seat'+(i+1));
 if(seated){
  $('seatName').textContent=overview?'Панель':places[activeSeat][0];
  $('seatTitle').textContent=overview?'Кабина · Общий вид':places[activeSeat][1];
  $('seatN').textContent=overview?'Фото 35':(activeSeat+1)+' / 7';
  for(let id of Object.keys(alternates))if($(id))pressed(id,id===secondary)
 }
}
function drawPins(){
 if($('spots').hidden)return;
 const used=[],limit=widthPx<=670?23:34;
 for(const {pin,p} of pins){
  const q=p.clone().project(camera),x=(1+q.x)*widthPx*.5;
  let y=(1-q.y)*heightPx*.5;
  if(q.z>1||q.z<0||x<10||x>widthPx-10||y<8||y>heightPx-8){pin.hidden=true;continue}
  for(let k=0;k<8&&used.some(([u,v])=>Math.hypot(u-x,v-y)<limit);k++)y-=limit*.83;
  used.push([x,y]);pin.hidden=false;
  pin.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate(-50%,-50%)'
 }
}
// Ночлег. Выбранная сторона всегда считается по ходу движения.
const rest={i:0,front:false,pillow:8,head:20,dx:[0,0,0,0]};
const bedNames=['Верх слева','Верх справа','Низ слева','Низ справа'];
const bedPins=[],probes=new Map();
const inBed=()=>mode==='sleep'&&secondary==='lying';
const ready=i=>i<2?options.upper:options.lower;
const supports=['Обивка крыши','Верхняя полка','Плафон','Крепление экрана','Сложенная полка'];
const baseX=[.326,-.326,.063,-.403];
// Настройка людей в режиме «Ночлег». Все размеры хранятся в см, кроме
// мировых координат Three.js. Отсчёт от края подушки сиденья, не от рамы.
const fit={open:false,top:false,seen:false,inset:8,
 heights:[180,165,175,160],present:[false,false,false,false],figures:[]};
const planCamera=new T.OrthographicCamera(-1,1,1,-1,.1,12);
planCamera.layers.set(1);
function lengthAt(i){
 const upper=i<2,mid=upper?bedShape.upperZ:0;
 const length=upper?bedShape.upperLength:2*(bedShape.outerZ+bedShape.pad/2);
 const dir=rest.front?-1:1,stature=fit.heights[i],ratio=stature/175;
 const start=mid-dir*length/2,end=mid+dir*length/2;
 const crown=start+dir*fit.inset/100,sole=crown+dir*stature/100;
 const headScale=Math.pow(ratio,.61);
 const eyeZ=crown+dir*.122*headScale;
 return {mid,length,start,end,dir,crown,sole,eyeZ,stature,ratio,headScale,gap:Math.round((end-sole)*dir*100)}
}
function arrangePeople(){
 sleepers.visible=mode==='sleep';
 fit.figures.forEach(({root,head,body,neck,shade},i)=>{
  root.visible=fit.present[i]&&ready(i);
  if(!root.visible)return;
  const {crown,dir,ratio,headScale}=lengthAt(i);
  const own=inBed()&&i===rest.i;
  root.position.set(baseX[i],positionFor(i).base,crown);
  root.rotation.y=dir<0?pi:0;
  root.scale.setScalar(.01);
  const shaded=Math.min(175*ratio,lengthAt(i).length*100-fit.inset);
  shade.position.z=shaded*.56;
  shade.scale.set((i<2?58:46)*Math.min(1,ratio**.63),shaded*.88,1);
  // Голова у невысоких людей пропорционально крупнее. Изменяем длину
  // от плеч до стоп так, чтобы сумма всегда совпадала с введённым ростом.
  const lengthScale=(175*ratio-23*headScale)/152;
  const depth=ratio**.63;
  body.scale.set(Math.min(1,ratio**.63),depth,lengthScale);
  body.position.z=23*(headScale-lengthScale);
  head.scale.set(headScale,rest.head/20,headScale);
  head.position.y=rest.pillow;
  head.visible=neck.visible=!own;
  const a=V(0,rest.pillow+rest.head*.41,16.3*headScale);
  const b=V(0,12.4*depth,23*headScale+7.5*lengthScale);
  neck.position.copy(a).lerp(b,.5);
  neck.scale.set(5.96*headScale,5.8*depth,a.distanceTo(b)*.5+3*depth);
  neck.quaternion.setFromUnitVectors(V(0,0,1),b.sub(a).normalize());
 });
 $('peopleN').textContent=fit.present.filter(Boolean).length||'';
 lastReflection=''
}
function initialisePeople(){
 fit.figures=bedNames.map((name,i)=>makeSleeper(i));
 // Второй слой позволяет показать настоящие постели без кузова.
 for(const part of [night,bunk,upperNight,sleepers,cushions])part.traverse(o=>o.layers.enable(1));
 scene.traverse(o=>{if(o.isLight)o.layers.enable(1)})
}
function gapText(n){return (n<0?'−':'')+Math.abs(n)+' см'}
function updateFit(){
 const count=fit.present.filter(Boolean).length;
 $('fitCount').textContent=count+' / 4';
 $('fitAll').textContent=count===4?'Убрать всех':'Положить всех';
 $('fitEnd').textContent=headPlace();
 $('insetLabel').textContent=fit.inset+' см';
 $('insetValue').value=fit.inset;
 let over=false;
 bedNames.forEach((name,i)=>{
  const present=fit.present[i],h=fit.heights[i],m=lengthAt(i);
  $('guest'+i).classList.toggle('off',!present);
  $('occupy'+i).checked=present;
  $('occupy'+i).setAttribute('aria-label',(present?'Убрать человека · ':'Положить человека · ')+name);
  $('stature'+i).value=h;
  if(document.activeElement!==$('cm'+i))$('cm'+i).value=h;
  const out=$('feet'+i);
  out.textContent=present?gapText(m.gap):'Пусто';
  out.classList.toggle('over',present&&m.gap<0);
  out.title=present?'Длина '+Math.round(m.length*100)+' см, отступ '+fit.inset+' см, рост '+h+' см. '+(m.gap<0?'Свес ':'В ногах ')+gapText(Math.abs(m.gap)):'Нажмите на номер для размещения';
  over ||=present&&m.gap<0
 });
 $('fitNote').classList.toggle('over',over);
 $('fitNote').textContent=over?'Минус означает свес за край. При таком росте стопы могут упереться в мебель.':'От подошв до края постели. Оценка по фото, без учёта мебели за краем.';
 configureRest();drawAgain()
}
function fitView(top){
 fit.top=top;spin(false);
 document.body.classList.toggle('planning',top);
 pressed('fitSide',!top);pressed('fitPlan',top);
 Object.assign(goal,{yaw:1.26,tilt:.396,zoom:1,panX:0,panY:0,fov:24});
 for(const k of ['yaw','tilt','zoom','panX','panY','fov'])state[k]=goal[k];
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
function openFit(){
 if(!fit.seen){
  initialisePeople();fit.present.fill(true);fit.seen=true
 }
 options.upper=options.lower=true;
 if(secondary)preset('sleep');
 fit.open=true;$('fitting').hidden=false;
 document.body.classList.add('fitting');
 setPanel(false);fitView(false);refresh();updateFit()
}
function closeFit(){
 fit.open=fit.top=false;
 document.body.classList.remove('fitting','planning');
 $('fitting').hidden=true;$('footGuide').replaceChildren();
 renderer.shadowMap.needsUpdate=true
}
$('people').onclick=openFit;
$('fitSide').onclick=()=>fitView(false);
$('fitPlan').onclick=()=>fitView(true);
$('fitFlip').onclick=()=>{rest.front=!rest.front;updateFit()};
$('fitDone').onclick=()=>{closeFit();preset('sleep');$('people').focus({preventScroll:true})};
$('fitAll').onclick=()=>{fit.present.fill(!fit.present.every(Boolean));updateFit()};
$('insetValue').oninput=e=>{fit.inset=e.target.valueAsNumber;updateFit()};
bedNames.forEach((name,i)=>{
 const row=document.createElement('div');row.className='guest';row.id='guest'+i;
 row.style.setProperty('--person',sleepColours[i]);
 row.innerHTML=`<label title="Положить или убрать"><span class="switch">${i+1}<input id="occupy${i}" type="checkbox"></span>${name}</label>
 <input id="cm${i}" type="number" inputmode="numeric" min="90" max="220" step="1" value="${fit.heights[i]}" aria-label="Рост в сантиметрах · ${name}">
 <output id="feet${i}" for="cm${i} stature${i} insetValue" aria-label="В ногах · ${name}"></output>
 <input id="stature${i}" type="range" min="90" max="220" step="1" value="${fit.heights[i]}" aria-label="Изменить рост · ${name}">`;
 $('guests').append(row);
 $('occupy'+i).onchange=e=>{fit.present[i]=e.target.checked;updateFit()};
 const field=$('cm'+i);
 function resizeFigure(n){
  fit.heights[i]=clamp(Math.round(n),90,220);updateFit()
 }
 $('stature'+i).oninput=e=>resizeFigure(e.target.valueAsNumber);
 field.oninput=()=>{if(field.validity.valid&&field.value)resizeFigure(field.valueAsNumber)};
 field.onchange=field.onblur=()=>{
  if(Number.isFinite(field.valueAsNumber))resizeFigure(field.valueAsNumber);
  field.value=fit.heights[i]
 };
 field.onfocus=()=>field.select();
 field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}}
});
function footLabels(cam,area,offsets){
 const tiny=area.width<510||area.height<270,top=fit.top;
 const font=tiny?11:13,bh=tiny?22:27,bw=tiny?60:77;
 const project=(x,y,z)=>{
  const p=V(x,y,z).project(cam);return [(p.x+1)*widthPx/2,(1-p.y)*heightPx/2]
 };
 const used=[];
 const compact=area.width<475||area.height<280;
 let strokes='',labels='';
 const edges=bedNames.map((name,i)=>{
  const m=lengthAt(i),dx=offsets[i],x=baseX[i]+dx,base=positionFor(i).base;
  const a=project(x,base+.009,m.sole),b=project(x,base+.009,m.end);
  return {i,m,x,base,a,b}
 });
 if(top){
  for(const i of [0,2]){
   const {m}=edges[i];
   const [x,y]=project(offsets[i],2,m.start);
   labels+=`<text x="${x}" y="${y-13}" font-size="${font}" font-weight="600" fill="#294744">${i?'Низ':'Верх'} · ≈ ${Math.round(m.length*100)} см</text>`
  }
 }
 for(const {i,m,x,base,a,b} of edges){
  if(!fit.present[i])continue;
  const color=m.gap<0?'#ab4021':sleepColours[i];
  const [ax,ay]=a,[bx,by]=b,px=(ax+bx)/2,py=(ay+by)/2;
  if(px<area.left-8||px>area.right+8||py<area.top-6||py>area.bottom+6)continue;
  let sx,sy;
  if(top){
   const lane=i%2?-1:1;
   sx=project(offsets[i]+(i<2?0:-.13)+lane*.355,base,m.end)[0];
   if(compact)sx=area.left+area.width*((i<2?.25:.75)+lane*m.dir*.125);
   sy=Math.min(area.bottom-bh/2,Math.max(...edges.map(e=>e.b[1]),...edges.filter(e=>fit.present[e.i]).map(e=>e.a[1]))+bh*.93);
  }else{
   const side=sin(state.yaw)*m.dir>=0?-1:1;
   const near=(i%2===0)===(sin(state.yaw)>0);
   sx=bx+side*(bw*.82+(near?0:bw*.36));sy=by-(near?.57:1.34)*bh;
   if(compact){
    const rank=[...edges].sort((a,b)=>a.b[1]-b.b[1]).findIndex(o=>o.i===i);
    sx=bx+side*bw*1.04;
    sy=area.top+area.height*.43+(rank-1.5)*(bh+5)
   }
  }
  sx=clamp(sx,area.left+bw*.51,area.right-bw*.51);
  sy=clamp(sy,area.top+bh*.5,area.bottom-bh*.5);
  const hit=y=>used.some(([u,v])=>abs(u-sx)<bw+3&&abs(v-y)<bh+3);
  for(const k of [0,-1,1,-2,2,-3,3]){
   const y=sy+k*(bh+4);
   if(y-bh*.5>area.top-1&&y+bh*.5<area.bottom+1&&!hit(y)){sy=y;break}
  }
  used.push([sx,sy]);
  const theta=Math.atan2(by-ay,bx-ax),wx=sin(theta)*5,wy=-cos(theta)*5;
  const rule=`M${ax} ${ay}L${bx} ${by}M${ax-wx} ${ay-wy}l${wx*2} ${wy*2}M${bx-wx} ${by-wy}l${wx*2} ${wy*2}`;
  strokes+=`<path d="M${sx} ${sy}L${top?bx:px} ${top?by:py}" stroke="#fff" stroke-width="2.8" opacity=".8"/><path d="M${sx} ${sy}L${top?bx:px} ${top?by:py}" stroke="${color}" stroke-width="1.25"/>
  <path d="${rule}" stroke="#fff" stroke-width="4"/><path d="${rule}" stroke="${color}" stroke-width="2"/>`;
  labels+=`<g transform="translate(${sx},${sy})">
   <rect x="${-bw/2}" y="${-bh/2}" width="${bw}" height="${bh}" rx="${bh/2}" fill="#fffffc" stroke="#1b353323"/>
   <circle cx="${(bh-bw)/2}" cy="0" r="${bh/2-3}" fill="${sleepColours[i]}"/>
   <text x="${(bh-bw)/2}" y="${font*.33}" font-size="${font-1}" font-weight="650" fill="white">${i+1}</text>
   <text x="${bh*.41}" y="${font*.36}" font-size="${font}" font-weight="640" fill="${color}">${gapText(m.gap)}</text></g>`
 }
 $('footGuide').innerHTML=strokes+labels
}
function showFit(){
 const area=$('fitArea').getBoundingClientRect();
 const cx=area.left+area.width/2,cy=area.top+area.height/2;
 const dx=widthPx/2-cx,dy=heightPx/2-cy;
 if(!fit.top){
  const normal=V(sin(state.yaw)*cos(state.tilt),sin(state.tilt),cos(state.yaw)*cos(state.tilt));
  const across=V(cos(state.yaw),0,-sin(state.yaw)),up=normal.clone().cross(across);
  const unit=Math.max(5.75/area.width,3.39/area.height)/state.zoom;
  const focus=V(0,1.08,-.025).addScaledVector(across,state.panX).addScaledVector(up,state.panY);
  camera.position.copy(focus).addScaledVector(normal,unit*heightPx/(2*Math.tan(12*pi/180)));
  camera.lookAt(focus);camera.fov=24;camera.setViewOffset(widthPx,heightPx,dx,dy,widthPx,heightPx);
  renderer.render(scene,camera);footLabels(camera,area,[0,0,0,0]);return
 }
 // Единый масштаб. Сдвиг двух собранных ярусов только на время отрисовки
 // вида сверху. В основной сцене сохраняются размеры и реальные координаты.
 const dir=rest.front?-1:1,offsets=[-.806*dir,-.806*dir,.806*dir,.806*dir];
 const groups=[[bunk,0],[upperNight,0],[night,2]];
 fit.figures.forEach((p,i)=>groups.push([p.root,i],[pillows[i],i]));
 const extra=Math.max(0,...fit.heights.map((h,i)=>fit.present[i]?h+fit.inset-197:0))/100;
 const k=Math.max(1,Math.min(area.width/3.36,(area.height-71)/(2.13+extra)));
 const c=planCamera,sy=(cy-extra*k*.5-5);
 c.left=-cx/k;c.right=(widthPx-cx)/k;c.top=sy/k;c.bottom=(sy-heightPx)/k;
 c.position.set(0,5,0);c.up.set(0,0,-dir);c.lookAt(0,0,0);c.updateProjectionMatrix();
 const orig=groups.map(([g])=>g.position.x);
 try{
  groups.forEach(([g,i],j)=>g.position.x=orig[j]+offsets[i]);
  renderer.render(scene,c);footLabels(c,area,offsets)
 }finally{
  groups.forEach(([g],j)=>g.position.x=orig[j]);
  van.updateMatrixWorld(true)
 }
}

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

const options={upper:true,lower:false,ground:false,reach:2.5,table:true};
let secondary='',mode='outside',rotate=false,animating=false,needs=true,widthPx,heightPx,aspect,offset,stamp=0,vel=0,drift=0;
const prefs=matchMedia('(prefers-reduced-motion: reduce)'),goal={...views[mode],slide:0,zoom:1,panX:0,panY:0,reach:0,openLeaf:0,...curtainLimits},state={...goal,aim:[...goal.aim]};
function drawAgain(){needs=true;if(!animating){animating=true;stamp=performance.now();requestAnimationFrame(step)}}
function size(){
 widthPx=innerWidth;heightPx=innerHeight;aspect=widthPx/heightPx;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2.1,Math.sqrt(4610000/(heightPx*widthPx))));
 renderer.setSize(widthPx,heightPx,false);camera.aspect=aspect;
 offset=widthPx<=670&&aspect<1?Math.min(59,heightPx*.085):heightPx<560?heightPx*.028:heightPx*.058;
 drawAgain()
}
const wrap=x=>Math.atan2(sin(x),cos(x));
function spin(on){rotate=on;$('spin').setAttribute('aria-pressed',String(on));vel=drift=0;drawAgain()}
const pressed=(id,b)=>$(id).setAttribute('aria-pressed',String(b));
function refresh(){
 adjustPlaces();pressed("seats",mode==="seats");
 $('campSet').hidden=mode!=='camp';adjustBeds();$('kitchenSet').hidden=mode!=='galley';
 for(const name in views)pressed(name,name===mode);
 pressed('loft',options.upper&&!options.lower);pressed('bottomBed',options.lower&&!options.upper);pressed('bothBeds',options.upper&&options.lower);
 pressed('rearView',secondary==='back');$('rearView').textContent=secondary==='back'?'Разрез':'Изнутри';
 pressed('hatchView',secondary==='');pressed('cabinView',secondary==='cabin');pressed('sinkView',secondary==='sink');
 $('table').hidden=secondary==='cabin';$('table').previousElementSibling.hidden=secondary==='cabin';
 $('table').title=options.table?'Сложить столик':'Разложить столик';pressed('table',options.table);
 syncShade8();
 goal.slide=goal.frame;
 goal.reach=0;
 if(mode==='camp')syncCamp7();
 goal.openLeaf=mode==='galley'&&secondary!=='cabin'&&options.table?1:0;
 document.body.classList.toggle('interior',!!secondary);
 current=secondary?alternates[secondary].photo:mode==='sleep'?(options.upper?31:29):mode==='galley'&&options.table?16:views[mode].photo;
 if(prefs.matches)for(let k of Object.keys(goal))state[k]=k==='aim'?[...goal.aim]:goal[k];
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
function preset(k,keep=false,angle=''){
 if(mode==='climate'&&k==='climate'){climate9.view('main');return}
 if(mode==='climate')climate9.leave();
 if(mode==='camp'&&k!=='camp'){site7.edit=false;site7.privacy=false;frame7.drag=null}
 if(k==='camp'){
  site7.privacy=false;site7.edit=false;frame7.drag=null;
  site7.canopy??=true;site7.active=true;syncSky7()
 }
 panel7(false);
 if(specialMode())exitSpecial();
 if(fit.open){if(k==='sleep'&&keep){fitView(false);return}closeFit()}
 if(k==='seats'&&!keep&&!angle){sit(activeSeat);return}
 if(k==='climate')climate9.enter(mode,secondary);
 spin(false);mode=k;secondary=keep?secondary:angle;
 const target=secondary?alternates[secondary]:views[k];
 Object.assign(goal,target,{yaw:state.yaw+wrap(target.yaw-state.yaw),zoom:1,panX:0,panY:0});
 if(!secondary)goal.tilt=overviewTilt8(k);
 if(secondary){state.yaw=goal.yaw;state.tilt=goal.tilt;state.zoom=1;state.panX=state.panY=0;state.frame=goal.frame;state.reach=0}
 refresh()
 if(k==='climate')climate9.view('main',true)
}
function beds(upper,lower){options.upper=upper;options.lower=lower;refresh()}
$('loft').onclick=()=>beds(true,false);
$('bottomBed').onclick=()=>beds(false,true);
$('bothBeds').onclick=()=>beds(true,true);
$('rearView').onclick=()=>preset('sleep',false,secondary?'':'back');
$('cabinView').onclick=()=>preset('galley',false,'cabin');
$('sinkView').onclick=()=>preset('galley',false,'sink');
$('hatchView').onclick=()=>preset('galley');
$('table').onclick=()=>{options.table=!options.table;refresh()};
$('bodyPosts').onclick=$('body8').onclick=()=>changeShade8({ground:false});
$('groundPosts').onclick=$('ground8').onclick=()=>changeShade8({ground:true});
$('extension').oninput=$('reach8').oninput=e=>changeShade8({reach:clamp(e.target.valueAsNumber,1.2,tent.max)});
function setPanel(show){$('curtainPanel').hidden=!show;$('curtainSettings').setAttribute('aria-expanded',String(show))}
$('curtainSettings').onclick=()=>setPanel($('curtainPanel').hidden);
$('closePanel').onclick=()=>setPanel(false);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#privacy,#curtainPanel'))setPanel(false)});
function updateDrapes(){
 const nums=Object.keys(curtainLimits).map(zone=>{
  const k=+$(zone).value;goal[zone]=k*.01;
  if(prefs.matches)state[zone]=goal[zone];
  $(zone+'Out').textContent=k+' %';
  return k
 });
 let closed=nums.every(v=>v===100);
 $('curtainToggle').setAttribute('aria-pressed',closed?'true':nums.some(Boolean)?'mixed':'false');
 $('curtainToggle').title=closed?'Раздвинуть все шторки':'Задвинуть все шторки';
 $('curtainToggle').setAttribute('aria-label',$('curtainToggle').title);
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
for(let zone in curtainLimits)$(zone).oninput=updateDrapes;
$('curtainToggle').onclick=()=>{
 const wasClosed=$('curtainToggle').getAttribute('aria-pressed')==='true';
 for(let zone in curtainLimits)$(zone).value=wasClosed?0:100;
 updateDrapes()
};

// Нейтральная панорама для ориентира при повороте головы. Не изображает место съёмки.
function outsideWindows(){
 const pano=tex(4096,1536,(c,w,h)=>{
   const y0=h*.5;
   let sky=c.createLinearGradient(0,0,0,y0);
   sky.addColorStop(0,'#83adc9');sky.addColorStop(.68,'#b4d2e6');sky.addColorStop(1,'#faf6e9');
   c.fillStyle=sky;c.fillRect(0,0,w,h);
   for(let i=0;i<34;i++){
    const x=rand()*w,y=y0-65-rand()*260;
    for(let k=0;k<8;k++){
     let cx=x+rand()*172,cy=y+rand()*24;
     let mist=c.createRadialGradient(cx,cy,1,cx,cy,54);mist.addColorStop(0,'#fffdf362');mist.addColorStop(1,'#fffae600');
     c.save();c.translate(cx,cy);c.scale(1.7,.42);c.translate(-cx,-cy);c.fillStyle=mist;c.fillRect(cx-60,cy-60,120,120);c.restore()
    }
   }
   for(let layer=0;layer<4;layer++){
    const n=layer+1;
    const series=Array.from({length:10},(_,i)=>[Math.round(3.2*1.72**i)+n,rand()*pi*2,39*.65**i]);
    for(let u=0;u<w;u++){
      let a=u/w*2*pi;
      let height=series.reduce((v,[freq,phase,amp])=>v+amp*sin(a*freq+phase),0);
      let coast=.54+.35*cos(3*a+n*.5)+.2*sin(5*a);
      let edge=Math.min(y0,y0-(92-layer*24+height*.66)*Math.max(.08,coast)-16+n*5);
      c.fillStyle=['#beced4','#a3bac7','#849fa9','#648688'][layer];c.fillRect(u,edge,1.3,y0+1-edge);
      if(layer>1){
       let tip=(2+rand()*7)*Math.max(0,coast);
       c.fillStyle=layer===3?'#658486':'#8ba5ab';c.fillRect(u,edge-tip,1.8,tip+1)
      }
    }
   }
   let sea=c.createLinearGradient(0,y0,0,y0+87);sea.addColorStop(0,'#99bac5');sea.addColorStop(.67,'#b9d1cf');sea.addColorStop(1,'#cad7cd');
   c.fillStyle=sea;c.fillRect(0,y0,w,100);
   for(let i=0;i<6200;i++){c.fillStyle=rand()<.7?'#f8f6e86b':'#7189944b';c.fillRect(rand()*w,y0+rand()*84,2+rand()*26,rand()*1.7)}
   c.fillStyle='#ccc7b5';c.fillRect(0,y0+87,w,h/2);
   for(let i=0;i<15500;i++){
    let x=rand()*w,y=y0+83+rand()*10;
    c.fillStyle=rand()<.65?'#959876':'#d7c3a0';c.fillRect(x,y,rand()*3,rand()*-8)
   }
   // Плавный переход от передней кромки берега к стоянке позади машины.
   for(let x=0;x<w;x++){
    const a=2*pi*x/w;
    let shore=clamp((-sin(a-.27)+.56)*1.5);
    let at=y0+87-94*shore+(rand()-.5)*8;
    c.fillStyle='#b9b794';c.fillRect(x,at,1.3,112+y0-at);
    c.fillStyle='#d2cdbd';c.fillRect(x,at+11,1.3,109+y0-at);
   }
   let soil=c.createLinearGradient(0,y0+101,0,h);soil.addColorStop(0,'#c2bcae');soil.addColorStop(1,'#898b89');
   c.fillStyle=soil;c.fillRect(0,y0+106,w,h/2);
   for(let i=0;i<55000;i++){c.fillStyle=rand()<.5?'#5e534622':'#fff6e322';c.fillRect(rand()*w,y0+108+rand()*600,rand()*5,rand()*3)}
 });
 pano.wrapS=T.RepeatWrapping;
 const horizon=mesh(scene,new T.SphereGeometry(36,96,60),new T.MeshBasicMaterial({map:pano,side:T.BackSide,toneMapped:false}),0,1.58,0);
 horizon.scale.x=-1;horizon.rotation.y=.27;
 return horizon
}
let horizon;
const daylight=new T.PointLight(0xfff7e9,0,2.4,1.65);scene.add(daylight);daylight.position.set(.387,1.79,1.652);
const cabinReflection=new T.WebGLRenderTarget(512,144,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
cabinReflection.texture.colorSpace=T.SRGBColorSpace;
cabinReflection.texture.repeat.x=-1;cabinReflection.texture.offset.x=1;
const rearCamera=new T.PerspectiveCamera(24,3.55,.03,8);
rearCamera.position.set(0,1.845,1.875);rearCamera.lookAt(0,1.456,-2.16);
const mirrorMaterial=new T.MeshBasicMaterial({map:cabinReflection.texture,color:0xd9e1e2,toneMapped:false});
let lastReflection='';
function surroundings(){
 const active=mode==='seats'||inBed();
 const panorama=active&&!usingLight7();
 if(panorama&&!horizon)horizon=outsideWindows();
 if(horizon)horizon.visible=panorama;
 if(usingLight7())setWeather7();else daylight.intensity=active?.72:0;
 if(!active){
  rearMirror.material=mir;
  for(const item of sideMirrors)item.pane.material=mir;
  lastReflection='';return
 }
 if(!lastReflection){
   // Отражение борта и окружения в каждом из двух наружных зеркал.
   for(const item of sideMirrors){
    const {pane,s,mx,mz}=item;
    if(!item.target){
     item.target=new T.WebGLRenderTarget(192,272);
     item.target.texture.colorSpace=T.SRGBColorSpace;
     item.target.texture.repeat.x=-1;item.target.texture.offset.x=1;
     item.view=new T.PerspectiveCamera(54,192/272,.053,52);
     item.view.position.set(mx,1.602,mz-.105);
     item.view.lookAt(mx+1.01*s,1.08,mz-3.85);
     item.reflection=new T.MeshBasicMaterial({map:item.target.texture,color:0xd9e1eb,toneMapped:false})
    }
    pane.visible=false;renderer.setRenderTarget(item.target);renderer.render(scene,item.view);
    renderer.setRenderTarget(null);pane.visible=true;pane.material=item.reflection
   }
 }
 const key=[secondary,options.upper,options.lower,...['cab','sides','rear'].map(k=>Math.round(state[k]*5))].join();
 if(lastReflection!==key){
  lastReflection=key;
  rearMirror.visible=false;renderer.setRenderTarget(cabinReflection);renderer.render(scene,rearCamera);
  renderer.setRenderTarget(null);rearMirror.visible=true;rearMirror.material=mirrorMaterial
 }
}

function stage(){
 if(mode==='climate')return climate9.render();
 sceneSetup7();
 if(mode==="walk")return drawWalk();
 if(mode==="draft")return drawSheet();
 const section=(mode==='lounge'||mode==='sleep')&&!secondary,x=sin(state.yaw),z=cos(state.yaw);
 const showLeft=!section||x<-.045,showRight=!section||x>.045;
 if(showLeft!==left.visible||showRight!==right.visible)renderer.shadowMap.needsUpdate=true;
 left.visible=showLeft;right.visible=showRight;lowerArchL.visible=!showLeft;lowerArchR.visible=!showRight;
 roof.visible=!section;rearPost.visible=tail.visible=!section;
 roofShade.value=section?0:mode==='galley'||secondary?0:mode==='camp'?.46:1;
 night.visible=mode==='sleep'&&options.lower;day.visible=!night.visible;
 bunk.visible=upperNight.visible=mode==='sleep'&&options.upper;folded.visible=!bunk.visible;
 unfold(state.frame,state.reach,options.ground,mode==='camp'?state.slide:state.frame);
 setLeaf(state.openLeaf*clamp((state.frame-.56)/.44));
 placeCurtains(state);
 galleyLight.intensity=mode==='galley'?3.25:mode==='camp'?1.68:secondary?1.38:0;
 lampGlow.intensity=secondary==='cabin'?.16:.23;
 bedFill.intensity=inBed()?.236:0;
 if(inBed())bedFill.position.set(0,rest.i<2?2.013:1.291,-.084);
 wind.opacity=mode==='seats'||inBed()?.125:.568;
 tint.opacity=mode==='seats'||inBed()?.285:secondary?.765:.946-.345*Math.max(state.sides,state.rear);
 surroundings();
 if(mode==='camp'){
  const space=fmt6(boundaries7().area,1)+' м²';
  if($('space7').textContent!==space)$('space7').textContent=space;
  if(site7.edit)return drawPlot7()
 }
 if(fit.open){showFit();return}
 if(secondary){
  const view=alternates[secondary],eye=V(...view.eye),gaze=V(-x*cos(state.tilt),-sin(state.tilt),-z*cos(state.tilt));
  if(mode!=="seats"&&!inBed())eye.addScaledVector(V(z,0,-x),state.panX*.13).addScaledVector(V(0,1,0),state.panY*.13);
  camera.position.copy(eye);
  if(inBed()){
   // Сохраняем горизонт и ориентацию при взгляде точно в зенит.
   camera.up.set(-x*sin(state.tilt),cos(state.tilt),-z*sin(state.tilt));
   const up=state.tilt< -1.52;
   $('zenith').hidden=state.tilt> -pi/2+.001;
   if($('lookUp').getAttribute('aria-pressed')!==String(up)){
    pressed('lookUp',up);$('lookUp').textContent=up?'К ногам':'Вверх';
    $('lookUp').title=up?'Посмотреть вдоль постели':'Посмотреть вертикально вверх'
   }
  }
  camera.lookAt(eye.clone().add(gaze));camera.up.set(0,1,0);
  camera.fov=clamp(2*Math.atan(Math.tan(view.fov*pi/360)/Math.max(mode==="seats"||inBed()?.635:.5,Math.min(1,aspect))/state.zoom)*180/pi,15,113);
  camera.clearViewOffset();camera.aspect=aspect;camera.updateProjectionMatrix();renderer.render(scene,camera);return
 }
 if(mode==='camp'||earth7.visible&&mode==='outside'){
  const patio=mode==='camp'&&!site7.privacy,portrait=aspect<.94;
  const span=patio?9.91:mode==='outside'?7.84:6.58;
  // При узком экране расширяем угол обзора, чтобы не увести камеру за деревья.
  const extent=Math.max(span/aspect,patio?5.59:4.66);
  const a=Math.max(state.fov*pi/360,Math.atan(extent/(16.8*state.zoom)));
  const distance=extent/(2*Math.tan(a)*state.zoom)+(patio?1.06:.54)/Math.max(1,state.zoom);
  const normal=V(x*cos(state.tilt),sin(state.tilt),z*cos(state.tilt)),side=V(z,0,-x);
  const target=V(...state.aim).addScaledVector(side,state.panX).addScaledVector(normal.clone().cross(side),state.panY);
  camera.position.copy(target).addScaledVector(normal,distance);camera.position.y=Math.max(.15,camera.position.y);
  camera.lookAt(target);camera.fov=a*360/pi;
  camera.setViewOffset(widthPx,heightPx,0,portrait?heightPx*.048:heightPx*.013,widthPx,heightPx);
  renderer.render(scene,camera);return
 }
 let mobile=widthPx<=670&&aspect<1,vertical=heightPx<=560&&aspect>1;
 let span=state.span*(mobile?(mode==='outside'?.803:.852):vertical?.98:1);
 let height=Math.max(state.depth*(vertical?1.14:1),span/aspect);
 let distance;
 let normal=V(x*cos(state.tilt),sin(state.tilt),z*cos(state.tilt));
 let center=V(...state.aim),h=V(z,0,-x),v=normal.clone().cross(h);
 const angle=Math.tan(state.fov*pi/360);
 let natural=height/(2*angle),need=0;
 if(mode!=='galley'){
 let points=[];
 for(let i of both)for(let j of both)for(let k of both){
  points.push(V(i*.818,k<0?.29:section?1.925:2.08,j*(k>0?2.16:2.52)));
  points.push(V(i*.729,k<0?.005:1.04,j*1.532))
 }
 if(state.frame>0.01)for(let i of both)points.push(V(tent.x+state.reach,1.97,i*tent.length/2+tent.z),V(tent.x+state.reach,options.ground?0:1.95,i*1.47+tent.z),V(i*.72,2.44,-2.445-1.87*state.frame));
 let limX=mobile?.466:.434,limY=mobile?.32:vertical?.396:heightPx<700?.338:.36;
 for(let p of points){p.sub(center);
 need=Math.max(need,p.dot(normal)+Math.max(abs(p.dot(h))/(limX*aspect*2*angle),abs(p.dot(v))/(limY*2*angle)))}
 }
 distance=Math.max(natural,need)/state.zoom;
 center.addScaledVector(h,state.panX).addScaledVector(v,state.panY);
 camera.position.copy(center).addScaledVector(normal,distance);camera.lookAt(center);
 // В разрезах держим камеру перед деревьями даже на узком экране.
 if(earth7.visible&&distance>8.5){
  camera.position.copy(center).addScaledVector(normal,8.5);
  camera.fov=360/pi*Math.atan(angle*distance/8.5)
 }else camera.fov=state.fov;
 camera.setViewOffset(widthPx,heightPx,0,offset+(mode==='outside'?0:widthPx<=670?25:16),widthPx,heightPx);
 renderer.render(scene,camera);drawPins();projectBeds()
}
const keys=['slide','yaw','tilt','zoom','fov','span','depth','panX','panY','frame','reach','openLeaf','sides','rear','cab'];
function step(t){
 let dt=clamp((t-stamp)/1000,.003,.075);stamp=t;let changed=needs;needs=false;
 if(mode==="walk"&&tickWalk(dt))changed=true;
 if(mode==='climate'&&climate9.tick(dt))changed=true;
 const landscapeMotion=mode!=='climate'&&tickWeather7(t);
 if(landscapeMotion&&t-(site7.previousFrame||0)>49){site7.previousFrame=t;changed=true}
 if(rotate&&!document.querySelector('dialog[open]')){goal.yaw+=dt*.295;changed=true}
 if(!pointers.size&&Math.abs(vel)+Math.abs(drift)>.006){
 goal.yaw+=vel*dt;goal.tilt=clamp(goal.tilt+drift*dt,tiltMin(),1.551);vel*=Math.exp(-dt*7);drift*=Math.exp(-dt*7);changed=true}
 let f=1-Math.exp(-dt*(pointers.size?39:10.7));
 for(let k of keys){
 let diff=goal[k]-state[k];
 if(abs(diff)>.00025){state[k]+=diff*(k==='frame'?1-Math.exp(-dt*7.9):f);changed=true}
 else if(diff!==0){state[k]=goal[k];changed=true}
 if(['slide','frame','reach','openLeaf','cab','sides','rear'].includes(k)&&diff!==0)renderer.shadowMap.needsUpdate=true}
 for(let i=0;i<3;i++){let d=goal.aim[i]-state.aim[i];if(d){state.aim[i]+=abs(d)<.00025?d:d*f;changed=true}}
 if(changed)stage();
 if(changed||rotate||landscapeMotion) requestAnimationFrame(step);else animating=false
}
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
// Полноэкранные режимы используют общую сцену, но не меняют расстановку из «Ночлега».
const specialMode=()=>mode==='walk'||mode==='draft';
const wt={p:V(),yaw:0,tilt:0,height:175,duck:false,pose:'free',seat:-1,bed:-1,
 upper:false,lower:false,baby:false,table:true,light:true,flap:false,reach:0,keys:new Set(),jx:0,jy:0,
 target:null,travel:null,focus:'',open:{},amount:{}};
const hinges={slide:'Сдвижная дверь',hatch:'Задняя дверь',driver:'Дверь водителя',passenger:'Дверь пассажира'};
for(let [id,item] of Object.entries(lockers))hinges[id]=item.name;
for(let id in hinges)wt.amount[id]=wt.open[id]=0;
const walkLight=new T.PointLight(0xffe6bc,0,3.8,1.55);
walkLight.position.set(.085,1.903,-1.34);scene.add(walkLight);
const gravel=tex(512,512,c=>{
 c.fillStyle='#b8b3a5';c.fillRect(0,0,512,512);
 for(let i=0;i<35000;i++){c.fillStyle=rand()<.48?'#716c5b40':'#faf2d646';c.fillRect(rand()*512,rand()*512,rand()*4,rand()*3)}
});
gravel.wrapS=gravel.wrapT=T.RepeatWrapping;gravel.repeat.set(28,28);
const yard=mesh(scene,new T.CircleGeometry(27,80),mat(0xe0ded2,0,1,{map:gravel}),0,-.008,0);
yard.rotation.x=-pi/2;yard.receiveShadow=true;yard.visible=false;
const sections6=[body,left,right,roof,tail,rearPost];
let oldMode='outside',oldAngle='',msgClock;
function message6(s){
 clearTimeout(msgClock);$('message6').hidden=false;$('message6').textContent=s;
 msgClock=setTimeout(()=>$('message6').hidden=true,3600)
}
function stopWalking(){wt.keys.clear();wt.jx=wt.jy=0;$('joy6').firstChild.style.transform=''}
function exitSpecial(){
 shadePanel8(false);
 stopWalking();wt.travel=null;wt.focus='';pointers.clear();frost.emissiveIntensity=.31;lensLight.emissiveIntensity=.42;
 for(let id of ['menu6','baby6','cal6'])if($(id).open)$(id).close();
 leaveSheet();renderer.clippingPlanes=[];van.scale.set(1,1,1);
 for(let s of both)cabDoors[s].parent.rotation.y=0;
 for(let {g} of Object.values(lockers))if(g!==shutter)g.parent.rotation.y=0;
 shutter.scale.y=1;infant.visible=yard.visible=false;walkLight.intensity=0;dining.visible=true;
 $('special').hidden=true;document.body.classList.remove('explore','blue6');
 mode='outside';secondary='';lastReflection='';renderer.shadowMap.needsUpdate=true;
 van.updateMatrixWorld(true)
}
function special6(which){
 if(specialMode())return;
 oldMode=mode;oldAngle=secondary;
 site7.walking=which==='walk'&&mode==='camp';
 if(site7.walking){
  wt.open.hatch=wt.amount.hatch=+rearOpen7();wt.open.slide=wt.amount.slide=+sideOpen7();
  wt.flap=false
 }
 if(fit.open){closeFit();oldAngle=''}
 preset('outside');setPanel(false);spin(false);pointers.clear();
 mode=which;secondary='';
 const walk=which==='walk';
 document.body.classList.add('explore');document.body.classList.toggle('blue6',!walk);
 $('special').hidden=false;$('walker').hidden=!walk;$('drafter').hidden=walk;
 $('mode6').textContent=walk?'Прогулка':'Hiace · 010';
 left.visible=right.visible=roof.visible=tail.visible=rearPost.visible=true;
 lowerArchL.visible=lowerArchR.visible=false;
 sleepers.visible=cushions.visible=false;seatHeads.forEach(h=>h.visible=true);
 bedFill.intensity=galleyLight.intensity=0;
 placeCurtains(state);unfold(0,0,false);setLeaf(0);surroundings();
 if(walk){
  $('message6').hidden=true;yard.visible=true;
  wt.reach=reach7();if(usingLight7())wt.light=site7.lights.salon;
  jump6(wt.reach?'awning':'entrance');
  if(site7.walking){wt.p.set(4.79,1.64,.591);wt.yaw=1.41;wt.tilt=.187}
  syncShade8()
 }else{resetSheet();updateSheet(true)}
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
$('walk').onclick=()=>special6('walk');$('draft').onclick=()=>special6('draft');
$('leave6').onclick=()=>{exitSpecial();preset(oldMode,false,oldAngle)};
const spots6={
 entrance:['У боковой двери',2.52,.08,pi/2,.194],
 awning:['У маркизы',5.97,3.54,.974,.105],
 outsideRear:['За машиной',-.24,-4.75,pi,.145],
 inside:['В салоне',.48,.168,.63,.54],
 aisle:['В проходе',.376,-.739,.258,.49],
 cook:['У мойки',.007,-1.371,-.536,.548],
 kitchen:['У холодильника',.052,-1.334,.61,.62],
 driverSide:['Справа у кабины',-2.37,1.275,-1.64,.214],
 passengerSide:['Слева у кабины',2.37,1.275,1.64,.214]
};
function inLounge6(x,z){return abs(x)<.79&&z> -2.46&&z<1.04}
function toggleLight6(){
 wt.light=!wt.light;
 if(usingLight7()){for(let k in site7.lights)site7.lights[k]=wt.light;applyWeather7()}
 syncWalk()
}
function eyeLevel(x,z){
 const inside=inLounge6(x,z),throughSide=x>.58&&x<1.04&&abs(z)<.42;
 const throughHatch=abs(x)<.26&&z< -2.21&&z> -2.76;
 const floor=.554*clamp(Math.min((1.02-abs(x))/.38,(z+2.72)/.41));
 let cap=throughSide?1.77:throughHatch?2.095:inside?(abs(x)>.48?1.84:2.142):2.32;
 if(wt.upper&&abs(x)<.78&&z> -1.118&&z<.98)cap=1.48;
 if(inside&&abs(x)>.284&&z> -1.15)cap=Math.min(1.982,cap);
 return Math.min(cap,floor+(wt.duck?.94:(wt.height-11)/100))
}
function jump6(where){
 const [,x,z,yaw,tilt]=spots6[where];wt.travel=null;wt.pose='free';wt.seat=wt.bed=-1;
 wt.duck=false;wt.p.set(x,eyeLevel(x,z),z);wt.yaw=yaw;wt.tilt=tilt;syncWalk()
}
function syncWalk(){
 $('message6').hidden=true;
 const free=wt.pose==='free',bed=wt.pose==='bed';
 const descending=wt.travel?.fold;
 $('fold8').disabled=!!descending;
 $('foldLabel8').textContent=descending?'Спускаюсь…':wt.upper?'Убрать полку':'Разложить полку';
 $('fold8').title=bed&&wt.bed<2?'Спуститься и убрать верхнюю полку':$('foldLabel8').textContent;
 pressed('fold8',wt.upper);
 $('rise6').hidden=free;$('rise6').textContent=bed&&wt.bed<2?'Спуститься':'Встать';
 $('duck6').hidden=!free;$('duck6').textContent=wt.duck?'Выпрямиться':'Присесть';
 $('joy6').hidden=!free;$('loft6').hidden=bed&&wt.bed<2;$('lie6').hidden=bed&&wt.bed>=2;
 $('babyBtn').textContent=wt.baby?'Люлька № 7':'Автолюлька';pressed('babyBtn',wt.baby);
 $('mode6').textContent=free?'Прогулка':bed?bedNames[wt.bed]:'Место № '+(wt.seat+1);
 seatHeads.forEach((h,i)=>h.visible=i!==wt.seat);
 lastReflection='';renderer.shadowMap.needsUpdate=true;drawAgain()
}
function seating6(i){
 if(i===6&&wt.baby){message6('Место № 7 занято люлькой');return}
 if(i>1)wt.lower=false;
 const [, ,eye,yaw,tilt]=places[i];
 stopWalking();wt.travel=null;wt.pose='sit';wt.seat=i;wt.bed=-1;
 wt.p.set(...eye);wt.yaw=yaw;wt.tilt=tilt;syncWalk()
}
// Подъём через свободный торец полки у кухни, затем поворот взгляда вдоль постели.
function climb6(i,down=false,fold=false){
 const high=i<2;
 if(!down&&!high&&wt.baby){message6('Сначала уберите люльку с дивана');return}
 if(!down){if(high)wt.upper=true;else wt.lower=true}
 stopWalking();wt.seat=-1;wt.bed=down?-1:i;wt.pose=down?'free':'bed';wt.duck=false;
 const x=baseX[i],level=high?1.97:1.161;
 let path=[[.125,1.46,-1.354],[.107,level,-1.286],[x,level,-1.067],[x,level,-.761]];
 if(!high)path[2]=[clamp(x,-.215,.16),level,-1.043];
 if(down)path=path.reverse();
 wt.p.set(...path[0]);wt.yaw=pi;wt.tilt=high?.035:-.064;
 if(prefs.matches){wt.p.set(...path[3]);wt.travel=null;if(fold)wt.upper=false}
 else wt.travel={path,t:0,down,high,fold};
 syncWalk()
}
function getUp6(){
 if(wt.pose==='bed'){climb6(wt.bed,true);return}
 const i=wt.seat;
 if(i<2){wt.open[i?'passenger':'driver']=1;jump6(i?'passengerSide':'driverSide')}
 else jump6('inside')
}
function foldLoft8(){
 if(wt.travel?.fold)return;
 if(wt.pose==='bed'&&wt.bed<2){climb6(wt.bed,true,true);return}
 // При обычном спуске доходим до прохода, затем складываем полку.
 if(wt.upper&&wt.travel?.down&&wt.travel.high){wt.travel.fold=true;syncWalk();return}
 wt.upper=!wt.upper;
 if(wt.upper&&wt.pose==='free')wt.p.y=Math.min(wt.p.y,eyeLevel(wt.p.x,wt.p.z));
 syncWalk()
}
$('fold8').onclick=foldLoft8;
function flip6(id){
 if(id==='slide'&&wt.open.slide&&wt.p.x>.64&&wt.p.x<1.08&&wt.p.z>-.52&&wt.p.z<.9){message6('Отойдите от бокового проёма');return}
 if(id==='hatch'&&wt.open.hatch&&abs(wt.p.z+2.47)<.24&&abs(wt.p.x)<.75){message6('Отойдите от заднего проёма');return}
 if(id==='hatch')wt.flap=false;
 if(lockers[id]&&!wt.open[id])for(let k in lockers)wt.open[k]=0;
 wt.open[id]=1-wt.open[id];syncWalk()
}
function menu6(title,rows,height=false){
 stopWalking();$('menuTitle').textContent=title;const m=$('choices6');m.replaceChildren();
 for(const [text,fn,key] of rows){
  const b=document.createElement('button');b.textContent=text;b.disabled=!fn;
  if(key)b.id='pick_'+key;
  b.onclick=()=>{$('menu6').close();fn()};m.append(b)
 }
 if(height){
  const l=document.createElement('label');l.innerHTML='Рост, см <input id="myHeight" type="number" min="110" max="215">';
  const n=l.lastChild;n.value=wt.height;
  n.onchange=()=>{wt.height=clamp(Math.round(+n.value||175),110,215);n.value=wt.height;drawAgain()};m.append(l)
 }
 $('menu6').showModal()
}
$('walkMap').onclick=()=>menu6('Куда перейти',Object.entries(spots6).map(([k,a])=>[a[0],()=>jump6(k),k]),true);
$('chair6').onclick=()=>menu6('Где сесть',places.map(([name,area],i)=>[
 (i+1)+' · '+(wt.baby&&i===6?'Занято люлькой':i<2?name:name+' · '+(i<5?'у кабины':'у кухни')),
 wt.baby&&i===6?null:()=>seating6(i),'chair'+i]));
function berth6(start){
 menu6(start?'Лечь на диванах':'Подняться на полку',[start,start+1].map(i=>[bedNames[i],()=>climb6(i),'berth'+i]))
}
$('loft6').onclick=()=>berth6(0);$('lie6').onclick=()=>berth6(2);
$('rise6').onclick=getUp6;$('duck6').onclick=()=>{wt.duck=!wt.duck;syncWalk()};
$('turn6').onclick=()=>{wt.yaw+=pi;wt.tilt=.08;drawAgain()};
$('babyBtn').onclick=()=>{
 stopWalking();$('try6').textContent=wt.baby?'Убрать люльку':'Примерить на месте № 7';$('baby6').showModal()
};
$('try6').onclick=()=>{
 $('baby6').close();wt.baby=!wt.baby;wt.lower=wt.upper=false;wt.table=!wt.baby;
 jump6('inside');wt.p.set(.391,1.6,-.19);wt.duck=true;wt.yaw=1.219;wt.tilt=.335;
 if(wt.baby)message6('№ 7 · Примерка против хода. Крепления не проверены')
};
function setDining(){
 if(wt.baby){message6('Для возврата стола уберите автолюльку');return}
 if(wt.pose==='bed'&&wt.bed>=2)getUp6();
 if(wt.lower)wt.table=true;else wt.table=!wt.table;
 wt.lower=false;
 if(wt.table&&wt.pose==='free'&&wt.p.x<.3&&abs(wt.p.z)<.34)jump6('inside');
 syncWalk()
}
function flap6(){wt.flap=!wt.flap;if(wt.flap)wt.open.hatch=1;syncWalk()}
function arrange6(){
 if(wt.pose==='bed'||wt.pose==='free'&&wt.p.x<.31&&abs(wt.p.z)<.35)jump6('cook');
 wt.lower=wt.upper=false;wt.table=!wt.baby;syncWalk()
}
// Переход из списка выбирает точку для осмотра предмета. Нажатие в сцене сохраняет положение.
const cabinetViews={
 fridge:[.095,-2.226,2.127,.724],high:[.114,-1.263,.705,.379],
 low:[-.132,-1.119,-.898,.741],spice:[-.13,-1.133,-.911,.417],
 small:[.291,-1.144,1.249,.742],sinkDoor:[-.139,-1.391,-.467,.846]
};
function inspect6(id){
 if(id==='shutter'||id==='hatch'){jump6('outsideRear');if(id==='shutter'){wt.open.hatch=1;wt.p.set(-.31,1.58,-3.676);wt.yaw=pi-.145;wt.tilt=.178}}
 else if(cabinetViews[id]){
  jump6('kitchen');const [x,z,yaw,tilt]=cabinetViews[id];
  wt.duck=id!=='high';wt.p.set(x,eyeLevel(x,z),z);wt.yaw=yaw;wt.tilt=tilt
 }else jump6(id==='slide'?'entrance':id+'Side');
 flip6(id)
}
$('things').onclick=()=>menu6('Предметы',[
 [site7.canopy?'Свернуть маркизу':'Развернуть маркизу',toggleShade8,'awning'],
 [wt.upper?'Убрать верхнюю полку':'Разложить полку',foldLoft8,'loft'],
 ...Object.entries(hinges).map(([k,name])=>[name+(wt.open[k]?' · закрыть':' · открыть'),()=>inspect6(k),k]),
 [wt.table&&!wt.lower?'Убрать стол':'Вернуть стол',setDining,'table'],
 [wt.flap?'Сложить столик':'Задний столик',()=>{jump6('outsideRear');flap6()},'flap'],
 ['Дневной салон',arrange6,'day'],
 [wt.light?'Погасить свет':'Включить свет',()=>{toggleLight6()},'light'],
 ['Шторки',()=>$('curtainToggle').click(),'curtains']
]);
// Контуры ограничивают положение точки обзора. Открытые створки не участвуют
// в расчёте места для тела. В заднем проходе идём вдоль оси между тумбами.
function free6(x,z){
 if(site7.walking&&(abs(x)>1.07||z< -2.72||z>2.91)){
  for(const item of objects7)if(item.visible&&nearItem7(item,x,z,.088))return false
 }
 if(abs(x)>8||abs(z)>8)return false;
 if(abs(x)>1.106||z>2.917||z< -2.766)return true;
 if(x>.63&&abs(z)<.339&&wt.amount.slide>.91)return true;
 if(abs(x)<.148&&z< -2.155&&wt.amount.hatch>.88)return true;
 if(x<-.636||x>.646||z> .345||z< -2.242)return false;
 if(z>-.335)return !(wt.lower&&x<.377)&&!(wt.table&&!wt.lower&&x<.301&&abs(z)<.332);
 if(z> -1.154)return x>.373&&x<.413;
 if(z> -1.232)return x>-.153&&x<.411;
 return x>-.143&&x<(z< -1.721?.135:.304)
}
function tickWalk(dt){
 let changed=false;
 const reach=reach7();
 if(wt.reach!==reach){
  const delta=reach-wt.reach;
  wt.reach=prefs.matches||abs(delta)<dt*2.35?reach:wt.reach+Math.sign(delta)*dt*2.35;
  renderer.shadowMap.needsUpdate=true;changed=true
 }
 for(let id in hinges){
  const d=wt.open[id]-wt.amount[id];if(!d)continue;
  wt.amount[id]+=prefs.matches?d:clamp(d,-dt*1.72,dt*1.72);renderer.shadowMap.needsUpdate=true;changed=true
 }
 if(wt.travel){
  const tr=wt.travel;tr.t=Math.min(1,tr.t+dt/.95);
  const a=tr.t*tr.t*(3-2*tr.t)*3,k=Math.min(2,Math.floor(a));
  wt.p.set(...tr.path[k]).lerp(V(...tr.path[k+1]),a-k);
  if(tr.t===1){
   wt.travel=null;
   if(tr.fold){wt.upper=false;syncWalk()}
  }
  return true
 }
 if(document.querySelector('dialog[open]'))return changed;
 const key=k=>+wt.keys.has(k);
 const yaw=key('ArrowLeft')-key('ArrowRight'),tilt=key('ArrowDown')-key('ArrowUp');
 if(yaw||tilt){wt.yaw+=yaw*dt*1.86;wt.tilt=clamp(wt.tilt+tilt*dt*1.6,-1.563,1.56);changed=true}
 if(wt.pose!=='free')return changed;
 const u=key('KeyD')-key('KeyA')+wt.jx,v=key('KeyW')-key('KeyS')-wt.jy;
 const {p}=wt;
 if(u||v){
  let speed=(inLounge6(p.x,p.z)?.76:1.94)*(wt.duck?.58:1)*dt/Math.max(1,Math.hypot(u,v));
  const n=Math.ceil(speed/.016),dx=(u*cos(wt.yaw)-v*sin(wt.yaw))*speed/n,dz=(-u*sin(wt.yaw)-v*cos(wt.yaw))*speed/n;
  for(let i=0;i<n;i++){
   // Мягко направляем в узкий проход у торца заднего дивана.
   if(p.x>.28&&p.x<.489&&((dz<0&&p.z>=-.335&&p.z+dz<-.335)||(dz>0&&p.z<=-1.154&&p.z+dz> -1.154)))p.x=.392;
   if(dz<0&&p.x>.278&&p.x<.42&&p.z>=-1.232&&p.z< -1.154)p.x=Math.max(.269,p.x+dz*1.94);
   if(dz>0&&p.x>.16&&p.x<.392&&p.z>=-1.232&&p.z< -1.154)p.x=Math.min(.392,p.x+dz*3.86);
   if(free6(p.x+dx,p.z))p.x+=dx;
   if(free6(p.x,p.z+dz))p.z+=dz
  }
  changed=true
 }
 const diff=eyeLevel(p.x,p.z)-p.y;
 if(abs(diff)>.0005){p.y+=diff*(prefs.matches?1:1-Math.exp(-dt*15));changed=true}
 return changed
}
function mapWalk(){
 const c=$('map6').getContext('2d');c.setTransform(2,0,0,2,114,158);c.clearRect(-57,-79,114,158);
 const scale=Math.min(22,45/Math.max(abs(wt.p.x),wt.reach?tent.x+wt.reach:.1),67/Math.max(abs(wt.p.z),.1));c.scale(-scale,-scale);
 if(canopy.visible){
  c.fillStyle='#267c7430';c.strokeStyle='#28736b';c.lineWidth=.065;
  const z=tent.z-tent.length/2;
  c.fillRect(tent.x,z,wt.reach,tent.length);c.strokeRect(tent.x,z,wt.reach,tent.length)
 }
 c.lineWidth=.065;c.fillStyle='#d5dfda';c.strokeStyle='#294948';
 c.beginPath();c.roundRect(-.85,-2.56,1.7,5.15,.22);c.stroke();c.fill();
 c.fillStyle='#78918c';
 for(let s of both){c.fillRect(.416*s-.28,1.245,.56,.58);c.fillRect(s>0?.29:-.756,-2.302,.479,1.16)}
 for(let [x,z,w,d] of [[-.65,.445,1.35,.512],[-.72,-.965,1.023,.512]])c.fillRect(x,z,w,d);
 if(wt.baby){c.fillStyle='#a3562b';c.fillRect(-.684,-.79,.435,.693)}
 if(wt.table&&!wt.lower){c.fillStyle='#b28a5d';c.fillRect(-.59,-.261,.802,.522)}
 if(wt.lower)c.fillRect(-.64,-.51,.931,1.028);
 if(wt.open.slide||wt.open.hatch){c.fillStyle='#fffef9';if(wt.open.slide)c.fillRect(.8,-.4,.15,1.24);if(wt.open.hatch)c.fillRect(-.641,-2.617,1.282,.159)}
 c.translate(wt.p.x,wt.p.z);c.rotate(-wt.yaw);c.scale(22/scale,22/scale);c.fillStyle='#d75d29';c.strokeStyle='#fff';c.lineWidth=.079;
 c.beginPath();c.moveTo(0,-.52);c.lineTo(.255,.244);c.lineTo(0,.15);c.lineTo(-.255,.244);c.closePath();c.stroke();c.fill()
}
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

// Чертежи. Все длины в метрах. Метки привязаны к мировым точкам,
// плоские отрезки хранятся только в той проекции, где были проведены.
const elevations={
 top:['Сверху',V(0,1,0),V(1,0,0),'y',0,2.421,'от земли'],
 side:['Сбоку',V(-1,0,0),V(0,1,0),'x',-.856,.856,'от левого борта'],
 front:['Спереди',V(0,0,1),V(0,1,0),'z',-2.5965,2.668,'от кормы'],
 rear:['Сзади',V(0,0,-1),V(0,1,0),'z',-2.668,2.5965,'от носа']
};
const sheet={view:'top',shell:'slice6',geo:false,lines:[],first:null,hover:null,zoom:1,dx:0,dy:0,measure:{},
 cam:new T.OrthographicCamera(-1,1,1,-1,.01,40),plane:new T.Plane(),scale:1,point:V(),w:0,h:0};
const paper=$('lines6'),pen=paper.getContext('2d');
for(let photo of document.querySelectorAll('[data-check-photo]')){
 photo.onclick=()=>{current=Number(photo.dataset.checkPhoto)-1;$('photos').click()}
}
const faded=new Map(),origMaterial=new Map();
for(const g of sections6)g.traverse(o=>{
 if(!o.isMesh)return;
 const m=o.material;
 origMaterial.set(o,m);
 if(!faded.has(m)){
  const clone=m.clone();clone.transparent=true;clone.depthWrite=false;clone.opacity=.123;clone.forceSinglePass=true;
  faded.set(m,clone)
 }
});
const sheetFields=[
 ['z','Длина по бамперам',5.2645,450,620],['x','Ширина по бортам',1.712,145,215],['y','Высота крыши',2.421,200,310],
 ['tw','Ширина стола',.802,40,104],['td','Глубина стола',.522,28,83],
 ['bl','Длина верхней постели',1.971,155,211],['bw','Ширина верхней постели',1.393,96,145]
];
const realColor='#14795a',photoColor='#a6550a',ideaColor='#606e82',blueInk='#0b6371';
const fmt6=(n,d=1)=>Number(n.toFixed(d)).toString().replace('.',',');
function measured6(k){return sheet.measure[k]?realColor:['x','y','z','z0'].includes(k)?ideaColor:photoColor}
function scales6(){
 const m=sheet.measure,scale=van.scale;
 scale.set(1,1,1);
 for(const [k,,base] of sheetFields.slice(0,3))if(m[k])scale[k]=m[k]/base;
 function resize(g,w,d,x,z){
  g.scale.set(w,1,d);g.position.set(x*(1-w),0,z*(1-d))
 }
 resize(dining,m.tw?m.tw/.802/scale.x:1,m.td?m.td/.522/scale.z:1,-.19,0);
 for(let g of [bunk,upperNight])resize(g,m.bw?m.bw/1.393/scale.x:1,m.bl?m.bl/1.971/scale.z:1,0,-.046);
 van.updateMatrixWorld(true)
}
function leaveSheet(){
 for(let g of [dining,bunk,upperNight]){g.scale.set(1,1,1);g.position.set(0,0,0)}
 for(let [o,m] of origMaterial)o.material=m;
 for(let o of scene.children)if(o.userData.sheetShadow){o.visible=true;delete o.userData.sheetShadow}
 sheetTouches.clear()
}
for(const [k,name,base,min,max] of sheetFields){
 const row=document.createElement('label');
 row.innerHTML=name+' <input id="real_'+k+'" type="number" step="0.1" min="'+min+'" max="'+max+'" placeholder="'+fmt6(base*100)+'">';
 $('calInputs').append(row)
}
const cache6='hiace.010.sheet.v1';
try{
 const m=JSON.parse(localStorage.getItem(cache6)||'{}');
 for(const [k,,,min,max] of sheetFields)if(Number.isFinite(m[k])&&m[k]>=min/100&&m[k]<=max/100)sheet.measure[k]=m[k]
}catch{}
$('openCal').onclick=()=>{
 for(const [k] of sheetFields)$('real_'+k).value=sheet.measure[k]?+(sheet.measure[k]*100).toFixed(1):'';
 $('cal6').showModal()
};
$('clearCal').onclick=()=>{for(const [k] of sheetFields)$('real_'+k).value=''};
$('calForm').onsubmit=e=>{
 e.preventDefault();sheet.measure={};
 for(const [k] of sheetFields){let v=$('real_'+k).valueAsNumber;if(v>0)sheet.measure[k]=v/100}
 try{localStorage.setItem(cache6,JSON.stringify(sheet.measure))}catch{}
 $('cal6').close();sheet.lines=[];resetSheet();updateSheet()
};
const layout6=()=>$('layout6').value;
const hasTop=()=>['up','both'].includes(layout6());
const hasBottom=()=>['low','both'].includes(layout6());
const side6=()=>elevations[sheet.view];
function beginSheet(){
 for(let [o,m] of origMaterial)o.material=sheet.shell==='glass6'?faded.get(m):m;
 for(let o of scene.children)if(o.visible&&o.isMesh&&o.material.transparent&&o.geometry.type==='PlaneGeometry'){
  o.userData.sheetShadow=true;o.visible=false
 }
 night.visible=hasBottom();day.visible=!night.visible;
 bunk.visible=upperNight.visible=hasTop();folded.visible=!bunk.visible;
 infant.visible=layout6()==='child';dining.visible=!infant.visible;
 placeCurtains({sides:0,cab:0,rear:0});roofShade.value=.065;
 wind.opacity=.39;tint.opacity=.81;lampGlow.intensity=0;
 scales6()
}
function sheetSpec(){
 const {x,y,z}=van.scale;
 let dims=sheetFields.slice(0,3).map(([k,name,base])=>[name,base*van.scale[k],k]);
 dims.push(['Колёсная база',(axles[1]-axles[0])*z,'z0']);
 if(day.visible){
  dims.push(['Диван у кабины',1.345*x,''],['Диван у кухни',1.021*x,'']);
  if(dining.visible)dims.push(['Стол поперёк',.802*x*dining.scale.x,'tw'],['Стол вдоль',.522*z*dining.scale.z,'td'])
  else dims.push(['Люлька · габарит',.435*x,'z0'])
 }else dims.push(['Низ · длина',2.044*z,''],['Низ · узкая часть',1.021*x,'']);
 if(hasTop())dims.push(['Верх · длина',1.971*z*bunk.scale.z,'bl'],['Верх · ширина',1.393*x*bunk.scale.x,'bw']);
 dims.push(['Дверь вдоль борта',1.364*z,''],['Столешница от пола',(.8615)*y,''],['Пол до свода',1.8275*y,'']);
 // Сетка 1 см в жилой части, границы по внутренней обшивке и тыльной стороне дивана.
 let area=0,volume=0;
 for(let j=0;j<340;j++)for(let i=0;i<148;i++){
  const X=(i-73.5)/100,Z=(j-240.5)/100;
  const front=Z>.441&&X>-.64&&X<.71;
  const rear=Z<-.443&&Z> -1.04&&X<.31;
  const bench=night.visible&&(Z<0?Z>=-1.022&&X<.31:Z<=1.022&&X>-.64&&X<.71);
  const child=infant.visible&&X>-.685&&X<-.249&&Z>-.45&&Z<-.1;
  const table=day.visible&&dining.visible&&abs(X+.19)<.401*dining.scale.x&&abs(Z)<.261*dining.scale.z;
  if(front||rear||child||table||bench||Z< -1.14&&X< (Z< -1.54?-.234:-.329)||
     Z<-.494&&X>(Z> -1.32?.46:Z> -1.79?.4:.227)||Z< -1.07&&Z> -1.75&&abs(X)>.62)continue;
  const under=hasTop()&&abs(Z+.046)<bunk.scale.z*.986&&abs(X)<bunk.scale.x*.698;
  let ceiling=under?1.655:1.946+.435*Math.pow(Math.max(0,1-(X/.745)**2),.27);
  if(!hasTop()&&abs(X)>.49&&Z> -1.1)ceiling=Math.min(ceiling,1.9);
  area+=.0001;volume+=.0001*(ceiling-.5535)
 }
 return {dims,area:'≈ '+fmt6(area*x*z,2)+' м²   ·   '+fmt6(volume*x*z*y,2)+' м³'}
}
function sheetCut(){
 const [,,,axis,min,max,base]=side6(),scaled=van.scale[axis],v=+$('cut6').value/1000;
 const cut=mix(min,max,v)*scaled;
 sheet.plane.normal.copy(side6()[1]).negate();sheet.plane.constant=cut;
 renderer.clippingPlanes=sheet.shell==='slice6'?[sheet.plane]:[];
 $('cut6out').textContent=fmt6((cut-min*scaled)*100)+' см '+base;
 $('cutLabel').hidden=sheet.shell!=='slice6'
}
function updateSheet(initial=false){
 if(initial){
  $('sheet6').classList.toggle('mini6',widthPx<1000||heightPx<550);
  $('collapse6').textContent=$('sheet6').classList.contains('mini6')?'+':'−'
 }
 beginSheet();sheetCut();const info=sheet.spec=sheetSpec();
 $('spec6').innerHTML=info.dims.map(([name,value,k])=>'<div>'+name+'<b style="color:'+measured6(k)+'">'+(sheet.measure[k]?'':'≈ ')+fmt6(value*100)+' см</b></div>').join('');
 $('area6').textContent=info.area;
 $('babyDraft').hidden=!infant.visible;
 for(const b of document.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',String(sheet.view===b.dataset.side));
 for(const k of ['skin6','glass6','slice6'])pressed(k,k===sheet.shell);
 pressed('flat6',!sheet.geo);pressed('real6',sheet.geo);
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
function resetSheet(){sheet.dx=sheet.dy=0;sheet.zoom=1;sheet.hover=sheet.first=null;drawAgain()}
function sliceStart(){
 $('cut6').value=sheet.view==='top'?(hasTop()?751:layout6()==='child'?647:542):500
}
for(const b of document.querySelectorAll('[data-side]'))b.onclick=()=>{
 const first=sheet.geo?sheet.first:null;
 sheet.view=b.dataset.side;resetSheet();sheet.first=first;sliceStart();updateSheet()
};
$('layout6').onchange=()=>{
 sheet.lines=[];resetSheet();sliceStart();updateSheet()
};
for(const id of ['skin6','glass6','slice6'])$(id).onclick=()=>{sheet.shell=id;updateSheet()};
$('cut6').oninput=()=>{sheetCut();renderer.shadowMap.needsUpdate=true;drawAgain()};
$('auto6').onchange=drawAgain;
$('collapse6').onclick=()=>{$('collapse6').textContent=$('sheet6').classList.toggle('mini6')?'+':'−';drawAgain()};
for(const k of ['flat6','real6'])$(k).onclick=()=>{
 sheet.geo=k==='real6';sheet.first=sheet.hover=null;updateSheet()
};
$('undo6').onclick=()=>{
 if(!sheet.first){
  for(let i=sheet.lines.length-1;i>=0;i--)if(showLine(sheet.lines[i])){sheet.lines.splice(i,1);break}
 }
 sheet.first=sheet.hover=null;drawAgain()
};
$('wipe6').onclick=()=>{sheet.first=sheet.hover=null;sheet.lines=[];drawAgain()};
$('grow6').onclick=()=>zoomSheet(1.33);$('shrink6').onclick=()=>zoomSheet(1/1.33);$('fit6').onclick=resetSheet;
function zoomSheet(r,x=sheet.centerX,y=sheet.centerY){
 const zoom=clamp(sheet.zoom*r,.55,10),k=zoom/sheet.zoom;
 sheet.dx+=(x-sheet.centerX)*(1-k);sheet.dy+=(y-sheet.centerY)*(1-k);
 sheet.zoom=zoom;drawAgain()
}
function setupPaper(exporting=false){
 const w=widthPx,h=heightPx,{cam,view}=sheet;
 const top=view==='top',wide=top||view==='side';
 const small=w<680,tiny=h<500;
 const left=exporting?0:!$('sheet6').classList.contains('mini6')&&w>=1000?310:0;
 const right=exporting?0:small?30:62,above=exporting?75:w<1000?tiny?101:130:106,below=exporting?92:tiny?81:117;
 const areaW=w-left-right,areaH=h-above-below;
 const pad=small?47:98;
 let k=Math.min(Math.max(30,areaW-pad)/(wide?5.62*van.scale.z:2.33*van.scale.x),
                Math.max(30,areaH-(tiny?41:small?60:87))/(top?2.16*van.scale.x:2.47*van.scale.y))*sheet.zoom;
 const cx=sheet.centerX=(w+left-right)/2+sheet.dx,cy=sheet.centerY=(h+above-below)/2+sheet.dy;
 sheet.scale=k;
 const mid=sheet.point.set(0,1.21*van.scale.y,.036*van.scale.z);
 cam.left=-cx/k;cam.right=(w-cx)/k;cam.top=cy/k;cam.bottom=(cy-h)/k;
 cam.position.copy(mid).addScaledVector(side6()[1],12);cam.up.copy(side6()[2]);cam.lookAt(mid);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(paper.width!==canvas.width||paper.height!==canvas.height){paper.width=canvas.width;paper.height=canvas.height}
 pen.setTransform(paper.width/w,0,0,paper.height/h,0,0);pen.clearRect(0,0,w,h)
}
function sheetXY(p){
 const q=p.clone().project(sheet.cam);
 return [(1+q.x)*widthPx/2,(1-q.y)*heightPx/2]
}
function mark6(a,b,label,color,manual=false,offset=0){
 const c=pen,[ax,ay]=a,[bx,by]=b,dist=Math.hypot(ax-bx,ay-by);
 if(dist<1){
  if(manual){pen.save();pen.fillStyle=color;pen.font='600 13px Arial';pen.fillText('⊙ '+label,ax,ay);pen.restore()}
  return
 }
 c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));
 const small=widthPx<680||heightPx<490;
 const size=small?10:12;
 c.lineWidth=manual?2.2:1.2;c.strokeStyle=color;
 c.beginPath();c.moveTo(0,offset);c.lineTo(dist,offset);
 for(const x of [0,dist]){
  if(manual){c.moveTo(x+4,0);c.arc(x,0,4,0,2*pi)}
  else{c.moveTo(x,0);c.lineTo(x,offset+(Math.sign(offset)||1)*6);
   c.moveTo(x-3,offset+4);c.lineTo(x+3,offset-4)}
 }
 c.shadowBlur=3;c.shadowColor='white';c.stroke();c.shadowBlur=0;
 c.translate(dist/2,offset);if(bx<ax)c.rotate(pi);
 c.font='600 '+size+'px -apple-system,Arial';c.textAlign='center';c.textBaseline='middle';
 const tw=c.measureText(label).width+11;
 if(dist<tw+9)c.translate(0,-12);
 c.fillStyle=manual?color:'#fffffa';c.beginPath();c.roundRect(-tw/2,-size*.84,tw,size*1.68,6);c.fill();
 c.fillStyle=manual?'white':color;c.fillText(label,0,1);c.restore()
}
function dimension6(){
 const {view,scale:k,centerX:cx,centerY:cy}=sheet;
 const small=widthPx<680||heightPx<490;
 const {x,y,z}=van.scale;
 const top=view==='top',long=top||view==='side';
 const w=long?5.2645*z:1.712*x,h=top?1.712*x:2.421*y;
 const a=cx-w*k/2,b=cx+w*k/2,c=cy-h*k/2,d=cy+h*k/2;
 const label=(v,key)=>(sheet.measure[key]?'':'≈ ')+fmt6(v*100)+' см';
 const line=(u,v,len,key,offset)=>mark6(u,v,label(len,key),measured6(key),false,offset);
 const dx=small?13:27;
 line([a,c],[b,c],w,long?'z':'x',-(top?dx*1.58:dx));
 line([a,c],[a,d],h,top?'x':'y',dx*(long?1:1.73));
 if(long){
  let l=cx+(axles[0]-.036)*z*k,r=cx+(axles[1]-.036)*z*k;
  line([l,d],[r,d],2.89*z,'z0',dx*(top?1.45:1))
 }
 if(k<76||d-c<97)return;
 const proj=(X,Y,Z)=>sheetXY(V(X*x,Y*y,Z*z));
 if(sheet.shell==='skin6')return;
 const cut=sheet.shell==='slice6'?sheet.plane.constant/van.scale[side6()[3]]:Infinity;
 if(top&&cut<.925||view==='side'&&cut<-.33||!long&&cut<0)return;
 if(top){
  if(hasTop()&&cut>=1.656){
   const half=.9855*bunk.scale.z,left=-.046-half,right=-.046+half;
   line(proj(.49,0,left),proj(.49,0,right),2*half*z,'bl',0);
   line(proj(.6965*bunk.scale.x,0,-.57),proj(-.6965*bunk.scale.x,0,-.57),1.393*bunk.scale.x*x,'bw',0)
  }else{
   for(let [xx,len,zz] of [[-.212,1.021,-.698],[.035,1.345,.683]])line(proj(xx+len/2,0,zz),proj(xx-len/2,0,zz),len*x,'',0);
   if(night.visible)line(proj(.171,0,-1.022),proj(.171,0,1.022),2.044*z,'',0);
   else if(dining.visible&&k>127&&cut>=1.192){
    const hw=.401*dining.scale.x,hd=.261*dining.scale.z;
    line(proj(-.19+hw,0,0),proj(-.19-hw,0,0),2*hw*x,'tw',0);
    line(proj(-.19+hw,0,-hd),proj(-.19+hw,0,hd),2*hd*z,'td',-16)
   }
  }
 }else if(view==='side'){
  line(proj(0,1.415,-2.015),proj(0,.5535,-2.015),.8615*y,'',0);
  if(hasTop())line(proj(0,1.76,-.046-.9855*bunk.scale.z),proj(0,1.76,-.046+.9855*bunk.scale.z),1.971*z*bunk.scale.z,'bl',-17)
 }else line(proj(0,2.381,0),proj(0,.5535,0),1.8275*y,'',0)
}
function showLine(q){return !q.view||q.view===sheet.view}
function manual6(){
 const {first:a,hover:b}=sheet;
 const pairs=sheet.lines.filter(showLine);if(a&&b)pairs.push({a,b});
 for(let q of pairs)mark6(sheetXY(q.a),sheetXY(q.b),fmt6(q.a.distanceTo(q.b)*100)+' см',blueInk,true);
 if(a){
  const [x,y]=sheetXY(a);pen.beginPath();pen.arc(x,y,5,0,pi*2);pen.fillStyle=blueInk;pen.fill()
 }
 const last=pairs.at(-1),metric=last?' · '+fmt6(last.a.distanceTo(last.b)*100)+' см':'';
 const s=sheet.geo?'на поверхности':'на листе';
 $('rulerTip').textContent=(a?'Вторая точка ':'Рулетка · Две точки ')+s+metric+(widthPx>720?'   ·   Потяните для сдвига':'')
}
function drawSheet(exporting=false){
 setupPaper(exporting);renderer.render(scene,sheet.cam);
 if($('auto6').checked)dimension6();
 manual6()
}
function sheetPick(x,y){
 const ray=new T.Raycaster();ray.setFromCamera({x:x*2/widthPx-1,y:1-y*2/heightPx},sheet.cam);
 if(!sheet.geo)return ray.ray.at(12,V());
 const candidates=[];
 van.traverseVisible(o=>{if(o.isMesh&&!(sheet.shell==='glass6'&&origMaterial.has(o)))candidates.push(o)});
 return ray.intersectObjects(candidates,false).find(q=>!renderer.clippingPlanes.length||sheet.plane.distanceToPoint(q.point)>=-1e-6)?.point
}
function tapSheet(x,y){
 let p=sheetPick(x,y);
 if(!p){$('rulerTip').textContent='Выберите видимую поверхность модели';return}
 if(!sheet.first)sheet.first=p;
 else if(sheet.first.distanceTo(p)>.0001){
  sheet.lines.push({a:sheet.first,b:p,view:sheet.geo?'':sheet.view});sheet.first=null
 }
 sheet.hover=null;drawAgain()
}
const sheetTouches=new Map();
function span6(){
 const [a,b]=[...sheetTouches.values()];return [Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]
}
paper.onpointerdown=e=>{
 paper.setPointerCapture(e.pointerId);sheetTouches.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0});
 if(sheetTouches.size>1)for(let p of sheetTouches.values())p.d=99
};
paper.onpointermove=e=>{
 const p=sheetTouches.get(e.pointerId);
 if(!p){
  if(sheet.first&&!sheet.geo){sheet.hover=sheetPick(e.clientX,e.clientY);drawAgain()}
  return
 }
 const old=sheetTouches.size===2?span6():null,dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.d+=Math.hypot(dx,dy);p.x=e.clientX;p.y=e.clientY;sheet.hover=null;
 if(old){const [dist,x,y]=span6();if(old[0]>3)zoomSheet(dist/old[0],x,y)}
 else if(p.d>5){sheet.dx+=dx;sheet.dy+=dy;drawAgain()}
};
paper.onpointerup=e=>{
 const p=sheetTouches.get(e.pointerId);sheetTouches.delete(e.pointerId);
 if(p&&p.d<=5)tapSheet(e.clientX,e.clientY)
};
paper.onlostpointercapture=paper.onpointercancel=e=>sheetTouches.delete(e.pointerId);
paper.addEventListener('wheel',e=>{e.preventDefault();zoomSheet(Math.exp(-clamp(e.deltaY*.002,-.5,.5)),e.clientX,e.clientY)},{passive:false});
$('save6').onclick=()=>{
 const output=document.createElement('canvas'),s=sheet.spec,view=side6()[0],layout=$('layout6').selectedOptions[0].text;
 const w=widthPx,h=heightPx,ratio=canvas.width/w,rows=w>780?3:w>500?2:1;
 const extra=Math.ceil(s.dims.length/rows)*24+120;
 output.width=canvas.width;output.height=Math.ceil((h+extra)*ratio);
 const c=output.getContext('2d');c.fillStyle='#f6f7f3';c.fillRect(0,0,output.width,output.height);
 // Снимок в тот же кадр, пока WebGL ещё содержит буфер цвета.
 sheet.hover=null;drawSheet(true);c.drawImage(canvas,0,0);c.drawImage(paper,0,0);drawSheet();
 c.scale(ratio,ratio);c.fillStyle='#183337';c.font='bold 17px Arial';c.fillText('Hiace 010   /   '+view,18,28);
 c.font='13px Arial';c.fillText(layout+'   ·   '+(sheet.shell==='slice6'?'Срез '+$('cut6out').textContent:$(sheet.shell).textContent),18,51,w-36);
 if(infant.visible)c.fillText('Место № 7 · Примерка. Допуск и крепления не подтверждены.',18,73,w-36);
 c.fillText('Свободный пол и объём над ним   '+s.area,18,h+5,w-36);
 s.dims.forEach(([key,v,k],i)=>{
  c.fillStyle=measured6(k);c.fillText(key+'   '+(sheet.measure[k]?'':'≈ ')+fmt6(v*100)+' см',18+(i%rows)*w/rows,h+38+Math.floor(i/rows)*24,w/rows-28)
 });
 c.fillStyle='#324845';c.fillText('Зелёный — замер, охра — по фото, серый — допущение.',18,h+extra-54,w-36);
 c.fillText('Рулетка — по модели. Перед изготовлением проверьте на машине.',18,h+extra-30,w-36);
 const link=document.createElement('a');link.download='Hiace-010-'+sheet.view+'.png';
 output.toBlob(blob=>{link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)})
};

// Ландшафт строится локально. Ось X направлена к маркизе, +Z к носу.
// Один генератор на локацию сохраняет расстановку при повторном входе.
const site7={place:0,hour:17,active:false,lights:{salon:true,kitchen:true,bed:false,awning:true,tail:true},
 power:.75,kelvin:3100,canopy:null,hatch:true,slide:true,privacy:false,edit:false,selected:0,walking:false};
const whitePlace8=7,whiteBackground8=new T.Color(0xffffff);
// В разрезе оставляем в кадре часть пейзажа, сохраняя ручной поворот камеры.
function overviewTilt8(k){
 if(site7.active&&site7.place!==whitePlace8){
  if(k==='lounge')return .455;
  if(k==='sleep')return .34
 }
 return views[k].tilt
}
const earth7=group(scene),landscapes7=[],gear7=group(scene),objects7=[];
earth7.visible=gear7.visible=false;
const color7=n=>new T.Color(n);
const unlit7=(c)=>new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide});
const shine7={sun:{value:V()},day:{value:1},gold:{value:0},tide:{value:0}};
let duskSky7,noiseMap7;
const outdoorFog=new T.FogExp2(0xd7e9ef,.021);
function random7(n){return ()=>{n=n*16807%2147483647;return n/2147483647}}
const skyVertex7=`
 varying vec3 ray7;
 void main(){
  ray7=position;
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position.z=gl_Position.w;
 }`;
const atmosphere7=`
 uniform float day,gold,tide;
 uniform vec3 sun;
 uniform sampler2D noiseMap;
 float n7(vec2 p){return texture2D(noiseMap,p/256.).r;}
 float field7(vec2 p){
  return n7(p)*.5+n7(p*2.08)*.26+n7(p*4.45)*.15+n7(p*8.27)*.09;
 }
 vec3 sky7(vec3 v){
  float h=max(.0,v.y);
  float nearSun=max(0.,dot(v,sun));
  float warmth=gold*(.18+.82*pow(nearSun,3.));
  vec3 horizon=mix(vec3(.135,.215,.34),vec3(.93,.957,.951),day);
  vec3 zenith=mix(vec3(.018,.04,.113),vec3(.136,.51,.804),day);
  horizon=mix(horizon,vec3(1.,.51,.256),warmth);
  vec3 col=mix(horizon,zenith,pow(clamp(h*1.35,0.,1.),.55));
  vec2 p=v.xz/(h+.026);
  float clouds=smoothstep(.486,.775,field7(p*vec2(4.,8.)))*smoothstep(.012,.22,h);
  vec3 lit=mix(vec3(.18,.22,.38),vec3(1.,1.,.995),day);
  col=mix(col,mix(lit,vec3(1.,.723,.531),warmth),clouds*.82);
  float stars=step(.994,fract(sin(dot(floor(p*100.),vec2(23.147,73.439)))*3574.545));
  col+=(1.-smoothstep(.0,.30,length(fract(p*100.)-.5)))*stars*(1.-day)*smoothstep(.12,.25,h);
  float disc=distance(sun,v);
  col+=vec3(1.,.78,.41)*(.27*pow(nearSun,90.)+.24*pow(nearSun,15.))*min(1.,day*3.);
  col=mix(col,vec3(1.,.977,.853),1.-smoothstep(.027,.029,disc));
  float moon=distance(v,normalize(vec3(-.72,.158,-.66)));
  col+=vec3(.28,.29,.34)*exp(-9.*moon)*(1.-day);
  col=mix(col,vec3(.94,.965,1.),(1.-smoothstep(.023,.025,moon))*(1.-day));
  return col;
 }`;
function skyDome7(){
 if(duskSky7)return;
 const r=random7(7432),data=new Uint8Array(256*256);
 for(let i=0;i<data.length;i++)data[i]=r()*255;
 noiseMap7=new T.DataTexture(data,256,256,T.RedFormat);
 noiseMap7.magFilter=noiseMap7.minFilter=T.LinearFilter;
 noiseMap7.wrapS=noiseMap7.wrapT=T.RepeatWrapping;noiseMap7.needsUpdate=true;
 shine7.noiseMap={value:noiseMap7};
 duskSky7=mesh(earth7,new T.SphereGeometry(3,40,22),new T.ShaderMaterial({
  uniforms:shine7,vertexShader:skyVertex7,fragmentShader:atmosphere7+`
  varying vec3 ray7;
  void main(){gl_FragColor=vec4(sky7(normalize(ray7)),1.);}`,
  side:T.BackSide,depthWrite:false,depthTest:false
 }));
 duskSky7.frustumCulled=false;duskSky7.renderOrder=-50
}
function water7(g,river){
 const water=new T.ShaderMaterial({uniforms:{...shine7,river:{value:+river}},side:T.DoubleSide,
 vertexShader:`varying vec3 world7;
 void main(){vec4 p=modelMatrix*vec4(position,1.);world7=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:atmosphere7+`
 varying vec3 world7;
 uniform float river;
 void main(){
  vec3 look=normalize(world7-cameraPosition);
  vec2 p=world7.xz;
  float rip=field7(p*vec2(12.,2.)+vec2(tide,.0));
  vec3 n=normalize(vec3((rip-.5)*.49,1.,.14*(n7(p*vec2(23.,5.))-.5)));
  vec3 v=reflect(look,n);
  float edge=smoothstep(.0,.45,abs(look.y));
  vec3 sea=mix(vec3(.028,.116,.218),mix(vec3(.023,.51,.565),vec3(.067,.37,.352),river),day);
  sea+=rip*.075;
  vec3 col=mix(sky7(v),sea,.27+.6*edge);
  float d=distance(v,sun);
  col+=vec3(1.,.858,.53)*(.9*exp(-19.*d)+.49*exp(-5.*d))*min(1.,day*4.);
  col=mix(col,sky7(normalize(vec3(look.x,.018,look.z))),smoothstep(27.,86.,distance(world7,cameraPosition))*.92);
  gl_FragColor=vec4(col,1.);
 }`});
 const surf=mesh(g,new T.PlaneGeometry(128,168),water,-41,-.134,0);surf.rotation.x=-pi/2
}
function terrain7(g,id,r){
 const town=id===4,winter=id===6,coast=id===0||id===2;
 const base=[0xdac399,0x829857,0x95a466,0x989560,0x777e81,0x9ca86e,0xdbe7f1][id];
 const chalk=tex(768,768,(c,w,h)=>{
  c.fillStyle='#dededb';c.fillRect(0,0,w,h);
  for(let i=0;i<56000;i++){
   c.fillStyle=r()<.5?'#fffef764':'#453f364b';
   c.fillRect(w*r(),h*r(),r()*2.9+.3,r()*1.7+.3)
  }
 });
 chalk.wrapS=chalk.wrapT=T.RepeatWrapping;
 const material=mat(base,0,.98,{map:chalk,envMapIntensity:.22,vertexColors:true});
 const mound=(x,z)=>Math.max(0,Math.hypot(x,z)-7)*.027*(2+sin(x*.6)+cos(z*.76));
 const field=grid(g,material,150,155,(u,v)=>{
  const x=(u-.5)*114,z=(.5-v)*114,line=x+7.8+.65*sin(z*.687)+.38*cos(z*.31);
  const shore=coast?clamp(-line*.42)*(id===2?clamp((x+17+sin(z*.42))*.54):1):0;
  let y=town?0:mound(x,z)*clamp((Math.hypot(x,z)-8)*.16);
  if(coast&&x< -6&&(id===0||x> -16))y=0;
  return [x,-.007+y-1.2*shore,z]
 });
 const geo=field.geometry,p=geo.attributes.position,uv=geo.attributes.uv,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),v=(sin(x*1.4+sin(z*.6))+cos(z*2.7+sin(x)))*.5;
  const faded=clamp((6-Math.hypot(x,z))*.38);
  let b=.927+.069*v+(r()-.5)*(town?.041:.159);
  let col=color7(0xffffff).multiplyScalar(b);
  if(!town&&!winter&&id!==0)col.lerp(color7(0xe4c198),.42*faded+.2*Math.max(0,v));
  if(coast&&p.getY(i)<-.02)col.multiplyScalar(.71);
  colors.push(...col.toArray());uv.setXY(i,x/4,z/4)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));field.receiveShadow=true;
 if(coast)water7(g,id===2)
}
function ridges7(g,id,r){
 for(let layer=0;layer<2;layer++){
  const mat7=mat(layer?0xe3f0fa:0xffffff,0,1,{flatShading:true,vertexColors:true,envMapIntensity:.19});
  const heights=[],N=192;
  for(let i=0;i<=N;i++){
   const a=2*pi*i/N;
   const sea=id===0?clamp((.88-cos(a+2.46))*5):1;
   let y=(id===3?10.3:id===6?8:6.8)*(1+.36*sin(5*a+.6*layer)+.23*cos(11*a)+.11*sin(23*a)+.2*r());
   if(id===3){
    const n=cos(a+2.104);
    y=(6.1+3.1*abs(sin(a*6))+.89*cos(21*a)+r()*.87)*(layer?1:.75);
    if(layer)y+=5.5*Math.pow(Math.max(0,cos(5*a+1.6)),4);
    if(n>.49)y*=.78
   }
   heights.push((layer?1.57:1)*y*sea)
  }
  heights[N]=heights[0];
  const ridge=grid(g,mat7,N,12,(u,v,i,j)=>{
   const a=2*pi*u,d=(layer?51:29)+v*(layer?14:10)+r()*1.65+sin(a*25);
   return [sin(a)*d,v*(heights[i]+r()*1.34)-1.81,d*cos(a)]
  });
  const col=[],p=ridge.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),h=y/(layer?1.57:1),top=id===3?6.48:id===6?4:10.4;
   const c=color7(id===3?0x667678:0x36594f).lerp(color7(0x9197a1),clamp(h/top));
   c.lerp(color7(0xfafcff),clamp((h-top+r()*2)*.74));
   col.push(...c.multiplyScalar(.77+r()*.26).toArray())
  }
  ridge.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 }
}
// Растительность и камни объединены в инстансы. Ветки каждого яруса образуют рваную кромку.
function flora7(g,id,r){
 const winter=id===6,sea=id===0,river=id===2,town=id===4;
 const needles=new T.BufferGeometry(),verts=[],hues=[];
 const put=(p,k)=>{verts.push(...p);hues.push(k,k,k)};
 for(let level=0;level<9;level++){
  const y=.18+.084*level,w=.201*(1-level*.094),N=29,ring=[];
  for(let i=0;i<N;i++){
   let a=i*2*pi/N+level,rad=w*(.58+r()*.46);
   ring.push([sin(a)*rad,y+r()*.051,cos(a)*rad])
  }
  for(let i=0;i<N;i++){
   const a=ring[i],b=ring[(i+1)%N],k=.68+r()*.33;
   put(a,k);put(b,k);put([0,Math.min(1.084,y+.242),0],1.19);
   put(b,.57);put(a,.57);put([0,y+.024,0],.46)
  }
 }
 needles.setAttribute('position',new T.Float32BufferAttribute(verts,3));needles.setAttribute('color',new T.Float32BufferAttribute(hues,3));needles.computeVertexNormals();
 const flat=mat(0xffffff,0,1,{flatShading:true,envMapIntensity:.16});
 const twig=mat(0xffffff,0,1,{vertexColors:true,envMapIntensity:.18});
 const chunks=[],dummy=new T.Object3D();
 function pile(geo,m,shadow=true){
  const values=[];chunks.push({geo,m,shadow,values});
  return (x,y,z,s,h,d,c,a=0,b=0)=>{
   dummy.position.set(x,y,z);dummy.scale.set(s,h,d);dummy.rotation.set(b,a,0);dummy.updateMatrix();
   values.push([dummy.matrix.clone(),new T.Color(c)])
  }
 }
 const pine=pile(needles,twig),bark=pile(new T.CylinderGeometry(.56,1,1,7),flat),rock=pile(new T.DodecahedronGeometry(1,0),flat);
 const leaf=pile(new T.IcosahedronGeometry(1,0),flat),grass=pile(new T.ConeGeometry(1,1,3),flat,false);
 const isWater=(x,z)=>(sea||river)&&x< -6.68-.45*sin(.71*z)&&(sea||x> -18);
 for(let j=0;j<(town?0:sea?106:230);j++){
  let a=r()*pi*2,d=(id===1||winter?11.7:12.45)+r()*18,x=sin(a)*d,z=cos(a)*d;
  if(isWater(x,z)||sea&&x< -4||z>0&&x>0&&d<14||id===3&&r()<.68||id===5&&d<15)continue;
  const h=(3.1+r()*5.6)*(id===3?.72:1);
  bark(x,h*.32-.2,z,h*.021,h*.69,h*.021,0x624536);
  if((id===1||river||id===5)&&r()<.28){
   for(let i=0;i<8;i++){
    const a=pi*.775*i,rad=h*.17;
    leaf(x+rad*sin(a),h*(.56+.04*i),z+rad*cos(a),rad*1.21,rad*1.41,rad,[0x789244,0x829d55,0x456637,0x799142][i%4],a)
   }
  }else{
   const a=r()*6,k=h*(.84+r()*.32);
   pine(x,0,z,k,h,k,[0x234838,0x365944,0x436748,0x1b4038][j%4],a);
   if(winter)pine(x,h*.059,z,k*.912,h*.99,k*.912,0xd9e6ef,a)
  }
 }
 if(!town)for(let i=0;i<510;i++){
  const a=r()*2*pi,d=4+r()*12,x=sin(a)*d,z=cos(a)*d;
  if(isWater(x,z)||d<5.6&&x>-.5&&abs(z)<4.4)continue;
  const R=(.047+r()**4*(id===3?1.2:.49))*clamp((d-4)*.26,.1,1);
  rock(x,.01,z,R,R*(.48+r()*.55),R*(.71+r()*.43),winter?0xdae2e8:[0x777164,0x938776,0x544f45][i%3],a)
 }
 if(!town&&!winter)for(let j=0;j<(sea?330:1350);j++){
  let a=r()*pi*2,d=2.86+r()*9,x=sin(a)*d,z=cos(a)*d;
  if(isWater(x,z)||sea&&x< -4||d<5.25&&x>-.87||x>1&&abs(z)<2.57&&d<6.45)continue;
  const h=.058+r()*.19;
  for(let i=0;i<7;i++){
   const f=r()*6.28,k=h*(.42+.59*r());
   grass(x+.112*sin(f),k*.38,z+.112*cos(f),.016,k,.023,sea?0x9e9951:[0x7d9137,0x9f9e48,0x496b39,0x98a85a][i%4],f,.28+r()*.56)
  }
  if(j%8===0)leaf(x,h*.71,z,.035,.021,.036,j%3?0xffdda0:0xf9f6ec)
 }
 for(const {geo,m,shadow,values} of chunks){
  if(!values.length)continue;
  const part=new T.InstancedMesh(geo,m,values.length);
  values.forEach(([a,c],i)=>{part.setMatrixAt(i,a);part.setColorAt(i,c)});
  part.receiveShadow=true;part.castShadow=shadow;g.add(part)
 }
}
function settlement7(g,id,r){
 const city=id===4,houses=group(g);
 const lights=unlit7(0xffde90),stone=mat(0xb3ada0),greenery=mat(0x567344);
 const bodies=[0x9c8073,0x8c9393,0xcac1aa,0x9d9a95].map(c=>mat(c));
 const carPaint=[mat(0xc58552),mat(0x748f98),mat(0xe9e9df),mat(0x82423b)];
 if(city){
  for(let i=-5;i<6;i++)for(let j of both)box(houses,white,i*2.92-.004,.003,j*3.86,.079,.008,4.76);
  for(let z of [-6.25,6.25])box(houses,white,0,.003,z,31,.008,.072);
  for(let i=0;i<36;i++){
   let a=pi*2*i/36,d=23+r()*7,x=sin(a)*d,z=cos(a)*d,H=5+Math.floor(r()*11)*1.6;
   let b=group(houses,x,H/2,z);b.rotation.y=a;
   box(b,bodies[i%4],0,0,0,4.9,H,5);
   box(b,stone,0,H*.5,0,5,.3,5.1);
   for(let j=2;j<H-.4;j+=1.62)for(let k=-1;k<=1;k++)
    box(b,r()<.25?lights:trim,k*1.42,j-H/2,-2.523,.921,.88,.065)
  }
  for(let i of both)for(let j of both){
   const x=i*7.42,z=j*7.3;
   cyl(houses,steel,x,2.4,z,.075,4.8);box(houses,trim,x,4.8,z,.41,.186,1.2,.06);
   box(houses,lights,x,4.705,z,.32,.052,1.1)
  }
 }
 for(let i=0;i<(city?9:4);i++){
  let x=city?(i%2?1:-1)*(7.3+2.92*(i%3)):i%2?10:-12,z=city?(i<5?-3.8:3.8):i<2?-6:6;
  let a=group(houses,x,0,z);a.rotation.y=city?0:pi*.5;
  const m=carPaint[i%4];
  box(a,m,0,.64,0,1.828,.749,4.4,.221);
  box(a,trim,0,1.125,-.163,1.702,.819,2.85,.247);box(a,m,0,1.52,-.163,1.614,.106,2.671,.039);
  for(let s of both){
   box(a,m,s*.849,1.242,-.084,.049,.52,.121);
   box(a,red,s*.61,.766,-2.192,.43,.161,.044,.019);
   box(a,white,s*.61,.766,2.192,.43,.161,.044,.019);
   for(let q of both){
    cyl(a,rubber,.851*s,.327,1.361*q,.335,.207,'x',18);cyl(a,alu,.962*s,.327,1.361*q,.203,.022,'x',12)
   }
  }
  if(city)continue;
  const hut=group(houses,x*.81,0,z-.73);hut.rotation.y=pi/2;
  if(i===1){hut.position.set(-7.3,0,-2.11);a.position.set(-10.7,0,-.8)}
  if(i===0){hut.position.set(-6.48,0,-9.6);a.position.set(-6,0,-12)}
  for(let s of both){
   box(hut,i%2?honey7:greenery,.711*s,.893,0,.063,2.35,2.624).rotation.z=s*.67;
   box(hut,stone,.83*s,.47,0,.057,.96,2.53)
  }
  box(hut,trim,0,.624,0,1.655,1.27,2.57);
  for(let s of both)cyl(hut,stone,1.48*s,1.26,1.32,.031,2.52);
  box(hut,lights,0,2.512,1.32,2.996,.036,.034)
 }
 batch(houses,[]);houses.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
 g.userData.townLights=lights
}
function landscape7(id){
 if(!landscapes7[id]){
  skyDome7();
  const g=landscapes7[id]=group(earth7),r=random7(20017+id*715);
  terrain7(g,id,r);
  if(id!==4)ridges7(g,id,r);
  flora7(g,id,r);
  if(id===4||id===5)settlement7(g,id,r)
 }
 landscapes7.forEach((g,i)=>g.visible=i===id)
}

const honey7=mat(0xe4a45f),sand7=mat(0xf1dfbb),pine7=mat(0x285751),spice7=mat(0xba5534),wood7=mat(0xab6843),char7=mat(0x533d33),tube7=mat(0x354144,.39,.45);
const flame7=unlit7(0xff9437),ember7=unlit7(0xffce68);
let blaze7;
function table7(g){
 for(let i=0;i<11;i++)box(g,i%3?honey7:wood7,(i-5)*.11,.721,0,.105,.032,.693,.007);
 for(let i of both){
  rod(g,tube7,[-.524,.683,i*.282],[.524,.683,i*.282],.018);
  for(let j of both){
   rod(g,alu,[.523*j,.025,i*.282],[-.209*j,.69,i*.282],.016);
   box(g,tube7,.523*j,.027,i*.282,.073,.042,.053,.009);
   cyl(g,tube7,j*.151,.371,i*.297,.023,.032,'z');
   rod(g,tube7,[.539*j,.679,-.321],[.539*j,.679,.321],.021)
  }
  cyl(g,spice7,.314*i,.79,.135,.05,.101);
  cyl(g,sand7,.314*i,.841,.135,.051,.003);
  cyl(g,char7,.314*i,.843,.135,.046,.002);
  ring(g,spice7,.314*i,.799,.189,.026,.006,'x');
  cyl(g,sand7,.314*i,.749,-.137,.113,.02,'y',32,.122);
  ring(g,tea,.314*i,.761,-.137,.109,.0025,'y')
 }
 box(g,pine7,0,.741,0,.289,.006,.704,.001);
 for(let j of both){
  box(g,pine7,0,.673,.351*j,.29,.145,.007,.002);
  for(let k=0;k<3;k++)box(g,sand7,0,.617+k*.007,.356*j,.286,.003,.003)
 }
 cyl(g,steel,0,.851,.016,.067,.219,'y',24,.049);cyl(g,tube7,0,.975,.016,.049,.043);
 ring(g,tube7,.068,.88,.014,.052,.009,'z')
}
function chair7(g,m){
 for(let s of both){
  for(let k of both){
   const x=s*(.25+.015*k);
   rod(g,tube7,[x,.025,k*.26],[x,.569,-k*.235],.014);
   box(g,gasket,x,.031,k*.26,.055,.049,.061,.012);
   cyl(g,steel,x,.316,-.015,.026,.047,'x')
  }
  rod(g,alu,[s*.25,.417,-.19],[s*.25,.978,-.349],.013);
  box(g,honey7,s*.25,.597,-.019,.063,.029,.549,.012);
  rod(g,tube7,[-.248,.402,.206*s],[.248,.402,.206*s],.012);
  line(g,sand7,[[s*.239,.42,.224],[s*.239,.406,-.17],[s*.239,.94,-.344]],.008)
 }
 grid(g,m,12,8,(u,v)=>[(u-.5)*.488,.413-.044*sin(pi*u)*sin(pi*v),.228-.434*v]);
 grid(g,m,14,9,(u,v)=>[(u-.5)*.49,.409+v*.533,-.19-.151*v-.045*sin(pi*u)*sin(pi*v)]);
 for(let j=0;j<3;j++)box(g,sand7,0,.849+j*.018,-.323-j*.005,.482,.006,.009,.002);
 box(g,m,0,.381,.224,.488,.073,.016,.008)
}
function cooler7(g){
 box(g,pine7,0,.208,0,.623,.395,.406,.041,4);
 box(g,sand7,0,.419,0,.649,.088,.427,.031);
 for(let i of both){
  box(g,tube7,i*.177,.37,.217,.06,.098,.021,.006);
  box(g,alu,i*.325,.304,0,.03,.063,.211,.009)
 }
 box(g,honey7,0,.224,.209,.18,.059,.012,.005)
}
function hearth7(g,r){
 for(let i=0;i<13;i++){
  const a=pi*2*i/13;
  let stone=mesh(g,new T.DodecahedronGeometry(1),i%2?liner:grey,.394*sin(a),.067,.394*cos(a));
  stone.scale.set(.108,.076+.05*r(),.099);stone.rotation.y=a
 }
 cyl(g,char7,0,.03,0,.376,.052);
 for(let i=0;i<8;i++){
  const a=pi*i/4,x=sin(a),z=cos(a);
  rod(g,i%2?char7:wood7,[x*.342,.108,z*.342],[-x*.11,.292,-z*.11],.051);
  rod(g,honey7,[x*.342,.108,z*.342],[x*.349,.105,z*.349],.044)
 }
 blaze7=group(g);
 for(let j=0;j<17;j++){
  const a=2*pi*j/17,d=r()*.199,h=.39+r()*.238-d*.98;
  grid(blaze7,j%3?flame7:ember7,7,5,(u,v)=>{
   const w=.083*(1-v)*(.82+.41*sin(4*v));
   return [sin(a)*d*(1-v*.64)+w*sin(u*pi*2)+sin(a+v*5)*.049*v,.139+v*h,cos(a)*d*(1-v*.64)+w*cos(u*pi*2)]
  })
 }
}
// Туристы с объёмной одеждой, рюкзаком, ботинками и вязаной шапкой.
function hiker7(g,m,h){
 const suit=group(g);suit.scale.setScalar(h/1.76);
 const skin=mat(0xc78663),trousers=mat(0x2d3f4b),hat=m===spice7?pine7:honey7;
 function limb(a,b,r,coat){rod(suit,coat,a,b,r,13);ell(suit,coat,...b,r,r,r)}
 for(let i of both){
  const knee=[i*.122,.514,i*.058+.036],ankle=[i*.13,.138,i*.108];
  limb([i*.084,.868,0],knee,.092,trousers);limb(knee,ankle,.074,trousers);
  box(suit,char7,i*.13,.081,i*.108+.046,.162,.148,.294,.058,4);
  box(suit,gasket,i*.13,.024,i*.108+.052,.168,.044,.309,.019);
  let elbow=[i*.241,1.129,.032],hand=[i*.169,.994,.177];
  limb([i*.161,1.34,0],elbow,.087,m);limb(elbow,hand,.078,m);
  ell(suit,skin,i*.146,.966,.208,.052,.072,.054);
  line(suit,trousers,[[i*.153,.99,-.151],[i*.168,1.383,-.08],[i*.133,1.369,.109],[i*.167,1.074,.12]],.036,true)
 }
 ell(suit,trousers,0,.899,0,.197,.159,.138);
 box(suit,m,0,1.151,0,.408,.586,.324,.14,5);
 for(let j=0;j<5;j++)box(suit,m,0,.964+j*.089,0,.431,.135,.342,.065,4);
 line(suit,tube7,[[0,.96,.172],[0,1.37,.172]],.007);
 box(suit,trousers,0,1.15,-.205,.327,.461,.22,.076);
 box(suit,wood7,0,1.116,-.314,.251,.278,.043,.02);
 cyl(suit,skin,0,1.467,0,.071,.104);
 ell(suit,skin,0,1.584,.019,.106,.133,.115);
 ell(suit,skin,0,1.568,.133,.021,.024,.021);
 for(let s of both){
  ell(suit,skin,.103*s,1.586,.02,.019,.032,.021);
  ell(suit,tube7,.041*s,1.602,.123,.009,.009,.006)
 }
 ell(suit,char7,0,1.619,-.028,.116,.127,.106);
 ell(suit,hat,0,1.673,.007,.121,.099,.131);
 cyl(suit,hat,0,1.659,.007,.13,.048);
 ring(suit,hat,0,1.444,0,.101,.043,'y')
}
function makeGear7(){
 if(objects7.length)return;
 const r=random7(3551);
 const items=[
  ['Стол',2.45,-.435,90,table7],
  ['Кресло · охра',2.48,.5,178,g=>chair7(g,spice7)],
  ['Кресло · хвоя',2.59,-1.39,-4,g=>chair7(g,pine7)],
  ['Термобокс',1.491,-1.446,90,cooler7],
  ['Костёр',4.08,-1.44,0,g=>hearth7(g,r)],
  ['Турист',3.04,-3.435,43,g=>hiker7(g,spice7,1.74)],
  ['Туристка',1.67,-3.316,64,g=>hiker7(g,honey7,1.64),false],
  ['Кресло · песок',4.21,-.73,180,g=>chair7(g,sand7),false],
  ['Кресло · синее',5.55,-2.04,-92,g=>chair7(g,drape),false]
 ];
 for(const [name,x,z,angle,fn,visible=true] of items){
  const g=group(gear7);fn(g);batch(g,blaze7?[blaze7]:[]);
  g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
  const size=new T.Box3().setFromObject(g,true);
  const corners=[size.min.x,size.max.x].flatMap(a=>[size.min.z,size.max.z].map(b=>V(a,0,b)));
  const footprint=size.getSize(V());
  contact(g,0,.003,0,footprint.x*1.6,footprint.z*1.57,.36,.15);
  objects7.push({name,g,corners,initial:{x,z,angle,visible}})
 }
 resetItems7()
}
function placeObject7(item){
 item.g.visible=item.visible;item.g.position.set(item.x,0,item.z);item.g.rotation.y=item.angle*pi/180;
 item.g.updateMatrixWorld(true);renderer.shadowMap.needsUpdate=true
}
function resetItems7(){
 for(const item of objects7){
  Object.assign(item,item.initial);
  if(site7.place===4&&item.name==='Костёр')item.visible=false;
  placeObject7(item)
 }
}

// Полдень в студии и уличное освещение используют один источник с картой теней.
// Яркость окружения регулируется раздельно, иначе лак отражал бы белую студию ночью.
const fireLight7=new T.PointLight(0xff7822,0,4.6,1.9);scene.add(fireLight7);
const upperGlow7=new T.PointLight(0xff9d44,0,1.6,1.8);scene.add(upperGlow7);
const baseline7=new Map(),fixedLamps7=[walkLight,galleyLight,daylight,lampGlow,bedFill];
const stock7=fixedLamps7.map(l=>({position:l.position.clone(),distance:l.distance,decay:l.decay,color:l.color.clone()}));
const strips7=group(van),glow7={salon:frost,tail:lensLight};
for(const name of ['bed','kitchen','awning']){
 glow7[name]=mat(0xe6d7b6,0,.4,{emissive:0xffd391,emissiveIntensity:0})
}
box(strips7,glow7.kitchen,-.331,1.751,-1.336,.026,.014,.347,.006);
box(strips7,glow7.bed,.599,.828,-.491,.206,.016,.013,.004);
const reading7=box(ceilingScreen,glow7.bed,0,2.207,.691,.186,.01,.024,.004);
reading7.visible=false;
const awningStrip8=box(roof,glow7.awning,.896,2.079,-.39,.033,.025,2.984,.009);
awningStrip8.visible=false;
strips7.visible=false;
// Съёмная гирлянда на внешней планке навеса.
const string7=group(endBar),bulb7=mat(0xffefd1,.02,.23,{emissive:0xffe6a3});
const halo7=new T.SpriteMaterial({map:tex(64,64,c=>{
 const k=c.createRadialGradient(32,32,1,32,32,32);k.addColorStop(0,'#ffecbcc9');k.addColorStop(.31,'#ffbc5c41');k.addColorStop(1,'#ffba5200');
 c.fillStyle=k;c.fillRect(0,0,64,64)
}),transparent:true,opacity:.72,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
const wire7=[];
for(let i=0;i<37;i++){
 const y=-.043-.086*abs(sin(pi*i/18)),z=-1.42+2.84*i/36;
 wire7.push([.026,y,z]);
 if(i%3!==0)continue;
 cyl(string7,tube7,.026,y-.016,z,.014,.032);
 ell(string7,bulb7,.026,y-.05,z,.024,.032,.024);
 let halo=new T.Sprite(halo7);halo.position.set(.03,y-.05,z);halo.scale.setScalar(.28);string7.add(halo)
}
line(string7,tube7,wire7,.003,true);string7.visible=false;
let lastLight7='',lastOutdoor7=false;
function baselineFor7(obj){
 obj.traverse(o=>{
  if(o.material?.envMapIntensity!==undefined&&!baseline7.has(o.material))baseline7.set(o.material,o.material.envMapIntensity)
 })
}
function clockText7(){
 const n=Math.round(site7.hour*60);
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function homeLight7(){
 if(!lastLight7)return;
 const {key,rim,hemi}=rig7;
 key.position.set(4,8,3);key.color.setHex(0xfff4e3);key.intensity=1.86;
 rim.intensity=1.07;hemi.color.setHex(0xf4f8ff);hemi.intensity=.365;
 for(const [m,v] of baseline7)m.envMapIntensity=v;
 fixedLamps7.forEach((l,i)=>{const a=stock7[i];l.position.copy(a.position);l.color.copy(a.color);l.distance=a.distance;l.decay=a.decay;l.intensity=0});
 fireLight7.intensity=upperGlow7.intensity=walkLight.intensity=0;
 frost.emissive.setHex(0xffe6c6);frost.emissiveIntensity=.31;lensLight.emissive.setHex(0xffb95d);lensLight.emissiveIntensity=.42;
 renderer.shadowMap.needsUpdate=true;lastReflection='';lastLight7=''
}
function usingLight7(){
 return !site7.edit&&mode!=='draft'&&!fit.open&&(mode==='camp'||mode==='walk'&&site7.walking||site7.active)
}
function sceneSetup7(){
 const camp=mode==='camp',walk=mode==='walk',active=usingLight7(),editor=camp&&site7.edit;
 const white=active&&site7.place===whitePlace8,outdoors=active&&!white;
 if(!active)homeLight7();
 if(outdoors)landscape7(site7.place);
 if(horizon)horizon.visible=false;
 scene.background=white?whiteBackground8:null;
 if(camp||walk&&site7.walking)makeGear7();
 earth7.visible=outdoors;gear7.visible=camp||walk&&site7.walking;
 yard.visible=walk&&!active;
 strips7.visible=string7.visible=reading7.visible=awningStrip8.visible=active;
 scene.fog=outdoors?outdoorFog:null;
 camera.far=outdoors?180:70;
 document.body.classList.toggle('camp7',camp);
 document.body.classList.toggle('beds7',mode==='sleep');
 document.body.classList.toggle('plot7',editor);
 document.body.classList.toggle('scene7',outdoors&&!walk);
 document.body.classList.toggle('white8',white);
 $('walkKit8').hidden=!walk;
 $('plot7').hidden=!editor;$('bar7').hidden=mode==='draft'||fit.open||editor;
 if(editor||mode==='draft'||fit.open)panel7(false);
 if(outdoors!==lastOutdoor7){lastReflection='';renderer.shadowMap.needsUpdate=true;lastOutdoor7=outdoors}
}
function setWeather7(){
 if(!usingLight7())return;
 const {hour:h,kelvin,lights,power,place}=site7,{key,rim,hemi}=rig7;
 const theta=(h-6.35)*pi/12.14,alt=.88*sin(theta),day=clamp((alt+.171)*2.65);
 const scalar=day*day*(3-2*day),gold=Math.exp(-((alt-.061)**2)/.056);
 const sun=shine7.sun.value.set(.82*cos(theta)-.22*sin(theta),alt,.56*cos(theta)+.4*sin(theta)).normalize();
 shine7.day.value=scalar;shine7.gold.value=gold;
 const label=[h,place,mode,kelvin,power,site7.walking,gear7.visible].join();
 if(lastLight7!==label){
  lastLight7=label;renderer.shadowMap.needsUpdate=true;
  baselineFor7(van);
  if(gear7.visible)baselineFor7(gear7);
  if(earth7.visible)baselineFor7(landscapes7[place]);
  for(let [m,v] of baseline7)m.envMapIntensity=v*(.055+scalar*.621);
  key.position.copy(sun);key.position.y=Math.max(.107,key.position.y);key.position.normalize().multiplyScalar(10.3);
  key.intensity=.164+2.32*scalar*clamp((alt+.023)*4);
  key.color.setHex(0xfff4da).lerp(color7(0xff9653),gold).lerp(color7(0x779ae9),1-scalar);
  rim.intensity=.182+scalar*.455;
  hemi.color.setHex(0x96bef3).lerp(color7(0xe2edff),scalar);hemi.intensity=.136+.62*scalar;
  outdoorFog.color.setHex(0x192842).lerp(color7(0xd0e4ee),scalar).lerp(color7(0xf39574),gold*.43);
  outdoorFog.density=place===1?.036:place===6?.032:place===4?.023:.017;
  landscapes7[place]?.userData.townLights?.color.setHex(0xffd78a).multiplyScalar(1-.69*scalar)
 }
 const shade=kelvin<4300?color7(0xff9a47).lerp(color7(0xffefd7),(kelvin-2400)/1900):color7(0xffefd7).lerp(color7(0xbde2ff),(kelvin-4300)/2200);
 const interior=mode==='walk'&&abs(wt.p.x)<.8&&abs(wt.p.z)<2.39||!!secondary;
 const live=name=>lights[name]&&(name!=='awning'||canopy.visible)?power:0;
 bulb7.emissive.copy(shade);bulb7.emissiveIntensity=live('awning')*5;
 halo7.color.copy(shade);halo7.opacity=live('awning')*(1.12-.65*scalar);
 for(const name in glow7){glow7[name].emissive.copy(shade);glow7[name].emissiveIntensity=live(name)*(name==='bed'?1.9:3.9)}
 function light(l,name,x,y,z,n,reach){
  l.color.copy(shade);if(name==='bed')l.color.lerp(color7(0xff832e),.7);
  l.intensity=n*live(name);l.distance=reach;l.decay=1.63;l.position.set(x,y,z)
 }
 light(walkLight,'salon',0,1.919,-.297,5.25,2.69);
 light(galleyLight,'kitchen',-.02,1.784,-1.62,1.66,1.65);
 light(daylight,'awning',tent.x+Math.max(.4,(endBar.position.x-tent.x)*.47),1.689,tent.z,8.1,3.45);
 light(lampGlow,'tail',0,0,.184,3.43,2.51);
 light(bedFill,'bed',.511,.765,-.353,.66,1.72);
 light(upperGlow7,'bed',0,2.06,.558,bunk.visible?.19:0,1.6);
 if(gear7.visible&&objects7[4].visible){
  const item=objects7[4];fireLight7.position.set(item.x,.586,item.z);fireLight7.intensity=3.63-.96*scalar
 }else fireLight7.intensity=0;
 if(horizon&&earth7.visible)horizon.visible=false;
 awningShadow.visible=false;
 roofShade.value=roof.visible?.21:0;
 wind.opacity=interior?.14:.314;
 tint.opacity=interior?.248:.294+.32*scalar;
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawAgain()});
function tickWeather7(t){
 if(prefs.matches||site7.edit||!gear7.visible||document.hidden)return false;
 const flicker=objects7[4]?.visible;
 if(!flicker&&site7.place!==0&&site7.place!==2)return false;
 const a=t*.0046;blaze7.scale.y=1+.086*sin(a*2.7)+.043*sin(7*a);
 blaze7.rotation.y=.118*sin(a);shine7.tide.value=t*.00024;
 return true
}
function panel7(on){
 if(on)shadePanel8(false);
 $('dusk7').hidden=!on;$('time7').setAttribute('aria-expanded',String(on));
 if(on){setPanel(false);spin(false);stopWalking();syncSky7()}
}
function syncSky7(){
 $('place7').selectedIndex=site7.active?site7.place:$('place7').options.length-1;
 $('clock7').textContent=$('hour7').textContent=clockText7();
 $('hourSlider7').value=Math.round(site7.hour*60);
 $('powerOut7').textContent=Math.round(site7.power*100)+' %';$('kelvinOut7').textContent=site7.kelvin+' К';
 for(let name in site7.lights)pressed(name+'7',site7.lights[name]);
 for(let b of document.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',String(abs(+b.dataset.hour-site7.hour)<.01));
 $('master7').textContent=Object.values(site7.lights).some(Boolean)?'Погасить всё':'Включить всё';
 $('privacy7').hidden=mode!=='camp';pressed('privacy7',site7.privacy);
 $('privacy7').textContent=site7.privacy?'Общий вид':'Вид с улицы';
 $('curtain7').textContent=$('curtainToggle').getAttribute('aria-pressed')==='true'?'Открыть шторки':'Задвинуть шторки';
 $('note7').textContent=mode==='camp'?'«Вид с улицы» закрывает двери и убирает маркизу. Сравните окна с открытыми и закрытыми шторками.':'Освещение и прозрачность стёкол условны. Лента маркизы работает при раскрытом навесе.';
}
function applyWeather7(){
 site7.active=true;lastReflection='';wt.light=site7.lights.salon;
 syncSky7();drawAgain()
}
$('time7').onclick=()=>panel7($('dusk7').hidden);
$('close7').onclick=()=>panel7(false);
$('studio7').onclick=()=>{site7.active=false;syncSky7();panel7(false);drawAgain()};
$('curtain7').onclick=()=>{$('curtainToggle').click();syncSky7()};
for(let name in site7.lights)$(name+'7').onclick=()=>{site7.lights[name]=!site7.lights[name];applyWeather7()};
$('master7').onclick=()=>{
 const on=!Object.values(site7.lights).some(Boolean);
 for(let k in site7.lights)site7.lights[k]=on;
 applyWeather7()
};
$('hourSlider7').oninput=e=>{site7.hour=e.target.valueAsNumber/60;applyWeather7()};
$('power7').oninput=e=>{site7.power=e.target.valueAsNumber/100;applyWeather7()};
$('kelvin7').oninput=e=>{site7.kelvin=e.target.valueAsNumber;applyWeather7()};
for(let b of document.querySelectorAll('[data-hour]'))b.onclick=()=>{site7.hour=+b.dataset.hour;applyWeather7()};
$('place7').onchange=e=>{
 const standard=!secondary&&(mode==='lounge'||mode==='sleep')&&goal.tilt===overviewTilt8(mode);
 site7.place=e.target.selectedIndex;makeGear7();
 if(site7.place===4){objects7[4].visible=false;placeObject7(objects7[4])}
 else if(!site7.fireOff){objects7[4].visible=true;placeObject7(objects7[4])}
 renderer.shadowMap.needsUpdate=true;applyWeather7()
 if(standard){
  goal.tilt=overviewTilt8(mode);
  if(prefs.matches)state.tilt=goal.tilt
 }
};
$('curtainToggle').addEventListener('click',syncSky7);
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#dusk7,#time7,#scene,#curtainPanel,#privacy'))panel7(false);
 if(!e.target.closest('#awningPanel8,#walkShade8,#scene'))shadePanel8(false)
});

// Положение маркизы общее для плана, лагеря и прогулки.
function syncShade8(){
 const open=!!site7.canopy;
 for(const [bodyId,groundId,slider,output] of [['bodyPosts','groundPosts','extension','distance'],['body8','ground8','reach8','distance8']]){
  pressed(bodyId,!options.ground);pressed(groundId,options.ground);
  $(slider).value=options.reach;$(output).textContent=metres7(options.reach)+' м'
 }
 $('toggleShade8').textContent=open?'Свернуть маркизу':'Развернуть маркизу';
 $('walkShade8').title=open?'Маркиза · '+$('distance8').textContent:'Маркиза свёрнута';
 pressed('walkShade8',open)
}
function shadePanel8(show){
 $('awningPanel8').hidden=!show;
 $('walkShade8').setAttribute('aria-expanded',String(show));
 if(show){stopWalking();panel7(false);syncShade8()}
}
function changeShade8(settings){
 Object.assign(options,settings);
 if(mode==='camp'){refresh();return}
 syncShade8();renderer.shadowMap.needsUpdate=true;drawAgain()
}
function toggleShade8(){
 site7.canopy=!site7.canopy;
 syncShade8();renderer.shadowMap.needsUpdate=true;drawAgain()
}
$('walkShade8').onclick=()=>shadePanel8($('awningPanel8').hidden);
$('closeShade8').onclick=()=>shadePanel8(false);
$('toggleShade8').onclick=toggleShade8;
$('viewShade8').onclick=()=>{shadePanel8(false);jump6('awning')};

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

// 009. Технический вид использует ту же геометрию, без замены её материалов.
// В собственной сцене нет окружения стоянки, срезов чертежей или отражений.
const mount10={
 origin:[.27,.35,1.258],cp:[-.245,.072,.207],compScale:.78,
 pulleys:[[0,0,.065],[0,.16,.058],[.168,.102,.039]],
 point:(x,y,z)=>[x,y,z].map((v,i)=>v+mount10.origin[i])
};
function engineShell10(g,block,cap,edge,black){
 box(g,block,0,.061,0,.285,.255,.534,.029);
 box(g,black,0,-.104,-.018,.236,.093,.422,.024);
 box(g,edge,0,.194,0,.306,.022,.544,.008);
 box(g,block,0,.222,0,.257,.052,.54,.014);
 box(g,cap,0,.266,0,.169,.066,.495,.026);
 box(g,cap,0,.193,.266,.165,.211,.039,.017);
 cyl(g,black,0,.303,.146,.039,.024,'y',12);
 cyl(g,edge,0,.319,.146,.034,.009,'y',12);
 for(const z of [-.189,-.063,.063,.189])for(const side of both){
  box(g,block,.141*side,.064,z,.017,.19,.021,.005);
  cyl(g,edge,.111*side,.25,z,.012,.014,'y',6)
 }
}
const climate9=(()=>{
 const tech=$('tech9'), panel=$('systems9'), el=$('marks9');
 const temp={hot:'#ff6666',cold:'#55b4ff',engine:'#54dbbc'};
 const scene9=new T.Scene(),sky9=new T.Scene(),eye=new T.PerspectiveCamera(24,1,.015,100);
 let target=null,ready=false,previous='',angle='',last='',frame='',unit=1,selected='',which='main';
 let paused=prefs.matches,clock=0, opacity={value:.25};
 const layers={hot:true,cold:true,engine:true};
 // 011. Своя компоновка, не меняющая салон, «Ночлег» и «Прогулку».
 const layout={upper:false,lower:false},furniture={},outerAlpha={value:1};
 let frontOn=true,backView='main';
 const rearIDs=['hr','hd','hv','hc'];
 const outlet=[-.268,.643,-.4265];
 const passage=[[-.713,.695,-.255],[-.713,.644,-.30],[-.713,.643,-.505],
                [-.688,.643,-.586],[-.608,.643,-.611],[-.37,.643,-.611],
                [-.295,.643,-.587],[-.268,.643,-.532],outlet];
 const bedAlpha={value:1};
 const mobile=matchMedia('(max-width:850px),(max-height:530px)');
 const nodes={},net={},jets=[],housings=[],motor=group(scene9);
 const areas={
  main:{...views.climate,yaw:1.13,tilt:.24},
  air:{...views.climate,yaw:1.06,tilt:.177,span:3.94,depth:2.46,aim:[0,1.33,-.126]},
  top:{...views.climate,yaw:-pi/2,tilt:1.55,depth:3.85,aim:[0,1,.03]},
  under:{...views.climate,yaw:-.89,tilt:-.83,span:3.9,depth:3.22,aim:[0,.51,1.27]},
  cabin:{...views.climate,yaw:pi-.051,tilt:.097,span:3.12,depth:2.6,fov:57,aim:[0,1.28,.58]}
 };
 // Якоря и ракурсы в локальной системе Hiace. Вправо по ходу движения — минус X.
 const parts=[
  ['hr','hot','Задняя печка',[-.713,.816,-.255],1,.85,.39,1.72,'Вентилятор подаёт воздух через горячий радиатор в нижний канал правого борта. Положение блока принято по аналогам H100.'],
  ['hv','hot','Диффузор под диваном',outlet,1,.52,.36,1.45,'Чёрная решётка в основании двухместного дивана за ножкой стола. Подключение к печке предполагается.',24],
  ['hd','hot','Воздуховод',[-.513,.643,-.611],1,.67,.67,1.68,'От правого борта канал поворачивает под двухместный диван к решётке. Скрытая трасса условна.',24],
  ['hc','hot','Регуляторы печки',[-.726,1.027,.69],0,1.32,.08,1.1,'Ползунки температуры и вентилятора за водителем. Выход тёплого воздуха расположен ниже, под дальним диваном.',31],
  ['hf','hot','Передняя печка',[-.05,1.043,2.112],0,-.84,.36,1.67,'Под панелью приборов. Нагревает воздух для обдува стекла и ног водителя и пассажира.',35],
  ['cr','cold','Задний испаритель',[0,2.051,1.14],0,2.58,-.34,2.24,'Потолочный блок над кабиной обдувает жилую часть через четыре дефлектора. Корпус и переключатель видны на фото.',28],
  ['cf','cold','Передний испаритель',[.382,1.035,2.112],0,.57,.27,1.8,'За панелью со стороны пассажира. Воздух остывает и теряет влагу, затем поступает к дефлекторам кабины.',35],
  ['cp','cold','Компрессор',mount10.point(...mount10.cp),1,-.85,-.26,1.23,'У двигателя под кабиной. Компрессор сжимает хладагент для обоих испарителей. Положение привода показано условно.',39],
  ['cc','cold','Конденсор',[0,.241,2.195],1,-.36,-.97,1.87,'Внизу за передним бампером. Хладагент отдаёт тепло наружному воздуху. Сверху установлен электровентилятор.'],
  ['mr','engine','Радиатор двигателя',[0,.606,1.852],1,-.58,.29,1.86,'Основной радиатор стоит вертикально перед двигателем. Через него проходит антифриз, связанный с обеими печками.',39],
  ['sr','engine','Доп. радиатор',[0,.326,2.195],1,-1.13,-.25,1.72,'Возможная комплектация H100. Горизонтальный радиатор над конденсором включается в контур двигателя. На этой машине не подтверждён.']
 ];
 const pins=[];
 for(const [id,kind,name,p,lower,yaw,tilt,span,note,photo] of parts){
  const g=group(scene9,...p),pin=document.createElement('button');
  const a=V(...p);
  nodes[id]={id,kind,name,g,a,lower,yaw,tilt,span,note,photo,pin};
  pin.textContent=name;pin.id='mark9'+id;pin.style.setProperty('--tone',temp[kind]);
  pin.onclick=()=>focus(id===selected?'':id);el.append(pin);pins.push(nodes[id]);
 }
 const colors={hot:0xff4840,cold:0x238bff,engine:0x2ad8ab};
 const skin=(c,r=.35,m=.39,shine=.06)=>mat(c,m,r,{emissive:c,emissiveIntensity:shine});
 const metal=skin(0xa6bacd,.32,.72),iron=skin(0x263e53,.42,.45),dark=skin(0x102233),rub=skin(0x12212a,.6,.16),alloy=skin(0xe4f0f3,.23,.7);
 const paint9={},bright9={},ret={};
 for(const k of Object.keys(colors)){
  const c=colors[k];
  paint9[k]=skin(c,.32,.38,.32);
  bright9[k]=new T.MeshBasicMaterial({color:temp[k],toneMapped:false});
  ret[k]=skin(new T.Color(c).lerp(new T.Color(0xffffff),.128),.34,.42,.13);
  net[k]=group(scene9);
 }
 const extra=group(net.engine),direct=group(net.engine);
 const frontPipe=group(scene9),heaterFeed=group(scene9);
 // Вертикальные соты с коллекторами по краям, прижимными планками и штуцерами.
 function core(id,w,h,d){
  const {g,kind}=nodes[id],trim=paint9[kind],stripe=bright9[kind];
  box(g,dark,0,0,0,w,h,d*.67,.012);
  const count=Math.floor(w/.019);
  for(let i=1;i<count;i++){
   let x=w*(i/count-.5);
   box(g,metal,x,0,0,.005,h-.018,d*.8)
  }
  for(let i=0;i<Math.floor(h/.022);i++){
   const y=-h*.5+.011+i*.022;
   box(g,trim,0,y,0,w-.026,.006,d*.83)
  }
  for(let s of both){
   box(g,trim,s*(w/2-.012),0,0,.038,h+.012,d,.012);
   box(g,trim,0,s*h/2,0,w,.018,d*.94,.006);
   for(let j of both){
    box(g,stripe,0,s*h/2,j*d*.472,w-.03,.006,.003);
    for(const f of both)cyl(g,alloy,s*(w/2-.012),f*(h/2-.014),j*d*.51,.0065,.005,'z',8)
   }
  }
  return g
 }
 function fan(parent,x,y,z,r,axis='z'){
  let g=group(parent,x,y,z);
  if(axis==='y')g.rotation.x=-pi/2;
  ring(g,iron,0,0,0,r,.014);
  ring(g,metal,0,0,.009,r,.004);
  cyl(g,iron,0,0,0,r*.26,.044,'z');
  cyl(g,alloy,0,0,.024,r*.149,.009,'z');
  for(let i=0;i<8;i++){
   let b=group(g);b.rotation.z=i*pi/4;
   const blade=box(b,iron,r*.56,r*.079,0,r*.735,r*.295,.014,.006);
   blade.rotation.set(.49,0,.22)
  }
  for(let i=0;i<4;i++){
   let support=group(g);support.rotation.z=i*pi*.5+.52;
   box(support,metal,0,r*.614,.032,.011,r*.78,.009,.003)
  }
 }
 // Одна система координат для обоих разделов. Начало на оси коленвала.
 function engineBlock(){
  motor.position.set(...mount10.origin);
  const cover=skin(0x546a78,.5,.5);
  engineShell10(motor,iron,cover,metal,dark);
  for(const [x,y,r] of mount10.pulleys){
   cyl(motor,iron,x,y,.31,r,.055,'z');
   ring(motor,metal,x,y,.336,r*.86,.005);
   cyl(motor,alloy,x,y,.341,.021,.014,'z',8)
  }
  batch(motor,[])
 }
 // Центр канала задаёт и полупрозрачную стенку, и траекторию частиц.
 function rearHeating(){
  const rear=core('hr',.308,.213,.088);rear.rotation.y=-pi/2;
  cyl(rear,iron,0,.196,0,.107,.079,'z',36);
  fan(rear,0,.196,-.052,.085);
  box(rear,iron,0,.117,0,.177,.066,.081,.013);
  box(rear,metal,0,-.116,0,.28,.02,.088,.004);
  box(rear,iron,-.017,-.133,0,.152,.025,.099,.009);
  const control=nodes.hc.g;control.rotation.y=pi/2;
  box(control,iron,0,0,0,.182,.098,.013,.006);
  box(control,dark,0,0,.008,.163,.08,.007,.003);
  for(const [x,y,w,t] of [[0,.019,.13,.048],[-.026,-.021,.078,-.01]]){
   box(control,gasket,x,y,.013,w,.012,.005,.002);
   box(control,y>0?paint9.hot:metal,x,y-.009,.014,w,.003,.003);
   box(control,alloy,t,y,.018,.012,.017,.013,.003);
  }
  box(control,metal,.046,-.02,.015,.029,.022,.008,.003);
  const duct=nodes.hd.g,center=new T.CatmullRomCurve3(passage.map(p=>V(...p).sub(nodes.hd.a)));
  const wall=skin(0x9fbecc,.32,.28);
  wall.transparent=true;wall.opacity=.22;wall.depthWrite=false;
  const section=(t,x,y)=>{
   const p=center.getPointAt(t),d=center.getTangentAt(t);
   const w=.048+.057*clamp((t-.856)/.144);
   return p.addScaledVector(V(-d.z,0,d.x).normalize(),x*w).add(V(0,y*.038,0)).toArray()
  };
  // Прозрачный прямоугольный рукав с кантом и соединительными хомутами.
  for(const s of both){
   grid(duct,wall,64,1,(t,v)=>section(t,s,v*2-1));
   grid(duct,wall,64,1,(t,u)=>section(t,u*2-1,s));
   for(const e of both)line(duct,iron,Array.from({length:37},(_,i)=>section(i/36,s,e)),.003,true);
  }
  for(const t of [.09,.26,.54,.79,.96]){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>section(t,x,y));
   line(duct,metal,corners,.004,false,true)
  }
  const vent=nodes.hv.g;
  box(vent,iron,0,0,0,.247,.095,.025,.012);
  box(vent,dark,0,0,.012,.222,.079,.011,.005);
  box(vent,paint9.hot,0,0,.018,.203,.054,.003,.001);
  for(let i=-8;i<=8;i++)box(vent,rub,i*.012,0,.022,.007,.064,.012,.002).rotation.y=-i*.045;
  for(const s of both){
   box(vent,metal,0,s*.035,.02,.209,.003,.002);
   cyl(vent,alloy,s*.114,0,.014,.0038,.003,'z',10);
  }
 }
 function mechanics(){
  engineBlock();
  rearHeating();
  const hot=core('hf',.303,.209,.118),cold=core('cf',.337,.238,.138);
  fan(hot,0,0,-.091,.077);fan(cold,0,0,-.103,.091);
  // Решётки по центру и у окон совмещены с дефлекторами передней панели model.js.
  // Каналы от корпуса климатической установки до выходов показаны схематично.
  const duct=skin(0x263646,.64,.18);
  function airOutlet(id,center,w,h,tilt){
   const node=nodes[id],end=V(...center).sub(node.a),vent=group(node.g,...end.toArray());
   vent.rotation.x=tilt;
   box(vent,duct,0,0,0,w,h,.051,.009);
   for(let i=-1;i<=1;i++)box(vent,i===0?paint9[node.kind]:metal,0,i*h*.233,-.027,w-.019,.004,.014,.001);
   return end
  }
  const trunk=V(.103,1.202,2.025).sub(nodes.cf.a);
  line(cold,duct,[[0,.087,0],[-.078,.163,-.043],trunk.toArray()],.033,true);
  for(let s of both){
   for(const [x,y,z,w] of (s<0?[[-.667,1.218,1.97,.115],[-.045,1.247,1.928,.109]]:[[.622,1.206,1.975,.136],[.079,1.247,1.928,.109]])){
    const end=airOutlet('cf',[x,y,z],w,.057,0);
    line(cold,duct,[trunk.toArray(),[end.x,trunk.y,trunk.z],end.toArray()],.025,true)
   }
   const foot=airOutlet('hf',[s*.207,.931,1.981],.133,.059,-.69);
   line(hot,duct,[[0,-.045,0],[foot.x,-.075,-.036],foot.toArray()],.035,true);
   const glass=airOutlet('hf',[s*.294,1.277,2.213],.394,.045,1.4);
   line(hot,duct,[[0,.07,0],[glass.x,.16,.069],glass.toArray()],.032,true)
  }
  const roof=core('cr',.897,.179,.136);
  for(let s of both){
   const b=group(roof,s*.536,0,0);
   box(b,iron,0,0,0,.176,.181,.235,.029);
   fan(b,0,-.092,0,.064,'y');
   for(let i=0;i<2;i++){
    const vent=group(roof,s*(.168+.18*i),-.003,-.147);
    box(vent,dark,0,0,0,.145,.062,.032,.006);
    for(let j=-2;j<=2;j++)box(vent,metal,0,.011*j,-.02,.135,.004,.015,.001).rotation.x=-.26
   }
  }
  const main=core('mr',.698,.498,.087);
  for(let s of both)box(main,iron,0,s*.251,0,.718,.039,.096,.014);
  fan(main,-.008,-.038,-.085,.176);
  cyl(main,alloy,-.229,.282,0,.034,.023);
  const cc=core('cc',.743,.439,.052);cc.rotation.x=-pi/2;
  const sub=core('sr',.722,.413,.054);sub.rotation.x=-pi/2;
  const mount=group(cc,0,0,.089);
  fan(mount,0,0,0,.18);
  housings.push(mount);
  // Корпус компрессора, шкив и муфта.
  const comp=nodes.cp.g;comp.scale.setScalar(mount10.compScale);
  cyl(comp,metal,0,0,0,.102,.208,'z',32);
  for(let k of [-.09,-.051,.045,.086])ring(comp,iron,0,0,k,.101,.006);
  for(let i=0;i<8;i++){const a=i*pi/4;rod(comp,alloy,[.102*cos(a),.102*sin(a),-.09],[.102*cos(a),.102*sin(a),.09],.007)}
  cyl(comp,rub,0,0,.133,.097,.06,'z',40);
  ring(comp,paint9.cold,0,0,.161,.086,.009);
  cyl(comp,iron,0,0,.169,.065,.016,'z');cyl(comp,metal,0,0,.179,.023,.02,'z',6);
  box(comp,iron,0,.098,0,.135,.056,.112,.011);
  for(const s of both){
   rod(comp,rub,[.312,-.092+s*.082,.132],[.002,s*.092,.132],.012);
   rod(comp,iron,[.165,s*.071,-.059],[.07,s*.049,-.059],.019)
  }
  for(const node of pins)batch(node.g,housings);
  batch(mount,[]);
 }
 // Скруглённые изгибы сохраняют прямые участки, диаметр немного увеличен для чтения.
 function pipe(parent,material,r,pts){
  const seq=pts.map(p=>V(...p)),path=new T.CurvePath();let last=seq[0];
  for(let i=1;i<seq.length-1;i++){
   const p=seq[i],a=seq[i-1],b=seq[i+1],reach=Math.min(.078,p.distanceTo(a)*.38,p.distanceTo(b)*.38);
   const from=p.clone().addScaledVector(a.clone().sub(p).normalize(),reach);
   const to=p.clone().addScaledVector(b.clone().sub(p).normalize(),reach);
   path.add(new T.LineCurve3(last,from));path.add(new T.QuadraticBezierCurve3(from,p,to));last=to
  }
  path.add(new T.LineCurve3(last,seq.at(-1)));
  mesh(parent,new T.TubeGeometry(path,Math.max(28,Math.ceil(path.getLength()/.018)),r,10,false),material);
  for(const i of [0,seq.length-1]){
   const p=seq[i],v=seq[i?i-1:1].clone().sub(p),d=Math.min(.039,v.length()*.45);v.normalize();
   rod(parent,alloy,p.toArray(),p.clone().addScaledVector(v,d).toArray(),r*1.38,12)
  }
 }
 function tubes(){
  const main=(p,q=0)=>pipe(net.engine,q?ret.engine:paint9.engine,.022,p);
  // Подача от двигателя под креслами и обратная магистраль с двумя вариантами.
  const P=mount10.point,C=(x,y,z)=>nodes.cp.a.clone().addScaledVector(V(x,y,z),mount10.compScale).toArray();
  main([P(-.12,.213,.16),P(-.215,.213,.16),[-.266,.642,1.48],[-.266,.838,1.635],[-.266,.838,1.837]]);
  main([P(.138,.032,.066),P(.203,.032,.066),[.47,.344,1.68]],1);
  pipe(direct,ret.engine,.022,[[.47,.344,1.68],[.405,.367,1.76],[.296,.367,1.844]]);
  pipe(extra,paint9.engine,.022,[[.296,.367,1.844],[.439,.363,1.89],[.439,.326,2.021],[.352,.326,2.021]]);
  pipe(extra,ret.engine,.022,[[-.351,.326,2.345],[-.484,.326,2.345],[-.484,.316,1.73],[-.46,.309,1.64],[.337,.232,1.68],[.47,.344,1.68]]);
  for(let i=0;i<2;i++){
   const x=-.328-i*.05,y=.472-i*.052,z=1.196+i*.077;
   const heater=(g,p)=>pipe(g,i?ret.hot:paint9.hot,.015,p);
   const branch=-.021+i*.058;
   heater(heaterFeed,[P(-.139,.165-i*.055,z-mount10.origin[2]),[x,.515-i*.055,z],[x,y,z]]);
   heater(frontPipe,[[x,y,z],[x,y,1.895],[x,.876,2.097],[-.19,.982+i*.109,2.112]]);
   heater(net.hot,[[x,y,z],[-.538,y,z],[-.538,y,.23],[-.713,y,branch],[-.713,.753+i*.13,branch],[-.713,.753+i*.13,-.11]]);
   cyl(heaterFeed,metal,x,y,z,.026,.057,'z',10);
   box(net.hot,iron,-.537,y,.83,.045,.045,.032,.004)
  }
  // Нагнетание, жидкостная линия через осушитель, две ветви до клапанов и общий возврат.
  const ac=p=>pipe(net.cold,paint9.cold,.012,p),back=p=>pipe(net.cold,ret.cold,.016,p);
  ac([C(.047,.114,0),[.068,.517,1.601],[.068,.336,1.724],[.472,.259,1.91],[.472,.241,2.335],[.362,.241,2.335]]);
  cyl(net.cold,metal,-.476,.511,2.298,.044,.248);ring(net.cold,paint9.cold,-.476,.569,2.298,.044,.007,'y');
  ac([[-.363,.241,2.07],[-.476,.241,2.07],[-.476,.241,2.298],[-.476,.389,2.298]]);
  ac([[-.476,.632,2.298],[-.476,.778,2.298],[.578,.778,2.298],[.578,.978,2.112],[.544,.978,2.112]]);
  ac([[.578,.778,2.298],[.641,.778,2.188],[.659,.809,1.066],[.738,.835,1.066],[.738,1.86,1.066],[.67,1.994,1.143],[.426,1.994,1.143]]);
  back([[.544,1.113,2.112],[.628,1.113,2.112],[.628,.885,1.955],[.571,.69,1.677],[.535,.69,1.438],[-.055,.69,1.438],C(-.043,.115,-.031)]);
  back([[.426,2.113,1.143],[.664,2.113,1.143],[.742,1.921,1.137],[.742,.784,1.137],[.571,.69,1.137],[.571,.69,1.677]]);
  for(let [x,y,z] of [[.579,.779,2.296],[.571,.69,1.677],[.568,.979,2.113],[.466,1.997,1.143]])box(net.cold,metal,x,y,z,.049,.043,.045,.006);
  for(let g of [frontPipe,heaterFeed,net.hot,net.cold,extra,direct,net.engine])batch(g,[extra,direct])
 }
 // Воздух. Пространственные струи с разбросом направлений и фаз.
 // Координата s пропорциональна пройденному пути. Мягкий след следует за светлой вершиной.
 function windField(kind,zone){
  const narrow=zone==='duct',living=zone!=='front';
  const wiggle=narrow?.002:living?.009:.019;
  const pos=[],tangents=[],uv=[],attrs=[],index=[],rand=random7(kind==='hot'?1713:6371);
  function plume(points,count,speed,width,scatter=.08){
   // Первые сантиметры после ламелей, затем струя расходится веером.
   if(zone==='day'||zone==='bed'){
    const [x,y,z]=points[0];
    points.splice(1,0,[x+(x-outlet[0])*.13,y,z+.055]);
   }
   for(let j=0;j<count;j++){
    const paths=points.map(([x,y,z],i)=>{
     const k=scatter*(i?i===1?.46:1:.093);
     return V(x+(rand()-.5)*k,y+(rand()-.5)*k,z+(rand()-.5)*k)
    });
    const curve=new T.CatmullRomCurve3(paths),len=curve.getLength(),n=Math.ceil(26+len*14);
    const phase=rand(),v=speed*(.81+.42*rand()),w=width*(j===0?1.21:.51+.34*rand());
    const repeats=Math.max(1.05,len/(.73+rand()*.45));
    for(let i=0;i<=n;i++){
     const s=i/n,p=curve.getPointAt(s),t=curve.getTangentAt(s),k=pos.length/3;
     for(let side of [-1,1]){
      pos.push(p.x,p.y,p.z);tangents.push(t.x,t.y,t.z);uv.push(s,side);
      attrs.push(phase,v/len*repeats,w,repeats)
     }
     if(i)index.push(k-2,k-1,k,k-1,k+1,k)
    }
   }
  }
  if(zone==='duct'){
   for(let i=-1;i<=1;i++)plume(passage.map(([x,y,z],k)=>[x,y+(k?i*.015:0),z]),2,.755,.014,.006)
  }else if(zone==='day'||zone==='bed'){
   // Устье одного диффузора. Ножка стола и основание остаются между струями.
   const from=dx=>[outlet[0]+dx,outlet[1],outlet[2]+.025];
   if(zone==='day'){
    plume([from(-.071),[-.366,.652,-.28],[-.416,.697,-.03],[-.429,.791,.208],[-.44,.975,.343],[-.447,1.22,.348],[-.379,1.426,.189],[-.257,1.533,.017]],5,.67,.046,.054);
    plume([from(.052),[-.124,.655,-.29],[.013,.692,-.104],[.238,.79,.036],[.359,.985,.124],[.364,1.214,.125],[.287,1.429,.058],[.138,1.552,-.032]],5,.746,.052,.082);
    plume([from(.085),[-.072,.644,-.321],[.124,.672,-.302],[.337,.76,-.304],[.441,.952,-.427],[.426,1.106,-.645],[.361,1.273,-.813]],4,.672,.045,.059)
   }else{
    // Низ матраса Y≈0,757. Проём у прохода за краем узкой половины (X>0,30, Z<0).
    // Всё тепло сначала идёт над полом между основаниями. Дальше оно расходится над постелью.
    plume([from(-.066),[-.365,.638,-.197],[-.308,.649,.123],[-.163,.652,.275],[.099,.658,.218],[.32,.664,.032],[.425,.692,-.18],[.46,.895,-.25],[.392,1.052,-.288],[.198,1.199,-.224],[-.055,1.343,-.12],[-.301,1.461,.099]],5,.57,.042,.049);
    plume([from(.005),[-.215,.643,-.233],[.014,.644,-.051],[.224,.655,-.06],[.391,.689,-.15],[.428,.878,-.2],[.398,1.03,-.138],[.313,1.153,.068],[.182,1.296,.388],[.087,1.418,.654]],5,.615,.042,.049);
    plume([from(.079),[-.06,.637,-.314],[.17,.648,-.303],[.353,.669,-.28],[.415,.805,-.322],[.409,.995,-.452],[.355,1.105,-.675],[.179,1.226,-.937],[.055,1.365,-1.23]],4,.655,.038,.045)
   }
  }else if(zone==='open'||zone==='loft'){
   // Из четырёх дефлекторов мимо экрана. Верх полки Y=1,751, задний край Z=−1,032.
   for(const s of both){
    if(zone==='loft'){
     // Плавное растекание над верхним ярусом и поворот за его кромкой.
     plume([[s*.348,2.048,.966],[s*.386,2.023,.653],[s*.492,1.96,.102],[s*.49,1.901,-.515],[s*.42,1.89,-.922],[s*.318,1.846,-1.141],[s*.235,1.666,-1.313],[s*.175,1.36,-1.479],[s*.116,1.133,-1.625]],6,.889,.058,.103);
     plume([[s*.184,2.04,.966],[s*.217,1.978,.703],[s*.163,1.894,.219],[s*.135,1.853,-.341],[s*.124,1.852,-.827],[s*.119,1.819,-1.135],[s*.12,1.67,-1.293],[s*.105,1.516,-1.249],[s*.096,1.401,-1.118]],5,.93,.039,.063)
    }else{
     // Со сложенными полками поток сразу опускается в свободное пространство между диванами.
     plume([[s*.348,2.048,.966],[s*.36,2.002,.717],[s*.356,1.86,.33],[s*.386,1.674,-.118],[s*.402,1.533,-.421],[s*.332,1.392,-.639],[s*.238,1.176,-.67]],5,.963,.053,.102);
     plume([[s*.185,2.04,.966],[s*.218,1.976,.683],[s*.177,1.844,.34],[s*.127,1.661,.074],[s*.088,1.465,-.086],[s*.071,1.287,-.165]],4,1.032,.044,.074);
     plume([[s*.31,2.048,.966],[s*.305,2.019,.594],[s*.287,1.956,-.124],[s*.245,1.82,-.805],[s*.18,1.642,-1.312],[s*.082,1.308,-1.566]],3,.89,.044,.072)
    }
   }
  }else if(kind==='cold'){
   for(let s of both){
    plume([[s<0?-.045:.079,1.247,1.901],[s*.187,1.324,1.645],[s*.28,1.404,1.475],[s*.303,1.505,1.323],[s*.26,1.583,1.195]],5,.7,.048,.118);
    plume([[s<0?-.667:.622,s<0?1.218:1.206,1.943],[s*.586,1.287,1.77],[s*.53,1.437,1.542],[s*.521,1.566,1.353]],4,.62,.034,.1)
   }
  }else{
   for(let s of both){
    plume([[s*.207,.907,1.955],[s*.284,.783,1.924],[s*.371,.699,1.817],[s*.41,.75,1.686],[s*.331,.917,1.631],[s*.254,1.143,1.559]],5,.687,.051,.121);
    for(let x of [.155,.421])plume([[s*x,1.288,2.21],[s*x,1.42,2.203],[s*x*1.07,1.635,2.09],[s*x*1.03,1.793,1.957],[s*x*.95,1.842,1.779]],3,.511,.043,.09)
   }
  }
  const geo=new T.BufferGeometry();
  for(let [key,data,n] of [['position',pos,3],['aTangent',tangents,3],['uv',uv,2],['aParams',attrs,4]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
  geo.setIndex(index);
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
   uniforms:{uTime:{value:0},uWiggle:{value:wiggle},uAir:{value:1},uColor:{value:new T.Color(kind==='cold'?0x1286ff:0xff2e2a)}},
   vertexShader:`
    uniform float uTime,uWiggle;
    attribute vec3 aTangent;
    attribute vec4 aParams;
    varying vec2 vUV;
    varying float vPulse;
    void main(){
     float phase=aParams.x*6.28318;
     float s=uv.x;
     float wave=phase+s*10.-uTime*2.7;
     vec3 q=position+uWiggle*sin(s*3.14159)*vec3(cos(wave),sin(wave*1.4),sin(wave*.65));
     vec3 screen=cross(aTangent,normalize(cameraPosition-q));
     float w=aParams.z*(.33+.94*sqrt(s))*(1.+.09*cos(wave));
     // Участки, на которые смотрим с торца, сходятся к оси без разворота ленты.
     q+=screen/max(.38,length(screen))*uv.y*w;
     vUV=uv;vPulse=uTime*aParams.y+aParams.x-s*aParams.w;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    }`,
   fragmentShader:`
    uniform vec3 uColor;
    uniform float uAir;
    varying vec2 vUV;
    varying float vPulse;
    void main(){
     float side=abs(vUV.y),f=fract(vPulse);
     float ends=smoothstep(.0,.026,vUV.x)*(1.-smoothstep(.76,1.,vUV.x));
     float tail=smoothstep(.0,.025,f)*(1.-smoothstep(.039,.73,f));
     float glow=(1.-smoothstep(.02,.98,side));
     float core=(1.-smoothstep(.018,.19,side));
     float nose=exp(-pow(abs(f-.047)*21.,2.))*(1.-smoothstep(.0,.32,side));
     float alpha=ends*(glow*(.067+.28*tail)+core*(.14+.58*tail)+nose*.61);
     gl_FragColor=vec4(mix(uColor,vec3(1.),.24*core*tail+.47*nose),uAir*min(.96,alpha));
     #include <colorspace_fragment>
    }`
  });
  material.forceSinglePass=true;
  const obj=mesh(scene9,geo,material);obj.renderOrder=4;obj.frustumCulled=false;jets.push({kind,zone,obj})
 }
 // Полупрозрачная копия на основе актуальных поверхностей машины.
 // Кадр с оболочкой кэшируется, пока движется лишь воздух.
 function ghost(){
  const shell=group(sky9);runGhost=group(shell);
  const background=mesh(sky9,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,.999,1.);}`,
   fragmentShader:`varying vec2 p; void main(){
    float f=max(0.,1.-length((p+vec2(.15,-.02))*vec2(.74,.97)));
    gl_FragColor=vec4(mix(vec3(.0025,.0078,.015),vec3(.017,.041,.067),f*f),1.);
   }`
  }));
  background.renderOrder=-50;background.frustumCulled=false;
  const floor=mesh(sky9,new T.PlaneGeometry(18,18),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,
   vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;void main(){
    vec2 g=p*2.;vec2 f=abs(fract(g-.5)-.5)/max(fwidth(g),vec2(.0001));
    float l=1.-min(min(f.x,f.y),1.);
    float a=1.-smoothstep(1.,5.,length(p*vec2(1.16,.85)));
    gl_FragColor=vec4(.067,.117,.157,l*a*.37);
   }`
  }),0,-.013,0);
  floor.rotation.x=-pi/2;floor.renderOrder=-30;
  const shaders=new Map();
  function surface(type,fac,seat=false){
   const key=[type,fac,seat].join('/');
   if(shaders.has(key))return shaders.get(key);
   const sh=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
    uniforms:{uAlpha:opacity,uMode:seat?bedAlpha:outerAlpha,uStrength:{value:fac},uTint:{value:new T.Color(type)}},
    vertexShader:`varying vec3 n; varying vec3 v; void main(){
      vec4 mv=modelViewMatrix*vec4(position,1.);
      n=normalMatrix*normal;v=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`uniform float uAlpha; uniform float uStrength,uMode; uniform vec3 uTint;
     varying vec3 n; varying vec3 v;
     void main(){
       vec3 N=normalize(n);
       float fr=pow(1.-clamp(abs(dot(N,normalize(v))),0.,1.),3.);
       float light=.48+.43*dot(N,normalize(vec3(.34,.81,.65)));
       gl_FragColor=vec4(uTint*(.54*light+.66*fr),min(.85,uAlpha*uMode*uStrength*(.52+2.25*fr)));
     }`
   });
   shaders.set(key,sh);return sh
  }
  // Геометрия общая, видимость копий независима от остальных экранов.
  const furnitureRoots=new Map([[day,'seats'],[night,'lower'],[bunk,'upper'],[upperNight,'upper'],[folded,'stowed']]);
  for(const name of new Set(furnitureRoots.values()))furniture[name]=group(shell);
  // Два цоколя в полупрозрачном разрезе. Окно решётки совпадает с устьем канала.
  const plinth=furniture.plinth=group(shell),oakTint=surface(0xc59770,1.25,true);
  for(const z of [.436,.922])box(plinth,oakTint,.035,.644,z,1.294,.178,.019,.005);
  for(const x of [-.604,.674])box(plinth,oakTint,x,.644,.679,.016,.178,.467,.005);
  const [vx,vy,vz]=outlet,hw=.119,hh=.043;
  for(const [x0,x1,y0,y1] of [
   [-.697,vx-hw,.555,.733],[vx+hw,.273,.555,.733],
   [vx-hw,vx+hw,vy+hh,.733],[vx-hw,vx+hw,.555,vy-hh]
  ])box(plinth,oakTint,(x0+x1)/2,(y0+y1)/2,vz-.009,x1-x0,y1-y0,.018,.002);
  for(const x of [-.689,.265])box(plinth,oakTint,x,.644,-.686,.016,.178,.485,.005);
  box(plinth,oakTint,-.212,.644,-.922,.94,.178,.019,.005);
  const excluded=new Set([sleepers,cushions,canopy,endBar,stays,infant,lowerArchL,lowerArchR,leaf,brace,strips7,...draperyRoots]);
  for(let k of sticks){excluded.add(k.post);excluded.add(k.sole)}
  const matrices=new Map();
  function save(q){matrices.set(q,[q.position.clone(),q.rotation.clone(),q.scale.clone()])}
  for(let q of [door,tail,...both.map(s=>cabDoors[s].parent)]){save(q);q.rotation.set(0,0,0)}
  door.position.set(0,0,0);
  van.updateMatrixWorld(true);
  function copy(o,inner=false,running=false,layoutKey=''){
   layoutKey=furnitureRoots.get(o)||layoutKey;
   running ||=o===running10;
   if(excluded.has(o))return;
   inner ||=o===inside||o===day;
   if(o.isMesh){
    const m=o.material;
    let shader=inner?surface(0xb4c9d6,.58):surface(0x82acc5,.41);
    if(m===tire||m===tm||m===rubber)shader=surface(0x4c6a85,1.23);
    else if(m===wind||m===tint||m.transparent)shader=surface(0xa6cde3,.16);
    else if(m===fabric||m===oak||m===walnut)shader=surface(0xe4e5e0,.84);
    else if(m===alu||m===chrome||m===polish)shader=surface(0xcfdfea,.67);
    if(layoutKey){
     const isTop=layoutKey==='upper'||layoutKey==='stowed';
     shader=surface(isTop?0xa9d6dd:0xb8cdda,1.05,true);
    }
    const p=mesh(furniture[layoutKey]||(running?runGhost:shell),o.geometry,shader);p.matrix.copy(o.matrixWorld);p.matrixAutoUpdate=false;
   }
   for(let child of o.children)copy(child,inner,running,layoutKey)
  }
  try{copy(van)}finally{
   for(let [q,[p,r,s]] of matrices){q.position.copy(p);q.rotation.copy(r);q.scale.copy(s)}
   van.updateMatrixWorld(true)
  }
  const hemi=new T.HemisphereLight(0xf1f8ff,0xb6cbf2,1.12),sun=new T.DirectionalLight(0xfffaf4,1.37);
  sun.position.set(-4,6,2);scene9.add(hemi,sun);scene9.environment=scene.environment;
  return shell
 }
 let shell;
 function isActive(n){return n.id==='hf'?frontOn:layers[n.kind]&&(n.id!=='sr'||$('extra9').checked)}
 function arrange(){
  const upper=!driving&&!mechanism&&layout.upper,lower=!driving&&!mechanism&&layout.lower;
  furniture.upper.visible=upper;furniture.stowed.visible=!upper;
  furniture.lower.visible=lower;furniture.seats.visible=!lower;
  const study=!driving&&!mechanism&&(which==='air'||rearIDs.includes(selected)||selected==='cr');
  furniture.plinth.visible=!driving&&!mechanism;
  outerAlpha.value=study?.3:1;
  bedAlpha.value=driving||mechanism?.55:selected&&study?.65:study?1.49:1;
  for(const [key,shown] of Object.entries(layout)){
   const id=key+'11',el=$(id);
   pressed(id,shown);el.querySelector('small').textContent=(shown?'Разложен':'Сложен')+(key==='upper'?'ы':'а');
  }
 }
 for(const key of Object.keys(layout))$(key+'11').onclick=()=>{
  layout[key]=!layout[key];refresh9()
 };
 function explainAir(){
  const heat=layout.lower?'Тепло выходит из-под кровати в боковой проход.':'Тёплый воздух огибает ножку стола и поднимается у его краёв.';
  const cold=layout.upper?'Холодный воздух проходит над полками и опускается за их краем.':layout.lower?'Холодный воздух опускается прямо к кровати.':'Воздух от кондиционера опускается между диванами.';
  return [layers.hot?heat:'',layers.cold?cold:''].filter(Boolean).join(' ')
 }
 function panelState(open){
  tech.classList.toggle('open9',open);
  $('expand9').setAttribute('aria-expanded',String(open));
  if(open)panel.scrollTop=0
 }
 const playSvg='<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8Z"/></svg>';
 const pauseSvg='<svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="3"/></svg>';
 // В приближении приглушаем соседние детали, в том числе второй теплообменник в пакете.
 const muted=new Map();
 function dim(root,amount){
  if(root.userData.fade===amount)return;
  root.userData.fade=amount;
  root.traverse(o=>{
   if(!o.isMesh)return;
   const original=o.userData.stock??=o.material;
   if(!amount){o.material=original;return}
   const key=original.uuid+'-'+amount;
   if(!muted.has(key)){
    const m=original.clone();m.transparent=true;m.opacity=amount;m.depthWrite=false;m.side=T.FrontSide;
    muted.set(key,m)
   }
   o.material=muted.get(key)
  })
 }
 // Раздел 010 разделяет камеру, фон и цикл отрисовки с «Климатом».
 let driving=false,drive,legacy,runGhost,driveState,opened=false,halt=prefs.matches,route='';
 const driveViews={
  main:{...views.climate,aim:[0,.825,0],yaw:-1.19,tilt:.39,depth:3.37,span:6.16},
  top:areas.top,
  under:{...areas.top,aim:[0,.34,.06],tilt:-1.28,span:5.72,depth:2.46},
  cabin:{...areas.main,yaw:pi/2,tilt:.038,aim:[.24,.611,1.114],span:2.59,depth:1.66}
 };
 // Общая камера и разметка для трёх механических стендов.
 let mechanism=null,section='',susp;
 const benches={};
 // 014. Указатель осмотра следует за выбранным узлом сцены, включая подписи и прямые ссылки.
 const inspection=(()=>{
  const order={
   climate10:[
    ['Отопление','hf','hc','hr','hd','hv'],
    ['Кондиционирование','cp','cc','cf','cr'],
    ['Охлаждение двигателя','motor','mr','sr']
   ],
   powertrain10:[
    ['Двигатель','diesel','turbo'],['Трансмиссия','auto','transfer','shafts'],
    ['Оси и колёса','front','rear','wheels']
   ],
   suspension12:[
    ['Передняя подвеска','upper','lower','knuckle','torsion','anchor','fshock','fbar','stops','cradle','cv'],
    ['Задняя подвеска','beam','coils','trailing','links','panhard','rshock','rbar','bumps']
   ],
   steering13:[
    ['От руля к рейке','steer','angle','shaft'],['Рулевой механизм','rack','tie','knuckles'],
    ['Гидроусилитель','pump','hoses']
   ],
   brakes13:[
    ['Тормозной привод','pedal','booster','master'],['ABS и магистрали','abs','sensors','hydro'],
    ['Передние тормоза','disc','caliper'],['Задние тормоза','drum','slave'],['Стояночный тормоз','parking','levers']
   ]
  };
  const names={climate10:'Климат',powertrain10:'Двигатель и трансмиссия',suspension12:'Подвеска',steering13:'Рулевое управление',brakes13:'Тормоза'};
  const card=$('card14'),menu=$('index14'),list=$('list14'),bar=$('progress14'),summary=$('summary14');
  const pad=i=>String(i).padStart(2,'0');
  let tab='',items=[],index=-1;
  function build(key){
   tab=key;index=-1;items=[];bar.replaceChildren();list.replaceChildren();
   $('heading14').textContent=names[key];
   const source=mechanism?Object.fromEntries(mechanism.nodes.map(n=>[n.id,n])):driving?drive.nodes:nodes;
   for(const [category,...ids] of order[key]){
    const label=document.createElement('h4'),group=document.createElement('div');
    label.textContent=category;list.append(label,group);
    for(const id of ids){
     const n=id==='motor'?{name:'1KZ под левым креслом',kind:'engine'}:source[id];
     const title=id==='turbo'?'Турбокомпрессор':n.name;
     const item=document.createElement('button'),num=document.createElement('span'),segment=document.createElement('i');
     num.textContent=pad(items.length+1);item.append(num,title);item.dataset.node=id;
     item.onclick=()=>{menu.close();go(id)};
     group.append(item);bar.append(segment);
     const tone=mechanism?mechanism.tones[n.kind]:driving?({front:'#80c8ff',rear:'#ffbf75'})[n.kind]:temp[n.kind];
     items.push({id,title,category,item,segment,tone,cut:n.cut||id==='fshock'||id==='rshock'})
    }
   }
  }
  function show(detail,overview='',photo=0){
   const key=section||(driving?'powertrain10':'climate10');
   if(tab!==key)build(key);
   const id=which==='motor'?'motor':selected;
   const i=items.findIndex(n=>n.id===id),n=items[i],total=items.length;
   if(i!==index||card.dataset.tab!==key||!id){
    index=i;card.dataset.tab=key;card.dataset.node=id;
    const title=n?.title||overview||({air:'Обдув',top:'Вид сверху',under:'Вид снизу',cabin:driving?'Вид слева':'Из салона'})[which]||'Общий вид';
    $('title14').textContent=title;
    $('title14').setAttribute('aria-label',n?title+', '+(i+1)+' из '+total:title);
    $('prev14').title='←  '+items[(i<0?total-1:(i+total-1)%total)].title;
    $('next14').title='→  '+items[(i+1)%total].title;
    $('count14').textContent=n?pad(i+1)+' / '+pad(total):total+' узлов';
    $('group14').textContent=n?.category||names[key];
    $('cutLabel14').hidden=!n?.cut;
    card.style.setProperty('--tone14',n?.tone||'var(--mint14)');
    $('actions10').hidden=!(driving&&drive.builders[id]);
    $('pic14').hidden=!photo;
    if(photo){
     $('pic14').textContent='Фото '+photo;
     $('pic14').onclick=()=>{current=photo-1;$('photos').click()}
    }
    items.forEach((v,j)=>{
     if(j===i)v.item.setAttribute('aria-current','true');else v.item.removeAttribute('aria-current');
     v.segment.className=j===i?'here14':j<i?'seen14':''
    });
    summary.scrollTop=0
   }
   if(summary.textContent!==detail)summary.textContent=detail
  }
  function go(id){
   if(mechanism)focusMechanism(id);
   else if(driving)driveFocus(id);
   else focus(id)
  }
  function step(dir){
   const start=index<0&&dir<0?0:index;
   go(items[(start+dir+items.length)%items.length].id)
  }
  $('prev14').onclick=()=>step(-1);$('next14').onclick=()=>step(1);
  $('all14').onclick=()=>{
   menu.showModal();
   const active=items[Math.max(index,0)].item;
   active.focus({preventScroll:true});
   if(index<0)list.scrollTop=0;else active.scrollIntoView({block:'center'})
  };
  $('close14').onclick=()=>menu.close();
  $('overview14').onclick=()=>{menu.close();view('main')};
  menu.addEventListener('close',drawAgain);
  list.addEventListener('keydown',e=>{
   const i=items.findIndex(v=>v.item===e.target);
   if(i<0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
   const cols=matchMedia('(max-width:470px)').matches?1:2;
   const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols,Home:0,End:items.length-1}[e.key];
   if(next===undefined)return;
   e.preventDefault();
   const button=items[Math.max(0,Math.min(next,items.length-1))].item;
   button.focus({preventScroll:true});button.scrollIntoView({block:'nearest'})
  });
  menu.addEventListener('click',e=>{
   if(e.target!==menu)return;
   const r=menu.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()
  });
  // Браузер прокручивает длинную сводку по вертикали. Горизонтальный жест остаётся на карточке.
  let touch=null,swiped=false;
  card.addEventListener('pointerdown',e=>{
   swiped=false;
   if(e.pointerType==='mouse'||!e.isPrimary){touch=null;return}
   touch={x:e.clientX,y:e.clientY,id:e.pointerId};
   e.target.setPointerCapture(e.pointerId)
  });
  card.addEventListener('pointercancel',()=>{touch=null});
  card.addEventListener('pointerup',e=>{
   if(!touch||e.pointerId!==touch.id)return;
   const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;
   if(abs(dx)>44&&abs(dx)>1.5*abs(dy)){swiped=true;step(dx<0?1:-1)}
  });
  card.addEventListener('click',e=>{
   if(swiped&&e.detail){e.preventDefault();e.stopPropagation()}
   swiped=false
  },true);
  function key(e){
   if(e.shiftKey||tech.classList.contains('open9')||e.target.matches('input,select,textarea,[contenteditable]'))return false;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    step(e.key==='ArrowLeft'?-1:1);return true
   }
   return false
  }
  return {show,key}
 })();

 function focusMechanism(id,instant=false){
  if(!id)return view(selected?backView:'main');
  if(!selected)backView=which;
  selected=id;which='';panelState(false);pose(mechanism.camera(id),instant)
 }
 function toggleSection(on,keep=true,key=''){
  if(key||mechanism)keep=false;
  if(mechanism)mechanism.root.visible=false;
  if(key&&!benches[key]){
   const args=[scene9,skin,dim,el,focusMechanism,playSvg,pauseSvg];
   benches[key]=key==='suspension12'?(susp=suspension12(...args)):chassis13(...args,key==='brakes13')
  }
  section=key;mechanism=benches[key]||null;
  if(mechanism){mechanism.root.visible=true;mechanism.activate?.()}
  const braking=key==='brakes13',newBench=braking||key==='steering13';
  const heading=braking?'Тормоза':newBench?'Рулевое управление':'Подвеска';
  tech.classList.toggle('susp12',key==='suspension12');
  tech.classList.toggle('chassis13',newBench);
  tech.classList.toggle('braking13',braking);
  for(const id of ['suspension12','steering13','brakes13'])pressed(id,key===id);
  $('section13').value=key||(on?'powertrain10':'climate10');
  const paired=keep&&!selected&&((!on&&which==='cabin')||(on&&which==='motor'));
  const keepPose=keep&&!selected&&which!=='cabin'&&which!=='motor'&&which!=='air';
  if(!on)backView=keepPose?which:'main';
  if(on&&!drive){
   drive=powertrain10(scene9,skin,dim);
   for(const n of Object.values(drive.nodes)){
    const pin=n.pin=document.createElement('button');
    pin.id='mark10'+n.id;pin.style.setProperty('--tone',drive.tones[n.kind]);pin.textContent=n.name;
    pin.onclick=()=>{if(selected===n.id&&drive.builders[n.id])toggleCut();else driveFocus(n.id===selected?'':n.id)};
    el.append(pin)
   }
  }
  driving=on;opened=false;route='';selected='';panelState(false);
  tech.classList.toggle('drive10',on);
  pressed('climate10',!on&&!mechanism);pressed('powertrain10',on);
  panel.setAttribute('aria-label',mechanism?heading:on?'Двигатель и трансмиссия':'Настройки климата');
  panel.querySelector('h3').lastChild.nodeValue=mechanism?heading:on?'Трансмиссия':'Климат';
  panel.querySelector('h3 svg').style.display=on||mechanism?'none':'';
  $('expand9').lastChild.nodeValue='Панель';
  $('cabin9').textContent=on?'Слева':'Из салона';
  for(const g of legacy)g.visible=!on&&!mechanism;
  runGhost.visible=!on&&!mechanism;
  panel.scrollTop=0;
  if(drive)drive.root.visible=on;
  for(const pin of el.querySelectorAll('button'))pin.hidden=true;
  $('leaders9').replaceChildren();last=frame='';
  if(paired){if(on)view('cabin',true);else focus('motor')}
  else if(keepPose)refresh9();else view('main',true)
 }
 function driveFocus(id){
  if(!id)return view('main');
  selected=id;which='';opened=false;route='';panelState(false);drivePose()
 }
 function drivePose(){
  const n=drive.nodes[selected],inside=opened&&selected==='diesel';
  let {yaw,tilt,span}=n;
  if(inside){yaw=pi/2;tilt=.045;span=.94}
  if(opened&&selected==='turbo'){yaw=-1.05;tilt=.36;span=.43}
  if(opened&&selected==='transfer'){yaw=1.09;tilt=.61;span=.77}
  if(opened&&selected==='auto'){yaw=1.39;tilt=.25;span=1.13}
  if(opened&&['front','rear'].includes(selected)){yaw=selected==='front'?2.51:.67;tilt=.47;span=.58}
  pose({yaw,tilt,span,aim:selected==='wheels'?[0,.34,.05]:selected==='shafts'?[.35,.312,.04]:n.a.toArray(),depth:inside?.722:span*.72,fov:26})
 }
 function toggleCut(){
  if(!drive?.builders[selected])return;
  opened=!opened;route='';panelState(false);drivePose()
 }
 function followRoute(id){
  opened=false;route=route===id?'':id;panelState(false);
  if(!route)return drivePose();
  const front=route==='front';
  pose({...driveViews.under,aim:[.12,.33,front?.85:-.625],span:3.26,depth:2.33,tilt:-1.44})
 }
 $('toFront10').onclick=()=>followRoute('front');$('toRear10').onclick=()=>followRoute('rear');
 function cycleText(){
  if(!driving||drive.cut!=='diesel')return;
  const i=+$('cylinder10').value,value=drive.cycle(i);
  if($('cycle10').textContent!==value){
   $('cycle10').textContent=value;
   $('event10').textContent='№'+(i+1)+' · '+value
  }
 }
 function updateSpeed(){
  const v=+$('speed10').value,scenario=$('mode10').value;
  const keep=driveState?.scenario===scenario&&abs(driveState.speed-v)<12;
  const s=driveState=calcDrive10(v,scenario,keep?driveState.gear:0);
  const number=Math.round,rev=q=>number(q)+' об/мин';
  $('km10').value=v;$('gear10').textContent='D'+s.gear;$('rpm10').value=number(s.engine);
  $('speed10').setAttribute('aria-valuetext',v+' км/ч');
  $('scenario10').textContent=!v?'Холостой ход':({cruise:'Ровный ход',pull:'Разгон',climb:'Подъём',brake:'Торможение',slip:'Буксует левое переднее'})[scenario];
  $('event10').textContent=!v?'Стоянка':s.flow<0?'К мотору':!s.flow?'Накат':s.slip?'Пробуксовка':s.locked?'Блокировка':'Скольжение';
  $('front10').textContent='Перед '+(s.split?'≈50%':'—');
  $('rear10').textContent='Зад '+(s.split?'≈50%':'—');
  $('load10').textContent=(!v?'Двигатель работает, колёса стоят.':s.flow<0?'Колёса приводят двигатель.':!s.flow?'На малой скорости связь разомкнута.':s.slip?'Буксует левое переднее колесо. Доли момента неизвестны.':s.locked?'Гидротрансформатор заблокирован.':'Насос вращается быстрее турбины.')+' Вход АКПП · '+rev(s.input)+'.';
  const notes={
   diesel:'Коленвал · '+rev(s.engine)+'. За два оборота проходят четыре такта. Порядок работы 1 → 3 → 4 → 2. Синий клапан впуска, оранжевый — выпуска.',
   turbo:'Газы вращают оранжевую турбину и через вал — синий компрессор. Стрелки показывают вход газов и выход воздуха. Темп условный и зависит от нагрузки.',
   auto:'Золотое колесо насоса · '+rev(s.engine)+', синее турбинное · '+rev(s.input)+'. Подсвечена ступень '+s.gear+' из четырёх. Условная схема АКПП A340F.',
   transfer:'Вход · '+rev(s.output)+'. '+(s.slip?'Передний выход быстрее заднего.':s.split?'При равном сцеплении принято деление пополам.':'Тяги от мотора нет.')+' Межосевой механизм условный.',
   front:'Левое · '+rev(s.wheels[3])+', правое · '+rev(s.wheels[2])+'. '+(s.slip?'Сателлиты вращаются на своей оси.':'Сателлиты неподвижны относительно корпуса.'),
   rear:'Обе полуоси · '+rev(s.wheels[0])+'. Ведущая шестерня вращает венец. Главная пара 4,100.',
   shafts:'Передний · '+rev(s.front)+', задний · '+rev(s.rear)+'. Передний выход предположительно слева. Задний вал проходит между баком и выхлопом.',
   wheels:'Скорость без скольжения · '+rev(s.wheels[0])+'. '+(s.slip?'Левое переднее · '+rev(s.wheels[3])+'.':'Радиус качения принят равным 346 мм.')
  };
  let detail=notes[selected]||'Выберите узел на схеме. Голубая ветвь ведёт к передним колёсам, оранжевая — к задним. Доли момента примерные.';
  if(route)detail=route==='front'?'От бокового выхода раздатки вдоль АКПП к переднему редуктору и двум ШРУСам. Кардан · '+rev(s.front)+'.':'От заднего выхода раздатки к главной передаче и полуосям моста. Кардан · '+rev(s.rear)+'.';
  inspection.show(detail);
  $('cycle10').textContent='';cycleText();
  drive.update(s,0);drawAgain()
 }
 function refreshDrive(){
  const n=drive.nodes[selected];
  $('branch10').hidden=!['transfer','shafts'].includes(selected);
  pressed('toFront10',route==='front');pressed('toRear10',route==='rear');
  $('photo10').hidden=selected!=='diesel';
  $('cut10').textContent=opened?'Закрыть разрез':'Открыть разрез';pressed('cut10',opened);
  $('cylinder10').hidden=!(opened&&selected==='diesel');
  $('pause10').innerHTML=halt?playSvg:pauseSvg;
  $('pause10').setAttribute('aria-label',halt?'Запустить':'Пауза');
  $('rate10').value=(+$('tempo10').value).toFixed(1).replace('.',',')+'×';
  $('opacity10').value=$('alpha10').value+'%';
  opacity.value=(1-$('alpha10').valueAsNumber/100)*(n?(opened?.1:.34):1);
  $('marks9').hidden=!$('labels10').checked&&!n;
  drive.show(selected,opened,$('flux10').checked,$('alpha10').valueAsNumber<100,route,which==='cabin');
  for(const q of Object.values(drive.nodes)){
   const active=q===n;
   q.pin.hidden=!!n&&!active;
   pressed(q.pin.id,active);
   q.pin.textContent=active?q.name+(drive.builders[q.id]?(opened?' · Закрыть разрез':' · Разрез'):' · Назад'):q.name
  }
  updateSpeed();frame=''
 }
 $('powertrain10').onclick=()=>{if(!driving)toggleSection(true)};
 $('climate10').onclick=()=>{if(driving||mechanism)toggleSection(false)};
 for(const id of ['suspension12','steering13','brakes13'])$(id).onclick=()=>{if(section!==id)toggleSection(false,false,id)};
 $('section13').onchange=()=>{$($('section13').value).click()};
 for(const id of ['alpha13','tires13','labels13'])$(id).oninput=refresh9;
 for(const id of ['fore','aft'])$(id+'12').onclick=()=>view(id);
 for(const id of ['alpha12','tires12','labels12'])$(id).oninput=refresh9;
 $('mode10').onchange=$('speed10').oninput=updateSpeed;
 $('cut10').onclick=toggleCut;$('cylinder10').onchange=cycleText;
 $('photo10').onclick=()=>{current=38;$('photos').click()};
 $('pause10').onclick=()=>{halt=!halt;refreshDrive()};
 for(const id of ['alpha10','labels10','flux10','tempo10'])$(id).oninput=refreshDrive;
 function refresh9(){
  tech.classList.toggle('compare10',!driving&&which==='motor');
  arrange();
  if(mechanism){
   const number=mechanism===susp?'12':'13',alpha=$('alpha'+number).valueAsNumber;
   opacity.value=(1-alpha/100)*(selected?.12:['fore','aft','first'].includes(which)?.32:1);
   $('opacity'+number).value=alpha+'%';
   el.hidden=!$('labels'+number).checked;
   const {detail,overview}=mechanism.show(which,selected);
   inspection.show(detail,overview);frame='';drawAgain();return
  }
  if(driving)return refreshDrive();
  const inspect=which==='motor',active=nodes[selected],airView=which==='air';
  const studyRear=rearIDs.includes(selected),pipes=$('pipes9').checked;
  pressed('front11',frontOn);
  // При осмотре скрытого узла показываем его до следующего перехода. Настройки остаются прежними.
  for(const [key,val] of Object.entries(layers)){
   const upper=key[0].toUpperCase()+key.slice(1);
   pressed(key+'9',val);pressed('quick'+upper+'9',val);
   net[key].visible=(val||inspect&&key==='engine'||active?.kind===key)&&pipes;
   dim(net[key],airView?.103:inspect&&key!=='engine'?.14:active&&active.kind!==key ? .098 : 0)
  }
  $('extra9').disabled=!layers.engine;
  pressed('quickHot9',layers.hot||frontOn);
  frontPipe.visible=pipes&&(frontOn||selected==='hf');heaterFeed.visible=pipes&&(frontOn||layers.hot||active?.kind==='hot');
  dim(frontPipe,airView||studyRear||inspect||active&&active.kind!=='hot'?.086:0);
  dim(heaterFeed,airView||inspect||active&&active.kind!=='hot'?.086:0);
  motor.visible=inspect||frontOn||layers.hot||layers.engine||layers.cold;
  dim(motor,airView?.058:active?.kind==='cold'||active?.kind==='hot' ? .108 : 0);
  extra.visible=selected==='sr'||$('extra9').checked;direct.visible=!extra.visible;
  if(ready)housings[0].position.z=layers.engine&&extra.visible ? .172 : .089;
  opacity.value=(100-$('alpha9').valueAsNumber)/100;
  $('alphaValue9').value=$('alpha9').value+'%';
  $('speedValue9').value=$('speed9').value.replace('.',',')+'×';
  const zones={bed:layout.lower,day:!layout.lower,duct:true,loft:layout.upper,open:!layout.upper,front:true};
  for(const {obj,zone,kind} of jets){
   // На крупном плане оставляем струи осматриваемой части, не меняя тумблеры.
   const related=studyRear?(kind==='hot'&&zone!=='front'):selected==='cr'?kind==='cold'&&zone!=='front':
    selected==='hf'||selected==='cf'?zone==='front'&&kind===active.kind:true;
   const on=zone==='front'&&kind==='hot'?frontOn:layers[kind];
   obj.visible=!inspect&&$('flow9').checked&&zones[zone]&&on&&related;
   obj.material.uniforms.uAir.value=airView&&zone==='front'?.075:
    (selected==='hr'||selected==='hd'||selected==='hc')&&zone!=='duct'?.165:1;
  }
  const airOn=jets.some(j=>j.obj.visible);
  for(const b of [$('play9'),$('pause9')]){
   const label=paused?'Запустить потоки':'Пауза';
   b.innerHTML=(paused?playSvg:pauseSvg)+(b.id==='play9'?label:'');
   b.setAttribute('aria-label',label);b.disabled=!airOn
  }
  $('speed9').disabled=!airOn;
  $('marks9').hidden=inspect||!$('labels9').checked;
  for(const n of pins){
   n.g.visible=n===active||isActive(n);n.pin.hidden=!n.g.visible;pressed(n.pin.id,n.id===selected)
   const rear=rearIDs.includes(n.id);
   dim(n.g,airView&&!rear&&n.id!=='cr'?.058:inspect&&n.id!=='cp'&&n.kind!=='engine'?.06:
    studyRear&&rear&&n.id!=='hc'?0:active&&active!==n?(active.kind===n.kind?.133:.043):0)
  }
  if(inspect||active){
   const detail=inspect?'1KZ под левым передним креслом. Зелёные патрубки идут к радиатору. Переключите раздел, чтобы увидеть АКПП в том же ракурсе.':active.note;
   inspection.show(detail,'',inspect?39:active.photo);
  }else{
   const total=pins.filter(q=>!['cp','hd','hv','hc'].includes(q.id)&&q.g.visible).length;
   const detail=airView&&$('flow9').checked?explainAir():'';
   inspection.show(detail||(total?'Теплообменников на схеме — '+total+'. Трассы и потоки условны.':'Включите печки, кондиционер или охлаждение мотора.'));
  }
  frame='';drawAgain()
 }
 function pose(cam,instant=false){
  spin(false);
  Object.assign(goal,{yaw:state.yaw+wrap(cam.yaw-state.yaw),tilt:cam.tilt,fov:cam.fov,aim:cam.aim.slice(),depth:cam.depth,span:cam.span,zoom:1,panX:0,panY:0});
  if(instant||prefs.matches){
   for(const k of ['yaw','tilt','fov','span','depth','zoom','panX','panY'])state[k]=goal[k];
   state.aim=goal.aim.slice()
  }
  for(const name in areas)pressed(name+'9',which===name);
  if(mechanism)for(const id of mechanism===susp?['fore','aft']:['first','second'])pressed(id+(mechanism===susp?'12':'13'),id===which);
  refresh9()
 }
 function view(name,instant=false){
  selected='';opened=false;route='';which=name;panelState(false);
  if(!driving)backView=name;
  if(mechanism)return pose(mechanism.camera(name),instant);
  const cam=driving?driveViews[name]:areas[name];
  pose(driving&&name==='top'&&widthPx<560?{...cam,yaw:pi,depth:5.79,span:2.33}:cam,instant)
 }
 function focus(id){
  if(id==='motor'){
   selected='';which='motor';panelState(false);pose(driveViews.cabin);return
  }
  if(!id)return view(backView);
  const n=nodes[id];selected=id;which='';
  const {yaw,tilt,span}=n;
  const aim=id==='hr'?[-.51,.85,-.27]:id==='hv'?[-.145,.747,-.259]:n.a.toArray();
  pose({yaw,tilt,span,aim,depth:span*.75,fov:27});
  panelState(false)
 }
 function labels(w,hi,lo){
  const seg=$('leaders9'),bins=[[],[]],small=widthPx<=580,short=heightPx<=530;
  const limit=mechanism?Math.max(0,(lo-hi-w*(which==='main'||which==='top'||which==='under'?1.43:.94))/2-41):(which==='main'||which==='top'||which==='air')?Math.max(0,(lo-hi-w*.71*state.zoom)/2-55):0;
  const viewTop=hi,viewBottom=lo;
  hi+=limit;lo-=limit;
  let svg='';
  for(const n of mechanism?mechanism.nodes:driving?Object.values(drive.nodes):pins){
   const q=(driving&&n.id==='wheels'&&selected?V(0,.34,.05):n.a.clone()).project(eye),x=(q.x+1)*.5*widthPx,y=(1-q.y)*.5*heightPx;
   const simplify=mechanism?!mechanism.pinVisible(n,small||short,w):!driving&&!selected&&(['hc','hd'].includes(n.id)||which==='air'&&!['hv','hr','cr'].includes(n.id)||
     (short||small)&&['cp','cf','hf','cc','sr'].includes(n.id)&&(layers.hot||layers.cold));
   const tight=!selected&&(lo-hi<180||w<315);
   const essential=mechanism||driving||['hr','cr','mr'].includes(n.id);
   n.pin.hidden=simplify||tight&&!essential||driving&&which==='cabin'&&['wheels','shafts','front','rear'].includes(n.id)||driving&&!selected&&(small||short)&&['turbo','wheels','shafts'].includes(n.id)||!n.g.visible||q.z<0||q.z>1||x<4||x>w-4||y<viewTop||y>viewBottom||!!selected&&selected!==n.id;
   if(n.pin.hidden)continue;
   const side=selected?0:mechanism?.side?mechanism.side(n):mechanism&&widthPx<560&&heightPx>widthPx&&['main','top','under'].includes(which)?
     +(which==='main'?n.ax==='fore':n.ax==='aft'):driving||mechanism?n.lower:which==='under'?+(['hr','cp','cc','sr'].includes(n.id)):which==='cabin'?+(['hr','cp','cc','sr','mr'].includes(n.id)):n.lower;
   bins[side].push({n,x,y,width:n.pin.offsetWidth})
  }
  for(let side of [0,1]){
   const points=bins[side].sort((a,b)=>a.x-b.x);
   const sets=[[]];let len=0;
   for(const p of points){
    if(len+p.width+13>w&&len>0){sets.push([]);len=0}
    sets.at(-1).push(p);len+=p.width+6
   }
   for(let [row,items] of sets.entries()){
    if(!items.length)continue;
    const h=items[0].n.pin.offsetHeight;
    const margin=(short?0:small?3:12)+row*(h+5);
    const top=side?lo-h-margin:hi+margin;
    let right=w-6;
    for(let i=items.length-1;i>=0;i--){
     const p=items[i];p.left=Math.min(p.x-p.width/2,right-p.width);right=p.left-6
    }
    let left=6;
    for(const p of items){
     let {x,y,n,width}=p;p.left=Math.max(left,p.left);
     left=p.left+width+6;
     n.pin.style.transform='translate('+Math.round(p.left)+'px,'+Math.round(top)+'px)';
     const color=mechanism?mechanism.tones[n.kind]:driving?drive.tones[n.kind]:temp[n.kind],endX=p.left+width*.5,endY=side?top:top+h;
     const gap=(sets.length-row-1)*(h+5);
     const elbow=mix(endY,y,.25);
     const path=gap>0?'M'+x+' '+y+' L'+(p.left+4)+' '+(endY+(side?-1:1)*(gap+5))+' L'+(p.left+4)+' '+endY:
       'M'+x+' '+y+' L'+endX+' '+elbow+' V'+endY;
     svg+='<path d="'+path+'" stroke="'+color+'" opacity=".65"/><circle cx="'+x+'" cy="'+y+'" r="3.3" stroke="#f7fcff" fill="'+color+'"/>'
    }
   }
  }
  seg.innerHTML=svg
 }
 function render(){
  const top=tech.querySelector('.top9').getBoundingClientRect().bottom+7;
  const sideCard=mobile.matches&&heightPx<=530&&widthPx>=500;
  const edge=e=>e.getBoundingClientRect().top||heightPx;
  let lower=Math.min(...[...tech.querySelectorAll('.dock9,.sheet9,#dash10,#bench12,#bar13')].map(edge));
  let w=$('view9').clientWidth;
  if(!sideCard)lower=Math.min(lower,edge($('beds11')));
  if(mobile.matches){
   const floor=(heightPx-lower)+'px',ceiling=top+'px';
   if(tech.style.getPropertyValue('--floor14')!==floor)tech.style.setProperty('--floor14',floor);
   if(tech.style.getPropertyValue('--ceiling14')!==ceiling)tech.style.setProperty('--ceiling14',ceiling);
   const card=$('card14').getBoundingClientRect();
   if(sideCard){w=card.left-5;lower=Math.min(lower,edge($('beds11')))}
   else lower=card.top
  }
  const bottom=lower-8;
  const h=Math.max(128,bottom-top);
  const x=sin(state.yaw),z=cos(state.yaw);
  const axis=V(x*cos(state.tilt),sin(state.tilt),z*cos(state.tilt)),side=V(z,0,-x),up=axis.clone().cross(side);
  unit=Math.max(state.span/w,state.depth/h)/state.zoom;
  const aim=V(...state.aim).addScaledVector(side,state.panX).addScaledVector(up,state.panY);
  const normalDistance=unit*heightPx*.5/Math.tan(state.fov*pi/360);
  const distance=which==='cabin'&&!driving?Math.min(normalDistance,2.43):normalDistance;
  eye.position.copy(aim).addScaledVector(axis,distance);eye.lookAt(aim);
  eye.fov=distance===normalDistance?state.fov:Math.min(116,Math.atan(unit*heightPx*.5/distance)*360/pi);
  eye.setViewOffset(widthPx,heightPx,(widthPx-w)/2,(heightPx-bottom-top)/2,widthPx,heightPx);
  eye.updateMatrixWorld(true);
  const signature=[driving,section,layout.upper,layout.lower,outerAlpha.value,top,widthPx,heightPx,w,h,state.yaw,state.tilt,...aim.toArray(),distance,eye.fov,opacity.value,renderer.getPixelRatio()].join();
  if(!target){
   target=new T.WebGLRenderTarget(1,1,{samples:2,colorSpace:T.SRGBColorSpace});
   scene9.background=target.texture;last=''
  }
  if(last!==signature){
   const scale=Math.min(renderer.getPixelRatio(),1.7,Math.sqrt(2350000/(heightPx*widthPx)));
   target.setSize(Math.round(widthPx*scale),Math.round(heightPx*scale));
   shell.visible=opacity.value>0;
   renderer.setRenderTarget(target);
   try{renderer.render(sky9,eye)}finally{renderer.setRenderTarget(null)}
   last=signature
  }
  for(const j of jets)j.obj.material.uniforms.uTime.value=clock;
  renderer.render(scene9,eye);
  const labelFrame=mechanism?signature+'/'+mechanism.revision:signature;
  if(!$('marks9').hidden&&frame!==labelFrame){labels(w,top,bottom);frame=labelFrame}
 }
 function tick(dt){
  if(mechanism){
   if(document.hidden||document.querySelector('dialog[open]')||!mechanism.tick(dt))return false;
   frame='';return true
  }
  if(driving){
   if(halt||document.hidden||document.querySelector('dialog[open]'))return false;
   drive.update(driveState,dt*$('tempo10').valueAsNumber);cycleText();return true
  }
  if(paused||document.hidden||!jets.some(j=>j.obj.visible)||document.querySelector('dialog[open]'))return false;
  clock+=dt*$('speed9').valueAsNumber;return true
 }
 function pause(){if(mechanism)return $(mechanism===susp?'play12':'play13').click();if(driving)return $('pause10').click();if(!$('play9').disabled){paused=!paused;refresh9()}}
 for(let name in areas)$(name+'9').onclick=()=>view(name);
 $('play9').onclick=$('pause9').onclick=pause;
 $('about9').onclick=()=>$('helpClimate9').showModal();
 $('expand9').onclick=()=>panelState(true);$('close9').onclick=()=>panelState(false);
 tech.addEventListener('click',e=>{if(e.target===tech)panelState(false)});
 mobile.addEventListener('change',()=>{panelState(false);drawAgain()});
 matchMedia('(max-width:559px) and (orientation:portrait)').addEventListener('change',()=>{
  if(mode!=='climate'||!mechanism)return;
  if(['main','top','under'].includes(which))view(which,true);
  else if(mechanism!==susp||['fshock','rshock'].includes(selected))pose(mechanism.camera(selected||which),true)
 });
 prefs.addEventListener('change',()=>{if(prefs.matches){paused=true;halt=true;for(const m of Object.values(benches))m.stop();if(mode==='climate')refresh9()}});
 $('in9').onclick=()=>zoom(1.24);$('out9').onclick=()=>zoom(1/1.24);
 $('leave9').onclick=()=>preset(previous||'outside',false,angle);
 $('hot9').onclick=()=>{layers.hot=!layers.hot;refresh9()};
 $('front11').onclick=()=>{frontOn=!frontOn;refresh9()};
 $('quickHot9').onclick=()=>{frontOn=layers.hot=!(frontOn||layers.hot);refresh9()};
 for(let [k,id] of [['cold','Cold'],['engine','Engine']]){
  $(k+'9').onclick=$('quick'+id+'9').onclick=()=>{layers[k]=!layers[k];refresh9()}
 }
 for(let id of ['extra9','flow9','pipes9','labels9','speed9','alpha9'])$(id).oninput=refresh9;
 for(let id of ['gallery','helpClimate9'])$(id).addEventListener('close',()=>{if(mode==='climate')drawAgain()});
 canvas.addEventListener('webglcontextrestored',()=>{last=''});
 return {
  get furniture(){return furniture},get suspension(){return susp},get mechanism(){return mechanism},get driving(){return driving||!!mechanism},get drive(){return drive},get driveState(){return driveState},get stopped(){return halt},get eye(){return eye},get motor(){return motor},get unit(){return unit}, get elapsed(){return clock},get jets(){return jets},get nodes(){return nodes},
  render,tick,view,focusMechanism,
  enter(k,pos){
   previous=k;angle=pos;setPanel(false);panel7(false);pointers.clear();
   if(!ready){shell=ghost();mechanics();tubes();
    for(const z of ['front','duct','day','bed'])windField('hot',z);
    for(const z of ['front','open','loft'])windField('cold',z);
    legacy=scene9.children.filter(v=>!v.isLight);ready=true}
   document.body.classList.add('tech9');tech.hidden=false;
   panelState(false);last=frame='';if(driving||mechanism)toggleSection(false,false)
  },
  leave(){
   document.body.classList.remove('tech9');tech.hidden=true;panelState(false);
   scene9.background=null;target?.dispose();target=null;last='';pointers.clear();
   renderer.shadowMap.needsUpdate=true
  },
  key(e){
   if(inspection.key(e))return true;
   if(e.key==='Escape'){
    if(tech.classList.contains('open9'))panelState(false);
    else if(selected||which==='motor')view('main');
    else $('leave9').click();
    return true
   }
   if(e.code==='Space'&&(e.target.matches('#next14,#prev14')||!e.target.matches('input,select,button:focus-visible'))){if(!e.repeat)pause();return true}
   return false
  }
 }
})();
syncSky7();
updateDrapes();refresh();size();
if(['#steering','#brakes','#rack','#drum','#disc','#tracks'].includes(location.hash)){
 const id=location.hash.slice(1);
 preset('climate');$(['steering','rack','tracks'].includes(id)?'steering13':'brakes13').click();
 if(['rack','drum','disc'].includes(id))climate9.focusMechanism(id,true);
 else climate9.view(id==='tracks'?'second':'main',true)
}
if(['#suspension','#front-suspension','#rear-suspension'].includes(location.hash)){
 preset('climate');$('suspension12').click();
 climate9.view(location.hash==='#front-suspension'?'fore':location.hash==='#rear-suspension'?'aft':'main',true)
}
if(location.hash==='#powertrain'){preset('climate');$('powertrain10').click();climate9.view('main',true)}
if(location.hash==='#climate'||location.hash==='#internal')preset('climate');
if(['#airflow','#airbeds'].includes(location.hash)){
 preset('climate');
 if(location.hash==='#airbeds'){$('lower11').click();$('upper11').click()}
 climate9.view('air',true)
}
if(location.hash==='#camp'||location.hash==='#night'||location.hash==='#plot'){
 if(location.hash==='#night'){$('hourSlider7').value=1320;site7.hour=22;applyWeather7()}
 preset('camp');
 if(location.hash==='#plot')editPlot7(true)
}
if(location.hash==='#walk')special6('walk');
if(location.hash==='#draft')special6('draft');

if(location.hash==='#four'){preset('sleep');openFit()}
stage();$('loading').hidden=true;


