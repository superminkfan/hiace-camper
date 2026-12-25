const options={upper:true,lower:false,ground:false,reach:2.5,table:true};
let secondary='',mode='outside',rotate=false,animating=false,needs=true,widthPx,heightPx,aspect,offset,stamp=0,vel=0,drift=0;
const prefs=matchMedia('(prefers-reduced-motion: reduce)'),goal={...views[mode],slide:0,zoom:1,panX:0,panY:0,reach:0,openLeaf:0,...curtainLimits},state={...goal,aim:[...goal.aim]};
function drawAgain(){needs=true;if(!animating){animating=true;stamp=performance.now();requestAnimationFrame(step)}}
function size(){
 widthPx=innerWidth;heightPx=innerHeight;aspect=widthPx/heightPx;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2.1,Math.sqrt(4610000/(heightPx*widthPx))));
 renderer.setSize(widthPx,heightPx,false);camera.aspect=aspect;
 offset=widthPx<=670&&aspect<1?Math.min(59,heightPx*.085):heightPx<560?heightPx*.028:heightPx*.058;
 drawAgain()
}
const wrap=x=>Math.atan2(sin(x),cos(x));
function spin(on){rotate=on;$('spin').setAttribute('aria-pressed',String(on));vel=drift=0;drawAgain()}
const pressed=(id,b)=>$(id).setAttribute('aria-pressed',String(b));
function refresh(){
 adjustPlaces();pressed("seats",mode==="seats");
 $('campSet').hidden=mode!=='camp';adjustBeds();$('kitchenSet').hidden=mode!=='galley';
 for(const name in views)pressed(name,name===mode);
 pressed('loft',options.upper&&!options.lower);pressed('bottomBed',options.lower&&!options.upper);pressed('bothBeds',options.upper&&options.lower);
 pressed('rearView',secondary==='back');$('rearView').textContent=secondary==='back'?'Разрез':'Изнутри';
 pressed('hatchView',secondary==='');pressed('cabinView',secondary==='cabin');pressed('sinkView',secondary==='sink');
 $('table').hidden=secondary==='cabin';$('table').previousElementSibling.hidden=secondary==='cabin';
 $('table').title=options.table?'Сложить столик':'Разложить столик';pressed('table',options.table);
 syncShade8();
 goal.slide=goal.frame;
 goal.reach=0;
 if(mode==='camp')syncCamp7();
 goal.openLeaf=mode==='galley'&&secondary!=='cabin'&&options.table?1:0;
 document.body.classList.toggle('interior',!!secondary);
 current=secondary?alternates[secondary].photo:mode==='sleep'?(options.upper?31:29):mode==='galley'&&options.table?16:views[mode].photo;
 if(prefs.matches)for(let k of Object.keys(goal))state[k]=k==='aim'?[...goal.aim]:goal[k];
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
function preset(k,keep=false,angle=''){
 if(mode==='climate'&&k==='climate'){climate9.view('main');return}
 if(mode==='climate')climate9.leave();
 if(mode==='camp'&&k!=='camp'){site7.edit=false;site7.privacy=false;frame7.drag=null}
 if(k==='camp'){
  site7.privacy=false;site7.edit=false;frame7.drag=null;
  site7.canopy??=true;site7.active=true;syncSky7()
 }
 panel7(false);
 if(specialMode())exitSpecial();
 if(fit.open){if(k==='sleep'&&keep){fitView(false);return}closeFit()}
 if(k==='seats'&&!keep&&!angle){sit(activeSeat);return}
 if(k==='climate')climate9.enter(mode,secondary);
 spin(false);mode=k;secondary=keep?secondary:angle;
 const target=secondary?alternates[secondary]:views[k];
 Object.assign(goal,target,{yaw:state.yaw+wrap(target.yaw-state.yaw),zoom:1,panX:0,panY:0});
 if(!secondary)goal.tilt=overviewTilt8(k);
 if(secondary){state.yaw=goal.yaw;state.tilt=goal.tilt;state.zoom=1;state.panX=state.panY=0;state.frame=goal.frame;state.reach=0}
 refresh()
 if(k==='climate')climate9.view('main',true)
}
function beds(upper,lower){options.upper=upper;options.lower=lower;refresh()}
$('loft').onclick=()=>beds(true,false);
$('bottomBed').onclick=()=>beds(false,true);
$('bothBeds').onclick=()=>beds(true,true);
$('rearView').onclick=()=>preset('sleep',false,secondary?'':'back');
$('cabinView').onclick=()=>preset('galley',false,'cabin');
$('sinkView').onclick=()=>preset('galley',false,'sink');
$('hatchView').onclick=()=>preset('galley');
$('table').onclick=()=>{options.table=!options.table;refresh()};
$('bodyPosts').onclick=$('body8').onclick=()=>changeShade8({ground:false});
$('groundPosts').onclick=$('ground8').onclick=()=>changeShade8({ground:true});
$('extension').oninput=$('reach8').oninput=e=>changeShade8({reach:clamp(e.target.valueAsNumber,1.2,tent.max)});
function setPanel(show){$('curtainPanel').hidden=!show;$('curtainSettings').setAttribute('aria-expanded',String(show))}
$('curtainSettings').onclick=()=>setPanel($('curtainPanel').hidden);
$('closePanel').onclick=()=>setPanel(false);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#privacy,#curtainPanel'))setPanel(false)});
function updateDrapes(){
 const nums=Object.keys(curtainLimits).map(zone=>{
  const k=+$(zone).value;goal[zone]=k*.01;
  if(prefs.matches)state[zone]=goal[zone];
  $(zone+'Out').textContent=k+' %';
  return k
 });
 let closed=nums.every(v=>v===100);
 $('curtainToggle').setAttribute('aria-pressed',closed?'true':nums.some(Boolean)?'mixed':'false');
 $('curtainToggle').title=closed?'Раздвинуть все шторки':'Задвинуть все шторки';
 $('curtainToggle').setAttribute('aria-label',$('curtainToggle').title);
 renderer.shadowMap.needsUpdate=true;drawAgain()
}
for(let zone in curtainLimits)$(zone).oninput=updateDrapes;
$('curtainToggle').onclick=()=>{
 const wasClosed=$('curtainToggle').getAttribute('aria-pressed')==='true';
 for(let zone in curtainLimits)$(zone).value=wasClosed?0:100;
 updateDrapes()
};
