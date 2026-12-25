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
