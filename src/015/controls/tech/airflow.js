 // Воздух. Пространственные струи с разбросом направлений и фаз.
 // Координата s пропорциональна пройденному пути. Мягкий след следует за светлой вершиной.
 function windField(kind,zone){
  const narrow=zone==='duct',living=zone!=='front';
  const wiggle=narrow?.002:living?.009:.019;
  const pos=[],tangents=[],uv=[],attrs=[],index=[],rand=random7(kind==='hot'?1713:6371);
  function plume(points,count,speed,width,scatter=.08){
   // Первые сантиметры после ламелей, затем струя расходится веером.
   if(zone==='day'||zone==='bed'){
    const [x,y,z]=points[0];
    points.splice(1,0,[x+(x-outlet[0])*.13,y,z+.055]);
   }
   for(let j=0;j<count;j++){
    const paths=points.map(([x,y,z],i)=>{
     const k=scatter*(i?i===1?.46:1:.093);
     return V(x+(rand()-.5)*k,y+(rand()-.5)*k,z+(rand()-.5)*k)
    });
    const curve=new T.CatmullRomCurve3(paths),len=curve.getLength(),n=Math.ceil(26+len*14);
    const phase=rand(),v=speed*(.81+.42*rand()),w=width*(j===0?1.21:.51+.34*rand());
    const repeats=Math.max(1.05,len/(.73+rand()*.45));
    for(let i=0;i<=n;i++){
     const s=i/n,p=curve.getPointAt(s),t=curve.getTangentAt(s),k=pos.length/3;
     for(let side of [-1,1]){
      pos.push(p.x,p.y,p.z);tangents.push(t.x,t.y,t.z);uv.push(s,side);
      attrs.push(phase,v/len*repeats,w,repeats)
     }
     if(i)index.push(k-2,k-1,k,k-1,k+1,k)
    }
   }
  }
  if(zone==='duct'){
   for(let i=-1;i<=1;i++)plume(passage.map(([x,y,z],k)=>[x,y+(k?i*.015:0),z]),2,.755,.014,.006)
  }else if(zone==='day'||zone==='bed'){
   // Устье одного диффузора. Ножка стола и основание остаются между струями.
   const from=dx=>[outlet[0]+dx,outlet[1],outlet[2]+.025];
   if(zone==='day'){
    plume([from(-.071),[-.366,.652,-.28],[-.416,.697,-.03],[-.429,.791,.208],[-.44,.975,.343],[-.447,1.22,.348],[-.379,1.426,.189],[-.257,1.533,.017]],5,.67,.046,.054);
    plume([from(.052),[-.124,.655,-.29],[.013,.692,-.104],[.238,.79,.036],[.359,.985,.124],[.364,1.214,.125],[.287,1.429,.058],[.138,1.552,-.032]],5,.746,.052,.082);
    plume([from(.085),[-.072,.644,-.321],[.124,.672,-.302],[.337,.76,-.304],[.441,.952,-.427],[.426,1.106,-.645],[.361,1.273,-.813]],4,.672,.045,.059)
   }else{
    // Низ матраса Y≈0,757. Проём у прохода за краем узкой половины (X>0,30, Z<0).
    // Всё тепло сначала идёт над полом между основаниями. Дальше оно расходится над постелью.
    plume([from(-.066),[-.365,.638,-.197],[-.308,.649,.123],[-.163,.652,.275],[.099,.658,.218],[.32,.664,.032],[.425,.692,-.18],[.46,.895,-.25],[.392,1.052,-.288],[.198,1.199,-.224],[-.055,1.343,-.12],[-.301,1.461,.099]],5,.57,.042,.049);
    plume([from(.005),[-.215,.643,-.233],[.014,.644,-.051],[.224,.655,-.06],[.391,.689,-.15],[.428,.878,-.2],[.398,1.03,-.138],[.313,1.153,.068],[.182,1.296,.388],[.087,1.418,.654]],5,.615,.042,.049);
    plume([from(.079),[-.06,.637,-.314],[.17,.648,-.303],[.353,.669,-.28],[.415,.805,-.322],[.409,.995,-.452],[.355,1.105,-.675],[.179,1.226,-.937],[.055,1.365,-1.23]],4,.655,.038,.045)
   }
  }else if(zone==='open'||zone==='loft'){
   // Из четырёх дефлекторов мимо экрана. Верх полки Y=1,751, задний край Z=−1,032.
   for(const s of both){
    if(zone==='loft'){
     // Плавное растекание над верхним ярусом и поворот за его кромкой.
     plume([[s*.348,2.048,.966],[s*.386,2.023,.653],[s*.492,1.96,.102],[s*.49,1.901,-.515],[s*.42,1.89,-.922],[s*.318,1.846,-1.141],[s*.235,1.666,-1.313],[s*.175,1.36,-1.479],[s*.116,1.133,-1.625]],6,.889,.058,.103);
     plume([[s*.184,2.04,.966],[s*.217,1.978,.703],[s*.163,1.894,.219],[s*.135,1.853,-.341],[s*.124,1.852,-.827],[s*.119,1.819,-1.135],[s*.12,1.67,-1.293],[s*.105,1.516,-1.249],[s*.096,1.401,-1.118]],5,.93,.039,.063)
    }else{
     // Со сложенными полками поток сразу опускается в свободное пространство между диванами.
     plume([[s*.348,2.048,.966],[s*.36,2.002,.717],[s*.356,1.86,.33],[s*.386,1.674,-.118],[s*.402,1.533,-.421],[s*.332,1.392,-.639],[s*.238,1.176,-.67]],5,.963,.053,.102);
     plume([[s*.185,2.04,.966],[s*.218,1.976,.683],[s*.177,1.844,.34],[s*.127,1.661,.074],[s*.088,1.465,-.086],[s*.071,1.287,-.165]],4,1.032,.044,.074);
     plume([[s*.31,2.048,.966],[s*.305,2.019,.594],[s*.287,1.956,-.124],[s*.245,1.82,-.805],[s*.18,1.642,-1.312],[s*.082,1.308,-1.566]],3,.89,.044,.072)
    }
   }
  }else if(kind==='cold'){
   for(let s of both){
    plume([[s<0?-.045:.079,1.247,1.901],[s*.187,1.324,1.645],[s*.28,1.404,1.475],[s*.303,1.505,1.323],[s*.26,1.583,1.195]],5,.7,.048,.118);
    plume([[s<0?-.667:.622,s<0?1.218:1.206,1.943],[s*.586,1.287,1.77],[s*.53,1.437,1.542],[s*.521,1.566,1.353]],4,.62,.034,.1)
   }
  }else{
   for(let s of both){
    plume([[s*.207,.907,1.955],[s*.284,.783,1.924],[s*.371,.699,1.817],[s*.41,.75,1.686],[s*.331,.917,1.631],[s*.254,1.143,1.559]],5,.687,.051,.121);
    for(let x of [.155,.421])plume([[s*x,1.288,2.21],[s*x,1.42,2.203],[s*x*1.07,1.635,2.09],[s*x*1.03,1.793,1.957],[s*x*.95,1.842,1.779]],3,.511,.043,.09)
   }
  }
  const geo=new T.BufferGeometry();
  for(let [key,data,n] of [['position',pos,3],['aTangent',tangents,3],['uv',uv,2],['aParams',attrs,4]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
  geo.setIndex(index);
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
   uniforms:{uTime:{value:0},uWiggle:{value:wiggle},uAir:{value:1},uColor:{value:new T.Color(kind==='cold'?0x1286ff:0xff2e2a)}},
   vertexShader:`
    uniform float uTime,uWiggle;
    attribute vec3 aTangent;
    attribute vec4 aParams;
    varying vec2 vUV;
    varying float vPulse;
    void main(){
     float phase=aParams.x*6.28318;
     float s=uv.x;
     float wave=phase+s*10.-uTime*2.7;
     vec3 q=position+uWiggle*sin(s*3.14159)*vec3(cos(wave),sin(wave*1.4),sin(wave*.65));
     vec3 screen=cross(aTangent,normalize(cameraPosition-q));
     float w=aParams.z*(.33+.94*sqrt(s))*(1.+.09*cos(wave));
     // Участки, на которые смотрим с торца, сходятся к оси без разворота ленты.
     q+=screen/max(.38,length(screen))*uv.y*w;
     vUV=uv;vPulse=uTime*aParams.y+aParams.x-s*aParams.w;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    }`,
   fragmentShader:`
    uniform vec3 uColor;
    uniform float uAir;
    varying vec2 vUV;
    varying float vPulse;
    void main(){
     float side=abs(vUV.y),f=fract(vPulse);
     float ends=smoothstep(.0,.026,vUV.x)*(1.-smoothstep(.76,1.,vUV.x));
     float tail=smoothstep(.0,.025,f)*(1.-smoothstep(.039,.73,f));
     float glow=(1.-smoothstep(.02,.98,side));
     float core=(1.-smoothstep(.018,.19,side));
     float nose=exp(-pow(abs(f-.047)*21.,2.))*(1.-smoothstep(.0,.32,side));
     float alpha=ends*(glow*(.067+.28*tail)+core*(.14+.58*tail)+nose*.61);
     gl_FragColor=vec4(mix(uColor,vec3(1.),.24*core*tail+.47*nose),uAir*min(.96,alpha));
     #include <colorspace_fragment>
    }`
  });
  material.forceSinglePass=true;
  const obj=mesh(scene9,geo,material);obj.renderOrder=4;obj.frustumCulled=false;jets.push({kind,zone,obj})
 }
