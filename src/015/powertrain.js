// 010. Передаточные числа и сценарии отделены от геометрии и от часов анимации.
const driveSpec10={
 radius:.346,final:4.1,transfer:1,ratios:[0,2.804,1.531,1,.705],idle:750,
 // Пороги вверх, вниз (км/ч), добавка оборотов при разомкнутой блокировке.
 modes:{
  cruise:[[16,34,53],[12,28,47],140],
  pull:[[32,62,94],[24,49,78],520],
  climb:[[25,50,80],[19,41,67],360],
  brake:[[23,45,73],[16,34,62],0],
  slip:[[23,44,74],[16,34,62],330]
 }
};
function calcDrive10(speed,scenario,prior=0,fixed=0){
 const {radius,final,transfer,ratios,idle,modes}=driveSpec10;
 const [up,down,delta]=modes[scenario];
 const rpm=speed*1000/(120*pi*radius),slip=scenario==='slip'&&speed>0;
 // Левое переднее колесо буксует. Индексы совпадают с wheels10 (задняя пара первой).
 const wheels=[rpm,rpm,rpm,rpm*(slip?1.52:1)];
 const front=(wheels[2]+wheels[3])*.5*final,rear=rpm*final;
 const output=(front+rear)*.5*transfer;
 let gear=prior||1;
 while(gear<4&&(speed>=up[gear-1]||output*ratios[gear]>4250))gear++;
 while(gear>1&&speed<down[gear-2]&&output*ratios[gear-1]<4100)gear--;
 if(fixed)gear=fixed;
 const input=output*ratios[gear],brake=scenario==='brake',coast=brake&&input<idle+100;
 const locked=!coast&&(brake||scenario==='cruise'&&speed>=46||scenario==='climb'&&gear===4);
 const engine=locked?input:brake?idle:Math.max(idle,input+delta*Math.min(speed/7,1));
 const flow=!speed||coast?0:brake?-1:1;
 const load=!speed?.12:({pull:1,climb:.88,cruise:.42,slip:.72,brake:.08})[scenario];
 return {speed,scenario,load,wheels,front,rear,output,gear,input,engine,locked,slip,flow,split:flow===1&&!slip?50:null}
}
function diesel10(angle,i){
 const cycle=4*pi,phase=((angle-[0,3,1,2][i]*pi)%cycle+cycle)%cycle;
 const r=.103/2,L=.147;
 return {phase,x:r*sin(phase),pin:r*cos(phase),y:r*cos(phase)+Math.sqrt(L*L-(r*sin(phase))**2),
  stroke:Math.floor(phase/pi)%4,injection:phase>cycle-.22||phase<.055}
}

function powertrain10(scene,skin,dim){
 const root=group(scene),nodes={},anim=[],paths=[],cuts={},rotors=[],M=mount10;
 const P=M.point,A=M.origin[0],Y=M.origin[1],Z=M.origin[2],C=M.point(...M.cp);
 const silver=skin(0x9cadbe,.31,.59),alloy=skin(0xc9d5d9,.33,.52),steel=skin(0x51667a,.42,.49),
 iron=skin(0x283c50,.39,.45),dark=skin(0x12202e,.61,.18),gold=skin(0xe4a44b,.33,.48),
 hot=skin(0xd46e3b,.39,.51),blue=skin(0x328cd7,.37,.45),mint=skin(0x3bc8ad,.37,.37);
 const tones={base:'#7fe6ce',front:'#67baff',rear:'#ffb45c'};
 let cut='',focus='',phase=0,boost=0,showFlow=true,spinTime=0,branch='';
 const strokeNames=['Рабочий ход','Выпуск','Впуск','Сжатие'];
 function part(id,name,a,lower,yaw,tilt,span,kind='base'){
  const g=group(root),body=group(g);
  return nodes[id]={id,name,a:V(...a),lower,yaw,tilt,span,kind,g,body}
 }
 const engine=part('diesel','1KZ-TE',P(0,.081,0),0,1.28,.37,1.34);
 const turbo=part('turbo','Турбина',P(-.212,.139,-.132),1,-1.16,.33,.58);
 const auto=part('auto','АКПП',[A,Y,.61],1,1.21,.26,1.39);
 const transfer=part('transfer','Раздатка',[.387,.32,.073],0,2.4,-.68,.96);
 const fore=part('front','Передний редуктор',[.496,.269,axles[1]],0,2.64,-.48,.8,'front');
 const back=part('rear','Задний мост',[.125,.341,axles[0]],1,.68,-.46,1,'rear');
 const shafts=part('shafts','Карданы',[.211,.346,-.53],1,1.26,-1.14,4.1);
 const wheels=part('wheels','Колёса',[-.719,.341,-1.355],0,1.18,.5,5.75);
 const surround=group(root),branches=[];
 function rolling(parent,x,y,z,axis,rpm,factor=1){
  const g=group(parent,x,y,z);
  anim.push((s,dt)=>g.rotation[axis]+=rpm(s)*dt*factor);
  rotors.push(g);return g
 }
 function gear(g,r,width,n=24,m=gold,axis='z'){
  const base=group(g);if(axis==='x')base.rotation.y=pi/2;
  cyl(base,m,0,0,0,r*.91,width,'z',36);
  for(let i=0;i<n;i++){
   const h=group(base);h.rotation.z=2*pi*i/n;
   box(h,m,0,r*.924,0,3*r/n,r*.149,width)
  }
  cyl(base,iron,0,0,0,r*.45,width+.003,'z');
  box(base,alloy,0,r*.63,width*.51,r*.09,r*.33,.003);
  batch(base,[]);return base
 }
 function flange(g,r,z,m=steel){
  cyl(g,m,0,0,z,r,.02,'z',28);
  for(let j=0;j<6;j++)cyl(g,alloy,.78*r*sin(j*pi/3),.78*r*cos(j*pi/3),z,.006,.029,'z',6)
 }
 // Навесное оборудование. Крепление и центр компрессора совпадают с «Климатом».
 const e=group(engine.body,A,Y,Z);
 engineShell10(e,steel,iron,silver,dark);
 for(let j=0;j<6;j++)box(e,silver,0,.299,-.065+.019*j,.125,.004,.005);
 box(e,alloy,0,.3,-.155,.116,.005,.046,.002);
 const plate=label(e,'1KZ-TE',0,.303,-.155,.097,.03,0,'#1b3646');plate.rotation.x=-pi/2;
 box(e,steel,.155,.137,.03,.063,.071,.444,.023);
 cyl(e,silver,.157,.186,.018,.044,.398,'z');
 for(let i=0;i<4;i++){
  const z=.189-i*.126;
  line(e,silver,[[.114,.213,z],[.169,.22,z],[.174,.166,z]],.022,true);
  line(e,hot,[[-.13,.205,z],[-.177,.194,z],[-.179,.136,-.11]],.017,true);
  line(e,gold,[[.17,.085,.081+i*.024],[.204,.142,z],[.189,.247,z],[.091,.258,z]],.004,true);
  cyl(e,dark,.093,.256,z,.012,.025);
  cyl(e,silver,.093,.272,z,.008,.011,'y',6)
 }
 cyl(e,iron,.177,.067,.072,.054,.21,'z');
 for(let i=0;i<5;i++)ring(e,silver,.177,.067,.062+i*.017,.053,.004);
 cyl(e,steel,.168,.102,.227,.061,.092,'z');
 for(let i=0;i<14;i++){
  const g=group(e,.168,.102,.227);g.rotation.z=i*pi/7;
  box(g,silver,0,.06,0,.009,.009,.082)
 }
 line(e,gold,[[.133,.06,.113],[.201,.175,.11],[.201,.277,.121]],.005,true);
 ring(e,gold,.201,.291,.121,.015,.004,'x');
 cyl(e,dark,.181,.036,-.104,.045,.112,'z');
 line(e,dark,[[-.21,.14,-.066],[-.22,.234,-.025],[-.096,.263,-.094],[-.088,.246,-.228],[.13,.232,-.227],[.169,.18,-.173]],.028,true);
 for(let t of [.014,.048,.083])ring(e,silver,.158,.186,t,.045,.004);
 line(e,iron,[[.187,.118,.24],[.222,.157,.08],[.211,.245,-.124],[.145,.25,-.234]],.009,true);
 for(const side of both)box(e,iron,.165*side,-.027,-.073,.092,.044,.082,.01);
 const cp=group(engine.body,...C);
 cyl(cp,silver,0,0,0,.08,.162,'z');
 for(let z of [-.067,-.036,.035,.067])ring(cp,steel,0,0,z,.079,.006);
 box(cp,iron,0,.077,0,.105,.044,.087,.009);
 for(const side of both)rod(cp,iron,[.07,side*.039,-.04],[.13,side*.055,-.04],.012);
 const drivePulleys=[...M.pulleys,[M.cp[0],M.cp[1],.076]];
 for(const [x,y,r] of drivePulleys){
  const pulley=rolling(e,x,y,.311,'z',s=>s.engine,-.065/r);
  cyl(pulley,dark,0,0,0,r,.051,'z');
  ring(pulley,silver,0,0,.026,r*.85,.005);
  flange(pulley,r*.63,.027);box(pulley,gold,0,r*.69,.037,.008,r*.39,.006);
  if(x===M.cp[0])cyl(e,iron,x,y,.348,.039,.012,'z');
  if(x||y){
   const d=Math.hypot(x,y),nx=-y/d,ny=x/d;
   for(const side of both){
    const from=V(side*nx*.065,side*ny*.065,.308),to=V(x+side*nx*r,y+side*ny*r,.308);
    rod(e,dark,from.toArray(),to.toArray(),.006);
    const stripe=group(e);rotors.push(stripe);
    cyl(stripe,alloy,0,0,0,.009,.014,'z',10);
    let at=0;
    anim.push((s,dt)=>{at=(1+at+side*dt*s.engine*.065/d)%1;stripe.position.lerpVectors(from,to,at)})
   }
  }
  batch(pulley,[])
 }
 const fan=rolling(e,0,.16,.385,'z',s=>s.engine*(.36+.36*s.load),-1);
 cyl(fan,steel,0,0,-.021,.031,.067,'z');
 for(let i=0;i<7;i++){
  const g=group(fan);g.rotation.z=i*2*pi/7;
  box(g,alloy,0,.087,0,.045,.115,.008,.004).rotation.y=.52
 }
 batch(fan,[]);batch(e,rotors);
 const t=group(turbo.body,...turbo.a.toArray());
 for(const side of both){
  const m=side<0?hot:silver;
  ring(t,m,0,0,side*.063,.054,.026);
  cyl(t,m,0,0,.063*side,.052,.054,'z');
  cyl(t,iron,0,0,.097*side,.033,.032,'z');
  cyl(t,dark,0,0,.115*side,.023,.009,'z');
  rod(t,m,[0,.05,.063*side],[.079,.054,.063*side],.022)
 }
 cyl(t,steel,0,0,0,.033,.093,'z');batch(t,[]);
 // Корпуса АКПП и раздатки. Вход и выход лежат на той же прямой, что и коленвал.
 const boxAT=group(auto.body,A,Y,0);
 for(const [lo,hi,r1,r2] of [[.78,.99,.14,.192],[.485,.78,.132,.14],[.35,.485,.092,.132],[.219,.35,.081,.092]]){
  cyl(boxAT,silver,0,0,(lo+hi)/2,r1,hi-lo,'z',32,r2);
  flange(boxAT,r2+.009,hi-.009,steel);
  for(let j=0;j<10;j++){
   const h=group(boxAT);h.rotation.z=j*pi/5;
   rod(h,alloy,[0,r1,lo],[0,r2,hi],.006)
  }
 }
 for(let z of [.48,.52,.56,.63,.694,.749,.841])ring(boxAT,steel,0,0,z,z>.8?.157:.136,.007);
 box(boxAT,steel,0,-.099,.61,.287,.094,.355,.021);
 box(boxAT,iron,0,-.148,.61,.26,.04,.327,.012);
 for(let j=0;j<7;j++)box(boxAT,silver,0,-.168,.493+j*.04,.207,.007,.012);
 line(boxAT,gold,[[-.13,-.049,.77],[-.16,-.059,.639],[-.147,-.046,.461],[-.081,-.062,.314]],.006,true);
 batch(boxAT,[]);
 const tf=group(transfer.body,A,Y,0);
 cyl(tf,steel,0,0,.068,.135,.306,'z',16);
 box(tf,silver,.11,-.03,.076,.294,.202,.193,.038);
 cyl(tf,silver,.217,-.059,.082,.097,.225,'z',24);
 for(let z of [-.042,.016,.133,.188])ring(tf,alloy,0,0,z,.134,.009);
 for(let i=0;i<4;i++)box(tf,steel,.136,-.037,.015+i*.038,.192,.209,.011,.005);
 flange(tf,.107,.211);flange(tf,.092,-.085);
 cyl(tf,steel,.217,-.059,.21,.062,.058,'z');
 batch(tf,[]);
 // Кардан строится от фланца до фланца. Никакого разворота силового блока.
 function shaft(p,q,front){
  const a=V(...p),b=V(...q),dir=b.clone().sub(a),len=dir.length();
  const pivot=group(shafts.body,...p);branches.push({g:pivot,front});pivot.quaternion.setFromUnitVectors(V(0,0,1),dir.normalize());
  const g=rolling(pivot,0,0,0,'z',s=>front?s.front:s.rear,front?-1:1);
  cyl(g,steel,0,0,len/2,.037,len-.07,'z',20);
  cyl(g,silver,0,0,len*.31,.042,len*.17,'z');
  box(g,front?blue:gold,0,.036,len*.59,.012,.005,len*.46);
  for(let end of [0,len]){
   const sign=end?-1:1;
   flange(g,.059,end,iron);
   box(g,alloy,0,0,end+.033*sign,.093,.027,.039,.009);
   box(g,alloy,0,0,end+.033*sign,.027,.093,.039,.009);
   for(let z of [.07,.081,.14])ring(g,silver,0,0,end+sign*z,.038,.004)
  }
  batch(g,[]);
  paths.push({p,q,front});
 }
 shaft([.487,.291,.239],[.493,.269,1.364],true);
 shaft([A,Y,-.095],[.125,.341,-1.165],false);
 for(const front of [true,false]){
  const n=front?fore:back,[x,y,z]=n.a.toArray(),sign=front?-1:1;
  const g=group(n.body,x,y,z),r=front?.097:.145;
  ell(g,iron,0,0,0,r*1.04,r,r);
  cyl(g,steel,0,0,.112*sign,.068,front?.12:.156,'z',22);
  ring(g,alloy,0,0,sign*.028,r*.974,.008);
  for(let j=0;j<10;j++)cyl(g,silver,r*.97*sin(j*pi/5),r*.97*cos(j*pi/5),.037*sign,.008,.027,'z',6);
  for(let s of both){
   const end=s*.666-x;
   if(!front)cyl(g,steel,end/2,0,0,.052,Math.abs(end),'x');
   else{
    // Передняя полуось проходит под приводом навесного оборудования.
    const tip=[end,.341-y,0],mid=s<0?[-.502,-.032,0]:[.052,.008,0];
    rod(g,silver,[0,0,0],mid,.022);rod(g,silver,mid,tip,.023);
    for(let i=0;i<5;i++)cyl(g,dark,end-s*(.027+.011*i),.065,0,.046-i*.003,.009,'x',16)
   }
   cyl(g,iron,end,.341-y,0,.099,.063,'x');
  }
  batch(g,[])
 }
 for(const [i,w] of wheels10.entries()){
  const spin=rolling(wheels.body,...w.position.toArray(),'x',s=>s.wheels[i]);
  branches.push({g:spin,front:i>1});const copy=w.clone();copy.position.set(0,0,0);spin.add(copy);
  const mark=group(spin);mark.visible=false;
  ring(mark,gold,0,0,0,.365,.011,'x');
  spin.userData.wheel=i;
  anim.push(s=>mark.visible=s.slip&&i===3);
  box(spin,i>1?blue:gold,Math.sign(w.position.x)*.112,.255,0,.009,.047,.021,.004)
 }
 box(surround,steel,.489,.351,-.654,.296,.243,.827,.045);
 for(let z of [-.914,-.394])box(surround,iron,.489,.349,z,.301,.255,.03,.009);
 cyl(surround,silver,-.298,.313,-.629,.112,.652,'z');
 for(let z of [-.918,-.341])ring(surround,steel,-.298,.313,z,.11,.008);
 line(surround,steel,[[-.576,.246,-2.61],[-.575,.28,-1.82],[-.431,.467,-1.33],[-.298,.313,-.938]],.032,true);
 line(surround,steel,[[-.298,.313,-.314],[-.225,.279,.309],[-.153,.29,.832],[.058,.48,1.012]],.028,true);
 batch(surround,[]);
 // Разрезы строятся один раз при первом выборе. Фаза двигателя не зависит от камеры.
 function dieselCut(parent){
  const g=group(parent,A,Y,Z),fixed=group(g);
  box(fixed,steel,-.073,.081,0,.025,.303,.54,.008);
  box(fixed,iron,0,-.093,0,.182,.029,.537,.012);
  box(fixed,silver,0,.236,0,.149,.022,.538,.006);
  const crank=group(g),cam=group(g,0,.293,0);
  cyl(cam,silver,0,0,.021,.009,.604,'z');
  for(let i=0;i<5;i++){
   const z=.252-i*.126;
   box(fixed,steel,0,.134,z,.14,.181,.019,.005);
   box(fixed,alloy,.072,.134,z,.005,.183,.017);
   cyl(crank,steel,0,0,z,.016,.047,'z')
  }
  for(let i=0;i<4;i++){
   const z=.189-i*.126,offset=[0,3,1,2][i]*pi,sgn=cos(offset);
   for(const j of both){
    box(crank,steel,0,.017*sgn,z+.033*j,.036,.091,.022,.009);
    cyl(crank,iron,0,-.026*sgn,z+.033*j,.031,.023,'z');
    box(fixed,silver,.053,.141,z+j*.051,.019,.155,.007)
   }
   cyl(crank,gold,0,sgn*.0515,z,.014,.046,'z');
   const piston=group(g,0,0,z),arm=group(g,0,0,z);
   cyl(piston,alloy,0,0,0,.045,.045,'y',32);
   for(let h of [.006,.012,.017])ring(piston,iron,0,h,0,.045,.0019,'y',30);
   cyl(piston,steel,0,-.004,0,.009,.096,'z');
   box(arm,silver,0,.0735,0,.017,.147,.02,.004);
   box(arm,steel,.009,.0735,0,.003,.103,.012);
   for(const h of [0,.147])cyl(arm,alloy,0,h,0,h?.014:.022,.033,'z');
   cyl(arm,iron,0,0,0,.012,.035,'z');
   const charge=group(g,0,.225,z);
   const gas=mat(0xff982f,.1,.4,{transparent:true,opacity:.43,depthWrite:false,emissive:0xff7a19,emissiveIntensity:.65});
   cyl(charge,gas,0,-.5,0,.046,1);
   const spray=cyl(g,gold,0,.22,z,.019,.019,'y',14,.002);
   cyl(fixed,gold,0,.251,z,.006,.052);
   const valves=both.map(j=>{
    const v=group(g,0,.226,z+j*.029),m=j>0?blue:hot;
    cyl(v,m,0,0,0,.017,.006);cyl(v,alloy,0,.025,0,.004,.052);
    for(let k=0;k<4;k++)ring(v,steel,0,.027+.005*k,0,.01,.0017,'y',12);
    const lobe=group(cam,0,0,z+j*.029);lobe.rotation.z=(offset+(j>0?2.5:1.5)*pi)/2;
    ell(lobe,m,0,-.006,0,.013,.019,.01);
    return v
   });
   anim.push(()=>{
    const d=diesel10(phase,i);
    piston.position.y=d.y;arm.position.set(d.x,d.pin,z);arm.rotation.z=Math.asin(d.x/.147);
    valves[0].position.y=.226-(d.stroke===1?.013*Math.abs(sin(d.phase)):0);
    valves[1].position.y=.226-(d.stroke===2?.013*Math.abs(sin(d.phase)):0);
    charge.scale.y=Math.max(.002,.225-d.y-.0225);
    gas.emissive.setHex([0xff7722,0x687588,0x187ef0,0xe29d3c][d.stroke]);gas.color.copy(gas.emissive);
    spray.visible=d.injection
   });
  }
  cyl(crank,silver,0,0,.284,.043,.039,'z');flange(crank,.079,-.279);
  gear(crank,.03,.021,12,gold).position.z=.318;
  gear(cam,.06,.021,24,gold).position.z=.318;
  for(let s of both)rod(fixed,dark,[s*.03,0,.318],[s*.06,.293,.318],.006);
  batch(fixed,[]);batch(crank,[]);batch(cam,[]);
  anim.push(()=>{crank.rotation.z=-phase;cam.rotation.z=-phase/2})
 }
 function turboCut(g){
  const hub=group(g,...turbo.a.toArray());
  const rotor=rolling(hub,0,0,0,'z',()=>boost,-1);
  cyl(rotor,silver,0,0,0,.009,.19,'z');
  for(let j of both){
   const m=j<0?hot:blue;
   ring(hub,m,0,0,.062*j,.07,.009);
   cyl(rotor,alloy,0,0,.062*j,.022,.055,'z',20);
   for(let i=0;i<11;i++){
    const blade=group(rotor,0,0,.063*j);blade.rotation.z=i*2*pi/11;
    box(blade,m,0,.039,0,.007,.042,.034,.003).rotation.y=.63*j
   }
   rod(hub,m,[-.108,.066,.062*j],[0,.066,.062*j],.012);
   const dot=mesh(hub,new T.ConeGeometry(.013,.031,10),j>0?mint:gold);
   dot.rotation.z=j*pi/2;
   let pos=0;
   anim.push((s,dt)=>{
    pos=(pos+boost*dt*.8)%1;
    dot.position.set(-.108*(j>0?pos:1-pos),.088,.062*j);
    dot.scale.setScalar(.65+.65*s.load)
   })
  }
  batch(rotor,[])
 }
 function autoCut(g){
  const pump=rolling(g,A,Y,.92,'z',s=>s.engine,-1),turb=rolling(g,A,Y,.835,'z',s=>s.input,-1);
  for(const [h,m,j] of [[pump,gold,1],[turb,blue,-1]]){
   ring(h,m,0,0,0,.104,.018);
   for(let i=0;i<15;i++){
    const v=group(h);v.rotation.z=i*2*pi/15;
    box(v,m,0,.075,0,.012,.072,.043,.004).rotation.y=j*.6
   }
   batch(h,[])
  }
  const lock=ring(g,mint,A,Y,.878,.132,.011);
  const output=rolling(g,A,Y,0,'z',s=>s.output,-1);
  cyl(turb,alloy,0,0,-.157,.034,.415,'z');
  cyl(output,steel,0,0,.454,.022,.465,'z');
  const steps=[];
  for(let i=0;i<4;i++){
   const z=.726-i*.112,h=group(output,0,0,z);
   gear(h,.107-.012*i,.041,26,steel);
   steps.push(ring(g,mint,A,Y,z,.114-.012*i,.009))
  }
  anim.push(s=>{lock.visible=s.locked;steps.forEach((v,i)=>v.visible=i===s.gear-1)})
 }
 function differential(g,x,y,z,axis,speed,left,right,size){
  const carrier=rolling(g,x,y,z,axis,speed);
  if(axis==='z'){const inner=group(carrier);inner.rotation.y=-pi/2;build(inner)}
  else build(carrier);
  function build(c){
   c.scale.setScalar(size);
   const crown=group(c,-.065,0,0);gear(crown,.116,.018,38,alloy,'x');
   ring(c,steel,.065,0,0,.082,.009,'x');
   for(let j of both){
    rod(c,steel,[-.068,0,.078*j],[.066,0,.078*j],.009);
    const side=rolling(c,.047*j,0,0,'x',s=>(j>0?left(s):right(s))-speed(s));
    gear(side,.04,.019,13,j>0?blue:gold,'x');
    cyl(side,silver,j*.059,0,0,.014,.11,'x');
    const sat=group(c,0,.046*j,0);sat.rotation.x=-pi/2;
    const spin=rolling(sat,0,0,0,'z',s=>(left(s)-right(s))*.5,j);
    gear(spin,.04,.02,13,mint)
   }
   cyl(c,iron,0,0,0,.007,.139)
  }
 }
 function axleCut(g,isFront){
  const [x,y,z]=(isFront?fore:back).a.toArray(),i=isFront?2:0,j=isFront?-1:1;
  const scale=isFront?.81:1;
  differential(g,x,y,z,'x',s=>(s.wheels[i]+s.wheels[i+1])/2,s=>s.wheels[i+1],s=>s.wheels[i],scale);
  const pinion=rolling(g,x-.036*scale,y,z+j*.109*scale,'z',s=>isFront?-s.front:s.rear);
  gear(pinion,.03*scale,.035,10,gold);
  cyl(pinion,steel,0,0,j*.042,.017,.09,'z');
  flange(pinion,.041,j*.081);
  for(const side of both){
   const out=rolling(g,x,y,z,'x',s=>s.wheels[i+(side>0?1:0)]);
   const len=Math.abs(.65*side-x);
   cyl(out,steel,side*(len+.095)/2,0,0,.022,len-.095,'x');
   box(out,alloy,side*(len+.095)/2,.022,0,len-.099,.003,.005)
  }
 }
 function transferCut(g){
  differential(g,A,Y,.054,'z',s=>-s.output,s=>-s.front,s=>-s.rear,.74);
  const f=rolling(g,.487,.291,.156,'z',s=>-s.front);
  const take=rolling(g,A,Y,.167,'z',s=>-s.front);
  gear(f,.065,.028,24,blue);gear(take,.065,.028,24,blue);
  cyl(f,silver,0,0,.04,.023,.099,'z');
  const out=rolling(g,A,Y,-.048,'z',s=>-s.rear);
  cyl(out,gold,0,0,0,.03,.099,'z');flange(out,.055,-.038,gold);
  for(let j of both)rod(g,steel,[A+.016*j,Y+.062*j,.167],[.487+.016*j,.291+.062*j,.16],.007);
  cyl(g,alloy,A,Y,.184,.023,.072,'z')
 }
 const builders={diesel:dieselCut,turbo:turboCut,auto:autoCut,transfer:transferCut,front:g=>axleCut(g,true),rear:g=>axleCut(g,false)};
 // Световые метки вынесены над поверхностями и читаются также со стороны днища.
 const streams=[];
 function stream(id,a,b,shade,count){
  const from=V(...a),d=V(...b).sub(from),dir=d.clone().normalize();
  const g=group(root),mat=new T.MeshBasicMaterial({color:shade,transparent:true,opacity:.91,depthTest:false,depthWrite:false,toneMapped:false});
  const markers=Array.from({length:count},()=>{
   const obj=mesh(g,new T.ConeGeometry(.035,.091,10),mat);
   obj.renderOrder=12;return obj
  });
  streams.push({id,g,from,d,dir,markers})
 }
 stream('input',P(0,0,.19),[A,Y,.059],tones.base,5);
 for(const {p,q,front} of paths)stream(front?'front':'rear',p,q,front?tones.front:tones.rear,5);
 for(const n of [fore,back])for(const side of both){
  stream(n.id,n.a.toArray(),[side*.719,.341,n.a.z],tones[n.kind],side>0&&n===fore?1:3)
 }
 function show(id,opened,flow,hints,route,passenger){
  branch=route;
  focus=id;cut=opened&&builders[id]?id:'';showFlow=flow&&!passenger;
  if(cut&&!cuts[cut]){
   const g=cuts[cut]=group(nodes[cut].g);
   builders[cut](g)
  }
  for(const n of Object.values(nodes)){
   n.body.visible=n.id!==cut;
   if(cuts[n.id])cuts[n.id].visible=n.id===cut;
   const nearby=id==='shafts'&&['front','rear','transfer'].includes(n.id);
   if(passenger&&['wheels','front','rear'].includes(n.id)){dim(n.body,.088);continue}
   if(branch){dim(n.body,['transfer','shafts','wheels',branch].includes(n.id)?0:.065);continue}
   dim(n.body,!id||n.id===id?0:nearby?.38:cut?.033:.11)
  }
  for(const item of branches)item.g.visible=!branch||item.front===(branch==='front');
  surround.visible=hints&&!id&&!passenger;
 }
 function update(s,seconds){
  // Один масштаб времени для кинематики. Ограничиваем сдвиг на медленном кадре.
  const dt=Math.min(.0027*seconds,.208/Math.max(1,s.engine,s.front));
  boost+=(s.engine*(.37+1.24*s.load)-boost)*(1-Math.exp(-dt*2200));
  phase=(phase+dt*s.engine)%(4*pi);
  spinTime=(spinTime+dt*Math.max(s.output,450)*.53)%15;
  for(const fn of anim)fn(s,dt);
  for(const {id,g,from,d,dir,markers} of streams){
   g.visible=!!(s.flow&&showFlow&&!cut&&(!branch||branch===id)&&(!focus||['transfer','shafts','wheels'].includes(focus)||focus===id));
   if(!g.visible)continue;
   const forward=dir.clone().multiplyScalar(s.flow);
   markers.forEach((m,i)=>{
    const u=((i+spinTime)%markers.length)/markers.length;
    m.position.copy(from).addScaledVector(d,s.flow>0?u:1-u);
    m.quaternion.setFromUnitVectors(V(0,1,0),forward)
   })
  }
 }
 return {nodes,tones,root,builders,show,update,paths,cuts,rotors,get phase(){return phase},get cut(){return cut},
  cycle(i){const d=diesel10(phase,i);return (d.injection?'Впрыск · ':'')+strokeNames[d.stroke]}}
}
