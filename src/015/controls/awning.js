// Положение маркизы общее для плана, лагеря и прогулки.
function syncShade8(){
 const open=!!site7.canopy;
 for(const [bodyId,groundId,slider,output] of [['bodyPosts','groundPosts','extension','distance'],['body8','ground8','reach8','distance8']]){
  pressed(bodyId,!options.ground);pressed(groundId,options.ground);
  $(slider).value=options.reach;$(output).textContent=metres7(options.reach)+' м'
 }
 $('toggleShade8').textContent=open?'Свернуть маркизу':'Развернуть маркизу';
 $('walkShade8').title=open?'Маркиза · '+$('distance8').textContent:'Маркиза свёрнута';
 pressed('walkShade8',open)
}
function shadePanel8(show){
 $('awningPanel8').hidden=!show;
 $('walkShade8').setAttribute('aria-expanded',String(show));
 if(show){stopWalking();panel7(false);syncShade8()}
}
function changeShade8(settings){
 Object.assign(options,settings);
 if(mode==='camp'){refresh();return}
 syncShade8();renderer.shadowMap.needsUpdate=true;drawAgain()
}
function toggleShade8(){
 site7.canopy=!site7.canopy;
 syncShade8();renderer.shadowMap.needsUpdate=true;drawAgain()
}
$('walkShade8').onclick=()=>shadePanel8($('awningPanel8').hidden);
$('closeShade8').onclick=()=>shadePanel8(false);
$('toggleShade8').onclick=toggleShade8;
$('viewShade8').onclick=()=>{shadePanel8(false);jump6('awning')};
