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
