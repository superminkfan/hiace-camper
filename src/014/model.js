
'use strict';
const T=THREE, $=id=>document.getElementById(id),pi=Math.PI, sin=Math.sin,cos=Math.cos,abs=Math.abs,
 mix=(a,b,t)=>a+(b-a)*t,clamp=(x,l=0,h=1)=>Math.max(l,Math.min(x,h)), V=(...a)=>new T.Vector3(...a);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.028,70), canvas=$('scene');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
function group(p,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
const van=group(scene),body=group(van),roof=group(van),left=group(van),right=group(van),door=group(left),tail=group(van,0,2.31,-2.445),gate=group(tail,0,-2.31,2.445),inside=group(van),day=group(inside),night=group(inside),bunk=group(inside),awning=group(roof),canopy=group(awning,.877,2.162,-.292);
function mat(c,m=0,r=.52,opt={}){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:T.DoubleSide,...opt})}
function paint(c,m=.48,r=.28){return new T.MeshPhysicalMaterial({color:c,metalness:m,roughness:r,clearcoat:.72,clearcoatRoughness:.2,side:T.DoubleSide})}
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a}
const boxes=new Map();
function box(g,m,x,y,z,w,h,d,r=0,n=2){
 r=Math.min(w*.498,h*.498,d*.498,r);
 let id=[w,h,d,r,n].join();let geo=boxes.get(id);
 if(!geo){
 if(!r)geo=new T.BoxGeometry(w,h,d);
 else{
 let k=n*2+1;geo=new T.BoxGeometry(w,h,d,k,k,k);
 let p=geo.attributes.position,no=geo.attributes.normal,q=V(),a=V(),b=V(w/2-r,h/2-r,d/2-r),neg=b.clone().negate();
 const fn=(v,l)=>Math.sign(v)*(l*.5-r+r*(abs(v)*2/l*k-1)/(k-1));
 let uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++){
 let nx=no.getX(i),ny=no.getY(i),nz=no.getZ(i);
 q.fromBufferAttribute(p,i);q.set(fn(q.x,w),fn(q.y,h),fn(q.z,d));a.copy(q).clamp(neg,b);q.sub(a).normalize();no.setXYZ(i,q.x,q.y,q.z);q.multiplyScalar(r).add(a);p.setXYZ(i,q.x,q.y,q.z);uv.setXY(i,.5+(nx?-nx*q.z/d:nz?nz*q.x/w:q.x/w),.5+(ny?-ny*q.z/d:q.y/h))}
 } boxes.set(id,geo)}
 return mesh(g,geo,m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,axis='y',n=24,rt=r){
 let a=mesh(g,new T.CylinderGeometry(rt,r,h,n),m,x,y,z);if(axis==='x')a.rotation.z=-pi/2;if(axis==='z')a.rotation.x=pi/2;return a}
function ell(g,m,x,y,z,w,h,d){let a=mesh(g,new T.SphereGeometry(1,24,16),m,x,y,z);a.scale.set(w,h,d);return a}
function rod(g,m,a,b,r,n=10){
 const from=V(...a),to=V(...b),mid=from.clone().lerp(to,.5),len=to.sub(from).length(),o=cyl(g,m,...mid.toArray(),r,len,'y',n);o.quaternion.setFromUnitVectors(V(0,1,0),to.normalize());return o}
function line(g,m,ps,r=.004,smooth=false,closed=false){
 let points=ps.map(p=>V(...p)),path;
 if(smooth)path=new T.CatmullRomCurve3(points,closed);
 else{path=new T.CurvePath();if(closed)points.push(points[0]);for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(points[i-1],points[i]))}
 return mesh(g,new T.TubeGeometry(path,Math.max(14,ps.length*(smooth?5:3)),r,7,closed),m)
}
function ring(g,m,x,y,z,r,t,ax='z',s=48){let a=mesh(g,new T.TorusGeometry(r,t,8,s),m,x,y,z);if(ax==='x')a.rotation.y=pi/2;if(ax==='y')a.rotation.x=pi/2;return a}
function grid(g,m,n,k,f,flip=false){
 let pos=[],uv=[],idx=[];
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){let u=i/n,v=j/k;
 pos.push(...f(u,v,i,j));uv.push(u,v);let a=i+(n+1)*j,b=a+n+1;
 if(i<n&&j<k)idx.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]))}
 let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return mesh(g,geo,m)}
function smoothRect(g,m,f,w,h,rad,nu=18,nv=14){
 let r=Math.min(rad,w*.499,h*.499);
 return grid(g,m,nu,nv,(u,v)=>{let y=h*(.5-.5*cos(v*pi)),b=Math.max(0,Math.abs(y-h/2)-h/2+r),cut=r-Math.sqrt(Math.max(0,r*r-b*b));return f(mix(cut/w,1-cut/w,u),y/h)})}
function label(g,s,x,y,z,w,h,rotation=0,col='#ecece9',font='bold',back=''){
 let map=tex(768,144,(c,W,H)=>{if(back){c.fillStyle=back;c.fillRect(0,0,W,H)}
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=font+' 112px Arial';c.scale((W-14)/c.measureText(s).width,1);c.fillText(s,c.measureText(s).width*.51,H*.54)});
 let m=mat(0xffffff,.15,.46,{map,transparent:true,side:T.FrontSide,depthWrite:false,alphaTest:.16}),o=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=rotation;return o}
function interp(t,pts){if(t<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++){let [b,y]=pts[i],[a,x]=pts[i-1];if(t<=b)return mix(x,y,(t-a)/(b-a))}return pts.at(-1)[1]}
let seed=897;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const silver=paint(0xacbdbc,.59,.31),green=paint(0x10262c,.52,.245),bumper=paint(0x0e1d24,.45,.26),gasket=mat(0x171c22,.07,.45),dark=mat(0x0b1115,.04,.57),trim=mat(0x283039,.26,.45),seam=mat(0x293f47,.22,.46),rubber=mat(0x141618,0,.81),steel=mat(0x849097,.68,.32),alu=mat(0xd7d9d5,.56,.32),chrome=mat(0xdbe0e6,.91,.16),polish=mat(0xe4e5e3,.83,.225),red=paint(0xa0131c,.29,.26),wine=paint(0x5c1521),orange=paint(0xf19a3a),white=mat(0xe3e5e2,.16,.37),grey=mat(0x93989b,.05,.79),liner=mat(0x96948f,0,.83);
function glass(col,opacity){let m=mat(col,.38,.16,{transparent:true,opacity,depthWrite:false,envMapIntensity:.365});m.forceSinglePass=true;return m}
const tint=glass(0x101f2a,.957),wind=glass(0x1b3444,.568),shade=glass(0x0b1c34,.87),mir=mat(0xbac7d2,.94,.085);
function studio(){
 const w=512,h=256,data=new Float32Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let a=(i/w-.5)*2*pi,b=(j/h-.5)*pi,x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b);
 let base=.096+.44*clamp(y*2.7)+.139*clamp(-y*3);
 const panel=(d,t,l)=>clamp((l-abs(d))/t+.5);
 let glow=(panel(y-.29,.1,.235)*panel(z,.22,.76)*3.1+panel(y-.69,.05,.09)*panel(x,.05,.53)*3.6+panel(y-.02,.022,.021)*panel(z,.2,.62)*1.5+panel(y-.85,.08,.096)*panel(z,.05,.6)*3.6+panel(x+.57,.04,.09)*panel(y-.21,.15,.44)*(z>0?4:1)+panel(z+.73,.04,.036)*panel(y-.28,.16,.45)*2);
 let t=(j*w+i)*4;data[t]=base*.955+glow;data[t+1]=base+glow;data[t+2]=base*1.07+glow*1.035;data[t+3]=1}
 const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
 let pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(env).texture;pm.dispose();env.dispose();
 let key=new T.DirectionalLight(0xfff4e3,1.86);key.position.set(4,8,3);scene.add(key);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);
 Object.assign(key.shadow.camera,{left:-6.6,right:6.6,top:6.6,bottom:-6.6,near:.3,far:21});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00019;key.shadow.normalBias=.007;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 let rim=new T.DirectionalLight(0xd8eaff,1.07);rim.position.set(-5,4,-3);scene.add(rim);
 const hemi=new T.HemisphereLight(0xf4f8ff,0xd2c7b9,.365);scene.add(hemi);
 return {key,rim,hemi}
}
const rig7=studio();
function contact(g,x,y,z,w,d,a,spread=.14){
 let t=tex(256,512,(c,W,H)=>{c.filter='blur('+(W*spread*.46)+'px)';c.fillStyle='black';c.beginPath();c.roundRect(W*spread,H*spread*.69,W*(1-2*spread),H*(1-1.38*spread),W*.15);c.fill()});
 let obj=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:t,color:0x15191a,transparent:true,opacity:a,depthWrite:false}),x,y,z);obj.rotation.x=-pi/2;obj.renderOrder=-2;return obj}
contact(scene,-.23,0,-.24,4.76,8.15,.22,.21);contact(scene,-.035,.001,-.04,2.7,6.11,.41,.162);contact(scene,0,.002,0,1.96,5.25,.56,.119);

// Профили кузова. Перед машины направлен по +Z, левый борт по +X.
const rearPost=group(van);
const underArch=new T.MeshBasicMaterial({color:0x101419,side:T.DoubleSide});
const YB=1.015, sill=1.296, rail=1.99,axles=[-1.355,1.535],both=[-1,1];
const width=y=>interp(y,[[.28,.801],[.34,.83],[.57,.854],[.64,.856],[.95,.85],[1.015,.854],[1.04,.854],[1.29,.847],[1.35,.845],[1.94,.788],[1.99,.779],[2.12,.743],[2.26,.674],[2.31,.623],[2.36,.52],[2.4,.33],[2.422,0]]);
const nose=y=>interp(y,[[.28,2.486],[.64,2.555],[.81,2.536],[1.015,2.515],[1.135,2.476],[1.303,2.396],[1.435,2.319],[1.94,1.975],[1.99,1.934],[2.07,1.849],[2.17,1.71],[2.25,1.547],[2.31,1.37],[2.36,1.15],[2.39,.92],[2.422,.71]]);
const endZ=y=>interp(y,[[.3,-2.486],[.7,-2.518],[1.25,-2.515],[1.92,-2.48],[2.16,-2.447],[2.31,-2.416],[2.36,-2.364],[2.4,-2.26],[2.422,-2.09]]);
const start=y=>endZ(y)+.107,finish=y=>nose(y)-.205;
function bow(x,y){let w=width(y),f=abs(x)/w;if(f<=.76)return .046*(f/.76)**2;let d=(f-.76)/.24;return .046+.159*(1-Math.sqrt(Math.max(0,1-d*d)))}
// Маска выступает под лобовым стеклом, сходя на нет у боковой кромки.
function frontZ(x,y){
 let bulge=interp(y,[[.5,0],[.688,.038],[.77,.061],[.88,.068],[1.015,.057],[1.11,.043],[1.245,.014],[1.313,0]]);
 return nose(y)-bow(x,y)+bulge*(1-Math.pow(clamp(abs(x)/width(y)),8))
}
function backZ(x,y){let f=clamp(abs(x)/width(y));return endZ(y)+.014*f*f+.093*(1-Math.sqrt(1-clamp((f-.872)/.128)**2))}
const edge=(s,z,y,d=0)=>[s*(width(y)+d),y,z];
function panel(g,m,s,z0,z1,lo,hi,d=0,n=2){
 return grid(g,m,n,Math.max(3,Math.ceil((hi-lo)*22)),(u,v)=>{let y=mix(lo,hi,v),a=typeof z0==='function'?z0(y):z0,b=typeof z1==='function'?z1(y):z1;return edge(s,mix(a,b,u),y,d)},s>0)}
function curveSide(g,m,s,ps,r=.004,d=.004,smooth=false){return line(g,m,ps.map(([z,y])=>edge(s,z,y,d)),r,smooth)}
function band(g,s,z0,z1,hi=1.296,bt=.32){
 for(let [a,b,c] of [[bt,.582,green],[.582,.67,bumper],[.67,YB,green],[YB,hi,silver]])if(b>a)panel(a<.67&&g!==door?body:g,c,s,z0,z1,a,b);
 if(bt<.63){let low=g===door?door:body;panel(low,polish,s,z0,z1,.632,.649,.006);panel(low,gasket,s,z0,z1,.583,.594,.003)}
 panel(g,seam,s,z0,z1,YB-.007,YB,.001)
}
function windowSide(g,s,z0,z1,y0,y1,split=true,glassMat=tint,r=.063){
 let w=z1-z0,h=y1-y0;
 function pane(m,inset,d){
 let radius=r-inset,w1=w-inset*2,h1=h-inset*2;
 smoothRect(g,m,(u,v)=>edge(s,z0+inset+u*w1,y0+inset+v*h1,d),w1,h1,radius)}
 function rim(m,lo,hi,d){grid(g,m,48,1,(u,v)=>{
 let k=mix(lo,hi,v),R=r-k,i=Math.floor(u*4)%4,t=(u*4%1),a=pi*.5*(i+Math.min(t*12/11,1)),nz=[1,0,0,1][i],ny=[1,1,0,0][i];
 return edge(s,z0+r+(w-2*r)*nz+R*cos(a),y0+r+(h-2*r)*ny+R*sin(a),d)})}
 for(let i of both)for(let j of both)grid(g,silver,10,1,(u,v)=>edge(s,(i<0?z0:z1)-i*r*(1-cos(u*pi/2)),(j<0?y0:y1)-j*r*(1-mix(sin(u*pi/2),1,v))));
 rim(gasket,0,.026,.004);rim(steel,.006,.010,.007);pane(glassMat,.021,.006);
 if(split){let z=z0+w*.518;panel(g,gasket,s,z-.011,z+.011,y0+.018,y1-.018,.01);panel(g,seam,s,z-.012,z-.008,y0+.018,y1-.018,.013);
 box(g,gasket,s*.832,(y1+y0)/2,z0+.053,.027,.063,.017,.007)}
}
function sideWindows(g,s,a,b,spans){
 panel(g,silver,s,a,b,1.938,rail);
 let p=a;
 for(let [l,r,split,radius] of spans){
 panel(g,silver,s,p,l,sill,1.938);windowSide(g,s,l,r,sill,1.938,split,tint,radius);p=r}
 panel(g,silver,s,p,b,sill,1.938);
}
// Поворот относительно петли без пересчёта исходных координат панелей.
const movable=[], cabDoors={}, lockers={};
function swivel(parent,x,z){
 const pivot=group(parent,x,0,z),skin=group(pivot,-x,0,-z);
 movable.push(pivot);return skin
}
for(let s of both){
 const wing=cabDoors[s]=swivel(s===1?left:right,s*.836,2.139);
 let g=body,wall=s===1?left:right;
 for(let z of axles){
 let rr=.427,top=.38;
 grid(z>0?wing:wall,green,52,9,(u,v)=>{let a=pi*(1-u),y=mix(top+rr*sin(a),YB,v);return edge(s,z+rr*cos(a),y)},s>0);
 panel(z>0?wing:wall,silver,s,z-rr,z+rr,YB,sill);
 let arc=(r,d,t)=>{let a=pi*(1-t),y=top+r*sin(a);return edge(s,z+r*cos(a),y,d)};
 grid(g,green,54,10,(u,v)=>arc(rr+.036*v,.006+.012*sin(pi*v),u));
 grid(g,dark,54,2,(u,v)=>arc(rr,-v*.255,u));
 grid(body,dark,46,1,(u,v)=>[s*.577,.366+v*(.012+rr*sin(pi*u)),z-cos(pi*u)*rr]);
 box(body,dark,s*.588,.58,z,.04,.418,.809,.013);
 grid(body,underArch,54,1,(u,v)=>{let a=u*pi;return [s*(.624+v*.214),.361+.438*sin(a),z+.434*cos(a)]});
 grid(body,underArch,54,1,(u,v)=>[s*.777,.421+v*(.375+.432*sin(pi*u)-.421),z+.424*cos(pi*u)]);
 for(let k of both)box(g,rubber,s*.712,.349,z+k*rr,.21,.076,.018);
 if(s<0||z>0)curveSide(wall,trim,s,[[z-.427,YB-.004],[z+.427,YB-.004]],.002);
 for(let k of both){let a=z+k*.425,b=z+k*.35;
 curveSide(g,polish,s,[[a,.641],[b,.641]],.007,.008)}
 box(g,rubber,s*.736,.283,z-.404,.212,.25,.031,.013).rotation.x=.095;
 }
 g=wall;band(g,s,start,-1.782);
 band(g,s,-.928,-.479);
 panel(body,green,s,1.962,finish,.415,.582);panel(body,bumper,s,1.962,finish,.582,.67);
 panel(g,green,s,1.962,finish,.67,.81);panel(body,polish,s,1.962,finish,.632,.649,.006);
 panel(wing,green,s,1.962,2.14,.81,YB);panel(wing,silver,s,1.962,2.14,YB,sill);
 panel(g,green,s,2.14,finish,.81,YB);panel(g,silver,s,2.14,finish,YB,sill);
 let section=s===1?door:g;
 band(section,s,-.479,.885);
 panel(body,green,s,.885,1.108,.32,.582);panel(body,bumper,s,.885,1.108,.582,.67);
 panel(g,green,s,.885,1.108,.67,.824);panel(body,polish,s,.885,1.108,.632,.649,.006);
 for(let [part,a,b] of [[g,.885,.99],[wing,.99,1.108]]){
  panel(part,green,s,a,b,.824,YB);panel(part,silver,s,a,b,YB,sill)
 }
 // Боковая дверь, неподвижная форточка и отдельное заднее стекло
 if(s===1){
 sideWindows(g,s,start,-.479,[[-2.295,-.852,true],[-.795,-.57,false,.061]]);
 sideWindows(door,s,-.479,.885,[[-.422,.834,true]]);
 for(let z of [-.479,.885])curveSide(door,gasket,s,[[z,.32],[z,.58],[z,1.02],[z,sill],[z,1.934],[z,rail]],.004,.003);
 box(door,gasket,.853,1.146,.686,.018,.191,.079,.009);box(door,trim,.865,1.146,.693,.022,.158,.029,.009);
 box(g,gasket,.855,1.06,-1.275,.017,.065,1.59,.008);box(g,steel,.865,1.068,-1.275,.009,.012,1.56);
 box(body,trim,.762,.342,.21,.19,.075,1.395,.018);box(body,alu,.802,.387,.21,.089,.017,1.353,.005);
 box(body,liner,.683,.46,.212,.044,.162,1.325,.012);box(body,steel,.714,.55,.204,.059,.022,1.32,.006);
 for(let z of [-.46,.864])box(g,trim,.754,1.17,z,.061,1.58,.025,.01);
 }else{
 sideWindows(g,s,start,.885,[[-2.295,-.7,true],[-.637,.789,true]]);
 curveSide(g,seam,s,[[-.673,.328],[-.673,.64],[-.673,1.324],[-.673,1.99]],.0025,.0015);
 box(g,seam,-.849,1.06,-1.269,.009,.058,1.34,.004);box(g,silver,-.855,1.057,-1.269,.009,.05,1.332,.003);
 for(let i=0;i<5;i++)box(g,gasket,-.849,1.06+i*.022,.928,.015,.013,.067,.004)
 }
 panel(g,silver,s,.885,finish,1.938,rail);
 const a=y=>.986+(y-1.3)*.06,b=y=>2.145-(y-1.30)*.66;
 panel(g,silver,s,.885,a,sill,1.938);panel(g,silver,s,b,finish,sill,1.938);
 g=wing;
 let fn=(u,v,d)=>{let y=mix(sill,1.938,v);return edge(s,mix(a(y),b(y),u),y,d)};
 for(let i of both)for(let j of both)grid(g,silver,14,1,(u,v)=>fn((i<0?0:1)-i*.09*(1-cos(u*pi/2)),(j<0?0:1)-j*.13*(1-mix(sin(u*pi/2),1,v)),.0002));
 let cabedge=(u,v,d)=>{let k=Math.max(0,.085-Math.min(v,1-v)*.642),delta=.085-Math.sqrt(Math.max(0,.085**2-k*k));return fn(mix(delta,1-delta,u),v,d)};
 for(let side of both){
 grid(g,gasket,6,36,(u,v)=>cabedge(side<0?u*.03:1-u*.03,v,.005));
 grid(g,gasket,18,4,(u,v)=>cabedge(u,side<0?v*.041:1-v*.041,.005))}
 grid(g,wind,14,32,(u,v)=>cabedge(.026+.948*u,.039+.922*v,.006));
 grid(g,shade,16,6,(u,v)=>cabedge(u,.823+.173*v,.013+.012*(1-v)));
 curveSide(g,gasket,s,[[1.25,.78],[1.15,.85],[.984,1.03],[.962,1.296],[.975,1.59],[.997,1.94],[1.025,1.985]],.0036,.003,true);
 curveSide(g,gasket,s,[[2.267,.426],[2.292,.959],[2.243,1.285],[2.094,1.583],[1.811,1.963]],.003,.002);
 box(g,gasket,s*.851,1.169,1.053,.014,.063,.137,.007);box(g,trim,s*.862,1.18,1.055,.019,.027,.12,.008);
 box(body,bumper,s*.769,.398,2.132,.134,.086,.341,.017);box(body,trim,s*.818,.345,2.135,.143,.068,.343,.023);box(body,alu,s*.846,.318,2.137,.095,.013,.324,.005);
 for(let i=0;i<3;i++)box(body,dark,s*(.869-i*.022),.38,2.14,.011,.007,.28,.002);
 g=wall;
 for(let i=0;i<6;i++)box(g,trim,s*(width(1.46+i*.019)+.012),1.46+i*.019,-2.308,.017,.012,.066,.005);
 curveSide(g,gasket,s,[[start(rail),rail],[.9,rail],[finish(rail),rail]],.011,.008);
 if(s<0)label(g,'FULL TIME   4WD',-.851,.526,.035,.61,.077,-pi/2,'#ced4cd','italic bold');
 // Упоры относятся только к левому борту. Их оси заданы вместе со стойками ниже.
}
// Свод крыши и передняя панель
let levels=[1.99,2.032,2.07,2.12,2.17,2.21,2.25,2.26,2.29,2.31,2.34,2.36,2.375,2.39,2.4,2.41,2.417,2.421];
function rw(y){return y<2.31?width(y):.623*Math.sqrt(Math.max(.001,(2.422-y)/.112))*(1+.115*(y-2.31)/.112)}
function roofPoint(y,s,u){
 let w=rw(y),rf=Math.min(.205,w*.35),rb=Math.min(.107,w*.2);
 return [s*w,y,mix(endZ(y)+rb,nose(y)-rf,u)]}
for(let s of both){
 grid(roof,silver,18,levels.length-1,(u,v,i,j)=>roofPoint(levels[j],s,u),s>0);
 line(roof,silver,[roofPoint(2.089,s,.015),roofPoint(2.089,s,.953)],.004);
}
function topFace(g,front,ys){
 grid(g,silver,60,ys.length-1,(u,v,i,j)=>{let y=ys[j],x=sin(pi*(u-.5)),w=rw(y);
 let offset=front?bow(x*width(y),y)*Math.min(1,w*.35/.205):(backZ(x*width(y),y)-endZ(y))*Math.min(1,w*.2/.107);
 return [x*w,y,front?nose(y)-offset:endZ(y)+offset]},!front)}
topFace(roof,true,levels);topFace(roof,false,levels.filter(y=>y>=2.31));
grid(roof,silver,16,2,(u,v)=>[rw(2.421)*(2*u-1),2.421,mix(endZ(2.421),nose(2.421),v)]);
function frontSheet(g,m,y0,y1,offs=0){
 grid(g,m,72,Math.max(3,Math.ceil((y1-y0)*23)),(u,v)=>{let y=mix(y0,y1,v),x=width(y)*sin((u-.5)*pi);return [x,y,frontZ(x,y)+offs]})}
frontSheet(body,bumper,.314,.694);frontSheet(body,green,.694,YB);frontSheet(body,silver,YB,1.313);frontSheet(body,silver,1.965,rail);
function screenPoint(u,v,d=0){let y=mix(1.313,1.965,v),k=Math.max(0,.069-Math.min(v,1-v)*.652),w=width(y)-.092+Math.sqrt(Math.max(0,.069**2-k*k)),x=(2*u-1)*w;
 return [x,y,frontZ(x,y)+d]}
grid(body,wind,42,38,(u,v)=>screenPoint(.012+.976*u,.018+v*.964,.002));
grid(body,shade,42,8,(u,v)=>screenPoint(u,.795+.2*v,.006));
for(let s of both){
 grid(body,silver,16,48,(u,v)=>{let [x,y]=screenPoint(s<0?0:1,v);x=mix(x,width(y)*s,sin(u*pi/2));return [x,y,frontZ(x,y)]});
 grid(body,gasket,4,42,(u,v)=>screenPoint(s<0?u*.013:1-u*.013,v,.005));
 grid(body,gasket,42,2,(u,v)=>screenPoint(u,s<0?v*.02:1-v*.02,.004));
}

// Облицовка, оптика, эмблемы и зеркала
function emblem(g,x,y,z,scale=1){
 const q=group(g,x,y,z);q.scale.setScalar(scale);
 for(let [w,h,dy,r] of [[.055,.035,0,.005],[.014,.033,0,.0036],[.038,.014,.014,.0036]]){
 let p=[];for(let i=0;i<36;i++){let a=2*pi*i/36;p.push([w*cos(a),h*sin(a)+dy,0])}line(q,chrome,p,r,false,true)}}
function lens(col){
 const t=tex(512,194,(c,W,H)=>{let l=c.createLinearGradient(0,0,0,H);['#667077','#f4f3df','#acb4b1','#676e73','#d7dcd9','#fdf8e3','#798283'].forEach((a,i)=>l.addColorStop(i/6,a));c.fillStyle=l;c.fillRect(0,0,W,H);
 for(let i=0;i<3;i++){let x=W*(.25+i*.36),y=H*.57;let k=c.createRadialGradient(x,y,1,x,y,97);k.addColorStop(0,'#fffae9');k.addColorStop(.24,'#c7c7b9');k.addColorStop(.63,'#fffff566');k.addColorStop(1,'#78787300');c.fillStyle=k;c.fillRect(0,0,W,H)}
 for(let i=0;i<W;i+=6){c.fillStyle='#2c353f4a';c.fillRect(i,0,2,H);c.fillStyle='#ffffff84';c.fillRect(i+2,0,2,H)}
 for(let i=0;i<H;i+=5){c.fillStyle='#ffffff48';c.fillRect(0,i,W,1)}});
 return mat(col,.4,.24,{map:t})}
let headlight=lens(0xfff6df),clearLens=lens(0xdce5ee),flash=lens(0xff913e);
function frontPatch(m,w,h,fn,r=.018){return smoothRect(body,m,(u,v)=>{let [x,y,d]=fn(u,v);return [x,y,frontZ(x,y)+d]},w,h,r,32,14)}
for(let [pad,d,m] of [[.019,.009,gasket],[.013,.014,chrome],[0,.02,dark]])frontPatch(m,.798+pad*2,.193+pad*2,(u,v)=>[(u*2-1)*(.365+.045*v+pad),.781+v*(.193+2*pad)-pad,d],.028);
for(let i=0;i<14;i++){let x=(i-6.5)*.052;box(body,trim,x,.878,frontZ(x,.878)+.023,.008,.18,.012)}
for(let i=0;i<6;i++){let y=.796+i*.032;frontPatch(i===5?chrome:polish,.824,.012,(u,v)=>[(2*u-1)*(.368+i*.008),y+.011*v,.038],.003)}
ell(body,gasket,0,.879,frontZ(0,.879)+.037,.058,.039,.013);emblem(body,0,.879,frontZ(0,.879)+.054);
function lip(m,y,h,extra){grid(body,m,78,3,(u,v)=>{let a=pi*(u-.5),x=(.855+extra)*sin(a),z=2.65+extra-.127*(x/.88)**2-.17*(1-Math.sqrt(1-clamp((abs(x)-.672)/(.183+extra))**2));return[x,y+v*h,z]})}
lip(bumper,.303,.386,.004);lip(green,.623,.086,.013);lip(polish,.635,.016,.018);lip(gasket,.578,.013,.012);lip(green,.31,.05,.01);
const sideMirrors=[];
for(let s of both){
 grid(body,bumper,5,14,(u,v)=>[s*(.859+.003*sin(v*pi)),.304+v*.39,mix(2.257,2.359,u)],s>0);
 grid(body,green,56,4,(u,v)=>{let x=.863*sin((u-.5)*pi);return [x,.688+.047*v,mix(2.655-.127*(x/.88)**2-.17*(1-Math.sqrt(1-clamp((abs(x)-.672)/.19)**2)),frontZ(x,.735),v)]});
 function light(m,p,d,b,t,start,end,rad){
  frontPatch(m,end-start,t-b,(u,v)=>{
   let y=mix(b-p,t+p,v),x=mix(start-p+.038*v+.021*v**5,end+p,u);
   return [s*x,y,d+.009*sin(u*pi)*sin(v*pi)]
  },rad)
 }
 light(gasket,.009,.006,.724,1.007,.39,.837,.025);
 light(polish,.005,.012,.732,1.001,.394,.836,.021);
 light(headlight,0,.019,.797,.996,.411,.833,.02);
 frontPatch(clearLens,.44,.066,(u,v)=>[s*mix(.389+.019*v,.834,u),.731+.059*v,.022],.015);
 frontPatch(flash,.096,.037,(u,v)=>[s*(.727+.093*u),.743+.035*v,.025],.011);
 const rib=[];for(let i=0;i<13;i++){let t=i/12,y=mix(.795,.999,t),x=.679+.018*t;rib.push([s*x,y,frontZ(x,y)+.02+.009*sin(pi*t)])}
 line(body,steel,rib,.003);
 const bumperZ=x=>2.657-.127*(x/.88)**2;
 smoothRect(body,dark,(u,v)=>{let x=s*mix(.072,.662+.021*v,u);return [x,.38+.173*v,bumperZ(x)]},.6,.173,.033);
 for(let i=0;i<7;i++){
  let x=s*(.255+i*.044);
  box(body,gasket,x,.467,bumperZ(x)+.002,.007,.157,.007,.002)
 }
 grid(body,green,28,2,(u,v)=>{let x=s*(.249+.308*u);return [x,.465+.015*v,bumperZ(x)+.011]});
 let fog=group(body,s*.584,.476,bumperZ(.584)+.003);fog.rotation.y=s*.192;
 box(fog,gasket,0,0,0,.144,.139,.04,.019);box(fog,steel,0,0,.014,.123,.114,.019,.008);box(fog,headlight,0,0,.023,.109,.099,.014,.007);
 let w=s<0?-.32:.407;
 let arm=[w-.268,1.307,frontZ(w-.268,1.307)+.026];
 cyl(body,gasket,...arm,.024,.024,'z');
 line(body,gasket,[arm,[w-.21,1.334,frontZ(w-.21,1.334)+.038],[w+.023,1.403,frontZ(w+.023,1.403)+.045]],.009);
 let bp=[];for(let i=0;i<13;i++){let x=w-.32+i*.052,y=1.374+i*.0048;bp.push([x,y,frontZ(x,y)+.036])}
 line(body,dark,bp,.009,true);
 // наружные зеркала с разной длиной кронштейна
 let mx=s>0?1.012:-.976,mz=s>0?2.36:2.085;
 let mount=[s*.832,1.342,2.176];ell(body,trim,...mount,.046,.069,.061);
 if(s>0){
 line(body,trim,[mount,[.925,1.345,2.305],[.925,1.774,2.305],[.947,1.801,2.33],[1.028,1.801,2.34],[1.03,1.715,2.35]],.013);
 let b=group(body,.927,1.402,2.424);b.rotation.x=-.31;b.rotation.y=-.44;ell(b,gasket,0,0,0,.103,.098,.039);ell(b,mir,0,0,-.013,.091,.088,.032);
 }else line(body,trim,[mount,[-.939,1.369,2.08],[-.961,1.503,2.073]],.021);
 let a=group(body,mx,1.602,mz);a.rotation.y=-s*.29;
 box(a,gasket,0,0,0,.193,.269,.102,.039,4);box(a,chrome,0,0,.012,.196,.269,.09,.04,4);box(a,mir,0,0,-.051,.174,.244,.017,.007);
 const pane=mesh(a,new T.PlaneGeometry(.164,.232),mir,0,0,-.0602);
 pane.rotation.y=pi;sideMirrors.push({pane,s,mx,mz});
}
function plate(g,y,z,rot){
 let a=group(g,0,y,z);a.rotation.y=rot;
 box(a,dark,0,0,0,.546,.144,.03,.01);box(a,white,0,0,.018,.516,.117,.013,.006);label(a,'HIACE',0,-.002,.027,.275,.083,0,'#1a292b','italic 700');
 for(let s of both)cyl(a,steel,s*.228,0,.029,.006,.006,'z')}
plate(body,.462,2.678,0);
// Задний проём и дверь на верхних петлях
function rear(m,lo,hi,d=0){grid(gate,m,34,10,(u,v)=>{let y=mix(lo,hi,v),x=(u*2-1)*(.723-clamp(y-1.715)*.25);return [x,y,backZ(x,y)-d]},true)}
rear(bumper,.437,.965);rear(silver,.965,1.262);rear(silver,1.96,2.31);
// Одна закруглённая линза с внутренними секциями и общей тёмной рамкой.
const tailGlass=tex(256,640,(c,W,H)=>{
 let grad=c.createLinearGradient(0,0,0,H);
 for(let [v,col] of [[0,'#2d2424'],[.041,'#7c7271'],[.155,'#ab9a8b'],[.232,'#766356'],[.252,'#2d2627'],[.26,'#230f13'],[.284,'#86191e'],[.361,'#ad1c2a'],[.399,'#7c0b1c'],[.418,'#430b0f'],[.434,'#a38585'],[.454,'#341d1a'],[.488,'#5d0c19'],[.639,'#8d101b'],[.667,'#65101c'],[.689,'#bd0c1d'],[.804,'#db1e29'],[.897,'#c21520'],[.938,'#8a1018'],[1,'#510a0a']])grad.addColorStop(v,col);
 c.fillStyle=grad;c.fillRect(0,0,W,H);
 const reflection=c.createRadialGradient(65,99,4,65,99,54);
 reflection.addColorStop(0,'#ffb9799c');reflection.addColorStop(1,'#f5a65700');c.fillStyle=reflection;c.fillRect(0,0,W,178);
 for(let i=0;i<H;i+=5){c.fillStyle='#ffdad41e';c.fillRect(0,i,W,1)}
 for(let i=0;i<W;i+=6){c.fillStyle='#0c02051e';c.fillRect(i,0,1,H)}
});
const tailLens=mat(0xffffff,.12,.224,{map:tailGlass,envMapIntensity:.39});
function rearGlass(u,v,k=0){let y=mix(1.262,1.96,v),x=(u*2-1)*(.67-.064*v-.04*Math.pow(2*v-1,12));return [x,y,backZ(x,y)-k]}
grid(gate,tint,28,26,(u,v)=>rearGlass(u,v,.003),true);
for(let s of both){
 grid(gate,silver,4,36,(u,v)=>{let [x,y]=rearGlass(s>0?1:0,v);x=mix(x,s*(.723-clamp(y-1.715)*.25),u);return [x,y,backZ(x,y)]});
 grid(gate,gasket,3,36,(u,v)=>rearGlass(s<0?u*.019:1-u*.019,v,.007));
 grid(gate,gasket,34,2,(u,v)=>rearGlass(u,s<0?v*.03:1-v*.03,.007));
 grid(rearPost,silver,16,34,(u,v)=>{let y=.952+v*1.358,x=mix(.723-clamp(y-1.715)*.25,width(y),sin(u*pi/2))*s;return [x,y,backZ(x,y)]});
 box(body,green,s*.773,.608,-2.433,.143,.534,.142,.028);
 box(body,green,s*.78,.523,-2.445,.154,.144,.151,.02);
 box(body,gasket,s*.784,.799,-2.451,.151,.441,.16,.039,5);
 for(let [material,offset,pad] of [[gasket,0,0],[tailLens,.003,.009]]){
  smoothRect(body,material,(u,v)=>{
   let t=pad+(1-2*pad)*u,angle=clamp((t-.447)/.34)*pi/2;
   let x=.71+.102*Math.min(1,t/.447)+(.052+offset)*sin(angle);
   let z=-2.482-(.053+offset)*cos(angle)+Math.max(0,t-.787)*.49;
   return [s*x,.578+.439*v+(1-2*v)*pad,z]
  },.3,.44,.035,50,24)
 }
 cyl(body,gasket,s*.791,.53,-2.526,.012,.012,'z');
}
for(let i=0;i<15;i++){let y=1.312+i*.041;line(gate,trim,[[.598,y,endZ(y)-.005],[-.598,y,endZ(y)-.005]],.0007)}
box(body,bumper,0,.359,-2.491,1.688,.211,.211,.063,5);box(body,gasket,0,.454,-2.531,1.473,.026,.101,.01);
box(gate,wine,0,.791,-2.52,1.427,.294,.047,.015);box(gate,red,0,.711,-2.524,1.415,.126,.05,.012);
for(let i=0;i<5;i++)box(gate,wine,0,.681+i*.015,-2.549,1.383,.002,.003);
box(gate,chrome,0,.828,-2.545,1.426,.009,.014,.003);box(gate,gasket,0,.725,-2.55,.615,.208,.05,.02);plate(gate,.727,-2.586,pi);
label(gate,'SUPER CUSTOM',.53,.877,-2.549,.279,.039,pi);label(gate,'HIACE',-.604,.877,-2.549,.169,.045,pi,'#ecebed','italic bold');
label(gate,'4WD',.571,.602,-2.529,.176,.065,pi,'#c9cece','italic bold');label(gate,'FULL TIME',.57,.563,-2.53,.169,.025,pi);
label(gate,'3.0D',-.59,1.004,-2.523,.122,.043,pi,'#283235');label(gate,'TURBO',-.59,.974,-2.523,.126,.026,pi,'#283235');
emblem(gate,0,1.121,-2.532,.93);
cyl(gate,gasket,.14,1.25,-2.544,.024,.037,'z');
line(gate,dark,[[.14,1.25,-2.548],[-.047,1.341,-2.561],[-.23,1.345,-2.555]],.011);box(gate,gasket,-.221,1.35,-2.551,.53,.019,.024,.007);
ell(gate,gasket,.361,2.019,-2.476,.052,.04,.027);line(gate,trim,[[.36,2.02,-2.487],[.36,2.039,-2.56],[.36,1.952,-2.705]],.014,true);
let reverseMirror=group(gate,.36,1.932,-2.718);reverseMirror.rotation.x=-.59;ell(reverseMirror,gasket,0,0,0,.119,.099,.034);ell(reverseMirror,mir,0,0,.019,.113,.091,.021);
for(let s of both)box(gate,trim,s*.681,.916,-2.459,.046,.846,.044,.015);

// Ходовая часть и колёса
const running10=group(body),wheels10=[];
box(running10,dark,0,.389,0,1.21,.233,4.54,.052);
box(running10,dark,0,.471,0,1.535,.098,4.88,.028);
cyl(running10,steel,-.576,.246,-2.283,.048,.677,'z');cyl(running10,dark,-.576,.246,-2.623,.041,.002,'z');
const tire=mat(0x191b1d,.015,.78);
let tread=tex(384,1024,(c,w,h)=>{
 c.fillStyle='#414345';c.fillRect(0,0,w,h);
 for(let j=0;j<52;j++)for(let i=0;i<6;i++){
 let x=i*64,y=20*j+10*(i%2);c.fillStyle='#212226';c.fillRect(x,y,5,21);c.beginPath();c.moveTo(x,y);c.lineTo(x+65,y+(i<3?10:-10));c.lineWidth=4;c.strokeStyle='#16171a';c.stroke()
 }});
let tm=mat(0xe4e4e6,0,.81,{map:tread,bumpMap:tread,bumpScale:.0018});
for(let z of axles){
 cyl(running10,dark,0,.346,z,.061,1.54,'x');ell(running10,dark,0,.339,z,.175,.109,.138);
 for(let s of both){
 let g=group(running10,s*.719,.341,z);if(s<0)g.rotation.y=pi;wheels10.push(g);
 contact(scene,s*.729,.003,z,.458,.855,.61,.205);contact(scene,s*.729,.004,z,.325,.553,.82,.16);
 const profile=[[.194,-.083],[.218,-.105],[.276,-.111],[.302,-.11],[.324,-.104],[.336,-.09],[.344,-.076],[.345,.076],[.336,.09],[.324,.104],[.302,.11],[.28,.113],[.22,.107],[.2,.091],[.19,.079],[.19,-.079],[.194,-.083]];
 grid(g,tire,72,profile.length-1,(u,v,i,j)=>{let [r,x]=profile[j];return [x,r*cos(u*2*pi),r*sin(u*2*pi)]});
 grid(g,tm,5,96,(u,v)=>[mix(-.089,.089,u),(.346-.006*(2*u-1)**6)*cos(v*pi*2),(.346-.006*(2*u-1)**6)*sin(v*pi*2)]);
 for(let r of [.226,.235,.29,.298,.307])ring(g,rubber,.111,0,0,r,.002,'x',56);
 cyl(g,trim,0,0,0,.204,.137,'x',48);cyl(g,dark,.076,0,0,.183,.036,'x',48);cyl(g,steel,.086,0,0,.123,.022,'x',40);
 ring(g,alu,.099,0,0,.196,.012,'x');ring(g,polish,.11,0,0,.193,.004,'x');ring(g,steel,.092,0,0,.182,.009,'x');
 cyl(g,alu,.105,0,0,.088,.034,'x',36);cyl(g,gasket,.123,0,0,.053,.032,'x',16);cyl(g,trim,.142,0,0,.042,.022,'x',16);
 for(let i=0;i<6;i++){
 let h=group(g);h.rotation.x=(i+.5)*pi/3;
 box(h,alu,.104,.129,0,.034,.137,.052,.013).rotation.z=.082;
 box(h,polish,.119,.133,0,.004,.099,.037,.002).rotation.z=.082;
 cyl(h,trim,.124,.066,0,.014,.013,'x',10);cyl(h,chrome,.134,.066,0,.01,.015,'x',6)}
 }}
for(const wheel of wheels10)batch(wheel,[]);
batch(running10,wheels10);
// Кассета вдоль Z и вылет полотна по X — независимые размеры, в метрах.
const tent={length:3.15,z:-.39,x:.882,y:2.16,max:2.5,drop:.29,anchors:[-1.884,.96]};
canopy.position.set(tent.x,tent.y,tent.z);
box(awning,alu,.793,2.164,tent.z,.136,.152,tent.length,.04,4);
box(awning,white,.847,2.17,tent.z,.068,.122,tent.length-.012,.025);
box(awning,steel,.882,2.127,tent.z,.007,.009,tent.length-.096,.002);
label(awning,'OMNISTOR',.884,2.175,tent.z+tent.length/2-.301,.291,.055,pi/2,'#696f73','italic 700');
let cloth=tex(256,128,(c,w,h)=>{c.fillStyle='#dedfd5';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=64){c.fillStyle='#7db8b1';c.fillRect(i,0,31,h);c.fillStyle='#517586';c.fillRect(i+35,0,4,h);c.fillStyle='#b8cacf';c.fillRect(i+41,0,12,h)}});
cloth.wrapS=T.RepeatWrapping;cloth.repeat.x=3;
grid(canopy,mat(0xe0e3db,0,.75,{map:cloth}),6,20,(u,v)=>[v,-tent.drop*v-.022*sin(pi*v),(u-.5)*(tent.length-.11)]);
const endBar=group(van),stays=group(van),sticks=[];
box(endBar,alu,0,0,0,.072,.077,tent.length-.055,.019);
box(endBar,white,.03,.004,0,.018,.056,tent.length-.084,.008);
const clipPlastic=mat(0xe0d5b9,.085,.58);
for(let s of both){
 const z=tent.anchors[s>0?1:0],pocket=group(left,.857,.547,z);
 box(pocket,clipPlastic,.002,0,0,.023,.078,.057,.006);
 box(pocket,gasket,.015,.002,0,.01,.039,.037,.004);
 for(let k of both){
  cyl(pocket,steel,.016,.027*k,0,.004,.01,'x',10);
  box(pocket,clipPlastic,.02,.004,.021*k,.027,.039,.008,.003)}
 const socket=V(.88,.552,z),railZ=s*(tent.length/2-.099);
 cyl(pocket,steel,.023,.005,0,.006,.052,'z');
 box(endBar,steel,0,-.031,railZ,.041,.045,.066,.007);
 cyl(endBar,trim,0,-.042,railZ,.014,.078,'z');
 const post=group(van),lower=cyl(post,alu,0,0,0,.015,1,'y',12),upper=cyl(post,polish,0,0,0,.012,1,'y',12);
 const joint=cyl(post,trim,0,0,0,.018,.044),pin=ell(post,steel,0,0,0,.014,.014,.014);
 const sole=group(post);box(sole,gasket,0,.006,0,.115,.012,.08,.005);box(sole,alu,0,.016,0,.098,.013,.067,.004);
 const footShadow=contact(scene,0,.005,0,.29,.26,.56,.18);
 const arm1=cyl(post,alu,0,0,0,.016,1),arm2=cyl(post,alu,0,0,0,.015,1),elbow=ell(post,steel,0,0,0,.023,.021,.022);
 const a=cyl(stays,trim,0,0,0,.014,1),b=cyl(stays,chrome,0,0,0,.009,1);
 sticks.push({s,socket,railZ,post,lower,upper,joint,pin,sole,footShadow,arm1,arm2,elbow,a,b})
}
function adjust(o,from,to){let d=to.clone().sub(from);o.position.copy(from).lerp(to,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
function unfold(t,reach,ground,slide=t){
 door.position.z=-1.195*clamp((slide-.155)/.845);door.position.x=.139*clamp(slide/.155);
 tail.rotation.x=1.542*t;stays.visible=t>.003&&tail.visible;
 const open=reach>.012&&roof.visible,drop=tent.drop*reach/tent.max;
 canopy.visible=endBar.visible=open;canopy.scale.set(Math.max(.001,reach),Math.max(.001,reach/tent.max),1);
 endBar.position.set(tent.x+reach,tent.y-drop,tent.z);
 awningShadow.visible=open;awningShadow.material.opacity=.155*reach/tent.max;
 awningShadow.position.x=tent.x+.46*reach;awningShadow.scale.x=.45+.55*reach/tent.max;
 for(let k of sticks){
  let {s,socket,railZ,post,lower,upper,joint,pin,sole,footShadow,arm1,arm2,elbow,a,b}=k;
  const tip=endBar.position.clone().add(V(0,-.042,railZ));
  const foot=ground?V(tip.x,.022,tip.z):socket.clone();
  post.visible=open;sole.visible=ground;sole.position.set(foot.x,0,foot.z);
  footShadow.visible=ground&&open;footShadow.position.set(foot.x,.005,foot.z);
  pin.position.copy(foot);joint.position.copy(foot).lerp(tip,.51);
  adjust(lower,foot,joint.position);adjust(upper,joint.position,tip);joint.quaternion.copy(lower.quaternion);
  const hinge=V(.861,2.108,tip.z);
  const length=1.285,side=Math.sqrt(Math.max(0,length**2-hinge.distanceToSquared(tip)/4));
  elbow.position.copy(hinge).lerp(tip,.5);elbow.position.z-=s*side;
  adjust(arm1,hinge,elbow.position);adjust(arm2,elbow.position,tip);
  const top=V(s*.667,-.9,-.045).applyAxisAngle(V(1,0,0),tail.rotation.x).add(tail.position);
  const bottom=V(s*.69,1.101,-2.406),mid=bottom.clone().lerp(top,.58);
  adjust(a,bottom,mid);adjust(b,mid,top);
 }
}

// Салон. Материалы дерева и ткани с мелким рисунком
function grain(base,planks=false){
 const map=tex(512,512,(c,w,h)=>{
 c.fillStyle=base;c.fillRect(0,0,w,h);
 for(let i=0;i<3800;i++){
 let y=rand()*h,x=rand()*w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+65,y+rand()*6-3,x+rand()*w*.65,y);c.strokeStyle=rand()<.52?'#37180113':'#fcdb9f13';c.lineWidth=.2+rand()*1.5;c.stroke()}
 if(planks){for(let i=0;i<16;i++){let y=i*32;c.fillStyle='#391d1144';c.fillRect(0,y,w,1.3);let u=rand()*200;for(let j=0;j<3;j++)c.fillRect(u+j*180,y,1,32)}}});
 return mat(0xffffff,.025,planks?.64: .42,{map})}
let oak=grain('#91532c'),walnut=grain('#642813'),floorM=grain('#713e26',true),maple=grain('#a26036'),brass=mat(0xc7a16b,.65,.29),bowl=mat(0xb77b52,.48,.27),upholstery=mat(0x665f55,0,.92),cab=mat(0x687078,0,.91),edgeSeat=mat(0x253342,0,.85),drape=mat(0x8494a2,0,.88),nightTV=mat(0x10191d,.25,.23);
const tweed=tex(512,512,(c,w,h)=>{
 c.fillStyle='#284253';c.fillRect(0,0,w,h);
 for(let i=0;i<95;i++){
  c.beginPath();let x=rand()*w,y=rand()*h;c.moveTo(x,y);c.lineTo(x+rand()*185,y-rand()*54);c.lineTo(x+rand()*88,y+rand()*160);
  c.fillStyle=['#82969c32','#1427376b','#15273786','#8aa39e38','#50637b70','#b9553234'][i%6];c.fill()}
 for(let i=0;i<41000;i++){c.fillStyle=rand()>.42?'#0c182147':'#f0f3db38';c.fillRect(rand()*w,rand()*h,rand()*2.2,rand()*4)}
});
const fabric=mat(0xb9c6cd,0,.92,{map:tweed,bumpMap:tweed,bumpScale:.0012});
box(inside,floorM,0,.524,-.023,1.534,.059,4.809,.014);
box(inside,polish,0,.535,-2.419,1.477,.032,.077,.009);
box(inside,trim,0,.597,1.605,1.513,.105,1.141,.03);
for(let s of both){
 let g=s===1?left:right;
 box(inside,underArch,s*.704,.574,-1.355,.129,.428,.765,.052);
 box(inside,cab,s*.649,.707,1.534,.245,.238,.808,.071);
 for(let [a,b] of (s===1?[[-2.405,-.511],[.903,.99]]:[[-2.405,.99]])){
  box(g,liner,s*.8,1.05,(a+b)*.5,.063,.475,b-a,.017);
  box(g,trim,s*.796,1.28,(a+b)*.5,.069,.043,b-a,.014);
  box(g,grey,s*.784,1.294,(a+b)*.5,.029,.015,b-a,.006);
 }
 g=cabDoors[s];
 box(g,grey,s*.759,1.053,1.495,.056,.099,.411,.025);box(g,trim,s*.719,1.094,1.497,.033,.036,.331,.012);
}
// Шторки с общей шкалой 0…1, но разными карнизами и ограничителями.
const tracks=[],draperyRoots=[];
const curtainFabric=mat(0x6a7e93,.015,.88),hemFabric=mat(0x536779,0,.81);
const curtainLimits={sides:0,cab:0,rear:0};
function track(parent,name,zone,at,a,b,yTop,bottom,pleats,tied=.124){
 const frame=group(parent);frame.name=name;draperyRoots.push(frame);
 const lo=at(a,yTop,0),hi=at(b,yTop,0);
 rod(frame,alu,lo,hi,.008);
 for(let side of [-1,1]){
  const anchor=side<0?a:b;
  const full=(b-a)/2;
  const center=(a+b)*.5;
  const cols=pleats*8,rows=12;
  const cloth=grid(frame,curtainFabric,cols,rows,()=>[0,0,0]);
  const hem=grid(frame,hemFabric,cols,1,()=>[0,0,0]);
  const band=grid(frame,grey,cols,1,()=>[0,0,0]);
  const rings=Array.from({length:pleats+1},()=>ell(frame,polish,0,0,0,.006,.011,.006));
  for(let o of [cloth,hem,band]){
    o.frustumCulled=false;o.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  }
  let previous=-1;
  function fit(f){
   if(f===previous)return;
   previous=f;
   const width=mix(Math.min(tied,full*.42),full,f);
   function point(u,v,depth=0){
    const cinch=(1-f)**3*Math.exp(-((v-.41)**2)/.042);
    const x=anchor-side*width*u*(1-.63*cinch);
    const wave=sin(pleats*2*pi*u)*(.0085+.0045*f)*(1-.55*cinch);
    const y=mix(typeof bottom==='function'?bottom(x):bottom,yTop-.007,v);
    return at(x,y,wave+depth)
   }
   for(let [surf,n,interval,d] of [[cloth,rows,v=>v,0],[hem,1,v=>v*.018,.0018],[band,1,v=>.39+v*.049,.0036]]){
    const geo=surf.geometry,attr=geo.attributes.position;
    for(let j=0;j<=n;j++)for(let i=0;i<=cols;i++){
      attr.setXYZ(j*(cols+1)+i,...point(i/cols,interval(j/n),d))
    }
    attr.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
   }
   band.visible=f<.065;
   rings.forEach((r,i)=>r.position.set(...at(anchor-side*width*i/pleats,yTop,0)));
  }
  fit(0);
  tracks.push({name,zone,frame,at,side,anchor,center,cloth,band,hem,fit})
 }
}
const sideTrack=s=>(z,y,d)=>[s*(.752-d),y,z];
track(right,'Правое заднее окно','sides',sideTrack(-1),-2.317,-.682,1.935,z=>1.311+.112*clamp((-1.348-z)/.156),13);
track(right,'Правое среднее окно','sides',sideTrack(-1),-.668,.811,1.935,1.311,12);
track(door,'Сдвижная дверь','sides',sideTrack(1),-.435,.841,1.935,1.313,11,.106);
track(left,'Левое заднее окно','sides',sideTrack(1),-2.314,-.549,1.935,z=>1.307+.113*clamp((-1.15-z)/.1),14);
track(gate,'Задняя дверь','rear',(x,y,d)=>[x,y,-2.433+d],-.654,.654,1.955,1.279,12,.145);
track(inside,'Перегородка за кабиной','cab',(x,y,d)=>[x,y,1.086-d],-.702,.702,1.884,.68,13,.102);
function placeCurtains(values){
 for(let tr of tracks)tr.fit(values[tr.zone])
}

box(door,liner,.792,.969,.197,.057,.639,1.317,.024);
box(gate,trim,0,.887,-2.459,1.36,.636,.045,.02);
box(gate,steel,0,1.084,-2.426,.202,.064,.03,.008);box(gate,gasket,0,1.085,-2.405,.153,.031,.023,.006);
// Плафон и решётка вентиляции находятся на внутренней стороне пятой двери.
const sand=mat(0xc8b486,.26,.38);
const fixture=group(gate,.196,2.087,-2.403);
box(gate,trim,.081,2.089,-2.417,.764,.217,.024,.011);
const lensLight=mat(0xebd2a3,.08,.47,{emissive:0xffb95d,emissiveIntensity:.42});
cyl(fixture,brass,0,0,.01,.093,.027,'z',56);
ring(fixture,polish,0,0,.033,.081,.006);
ell(fixture,lensLight,0,0,.034,.073,.073,.028);
for(let i=1;i<=5;i++)ring(fixture,brass,0,0,.035+.026*Math.sqrt(1-(i/6)**2),i*.011,.0012);
cyl(fixture,dark,.161,0,.012,.062,.025,'z',40);
ring(fixture,sand,.161,0,.029,.063,.006);
for(let i=-5;i<=5;i++)box(fixture,sand,.161,.01*i,.03,2*Math.sqrt(.0036-(.01*i)**2),.004,.007);
const lampGlow=new T.PointLight(0xffcf8f,.31,1.4,1.6);fixture.add(lampGlow);lampGlow.position.z=.099;
// Кабина. Все размеры в метрах. Спереди +Z, правый руль у -X.
// Подголовники исключены из объединения сеток, чтобы можно было оглянуться с места.
const seatHeads=[],frontX=.423;
const graphite=mat(0x323640,.07,.63),padBlack=mat(0x252a30,.04,.65),dashRim=mat(0x42474e,.09,.48);
const hardKeys=mat(0x191d21,.11,.44),crevice=mat(0x090d12,.025,.75),leather=mat(0x393e43,.04,.59);
const vinylNoise=tex(256,256,(c,w,h)=>{
 let px=c.createImageData(w,h);
 for(let i=0;i<px.data.length;i+=4){let n=110+rand()*92;px.data.set([n,n,n,255],i)}c.putImageData(px,0,0)
});
vinylNoise.wrapS=vinylNoise.wrapT=T.RepeatWrapping;vinylNoise.repeat.set(3,3);
for(const m of [graphite,padBlack,leather,dashRim]){
 m.bumpMap=vinylNoise;m.bumpScale=.00062
}
const grayWeave=tex(384,384,(c,w,h)=>{
 c.fillStyle='#94989f';c.fillRect(0,0,w,h);
 for(let i=-w;i<=w*2;i+=6){
   c.fillStyle=i%12?'#252a3536':'#f3f5ff20';c.fillRect(i,0,1.5,h);
   c.beginPath();c.moveTo(i,0);c.lineTo(i-w,h);c.lineWidth=i%24?.9:2.4;c.strokeStyle='#30384a65';c.stroke()
 }
 for(let i=0;i<30000;i++){c.fillStyle=rand()<.5?'#1e254046':'#f2f0f345';c.fillRect(rand()*w,rand()*h,1.2,2)}
});
grayWeave.wrapS=grayWeave.wrapT=T.RepeatWrapping;grayWeave.repeat.set(2.4,2.4);
const seatCloth=mat(0xd1d2d3,0,.91,{map:grayWeave,bumpMap:grayWeave,bumpScale:.0012});
const seatSide=mat(0xa9abb4,0,.94,{map:grayWeave}),piping=mat(0x535760,0,.8);
const woodDash=grain('#71351f');woodDash.roughness=.168;woodDash.metalness=.17;
woodDash.map.wrapS=woodDash.map.wrapT=T.RepeatWrapping;woodDash.map.repeat.set(2.1,2.4);
const warmMetal=mat(0xf6dfa9,.74,.205);
function dialFace(g,texture,x,y,z,w,h,lit=false){
 const m=lit?new T.MeshBasicMaterial({map:texture,toneMapped:false}):mat(0xffffff,.13,.43,{map:texture});
 const face=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z);
 face.rotation.y=pi;return face
}
function dashScreen(g,x,y,z,w,h,draw,lit=false){
 return dialFace(g,tex(1024,Math.round(1024*h/w),draw),x,y,z,w,h,lit)
}
// Низкая полка бардачка, мягкий верх, глубокий карман перед пассажиром.
const fascia=group(inside);
box(fascia,graphite,0,1.035,2.204,1.53,.407,.274,.067,5);
box(fascia,graphite,.42,1.117,2.125,.696,.329,.28,.044,5);
box(fascia,graphite,0,1.245,2.146,1.518,.117,.258,.049,4);
box(fascia,graphite,.405,1.258,2.025,.703,.109,.13,.049,5);
box(fascia,graphite,-.655,1.15,2.115,.212,.274,.287,.045);
box(fascia,graphite,.403,.944,2.13,.669,.23,.27,.05);
box(fascia,padBlack,.425,.957,1.991,.542,.166,.024,.011);
box(fascia,dashRim,.425,.957,1.98,.528,.152,.025,.012);
box(fascia,hardKeys,.438,.998,1.963,.122,.034,.014,.006);
box(fascia,graphite,.438,1,1.955,.110,.019,.01,.004);
box(fascia,padBlack,.397,1.304,2.147,.47,.008,.163,.004);
box(fascia,crevice,.397,1.308,2.147,.441,.003,.138,.001);
for(let s of both){
 box(fascia,graphite,.397+s*.238,1.31,2.147,.028,.034,.194,.013);
 box(fascia,graphite,.397,1.31,2.147+s*.088,.469,.036,.025,.012);
 for(let j=0;j<4;j++)box(fascia,hardKeys,s*(.684+.01*j),1.304,2.144,.005,.009,.096,.002);
 box(fascia,padBlack,s*.29,1.302,2.244,.409,.008,.027,.004);
 for(let j=0;j<15;j++)box(fascia,graphite,s*(.1+.027*j),1.306,2.244,.003,.005,.027)
}
function vent(x,y,z,w,h){
 box(fascia,padBlack,x,y,z,w+.014,h+.017,.033,.014,4);
 box(fascia,crevice,x,y,z-.016,w,h,.015,.007);
 for(let i=-2;i<=2;i++)box(fascia,dashRim,x,y+i*h*.178,z-.025,w-.004,.003,.016,.001).rotation.x=.142;
 for(let i=-2;i<=2;i++)box(fascia,graphite,x+i*w*.179,y,z-.022,.003,h-.003,.009,.001);
 box(fascia,steel,x-.013,y,z-.034,.023,.005,.007,.002)
}
vent(.622,1.206,1.975,.136,.064);vent(-.667,1.218,1.97,.115,.061);
for(let s of both){
 box(fascia,hardKeys,s*.718,1.144,1.968,.023,.062,.015,.006);
 box(fascia,dashRim,s*.718,1.142,1.957,.014,.031,.011,.003)
}
// Щиток под единым скруглённым козырьком.
box(fascia,graphite,-.266,1.176,2.112,.839,.319,.279,.061,6);
box(fascia,padBlack,-.277,1.206,2.021,.759,.227,.139,.043,5);
// Скруглённый край козырька приборов.
const hoodSection=cornerLoop(.829,.146,.069).map(([x,y])=>new T.Vector2(x,y));
const hood=slab(fascia,graphite,new T.Shape(hoodSection),.27,.013);
hood.position.set(-.263,1.265,1.955);
box(fascia,graphite,-.267,1.222,2.116,.799,.239,.226,.069,5);

box(fascia,crevice,-.39,1.208,1.955,.409,.177,.054,.025,5);
box(fascia,hardKeys,-.391,1.21,1.937,.393,.148,.029,.014);
const gaugeTex=tex(1440,528,(c,W,H)=>{
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a0c11');g.addColorStop(1,'#20242a');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
 function write(txt,x,y,fs,col='#f4edcb',weight=500){c.font=weight+' '+fs+'px Arial';c.fillStyle=col;c.fillText(txt,x,y)}
 function stroke(a,b,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 function dial(x,y,r,n,ticks,scale,title,value){
  let angle=p=>pi*(.845+1.31*p),pt=(p,d)=>[x+cos(angle(p))*d,y+sin(angle(p))*d];
  for(let i=0;i<=n*ticks;i++){
    let f=i/(n*ticks),major=!(i%ticks),warn=n===6&&f>.71;
    stroke(pt(f,r),pt(f,r-(major?24:13)),warn?'#d55841':'#e9ebc6',major?7:4);
    if(major)write(String(i/ticks*scale),...pt(f,r-52),n===6?32:29,'#f3f0d9',600)
  }
  write(title,x,y+64,20);stroke(pt(value,-24),pt(value,r-11),'#f8cb70',7);
  c.beginPath();c.arc(x,y,18,0,2*pi);c.fillStyle='#343638';c.fill();
 }
 dial(728,281,194,9,4,20,'km/h',0);dial(1164,286,179,6,5,1,'×1000 r/min',0);
 for(let k=0;k<2;k++){
  let x=190+k*149,y=273;
  let pt=(f,r)=>[x+r*cos(pi*(.691+.618*f)),y+r*sin(pi*(.691+.618*f))];
  c.beginPath();c.arc(x,y,91,.691*pi,1.309*pi);c.strokeStyle='#d5daaa';c.lineWidth=4;c.stroke();
  for(let j=0;j<=4;j++)stroke(pt(j/4,90),pt(j/4,77),j===4&&k?'#d75b45':'#dde0c4',5);
  write(k?'H':'F',x-24,y-94,26);write(k?'C':'E',x-24,y+94,26);
  write(k?'TEMP':'FUEL',x-15,y,15);stroke([x,y+22],pt(k?.16:.62,83),'#f8c573',5)
 }
 for(let i=0;i<6;i++)write('L2DNRP'[i],105+i*53,419,25,i===5?'#92dfad':'#9daba9',600);
 c.fillStyle='#696d54';c.fillRect(648,390,166,35);write('TRIP     0.0',731,409,23,'#20261e',600);
 for(let i=0;i<2;i++){c.fillStyle='#283039';c.fillRect(524+i*324,34,64,18)}
});
dialFace(fascia,gaugeTex,-.389,1.208,1.9206,.377,.138,true);
box(fascia,padBlack,-.388,1.127,1.945,.425,.024,.099,.009);
for(let x of [-.61,-.178])box(fascia,padBlack,x,1.211,1.957,.026,.153,.102,.012);
for(let i=0;i<3;i++){
 let x=-.699+.045*i;
 box(fascia,hardKeys,x,1.091,1.959,.042,.071,.02,.006);
 box(fascia,dashRim,x,1.091,1.95,.037,.063,.01,.004);
}
cyl(fascia,padBlack,-.66,1.092,1.935,.018,.024,'z');
cyl(fascia,steel,-.66,1.092,1.92,.012,.008,'z');
// Центральный блок с дефлекторами, механическими регуляторами и экраном.
box(fascia,padBlack,-.005,1.116,2.01,.337,.398,.156,.037,5);
box(fascia,graphite,-.002,1.109,1.939,.32,.346,.052,.022,4);
vent(.079,1.247,1.928,.109,.054);vent(-.045,1.247,1.928,.109,.054);
box(fascia,hardKeys,-.128,1.247,1.915,.04,.063,.024,.006);
box(fascia,wine,-.128,1.249,1.902,.032,.044,.013,.006);
label(fascia,'△',-.128,1.25,1.894,.021,.022,pi,'#ffb4a1');
box(fascia,hardKeys,.015,1.161,1.912,.261,.078,.025,.008);
dashScreen(fascia,.015,1.162,1.897,.25,.065,(c,w,h)=>{
 c.fillStyle='#1f2429';c.fillRect(0,0,w,h);c.fillStyle='#b9c3c6';c.font='500 33px Arial';
 c.fillText('OFF     LO     •     •     HI',35,50);c.fillText('A/C',842,50);
 for(let j=0;j<2;j++){
  c.fillStyle='#0c0f13';c.fillRect(34,70+127*j,767,22);
  for(let i=0;i<17;i++){c.fillStyle=j?i<9?'#5197c6':'#cb5b4b':'#9daeb4';c.fillRect(36+i*46,106+45*j,40,9)}
 }
 c.fillStyle='#b9c3c6';c.fillText('COOL',38,250);c.fillText('HOT',718,250)
});
for(let i of both){
 box(fascia,dashRim,.062-i*.04,1.161+i*.015,1.892,.023,.014,.021,.003);
 box(fascia,alu,.062-i*.04,1.161+i*.015,1.881,.019,.002,.003);
 box(fascia,graphite,-.086,1.161+i*.016,1.892,.038,.024,.01,.003)
}
box(fascia,hardKeys,.04,1.041,1.907,.215,.137,.037,.014);
box(fascia,crevice,.04,1.041,1.889,.204,.123,.02,.007);
dashScreen(fascia,.034,1.046,1.877,.166,.096,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w*.5,h);g.addColorStop(0,'#425361');g.addColorStop(.51,'#222c38');g.addColorStop(.52,'#17202a');g.addColorStop(1,'#161b25');c.fillStyle=g;c.fillRect(0,0,w,h)
});
for(let i=0;i<6;i++)box(fascia,steel,.096-.024*i,.984,1.877,.018,.005,.007,.0015);
cyl(fascia,alu,.129,1.023,1.874,.01,.011,'z');
cyl(fascia,hardKeys,.129,1.023,1.868,.008,.007,'z');
for(let i=0;i<2;i++){
 box(fascia,padBlack,-.109,1.006+i*.076,1.906,.074,.061,.029,.006);
 box(fascia,crevice,-.109,1.007+i*.076,1.89,.062,.039,.013,.004)
}
label(fascia,'A/C',-.086,1.178,1.885,.022,.011,pi);
label(fascia,'REAR',-.11,1.083,1.88,.04,.012,pi);
// Руль с обтянутой ступицей. Положение спиц воспроизводит поворот руля на фото 35.
const column=group(inside,-.410,1.151,1.798);column.rotation.x=.457;
cyl(column,graphite,0,0,.104,.067,.185,'z',36,.055);
cyl(column,hardKeys,0,0,.034,.064,.043,'z',36);
for(let s of both){
 rod(column,padBlack,[s*.033,.008,.075],[s*.213,.044,.058],.009);
 rod(column,hardKeys,[s*.157,.033,.062],[s*.223,.047,.057],.014);
 for(let i=0;i<5;i++)cyl(column,i===0?grey:graphite,s*(.184+.007*i),.04+i*.001,.059,.0146,.002,'x')
}
const wheel=group(column);wheel.rotation.z=-.49;
ring(wheel,leather,0,0,0,.183,.0175,'z',96);
ring(wheel,padBlack,0,0,.011,.171,.0024,'z',96);
for(let s of both){
 let grip=box(wheel,leather,s*.141,.027,.005,.089,.056,.046,.021,5);grip.rotation.z=s*.189;
 let spoke=box(wheel,leather,s*.082,-.113,.006,.127,.052,.045,.02,5);spoke.rotation.z=-s*.994;
 ell(wheel,leather,s*.174,.044,.001,.02,.033,.018)
}
function horn(m,w,h,d,r){
 const path=new T.Shape(cornerLoop(w,h,r).map(([x,y])=>new T.Vector2(x*(1+.58*y),y)));
 const cap=slab(wheel,m,path,d,.008);cap.position.set(0,-.004,.003-d)
}
horn(padBlack,.166,.196,.035,.057);
horn(leather,.162,.192,.042,.054);
horn(dashRim,.129,.15,.051,.041);
for(let [w,h,dy,r] of [[.026,.017,0,.0019],[.006,.016,0,.0016],[.019,.007,.006,.0014]]){
 let p=[];for(let i=0;i<44;i++){let a=2*pi*i/44;p.push([w*cos(a),h*sin(a)+dy,-.057])}
 line(wheel,graphite,p,r,false,true)
}
for(let s of both){
 box(fascia,padBlack,s*.41,.659,2.127,.539,.044,.347,.02);
 for(let i=-5;i<=5;i++)box(fascia,graphite,s*.41+i*.034,.683,2.126,.018,.006,.266,.003);
}
for(let s of both){
 let p=group(fascia,-.398+.083*s,.793,2.101);p.rotation.x=.347;
 box(p,hardKeys,0,0,0,s<0?.045:.084,s<0?.112:.063,.019,.008);
 for(let i=-2;i<=2;i++)box(p,dashRim,0,i*(s<0?.02:.011),-.012,s<0?.039:.078,.004,.004,.001);
 rod(p,graphite,[0,0,.01],[.018,.149,.108],.012)
}
// Двухъярусный JDM-столик от Toyota Crown. Хромированные канты, стойки и сквозные отверстия.
const crown=group(inside,.476,1.101,1.871);
function deckPiece(shape,surface,y,t,r=.002){
 const o=slab(crown,surface,shape,t,r);o.rotation.x=-pi/2;o.position.y=y;
 if(shape===baseTray){o.scale.x=.918;o.position.x=-.026}
 const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.51,uv.getY(i)*3.1+2.42);return o
}
const baseTray=new T.Shape();
baseTray.moveTo(-.318,.038);baseTray.lineTo(-.318,-.048);baseTray.quadraticCurveTo(-.318,-.083,-.274,-.083);
baseTray.lineTo(.28,-.083);baseTray.quadraticCurveTo(.324,-.083,.324,-.047);baseTray.lineTo(.324,.031);
baseTray.quadraticCurveTo(.323,.07,.29,.07);baseTray.lineTo(.06,.07);
baseTray.bezierCurveTo(.011,.07,.024,.094,-.054,.094);baseTray.lineTo(-.263,.094);
baseTray.quadraticCurveTo(-.318,.094,-.318,.038);
for(const [m,y,t] of [[padBlack,-.023,.008],[polish,-.016,.005],[hardKeys,-.011,.003],[chrome,-.008,.005],[woodDash,-.003,.005]])
 deckPiece(baseTray,m,y,t,.0011);
const trayTop=new T.Shape();
trayTop.moveTo(-.318,.037);trayTop.quadraticCurveTo(-.318,.092,-.261,.092);trayTop.lineTo(-.079,.092);
trayTop.bezierCurveTo(-.009,.092,.002,.056,.002,.011);trayTop.quadraticCurveTo(.002,-.066,-.06,-.066);
trayTop.lineTo(-.275,-.066);trayTop.quadraticCurveTo(-.318,-.066,-.318,-.018);trayTop.closePath();
const cupXs=[-.075,-.194];
for(let x of cupXs){let hole=new T.Path();hole.absarc(x,.012,.044,0,pi*2,true);trayTop.holes.push(hole)}
const slit=new T.Path(cornerLoop(.036,.077,.007).map(([x,y])=>new T.Vector2(x-.277,y+.012)));trayTop.holes.push(slit);
for(let [m,y,t] of [[chrome,.049,.004],[hardKeys,.053,.005],[polish,.058,.005],[woodDash,.063,.004]])
 deckPiece(trayTop,m,y,t,.0009);
for(let x of [-.298,-.028])for(let z of [-.051,.039]){
 cyl(crown,warmMetal,x,.026,z,.006,.049);
 for(let y of [.006,.046])cyl(crown,chrome,x,y,z,.009,.006)
}
for(let x of cupXs){
 cyl(crown,leather,x,.004,-.012,.041,.002,'y',52);
 ring(crown,warmMetal,x,.067,-.012,.043,.004,'y',64);
 ring(crown,warmMetal,x,.05,-.012,.042,.002,'y',64);
 grid(crown,chrome,64,1,(u,v)=>[x+.04*cos(2*pi*u),.05+v*.016,-.012+.04*sin(2*pi*u)])
}
line(crown,polish,cornerLoop(.037,.079,.008).map(([x,z])=>[x-.277,.068,-.012+z]),.002);
for(const [shape,y,d] of [[baseTray,.002,.0016],[trayTop,.067,.002]]){
 let pts=shape.getPoints(32).map(p=>[shape===baseTray?.918*p.x-.026:p.x,y,-p.y]);
 line(crown,warmMetal,pts,d,false,true)
}
for(let x of [-.225,.211]){
 rod(crown,steel,[x,-.018,-.015],[x,-.071,.002],.008);
 rod(crown,steel,[x,-.071,.002],[x,-.157,.129],.007);
 box(crown,padBlack,x,-.036,.092,.03,.024,.135,.005)
}
// Центральный тоннель, ниша и рычаг АКПП.
const tunnel=group(inside);
box(tunnel,graphite,0,.74,1.612,.291,.242,.846,.049,4);
box(tunnel,padBlack,0,.813,1.814,.265,.132,.376,.04);
box(tunnel,graphite,.008,.875,1.968,.268,.203,.158,.028);
box(tunnel,hardKeys,.018,.878,1.884,.194,.062,.024,.011);
box(tunnel,graphite,.018,.884,1.866,.175,.038,.023,.009);
box(tunnel,steel,0,.878,1.771,.245,.023,.207,.011,4);
box(tunnel,hardKeys,0,.886,1.77,.221,.016,.192,.007);
box(tunnel,crevice,-.033,.894,1.778,.028,.007,.164,.003);
for(let i=0;i<6;i++) {
 let z=1.837-i*.025;
 box(tunnel,i===0?mat(0x5ca789,0,.6):graphite,-.079,.896,z,.021,.005,.022,.002);
 let txt=label(tunnel,'PRND2L'[i],-.079,.899,z,.009,.014,pi);txt.rotation.order='YXZ';txt.rotation.x=-pi/2
}
rod(tunnel,chrome,[-.034,.89,1.835],[-.034,1.008,1.801],.009);
box(tunnel,dashRim,-.034,1.032,1.796,.047,.085,.055,.022,5).rotation.x=-.19;
box(tunnel,leather,-.034,1.065,1.794,.079,.046,.062,.021,5);
cyl(tunnel,hardKeys,-.076,1.061,1.797,.012,.013,'x');
box(tunnel,graphite,.002,.859,1.398,.284,.132,.439,.023);
box(tunnel,crevice,.002,.925,1.551,.231,.009,.112,.004);
for(let s of both)box(tunnel,dashRim,.002+.123*s,.929,1.553,.021,.028,.149,.009);
box(tunnel,polish,.002,.925,1.322,.289,.027,.298,.012);
box(tunnel,woodDash,.002,.942,1.322,.289,.023,.298,.011,4);
// Сиденья на арках, обивка дверей, ремни, поручни и козырьки.
for(let s of both){
 const a=group(inside,s*frontX,0,1.46),panelSide=cabDoors[s];
 box(a,gasket,0,.783,0,.478,.144,.45,.039);
 box(a,seatSide,0,.86,.036,.509,.143,.499,.065,5);
 box(a,seatCloth,0,.904,.052,.345,.068,.437,.03,4);
 for(let i=-1;i<=1;i++)box(a,piping,0,.937,.053+.119*i,.325,.002,.003,.001);
 let back=group(a,0,1.15,-.184);back.rotation.x=-.124;
 box(back,seatSide,0,0,0,.515,.558,.154,.072,6);
 box(back,seatCloth,0,.009,.046,.366,.49,.087,.042,4);
 for(let i=-1;i<=1;i++)box(back,piping,0,.014+.109*i,.089,.331,.0017,.002,.0008);
 for(let k of both){
  box(a,seatSide,k*.209,.904,.04,.099,.098,.46,.046,4);
  box(back,seatSide,k*.199,-.011,.06,.113,.495,.16,.054,5).rotation.z=k*.039;
  line(back,piping,[[k*.16,-.202,.099],[k*.159,-.13,.124],[k*.16,.144,.115],[k*.16,.21,.091]],.0018,true);
  box(a,steel,k*.173,.811,.012,.025,.045,.464,.007);
  box(a,trim,k*.173,.828,.012,.031,.02,.48,.006)
 }
 const hr=group(a);seatHeads[s<0?0:1]=hr;
 for(let k of both)cyl(hr,steel,k*.082,1.455,-.24,.008,.117);
 box(hr,seatCloth,0,1.536,-.24,.348,.18,.139,.065,6).rotation.x=.099;
 for(let k of both)line(hr,piping,cornerLoop(.165,.126,.055).map(([y,z])=>[k*.135,1.536+y,-.24+z]),.0015);
 cyl(a,hardKeys,s*.245,.88,-.124,.049,.037,'x');
 box(a,dashRim,s*.263,.871,-.034,.026,.031,.147,.011).rotation.x=.16;
 box(a,hardKeys,-s*.264,.948,-.078,.026,.066,.048,.009).rotation.x=.33;
 box(a,red,-s*.264,.978,-.068,.022,.009,.039,.004).rotation.x=.33;
 box(panelSide,graphite,s*.784,.971,1.55,.069,.623,1.049,.032);
 box(panelSide,seatSide,s*.752,1.099,1.526,.054,.299,.885,.027);
 box(panelSide,dashRim,s*.743,1.284,1.551,.08,.037,1.096,.015);
 box(panelSide,seatCloth,s*.704,1.072,1.531,.108,.073,.507,.035,5);
 box(panelSide,hardKeys,s*.697,1.109,1.499,.045,.012,.134,.005);
 box(panelSide,padBlack,s*.694,1.111,1.699,.054,.013,.124,.006);
 for(let i=0;i<(s<0?2:1);i++)box(panelSide,dashRim,s*.694,1.12,1.686+i*.049,.035,.01,.036,.004);
 box(panelSide,graphite,s*.722,1.206,1.766,.022,.068,.157,.01);
 box(panelSide,hardKeys,s*.707,1.206,1.766,.01,.049,.132,.005);
 box(panelSide,steel,s*.699,1.209,1.753,.012,.018,.099,.006);
 box(panelSide,trim,s*.739,.833,1.663,.044,.124,.52,.021);
 const pillar=s<0?right:left;
 box(pillar,graphite,s*.75,1.463,1.019,.068,.83,.082,.032);
 box(pillar,padBlack,s*.715,1.675,1.019,.047,.081,.071,.015);
 box(pillar,leather,s*.70,1.318,1.033,.011,.668,.047,.005);
 rod(pillar,dashRim,[s*.783,1.299,2.142],[s*.697,1.931,1.748],.048);
 line(pillar,graphite,[[s*.742,1.494,2.062],[s*.702,1.488,2.012],[s*.686,1.546,1.972],[s*.673,1.659,1.902],[s*.684,1.69,1.934]],.013,true);
 let visor=group(roof,s*.408,1.867,1.896);
 visor.rotation.x=s<0?-.11:1.425;
 box(visor,liner,0,0,0,.463,.159,.024,.012,4);
 box(visor,grey,-s*.071,.003,-.012,.24,.122,.009,.004);
 rod(roof,grey,[s*.616,1.92,1.904],[s*.616,1.982,1.838],.012)
}
box(roof,liner,0,1.977,1.575,1.393,.045,.608,.022);
box(roof,grey,0,1.944,1.486,.276,.037,.132,.017);
box(roof,white,0,1.923,1.486,.204,.014,.101,.006);
box(body,gasket,0,1.844,1.934,.251,.081,.043,.019);
const rearMirror=mesh(body,new T.PlaneGeometry(.225,.06),mir,0,1.844,1.911);
rearMirror.rotation.y=pi;
rod(body,trim,[0,1.951,1.929],[0,1.84,1.946],.012);
box(roof,grey,0,2.024,1.143,1.424,.232,.304,.047);
box(roof,walnut,0,1.916,1.096,1.298,.062,.198,.017);
for(let i=-3;i<=3;i++)box(roof,trim,i*.177,2.055,.986,.147,.061,.025,.008);
// Обивка свода над постелью. Верх обивки на 40 мм ниже наружной точки крыши.
const liningGroup=group(roof),bedLamp=group(roof),ceilingScreen=group(roof);
const fleck=tex(512,512,(c,w,h)=>{
 c.fillStyle='#a9a69c';c.fillRect(0,0,w,h);
 for(let i=0;i<66000;i++){
  c.fillStyle=rand()<.52?'#4c45452d':'#fff9e83b';
  c.fillRect(rand()*w,rand()*h,1.15,1.85)
 }
});
fleck.wrapS=fleck.wrapT=T.RepeatWrapping;fleck.repeat.set(4,6);
const headliner=mat(0xe4e4e6,0,.94,{map:fleck,bumpMap:fleck,bumpScale:.0015});
const edgeStitch=mat(0x736e64,.03,.77);
function archPoint(u,z,inset=0){
 const a=pi*(u-.5);
 return [(.745-inset)*sin(a),1.946+(.435-inset)*Math.pow(Math.max(0,cos(a)),.54),z]
}
grid(liningGroup,headliner,120,24,(u,v)=>archPoint(u,mix(-2.141,1.043,v)));
for(const z of [-1.157,.94]){
 const strip=Array.from({length:85},(_,i)=>archPoint(i/84,z,.003));
 line(liningGroup,edgeStitch,strip,.003);
 line(liningGroup,grey,strip.map(([x,y,z])=>[x,y-.002,z+.004]),.004)
}
for(const s of both){
 let a=archPoint(.5+s*.391,-2.14,.0015),b=archPoint(.5+s*.391,1.045,.0015);
 rod(liningGroup,edgeStitch,a,b,.002);
 box(liningGroup,grey,s*.733,1.979,-.52,.033,.049,3.124,.016)
}
// Основания потолочного экрана и плафона у изголовья.
box(ceilingScreen,liner,0,2.312,.759,.342,.136,.234,.024);
box(ceilingScreen,alu,0,2.234,.759,.375,.047,.259,.017);
box(ceilingScreen,gasket,0,2.132,.832,.323,.211,.041,.013);
box(ceilingScreen,nightTV,0,2.134,.806,.293,.177,.012);
box(ceilingScreen,steel,0,2.022,.833,.273,.009,.038,.004);
for(let s of both)cyl(ceilingScreen,steel,s*.157,2.211,.832,.016,.018,'x');
box(bedLamp,liner,0,2.334,-.547,.315,.094,.21,.019);
box(bedLamp,grey,0,2.286,-.547,.293,.021,.185,.009);
const frost=mat(0xf1eddf,.21,.36,{emissive:0xffe6c6,emissiveIntensity:.31});
box(bedLamp,frost,0,2.264,-.547,.261,.029,.153,.011);
for(let j=-13;j<=13;j++)box(bedLamp,white,j*.009,2.249,-.547,.003,.003,.132,.001);
for(let s of both)cyl(bedLamp,dashRim,.137*s,2.277,-.547,.004,.006);
box(bedLamp,steel,0,2.248,-.547,.02,.005,.028,.002);
// Противоположные лавки и трансформация в постель
const bedShape={pad:.51,outerZ:.767,upperZ:-.046,upperLength:1.971};
function pad(g,x,y,z,w,d,n=3){
 box(g,edgeSeat,x,y-.029,z,w,.135,d,.046);
 let dx=w/n;
 for(let i=0;i<n;i++)for(let j=0;j<3;j++)box(g,fabric,x+(i-(n-1)*.5)*dx,y+.03,z+(j-1)*d*.329,dx+.001,.103,d*.345,.043,3);
 for(let s of both)box(g,fabric,x+s*(w/2-.039),y,z,.083,.162,d-.012,.039,3)}
function bench(front){
 const n=front?3:2,c=front?.035:-.212,w=front?1.345:1.021,s=front?1:-1,z=s*.679;
 box(inside,oak,c,.644,z,w-.051,.178,.505,.017);
 box(inside,gasket,c,.735,z,w-.065,.033,.504,.011);
 for(let k of both){
 let x=c+k*(w/2-.061);box(inside,steel,x,.758,z,.032,.056,.427,.011);
 box(inside,dark,x,.785,z,.073,.064,.433,.015)}
 pad(day,c,.853,z,w,.467,n);
 let back=group(day,c,1.054,z+s*.234);back.rotation.x=-s*(pi/2-.116);
 pad(back,0,0,0,w,.505,n);
 for(let i=0;i<n;i++){
 let x=c+(i-(n-1)*.5)*w/n;
 const hr=group(day);seatHeads[(front?4:6)-i]=hr;
 for(let k of both)cyl(hr,chrome,x+.068*k,1.321,z+s*.271,.009,.113);
 box(hr,fabric,x,1.412,z+s*.277,w/n-.051,.205,.152,.054,3).rotation.x=.1*s}
 for(let k of both){
 let x=c+k*(w/2+.012);cyl(day,steel,x,.847,z+s*.151,.069,.024,'x');cyl(day,trim,x+.013*k,.847,z+s*.151,.022,.015,'x');
 box(day,steel,x,.843,z,.024,.062,.32,.009);
 box(day,gasket,x+.013*k,.86,z-.073*s,.019,.042,.088,.006)}
 for(let i=0;i<2;i++){
 let zz=s*(i?bedShape.outerZ:.256);pad(night,c,.853,zz,w,bedShape.pad,n);
 box(night,steel,c+w/2+.012,.832,zz,.022,.081,.224,.011);
 box(night,trim,c+w/2+.026,.835,zz,.012,.042,.126,.005)}
}
bench(true);bench(false);
const dining=group(day);movable.push(dining);
cyl(dining,steel,-.19,.582,0,.119,.034);cyl(dining,chrome,-.19,.897,0,.029,.589);
cyl(dining,steel,-.19,.809,0,.039,.037);
box(dining,brass,-.19,1.172,0,.802,.042,.522,.021);
box(dining,walnut,-.19,1.19,0,.793,.028,.518,.014);
for(let s of both)for(let k of both){
 let x=-.19+s*.269,z=k*.135;cyl(dining,trim,x,1.205,z,.046,.006);ring(dining,chrome,x,1.209,z,.047,.005,'y')}
// Две откидные пары секций образуют четыре продольные подушки (фото 32).
const upperNight=group(inside),folded=group(roof);
const bunkTextile=tex(512,256,(c,w,h)=>{
 c.fillStyle='#777b77';c.fillRect(0,0,w,h);
 for(let i=0;i<512;i+=5){c.fillStyle='#464c532a';c.fillRect(i,0,2,h);c.fillStyle='#e3dbc333';c.fillRect(i+2,0,1,h)}
 for(let i=0;i<1900;i++){c.fillStyle='#fbfff42e';c.fillRect(rand()*w,rand()*h,1.5,1.5)}
});
const berthMat=mat(0xffffff,0,.89,{map:bunkTextile,bumpMap:bunkTextile,bumpScale:.0015});
for(let s of both){
 const edgeX=.697*s,cy=1.697,cz=bedShape.upperZ;
 const top=group(bunk,edgeX,cy,cz);
 box(top,steel,0,-.021,0,.032,.048,2.008,.009);
 for(let i=0;i<2;i++){
  const cx=-s*(.1745+i*.3485);
  box(top,alu,cx,-.018,0,.347,.03,1.976,.009);
  box(top,berthMat,cx,.022,0,.3475,.064,bedShape.upperLength,.028,4);
  for(let k of both)box(top,upholstery,cx,.007,k*.985,.325,.01,.006,.002)
 }
 box(upperNight,steel,edgeX,1.94,cz,.027,.02,2.003,.009);
 for(let z of [-.863,.773]){
  rod(upperNight,steel,[edgeX,cy-.025,z],[edgeX,1.944,z],.007);
  box(upperNight,trim,edgeX,1.94,z,.033,.031,.039,.005);
  box(upperNight,alu,edgeX,cy-.02,z,.045,.047,.05,.009)
 }
 let rest=group(folded,s*.614,2.088,-.099);rest.rotation.z=s*.666;
 box(rest,upholstery,0,0,0,.104,.413,1.984,.035);
 for(let z of [-.805,.757])box(rest,trim,-s*.052,0,z,.016,.411,.052,.006)
}

// Кухонный блок у задней двери
// Нижняя облицовка и фурнитура раскладных панелей на снимках 29–33.
const underskin=mat(0x626264,.025,.78,{map:fleck,bumpMap:fleck,bumpScale:.001});
const joinery=mat(0x918a7f,.36,.48);
for(let i=0;i<4;i++){
 let x=(i-1.5)*.3485;
 box(bunk,underskin,x,1.665,-.046,.347,.006,1.971,.002);
 for(let z of [-1.018,.925])box(bunk,joinery,x,1.662,z,.343,.005,.016,.002)
}
for(let x of [-.694,-.3485,0,.3485,.694]){
 box(bunk,joinery,x,1.663,-.046,.019,.009,1.972,.003);
 for(let z of [-.861,-.075,.767]){
  for(let s of both){
   box(bunk,steel,x+s*.009,1.657,z,.017,.004,.076,.002);
   for(let j of both)cyl(bunk,gasket,x+s*.012,1.654,z+j*.025,.0018,.003)
  }
  cyl(bunk,alu,x,1.655,z,.004,.069,'z',12)
 }
}
for(let s of both)for(let z of [-.863,.773]){
 const x=s*.698;
 box(upperNight,trim,x,1.85,z,.013,.323,.028,.003);
 box(upperNight,steel,x,1.997,z,.032,.039,.043,.005);
 rod(upperNight,leather,[x,2.01,z],[s*.686,2.19,z],.007);
 box(upperNight,gasket,s*.686,2.19,z,.026,.026,.044,.006);
 box(upperNight,alu,x,1.894,z,.024,.038,.034,.004)
}
// Условные подушки. Толщина в центре равна значению в настройках под нагрузкой.
const cushions=group(van);
const softCotton=mat(0xb8ccc5,0,.9,{map:fleck,bumpMap:fleck,bumpScale:.0015});
const pillowTrim=mat(0x75918b,0,.82);
const pillows=Array.from({length:4},(_,i)=>{
 const pillow=group(cushions),wide=i<2?.456:.371;
 const point=(u,v,s)=>{
   const a=2*u-1,b=2*v-1,bulge=Math.pow(Math.max(0,(1-a*a)*(1-b*b)),.35);
   const ripples=.012*cos(11*a+3*b)*sin(9*b)*bulge;
   return [wide*.5*a*(1-.107*b*b),.455+s*(s>0?.545:.45)*(bulge+ripples),.177*b*(1-.13*a*a)]
 };
 for(let s of both)grid(pillow,softCotton,32,28,(u,v)=>point(u,v,s),s>0);
 const edge=[];
 for(let j=0;j<4;j++)for(let k=0;k<32;k++){
  const t=k/32;
  edge.push(point([t,1,1-t,0][j],[0,t,1,1-t][j],1))
 }
 line(pillow,pillowTrim,edge,.0017,false,true);
 return pillow
});
const bedFill=new T.PointLight(0xfff0d7,0,2.45,1.7);
scene.add(bedFill);

const kitchen=group(inside);
// Стенки и полки оставляют объём за открытым фасадом. Координата x у прохода.
const cold=mat(0xe4ebe8,.06,.36),tea=mat(0x327972,.12,.33),honey=mat(0xd18c48,.1,.43);
function carcass(x,back,z,d,lo,hi,m=oak){
 const w=abs(x-back),cx=(x+back)/2,cy=(lo+hi)/2;
 box(kitchen,m,back,cy,z,.021,hi-lo,d,.005);
 for(let k of both){
  box(kitchen,m,cx,cy,z+k*(d/2-.01),w,hi-lo,.02,.004);
  box(kitchen,m,cx,k>0?hi-.01:lo+.01,z,w,.02,d,.005)
 }
}
function cabinet(x,z,w,h,d){
 carcass(x+w/2,x-w/2,z,d,.553,.553+h);
 box(kitchen,brass,x,.555+h,z,w+.014,.032,d+.014,.013);
 box(kitchen,walnut,x,.572+h,z,w+.016,.021,d+.019,.009);
 box(kitchen,walnut,x,.574,z,w+.003,.038,d+.006,.009)}
function cupboard(id,name,x,y,z,w,h,s=1){
 const g=swivel(kitchen,x+s*.036,z-w/2+.011);
 lockers[id]={name,g,angle:s*1.41};
 box(g,walnut,x,y,z,.041,h,w,.017);
 box(g,oak,x+s*.016,y,z,.039,h-.022,w-.018,.016);
 let k=z+w*.31;
 box(g,gasket,x+s*.036,y,k,.01,.081,.033,.004);box(g,brass,x+s*.044,y,k-.009,.012,.074,.009,.004);
 for(const a of both)cyl(g,brass,x+s*.035,y+a*h*.34,z-w*.47,.007,.048);
}
// Мойка. Столешница с отверстием и настоящей чашей, без сплошной тумбы под сливом.
function slab(parent,material,shape,depth,r=.003){
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:r>0,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:12});
 const uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.78+.1,uv.getY(i)*.73-.71);
 return mesh(parent,geo,material)
}
function cornerLoop(w,h,r){
 const pts=[];for(let j=0;j<4;j++){
  const cx=(j===0||j===3?1:-1)*(w/2-r),cy=(j<2?1:-1)*(h/2-r);
  for(let i=0;i<=12;i++){let a=pi*.5*(j+i/12);pts.push([cx+r*cos(a),cy+r*sin(a)])}
 }pts.push(pts[0]);return pts
}
const basin={x:.497,z:-2.052,y:1.415,depth:.146};
const deck=new T.Shape();
deck.moveTo(.269,2.311);deck.lineTo(.714,2.311);deck.quadraticCurveTo(.738,2.311,.738,2.281);
deck.lineTo(.738,1.286);deck.quadraticCurveTo(.738,1.249,.7,1.249);deck.lineTo(.461,1.249);
deck.quadraticCurveTo(.409,1.249,.408,1.309);deck.lineTo(.408,1.633);
deck.bezierCurveTo(.408,1.744,.258,1.739,.252,1.825);deck.lineTo(.252,2.286);deck.quadraticCurveTo(.252,2.311,.269,2.311);
const cut=new T.Path(cornerLoop(.318,.374,.049).map(([x,z])=>new T.Vector2(x+basin.x,z-basin.z)));
deck.holes.push(cut);
for(let [m,y,d] of [[brass,1.369,.012],[walnut,1.382,.023]]){
 let plan=slab(kitchen,m,deck,d,.002);plan.rotation.x=-pi/2;plan.position.y=y
}
const lipLayers=[
 [.354,.411,.059,1.4],[.357,.412,.06,1.41],[.35,.405,.06,1.417],
 [.318,.374,.05,1.418],[.307,.363,.047,1.408],[.303,.36,.046,1.394],
 [.278,.335,.043,1.296],[.264,.321,.04,1.28],[.237,.30,.037,1.271],
 [.217,.278,.033,basin.y-basin.depth],[.004,.004,.0015,basin.y-basin.depth]
].map(([w,h,r,y])=>cornerLoop(w,h,r).map(([x,z])=>[x+basin.x,y,z+basin.z]));
const shadowCopper=mat(0x935736,.33,.32),innerBowl=mat(0xb87949,.41,.29);
for(let [m,from,to] of [[gasket,0,1],[chrome,1,2],[brass,2,3],[innerBowl,3,7],[shadowCopper,7,10]])
 grid(kitchen,m,lipLayers[0].length-1,to-from,(u,v,i,j)=>lipLayers[from+j][i]);
box(kitchen,shadowCopper,basin.x,basin.y-basin.depth-.0021,basin.z,.012,.004,.012);
cyl(kitchen,steel,.47,1.271,-1.996,.026,.004);ring(kitchen,chrome,.47,1.274,-1.996,.023,.002,'y');
for(let i=0;i<7;i++)cyl(kitchen,gasket,.47+.013*cos(i*pi/3),1.275,-1.996+.013*sin(i*pi/3),.003,.002);

cyl(kitchen,sand,.68,1.435,-1.833,.033,.066);
line(kitchen,sand,[[.68,1.448,-1.833],[.68,1.53,-1.836],[.659,1.57,-1.867],[.561,1.54,-1.997],[.553,1.506,-2.01]],.018,true);
cyl(kitchen,sand,.553,1.507,-2.01,.026,.041);ring(kitchen,steel,.553,1.488,-2.01,.023,.003,'y');
carcass(.278,.729,-2.042,.507,.554,.946);
box(kitchen,walnut,.5,.759,-2.04,.417,.016,.455,.004);
box(kitchen,walnut,.5,.964,-2.049,.463,.046,.483,.008);
box(kitchen,oak,.495,1.095,-1.812,.456,.354,.058,.009);
for(let x of [.275,.719])box(kitchen,oak,x,1.146,-2.039,.035,.444,.512,.006);
box(kitchen,oak,.498,1.304,-2.281,.453,.124,.036,.007);
carcass(.453,.72,-1.55,.445,.553,1.344);
box(kitchen,oak,.577,.706,-1.548,.02,.213,.424,.006);
box(kitchen,maple,.64,.813,-1.548,.158,.021,.424,.004);
box(kitchen,oak,.452,1.016,-1.55,.037,.089,.415,.009);
box(kitchen,maple,.45,.585,-1.55,.042,.054,.415,.007);
box(kitchen,oak,.452,1.332,-1.55,.037,.047,.415,.005);
for(let y of [.591,1.015])box(kitchen,maple,.586,y,-1.55,.26,.026,.419,.005);
for(let i=0;i<3;i++){
 const z=-1.674+.121*i;
 cyl(kitchen,i===1?honey:tea,.546,1.105,z,.043,.15);
 cyl(kitchen,brass,.546,1.188,z,.044,.018);
 cyl(kitchen,sand,.546,1.119,z,.0435,.048)
}

cupboard('low','Тумба слева',.44,.8,-1.535,.404,.365,-1);
cupboard('spice','Специи',.44,1.183,-1.536,.409,.263,-1);
cupboard('sinkDoor','Под мойкой',.263,.741,-2.039,.432,.323,-1);
for(let y of [.951,1.14,1.341])box(kitchen,maple,.585,y,-1.306,.294,.017,.127,.006);
for(let x of [.443,.721])box(kitchen,oak,x,1.148,-1.306,.018,.409,.127,.006);
for(let x of [.4,.547])box(kitchen,polish,x,1.247,-2.316,.064,.021,.032,.006);
const tank=mat(0xe4ddbb,.015,.47);
for(let x of [.398,.589]){
 box(kitchen,tank,x,1.097,-2.13,.168,.218,.231,.031,4);
 cyl(kitchen,tank,x,1.204,-2.175,.04,.05);
 cyl(kitchen,white,x,1.231,-2.175,.046,.022);
 box(kitchen,sand,x,1.119,-2.247,.085,.097,.004,.001);
 for(let i=0;i<5;i++)box(kitchen,drape,x,1.15-i*.013,-2.251,.063,.003,.002)
}
// Верхняя петля столика на задней стенке тумбы. Опора складывается вбок.
const leaf=group(inside,.495,1.252,-2.315);
box(leaf,brass,0,-.191,0,.409,.38,.026,.012);
box(leaf,walnut,0,-.191,-.012,.405,.377,.018,.009);
box(leaf,maple,0,-.191,.012,.405,.377,.018,.009);
const brace=group(inside,.674,1.226,-2.28);
let gusset=new T.Shape();gusset.moveTo(0,0);gusset.lineTo(.281,0);gusset.lineTo(.281,-.042);gusset.bezierCurveTo(.125,-.052,.063,-.131,.031,-.241);gusset.lineTo(0,-.241);gusset.closePath();
let support=slab(brace,maple,gusset,.018);support.position.z=-.009;
for(let y of [1.035,1.202])cyl(kitchen,brass,.679,y,-2.312,.009,.05);
function setLeaf(t){
 leaf.rotation.x=clamp(t/.78)*pi*.5;
 brace.rotation.y=mix(pi,pi*.5,clamp((t-.78)/.22))
}
box(kitchen,oak,.613,.702,-.898,.277,.281,.803,.012);
box(kitchen,maple,.608,.852,-.894,.292,.041,.802,.009);
for(let y of [.612,.74])box(kitchen,walnut,.61,y,-.492,.229,.091,.012,.005);
cabinet(-.53,-1.934,.439,.823,.786);
cabinet(-.552,-1.337,.391,.694,.398);
cupboard('small','Тумба справа',-.369,.858,-1.333,.327,.49);
box(kitchen,oak,-.362,1.163,-1.333,.052,.129,.342,.011);
ell(kitchen,brass,-.318,1.164,-1.333,.021,.022,.021);
box(kitchen,walnut,-.551,.864,-1.333,.37,.017,.357,.003);
box(kitchen,oak,-.6,.72,-1.333,.022,.259,.367,.005);
box(kitchen,oak,-.67,.837,-1.333,.142,.017,.362,.005);
box(kitchen,oak,-.368,.592,-1.333,.042,.047,.377,.006);
carcass(-.321,-.698,-1.934,.619,.671,1.316,cold);
for(let y of [.623,1.348])box(kitchen,oak,-.331,y,-1.934,.042,y<1?.112:.066,.74,.008);
for(let z of [-2.276,-1.595])box(kitchen,oak,-.332,.996,z,.044,.641,.079,.005);
for(let y of [.851,1.061,1.208]){
 box(kitchen,cold,-.51,y,-1.934,.34,.013,.568,.004);
 rod(kitchen,chrome,[-.339,y+.026,-2.213],[-.339,y+.026,-1.655],.006)
}
for(let i=0;i<4;i++){
 let z=-2.129+.116*i;
 cyl(kitchen,i%2?tea:honey,-.461,.932,z,.044,.146);
 for(let y of [.865,.991,1.008])cyl(kitchen,alu,-.461,y,z,.0445,.006);
 cyl(kitchen,cold,-.461,.94,z,.0445,.026)
}
for(let i=0;i<3;i++)box(kitchen,i===1?tea:cold,-.493,1.089+.041*i,-1.818,.195,.04,.26,.012);
const fridge=swivel(kitchen,-.23,-1.647);
lockers.fridge={name:'Холодильник',g:fridge,angle:-1.394};
box(fridge,trim,-.304,.996,-1.934,.052,.632,.581,.02);
box(fridge,cold,-.331,.996,-1.934,.012,.568,.536,.006);
box(fridge,steel,-.276,.996,-1.934,.037,.611,.564,.015);
box(fridge,oak,-.251,.996,-1.934,.023,.57,.53,.009);
box(fridge,alu,-.24,.993,-2.203,.048,.593,.036,.009);
box(fridge,trim,-.222,1.237,-2.168,.034,.111,.042,.008);
carcass(-.34,-.652,-1.917,.786,1.401,2.087);
for(let z of [-2.245,-1.565])box(kitchen,maple,-.342,1.748,z,.034,.67,.092,.008);
for(let y of [1.451,1.789])box(kitchen,maple,-.5,y,-1.92,.31,.023,.736,.004);
for(let i=0;i<4;i++){
 cyl(kitchen,cold,-.475,1.482+i*.026,-1.927,.129,.027,'y',40,.108)
}
for(let z of [-2.05,-1.83]){
 cyl(kitchen,tea,-.459,1.863,z,.064,.125);
 cyl(kitchen,dark,-.459,1.926,z,.058,.002);
 ring(kitchen,tea,-.461,1.865,z+.072,.034,.008,'x')
}
cupboard('high','Верхний шкаф',-.321,1.809,-1.89,.566,.579);
const shutter=group(kitchen,0,2.088,0);movable.push(shutter);
lockers.shutter={name:'Жалюзи шкафа',g:shutter};
for(let i=0;i<50;i++)box(shutter,oak,-.51,-1.49+i*.03,-2.367,.349,.029,.016,.004);
for(let x of [-.681,-.336])box(kitchen,brass,x,1.327,-2.38,.014,1.465,.021,.006);
rod(shutter,brass,[-.637,-1.45,-2.39],[-.39,-1.45,-2.39],.009);
// Открытая надстройка шкафа и фигурная торцевая щека по фото 13, 24, 25, 32.
let cheek=new T.Shape();
cheek.moveTo(-.664,2.11);cheek.lineTo(-.326,2.11);cheek.quadraticCurveTo(-.302,2.11,-.302,2.084);
cheek.lineTo(-.302,1.853);cheek.bezierCurveTo(-.302,1.757,-.319,1.713,-.409,1.678);
cheek.lineTo(-.652,1.602);cheek.quadraticCurveTo(-.674,1.6,-.674,1.63);cheek.lineTo(-.674,2.099);cheek.closePath();
const face=slab(kitchen,maple,cheek,.022,.005);face.position.z=-1.145;
line(kitchen,brass,cheek.getPoints(20).map(p=>[p.x,p.y,-1.117]),.0035);
box(kitchen,walnut,-.65,1.871,-1.33,.034,.461,.398,.008);
for(let y of [1.773,1.949,2.088]){
 box(kitchen,oak,-.485,y,-1.333,.338,.023,.405,.006);
 box(kitchen,maple,-.318,y,-1.335,.022,.042,.405,.006)
}
const scriptMark=tex(768,256,(c,w,h)=>{
 c.fillStyle='#210f08';c.font='bold 218px "Snell Roundhand", "Apple Chancery", Georgia, serif';
 c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#e6ac6c';c.lineWidth=4;c.strokeText('Cradle',w/2+2,h*.546+3,w*.92);c.fillText('Cradle',w/2,h*.546,w*.92)
});
const crLabel=mesh(kitchen,new T.PlaneGeometry(.302,.115),new T.MeshBasicMaterial({map:scriptMark,transparent:true,alphaTest:.14}),-.482,1.773,-1.113);
crLabel.rotation.z=.217;
let tv=group(kitchen,-.418,1.433,-1.256);tv.rotation.y=.393;
box(tv,steel,0,0,0,.29,.215,.044,.014);box(tv,nightTV,0,.01,.025,.257,.16,.012,.005);
box(tv,walnut,0,-.153,0,.181,.086,.099,.009);cyl(tv,chrome,.108,-.087,.026,.008,.007,'z');
for(let i=0;i<4;i++){let z=-2.185+.088*i;line(left,alu,[[.696,1.862,z],[.652,1.815,z],[.629,1.82,z],[.615,1.849,z]],.006,true)}
// Неглубокие карманы за задней шторкой шкафа.
for(let y of [.593,.939,1.191,1.399,1.735,2.076]){
 box(kitchen,walnut,-.506,y,-2.33,.345,.015,.059,.004);
 if(y<2)rod(kitchen,brass,[-.674,y+.064,-2.354],[-.338,y+.064,-2.354],.005)
}
for(let x of [-.657,-.35])box(kitchen,oak,x,1.33,-2.339,.014,1.49,.044,.004);
for(let i=0;i<5;i++){
 const h=.14+.017*(i%3);
 box(kitchen,[tea,honey,cold][i%3],-.612+i*.049,1.747+h/2,-2.331,.042,h,.035,.005)
}
for(let i=0;i<3;i++)box(kitchen,i%2?tea:cold,-.504,.64+.067*i,-2.342,.227,.061,.025,.012);
for(let i=0;i<2;i++)box(kitchen,i?honey:tea,-.577+.141*i,1.037,-2.342,.121,.169,.022,.008);
for(let s of both){
 let g=s>0?left:right;
 box(g,trim,s*.742,1.962,-.312,.073,.041,4.12,.014);
}




// Дополнительные детали проёмов и отделки
box(inside,trim,.001,.555,2.175,1.52,.194,.278,.032);
for(let s of both){
 let g=s>0?left:right;
 box(g,trim,s*.745,.712,-2.433,.047,.437,.101,.017);
 for(let z of axles){
 grid(g,underArch,52,1,(u,v)=>[s*.802,mix(.395+.426*sin(pi*u),.823,v),z+.426*cos(pi*u)]);
 }
 box(g,underArch,s*.747,.663,-2.066,.078,.231,.494,.012);
}
let awningShadow=contact(scene,1.98,.002,tent.z,3.98,4.52,.134,.172);
let lowerArchL=group(van),lowerArchR=group(van);
for(let [s,g] of [[1,lowerArchL],[-1,lowerArchR]]){
 for(let z of axles)grid(g,green,52,6,(u,v)=>edge(s,z+.427*cos(pi*u),mix(.38+.427*sin(pi*u),.823,v)));
 for(let [a,b] of [[-2.398,-1.782],[-.928,s<0?1.108:-.479],[.884,1.108],[1.962,2.294]])if(s>0||a!==.884)panel(g,green,s,a,b,.67,.823);
}
// Внутренняя обшивка, толщина кромок и мягкие тени в салоне
for(let s of both){
 let g=s>0?left:right;
 box(g,liner,s*.753,.737,s>0?-1.437:-.706,.034,.318,s>0?1.83:3.26,.011);
 box(g,trim,s*.755,.664,1.555,.04,.143,1.334,.01);
 if(s>0)for(let z of [-.479,.885]){
 grid(door,trim,2,22,(u,v)=>[width(.32+v*1.656)-.071*u,.32+1.656*v,z]);
 }
 grid(gate,trim,2,38,(u,v)=>{
 let y=.46+v*1.85,x=s*(.721-clamp(y-1.715)*.25);
 return [x,y,backZ(x,y)+.036*u]});
}
// Макет пустой автолюльки. Спинка наклонена к кабине, ребёнок смотрел бы к корме.
const infant=group(day,-.467,.935,-.45);movable.push(infant);infant.visible=false;
{
 const shell=mat(0x233141,.16,.51),lining=mat(0x739c99,0,.92),welt=mat(0xf4cb89,.12,.57);
 box(infant,shell,0,.046,-.17,.34,.092,.331,.04,5);
 const profile=[[-.345,.19],[-.303,.091],[-.19,.065],[-.029,.065],[.085,.102],[.322,.404]];
 const edgeAt=z=>interp(z,profile);
 grid(infant,shell,32,55,(u,v)=>{
  const a=pi*(u-.5),z=mix(-.343,.334,v);
  return [.203*sin(a),edgeAt(z)+.132*(1-cos(a)),z]
 });
 for(let s of both){
  let track=profile.map(([z,y])=>[.185*s,y+.12,z]);
  line(infant,shell,track,.028,true);line(infant,welt,track.map(([x,y,z])=>[x,y+.025,z]),.005,true);
  box(infant,lining,s*.145,.206,.014,.078,.147,.418,.038,5).rotation.x=-.19;
  cyl(infant,shell,s*.19,.22,-.025,.058,.048,'x');
  cyl(infant,honey,s*.216,.22,-.025,.037,.003,'x')
 }
 box(infant,lining,0,.144,-.128,.301,.096,.343,.044,5).rotation.x=.15;
 const back=group(infant,0,.301,.16);back.rotation.x=.704;
 box(back,shell,0,0,.033,.363,.464,.065,.032,5);
 box(back,lining,0,0,-.013,.301,.431,.091,.045,5);
 for(let s of both){
  box(back,lining,s*.136,.114,-.065,.079,.213,.141,.039,4);
  line(back,graphite,[[s*.064,.069,-.066],[s*.075,-.023,-.081],[s*.036,-.151,-.128],[0,-.17,-.135]],.017,true)
 }
 box(back,red,0,-.168,-.151,.053,.041,.018,.007);
 line(infant,graphite,[[-.195,.221,-.025],[-.195,.496,-.042],[-.152,.559,-.047],[0,.573,-.048],[.152,.559,-.047],[.195,.496,-.042],[.195,.221,-.025]],.016,true);
 box(infant,welt,0,.573,-.048,.159,.039,.037,.018);
}
const roofShade={value:1};
const occluded=new Map();
inside.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return;
 let raw=o.material;
 if(!occluded.has(raw)){
 let m=raw.clone();m.envMapIntensity=.38;
 m.customProgramCacheKey=()=>'interior-shade-2';
 m.onBeforeCompile=shader=>{
 shader.uniforms.roofShade=roofShade;
 shader.vertexShader='varying vec3 cabinPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncabinPos = (modelMatrix*vec4(transformed,1.)).xyz;');
 shader.fragmentShader='varying vec3 cabinPos; uniform float roofShade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 p = cabinPos;
  float floorH=smoothstep(.55,.875,p.y);
  float nearWall=smoothstep(.39,.8,abs(p.x));
  float floorShadow=1.-.52*nearWall*(1.-floorH);
  float seats=1.-smoothstep(.20,.42,abs(abs(p.z)-.68));
  float edge=smoothstep(.10,.305,abs(p.x))*smoothstep(1.05,1.31,-p.z);
  float dash=smoothstep(.9,1.49,p.z);
  float shade=(1.-floorH)*max(.53*seats,max(.64*edge,.52*dash));
  float underTable=.21*(1.-smoothstep(.20,.62,length(p.xz-vec2(-.18,0.))))*(1.-smoothstep(1.,1.15,p.y));
  outgoingLight*=floorShadow*(1.-shade)*(1.-underTable)*mix(.92,.56,roofShade);
  #include <opaque_fragment>`)
 };
 occluded.set(raw,m)}
 o.material=occluded.get(raw)
});
function batch(root,skip){
 root.updateWorldMatrix(true,true);
 let inverse=root.matrixWorld.clone().invert(),byMat=new Map();
 function find(q){
 if(skip.includes(q))return;
 if(q.isMesh&&!q.material.transparent){
  let m=q.material;if(!byMat.has(m))byMat.set(m,[]);byMat.get(m).push(q)}
 for(let o of q.children)find(o)}
 find(root);
 for(let [material,list] of byMat){
 if(list.length<2)continue;
 let count=0,length=0;
 for(let o of list){let g=o.geometry;count+=g.attributes.position.count;length+=g.index?g.index.count:g.attributes.position.count}
 let p=new Float32Array(count*3),n=new Float32Array(count*3),uv=new Float32Array(count*2),idx=new (count>65535?Uint32Array:Uint16Array)(length),off=0,k=0,tmp=V();
 for(let o of list){
  let g=o.geometry,mat=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld),nor=new T.Matrix3().getNormalMatrix(mat);
  let a=g.attributes;for(let i=0;i<a.position.count;i++){
   tmp.fromBufferAttribute(a.position,i).applyMatrix4(mat).toArray(p,(off+i)*3);
   tmp.fromBufferAttribute(a.normal,i).applyNormalMatrix(nor).toArray(n,(off+i)*3)}
  if(a.uv)uv.set(a.uv.array,off*2);
  if(g.index){for(let i of g.index.array)idx[k++]=i+off}else{for(let i=0;i<a.position.count;i++)idx[k++]=i+off}
  off+=a.position.count;o.removeFromParent()
 }
 let geo=new T.BufferGeometry();
 for(let [name,a,d] of [['position',p,3],['normal',n,3],['uv',uv,2]])geo.setAttribute(name,new T.BufferAttribute(a,d));
 geo.setIndex(new T.BufferAttribute(idx,1));mesh(root,geo,material)
 }
}
for(let g of [body,left,right,door,gate,roof,canopy,endBar,liningGroup,bedLamp,ceilingScreen,inside,day,night,bunk,upperNight,lowerArchL,lowerArchR,rearPost])batch(g,[running10,...movable,door,canopy,day,night,bunk,upperNight,leaf,brace,folded,liningGroup,bedLamp,ceilingScreen,rearMirror,...sideMirrors.map(q=>q.pane),...seatHeads,...draperyRoots].filter(o=>o!==g));
van.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});



// Фигуры в разрезе. Локальные координаты в сантиметрах, ось Z от макушки
// до подошв. Нулевая высота соответствует поверхности постели.
const sleepColours=['#217469','#b25837','#4267a4','#865778'];
const sleepers=group(van);
sleepers.visible=false;
function makeSleeper(i){
 const root=group(sleepers),body=group(root),head=group(root),neck=group(root);
 const cloth=c=>mat(c,0,.92,{bumpMap:fleck,bumpScale:.001,envMapIntensity:.55});
 const shirt=cloth(sleepColours[i]),cuff=cloth(shirt.color.clone().multiplyScalar(.64));
 const trousers=cloth([0x35485d,0x514761,0x314251,0x414955][i]);
 const socks=cloth(0xe4ddca),piping=cloth(0xf3e7d4);
 const skin=mat([0xda9770,0xf2bc95,0xc5825e,0xe9a885][i],0,.91,{envMapIntensity:.45});
 const hair=cloth([0x40281d,0x6a3925,0x281f21,0x49302a][i]);
 const lips=mat(0x964d40),ear=mat(0xb76652);
 // Сечения [длина, центр по ширине, высота, полуоси по ширине и высоте].
 // Кривые через сечения формируют контуры свитеров, рукавов и брюк.
 function contours(parent,material,sections,side=1,axis='z',smooth=3){
  const curves=[0,1,2,3,4].map(k=>new T.CatmullRomCurve3(sections.map((p,j)=>V(j,p[k],0)),false,'catmullrom',.42));
  const rows=(sections.length-1)*smooth,prof=Array.from({length:rows+1},(_,j)=>curves.map(c=>c.getPoint(j/rows).y));
  const surface=grid(parent,material,28,rows,(u,v,n,j)=>{
   const [length,x,y,w,h]=prof[j],ang=2*pi*u;
   const a=side*(x+w*cos(ang)),b=y+h*sin(ang);
   return axis==='z'?[a,b,length]:[a,length,b]
  },axis==='z'?side<0:side>0);
  // Сгладить шов между первым и последним сектором.
  const norm=surface.geometry.attributes.normal;
  for(let k=0;k<=rows*29;k+=29){
   const n=V().fromBufferAttribute(norm,k).add(V().fromBufferAttribute(norm,k+28)).normalize();
   norm.setXYZ(k,n.x,n.y,n.z);norm.setXYZ(k+28,n.x,n.y,n.z)
  }
  return surface
 }
 contours(body,shirt,[
  [22,0,10,.3,.2],[24,0,10,9,5],[27,0,10,15,8.2],[32,0,10.4,18,10.2],
  [41,0,10.9,17.4,10.9],[49,0,10.7,16.3,10.5],[58,0,10.2,15,9.3],
  [62,0,10.4,15.2,9.6],[64,0,10.2,15,9.2],[69,0,10.2,16,10.1],
  [72,0,10.3,15.8,9.8],[73,0,10.4,16.1,10],[75,0,10.4,15.7,9.6],[76,0,10.4,12,8]
 ]);
 contours(body,cuff,[[74.5,0,10.3,15.95,9.95],[76,0,10.2,16,9.8],[78,0,10.2,16.1,9.9]]);
 contours(body,trousers,[[75,0,10,15.4,9.3],[81,0,10.3,16.8,10.3],[85,0,10,16.9,10],[90,0,10,15,8],[94,0,10,5,4],[95,0,10,.1,.1]]);
 // Плоские швы и узор трикотажа.
 for(const j of [0,1]){
  const y=10.4+j*.24,z=32+j*3;
  contours(body,j?cuff:piping,[[z,0,y,18.05,10.3+j*.32],[z+1,0,y+.1,18.08,10.48+j*.27]]);
 }
 // Ворот, декоративные полосы и реглан.
 ell(body,cuff,0,14.4,27,7.4,4.7,4.6);
 line(body,piping,[[-6.8,15.5,25],[-5,18.05,29],[0,19.1,31.2],[5,18.05,29],[6.8,15.5,25]],.31,true);
 for(const side of both){
  const path=(m,points,r)=>line(body,m,points.map(([x,y,z])=>[x*side,y,z]),r,true);
  path(cuff,[[6,16.5,26],[10,17,30],[13.2,16.8,35],[15,16.5,41]],.22);
  contours(body,shirt,[
   [26,12,10,.2,.1],[28,14,10,4.4,5.6],[32,16.8,9.6,5.6,7.4],
   [38,17.45,9.3,5.3,7.1],[47,18,8.4,4.85,6.45],[54,18.45,7.9,4.6,6.1],
   [57,18.6,7.25,4.6,6.1],[60,18.55,7.6,4.7,6.25],[64,18.4,9.4,4.55,6.05],
   [71,17.1,13.7,4.25,5.3],[76,15.2,16.3,4,4.6],[78,14.6,16.7,4,4.2],
   [80,14,17,3.8,4],[82,13.4,17.3,3.6,3.6],[83,13,17.4,3.2,3.45]
  ],side);
  contours(body,cuff,[[81,13.7,17.1,3.85,3.9],[83,13,17.6,3.75,3.7],[85,12.4,17.8,3.55,3.45]],side);
  contours(body,piping,[[81.1,13.67,17.15,3.89,3.91],[81.85,13.46,17.35,3.88,3.88]],side);
  // Кисти лежат на бёдрах.
  contours(body,skin,[[84,12.8,17.6,2.7,2.6],[87,11.8,18.9,3.45,2.58],[92,10.9,19.3,3.9,2.4],[94,10.6,19.1,3.68,2.12],[95.7,10.4,18.7,3.25,1.3],[96,10.3,18.3,.1,.1]],side);
  for(let j=0;j<4;j++){
   const k=8+j*1.72,end=101.2-[.9,0,.7,2.1][j];
   contours(body,skin,[[93,k,19,1,1.5],[96,k-.4,18.7,.92,1.3],[end-1,k-1,18.3,.82,1],[end,k-1,17.8,.08,.08]],side)
  }
  path(skin,[[9.8,19.1,87],[7.35,19.4,89],[5.65,19.6,92],[5.45,19.3,94.3]],1.25);
  ell(body,skin,5.45*side,19.3,94.3,1.25,1.25,1.25);
  contours(body,trousers,[
   [81,8,10,7.8,9.6],[88,8.35,9.85,8.65,9.85],[95,8.2,9.4,8.1,9.3],
   [105,8.7,8.8,7.6,8.7],[116,9.1,8.6,6.8,7.55],[121,9.2,8.65,6.3,7],
   [124,9.2,8.8,6.55,7.25],[128,9.3,8.8,6.1,7],[132,9.4,8,6.05,6.6],
   [140,9.55,6.8,6.25,6.8],[146,9.7,6.55,5.9,6.25],[156,9.85,6.15,4.95,5.05],
   [159,9.92,6.15,5,5],[160,10,6.2,4.56,4.63],[162,10,6.2,4.74,4.73],[163,10,6.2,4.12,4.34]
  ],side);

  contours(body,trousers,[[162,10,6.2,4.94,4.79],[164,10,6.2,4.6,4.7],[165.2,10,6.2,4.4,4.45]],side);
  contours(body,socks,[[163,10,6,3.78,4.1],[168,10,5.8,3.91,5.2],[172,10,5.5,3.45,4.87],[174,10,5.5,2.2,3.1]],side);
  // Подошва ограничена плоскостью 175, даже на закруглениях носка.
  const foot=contours(body,socks,[
   [0,10,170,.15,.1],[1.3,10,170,2.9,3.5],[4.7,10,170,3.9,5],
   [9,10.7,169,4,6],[12,11.4,169.5,4,5.35],[17,12.6,171,4.58,4],
   [21,13.55,171.23,4.55,3.77],[24,13.55,171.7,3.65,3.3],[25.5,12.5,172,1.65,2.4],[25.9,12.3,172,.1,.14]
  ],side,'y');
  const footP=foot.geometry.attributes.position;
  for(let k=0;k<footP.count;k++)footP.setZ(k,Math.min(175,footP.getZ(k)));
  for(let z of [166.1,167.45])contours(body,shirt,[[z,10,5.8,4.06,5.04],[z+.68,10,5.8,4.06,5.11]],side)
 }
 // Голова движется по высоте за подушкой. Лицо обращено вверх.
 const face=contours(head,skin,[[.8,0,9,.2,.1],[2,0,9,4.8,5.1],[5,0,9,7.2,7.7],[9.4,0,9.1,7.95,8.8],
  [12,0,9,7.8,8.6],[14.5,0,9.5,7.2,8.35],[17.5,0,10,6.5,7.45],[20.7,0,11.1,5,5.6],
  [22.9,0,12.5,2.7,3.65],[23.6,0,12.55,.1,.1]]);
 // Следуем профилю черепа по сечениям, с небольшим объёмом на макушке.
 const skull=face.geometry.attributes.position;
 const loft=i%2?.87:.43;
 grid(head,hair,84,32,(u,v)=>{
  const a=2*pi*u,f=sin(a),side=cos(a);
  const border=12.8-6.75*f+.8*sin(4*a+i)+.35*sin(11*a+i);
  const p=Math.min(25,v*border),k=Math.floor(p),t=p-k;
  const xyz=j=>V().fromBufferAttribute(skull,29*j);
  const radial=xyz(k).lerp(xyz(k+1),t);
  const high=V().fromBufferAttribute(skull,29*k+7).lerp(V().fromBufferAttribute(skull,29*(k+1)+7),t);
  const wave=loft*(1+.16*sin(17*a+2.6*v+i))*(.5+.5*sin(pi*v))*Math.min(1,8*v);
  const trim=clamp(1-(1-v)*15);
  return [side*(radial.x+wave-.44*trim),Math.max(0,radial.y+f*(high.y-radial.y+wave-.56*trim)),radial.z-.8*(1-v)**3]
 });
 if(i%2){
  for(const s of both){
   contours(head,hair,[[2,4.2,6,.1,.1],[6,6.6,5.6,2.4,4.5],[10,7.15,5,2.9,5],
    [16,8.35,4.1,3.8,4.1],[21,8.4,3.9,4.2,3.8],[26,9,4.8,3.1,3],[28,10,5.8,.2,.2]],s);
  }
 }
 for(let s of both){
  ell(head,skin,s*7.68,8.89,13.25,1.28,1.56,2.38);
  ell(head,ear,s*8.15,9.97,13.35,.61,.47,1.23);
  line(head,hair,[[1.65*s,17.61,10.05],[3.6*s,17.05,9.6],[5.5*s,15.64,9.88]],.31,true);
  line(head,hair,[[1.7*s,17.51,12],[3.36*s,16.97,12.45],[5.35*s,15.55,11.86]],.17,true);
  ell(head,hair,s*7.68,11.09,9.4,.62,1.53,2.06)
 }
 contours(head,skin,[[10.3,0,16.9,.54,.75],[13,0,17.69,1.05,1.43],[14.52,0,18.4,1.26,1.6],[15.3,0,17.8,1.53,1.48],[15.95,0,17.44,.2,.2]]);
 line(head,lips,[[-2,17.02,17.49],[0,17.55,17.88],[2,17.02,17.49]],.21,true);
 // Плавная связь затылка и корпуса при смене толщины подушки.
 ell(neck,skin,0,0,0,1,1,1);
 for(const part of [body,head])batch(part,[]);
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const shade=contact(root,0,.1,0,1,1,.41,.145);
 return {root,head,body,neck,shade}
}
