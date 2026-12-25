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
