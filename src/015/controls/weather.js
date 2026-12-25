function setWeather7(){
 if(!usingLight7())return;
 const {hour:h,kelvin,lights,power,place}=site7,{key,rim,hemi}=rig7;
 const theta=(h-6.35)*pi/12.14,alt=.88*sin(theta),day=clamp((alt+.171)*2.65);
 const scalar=day*day*(3-2*day),gold=Math.exp(-((alt-.061)**2)/.056);
 const sun=shine7.sun.value.set(.82*cos(theta)-.22*sin(theta),alt,.56*cos(theta)+.4*sin(theta)).normalize();
 shine7.day.value=scalar;shine7.gold.value=gold;
 const label=[h,place,mode,kelvin,power,site7.walking,gear7.visible].join();
 if(lastLight7!==label){
  lastLight7=label;renderer.shadowMap.needsUpdate=true;
  baselineFor7(van);
  if(gear7.visible)baselineFor7(gear7);
  if(earth7.visible)baselineFor7(landscapes7[place]);
  for(let [m,v] of baseline7)m.envMapIntensity=v*(.055+scalar*.621);
  key.position.copy(sun);key.position.y=Math.max(.107,key.position.y);key.position.normalize().multiplyScalar(10.3);
  key.intensity=.164+2.32*scalar*clamp((alt+.023)*4);
  key.color.setHex(0xfff4da).lerp(color7(0xff9653),gold).lerp(color7(0x779ae9),1-scalar);
  rim.intensity=.182+scalar*.455;
  hemi.color.setHex(0x96bef3).lerp(color7(0xe2edff),scalar);hemi.intensity=.136+.62*scalar;
  outdoorFog.color.setHex(0x192842).lerp(color7(0xd0e4ee),scalar).lerp(color7(0xf39574),gold*.43);
  outdoorFog.density=place===1?.036:place===6?.032:place===4?.023:.017;
  landscapes7[place]?.userData.townLights?.color.setHex(0xffd78a).multiplyScalar(1-.69*scalar)
 }
 const shade=kelvin<4300?color7(0xff9a47).lerp(color7(0xffefd7),(kelvin-2400)/1900):color7(0xffefd7).lerp(color7(0xbde2ff),(kelvin-4300)/2200);
 const interior=mode==='walk'&&abs(wt.p.x)<.8&&abs(wt.p.z)<2.39||!!secondary;
 const live=name=>lights[name]&&(name!=='awning'||canopy.visible)?power:0;
 bulb7.emissive.copy(shade);bulb7.emissiveIntensity=live('awning')*5;
 halo7.color.copy(shade);halo7.opacity=live('awning')*(1.12-.65*scalar);
 for(const name in glow7){glow7[name].emissive.copy(shade);glow7[name].emissiveIntensity=live(name)*(name==='bed'?1.9:3.9)}
 function light(l,name,x,y,z,n,reach){
  l.color.copy(shade);if(name==='bed')l.color.lerp(color7(0xff832e),.7);
  l.intensity=n*live(name);l.distance=reach;l.decay=1.63;l.position.set(x,y,z)
 }
 light(walkLight,'salon',0,1.919,-.297,5.25,2.69);
 light(galleyLight,'kitchen',-.02,1.784,-1.62,1.66,1.65);
 light(daylight,'awning',tent.x+Math.max(.4,(endBar.position.x-tent.x)*.47),1.689,tent.z,8.1,3.45);
 light(lampGlow,'tail',0,0,.184,3.43,2.51);
 light(bedFill,'bed',.511,.765,-.353,.66,1.72);
 light(upperGlow7,'bed',0,2.06,.558,bunk.visible?.19:0,1.6);
 if(gear7.visible&&objects7[4].visible){
  const item=objects7[4];fireLight7.position.set(item.x,.586,item.z);fireLight7.intensity=3.63-.96*scalar
 }else fireLight7.intensity=0;
 if(horizon&&earth7.visible)horizon.visible=false;
 awningShadow.visible=false;
 roofShade.value=roof.visible?.21:0;
 wind.opacity=interior?.14:.314;
 tint.opacity=interior?.248:.294+.32*scalar;
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawAgain()});
function tickWeather7(t){
 if(prefs.matches||site7.edit||!gear7.visible||document.hidden)return false;
 const flicker=objects7[4]?.visible;
 if(!flicker&&site7.place!==0&&site7.place!==2)return false;
 const a=t*.0046;blaze7.scale.y=1+.086*sin(a*2.7)+.043*sin(7*a);
 blaze7.rotation.y=.118*sin(a);shine7.tide.value=t*.00024;
 return true
}
function panel7(on){
 if(on)shadePanel8(false);
 $('dusk7').hidden=!on;$('time7').setAttribute('aria-expanded',String(on));
 if(on){setPanel(false);spin(false);stopWalking();syncSky7()}
}
function syncSky7(){
 $('place7').selectedIndex=site7.active?site7.place:$('place7').options.length-1;
 $('clock7').textContent=$('hour7').textContent=clockText7();
 $('hourSlider7').value=Math.round(site7.hour*60);
 $('powerOut7').textContent=Math.round(site7.power*100)+' %';$('kelvinOut7').textContent=site7.kelvin+' К';
 for(let name in site7.lights)pressed(name+'7',site7.lights[name]);
 for(let b of document.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',String(abs(+b.dataset.hour-site7.hour)<.01));
 $('master7').textContent=Object.values(site7.lights).some(Boolean)?'Погасить всё':'Включить всё';
 $('privacy7').hidden=mode!=='camp';pressed('privacy7',site7.privacy);
 $('privacy7').textContent=site7.privacy?'Общий вид':'Вид с улицы';
 $('curtain7').textContent=$('curtainToggle').getAttribute('aria-pressed')==='true'?'Открыть шторки':'Задвинуть шторки';
 $('note7').textContent=mode==='camp'?'«Вид с улицы» закрывает двери и убирает маркизу. Сравните окна с открытыми и закрытыми шторками.':'Освещение и прозрачность стёкол условны. Лента маркизы работает при раскрытом навесе.';
}
function applyWeather7(){
 site7.active=true;lastReflection='';wt.light=site7.lights.salon;
 syncSky7();drawAgain()
}
$('time7').onclick=()=>panel7($('dusk7').hidden);
$('close7').onclick=()=>panel7(false);
$('studio7').onclick=()=>{site7.active=false;syncSky7();panel7(false);drawAgain()};
$('curtain7').onclick=()=>{$('curtainToggle').click();syncSky7()};
for(let name in site7.lights)$(name+'7').onclick=()=>{site7.lights[name]=!site7.lights[name];applyWeather7()};
$('master7').onclick=()=>{
 const on=!Object.values(site7.lights).some(Boolean);
 for(let k in site7.lights)site7.lights[k]=on;
 applyWeather7()
};
$('hourSlider7').oninput=e=>{site7.hour=e.target.valueAsNumber/60;applyWeather7()};
$('power7').oninput=e=>{site7.power=e.target.valueAsNumber/100;applyWeather7()};
$('kelvin7').oninput=e=>{site7.kelvin=e.target.valueAsNumber;applyWeather7()};
for(let b of document.querySelectorAll('[data-hour]'))b.onclick=()=>{site7.hour=+b.dataset.hour;applyWeather7()};
$('place7').onchange=e=>{
 const standard=!secondary&&(mode==='lounge'||mode==='sleep')&&goal.tilt===overviewTilt8(mode);
 site7.place=e.target.selectedIndex;makeGear7();
 if(site7.place===4){objects7[4].visible=false;placeObject7(objects7[4])}
 else if(!site7.fireOff){objects7[4].visible=true;placeObject7(objects7[4])}
 renderer.shadowMap.needsUpdate=true;applyWeather7()
 if(standard){
  goal.tilt=overviewTilt8(mode);
  if(prefs.matches)state.tilt=goal.tilt
 }
};
$('curtainToggle').addEventListener('click',syncSky7);
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#dusk7,#time7,#scene,#curtainPanel,#privacy'))panel7(false);
 if(!e.target.closest('#awningPanel8,#walkShade8,#scene'))shadePanel8(false)
});
