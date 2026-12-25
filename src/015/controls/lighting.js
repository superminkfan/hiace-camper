// Полдень в студии и уличное освещение используют один источник с картой теней.
// Яркость окружения регулируется раздельно, иначе лак отражал бы белую студию ночью.
const fireLight7=new T.PointLight(0xff7822,0,4.6,1.9);scene.add(fireLight7);
const upperGlow7=new T.PointLight(0xff9d44,0,1.6,1.8);scene.add(upperGlow7);
const baseline7=new Map(),fixedLamps7=[walkLight,galleyLight,daylight,lampGlow,bedFill];
const stock7=fixedLamps7.map(l=>({position:l.position.clone(),distance:l.distance,decay:l.decay,color:l.color.clone()}));
const strips7=group(van),glow7={salon:frost,tail:lensLight};
for(const name of ['bed','kitchen','awning']){
 glow7[name]=mat(0xe6d7b6,0,.4,{emissive:0xffd391,emissiveIntensity:0})
}
box(strips7,glow7.kitchen,-.331,1.751,-1.336,.026,.014,.347,.006);
box(strips7,glow7.bed,.599,.828,-.491,.206,.016,.013,.004);
const reading7=box(ceilingScreen,glow7.bed,0,2.207,.691,.186,.01,.024,.004);
reading7.visible=false;
const awningStrip8=box(roof,glow7.awning,.896,2.079,-.39,.033,.025,2.984,.009);
awningStrip8.visible=false;
strips7.visible=false;
// Съёмная гирлянда на внешней планке навеса.
const string7=group(endBar),bulb7=mat(0xffefd1,.02,.23,{emissive:0xffe6a3});
const halo7=new T.SpriteMaterial({map:tex(64,64,c=>{
 const k=c.createRadialGradient(32,32,1,32,32,32);k.addColorStop(0,'#ffecbcc9');k.addColorStop(.31,'#ffbc5c41');k.addColorStop(1,'#ffba5200');
 c.fillStyle=k;c.fillRect(0,0,64,64)
}),transparent:true,opacity:.72,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
const wire7=[];
for(let i=0;i<37;i++){
 const y=-.043-.086*abs(sin(pi*i/18)),z=-1.42+2.84*i/36;
 wire7.push([.026,y,z]);
 if(i%3!==0)continue;
 cyl(string7,tube7,.026,y-.016,z,.014,.032);
 ell(string7,bulb7,.026,y-.05,z,.024,.032,.024);
 let halo=new T.Sprite(halo7);halo.position.set(.03,y-.05,z);halo.scale.setScalar(.28);string7.add(halo)
}
line(string7,tube7,wire7,.003,true);string7.visible=false;
let lastLight7='',lastOutdoor7=false;
function baselineFor7(obj){
 obj.traverse(o=>{
  if(o.material?.envMapIntensity!==undefined&&!baseline7.has(o.material))baseline7.set(o.material,o.material.envMapIntensity)
 })
}
function clockText7(){
 const n=Math.round(site7.hour*60);
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function homeLight7(){
 if(!lastLight7)return;
 const {key,rim,hemi}=rig7;
 key.position.set(4,8,3);key.color.setHex(0xfff4e3);key.intensity=1.86;
 rim.intensity=1.07;hemi.color.setHex(0xf4f8ff);hemi.intensity=.365;
 for(const [m,v] of baseline7)m.envMapIntensity=v;
 fixedLamps7.forEach((l,i)=>{const a=stock7[i];l.position.copy(a.position);l.color.copy(a.color);l.distance=a.distance;l.decay=a.decay;l.intensity=0});
 fireLight7.intensity=upperGlow7.intensity=walkLight.intensity=0;
 frost.emissive.setHex(0xffe6c6);frost.emissiveIntensity=.31;lensLight.emissive.setHex(0xffb95d);lensLight.emissiveIntensity=.42;
 renderer.shadowMap.needsUpdate=true;lastReflection='';lastLight7=''
}
function usingLight7(){
 return !site7.edit&&mode!=='draft'&&!fit.open&&(mode==='camp'||mode==='walk'&&site7.walking||site7.active)
}
function sceneSetup7(){
 const camp=mode==='camp',walk=mode==='walk',active=usingLight7(),editor=camp&&site7.edit;
 const white=active&&site7.place===whitePlace8,outdoors=active&&!white;
 if(!active)homeLight7();
 if(outdoors)landscape7(site7.place);
 if(horizon)horizon.visible=false;
 scene.background=white?whiteBackground8:null;
 if(camp||walk&&site7.walking)makeGear7();
 earth7.visible=outdoors;gear7.visible=camp||walk&&site7.walking;
 yard.visible=walk&&!active;
 strips7.visible=string7.visible=reading7.visible=awningStrip8.visible=active;
 scene.fog=outdoors?outdoorFog:null;
 camera.far=outdoors?180:70;
 document.body.classList.toggle('camp7',camp);
 document.body.classList.toggle('beds7',mode==='sleep');
 document.body.classList.toggle('plot7',editor);
 document.body.classList.toggle('scene7',outdoors&&!walk);
 document.body.classList.toggle('white8',white);
 $('walkKit8').hidden=!walk;
 $('plot7').hidden=!editor;$('bar7').hidden=mode==='draft'||fit.open||editor;
 if(editor||mode==='draft'||fit.open)panel7(false);
 if(outdoors!==lastOutdoor7){lastReflection='';renderer.shadowMap.needsUpdate=true;lastOutdoor7=outdoors}
}
