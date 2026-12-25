// Ландшафт строится локально. Ось X направлена к маркизе, +Z к носу.
// Один генератор на локацию сохраняет расстановку при повторном входе.
const site7={place:0,hour:17,active:false,lights:{salon:true,kitchen:true,bed:false,awning:true,tail:true},
 power:.75,kelvin:3100,canopy:null,hatch:true,slide:true,privacy:false,edit:false,selected:0,walking:false};
const whitePlace8=7,whiteBackground8=new T.Color(0xffffff);
// В разрезе оставляем в кадре часть пейзажа, сохраняя ручной поворот камеры.
function overviewTilt8(k){
 if(site7.active&&site7.place!==whitePlace8){
  if(k==='lounge')return .455;
  if(k==='sleep')return .34
 }
 return views[k].tilt
}
const earth7=group(scene),landscapes7=[],gear7=group(scene),objects7=[];
earth7.visible=gear7.visible=false;
const color7=n=>new T.Color(n);
const unlit7=(c)=>new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide});
const shine7={sun:{value:V()},day:{value:1},gold:{value:0},tide:{value:0}};
let duskSky7,noiseMap7;
const outdoorFog=new T.FogExp2(0xd7e9ef,.021);
function random7(n){return ()=>{n=n*16807%2147483647;return n/2147483647}}
const skyVertex7=`
 varying vec3 ray7;
 void main(){
  ray7=position;
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position.z=gl_Position.w;
 }`;
const atmosphere7=`
 uniform float day,gold,tide;
 uniform vec3 sun;
 uniform sampler2D noiseMap;
 float n7(vec2 p){return texture2D(noiseMap,p/256.).r;}
 float field7(vec2 p){
  return n7(p)*.5+n7(p*2.08)*.26+n7(p*4.45)*.15+n7(p*8.27)*.09;
 }
 vec3 sky7(vec3 v){
  float h=max(.0,v.y);
  float nearSun=max(0.,dot(v,sun));
  float warmth=gold*(.18+.82*pow(nearSun,3.));
  vec3 horizon=mix(vec3(.135,.215,.34),vec3(.93,.957,.951),day);
  vec3 zenith=mix(vec3(.018,.04,.113),vec3(.136,.51,.804),day);
  horizon=mix(horizon,vec3(1.,.51,.256),warmth);
  vec3 col=mix(horizon,zenith,pow(clamp(h*1.35,0.,1.),.55));
  vec2 p=v.xz/(h+.026);
  float clouds=smoothstep(.486,.775,field7(p*vec2(4.,8.)))*smoothstep(.012,.22,h);
  vec3 lit=mix(vec3(.18,.22,.38),vec3(1.,1.,.995),day);
  col=mix(col,mix(lit,vec3(1.,.723,.531),warmth),clouds*.82);
  float stars=step(.994,fract(sin(dot(floor(p*100.),vec2(23.147,73.439)))*3574.545));
  col+=(1.-smoothstep(.0,.30,length(fract(p*100.)-.5)))*stars*(1.-day)*smoothstep(.12,.25,h);
  float disc=distance(sun,v);
  col+=vec3(1.,.78,.41)*(.27*pow(nearSun,90.)+.24*pow(nearSun,15.))*min(1.,day*3.);
  col=mix(col,vec3(1.,.977,.853),1.-smoothstep(.027,.029,disc));
  float moon=distance(v,normalize(vec3(-.72,.158,-.66)));
  col+=vec3(.28,.29,.34)*exp(-9.*moon)*(1.-day);
  col=mix(col,vec3(.94,.965,1.),(1.-smoothstep(.023,.025,moon))*(1.-day));
  return col;
 }`;
function skyDome7(){
 if(duskSky7)return;
 const r=random7(7432),data=new Uint8Array(256*256);
 for(let i=0;i<data.length;i++)data[i]=r()*255;
 noiseMap7=new T.DataTexture(data,256,256,T.RedFormat);
 noiseMap7.magFilter=noiseMap7.minFilter=T.LinearFilter;
 noiseMap7.wrapS=noiseMap7.wrapT=T.RepeatWrapping;noiseMap7.needsUpdate=true;
 shine7.noiseMap={value:noiseMap7};
 duskSky7=mesh(earth7,new T.SphereGeometry(3,40,22),new T.ShaderMaterial({
  uniforms:shine7,vertexShader:skyVertex7,fragmentShader:atmosphere7+`
  varying vec3 ray7;
  void main(){gl_FragColor=vec4(sky7(normalize(ray7)),1.);}`,
  side:T.BackSide,depthWrite:false,depthTest:false
 }));
 duskSky7.frustumCulled=false;duskSky7.renderOrder=-50
}
function water7(g,river){
 const water=new T.ShaderMaterial({uniforms:{...shine7,river:{value:+river}},side:T.DoubleSide,
 vertexShader:`varying vec3 world7;
 void main(){vec4 p=modelMatrix*vec4(position,1.);world7=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:atmosphere7+`
 varying vec3 world7;
 uniform float river;
 void main(){
  vec3 look=normalize(world7-cameraPosition);
  vec2 p=world7.xz;
  float rip=field7(p*vec2(12.,2.)+vec2(tide,.0));
  vec3 n=normalize(vec3((rip-.5)*.49,1.,.14*(n7(p*vec2(23.,5.))-.5)));
  vec3 v=reflect(look,n);
  float edge=smoothstep(.0,.45,abs(look.y));
  vec3 sea=mix(vec3(.028,.116,.218),mix(vec3(.023,.51,.565),vec3(.067,.37,.352),river),day);
  sea+=rip*.075;
  vec3 col=mix(sky7(v),sea,.27+.6*edge);
  float d=distance(v,sun);
  col+=vec3(1.,.858,.53)*(.9*exp(-19.*d)+.49*exp(-5.*d))*min(1.,day*4.);
  col=mix(col,sky7(normalize(vec3(look.x,.018,look.z))),smoothstep(27.,86.,distance(world7,cameraPosition))*.92);
  gl_FragColor=vec4(col,1.);
 }`});
 const surf=mesh(g,new T.PlaneGeometry(128,168),water,-41,-.134,0);surf.rotation.x=-pi/2
}
function terrain7(g,id,r){
 const town=id===4,winter=id===6,coast=id===0||id===2;
 const base=[0xdac399,0x829857,0x95a466,0x989560,0x777e81,0x9ca86e,0xdbe7f1][id];
 const chalk=tex(768,768,(c,w,h)=>{
  c.fillStyle='#dededb';c.fillRect(0,0,w,h);
  for(let i=0;i<56000;i++){
   c.fillStyle=r()<.5?'#fffef764':'#453f364b';
   c.fillRect(w*r(),h*r(),r()*2.9+.3,r()*1.7+.3)
  }
 });
 chalk.wrapS=chalk.wrapT=T.RepeatWrapping;
 const material=mat(base,0,.98,{map:chalk,envMapIntensity:.22,vertexColors:true});
 const mound=(x,z)=>Math.max(0,Math.hypot(x,z)-7)*.027*(2+sin(x*.6)+cos(z*.76));
 const field=grid(g,material,150,155,(u,v)=>{
  const x=(u-.5)*114,z=(.5-v)*114,line=x+7.8+.65*sin(z*.687)+.38*cos(z*.31);
  const shore=coast?clamp(-line*.42)*(id===2?clamp((x+17+sin(z*.42))*.54):1):0;
  let y=town?0:mound(x,z)*clamp((Math.hypot(x,z)-8)*.16);
  if(coast&&x< -6&&(id===0||x> -16))y=0;
  return [x,-.007+y-1.2*shore,z]
 });
 const geo=field.geometry,p=geo.attributes.position,uv=geo.attributes.uv,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),v=(sin(x*1.4+sin(z*.6))+cos(z*2.7+sin(x)))*.5;
  const faded=clamp((6-Math.hypot(x,z))*.38);
  let b=.927+.069*v+(r()-.5)*(town?.041:.159);
  let col=color7(0xffffff).multiplyScalar(b);
  if(!town&&!winter&&id!==0)col.lerp(color7(0xe4c198),.42*faded+.2*Math.max(0,v));
  if(coast&&p.getY(i)<-.02)col.multiplyScalar(.71);
  colors.push(...col.toArray());uv.setXY(i,x/4,z/4)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));field.receiveShadow=true;
 if(coast)water7(g,id===2)
}
function ridges7(g,id,r){
 for(let layer=0;layer<2;layer++){
  const mat7=mat(layer?0xe3f0fa:0xffffff,0,1,{flatShading:true,vertexColors:true,envMapIntensity:.19});
  const heights=[],N=192;
  for(let i=0;i<=N;i++){
   const a=2*pi*i/N;
   const sea=id===0?clamp((.88-cos(a+2.46))*5):1;
   let y=(id===3?10.3:id===6?8:6.8)*(1+.36*sin(5*a+.6*layer)+.23*cos(11*a)+.11*sin(23*a)+.2*r());
   if(id===3){
    const n=cos(a+2.104);
    y=(6.1+3.1*abs(sin(a*6))+.89*cos(21*a)+r()*.87)*(layer?1:.75);
    if(layer)y+=5.5*Math.pow(Math.max(0,cos(5*a+1.6)),4);
    if(n>.49)y*=.78
   }
   heights.push((layer?1.57:1)*y*sea)
  }
  heights[N]=heights[0];
  const ridge=grid(g,mat7,N,12,(u,v,i,j)=>{
   const a=2*pi*u,d=(layer?51:29)+v*(layer?14:10)+r()*1.65+sin(a*25);
   return [sin(a)*d,v*(heights[i]+r()*1.34)-1.81,d*cos(a)]
  });
  const col=[],p=ridge.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),h=y/(layer?1.57:1),top=id===3?6.48:id===6?4:10.4;
   const c=color7(id===3?0x667678:0x36594f).lerp(color7(0x9197a1),clamp(h/top));
   c.lerp(color7(0xfafcff),clamp((h-top+r()*2)*.74));
   col.push(...c.multiplyScalar(.77+r()*.26).toArray())
  }
  ridge.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 }
}
