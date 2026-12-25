// 013. Два самостоятельных стенда, общая шкала и камера технического экрана.
// Оси и колея из 012. X влево, Z вперёд. Положительный ввод руля — вправо.
function chassis13(scene,skin,dim,marks,focus,playSvg,pauseSvg,brake){
 const root=group(scene),nodes=[],parts={},tyres=[],ticks=[],anchors=[],rotors=[];
 const [R,F]=axles,X=.719,Y=.341,B=F-R,rad=pi/180;
 const tones={rotation:'#ffbd64',link:'#7dcbff',assist:'#6be5c7',pedal:'#ff9c78',front:'#ff7869',rear:'#73bbff',abs:'#67efcf',cable:'#ffc361'};
 const steel=skin(0x7794ad,.31,.52),iron=skin(0x344c65,.39,.45),dark=skin(0x142638,.55,.18),rub=skin(0x101c27,.71,.12),
 alloy=skin(0xd5e1ed,.29,.65),brass=skin(0xe19a39,.33,.54),gold=skin(0xffa323,.32,.38,.28),
 blue=skin(0x278de6,.32,.38,.27),sky=skin(0x72cafa,.32,.38,.22),red=skin(0xfa4939,.34,.39,.25),
 mint=skin(0x27d7ad,.32,.42,.28),amber=skin(0xffca5d,.28,.37,.31);
 const info={},state={input:brake?52:330,park:false,abs:false,assist:true,paused:prefs.matches,clock:0,revision:0};
 const slider=$('control13'),play=$('play13');
 let view='main',picked='',phase=Math.asin(brake?state.input/50-1:state.input/540);
 const portrait=()=>widthPx<560&&heightPx>widthPx;
 function part(id,name,kind,lower,pos,yaw,tilt,span,note,cut=false){
  const g=group(root),pin=document.createElement('button');
  const n=parts[id]={id,name,kind,lower,g,pin,a:V(...pos),cam:{aim:pos,yaw,tilt,span,depth:span*.72,fov:25},note,cut};
  nodes.push(n);pin.id='mark13'+id;pin.style.setProperty('--tone',tones[kind]);pin.textContent=name;
  pin.onclick=()=>focus(picked===id?'':id);marks.append(pin);
  return g
 }
 function pin(id,g,...p){anchors.push([parts[id],g,V(...p)])}
 function link(g,m,a,b,r=.012){return rod(g,m,a,b,r,20)}
 function poseBar(g,a,b){
  const d=b.clone().sub(a),l=d.length();
  g.position.copy(a);g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return l
 }
 function wire(g,m,ps,r=.006){return line(g,m,ps,r,true)}
 function bolt(g,x,y,z,axis='x',r=.009){cyl(g,alloy,x,y,z,r,.013,axis,6)}
 function band(g,m,r,t,x=0){ring(g,m,x,0,0,r,t,'x',56)}
 function flange(g,s,x=0){
  cyl(g,iron,x,0,0,.071,.075,'x',40);cyl(g,steel,x+s*.04,0,0,.064,.012,'x',36);
  cyl(g,alloy,x+s*.052,0,0,.032,.018,'x',24);band(g,dark,.034,.002,x+s*.062);
  for(let i=0;i<6;i++)cyl(g,brass,x+s*.054,.05*sin(i*pi/3),.05*cos(i*pi/3),.007,.019,'x',6)
 }
 // Полупрозрачные покрышки имеют открытый центр для осмотра ступицы.
 function wheelAt(parent,s,rear=false){
  const g=group(parent),h=group(g);
  const haze=glass(0x547ea0,.32),edge=glass(0x9bd2f2,.52);
  haze.side=edge.side=T.FrontSide;
  const section=[[.194,-.08],[.217,-.10],[.307,-.108],[.345,-.076],[.345,.076],[.307,.108],[.217,.10],[.194,.08],[.194,-.08]];
  grid(h,haze,72,8,(u,v,i,j)=>{const [r,x]=section[j];return [x,r*sin(2*pi*u),r*cos(2*pi*u)]});
  for(const k of both){band(h,edge,.343,.003,k*.08);band(h,edge,.201,.005,k*.089)}
  for(let j=0;j<20;j++){
   const a=pi*j/10;
   box(h,edge,0,.345*cos(a),.345*sin(a),.143,.002,.003).rotation.x=a
  }
  box(h,brake?alloy:amber,s*.107,.268,0,.005,.066,.015,.002);
  tyres.push({g,rear});return h
 }
 function gear(g,r,width,n,m=gold){
  cyl(g,m,0,0,0,r*.91,width,'z',36);
  for(let i=0;i<n;i++){
   const t=group(g);t.rotation.z=2*pi*i/n;
   box(t,m,0,r*.95,0,r*2.85/n,.24*r,width,.0006)
  }
  cyl(g,steel,0,0,0,r*.52,width+.004,'z');bolt(g,0,0,width/2,'z',r*.23);
  batch(g,[])
 }
 function registerCut(id,cover,inside){
  ticks.push(()=>{cover.visible=picked!==id;inside.visible=picked===id})
 }
 function glow(m,t){m.emissiveIntensity=.08+.64*t}
 function steering(){
  const z=F+.158,y=.333,gearX=-.157,pitch=.010;
  const col=part('steer','Руль и колонка','rotation',0,[-.41,1.08,1.93],-2.95,.22,1.08,'Правый руль. Метка на ободе показывает поворот относительно прямого положения. Через шарнир вращение передаётся вниз к угловому редуктору.');
  const boxG=part('angle','Угловой редуктор','rotation',1,[-.405,.344,2.122],-1.28,.27,.39,'Пара конических колёс меняет направление передачи вращения. Снята крышка. Профиль зубьев и передаточное отношение условны.',true);
  const shaft=part('shaft','Промежуточный вал','rotation',0,[-.282,.31,1.935],-.76,.97,.94,'Два карданных шарнира соединяют выход углового редуктора и вход рулевого механизма.');
  const rack=part('rack','Рулевая рейка','link',1,[-.012,y,z],3.08,.24,.962,'Шестерня сдвигает зубчатую рейку. Вместе с ней движутся поршень гидроусилителя и внутренние шарниры обеих тяг.',true);
  const tie=part('tie','Рулевые тяги','link',0,[.476,y,z],.69,1.05,.94,'Длина каждой тяги постоянна. Пыльники складываются и расправляются, а наконечники описывают дуги вокруг осей поворота.');
  const ends=part('knuckles','Поворотные кулаки','link',1,[.636,.34,F+.054],.85,.54,.79,'Наконечник толкает рычаг кулака. В повороте внутреннее колесо отклоняется сильнее наружного, чтобы пройти меньшую дугу.');
  const pump=part('pump','Насос ГУР','assist',0,[.29,.49,1.26],1.2,.35,.85,'Насос получает жидкость из бачка и подаёт её к распределителю. Место установки насоса на 1KZ показано ориентировочно.');
  const lines=part('hoses','Магистрали ГУР','assist',1,[.153,.431,1.515],.51,.91,1.31,'Зелёным показана подача к распределителю, светлым — возврат в бачок. Две короткие трубки соединяют клапан с полостями цилиндра.');
  const sw=group(col,-.41,1.151,1.798);sw.rotation.x=.457;
  const rim=group(sw);
  ring(rim,dark,0,0,0,.182,.019,'z',80);ring(rim,steel,0,0,-.013,.177,.003,'z',72);
  for(const s of both){
   box(rim,iron,s*.129,.015,0,.11,.052,.034,.013).rotation.z=s*.16;
   box(rim,iron,s*.085,-.114,0,.13,.046,.032,.012).rotation.z=-s*1.04
  }
  box(rim,dark,0,0,-.013,.173,.176,.066,.031,4);
  box(rim,steel,0,0,-.048,.107,.081,.008,.004);
  for(const [x,r] of [[0,.026],[.007,.017]])ring(rim,iron,0,x,-.056,r,.002,'z',32).scale.y=.58;
  box(rim,gold,0,.182,0,.027,.039,.037,.005);pin('steer',sw,0,.182,0);
  cyl(sw,iron,0,0,.14,.044,.243,'z',32);
  for(const u of [.062,.199,.239])ring(sw,alloy,0,0,u,.044,.004);
  cyl(rim,gold,0,0,.185,.021,.369,'z');
  batch(rim,[]);
  const a=[-.41,.999,2.107],corner=[-.405,.312,2.154];
  const down=group(col);const len=poseBar(down,V(...corner),V(...a));
  const spindle=group(down);
  cyl(spindle,gold,0,len*.5+.039,0,.017,len-.078);box(spindle,alloy,.016,.43,0,.004,.293,.007);
  for(const h of [.121,.58,.668])cyl(down,steel,0,h,0,.029,.041);
  ell(col,iron,...a,.04,.04,.04);cyl(spindle,alloy,0,len,0,.016,.093,'x');
  const housing=group(boxG,...corner),cover=group(housing),cut=group(housing);
  box(cover,iron,0,0,0,.139,.138,.145,.031,4);
  for(const s of both){
   cyl(cover,steel,s*.07,0,0,.064,.019,'x',42);
   for(let j=0;j<6;j++)bolt(cover,s*.082,.052*cos(j*pi/3),.052*sin(j*pi/3))
  }
  for(const u of [0,.013])ring(housing,alloy,0,.071+u,0,.033,.004,'y');
  cyl(housing,iron,0,.079,0,.031,.029);
  box(cut,glass(0x649bbf,.12),0,0,0,.139,.138,.145,.031,4);
  pin('angle',housing,0,.045,-.045);
  const bevels=[];
  for(const vertical of [true,false]){
   const h=group(cut);if(vertical)h.rotation.x=pi/2;
   const bevel=group(h);bevels.push(bevel);
   cyl(bevel,vertical?gold:blue,0,0,-.045,.055,.022,'z',40,.031);
   for(let j=0;j<16;j++){
    const t=group(bevel);t.rotation.z=j*pi/8;
    box(t,vertical?amber:sky,0,.045,-.045,.008,.007,.03,.001).rotation.x=.785
   }
   cyl(h,steel,0,0,-.076,.021,.048,'z');batch(bevel,[])
  }
  registerCut('angle',cover,cut);
  const join0=V(-.405,.312,2.054),join1=V(gearX,y+.029,z+.087);
  const j=group(shaft),u=group(j),long=poseBar(j,join0,join1);
  cyl(u,gold,0,long/2,0,.016,long);box(u,alloy,.015,long/2,0,.005,long*.61,.006);
  for(const t of [0,long]){
   ell(u,iron,0,t,0,.029,.031,.028);
   cyl(u,alloy,0,t,0,.01,.076,'x');cyl(u,alloy,0,t,0,.01,.073,'z')
  }
  batch(u,[]);
  const shell=group(rack),open=group(rack),sliderBar=group(rack,0,y,z),teeth=group(sliderBar);
  cyl(shell,steel,0,y,z,.041,.44,'x',40);
  for(const s of both){
   cyl(rack,iron,s*.213,y,z,.047,.046,'x',36);
   band(group(rack,0,y,z),alloy,.048,.004,s*.201);
   box(rack,iron,s*.205,y-.044,z,.05,.024,.143,.009);
   for(const k of both)bolt(rack,s*.205,y-.029,z+k*.058,'y')
  }
  const rackPipe=glass(0x7ccce7,.2);
  cyl(open,rackPipe,0,y,z,.04,.407,'x',48);
  box(cover,iron,0,0,-.058,.061,.061,.051,.011);
  const drive=group(rack,gearX,y+.029,z);
  cyl(drive,gold,0,0,.052,.015,.092,'z');
  cyl(shell,iron,gearX,y+.029,z+.007,.049,.112,'z');
  const cog=group(open,gearX,y+.029,z);gear(cog,pitch,.034,10);
  cyl(sliderBar,alloy,0,0,0,.017,.72,'x',36);
  for(let i=-16;i<=17;i++)box(teeth,blue,gearX+i*2*pi*pitch/10,.018,0,.0029,.005,.025,.0005);
  cyl(sliderBar,brass,.066,0,0,.037,.028,'x',36);
  for(const x of [.056,.076])band(sliderBar,dark,.037,.002,x);
  pin('rack',sliderBar,.066,.012,0);
  batch(sliderBar,[]);batch(shell,[]);registerCut('rack',shell,open);
  const corners=[],trail=group(root),curves=[];
  // Оси поворота между шаровыми, наружный палец вынесен вперёд.
  const pivot=.604,offset=.066,arm=.158,inner=.36,length=pivot+offset-inner;
  function steerAngle(s,dx){
   if(!dx)return 0;
   let lo=-.83,hi=.83;
   for(let k=0;k<23;k++){
    const t=(lo+hi)/2,dz=arm*(cos(t)-1)-s*offset*sin(t);
    const shift=arm*sin(t)+s*(offset*(cos(t)-1)+length-Math.sqrt(length**2-dz*dz));
    if(shift<dx)lo=t;else hi=t
   }
   return (lo+hi)/2
  }
  for(const s of both){
   const kn=group(ends,s*pivot,Y,F),hub=group(kn,s*(X-pivot),0,0);
   flange(hub,s);cyl(kn,steel,s*.048,0,0,.061,.093,'x');
   link(kn,iron,[0,-.129,0],[0,.126,0],.025);
   for(const k of both){
    ell(kn,steel,0,k*.128,0,.035,.025,.035);
    cyl(kn,brass,0,k*.149,0,.014,.028,'y',6)
   }
   const ball=V(s*offset,y-Y,arm);
   link(kn,blue,[0,-.014,0],ball.toArray(),.023);
   cyl(kn,iron,...ball.toArray(),.029,.045);bolt(kn,ball.x,ball.y+.028,arm,'y',.014);
   batch(kn,[]);
   const rodEnd=group(tie),boot=group(tie),frontWheel=group(root);
   wheelAt(frontWheel,s);
   const innerEnd=group(sliderBar,s*inner,0,0);
   ell(innerEnd,steel,0,0,0,.025,.025,.025);
   cyl(rodEnd,sky,0,length/2,0,.013,length);
   for(let i=0;i<6;i++)cyl(rodEnd,steel,0,.165+i*.006,0,.014,.003);
   cyl(rodEnd,blue,0,.243,0,.019,.082);cyl(rodEnd,brass,0,.202,0,.02,.018,'y',6);
   for(let i=0;i<11;i++)cyl(boot,i%2?dark:iron,0,(i+.5)/11,0,(i%2?.036:.044)-i*.0012,1.08/11);
   batch(rodEnd,[]);batch(boot,[]);
   if(s>0){pin('tie',rodEnd,0,.193,0);pin('knuckles',kn,0,.035,0)}
   const back=group(trail,s*X,Y,R);wheelAt(back,s,true);flange(back,s);
   corners.push({s,kn,ball,boot,rodEnd,frontWheel});
   for(const fore of [false,true]){
    const path=grid(trail,new T.MeshBasicMaterial({color:fore?0x64d2ff:0xffb957,transparent:true,opacity:.83,side:T.DoubleSide,toneMapped:false}),1,64,()=>[0,0,0]);
    path.frustumCulled=false;curves.push({path,fore,s})
   }
  }
  // Подача, возврат, две полости поршня. Диаметр трубок увеличен для чтения схемы.
  const motor=group(pump,.263,.421,1.327);
  cyl(motor,iron,0,0,0,.079,.139,'z',36);cyl(motor,steel,0,0,.071,.069,.021,'z');
  cyl(motor,brass,0,0,.099,.034,.038,'z',16);
  for(let i=0;i<6;i++)bolt(motor,.056*cos(i*pi/3),.056*sin(i*pi/3),.086,'z');
  cyl(pump,steel,.361,.59,1.164,.067,.128);cyl(pump,dark,.361,.666,1.164,.07,.022);
  ring(pump,mint,.361,.602,1.164,.068,.006,'y');
  wire(pump,iron,[[.361,.55,1.164],[.33,.459,1.187],[.263,.421,1.274]],.012);
  const hp=skin(0x22d9ac,.34,.32,.37);
  wire(lines,hp,[[.263,.48,1.327],[.13,.53,1.347],[-.182,.51,1.419],[-.258,.438,1.663],[gearX,.339,z+.046]],.010);
  wire(lines,sky,[[gearX,.346,z+.06],[-.204,.394,1.724],[.11,.409,1.512],[.405,.451,1.367],[.361,.549,1.164]],.008);
  for(const [x,m] of [[-.093,mint],[.179,sky]]){
   wire(lines,m,[[gearX,.346,z-.03],[gearX,.287,z-.058],[x,.291,z-.059],[x,y,z-.03]],.005);
   cyl(lines,brass,x,y,z-.038,.009,.025,'z',6)
  }
  batch(pump,[]);batch(lines,[]);
  function move(){
   const w=state.input*rad,dx=-w*pitch;
   rim.rotation.z=w;spindle.rotation.y=-w;bevels[0].rotation.z=w;bevels[1].rotation.z=-w+pi/16;
   u.rotation.y=w;cog.rotation.z=drive.rotation.z=-w;sliderBar.position.x=dx;
   const angles=[];
   for(const c of corners){
    const {kn,s,ball,boot,rodEnd,frontWheel}=c,t=steerAngle(s,dx);
    kn.rotation.y=t;angles.push(t);
    const contact=kn.localToWorld(ball.clone()),a=V(s*inner+dx,y,z);
    c.distance=poseBar(rodEnd,a,contact);
    const base=V(s*.226,y,z);boot.scale.y=poseBar(boot,base,a)+.013;
    frontWheel.position.copy(kn.localToWorld(V(s*(X-pivot),0,0)));frontWheel.rotation.y=t
   }
   const radius=abs(w)<.00001?Infinity:B*.5*(1/Math.tan(angles[0])+1/Math.tan(angles[1]));
   if(trail.visible)for(const {path,fore,s} of curves){
    const pos=path.geometry.attributes.position;
    const hub=fore?corners.find(c=>c.s===s).frontWheel.position:null;
    const travel=3.35-1.21*abs(state.input)/540;
    for(let i=0;i<=64;i++)for(let k=0;k<2;k++){
     const x=(hub?hub.x:s*X)+(k-.5)*.032,d=i*travel/64,theta=d/radius,b=hub?hub.z-R:0;
     pos.setXYZ(2*i+k,x*cos(theta)+(Number.isFinite(radius)?radius*(1-cos(theta)):0)+b*sin(theta),.009,
       R+(Number.isFinite(radius)?(radius-x)*sin(theta):d)+b*cos(theta))
    }
    pos.needsUpdate=true
   }
   glow(hp,.47+.45*abs(w)/(540*rad));
   Object.assign(info,{angles,radius,dx,corners,rim,trail});
   const angle=t=>decimal(abs(t)/rad)+'°';
   gauge(angle(angles[1]),angle(angles[0]),Number.isFinite(radius)?(abs(radius)>99?'> 99 м':decimal(abs(radius))+' м'):'Прямо')
  }
  ticks.push(move);
  return ()=>{
   trail.visible=view==='second';
   for(const id of ['pump','hoses'])parts[id].g.visible=state.assist||['pump','hoses'].includes(picked);
   if(picked==='rack')for(const g of [lines,pump])g.visible=false;
   for(const w of tyres)w.g.visible=$('tires13').checked&&!picked&&(!w.rear||trail.visible);
  }
 }
 function brakes(){
  const pedal=part('pedal','Педаль тормоза','pedal',0,[-.315,.895,2.127],-2.13,.14,.71,'Педаль поворачивается на оси. Тяга над площадкой передаёт усилие на вход вакуумного усилителя.');
  const booster=part('booster','Вакуумный усилитель','pedal',0,[-.308,.968,2.243],-1.11,.28,.66,'Диафрагма и выходной шток помогают нажать на поршень главного цилиндра. Тонкая тёмная трубка ведёт к источнику разрежения на дизеле.',true);
  const master=part('master','Главный цилиндр','pedal',0,[-.308,.986,2.405],-1.24,.22,.52,'В бачке находится запас жидкости. Два поршня создают давление в двух контурах. Ход поршней показан крупнее для наглядности.',true);
  const unit=part('abs','Блок ABS','abs',0,[-.412,.582,1.968],-2.59,.48,.56,'Гидроблок управляет давлением у колёс. Включите «Срабатывание ABS» и запустите показ. Зелёная метка показывает работу клапана левого переднего колеса.');
  const sensors=part('sensors','Датчики ABS','abs',1,[.622,.335,F],2.65,.24,.64,'Датчик у зубчатого кольца отслеживает вращение колеса. При риске блокировки блок ABS меняет давление. Зубья и расположение датчиков показаны схематично.');
  const pipes=part('hydro','Трубки и шланги','rear',1,[-.277,.38,.16],1.2,-1.19,4.96,'От гидроблока красные линии идут к передним суппортам, синие — к задним цилиндрам. Яркость передаёт условное давление, цвет указывает ось.');
  const disc=part('disc','Передний диск','front',1,[X,.35,F],1.11,.28,.625,'Две рабочие поверхности диска связаны рёбрами. Диск вращается вместе со ступицей, суппорт остаётся на кулаке. Метка на ободе показывает вращение.');
  const caliper=part('caliper','Суппорт','front',0,[X,.379,F-.116],.28,.97,.401,'В разрезе видны поршень и две колодки. При нажатии они сходятся к диску. В режиме ABS у левого переднего колеса давление меняется импульсами.',true);
  const drum=part('drum','Задний барабан','rear',1,[X,Y,R],1.41,.13,.61,'Барабан снят со стороны наблюдателя. Сверху рабочий цилиндр раздвигает колодки. При отпускании педали пружины возвращают их к упору.',true);
  const cylinder=part('slave','Рабочий цилиндр','rear',0,[X,.444,R],1.34,.24,.342,'Давление раздвигает два поршня и верхние концы колодок. Сбросьте педаль и включите ручник. Колодки разойдутся без давления в цилиндре.',true);
  const cable=part('parking','Стояночный тормоз','cable',0,[-.148,.518,.153],1.19,.47,4.41,'Ручник натягивает трос через уравнитель к обоим задним колёсам. Этот привод работает отдельно от педали и гидравлики.');
  const lever=part('levers','Рычаг ручника','cable',1,[X,.345,R-.062],1.76,.14,.58,'Трос поворачивает золотистый рычаг на задней колодке. Распорка передаёт усилие второй колодке. Нажмите «Ручник» под моделью.',true);
  // Подвесная педаль и следящий шток.
  const leg=group(pedal,-.315,1.017,2.14),push=group(pedal);
  link(leg,steel,[0,0,0],[0,-.224,-.039],.015);
  cyl(leg,iron,0,0,0,.026,.072,'x');bolt(leg,.041,0,0);
  box(leg,rub,0,-.224,-.046,.102,.069,.021,.009);
  for(let i=-2;i<=2;i++)box(leg,steel,0,-.224+.011*i,-.058,.09,.003,.003);
  cyl(push,brass,0,.5,0,.009,1);
  pin('pedal',leg,0,-.224,-.046);batch(leg,[]);
  const vac=group(booster,-.308,.968,2.243),vacShell=group(vac),vacCut=group(vac);
  cyl(vacShell,iron,0,0,0,.113,.113,'z',56);
  cyl(vacCut,glass(0x70b5d8,.22),0,0,0,.113,.113,'z',56);
  const membrane=group(vacCut);
  cyl(membrane,red,0,0,0,.103,.008,'z',48);cyl(membrane,steel,0,0,0,.074,.016,'z');
  for(const s of both){
   cyl(vac,steel,0,0,s*.059,.109,.007,'z',48);ring(vac,alloy,0,0,s*.055,.112,.004);
   for(let j=0;j<8;j++)bolt(vac,.095*cos(pi*j/4),.095*sin(pi*j/4),s*.065,'z',.006)
  }
  const output=cyl(vac,brass,0,0,0,.011,.197,'z');
  wire(booster,iron,[[-.223,1.004,2.241],[-.153,.897,2.198],[-.179,.712,1.95],[.073,.58,1.599],[.187,.482,1.378]],.009);
  cyl(booster,steel,.187,.482,1.378,.052,.086,'z');registerCut('booster',vacShell,vacCut);
  const mc=group(master,-.308,.968,2.31),mcShell=group(mc),mcCut=group(mc);
  cyl(mcShell,alloy,0,0,.094,.035,.186,'z',36);
  cyl(mcCut,glass(0x83cdee,.23),0,0,.094,.035,.186,'z',36);
  for(const z of [.004,.181])cyl(mc,iron,0,0,z,.039,.014,'z',32);
  box(mc,glass(0xd0f1fc,.54),0,.085,.088,.077,.079,.13,.014);
  box(mc,brass,0,.073,.088,.067,.042,.119,.01);cyl(mc,dark,0,.131,.08,.037,.018);
  const pistons=[];
  function spring(g,x,y,z,len,r,twists=9){
   const h=group(g,x,y,z);
   line(h,alloy,Array.from({length:twists*16+1},(_,i)=>[r*cos(i*pi/8),r*sin(i*pi/8),len*i/(twists*16)]),.0017,true);
   return h
  }
  for(const [z,m] of [[.025,red],[.102,blue]]){
   cyl(mc,steel,0,.041,z+.024,.012,.029);
   const p=group(mcCut,0,0,z);cyl(p,m,0,0,0,.029,.026,'z');
   for(const dz of [-.011,.011])ring(p,dark,0,0,dz,.028,.0025);
   const coil=spring(p,0,0,.015,.05,.016,5);pistons.push({p,z,coil})
  }
  registerCut('master',mcShell,mcCut);
  // Трубки начинаются у главного цилиндра. Цвета кодируют ось, не заводскую разводку.
  const mod=group(unit,-.412,.582,1.968),feed=skin(0xf25c43),foreLine=skin(0xea483d),leftLine=skin(0xea483d),aftLine=skin(0x2388db);
  box(mod,steel,0,0,0,.165,.128,.112,.012);cyl(mod,iron,0,-.006,.082,.062,.1,'z',36);
  box(mod,dark,0,0,-.079,.157,.124,.05,.007);
  const valve=skin(0x49dfb5),signal=group(mod,.0125,.025,-.111);
  ring(signal,valve,0,0,-.01,.013,.002,'z',32);
  for(let i=0;i<6;i++){
   const x=-.0625+.025*i;
   cyl(mod,brass,x,.071,0,.011,.022,'y',6);
   cyl(mod,i===3?valve:iron,x,.025,-.111,.009,.014,'z');
   if(i<2)wire(pipes,feed,[[-.308,.944,2.37+i*.08],[-.363-.035*i,.858,2.352],[-.482+.03*i,.759,2.164],[x-.412,.665,1.968]],.006)
  }
  batch(mod,[]);
  const handle=group(cable,-.155,.867,1.505),equalizer=group(cable,-.144,.37,-.435);
  cyl(handle,iron,0,0,0,.026,.078,'x');
  link(handle,gold,[0,0,0],[0,.068,.186],.014);link(handle,rub,[0,.068,.186],[0,.108,.29],.024);
  box(equalizer,brass,0,0,0,.168,.026,.046,.006);
  for(const x of [-.063,.063,0]){
   bolt(equalizer,x,.014,0,'y');
   cyl(cable,brass,-.144+x,.37,-.43,.006,.072,'z')
  }
  const parkLine=skin(0xf3a228,.35,.43,.12);
  wire(cable,parkLine,[[-.155,.867,1.505],[-.162,.689,1.367],[-.159,.405,.944],[-.144,.37,-.464]],.009);
  const bridge=group(root);
  cyl(bridge,iron,0,Y,R,.052,1.315,'x');ell(bridge,iron,.125,Y,R,.157,.14,.142);
  for(const s of both){
   const x=s*X,px=-.412+s*.0125;
   wire(pipes,s>0?leftLine:foreLine,[[px,.664,1.968],[px,.706,1.872],[s*.52,.539,1.823],[s*.591,.511,1.621],[s*.574,.456,1.432],[s*.657,.382,F-.124]],.008);
   const x0=-.412+.05+s*.0125;
   wire(pipes,aftLine,[[x0,.664,1.968],[x0,.682,1.806],[-.356+s*.019,.421,1.21],[-.339+s*.018,.372,.23],[-.339+s*.018,.398,-.61],[-.207+s*.064,.469,-1.22],[s*.303,.447,R],[s*.662,.444,R]],.007);
   wire(cable,parkLine,[[-.144+s*.063,.37,-.43],[-.155+s*.295,.301,-.675],[s*.495,.29,-.92],[s*.593,.266,-1.26],[s*.684,.272,R+.061]],.008);
   for(const z of [F,R]){
    const h=group(root,x,Y,z),tire=wheelAt(h,s,z===R);
    const pickup=group(sensors,x-s*.093,Y,z),tone=group(pickup);
    cyl(tone,iron,0,0,0,.075,.014,'x');
    for(let i=0;i<32;i++){
     const a=pi*i/16;
     box(tone,alloy,0,.077*cos(a),.077*sin(a),.018,.008,.007).rotation.x=a
    }
    box(pickup,mint,0,.097,0,.037,.023,.032,.006);
    wire(pickup,dark,[[0,.106,0],[-s*.043,.136,.013],[-s*.122,.113,.071]],.005);
    batch(tone,[]);
    const row={s,fore:z===F,tire,tone,spin:group(z===F?disc:drum,x,Y,z),angle:0};
    rotors.push(row);if(z===F)frontBrake(row);else rearBrake(row)
   }
  }
  pin('hydro',pipes,-.32,.372,.23);pin('parking',equalizer,0,0,0);
  pin('sensors',sensors,X-.093,Y+.097,F);
  pin('abs',signal,0,0,-.01);
  batch(pipes,[]);
  function frontBrake(row){
   const {s,spin}=row;
   // Вентилируемый диск с воздушными каналами и радиальными рёбрами.
   for(const dx of [-.011,.011]){
    cyl(spin,steel,dx,0,0,.143,.007,'x',72);
    for(const r of [.094,.111,.139])band(spin,alloy,r,.001,dx+Math.sign(dx)*.0035)
   }
   for(let i=0;i<40;i++){
    const a=pi*i/20;box(spin,iron,0,.113*cos(a),.113*sin(a),.018,.056,.005).rotation.x=a
   }
   flange(spin,s);box(spin,amber,s*.016,.113,0,.003,.044,.008,.001);
   batch(spin,[]);
   const h=group(caliper,s*X,.379,F-.116),housing=group(h),slide=group(h),pads=[];
   for(const k of both){
    cyl(h,alloy,0,k*.052,-.043,.007,.123,'x',14);
    for(const side of both)box(h,iron,side*.046,k*.052,-.034,.022,.021,.039,.004);
    bolt(h,k*.064,k*.052,-.043,'x',.008);
    const pad=group(h);
    box(pad,dark,0,0,0,.013,.092,.043,.005);
    box(pad,amber,k*.009,0,0,.006,.094,.044,.003);
    pads.push({pad,k})
   }
   box(slide,red,0,0,-.047,.113,.121,.023,.009);
   box(slide,red,s*.048,0,-.013,.018,.112,.065,.008);
   cyl(slide,red,-s*.058,0,0,.044,.044,'x',32);
   box(housing,red,0,0,-.029,.104,.121,.028,.009);
   for(const k of both)box(housing,red,k*.045,0,-.01,.021,.115,.049,.007);
   const piston=cyl(h,alloy,0,0,0,.031,.026,'x',36);
   const boot=ring(h,dark,0,0,0,.031,.003,'x');
   if(s>0){pin('caliper',h,0,.02,-.015);pin('disc',disc,X,.315,F+.103)}
   Object.assign(row,{piston,pads});
   row.apply=press=>{
    spin.visible=h.visible=s>0||!['disc','caliper'].includes(picked);
    for(const {pad,k} of pads)pad.position.x=k*(.035-.014*press);
    piston.position.x=-s*(.060-.014*press);boot.position.x=piston.position.x;
    housing.visible=!(picked==='caliper'&&s>0);
    slide.position.x=-s*(.014*press);
    slide.visible=housing.visible;
   }
  }
  function rearBrake(row){
   const {spin,s}=row,x=s*X;
   const rear=group(drum,x,Y,R),shell=group(spin),shoePairs=[],springs=[];
   cyl(rear,iron,-s*.05,0,0,.151,.009,'x',64);
   band(rear,steel,.149,.006,-s*.044);
   // Открытый торец оставляет видимыми обе накладки при осмотре.
   const wall=mesh(shell,new T.CylinderGeometry(.151,.151,.092,72,1,true),steel);wall.rotation.z=pi/2;
   cyl(shell,steel,s*.047,0,0,.152,.009,'x',72);
   for(let i=0;i<4;i++)band(shell,iron,.151,.0035,-.034+i*.019);
   flange(shell,s,s*.035);box(shell,gold,s*.054,.109,0,.005,.046,.012,.002);
   batch(shell,[]);
   cyl(rear,steel,0,0,0,.048,.095,'x');cyl(rear,alloy,s*.049,0,0,.033,.009,'x',24);
   for(const k of both){
    const hinge=group(rear,0,-.107,k*.033),shoe=group(hinge,0,.107,-k*.033);
    // Вращение колодок вокруг нижних опор, дуги в плоскости YZ.
    for(const [r0,r1,depth,m] of [[.097,.125,.012,blue],[.122,.13,.049,steel],[.129,.136,.047,brass]]){
     const outline=new T.Shape();
     for(const [r,dir] of [[r1,1],[r0,-1]])for(let i=0;i<=40;i++){
      const a=dir*(i/40-.5)*2.34,b=-k*r*cos(a),c=r*sin(a);
      if(!i&&dir===1)outline.moveTo(b,c);else outline.lineTo(b,c)
     }
     outline.closePath();
     const arc=mesh(shoe,new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false}),m,-depth/2,0,0);
     arc.rotation.y=pi/2
    }
    for(const j of both)link(shoe,blue,[0,j*.098,k*.052],[0,j*.107,k*.032],.01);
    cyl(shoe,alloy,s*.012,0,k*.111,.012,.014,'x');bolt(shoe,s*.023,0,k*.111);
    shoePairs.push({hinge,k});batch(shoe,[])
   }
   for(const h of [.066,-.079])springs.push(spring(rear,s*.026,h,-.083,.166,.006,13));
   box(rear,steel,0,-.11,0,.039,.023,.081,.005);
   const wc=group(cylinder,x,.444,R),barrel=group(wc),cut=group(wc);
   cyl(barrel,alloy,0,0,0,.022,.069,'z');cyl(cut,glass(0x7ad4fa,.24),0,0,0,.022,.069,'z');
   const plungers=[];
   for(const k of both){
    const piston=group(wc);cyl(piston,sky,0,0,0,.017,.041,'z');
    ring(piston,dark,0,0,k*.01,.017,.002);
    cyl(piston,iron,0,0,k*.023,.01,.019,'z');plungers.push({piston,k})
   }
   const arm=group(lever,x+s*.019,Y+.081,R-.078);
   link(arm,gold,[0,0,0],[0,-.153,.013],.009);
   bolt(arm,s*.009,0,0,'x',.01);
   const spacer=cyl(lever,amber,x+s*.017,Y+.05,R,.006,.185,'z');
   const end=group(lever);cyl(end,brass,0,.5,0,.004,1);
   if(s>0){
    pin('levers',arm,0,-.091,.009);pin('slave',wc,0,0,0);pin('drum',rear,0,.012,.112)
   }
   Object.assign(row,{shoePairs,plungers,arm});
   row.apply=hydraulic=>{
    const travel=state.park?1:hydraulic;
    const close=['drum','slave','levers'].includes(picked),reveal=close&&s>0;
    rear.visible=spin.visible=wc.visible=arm.visible=spacer.visible=end.visible=!close||s>0;
    shell.visible=!reveal;cut.visible=reveal&&picked==='slave';barrel.visible=!cut.visible;
    for(const {hinge,k} of shoePairs)hinge.rotation.x=k*.067*travel;
    for(const {piston,k} of plungers)piston.position.z=k*(.021+.014*hydraulic);
    for(const spring of springs){spring.scale.z=1+.088*travel;spring.position.z=-.083*spring.scale.z}
    arm.position.z=R-.078-.012*travel;
    arm.rotation.x=state.park?-.22:0;spacer.scale.z=1+.1*travel;
    const pt=arm.localToWorld(V(0,-.153,.013));
    end.scale.y=poseBar(end,V(x-s*.035,.272,R+.061),pt);
   }
  }
  function act(dt){
   const p=state.input/100,cycle=state.clock%1.8;
   const active=state.abs&&p>.56;
   const phase=cycle<.59?0:cycle<1.09?1:2;
   const factor=!active?1:phase===0?1-.69*(cycle/.59):phase===1?.31:.31+.69*(cycle-1.09)/.71;
   const left=p*factor;
   leg.rotation.x=-p*.205;
   push.scale.y=poseBar(push,leg.localToWorld(V(0,-.049,-.009)),V(-.308,.968,2.194));
   membrane.position.z=.036*p-.019;output.position.z=.026*p;
   pistons.forEach(({p:part,z,coil},i)=>{
    part.position.z=z+p*(.026-.008*i);
    coil.scale.z=1-p*(i?.36:.16)
   });
   handle.rotation.x=state.park?-.49:0;equalizer.position.z=-.435+(state.park?.027:0);
   glow(feed,p);glow(foreLine,p);glow(leftLine,left);glow(aftLine,p);glow(parkLine,state.park?1:.05);glow(valve,active?1-factor:.15);
   signal.scale.setScalar(active?1+(1-factor)*.7:1);
   for(const r of rotors){
    const demand=r.fore&&r.s>0?left:p;
    r.apply(demand);
    const speed=!r.fore&&state.park?0:1.55*(1-demand);
    r.angle+=dt*speed;r.tire.rotation.x=r.spin.rotation.x=r.tone.rotation.x=r.angle
   }
   const label=!active?(state.abs?'Ожидание':'Обычный'):['Сброс','Удержание','Рост'][phase];
   Object.assign(info,{p,left,active,label,rotors,pistons,leg,foreLine,leftLine});
   gauge(Math.round(left*100)+' %',Math.round(p*100)+' %',label);
   write('state13',state.park?'Тросы натянуты. Оба задних барабана удерживаются ручником.':active?'ABS регулирует давление у переднего левого колеса.':state.abs?'Запустите показ или увеличьте нажатие педали.':'Педаль действует на все колёса. Ручник работает через тросы.')
  }
  ticks.push(act);
  return ()=>{
   bridge.visible=!picked;
   for(const w of tyres)w.g.visible=$('tires13').checked&&!picked;
   if(['disc','caliper'].includes(picked)){disc.visible=caliper.visible=true;dim(disc,0);dim(caliper,0)}
   if(picked==='abs')dim(pipes,.48);
   if(['drum','slave','levers'].includes(picked)){
    for(const g of [drum,cylinder,lever]){g.visible=true;dim(g,0)}
   }
  }
 }
 const setup=brake?brakes():steering();
 function decimal(n){return n.toFixed(1).replace('.',',')}
 function write(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
 function gauge(a,b,c){
  for(const [key,val] of [['A',a],['B',b],['C',c]]){
   write('read'+key+'13',val);write('mini'+key+'13',val)
  }
 }
 function update(dt=0){
  state.revision++;
  slider.value=Math.round(state.input);
  const label=brake?Math.round(state.input)+' %':(Math.round(state.input)===0?'Прямо':Math.round(abs(state.input))+'° '+(state.input<0?'влево':'вправо'));
  $('value13').value=label;slider.setAttribute('aria-valuetext',label);
  for(const f of ticks)f(dt);
  for(const [n,g,point] of anchors)g.localToWorld(n.a.copy(point))
 }
 function toggle(on){
  state.paused=!on;
  if(!root.visible)return;
  play.innerHTML=on?pauseSvg:playSvg;play.title=on?'Пауза':'Запустить показ';play.setAttribute('aria-label',play.title);
  drawAgain()
 }
 function manual(v){
  toggle(false);state.input=v;phase=Math.asin(brake?v/50-1:v/540);update()
 }
 function tick(dt){
  if(state.paused)return false;
  state.clock+=dt;phase=(phase+dt*(brake?.75:.62))%(pi*2);
  state.input=brake?50+50*sin(phase):540*sin(phase);
  update(dt);return true
 }
 function activate(){
  $('caption13').textContent=brake?'Педаль':'Поворот руля';
  slider.min=brake?0:-540;slider.max=brake?100:540;
  slider.oninput=()=>manual(slider.valueAsNumber);
  play.onclick=()=>toggle(state.paused);
  $('zero13').onclick=()=>{
   if(brake){state.park=false;state.abs=false;pressed('hand13',false);pressed('abs13',false)}
   manual(0)
  };
  const names=brake?['Переднее левое','Задние колёса','Режим ABS']:['Левое колесо','Правое колесо','Радиус по оси'];
  const short=brake?['Переднее левое','Задние','ABS']:['Левое','Правое','Радиус'];
  ['A','B','C'].forEach((tag,i)=>{write('tag'+tag+'13',names[i]);write('short'+tag+'13',short[i])});
  $('first13').textContent=brake?'Диск':'Рейка';$('second13').textContent=brake?'Барабан':'След';
  $('first13').onclick=()=>focus(brake?'disc':'rack');
  if(brake){
   $('second13').onclick=()=>focus('drum');
   $('hand13').onclick=()=>{state.park=!state.park;pressed('hand13',state.park);update();drawAgain()};
   $('abs13').onclick=()=>{
    state.abs=!state.abs;pressed('abs13',state.abs);
    if(state.abs){state.clock=.7;phase=Math.asin(.8);state.input=90}
    update();drawAgain()
   }
  }else{
   $('second13').onclick=()=>climate9.view('second');
   $('left13').onclick=()=>manual(-540);$('right13').onclick=()=>manual(540);$('straight13').onclick=()=>manual(0);
   $('assist13').onclick=()=>{
    state.assist=!state.assist;pressed('assist13',state.assist);
    if(!state.assist&&['pump','hoses'].includes(picked))focus('');
    else show(view,picked)
   }
  }
  toggle(!state.paused)
 }
 function show(name,id){
  view=name;picked=id;
  const n=parts[id],track=!brake&&view==='second';
  const label=n?n.name+(n.cut?' · разрез':''):track?'След колёс':'Hiace H100 · 4WD';
  const detail=n?n.note:brake?'Спереди — вентилируемые диски, сзади — барабаны. Сравните действие педали и ручника. Схема по аналогу KZH138V.':
   track?'Голубые дуги показывают путь передних колёс, золотые — задних. Измените угол руля и сравните следы внутренней и наружной сторон.':
   'От руля через угловой редуктор к рейке и двум тягам. Измените угол или выберите «След». Схема по аналогу KZH138V.';
  pressed('first13',id===(brake?'disc':'rack'));pressed('second13',brake?id==='drum':track);
  for(const p of nodes){
   p.g.visible=true;dim(p.g,track?.47:n&&n!==p?.082:0);
   p.pin.textContent=p===n?label+' · Назад':p.name;pressed(p.pin.id,p===n)
  }
  setup();update();drawAgain();
  return {detail,overview:track?label:''}
 }
 function camera(key){
  const narrow=portrait(),n=parts[key];
  if(n){
   if(narrow&&['parking','hydro'].includes(key))return {aim:[0,.59,.41],yaw:pi-.12,tilt:1.26,span:2.49,depth:4.97,fov:24};
   return n.cam
  }
  const [aim,yaw,tilt,span,depth]=brake?{
   main:narrow?[[0,.54,.39],.34,1.05,3.54,5.51]:[[0,.658,.396],-1.11,.49,5.65,3.37],
   top:[[0,.386,.385],narrow?pi:-pi/2,1.51,narrow?2.36:5.11,narrow?5.15:2.66],
   under:[[0,.372,.39],narrow?pi:-pi/2,-1.23,narrow?2.39:5.18,narrow?5.15:2.58]
  }[key]:{
   main:[[0,.67,1.706],-.63,.44,2.95,2.01],
   top:[[0,.566,1.617],pi,1.53,2.63,1.84],
   under:[[0,.378,1.671],0,-1.17,2.73,1.79],
   second:[[0,.371,1.19],narrow?pi:-pi/2,1.54,narrow?5.63:8.28,narrow?8.28:5.63]
  }[key];
  return {aim,yaw,tilt,span,depth,fov:24}
 }
 function pinVisible(n,compact,w){
  if(picked)return n.id===picked;
  if(view==='second')return false;
  const small=compact||w<620;
  return (brake?small?['master','abs','disc','drum']:['master','abs','parking','disc','hydro','drum']:
    small?['steer','pump','rack','tie']:['steer','angle','rack','tie','knuckles','pump']).includes(n.id)
 }
 function side(n){
  if(brake&&portrait())return +(['master','abs','disc'].includes(n.id)===(view==='main'));
  return n.lower
 }
 return {root,nodes,tones,activate,show,camera,tick,side,pinVisible,info,state,stop:()=>toggle(false),get revision(){return state.revision}}
}
