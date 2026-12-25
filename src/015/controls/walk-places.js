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
