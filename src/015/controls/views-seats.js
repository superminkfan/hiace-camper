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
