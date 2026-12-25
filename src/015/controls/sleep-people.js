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
