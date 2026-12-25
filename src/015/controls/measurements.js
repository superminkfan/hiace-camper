function setupPaper(exporting=false){
 const w=widthPx,h=heightPx,{cam,view}=sheet;
 const top=view==='top',wide=top||view==='side';
 const small=w<680,tiny=h<500;
 const left=exporting?0:!$('sheet6').classList.contains('mini6')&&w>=1000?310:0;
 const right=exporting?0:small?30:62,above=exporting?75:w<1000?tiny?101:130:106,below=exporting?92:tiny?81:117;
 const areaW=w-left-right,areaH=h-above-below;
 const pad=small?47:98;
 let k=Math.min(Math.max(30,areaW-pad)/(wide?5.62*van.scale.z:2.33*van.scale.x),
                Math.max(30,areaH-(tiny?41:small?60:87))/(top?2.16*van.scale.x:2.47*van.scale.y))*sheet.zoom;
 const cx=sheet.centerX=(w+left-right)/2+sheet.dx,cy=sheet.centerY=(h+above-below)/2+sheet.dy;
 sheet.scale=k;
 const mid=sheet.point.set(0,1.21*van.scale.y,.036*van.scale.z);
 cam.left=-cx/k;cam.right=(w-cx)/k;cam.top=cy/k;cam.bottom=(cy-h)/k;
 cam.position.copy(mid).addScaledVector(side6()[1],12);cam.up.copy(side6()[2]);cam.lookAt(mid);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(paper.width!==canvas.width||paper.height!==canvas.height){paper.width=canvas.width;paper.height=canvas.height}
 pen.setTransform(paper.width/w,0,0,paper.height/h,0,0);pen.clearRect(0,0,w,h)
}
function sheetXY(p){
 const q=p.clone().project(sheet.cam);
 return [(1+q.x)*widthPx/2,(1-q.y)*heightPx/2]
}
function mark6(a,b,label,color,manual=false,offset=0){
 const c=pen,[ax,ay]=a,[bx,by]=b,dist=Math.hypot(ax-bx,ay-by);
 if(dist<1){
  if(manual){pen.save();pen.fillStyle=color;pen.font='600 13px Arial';pen.fillText('⊙ '+label,ax,ay);pen.restore()}
  return
 }
 c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));
 const small=widthPx<680||heightPx<490;
 const size=small?10:12;
 c.lineWidth=manual?2.2:1.2;c.strokeStyle=color;
 c.beginPath();c.moveTo(0,offset);c.lineTo(dist,offset);
 for(const x of [0,dist]){
  if(manual){c.moveTo(x+4,0);c.arc(x,0,4,0,2*pi)}
  else{c.moveTo(x,0);c.lineTo(x,offset+(Math.sign(offset)||1)*6);
   c.moveTo(x-3,offset+4);c.lineTo(x+3,offset-4)}
 }
 c.shadowBlur=3;c.shadowColor='white';c.stroke();c.shadowBlur=0;
 c.translate(dist/2,offset);if(bx<ax)c.rotate(pi);
 c.font='600 '+size+'px -apple-system,Arial';c.textAlign='center';c.textBaseline='middle';
 const tw=c.measureText(label).width+11;
 if(dist<tw+9)c.translate(0,-12);
 c.fillStyle=manual?color:'#fffffa';c.beginPath();c.roundRect(-tw/2,-size*.84,tw,size*1.68,6);c.fill();
 c.fillStyle=manual?'white':color;c.fillText(label,0,1);c.restore()
}
function dimension6(){
 const {view,scale:k,centerX:cx,centerY:cy}=sheet;
 const small=widthPx<680||heightPx<490;
 const {x,y,z}=van.scale;
 const top=view==='top',long=top||view==='side';
 const w=long?5.2645*z:1.712*x,h=top?1.712*x:2.421*y;
 const a=cx-w*k/2,b=cx+w*k/2,c=cy-h*k/2,d=cy+h*k/2;
 const label=(v,key)=>(sheet.measure[key]?'':'≈ ')+fmt6(v*100)+' см';
 const line=(u,v,len,key,offset)=>mark6(u,v,label(len,key),measured6(key),false,offset);
 const dx=small?13:27;
 line([a,c],[b,c],w,long?'z':'x',-(top?dx*1.58:dx));
 line([a,c],[a,d],h,top?'x':'y',dx*(long?1:1.73));
 if(long){
  let l=cx+(axles[0]-.036)*z*k,r=cx+(axles[1]-.036)*z*k;
  line([l,d],[r,d],2.89*z,'z0',dx*(top?1.45:1))
 }
 if(k<76||d-c<97)return;
 const proj=(X,Y,Z)=>sheetXY(V(X*x,Y*y,Z*z));
 if(sheet.shell==='skin6')return;
 const cut=sheet.shell==='slice6'?sheet.plane.constant/van.scale[side6()[3]]:Infinity;
 if(top&&cut<.925||view==='side'&&cut<-.33||!long&&cut<0)return;
 if(top){
  if(hasTop()&&cut>=1.656){
   const half=.9855*bunk.scale.z,left=-.046-half,right=-.046+half;
   line(proj(.49,0,left),proj(.49,0,right),2*half*z,'bl',0);
   line(proj(.6965*bunk.scale.x,0,-.57),proj(-.6965*bunk.scale.x,0,-.57),1.393*bunk.scale.x*x,'bw',0)
  }else{
   for(let [xx,len,zz] of [[-.212,1.021,-.698],[.035,1.345,.683]])line(proj(xx+len/2,0,zz),proj(xx-len/2,0,zz),len*x,'',0);
   if(night.visible)line(proj(.171,0,-1.022),proj(.171,0,1.022),2.044*z,'',0);
   else if(dining.visible&&k>127&&cut>=1.192){
    const hw=.401*dining.scale.x,hd=.261*dining.scale.z;
    line(proj(-.19+hw,0,0),proj(-.19-hw,0,0),2*hw*x,'tw',0);
    line(proj(-.19+hw,0,-hd),proj(-.19+hw,0,hd),2*hd*z,'td',-16)
   }
  }
 }else if(view==='side'){
  line(proj(0,1.415,-2.015),proj(0,.5535,-2.015),.8615*y,'',0);
  if(hasTop())line(proj(0,1.76,-.046-.9855*bunk.scale.z),proj(0,1.76,-.046+.9855*bunk.scale.z),1.971*z*bunk.scale.z,'bl',-17)
 }else line(proj(0,2.381,0),proj(0,.5535,0),1.8275*y,'',0)
}
function showLine(q){return !q.view||q.view===sheet.view}
function manual6(){
 const {first:a,hover:b}=sheet;
 const pairs=sheet.lines.filter(showLine);if(a&&b)pairs.push({a,b});
 for(let q of pairs)mark6(sheetXY(q.a),sheetXY(q.b),fmt6(q.a.distanceTo(q.b)*100)+' см',blueInk,true);
 if(a){
  const [x,y]=sheetXY(a);pen.beginPath();pen.arc(x,y,5,0,pi*2);pen.fillStyle=blueInk;pen.fill()
 }
 const last=pairs.at(-1),metric=last?' · '+fmt6(last.a.distanceTo(last.b)*100)+' см':'';
 const s=sheet.geo?'на поверхности':'на листе';
 $('rulerTip').textContent=(a?'Вторая точка ':'Рулетка · Две точки ')+s+metric+(widthPx>720?'   ·   Потяните для сдвига':'')
}
function drawSheet(exporting=false){
 setupPaper(exporting);renderer.render(scene,sheet.cam);
 if($('auto6').checked)dimension6();
 manual6()
}
function sheetPick(x,y){
 const ray=new T.Raycaster();ray.setFromCamera({x:x*2/widthPx-1,y:1-y*2/heightPx},sheet.cam);
 if(!sheet.geo)return ray.ray.at(12,V());
 const candidates=[];
 van.traverseVisible(o=>{if(o.isMesh&&!(sheet.shell==='glass6'&&origMaterial.has(o)))candidates.push(o)});
 return ray.intersectObjects(candidates,false).find(q=>!renderer.clippingPlanes.length||sheet.plane.distanceToPoint(q.point)>=-1e-6)?.point
}
function tapSheet(x,y){
 let p=sheetPick(x,y);
 if(!p){$('rulerTip').textContent='Выберите видимую поверхность модели';return}
 if(!sheet.first)sheet.first=p;
 else if(sheet.first.distanceTo(p)>.0001){
  sheet.lines.push({a:sheet.first,b:p,view:sheet.geo?'':sheet.view});sheet.first=null
 }
 sheet.hover=null;drawAgain()
}
const sheetTouches=new Map();
function span6(){
 const [a,b]=[...sheetTouches.values()];return [Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]
}
paper.onpointerdown=e=>{
 paper.setPointerCapture(e.pointerId);sheetTouches.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0});
 if(sheetTouches.size>1)for(let p of sheetTouches.values())p.d=99
};
paper.onpointermove=e=>{
 const p=sheetTouches.get(e.pointerId);
 if(!p){
  if(sheet.first&&!sheet.geo){sheet.hover=sheetPick(e.clientX,e.clientY);drawAgain()}
  return
 }
 const old=sheetTouches.size===2?span6():null,dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.d+=Math.hypot(dx,dy);p.x=e.clientX;p.y=e.clientY;sheet.hover=null;
 if(old){const [dist,x,y]=span6();if(old[0]>3)zoomSheet(dist/old[0],x,y)}
 else if(p.d>5){sheet.dx+=dx;sheet.dy+=dy;drawAgain()}
};
paper.onpointerup=e=>{
 const p=sheetTouches.get(e.pointerId);sheetTouches.delete(e.pointerId);
 if(p&&p.d<=5)tapSheet(e.clientX,e.clientY)
};
paper.onlostpointercapture=paper.onpointercancel=e=>sheetTouches.delete(e.pointerId);
paper.addEventListener('wheel',e=>{e.preventDefault();zoomSheet(Math.exp(-clamp(e.deltaY*.002,-.5,.5)),e.clientX,e.clientY)},{passive:false});
$('save6').onclick=()=>{
 const output=document.createElement('canvas'),s=sheet.spec,view=side6()[0],layout=$('layout6').selectedOptions[0].text;
 const w=widthPx,h=heightPx,ratio=canvas.width/w,rows=w>780?3:w>500?2:1;
 const extra=Math.ceil(s.dims.length/rows)*24+120;
 output.width=canvas.width;output.height=Math.ceil((h+extra)*ratio);
 const c=output.getContext('2d');c.fillStyle='#f6f7f3';c.fillRect(0,0,output.width,output.height);
 // Снимок в тот же кадр, пока WebGL ещё содержит буфер цвета.
 sheet.hover=null;drawSheet(true);c.drawImage(canvas,0,0);c.drawImage(paper,0,0);drawSheet();
 c.scale(ratio,ratio);c.fillStyle='#183337';c.font='bold 17px Arial';c.fillText('Hiace 010   /   '+view,18,28);
 c.font='13px Arial';c.fillText(layout+'   ·   '+(sheet.shell==='slice6'?'Срез '+$('cut6out').textContent:$(sheet.shell).textContent),18,51,w-36);
 if(infant.visible)c.fillText('Место № 7 · Примерка. Допуск и крепления не подтверждены.',18,73,w-36);
 c.fillText('Свободный пол и объём над ним   '+s.area,18,h+5,w-36);
 s.dims.forEach(([key,v,k],i)=>{
  c.fillStyle=measured6(k);c.fillText(key+'   '+(sheet.measure[k]?'':'≈ ')+fmt6(v*100)+' см',18+(i%rows)*w/rows,h+38+Math.floor(i/rows)*24,w/rows-28)
 });
 c.fillStyle='#324845';c.fillText('Зелёный — замер, охра — по фото, серый — допущение.',18,h+extra-54,w-36);
 c.fillText('Рулетка — по модели. Перед изготовлением проверьте на машине.',18,h+extra-30,w-36);
 const link=document.createElement('a');link.download='Hiace-010-'+sheet.view+'.png';
 output.toBlob(blob=>{link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)})
};
