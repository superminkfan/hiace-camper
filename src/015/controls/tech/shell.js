 // Полупрозрачная копия на основе актуальных поверхностей машины.
 // Кадр с оболочкой кэшируется, пока движется лишь воздух.
 function ghost(){
  const shell=group(sky9);runGhost=group(shell);
  const background=mesh(sky9,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,.999,1.);}`,
   fragmentShader:`varying vec2 p; void main(){
    float f=max(0.,1.-length((p+vec2(.15,-.02))*vec2(.74,.97)));
    gl_FragColor=vec4(mix(vec3(.0025,.0078,.015),vec3(.017,.041,.067),f*f),1.);
   }`
  }));
  background.renderOrder=-50;background.frustumCulled=false;
  const floor=mesh(sky9,new T.PlaneGeometry(18,18),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,
   vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;void main(){
    vec2 g=p*2.;vec2 f=abs(fract(g-.5)-.5)/max(fwidth(g),vec2(.0001));
    float l=1.-min(min(f.x,f.y),1.);
    float a=1.-smoothstep(1.,5.,length(p*vec2(1.16,.85)));
    gl_FragColor=vec4(.067,.117,.157,l*a*.37);
   }`
  }),0,-.013,0);
  floor.rotation.x=-pi/2;floor.renderOrder=-30;
  const shaders=new Map();
  function surface(type,fac,seat=false){
   const key=[type,fac,seat].join('/');
   if(shaders.has(key))return shaders.get(key);
   const sh=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
    uniforms:{uAlpha:opacity,uMode:seat?bedAlpha:outerAlpha,uStrength:{value:fac},uTint:{value:new T.Color(type)}},
    vertexShader:`varying vec3 n; varying vec3 v; void main(){
      vec4 mv=modelViewMatrix*vec4(position,1.);
      n=normalMatrix*normal;v=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`uniform float uAlpha; uniform float uStrength,uMode; uniform vec3 uTint;
     varying vec3 n; varying vec3 v;
     void main(){
       vec3 N=normalize(n);
       float fr=pow(1.-clamp(abs(dot(N,normalize(v))),0.,1.),3.);
       float light=.48+.43*dot(N,normalize(vec3(.34,.81,.65)));
       gl_FragColor=vec4(uTint*(.54*light+.66*fr),min(.85,uAlpha*uMode*uStrength*(.52+2.25*fr)));
     }`
   });
   shaders.set(key,sh);return sh
  }
  // Геометрия общая, видимость копий независима от остальных экранов.
  const furnitureRoots=new Map([[day,'seats'],[night,'lower'],[bunk,'upper'],[upperNight,'upper'],[folded,'stowed']]);
  for(const name of new Set(furnitureRoots.values()))furniture[name]=group(shell);
  // Два цоколя в полупрозрачном разрезе. Окно решётки совпадает с устьем канала.
  const plinth=furniture.plinth=group(shell),oakTint=surface(0xc59770,1.25,true);
  for(const z of [.436,.922])box(plinth,oakTint,.035,.644,z,1.294,.178,.019,.005);
  for(const x of [-.604,.674])box(plinth,oakTint,x,.644,.679,.016,.178,.467,.005);
  const [vx,vy,vz]=outlet,hw=.119,hh=.043;
  for(const [x0,x1,y0,y1] of [
   [-.697,vx-hw,.555,.733],[vx+hw,.273,.555,.733],
   [vx-hw,vx+hw,vy+hh,.733],[vx-hw,vx+hw,.555,vy-hh]
  ])box(plinth,oakTint,(x0+x1)/2,(y0+y1)/2,vz-.009,x1-x0,y1-y0,.018,.002);
  for(const x of [-.689,.265])box(plinth,oakTint,x,.644,-.686,.016,.178,.485,.005);
  box(plinth,oakTint,-.212,.644,-.922,.94,.178,.019,.005);
  const excluded=new Set([sleepers,cushions,canopy,endBar,stays,infant,lowerArchL,lowerArchR,leaf,brace,strips7,...draperyRoots]);
  for(let k of sticks){excluded.add(k.post);excluded.add(k.sole)}
  const matrices=new Map();
  function save(q){matrices.set(q,[q.position.clone(),q.rotation.clone(),q.scale.clone()])}
  for(let q of [door,tail,...both.map(s=>cabDoors[s].parent)]){save(q);q.rotation.set(0,0,0)}
  door.position.set(0,0,0);
  van.updateMatrixWorld(true);
  function copy(o,inner=false,running=false,layoutKey=''){
   layoutKey=furnitureRoots.get(o)||layoutKey;
   running ||=o===running10;
   if(excluded.has(o))return;
   inner ||=o===inside||o===day;
   if(o.isMesh){
    const m=o.material;
    let shader=inner?surface(0xb4c9d6,.58):surface(0x82acc5,.41);
    if(m===tire||m===tm||m===rubber)shader=surface(0x4c6a85,1.23);
    else if(m===wind||m===tint||m.transparent)shader=surface(0xa6cde3,.16);
    else if(m===fabric||m===oak||m===walnut)shader=surface(0xe4e5e0,.84);
    else if(m===alu||m===chrome||m===polish)shader=surface(0xcfdfea,.67);
    if(layoutKey){
     const isTop=layoutKey==='upper'||layoutKey==='stowed';
     shader=surface(isTop?0xa9d6dd:0xb8cdda,1.05,true);
    }
    const p=mesh(furniture[layoutKey]||(running?runGhost:shell),o.geometry,shader);p.matrix.copy(o.matrixWorld);p.matrixAutoUpdate=false;
   }
   for(let child of o.children)copy(child,inner,running,layoutKey)
  }
  try{copy(van)}finally{
   for(let [q,[p,r,s]] of matrices){q.position.copy(p);q.rotation.copy(r);q.scale.copy(s)}
   van.updateMatrixWorld(true)
  }
  const hemi=new T.HemisphereLight(0xf1f8ff,0xb6cbf2,1.12),sun=new T.DirectionalLight(0xfffaf4,1.37);
  sun.position.set(-4,6,2);scene9.add(hemi,sun);scene9.environment=scene.environment;
  return shell
 }
