// 012 · Подвеска H100 4WD. Метрические координаты кузова, левый борт +X.
// Геометрия демонстрационная. Входные величины — перемещения центров колёс.
function suspension12(scene,skin,dim,marks,focus,playSvg,pauseSvg){
 const root=group(scene),[R,F]=axles,Y=.341,X=.719,up=V(0,1,0),nodes=[],parts={},axleKeys=['fore','aft'];
 const tones={arm:'#60c6ff',elastic:'#ffc05a',shock:'#ff8067',bar:'#58e7c4',base:'#b6cde5',track:'#c3a2ff'};
 const blue=skin(0x238bda,.3,.43,.23),light=skin(0x67c7fa,.28,.44,.17),gold=skin(0xffa51b,.31,.38,.28),
 red=skin(0xff5233,.27,.39,.29),mint=skin(0x1ad1a0,.31,.37,.31),violet=skin(0xa982ff,.35,.37,.25),
 steel=skin(0x6a849d,.33,.62,.09),iron=skin(0x30475d,.43,.54),rub=skin(0x101c28,.68,.13),
 silver=skin(0xcfdeec,.27,.69),nickel=skin(0xdce9f3,.17,.87),brass=skin(0xd18732,.32,.61);
 const frames=group(root),dampers=[],wheels=[],readings=[],pins=[],front=[],rear=[];
 let picked='',view='main',revision=0;
 function part(ax,id,name,kind,lower,pos,yaw,tilt,span,note){
  const g=group(root),pin=document.createElement('button');
  const n=parts[id]={id,ax,name,kind,lower,g,pin,a:V(...pos),cam:{aim:pos,yaw,tilt,span,depth:span*.72,fov:25},note};
  nodes.push(n);pin.id='mark12'+id;pin.style.setProperty('--tone',tones[kind]);pin.textContent=name;
  pin.onclick=()=>focus(picked===id?'':id);marks.append(pin);
 }
 part('fore','upper','Верхний рычаг','arm',0,[.45,.49,F],.85,.94,.78,'Короткий рычаг соединяет верхнюю шаровую опору с осью на кузове. При подъёме колеса поворачивает конец торсиона.');
 part('fore','lower','Нижний рычаг','arm',1,[.43,.22,F],.71,-.79,1,'Две внутренние втулки образуют ось поворота. К наружному концу крепятся нижняя шаровая опора и стойка стабилизатора.');
 part('fore','knuckle','Кулак и шаровые','base',0,[.615,.35,F],-.45,.21,.86,'Поворотный кулак несёт ступицу. Расстояние между верхней и нижней шаровыми опорами постоянно, наклон кулака меняется с ходом.');
 part('fore','torsion','Торсионы','elastic',0,[.32,.485,.80],1.32,.66,1.94,'Передний конец торсиона поворачивается вместе с верхним рычагом. Задний удерживает анкер. Светлая метка показывает поворот.');
 part('fore','anchor','Анкер торсиона','elastic',1,[.38,.48,.155],2.08,.44,.65,'В задней опоре продольного торсиона видны шлицевая втулка, анкерный рычаг и регулировочный болт.');
 part('fore','fshock','Амортизатор','shock',1,[.232,.415,F+.18],.65,.085,.99,'Нижнее ухо движется с рычагом. Верхняя опора закреплена на кузове. В разрезе слева по ходу машины виден поршень. При сжатии он опускается вместе со штоком.');
 part('fore','fbar','Стабилизатор','bar',1,[0,.33,F+.32],.28,.97,1.94,'Стойки соединяют штангу с двумя нижними рычагами. При разном ходе колёс плечи штанги поворачиваются на разные углы.');
 part('fore','stops','Буферы хода','base',0,[.394,.32,F-.08],1.38,.21,.76,'Два буфера на нижнем рычаге и упор у верхнего ограничивают крайние положения. Контакт и обжатие резины не моделируются.');
 part('fore','cradle','Поперечина','base',1,[0,.246,F],.45,-.58,1.73,'Поперечина связывает внутренние опоры рычагов. На концах осей нижних рычагов показаны эксцентрики регулировки.');
 part('fore','cv','Приводы и ШРУСы','base',1,[.05,.29,F],-.1,-.38,1.98,'Сопряжение с полным приводом. Редуктор остаётся на кузове, наружные шарниры следуют за ступицами. Углы полуосей меняются.');
 part('aft','beam','Задний мост','base',1,[0,.34,R],2.86,.34,2.1,'Обе ступицы жёстко соединены балкой. Поднимите одно заднее колесо и посмотрите, как наклоняются мост и второе колесо.');
 part('aft','coils','Пружины','elastic',0,[.465,.438,R+.20],1.03,.22,.89,'Нижняя чашка стоит на продольном рычаге перед мостом. Верхняя опора закреплена на кузове. При сжатии расстояние между витками уменьшается.');
 part('aft','trailing','Нижние тяги','arm',1,[.461,.24,R+.38],1.03,-.52,1.35,'Два длинных рычага удерживают мост в продольном направлении и несут чашки пружин. В проушинах видны резиновые втулки.');
 part('aft','links','Верхние тяги','arm',0,[.276,.433,R+.273],.85,.82,1.21,'Две верхние тяги вместе с нижними рычагами ограничивают поворот картера моста при разгоне и торможении.');
 part('aft','panhard','Тяга Панара','track',1,[0,.377,R-.214],pi-.28,.54,1.85,'Поперечная тяга связывает мост с кузовом. При ходе подвески её подвижный конец описывает дугу, слегка смещая мост вбок.');
 part('aft','rshock','Амортизатор','shock',0,[.248,.418,R-.114],2.49,.09,.99,'При подъёме моста корпус движется вверх. В разрезе левого амортизатора видно, как поршень уходит вглубь цилиндра.');
 part('aft','rbar','Стабилизатор','bar',1,[0,.256,R+.346],.13,-.98,1.86,'Штанга огибает центр моста со стороны передней оси. Её концы связаны с мостом короткими стойками через втулки.');
 part('aft','bumps','Отбойники','base',0,[.39,.51,R],2.04,.18,.73,'Резиновые буферы над балкой ограничивают сближение моста и кузова. Зазор в модели условный.');
 function pin(id,g,...p){pins.push([parts[id],g,V(...p)])}
 function side(parent,s,x,y,z){const g=group(parent,s*x,y,z);g.scale.x=s;return g}
 function pivot(g,m,x,y,z,axis='x',r=.033,w=.061,cam=false){
  const h=group(g,x,y,z);if(axis==='z')h.rotation.y=pi/2;
  cyl(h,m,0,0,0,r,w,'x');cyl(h,rub,0,0,0,r*.78,w+.008,'x');
  cyl(h,silver,0,0,0,r*.35,w+.036,'x',12);
  for(const s of both){
   cyl(h,cam?brass:steel,s*(w/2+.006),cam?.006:0,0,cam?r*.9:r*.56,.006,'x');
   cyl(h,silver,s*(w/2+.013),0,0,r*.415,.011,'x',6)
  }
 }
 function beam(g,m,a,b,w,h){
  const p=V(...a),d=V(...b).sub(p);
  const o=box(g,m,...p.addScaledVector(d,.5).toArray(),w,d.length(),h,.008);
  o.quaternion.setFromUnitVectors(up,d.normalize());return o
 }
 function align(g,a,b){
  const d=b.clone().sub(a),len=d.length();
  g.position.copy(a);g.quaternion.setFromUnitVectors(up,d.normalize());return len
 }
 // Упругие опоры, шайбы и шток. Длина корпуса и наружный диаметр постоянны.
 function damper(id,top,s){
  const h=group(parts[id].g),body=group(h),stem=group(h),shell=group(h),cut=group(h);
  pivot(body,steel,0,0,0,'x',.025,.046);
  cyl(body,red,0,.032,0,.029,.023);
  cyl(body,iron,0,.228,0,.030,.018);
  for(const y of [.042,.217])ring(body,silver,0,y,0,.029,.0026,'y');
  cyl(shell,red,0,.131,0,.029,.177);
  cyl(shell,gold,0,.141,0,.0295,.021);
  // Срез со стороны камеры осмотра. Поршень жёстко связан со штоком.
  if(s>0){
   cut.rotation.y=parts[id].cam.yaw;
   for(const [r,m] of [[.029,red],[.024,iron]]){
    mesh(cut,new T.CylinderGeometry(r,r,.177,36,1,true,pi/2,pi),m,0,.131,0)
   }
   for(const k of both)box(cut,silver,k*.0265,.131,0,.005,.177,.002);
   cyl(cut,glass(0x20aed2,.26),0,.131,0,.023,.174);
   pin(id,h,0,.142,0)
  }
  cyl(stem,nickel,0,-.139,0,.010,.292);
  cyl(stem,iron,0,-.045,0,.021,.039);
  cyl(stem,gold,0,-.285,0,.023,.014);
  for(const y of [-.295,-.275])cyl(stem,steel,0,y,0,.022,.005);
  cyl(stem,rub,0,0,0,.026,.043);
  for(const y of [-.022,.022])cyl(stem,silver,0,y,0,.029,.004);
  cyl(stem,silver,0,.03,0,.012,.013,'y',6);
  batch(body,[]);batch(stem,[]);batch(shell,[]);
  dampers.push({id,h,stem,shell,cut,s});
  return a=>{stem.position.y=align(h,a,top)}
 }
 function hub(p){
  const h=group(p);
  cyl(h,steel,0,0,0,.1,.116,'x',40);cyl(h,iron,-.017,0,0,.131,.023,'x',40);
  cyl(h,silver,.051,0,0,.093,.017,'x',44);cyl(h,iron,.067,0,0,.051,.035,'x',32);
  cyl(h,steel,.086,0,0,.037,.008,'x');
  for(let i=0;i<6;i++)cyl(h,brass,.068,.07*sin(i*pi/3),.07*cos(i*pi/3),.011,.025,'x',6);
  batch(h,[])
 }
 // Прозрачные шины с двумя бортовыми кольцами оставляют ступицы открытыми.
 function wheel(s){
  const g=group(root),t=group(g),pad=group(root);
  const haze=glass(0x466681,.32),edge=glass(0xa6cdec,.49);
  haze.side=edge.side=T.FrontSide;
  const section=[[.194,-.08],[.25,-.11],[.31,-.105],[.346,-.079],[.346,.079],[.31,.105],[.25,.11],[.194,.08],[.194,-.08]];
  grid(t,haze,72,8,(u,v,i,j)=>{const [r,x]=section[j];return [x,r*sin(2*pi*u),r*cos(2*pi*u)]});
  for(const k of both){
   ring(t,edge,k*.081,0,0,.342,.003,'x',72);ring(t,edge,k*.086,0,0,.196,.006,'x',60);
  }
  for(let j=0;j<6;j++){
   const h=group(t);h.rotation.x=(j+.5)*pi/3;
   box(h,haze,s*.084,.144,0,.021,.104,.047,.006)
  }
  const lamp=new T.MeshBasicMaterial({color:0x74d9ff,toneMapped:false});
  box(pad,iron,0,-.014,0,.303,.028,.446,.013);
  box(pad,steel,0,.001,0,.281,.006,.42,.003);
  for(const k of both){
   box(pad,lamp,0,-.012,k*.222,.239,.006,.004);
   box(pad,lamp,k*.152,-.012,0,.003,.006,.37)
  }
  for(let j=-4;j<=4;j++)box(pad,rub,0,.005,j*.043,.235,.004,.013,.002);
  batch(pad,[]);wheels.push({g,pad});
  return (pt,angle,orientation)=>{
   g.position.copy(pt);g.rotation.z=angle;
   if(orientation)g.quaternion.copy(orientation);
   pad.quaternion.copy(g.quaternion);pad.position.copy(pt).add(V(0,-.351,0).applyQuaternion(g.quaternion));
   lamp.color.set(Math.abs(pt.y-Y)<.0005?0xc0d6df:pt.y>Y?0xffab5b:0x69bdff)
  }
 }
 function stop(g,x,y,z,r,dir=1){
  const t=group(g,x,y,z);t.rotation.z=dir<0?pi:0;
  box(t,steel,0,0,0,r*2.35,.012,r*2.29,.004);
  for(let i=0;i<3;i++)cyl(t,rub,0,.014+i*.014,0,r*(1-i*.11),.014,'y',20,r*(.86-i*.11))
 }
 // Плечи стабилизатора поворачиваются вокруг общей поперечной оси.
 function antiRoll(id,y,z,x,reach,linkHeight){
  const base=parts[id].g,dir=Math.sign(reach);
  cyl(base,mint,0,y,z,.016,x*2,'x');
  for(const s of both){
   const b=group(base,s*x*.73,y,z);
   cyl(b,rub,0,0,0,.029,.069,'x');box(b,iron,0,.034,0,.076,.026,.078,.006);
   for(const dx of [-.031,.031])cyl(b,silver,dx,.016,0,.008,.023,'y',6);
   ring(b,steel,0,0,0,.03,.004,'x')
  }
  batch(base,[]);pin(id,base,0,y,z);
  return s=>{
   const arm=group(base,s*x,y,z),link=group(base);
   line(arm,mint,[[-s*.043,0,0],[0,0,0],[s*.022,0,dir*.037],[s*.024,0,reach*.66],[0,0,reach]],.016,true);
   const length=Math.abs(linkHeight);
   cyl(link,steel,0,length/2,0,.011,length);
   for(const end of [0,length]){
    cyl(link,rub,0,end,0,.022,.035);
    for(const dy of [-.019,.019])cyl(link,silver,0,end+dy,0,.022,.004);
    cyl(link,silver,0,end,0,.011,.058,'y',6)
   }
   batch(link,[]);
   return dest=>{
    const a=V(s*x,y,z);
    let angle=0;
    for(let i=0;i<4;i++){
     const dz=z+reach*cos(angle)-dest.z;
     const dy=Math.sqrt(Math.max(0,length*length-(a.x-dest.x)**2-dz*dz));
     angle=Math.asin(clamp((y-dest.y+Math.sign(linkHeight)*dy)/reach,-.97,.97))
    }
    arm.rotation.x=angle;a.y-=reach*sin(angle);a.z+=reach*cos(angle);align(link,a,dest)
   }
  }
 }
 // Неподвижные элементы кузова, опорные башни, поперечины.
 const sub=parts.cradle.g;
 for(const z of [-.199,.199]){
  box(sub,iron,0,.241,F+z,.545,.076,.086,.016);
  box(sub,steel,0,.272,F+z,.503,.009,.088,.004);
  for(const s of both)beam(sub,iron,[s*.218,.257,F+z],[s*.307,.474,F+z],.056,.058)
 }
 pin('cradle',sub,0,.241,F+.199);
 for(const s of both){
  const p=side(frames,s,0,0,0);
  box(p,iron,.379,.532,.047,.071,.061,1.824,.01);
  box(p,steel,.379,.561,.047,.078,.008,1.824,.003);
  beam(p,iron,[.379,.532,.945],[.319,.541,F+.254],.065,.047);
  beam(p,iron,[.379,.53,-.85],[.41,.647,R+.33],.064,.055);
  beam(p,iron,[.41,.647,R+.33],[.428,.62,R-.24],.055,.046);
  beam(p,iron,[.426,.62,R+.19],[.465,.622,R+.19],.06,.08);
  beam(p,steel,[.43,.617,R-.116],[.454,.642,R-.143],.058,.064);
  for(const k of both)box(p,iron,.316,.514,F+k*.144,.064,.07,.07,.008);
  box(p,iron,.466,.39,R+.76,.064,.274,.068,.013);
  beam(p,iron,[.383,.536,R+.75],[.466,.513,R+.76],.048,.062);
  beam(p,steel,[.319,.546,F+.213],[.416,.643,F+.235],.053,.052);
  beam(p,steel,[.33,.508,F+.209],[.384,.386,F+.442],.045,.04);
  beam(p,steel,[.377,.497,R+.422],[.252,.28,R+.38],.048,.044);
  box(p,iron,.319,.536,F+.067,.06,.052,.341,.009);
  for(const k of both)beam(p,steel,[.283,.397,F+k*.197],[.367,.356,F+k*.16],.042,.052);
  beam(p,iron,[.374,.526,R+.46],[.276,.442,R+.46],.048,.049);
  box(p,iron,.39,.593,R,.06,.065,.063,.01);
  stop(parts.bumps.g,s*.39,.56,R,.039,-1)
 }
 pin('bumps',parts.bumps.g,.39,.538,R);
 box(frames,iron,0,.553,.148,1.012,.045,.086,.009);
 box(frames,iron,0,.566,R+.463,.81,.045,.071,.009);
 batch(sub,[]);
 // Пересечение двух окружностей даёт верхнюю шаровую. Угол нижнего
 // рычага подбирается по высоте ступицы, без растяжения кулака.
 const low=V(.219,.249,0),high=V(.316,.485,0),L=V(.616,.215,0),U=V(.571,.481,0);
 const lv=L.clone().sub(low),uv=U.clone().sub(high),kv=U.clone().sub(L),zAxis=V(0,0,1);
 function solveFront(d){
  let a=-.28,b=.28,out;
  for(let i=0;i<(d===0?1:19);i++){
   const angle=d===0?0:(a+b)*.5,p=lv.clone().applyAxisAngle(zAxis,angle).add(low);
   const v=high.clone().sub(p),r=v.length(),x=(kv.lengthSq()-uv.lengthSq()+r*r)/(2*r);
   const t=Math.sqrt(kv.lengthSq()-x*x);
   const k=V((v.x*x+v.y*t)/r,(v.y*x-v.x*t)/r,0);
   const tilt=Math.atan2(k.y,k.x)-Math.atan2(kv.y,kv.x);
   const q=p.clone().add(k),w=V(X-L.x,Y-L.y,0).applyAxisAngle(zAxis,tilt).add(p);
   const upper=Math.atan2(q.y-high.y,q.x-high.x)-Math.atan2(uv.y,uv.x);
   out={angle,upper,tilt,p,q,w};
   if(w.y<Y+d)a=angle;else b=angle
  }
  return out
 }
 const fbar=antiRoll('fbar',.349,F+.442,.526,-.313,-.126);
 const diff=parts.cv.g;
 ell(diff,iron,.496,.269,F,.101,.097,.097);
 cyl(diff,steel,.496,.269,F-.108,.064,.125,'z');
 cyl(diff,steel,.135,.277,F,.039,.717,'x');
 ring(diff,silver,.496,.269,F-.035,.095,.006);
 batch(diff,[]);
 for(const s of both){
  const upper=side(parts.upper.g,s,high.x,high.y,F),lower=side(parts.lower.g,s,low.x,low.y,F);
  const kn=side(parts.knuckle.g,s,L.x,L.y,F),buffers=side(parts.stops.g,s,low.x,low.y,F);
  for(const k of both){
   pivot(upper,light,0,0,k*.133,'z',.026,.061);
   pivot(lower,blue,0,0,k*.178,'z',.034,.071,true);
   line(upper,light,[[0,0,.133*k],[.067,.006,.12*k],[.175,.008,.066*k],[.252,-.004,0]],.023,true);
   beam(lower,blue,[0,0,k*.178],[.15,-.012,k*.166],.061,.052);
   beam(lower,blue,[.15,-.012,k*.166],[.374,-.034,0],.065,.047);
   beam(lower,light,[.019,.021,k*.178],[.146,.01,k*.17],.009,.024);
   stop(buffers,.136,.013,k*.159,.029)
  }
  cyl(upper,steel,0,0,0,.017,.333,'z');
  box(lower,blue,.231,-.021,0,.103,.042,.274,.018);
  box(lower,blue,.334,-.029,0,.134,.042,.125,.014);
  box(lower,blue,.303,-.026,.104,.057,.039,.092,.008);
  box(lower,steel,.265,.001,.139,.074,.035,.057,.008);
  stop(parts.stops.g,s*.414,.387,F-.082,.023);
  beam(parts.stops.g,steel,[s*.299,.363,F-.177],[s*.414,.382,F-.082],.038,.036);
  beam(kn,steel,[0,0,0],[.022,.114,0],.053,.066);
  beam(kn,steel,[.022,.114,0],[kv.x,kv.y,0],.048,.057);
  cyl(kn,iron,.051,.126,0,.076,.085,'x');hub(group(kn,.103,.126,0));
  for(const [x,y,dir] of [[0,0,1],[kv.x,kv.y,-1]]){
   cyl(kn,silver,x,y,0,.036,.027);ell(kn,rub,x,y+dir*.019,0,.028,.021,.028);
   cyl(kn,brass,x,y+dir*.041,0,.013,.024,'y',6)
  }
  const tors=side(parts.torsion.g,s,high.x,high.y,F),anchor=side(parts.anchor.g,s,high.x,high.y,.147);
  cyl(tors,gold,0,0,-.791,.017,1.228,'z');
  const dog=group(tors,0,0,-.189);
  cyl(dog,brass,0,0,0,.033,.077,'z',16);
  beam(dog,gold,[0,0,0],[.079,.004,.061],.041,.034);
  for(const x of [.041,.071])cyl(dog,silver,x,0,.042,.009,.057,'z',6);
  box(dog,silver,.026,0,-.074,.022,.009,.079,.003);
  for(const z of [-.253,-1.318]){
   cyl(tors,rub,0,0,z,.025,.054,'z');
   for(const k of both)ring(tors,silver,0,0,z+k*.018,.025,.002)
  }
  cyl(anchor,brass,0,0,0,.037,.091,'z',16);
  box(anchor,gold,.058,0,0,.121,.037,.046,.009);
  cyl(anchor,steel,.116,0,0,.022,.062,'z');
  cyl(anchor,silver,.116,.026,0,.009,.179);
  for(const y of [-.044,-.029,.101])cyl(anchor,brass,.116,y,0,.016,.014,'y',6);
  box(anchor,steel,.116,.087,0,.065,.012,.073,.004);
  const axle=group(diff),half=group(axle),joint=group(axle);
  for(const h of [half,joint]){
   for(let j=0;j<5;j++)cyl(h,rub,0,.009*j,0,.043-.004*j,.008);
   for(const y of [-.005,.044])ring(h,silver,0,y,0,y<0?.042:.025,.002,'y')
  }
  const shaft=cyl(axle,silver,0,0,0,.019,1);
  const shock=damper('fshock',V(s*.409,.646,F+.234),s),bar=fbar(s),tire=wheel(s);
  for(const g of [upper,lower,buffers,kn,anchor,dog,half,joint])batch(g,[]);
  batch(tors,[dog]);
  // Линия краски на стержне поворачивается от неподвижного анкера
  // к шлицам на рычаге без изменения длины или диаметра торсиона.
  const stripe=grid(tors,silver,1,24,(u,v)=>[.018,0,-1.29+v]);
  const pos=stripe.geometry.attributes.position;
  function twist(angle){
   for(let j=0;j<=24;j++)for(let k=0;k<2;k++){
    const a=angle*j/24+.82+(k-.5)*.24;
    pos.setXYZ(2*j+k,.01735*cos(a),.01735*sin(a),-1.29+j/24)
   }
   pos.needsUpdate=true;stripe.geometry.computeVertexNormals()
  }
  if(s>0){
   pin('upper',upper,.164,.008,.068);pin('lower',lower,.224,-.026,.045);pin('stops',buffers,.136,.049,-.159);
   pin('knuckle',kn,.022,.126,0);pin('anchor',anchor,.116,0,0);pin('torsion',tors,0,0,-.764);
   pin('cv',diff,.24,.277,F)
  }
  function move(d){
   const {angle,upper:theta,tilt,p,w}=solveFront(d);
   lower.rotation.z=buffers.rotation.z=s*angle;upper.rotation.z=s*theta;dog.rotation.z=theta;twist(theta);
   kn.position.set(s*p.x,p.y,F);kn.rotation.z=s*tilt;
   w.x*=s;w.z=F;tire(w,s*tilt);
   const foot=(x,y,z)=>{const a=V(x,y,z).applyAxisAngle(zAxis,angle).add(low);a.x*=s;a.z+=F;return a};
   shock(foot(.265,.015,.14));bar(foot(.307,-.026,.129));
   const dst=V(w.x-.085*s,w.y,F),src=V(s>0?.521:-.225,s>0?.281:.277,F);
   const l=align(axle,src,dst);shaft.position.y=l*.5;shaft.scale.y=l;joint.position.y=l;joint.rotation.x=pi
  }
  front.push({move,lower,upper,kn})
 }
 // Мост как одно твёрдое тело. На каждом шаге решаем положение
 // относительно нижних рычагов и поперечной тяги. Верхние втулки податливы.
 const trackBody=V(-.44,.446,R-.219),trackAxle=V(.398,-.034,-.219);
 const lowerSpan=Math.hypot(.74,.02),upperSpan=Math.hypot(.438,.01);
 const trackLen=trackBody.distanceTo(trackAxle.clone().add(V(0,Y,R)));
 function rearPose(left,right){
  const angle=Math.asin((left-right)/(2*X)),y=Y+(left+right)*.5;
  // Итерации по длинам тяг. Два нижних шарнира задают продольное
  // положение и рыскание, средняя длина верхних — наклон картера.
  const c=V(0,y,R),rotation=new T.Quaternion(),euler=new T.Euler();
  const point=(u,v,w)=>V(u,v,w).applyQuaternion(rotation).add(c);
  let yaw=0,pitch=0;
  for(let i=0;i<7;i++){
   rotation.setFromEuler(euler.set(pitch,yaw,angle,'YZX'));
   const lateral=point(...trackAxle.toArray()).distanceTo(trackBody)-trackLen;
   const lower=s=>point(.466*s,-.11,.02).distanceTo(V(s*.466,.251,R+.76))-lowerSpan;
   const upper=s=>point(.276*s,.091,.022).distanceTo(V(s*.276,.442,R+.46))-upperSpan;
   const l=lower(1),r=lower(-1),d=(l+r)/2;
   const turn=((upper(1)+upper(-1))/2-d)/.201;
   c.x-=lateral;c.z+=d+.11*turn;pitch+=turn;yaw-=(l-r)/.932
  }
  rotation.setFromEuler(euler.set(pitch,yaw,angle,'YZX'));
  return {c,angle,point,rotation}
 }
 const axle=parts.beam.g;
 cyl(axle,steel,0,0,0,.052,1.35,'x');
 ell(axle,iron,.125,0,0,.161,.143,.142);
 cyl(axle,steel,.125,0,.129,.072,.126,'z');
 ring(axle,silver,.125,0,.045,.141,.007);
 cyl(axle,iron,.125,0,-.115,.102,.018,'z',36);
 for(let i=0;i<12;i++){
  const a=i*pi/6;
  cyl(axle,silver,.125+.093*sin(a),.093*cos(a),-.13,.008,.014,'z',6)
 }
 for(const s of both){
  const h=side(axle,s,0,0,0);hub(group(h,X,0,0));
  for(const x of [.276,.466,.609])cyl(h,iron,x,0,0,.059,.046,'x');
  beam(h,steel,[.466,0,0],[.466,-.11,.02],.061,.052);
  beam(h,steel,[.276,0,0],[.276,.091,.022],.055,.052);
  beam(h,iron,[.48,0,0],[.501,-.107,-.085],.048,.044);
  box(h,steel,.345,.034,.045,.047,.061,.077,.009)
 }
 beam(axle,steel,[.398,0,0],trackAxle.toArray(),.036,.043);
 pin('beam',axle,.125,0,-.128);batch(axle,[]);
 const pan=parts.panhard.g;
 cyl(pan,violet,0,trackLen/2,0,.019,trackLen);
 for(const y of [0,trackLen])pivot(pan,violet,0,y,0,'z',.034,.052);
 pin('panhard',pan,0,.54,0);batch(pan,[]);
 beam(frames,steel,trackBody.toArray(),[-.43,.625,R-.213],.048,.051);
 const rbar=antiRoll('rbar',.244,R+.38,.345,-.316,.133);
 // Пружина сохраняет диаметр витка и толщину прутка при изменении шага.
 function spring(s){
  const g=group(parts.coils.g),seat=group(g);
  for(const h of [g,seat]){
   cyl(h,iron,0,0,0,.096,.018);cyl(h,rub,0,0,0,.084,.028);
   ring(h,silver,0,0,0,.095,.003,'y')
  }
  const coil=grid(g,gold,12,216,(u,v)=>{
   const a=pi*2*u,t=pi*13.5*v,r=.068+.0105*cos(a);
   return [sin(t)*r,.0105*sin(a),cos(t)*r]
  });
  const geo=coil.geometry,pos=geo.attributes.position,rest=pos.array.slice();
  coil.frustumCulled=false;
  const top=V(s*.466,.614,R+.197);
  if(s>0)pin('coils',g,.06,.147,0);
  return base=>{
   const l=align(g,base,top);seat.position.y=l;
   for(let i=0;i<pos.count;i++){
    const u=Math.floor(i/13)/216;
    pos.setY(i,rest[3*i+1]+.025+(l-.05)*(u-sin(2*pi*u)*.014))
   }
   pos.needsUpdate=true;geo.computeVertexNormals()
  }
 }
 function controlArm(s,upper){
  const g=group(parts[upper?'links':'trailing'].g),len=upper?upperSpan:lowerSpan;
  for(const y of [0,len])pivot(g,upper?light:blue,0,y,0,'x',upper?.031:.039,.067);
  if(upper){
   cyl(g,light,0,len*.5,0,.022,len);
   for(const y of [.054,len-.054])cyl(g,silver,0,y,0,.025,.022)
  }else{
   box(g,blue,0,len*.5,0,.084,len-.043,.054,.016);
   for(const k of both)box(g,light,k*.041,len*.48,0,.009,len*.83,.043,.004);
   box(g,blue,0,.177,0,.183,.22,.049,.024);
   for(const y of [.36,.44,.52])cyl(g,iron,0,y,0,.018,.056,'z',18)
  }
  if(s>0)pin(upper?'links':'trailing',g,0,len*.56,0);
  batch(g,[]);
  const fixed=V(s*(upper?.276:.466),upper?.442:.251,R+(upper?.46:.76));
  return a=>{
   const l=align(g,a,fixed);g.scale.y=l/len;
   return a.clone().lerp(fixed,.177/.74).add(V(0,.034,0))
  }
 }
 for(const s of both){
  const shock=damper('rshock',V(s*.454,.642,R-.143),s),coil=spring(s),tire=wheel(s),bar=rbar(s);
  const a=controlArm(s,false),b=controlArm(s,true);
  rear.push(({point,angle,rotation})=>{
   const cup=a(point(s*.466,-.11,.02));b(point(s*.276,.091,.022));
   coil(cup);shock(point(s*.501,-.107,-.085));tire(point(s*X,0,0),angle,rotation);
   bar(point(s*.345,.036,.064))
  })
 }
 batch(frames,[]);
 // Порядок значений для шкал: переднее левое, переднее правое, заднее левое, заднее правое.
 const profiles={
  diagonal:[1,-1,-1,1],roll:[1,-1,1,-1],both:[1,1,1,1],front:[1,1,0,0],rear:[0,0,1,1],
  fl:[1,0,0,0],fr:[0,1,0,0],rl:[0,0,1,0],rr:[0,0,0,1],manual:[1,-1,-1,1]
 };
 const test=$('test12'),play=$('play12'),stroke=$('stroke12');
 let paused=prefs.matches,phase=Math.asin(+stroke.value/65),travel=[0,0,0,0];
 const fmt=x=>x>0?'+'+x:x<0?'−'+(-x):'0';
 function update(mm){
  const values=profiles[test.value].map(k=>k*mm||0);
  travel=values;revision++;
  stroke.value=Math.round(mm);
  $('mm12').value=fmt(Math.round(mm))+' мм';
  for(const [i,{input,out}] of readings.entries()){
   const value=Math.round(values[i]);input.value=value;out.value=fmt(value);
   out.style.color=value>0?'#ffbd79':value<0?'#87caff':'#dcebf6'
  }
  const [fl,fr,rl,rr]=values.map(v=>v*.001);
  front[0].move(fr);front[1].move(fl);
  const pose=rearPose(rl,rr);
  axle.position.copy(pose.c);axle.quaternion.copy(pose.rotation);
  align(pan,trackBody,pose.point(...trackAxle.toArray()));
  for(const f of rear)f(pose);
  const deg=a=>(Math.round(a*1800/pi)/10).toFixed(1).replace('.',',').replace('-','−')+'°';
  $('twist12').value=deg(front[1].upper.rotation.z)+' / '+deg(-front[0].upper.rotation.z);
  $('roll12').value=deg(pose.angle);
  for(const [n,g,pt] of pins)g.localToWorld(n.a.copy(pt))
 }
 function toggle(on){
  paused=!on;play.innerHTML=paused?playSvg:pauseSvg;
  play.setAttribute('aria-label',paused?'Запустить испытание':'Пауза');play.title=play.getAttribute('aria-label');
  drawAgain()
 }
 function manual(mm){toggle(false);phase=Math.asin(mm/65);update(mm)}
 for(const [i,key] of ['fl','fr','rl','rr'].entries()){
  const label=document.createElement('label'),id=key+'12';
  const name=['Переднее левое','Переднее правое','Заднее левое','Заднее правое'][i];
  label.innerHTML='<span>'+['Пер. лев.','Пер. пр.','Зад. лев.','Зад. пр.'][i]+' <output for="'+id+'"></output></span><input id="'+id+'" type="range" min="-65" max="65" step="1" value="0" aria-label="'+name+', мм">';
  $('corners12').append(label);
  const input=$(id);readings.push({input,out:label.querySelector('output')});
  input.oninput=()=>{
   const a=readings.map(q=>q.input.valueAsNumber),extent=Math.max(...a.map(abs));
   if(extent)profiles.manual=a.map(v=>v/extent);
   test.value='manual';manual(extent)
  }
 }
 play.onclick=()=>toggle(paused);
 stroke.oninput=()=>manual(stroke.valueAsNumber);
 test.onchange=()=>{if(!+stroke.value)phase=Math.asin(44/65);update(65*sin(phase));drawAgain()};
 $('reset12').onclick=()=>manual(0);
 function tick(dt){
  if(paused)return false;
  phase=(phase+dt*1.04)%(pi*2);update(65*sin(phase));return true
 }
 function camera(key){
  const portrait=widthPx<560&&heightPx>widthPx;
  if(parts[key]){
   const cam=parts[key].cam;
   if(portrait&&['fshock','rshock'].includes(key)){
    return {...cam,aim:[key==='fshock'?.45:.485,...cam.aim.slice(1)],span:.44,depth:.8}
   }
   return cam
  }
  const [aim,yaw,tilt,span,depth]={
   main:portrait?[[0,.61,.09],.39,.88,3.8,5.7]:[[0,.83,.07],1.12,.45,5.98,3.54],
   fore:[[0,.366,F-.08],.39,.45,2.4,1.62],
   aft:[[0,.298,R+.18],pi-.44,.39,2.42,1.65],
   top:[[0,.34,.09],portrait?pi:-pi/2,1.54,portrait?2.36:5.09,portrait?5.15:2.55],
   under:[[0,.333,.09],portrait?pi:-pi/2,-1.34,portrait?2.36:5.11,portrait?5.15:2.59]
  }[key];
  return {aim,yaw,tilt,span,depth,fov:24}
 }
 const notes={
  main:['Hiace H100 · 4WD','Спереди — независимая торсионная подвеска, сзади — мост на пружинах. Схема по аналогу KZH138V.'],
  fore:['Передняя подвеска','Поднимите одно колесо. Оба рычага на его стороне поворачиваются, а противоположная ступица остаётся на месте.'],
  aft:['Задняя подвеска','Сравните ход левого и правого колёс. Вместе с балкой наклоняются обе ступицы. Фиолетовым показана тяга Панара.'],
  under:['Вид снизу','Вдоль кузова идут два золотистых торсиона. Голубые рычаги удерживают задний мост, зелёные штанги связывают борта.'],
  top:['Вид сверху','На диагональном ходе сравните поворот плеч обоих стабилизаторов. Чтобы рассмотреть крепления, скройте колёса.']
 };
 function show(name,id){
  picked=id;view=name;
  const n=parts[id],ax=n?.ax||(axleKeys.includes(name)?name:'');
  const [title,detail]=n?[n.name+(['fshock','rshock'].includes(id)?' · разрез':''),n.note]:notes[name];
  for(const p of nodes){
   p.g.visible=!ax||ax===p.ax;
   dim(p.g,n&&p!==n?.095:0);
   p.pin.textContent=p===n?title+' · Назад':p.name;pressed(p.pin.id,p===n)
  }
  for(const d of dampers){
   d.cut.visible=d.s>0&&id===d.id;d.shell.visible=!d.cut.visible
  }
  frames.visible=!n;dim(frames,ax?.21:.58);
  for(const [i,{g,pad}] of wheels.entries()){
   g.visible=$('tires12').checked&&!n&&(!ax||ax===(i<2?'fore':'aft'));pad.visible=g.visible&&name!=='under'
  }
  return {detail,overview:name==='main'?'':title}
 }
 function pinVisible(n,compact,w){
  if(picked)return n.id===picked;
  if(compact||w<=555){
   return (view==='fore'?['upper','knuckle','lower','fshock']:view==='aft'?['coils','rshock','beam','panhard']:['coils','torsion','beam','lower']).includes(n.id)
  }
  const ids=view==='fore'?['upper','lower','knuckle','fbar','fshock','torsion']:
    view==='aft'?['coils','panhard','rshock','beam','links','trailing']:
    ['torsion','coils','upper','beam','fbar','trailing'];
  return ids.includes(n.id)
 }
 toggle(!paused);update(+stroke.value);
 return {root,nodes,tones,tick,show,camera,pinVisible,stop:()=>toggle(false),
  get revision(){return revision},get travel(){return travel},get paused(){return paused},
  front,axle,pan,wheels,dampers,solveFront,rearPose}
}
