function stage(){
 if(mode==='climate')return climate9.render();
 sceneSetup7();
 if(mode==="walk")return drawWalk();
 if(mode==="draft")return drawSheet();
 const section=(mode==='lounge'||mode==='sleep')&&!secondary,x=sin(state.yaw),z=cos(state.yaw);
 const showLeft=!section||x<-.045,showRight=!section||x>.045;
 if(showLeft!==left.visible||showRight!==right.visible)renderer.shadowMap.needsUpdate=true;
 left.visible=showLeft;right.visible=showRight;lowerArchL.visible=!showLeft;lowerArchR.visible=!showRight;
 roof.visible=!section;rearPost.visible=tail.visible=!section;
 roofShade.value=section?0:mode==='galley'||secondary?0:mode==='camp'?.46:1;
 night.visible=mode==='sleep'&&options.lower;day.visible=!night.visible;
 bunk.visible=upperNight.visible=mode==='sleep'&&options.upper;folded.visible=!bunk.visible;
 unfold(state.frame,state.reach,options.ground,mode==='camp'?state.slide:state.frame);
 setLeaf(state.openLeaf*clamp((state.frame-.56)/.44));
 placeCurtains(state);
 galleyLight.intensity=mode==='galley'?3.25:mode==='camp'?1.68:secondary?1.38:0;
 lampGlow.intensity=secondary==='cabin'?.16:.23;
 bedFill.intensity=inBed()?.236:0;
 if(inBed())bedFill.position.set(0,rest.i<2?2.013:1.291,-.084);
 wind.opacity=mode==='seats'||inBed()?.125:.568;
 tint.opacity=mode==='seats'||inBed()?.285:secondary?.765:.946-.345*Math.max(state.sides,state.rear);
 surroundings();
 if(mode==='camp'){
  const space=fmt6(boundaries7().area,1)+' м²';
  if($('space7').textContent!==space)$('space7').textContent=space;
  if(site7.edit)return drawPlot7()
 }
 if(fit.open){showFit();return}
 if(secondary){
  const view=alternates[secondary],eye=V(...view.eye),gaze=V(-x*cos(state.tilt),-sin(state.tilt),-z*cos(state.tilt));
  if(mode!=="seats"&&!inBed())eye.addScaledVector(V(z,0,-x),state.panX*.13).addScaledVector(V(0,1,0),state.panY*.13);
  camera.position.copy(eye);
  if(inBed()){
   // Сохраняем горизонт и ориентацию при взгляде точно в зенит.
   camera.up.set(-x*sin(state.tilt),cos(state.tilt),-z*sin(state.tilt));
   const up=state.tilt< -1.52;
   $('zenith').hidden=state.tilt> -pi/2+.001;
   if($('lookUp').getAttribute('aria-pressed')!==String(up)){
    pressed('lookUp',up);$('lookUp').textContent=up?'К ногам':'Вверх';
    $('lookUp').title=up?'Посмотреть вдоль постели':'Посмотреть вертикально вверх'
   }
  }
  camera.lookAt(eye.clone().add(gaze));camera.up.set(0,1,0);
  camera.fov=clamp(2*Math.atan(Math.tan(view.fov*pi/360)/Math.max(mode==="seats"||inBed()?.635:.5,Math.min(1,aspect))/state.zoom)*180/pi,15,113);
  camera.clearViewOffset();camera.aspect=aspect;camera.updateProjectionMatrix();renderer.render(scene,camera);return
 }
 if(mode==='camp'||earth7.visible&&mode==='outside'){
  const patio=mode==='camp'&&!site7.privacy,portrait=aspect<.94;
  const span=patio?9.91:mode==='outside'?7.84:6.58;
  // При узком экране расширяем угол обзора, чтобы не увести камеру за деревья.
  const extent=Math.max(span/aspect,patio?5.59:4.66);
  const a=Math.max(state.fov*pi/360,Math.atan(extent/(16.8*state.zoom)));
  const distance=extent/(2*Math.tan(a)*state.zoom)+(patio?1.06:.54)/Math.max(1,state.zoom);
  const normal=V(x*cos(state.tilt),sin(state.tilt),z*cos(state.tilt)),side=V(z,0,-x);
  const target=V(...state.aim).addScaledVector(side,state.panX).addScaledVector(normal.clone().cross(side),state.panY);
  camera.position.copy(target).addScaledVector(normal,distance);camera.position.y=Math.max(.15,camera.position.y);
  camera.lookAt(target);camera.fov=a*360/pi;
  camera.setViewOffset(widthPx,heightPx,0,portrait?heightPx*.048:heightPx*.013,widthPx,heightPx);
  renderer.render(scene,camera);return
 }
 let mobile=widthPx<=670&&aspect<1,vertical=heightPx<=560&&aspect>1;
 let span=state.span*(mobile?(mode==='outside'?.803:.852):vertical?.98:1);
 let height=Math.max(state.depth*(vertical?1.14:1),span/aspect);
 let distance;
 let normal=V(x*cos(state.tilt),sin(state.tilt),z*cos(state.tilt));
 let center=V(...state.aim),h=V(z,0,-x),v=normal.clone().cross(h);
 const angle=Math.tan(state.fov*pi/360);
 let natural=height/(2*angle),need=0;
 if(mode!=='galley'){
 let points=[];
 for(let i of both)for(let j of both)for(let k of both){
  points.push(V(i*.818,k<0?.29:section?1.925:2.08,j*(k>0?2.16:2.52)));
  points.push(V(i*.729,k<0?.005:1.04,j*1.532))
 }
 if(state.frame>0.01)for(let i of both)points.push(V(tent.x+state.reach,1.97,i*tent.length/2+tent.z),V(tent.x+state.reach,options.ground?0:1.95,i*1.47+tent.z),V(i*.72,2.44,-2.445-1.87*state.frame));
 let limX=mobile?.466:.434,limY=mobile?.32:vertical?.396:heightPx<700?.338:.36;
 for(let p of points){p.sub(center);
 need=Math.max(need,p.dot(normal)+Math.max(abs(p.dot(h))/(limX*aspect*2*angle),abs(p.dot(v))/(limY*2*angle)))}
 }
 distance=Math.max(natural,need)/state.zoom;
 center.addScaledVector(h,state.panX).addScaledVector(v,state.panY);
 camera.position.copy(center).addScaledVector(normal,distance);camera.lookAt(center);
 // В разрезах держим камеру перед деревьями даже на узком экране.
 if(earth7.visible&&distance>8.5){
  camera.position.copy(center).addScaledVector(normal,8.5);
  camera.fov=360/pi*Math.atan(angle*distance/8.5)
 }else camera.fov=state.fov;
 camera.setViewOffset(widthPx,heightPx,0,offset+(mode==='outside'?0:widthPx<=670?25:16),widthPx,heightPx);
 renderer.render(scene,camera);drawPins();projectBeds()
}
const keys=['slide','yaw','tilt','zoom','fov','span','depth','panX','panY','frame','reach','openLeaf','sides','rear','cab'];
function step(t){
 let dt=clamp((t-stamp)/1000,.003,.075);stamp=t;let changed=needs;needs=false;
 if(mode==="walk"&&tickWalk(dt))changed=true;
 if(mode==='climate'&&climate9.tick(dt))changed=true;
 const landscapeMotion=mode!=='climate'&&tickWeather7(t);
 if(landscapeMotion&&t-(site7.previousFrame||0)>49){site7.previousFrame=t;changed=true}
 if(rotate&&!document.querySelector('dialog[open]')){goal.yaw+=dt*.295;changed=true}
 if(!pointers.size&&Math.abs(vel)+Math.abs(drift)>.006){
 goal.yaw+=vel*dt;goal.tilt=clamp(goal.tilt+drift*dt,tiltMin(),1.551);vel*=Math.exp(-dt*7);drift*=Math.exp(-dt*7);changed=true}
 let f=1-Math.exp(-dt*(pointers.size?39:10.7));
 for(let k of keys){
 let diff=goal[k]-state[k];
 if(abs(diff)>.00025){state[k]+=diff*(k==='frame'?1-Math.exp(-dt*7.9):f);changed=true}
 else if(diff!==0){state[k]=goal[k];changed=true}
 if(['slide','frame','reach','openLeaf','cab','sides','rear'].includes(k)&&diff!==0)renderer.shadowMap.needsUpdate=true}
 for(let i=0;i<3;i++){let d=goal.aim[i]-state.aim[i];if(d){state.aim[i]+=abs(d)<.00025?d:d*f;changed=true}}
 if(changed)stage();
 if(changed||rotate||landscapeMotion) requestAnimationFrame(step);else animating=false
}
