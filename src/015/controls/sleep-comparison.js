function footLabels(cam,area,offsets){
 const tiny=area.width<510||area.height<270,top=fit.top;
 const font=tiny?11:13,bh=tiny?22:27,bw=tiny?60:77;
 const project=(x,y,z)=>{
  const p=V(x,y,z).project(cam);return [(p.x+1)*widthPx/2,(1-p.y)*heightPx/2]
 };
 const used=[];
 const compact=area.width<475||area.height<280;
 let strokes='',labels='';
 const edges=bedNames.map((name,i)=>{
  const m=lengthAt(i),dx=offsets[i],x=baseX[i]+dx,base=positionFor(i).base;
  const a=project(x,base+.009,m.sole),b=project(x,base+.009,m.end);
  return {i,m,x,base,a,b}
 });
 if(top){
  for(const i of [0,2]){
   const {m}=edges[i];
   const [x,y]=project(offsets[i],2,m.start);
   labels+=`<text x="${x}" y="${y-13}" font-size="${font}" font-weight="600" fill="#294744">${i?'Низ':'Верх'} · ≈ ${Math.round(m.length*100)} см</text>`
  }
 }
 for(const {i,m,x,base,a,b} of edges){
  if(!fit.present[i])continue;
  const color=m.gap<0?'#ab4021':sleepColours[i];
  const [ax,ay]=a,[bx,by]=b,px=(ax+bx)/2,py=(ay+by)/2;
  if(px<area.left-8||px>area.right+8||py<area.top-6||py>area.bottom+6)continue;
  let sx,sy;
  if(top){
   const lane=i%2?-1:1;
   sx=project(offsets[i]+(i<2?0:-.13)+lane*.355,base,m.end)[0];
   if(compact)sx=area.left+area.width*((i<2?.25:.75)+lane*m.dir*.125);
   sy=Math.min(area.bottom-bh/2,Math.max(...edges.map(e=>e.b[1]),...edges.filter(e=>fit.present[e.i]).map(e=>e.a[1]))+bh*.93);
  }else{
   const side=sin(state.yaw)*m.dir>=0?-1:1;
   const near=(i%2===0)===(sin(state.yaw)>0);
   sx=bx+side*(bw*.82+(near?0:bw*.36));sy=by-(near?.57:1.34)*bh;
   if(compact){
    const rank=[...edges].sort((a,b)=>a.b[1]-b.b[1]).findIndex(o=>o.i===i);
    sx=bx+side*bw*1.04;
    sy=area.top+area.height*.43+(rank-1.5)*(bh+5)
   }
  }
  sx=clamp(sx,area.left+bw*.51,area.right-bw*.51);
  sy=clamp(sy,area.top+bh*.5,area.bottom-bh*.5);
  const hit=y=>used.some(([u,v])=>abs(u-sx)<bw+3&&abs(v-y)<bh+3);
  for(const k of [0,-1,1,-2,2,-3,3]){
   const y=sy+k*(bh+4);
   if(y-bh*.5>area.top-1&&y+bh*.5<area.bottom+1&&!hit(y)){sy=y;break}
  }
  used.push([sx,sy]);
  const theta=Math.atan2(by-ay,bx-ax),wx=sin(theta)*5,wy=-cos(theta)*5;
  const rule=`M${ax} ${ay}L${bx} ${by}M${ax-wx} ${ay-wy}l${wx*2} ${wy*2}M${bx-wx} ${by-wy}l${wx*2} ${wy*2}`;
  strokes+=`<path d="M${sx} ${sy}L${top?bx:px} ${top?by:py}" stroke="#fff" stroke-width="2.8" opacity=".8"/><path d="M${sx} ${sy}L${top?bx:px} ${top?by:py}" stroke="${color}" stroke-width="1.25"/>
  <path d="${rule}" stroke="#fff" stroke-width="4"/><path d="${rule}" stroke="${color}" stroke-width="2"/>`;
  labels+=`<g transform="translate(${sx},${sy})">
   <rect x="${-bw/2}" y="${-bh/2}" width="${bw}" height="${bh}" rx="${bh/2}" fill="#fffffc" stroke="#1b353323"/>
   <circle cx="${(bh-bw)/2}" cy="0" r="${bh/2-3}" fill="${sleepColours[i]}"/>
   <text x="${(bh-bw)/2}" y="${font*.33}" font-size="${font-1}" font-weight="650" fill="white">${i+1}</text>
   <text x="${bh*.41}" y="${font*.36}" font-size="${font}" font-weight="640" fill="${color}">${gapText(m.gap)}</text></g>`
 }
 $('footGuide').innerHTML=strokes+labels
}
function showFit(){
 const area=$('fitArea').getBoundingClientRect();
 const cx=area.left+area.width/2,cy=area.top+area.height/2;
 const dx=widthPx/2-cx,dy=heightPx/2-cy;
 if(!fit.top){
  const normal=V(sin(state.yaw)*cos(state.tilt),sin(state.tilt),cos(state.yaw)*cos(state.tilt));
  const across=V(cos(state.yaw),0,-sin(state.yaw)),up=normal.clone().cross(across);
  const unit=Math.max(5.75/area.width,3.39/area.height)/state.zoom;
  const focus=V(0,1.08,-.025).addScaledVector(across,state.panX).addScaledVector(up,state.panY);
  camera.position.copy(focus).addScaledVector(normal,unit*heightPx/(2*Math.tan(12*pi/180)));
  camera.lookAt(focus);camera.fov=24;camera.setViewOffset(widthPx,heightPx,dx,dy,widthPx,heightPx);
  renderer.render(scene,camera);footLabels(camera,area,[0,0,0,0]);return
 }
 // Единый масштаб. Сдвиг двух собранных ярусов только на время отрисовки
 // вида сверху. В основной сцене сохраняются размеры и реальные координаты.
 const dir=rest.front?-1:1,offsets=[-.806*dir,-.806*dir,.806*dir,.806*dir];
 const groups=[[bunk,0],[upperNight,0],[night,2]];
 fit.figures.forEach((p,i)=>groups.push([p.root,i],[pillows[i],i]));
 const extra=Math.max(0,...fit.heights.map((h,i)=>fit.present[i]?h+fit.inset-197:0))/100;
 const k=Math.max(1,Math.min(area.width/3.36,(area.height-71)/(2.13+extra)));
 const c=planCamera,sy=(cy-extra*k*.5-5);
 c.left=-cx/k;c.right=(widthPx-cx)/k;c.top=sy/k;c.bottom=(sy-heightPx)/k;
 c.position.set(0,5,0);c.up.set(0,0,-dir);c.lookAt(0,0,0);c.updateProjectionMatrix();
 const orig=groups.map(([g])=>g.position.x);
 try{
  groups.forEach(([g,i],j)=>g.position.x=orig[j]+offsets[i]);
  renderer.render(scene,c);footLabels(c,area,offsets)
 }finally{
  groups.forEach(([g],j)=>g.position.x=orig[j]);
  van.updateMatrixWorld(true)
 }
}
