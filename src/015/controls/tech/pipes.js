 // Скруглённые изгибы сохраняют прямые участки, диаметр немного увеличен для чтения.
 function pipe(parent,material,r,pts){
  const seq=pts.map(p=>V(...p)),path=new T.CurvePath();let last=seq[0];
  for(let i=1;i<seq.length-1;i++){
   const p=seq[i],a=seq[i-1],b=seq[i+1],reach=Math.min(.078,p.distanceTo(a)*.38,p.distanceTo(b)*.38);
   const from=p.clone().addScaledVector(a.clone().sub(p).normalize(),reach);
   const to=p.clone().addScaledVector(b.clone().sub(p).normalize(),reach);
   path.add(new T.LineCurve3(last,from));path.add(new T.QuadraticBezierCurve3(from,p,to));last=to
  }
  path.add(new T.LineCurve3(last,seq.at(-1)));
  mesh(parent,new T.TubeGeometry(path,Math.max(28,Math.ceil(path.getLength()/.018)),r,10,false),material);
  for(const i of [0,seq.length-1]){
   const p=seq[i],v=seq[i?i-1:1].clone().sub(p),d=Math.min(.039,v.length()*.45);v.normalize();
   rod(parent,alloy,p.toArray(),p.clone().addScaledVector(v,d).toArray(),r*1.38,12)
  }
 }
 function tubes(){
  const main=(p,q=0)=>pipe(net.engine,q?ret.engine:paint9.engine,.022,p);
  // Подача от двигателя под креслами и обратная магистраль с двумя вариантами.
  const P=mount10.point,C=(x,y,z)=>nodes.cp.a.clone().addScaledVector(V(x,y,z),mount10.compScale).toArray();
  main([P(-.12,.213,.16),P(-.215,.213,.16),[-.266,.642,1.48],[-.266,.838,1.635],[-.266,.838,1.837]]);
  main([P(.138,.032,.066),P(.203,.032,.066),[.47,.344,1.68]],1);
  pipe(direct,ret.engine,.022,[[.47,.344,1.68],[.405,.367,1.76],[.296,.367,1.844]]);
  pipe(extra,paint9.engine,.022,[[.296,.367,1.844],[.439,.363,1.89],[.439,.326,2.021],[.352,.326,2.021]]);
  pipe(extra,ret.engine,.022,[[-.351,.326,2.345],[-.484,.326,2.345],[-.484,.316,1.73],[-.46,.309,1.64],[.337,.232,1.68],[.47,.344,1.68]]);
  for(let i=0;i<2;i++){
   const x=-.328-i*.05,y=.472-i*.052,z=1.196+i*.077;
   const heater=(g,p)=>pipe(g,i?ret.hot:paint9.hot,.015,p);
   const branch=-.021+i*.058;
   heater(heaterFeed,[P(-.139,.165-i*.055,z-mount10.origin[2]),[x,.515-i*.055,z],[x,y,z]]);
   heater(frontPipe,[[x,y,z],[x,y,1.895],[x,.876,2.097],[-.19,.982+i*.109,2.112]]);
   heater(net.hot,[[x,y,z],[-.538,y,z],[-.538,y,.23],[-.713,y,branch],[-.713,.753+i*.13,branch],[-.713,.753+i*.13,-.11]]);
   cyl(heaterFeed,metal,x,y,z,.026,.057,'z',10);
   box(net.hot,iron,-.537,y,.83,.045,.045,.032,.004)
  }
  // Нагнетание, жидкостная линия через осушитель, две ветви до клапанов и общий возврат.
  const ac=p=>pipe(net.cold,paint9.cold,.012,p),back=p=>pipe(net.cold,ret.cold,.016,p);
  ac([C(.047,.114,0),[.068,.517,1.601],[.068,.336,1.724],[.472,.259,1.91],[.472,.241,2.335],[.362,.241,2.335]]);
  cyl(net.cold,metal,-.476,.511,2.298,.044,.248);ring(net.cold,paint9.cold,-.476,.569,2.298,.044,.007,'y');
  ac([[-.363,.241,2.07],[-.476,.241,2.07],[-.476,.241,2.298],[-.476,.389,2.298]]);
  ac([[-.476,.632,2.298],[-.476,.778,2.298],[.578,.778,2.298],[.578,.978,2.112],[.544,.978,2.112]]);
  ac([[.578,.778,2.298],[.641,.778,2.188],[.659,.809,1.066],[.738,.835,1.066],[.738,1.86,1.066],[.67,1.994,1.143],[.426,1.994,1.143]]);
  back([[.544,1.113,2.112],[.628,1.113,2.112],[.628,.885,1.955],[.571,.69,1.677],[.535,.69,1.438],[-.055,.69,1.438],C(-.043,.115,-.031)]);
  back([[.426,2.113,1.143],[.664,2.113,1.143],[.742,1.921,1.137],[.742,.784,1.137],[.571,.69,1.137],[.571,.69,1.677]]);
  for(let [x,y,z] of [[.579,.779,2.296],[.571,.69,1.677],[.568,.979,2.113],[.466,1.997,1.143]])box(net.cold,metal,x,y,z,.049,.043,.045,.006);
  for(let g of [frontPipe,heaterFeed,net.hot,net.cold,extra,direct,net.engine])batch(g,[extra,direct])
 }
