 function render(){
  const top=tech.querySelector('.top9').getBoundingClientRect().bottom+7;
  const sideCard=mobile.matches&&heightPx<=530&&widthPx>=500;
  const edge=e=>e.getBoundingClientRect().top||heightPx;
  let lower=Math.min(...[...tech.querySelectorAll('.dock9,.sheet9,#dash10,#bench12,#bar13')].map(edge));
  let w=$('view9').clientWidth;
  if(!sideCard)lower=Math.min(lower,edge($('beds11')));
  if(mobile.matches){
   const floor=(heightPx-lower)+'px',ceiling=top+'px';
   if(tech.style.getPropertyValue('--floor14')!==floor)tech.style.setProperty('--floor14',floor);
   if(tech.style.getPropertyValue('--ceiling14')!==ceiling)tech.style.setProperty('--ceiling14',ceiling);
   const card=$('card14').getBoundingClientRect();
   if(sideCard){w=card.left-5;lower=Math.min(lower,edge($('beds11')))}
   else lower=card.top
  }
  const bottom=lower-8;
  const h=Math.max(128,bottom-top);
  const x=sin(state.yaw),z=cos(state.yaw);
  const axis=V(x*cos(state.tilt),sin(state.tilt),z*cos(state.tilt)),side=V(z,0,-x),up=axis.clone().cross(side);
  unit=Math.max(state.span/w,state.depth/h)/state.zoom;
  const aim=V(...state.aim).addScaledVector(side,state.panX).addScaledVector(up,state.panY);
  const normalDistance=unit*heightPx*.5/Math.tan(state.fov*pi/360);
  const distance=which==='cabin'&&!driving?Math.min(normalDistance,2.43):normalDistance;
  eye.position.copy(aim).addScaledVector(axis,distance);eye.lookAt(aim);
  eye.fov=distance===normalDistance?state.fov:Math.min(116,Math.atan(unit*heightPx*.5/distance)*360/pi);
  eye.setViewOffset(widthPx,heightPx,(widthPx-w)/2,(heightPx-bottom-top)/2,widthPx,heightPx);
  eye.updateMatrixWorld(true);
  const signature=[driving,section,layout.upper,layout.lower,outerAlpha.value,top,widthPx,heightPx,w,h,state.yaw,state.tilt,...aim.toArray(),distance,eye.fov,opacity.value,renderer.getPixelRatio()].join();
  if(!target){
   target=new T.WebGLRenderTarget(1,1,{samples:2,colorSpace:T.SRGBColorSpace});
   scene9.background=target.texture;last=''
  }
  if(last!==signature){
   const scale=Math.min(renderer.getPixelRatio(),1.7,Math.sqrt(2350000/(heightPx*widthPx)));
   target.setSize(Math.round(widthPx*scale),Math.round(heightPx*scale));
   shell.visible=opacity.value>0;
   renderer.setRenderTarget(target);
   try{renderer.render(sky9,eye)}finally{renderer.setRenderTarget(null)}
   last=signature
  }
  for(const j of jets)j.obj.material.uniforms.uTime.value=clock;
  renderer.render(scene9,eye);
  const labelFrame=mechanism?signature+'/'+mechanism.revision:signature;
  if(!$('marks9').hidden&&frame!==labelFrame){labels(w,top,bottom);frame=labelFrame}
 }
 function tick(dt){
  if(mechanism){
   if(document.hidden||document.querySelector('dialog[open]')||!mechanism.tick(dt))return false;
   frame='';return true
  }
  if(driving){
   if(halt||document.hidden||document.querySelector('dialog[open]'))return false;
   drive.update(driveState,dt*$('tempo10').valueAsNumber);cycleText();return true
  }
  if(paused||document.hidden||!jets.some(j=>j.obj.visible)||document.querySelector('dialog[open]'))return false;
  clock+=dt*$('speed9').valueAsNumber;return true
 }
