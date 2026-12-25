 function pause(){if(mechanism)return $(mechanism===susp?'play12':'play13').click();if(driving)return $('pause10').click();if(!$('play9').disabled){paused=!paused;refresh9()}}
 for(let name in areas)$(name+'9').onclick=()=>view(name);
 $('play9').onclick=$('pause9').onclick=pause;
 $('about9').onclick=()=>$('helpClimate9').showModal();
 $('expand9').onclick=()=>panelState(true);$('close9').onclick=()=>panelState(false);
 tech.addEventListener('click',e=>{if(e.target===tech)panelState(false)});
 mobile.addEventListener('change',()=>{panelState(false);drawAgain()});
 matchMedia('(max-width:559px) and (orientation:portrait)').addEventListener('change',()=>{
  if(mode!=='climate'||!mechanism)return;
  if(['main','top','under'].includes(which))view(which,true);
  else if(mechanism!==susp||['fshock','rshock'].includes(selected))pose(mechanism.camera(selected||which),true)
 });
 prefs.addEventListener('change',()=>{if(prefs.matches){paused=true;halt=true;for(const m of Object.values(benches))m.stop();if(mode==='climate')refresh9()}});
 $('in9').onclick=()=>zoom(1.24);$('out9').onclick=()=>zoom(1/1.24);
 $('leave9').onclick=()=>preset(previous||'outside',false,angle);
 $('hot9').onclick=()=>{layers.hot=!layers.hot;refresh9()};
 $('front11').onclick=()=>{frontOn=!frontOn;refresh9()};
 $('quickHot9').onclick=()=>{frontOn=layers.hot=!(frontOn||layers.hot);refresh9()};
 for(let [k,id] of [['cold','Cold'],['engine','Engine']]){
  $(k+'9').onclick=$('quick'+id+'9').onclick=()=>{layers[k]=!layers[k];refresh9()}
 }
 for(let id of ['extra9','flow9','pipes9','labels9','speed9','alpha9'])$(id).oninput=refresh9;
 for(let id of ['gallery','helpClimate9'])$(id).addEventListener('close',()=>{if(mode==='climate')drawAgain()});
 canvas.addEventListener('webglcontextrestored',()=>{last=''});
