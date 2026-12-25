 function mechanics(){
  engineBlock();
  rearHeating();
  const hot=core('hf',.303,.209,.118),cold=core('cf',.337,.238,.138);
  fan(hot,0,0,-.091,.077);fan(cold,0,0,-.103,.091);
  // Решётки по центру и у окон совмещены с дефлекторами передней панели model.js.
  // Каналы от корпуса климатической установки до выходов показаны схематично.
  const duct=skin(0x263646,.64,.18);
  function airOutlet(id,center,w,h,tilt){
   const node=nodes[id],end=V(...center).sub(node.a),vent=group(node.g,...end.toArray());
   vent.rotation.x=tilt;
   box(vent,duct,0,0,0,w,h,.051,.009);
   for(let i=-1;i<=1;i++)box(vent,i===0?paint9[node.kind]:metal,0,i*h*.233,-.027,w-.019,.004,.014,.001);
   return end
  }
  const trunk=V(.103,1.202,2.025).sub(nodes.cf.a);
  line(cold,duct,[[0,.087,0],[-.078,.163,-.043],trunk.toArray()],.033,true);
  for(let s of both){
   for(const [x,y,z,w] of (s<0?[[-.667,1.218,1.97,.115],[-.045,1.247,1.928,.109]]:[[.622,1.206,1.975,.136],[.079,1.247,1.928,.109]])){
    const end=airOutlet('cf',[x,y,z],w,.057,0);
    line(cold,duct,[trunk.toArray(),[end.x,trunk.y,trunk.z],end.toArray()],.025,true)
   }
   const foot=airOutlet('hf',[s*.207,.931,1.981],.133,.059,-.69);
   line(hot,duct,[[0,-.045,0],[foot.x,-.075,-.036],foot.toArray()],.035,true);
   const glass=airOutlet('hf',[s*.294,1.277,2.213],.394,.045,1.4);
   line(hot,duct,[[0,.07,0],[glass.x,.16,.069],glass.toArray()],.032,true)
  }
  const roof=core('cr',.897,.179,.136);
  for(let s of both){
   const b=group(roof,s*.536,0,0);
   box(b,iron,0,0,0,.176,.181,.235,.029);
   fan(b,0,-.092,0,.064,'y');
   for(let i=0;i<2;i++){
    const vent=group(roof,s*(.168+.18*i),-.003,-.147);
    box(vent,dark,0,0,0,.145,.062,.032,.006);
    for(let j=-2;j<=2;j++)box(vent,metal,0,.011*j,-.02,.135,.004,.015,.001).rotation.x=-.26
   }
  }
  const main=core('mr',.698,.498,.087);
  for(let s of both)box(main,iron,0,s*.251,0,.718,.039,.096,.014);
  fan(main,-.008,-.038,-.085,.176);
  cyl(main,alloy,-.229,.282,0,.034,.023);
  const cc=core('cc',.743,.439,.052);cc.rotation.x=-pi/2;
  const sub=core('sr',.722,.413,.054);sub.rotation.x=-pi/2;
  const mount=group(cc,0,0,.089);
  fan(mount,0,0,0,.18);
  housings.push(mount);
  // Корпус компрессора, шкив и муфта.
  const comp=nodes.cp.g;comp.scale.setScalar(mount10.compScale);
  cyl(comp,metal,0,0,0,.102,.208,'z',32);
  for(let k of [-.09,-.051,.045,.086])ring(comp,iron,0,0,k,.101,.006);
  for(let i=0;i<8;i++){const a=i*pi/4;rod(comp,alloy,[.102*cos(a),.102*sin(a),-.09],[.102*cos(a),.102*sin(a),.09],.007)}
  cyl(comp,rub,0,0,.133,.097,.06,'z',40);
  ring(comp,paint9.cold,0,0,.161,.086,.009);
  cyl(comp,iron,0,0,.169,.065,.016,'z');cyl(comp,metal,0,0,.179,.023,.02,'z',6);
  box(comp,iron,0,.098,0,.135,.056,.112,.011);
  for(const s of both){
   rod(comp,rub,[.312,-.092+s*.082,.132],[.002,s*.092,.132],.012);
   rod(comp,iron,[.165,s*.071,-.059],[.07,s*.049,-.059],.019)
  }
  for(const node of pins)batch(node.g,housings);
  batch(mount,[]);
 }
