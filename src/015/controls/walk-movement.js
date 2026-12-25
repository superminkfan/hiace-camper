// Контуры ограничивают положение точки обзора. Открытые створки не участвуют
// в расчёте места для тела. В заднем проходе идём вдоль оси между тумбами.
function free6(x,z){
 if(site7.walking&&(abs(x)>1.07||z< -2.72||z>2.91)){
  for(const item of objects7)if(item.visible&&nearItem7(item,x,z,.088))return false
 }
 if(abs(x)>8||abs(z)>8)return false;
 if(abs(x)>1.106||z>2.917||z< -2.766)return true;
 if(x>.63&&abs(z)<.339&&wt.amount.slide>.91)return true;
 if(abs(x)<.148&&z< -2.155&&wt.amount.hatch>.88)return true;
 if(x<-.636||x>.646||z> .345||z< -2.242)return false;
 if(z>-.335)return !(wt.lower&&x<.377)&&!(wt.table&&!wt.lower&&x<.301&&abs(z)<.332);
 if(z> -1.154)return x>.373&&x<.413;
 if(z> -1.232)return x>-.153&&x<.411;
 return x>-.143&&x<(z< -1.721?.135:.304)
}
function tickWalk(dt){
 let changed=false;
 const reach=reach7();
 if(wt.reach!==reach){
  const delta=reach-wt.reach;
  wt.reach=prefs.matches||abs(delta)<dt*2.35?reach:wt.reach+Math.sign(delta)*dt*2.35;
  renderer.shadowMap.needsUpdate=true;changed=true
 }
 for(let id in hinges){
  const d=wt.open[id]-wt.amount[id];if(!d)continue;
  wt.amount[id]+=prefs.matches?d:clamp(d,-dt*1.72,dt*1.72);renderer.shadowMap.needsUpdate=true;changed=true
 }
 if(wt.travel){
  const tr=wt.travel;tr.t=Math.min(1,tr.t+dt/.95);
  const a=tr.t*tr.t*(3-2*tr.t)*3,k=Math.min(2,Math.floor(a));
  wt.p.set(...tr.path[k]).lerp(V(...tr.path[k+1]),a-k);
  if(tr.t===1){
   wt.travel=null;
   if(tr.fold){wt.upper=false;syncWalk()}
  }
  return true
 }
 if(document.querySelector('dialog[open]'))return changed;
 const key=k=>+wt.keys.has(k);
 const yaw=key('ArrowLeft')-key('ArrowRight'),tilt=key('ArrowDown')-key('ArrowUp');
 if(yaw||tilt){wt.yaw+=yaw*dt*1.86;wt.tilt=clamp(wt.tilt+tilt*dt*1.6,-1.563,1.56);changed=true}
 if(wt.pose!=='free')return changed;
 const u=key('KeyD')-key('KeyA')+wt.jx,v=key('KeyW')-key('KeyS')-wt.jy;
 const {p}=wt;
 if(u||v){
  let speed=(inLounge6(p.x,p.z)?.76:1.94)*(wt.duck?.58:1)*dt/Math.max(1,Math.hypot(u,v));
  const n=Math.ceil(speed/.016),dx=(u*cos(wt.yaw)-v*sin(wt.yaw))*speed/n,dz=(-u*sin(wt.yaw)-v*cos(wt.yaw))*speed/n;
  for(let i=0;i<n;i++){
   // Мягко направляем в узкий проход у торца заднего дивана.
   if(p.x>.28&&p.x<.489&&((dz<0&&p.z>=-.335&&p.z+dz<-.335)||(dz>0&&p.z<=-1.154&&p.z+dz> -1.154)))p.x=.392;
   if(dz<0&&p.x>.278&&p.x<.42&&p.z>=-1.232&&p.z< -1.154)p.x=Math.max(.269,p.x+dz*1.94);
   if(dz>0&&p.x>.16&&p.x<.392&&p.z>=-1.232&&p.z< -1.154)p.x=Math.min(.392,p.x+dz*3.86);
   if(free6(p.x+dx,p.z))p.x+=dx;
   if(free6(p.x,p.z+dz))p.z+=dz
  }
  changed=true
 }
 const diff=eyeLevel(p.x,p.z)-p.y;
 if(abs(diff)>.0005){p.y+=diff*(prefs.matches?1:1-Math.exp(-dt*15));changed=true}
 return changed
}
function mapWalk(){
 const c=$('map6').getContext('2d');c.setTransform(2,0,0,2,114,158);c.clearRect(-57,-79,114,158);
 const scale=Math.min(22,45/Math.max(abs(wt.p.x),wt.reach?tent.x+wt.reach:.1),67/Math.max(abs(wt.p.z),.1));c.scale(-scale,-scale);
 if(canopy.visible){
  c.fillStyle='#267c7430';c.strokeStyle='#28736b';c.lineWidth=.065;
  const z=tent.z-tent.length/2;
  c.fillRect(tent.x,z,wt.reach,tent.length);c.strokeRect(tent.x,z,wt.reach,tent.length)
 }
 c.lineWidth=.065;c.fillStyle='#d5dfda';c.strokeStyle='#294948';
 c.beginPath();c.roundRect(-.85,-2.56,1.7,5.15,.22);c.stroke();c.fill();
 c.fillStyle='#78918c';
 for(let s of both){c.fillRect(.416*s-.28,1.245,.56,.58);c.fillRect(s>0?.29:-.756,-2.302,.479,1.16)}
 for(let [x,z,w,d] of [[-.65,.445,1.35,.512],[-.72,-.965,1.023,.512]])c.fillRect(x,z,w,d);
 if(wt.baby){c.fillStyle='#a3562b';c.fillRect(-.684,-.79,.435,.693)}
 if(wt.table&&!wt.lower){c.fillStyle='#b28a5d';c.fillRect(-.59,-.261,.802,.522)}
 if(wt.lower)c.fillRect(-.64,-.51,.931,1.028);
 if(wt.open.slide||wt.open.hatch){c.fillStyle='#fffef9';if(wt.open.slide)c.fillRect(.8,-.4,.15,1.24);if(wt.open.hatch)c.fillRect(-.641,-2.617,1.282,.159)}
 c.translate(wt.p.x,wt.p.z);c.rotate(-wt.yaw);c.scale(22/scale,22/scale);c.fillStyle='#d75d29';c.strokeStyle='#fff';c.lineWidth=.079;
 c.beginPath();c.moveTo(0,-.52);c.lineTo(.255,.244);c.lineTo(0,.15);c.lineTo(-.255,.244);c.closePath();c.stroke();c.fill()
}
