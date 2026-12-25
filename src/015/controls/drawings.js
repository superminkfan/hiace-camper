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
