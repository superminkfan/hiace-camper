// Нейтральная панорама для ориентира при повороте головы. Не изображает место съёмки.
function outsideWindows(){
 const pano=tex(4096,1536,(c,w,h)=>{
   const y0=h*.5;
   let sky=c.createLinearGradient(0,0,0,y0);
   sky.addColorStop(0,'#83adc9');sky.addColorStop(.68,'#b4d2e6');sky.addColorStop(1,'#faf6e9');
   c.fillStyle=sky;c.fillRect(0,0,w,h);
   for(let i=0;i<34;i++){
    const x=rand()*w,y=y0-65-rand()*260;
    for(let k=0;k<8;k++){
     let cx=x+rand()*172,cy=y+rand()*24;
     let mist=c.createRadialGradient(cx,cy,1,cx,cy,54);mist.addColorStop(0,'#fffdf362');mist.addColorStop(1,'#fffae600');
     c.save();c.translate(cx,cy);c.scale(1.7,.42);c.translate(-cx,-cy);c.fillStyle=mist;c.fillRect(cx-60,cy-60,120,120);c.restore()
    }
   }
   for(let layer=0;layer<4;layer++){
    const n=layer+1;
    const series=Array.from({length:10},(_,i)=>[Math.round(3.2*1.72**i)+n,rand()*pi*2,39*.65**i]);
    for(let u=0;u<w;u++){
      let a=u/w*2*pi;
      let height=series.reduce((v,[freq,phase,amp])=>v+amp*sin(a*freq+phase),0);
      let coast=.54+.35*cos(3*a+n*.5)+.2*sin(5*a);
      let edge=Math.min(y0,y0-(92-layer*24+height*.66)*Math.max(.08,coast)-16+n*5);
      c.fillStyle=['#beced4','#a3bac7','#849fa9','#648688'][layer];c.fillRect(u,edge,1.3,y0+1-edge);
      if(layer>1){
       let tip=(2+rand()*7)*Math.max(0,coast);
       c.fillStyle=layer===3?'#658486':'#8ba5ab';c.fillRect(u,edge-tip,1.8,tip+1)
      }
    }
   }
   let sea=c.createLinearGradient(0,y0,0,y0+87);sea.addColorStop(0,'#99bac5');sea.addColorStop(.67,'#b9d1cf');sea.addColorStop(1,'#cad7cd');
   c.fillStyle=sea;c.fillRect(0,y0,w,100);
   for(let i=0;i<6200;i++){c.fillStyle=rand()<.7?'#f8f6e86b':'#7189944b';c.fillRect(rand()*w,y0+rand()*84,2+rand()*26,rand()*1.7)}
   c.fillStyle='#ccc7b5';c.fillRect(0,y0+87,w,h/2);
   for(let i=0;i<15500;i++){
    let x=rand()*w,y=y0+83+rand()*10;
    c.fillStyle=rand()<.65?'#959876':'#d7c3a0';c.fillRect(x,y,rand()*3,rand()*-8)
   }
   // Плавный переход от передней кромки берега к стоянке позади машины.
   for(let x=0;x<w;x++){
    const a=2*pi*x/w;
    let shore=clamp((-sin(a-.27)+.56)*1.5);
    let at=y0+87-94*shore+(rand()-.5)*8;
    c.fillStyle='#b9b794';c.fillRect(x,at,1.3,112+y0-at);
    c.fillStyle='#d2cdbd';c.fillRect(x,at+11,1.3,109+y0-at);
   }
   let soil=c.createLinearGradient(0,y0+101,0,h);soil.addColorStop(0,'#c2bcae');soil.addColorStop(1,'#898b89');
   c.fillStyle=soil;c.fillRect(0,y0+106,w,h/2);
   for(let i=0;i<55000;i++){c.fillStyle=rand()<.5?'#5e534622':'#fff6e322';c.fillRect(rand()*w,y0+108+rand()*600,rand()*5,rand()*3)}
 });
 pano.wrapS=T.RepeatWrapping;
 const horizon=mesh(scene,new T.SphereGeometry(36,96,60),new T.MeshBasicMaterial({map:pano,side:T.BackSide,toneMapped:false}),0,1.58,0);
 horizon.scale.x=-1;horizon.rotation.y=.27;
 return horizon
}
let horizon;
const daylight=new T.PointLight(0xfff7e9,0,2.4,1.65);scene.add(daylight);daylight.position.set(.387,1.79,1.652);
const cabinReflection=new T.WebGLRenderTarget(512,144,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
cabinReflection.texture.colorSpace=T.SRGBColorSpace;
cabinReflection.texture.repeat.x=-1;cabinReflection.texture.offset.x=1;
const rearCamera=new T.PerspectiveCamera(24,3.55,.03,8);
rearCamera.position.set(0,1.845,1.875);rearCamera.lookAt(0,1.456,-2.16);
const mirrorMaterial=new T.MeshBasicMaterial({map:cabinReflection.texture,color:0xd9e1e2,toneMapped:false});
let lastReflection='';
function surroundings(){
 const active=mode==='seats'||inBed();
 const panorama=active&&!usingLight7();
 if(panorama&&!horizon)horizon=outsideWindows();
 if(horizon)horizon.visible=panorama;
 if(usingLight7())setWeather7();else daylight.intensity=active?.72:0;
 if(!active){
  rearMirror.material=mir;
  for(const item of sideMirrors)item.pane.material=mir;
  lastReflection='';return
 }
 if(!lastReflection){
   // Отражение борта и окружения в каждом из двух наружных зеркал.
   for(const item of sideMirrors){
    const {pane,s,mx,mz}=item;
    if(!item.target){
     item.target=new T.WebGLRenderTarget(192,272);
     item.target.texture.colorSpace=T.SRGBColorSpace;
     item.target.texture.repeat.x=-1;item.target.texture.offset.x=1;
     item.view=new T.PerspectiveCamera(54,192/272,.053,52);
     item.view.position.set(mx,1.602,mz-.105);
     item.view.lookAt(mx+1.01*s,1.08,mz-3.85);
     item.reflection=new T.MeshBasicMaterial({map:item.target.texture,color:0xd9e1eb,toneMapped:false})
    }
    pane.visible=false;renderer.setRenderTarget(item.target);renderer.render(scene,item.view);
    renderer.setRenderTarget(null);pane.visible=true;pane.material=item.reflection
   }
 }
 const key=[secondary,options.upper,options.lower,...['cab','sides','rear'].map(k=>Math.round(state[k]*5))].join();
 if(lastReflection!==key){
  lastReflection=key;
  rearMirror.visible=false;renderer.setRenderTarget(cabinReflection);renderer.render(scene,rearCamera);
  renderer.setRenderTarget(null);rearMirror.visible=true;rearMirror.material=mirrorMaterial
 }
}
