/* @include controls/views-seats.js */
/* @include controls/sleep-people.js */
/* @include controls/sleep-comparison.js */

/* @include controls/sleep.js */

/* @include controls/modes.js */

/* @include controls/mirrors.js */

/* @include controls/camera.js */
/* @include controls/input.js */
/* @include controls/fullscreen.js */
/* @include controls/walk-places.js */
/* @include controls/walk-actions.js */
/* @include controls/walk-movement.js */
/* @include controls/walk-input.js */

/* @include controls/drawings.js */
/* @include controls/measurements.js */

/* @include controls/terrain.js */
/* @include controls/landscape.js */

/* @include controls/camp-gear.js */

/* @include controls/lighting.js */
/* @include controls/weather.js */

/* @include controls/awning.js */

/* @include controls/camp-plan.js */

/* @include controls/engine-mount.js */
const climate9=(()=>{
 /* @include controls/tech/scene.js */
 /* @include controls/tech/heat-exchangers.js */
 /* @include controls/tech/climate.js */
 /* @include controls/tech/pipes.js */
 /* @include controls/tech/airflow.js */
 /* @include controls/tech/shell.js */
 /* @include controls/tech/layers.js */
 /* @include controls/tech/inspection.js */

 /* @include controls/tech/sections.js */
 /* @include controls/tech/drive.js */
 /* @include controls/tech/refresh.js */
 /* @include controls/tech/camera.js */
 /* @include controls/tech/render.js */
 /* @include controls/tech/input.js */
 return {
  get furniture(){return furniture},get suspension(){return susp},get mechanism(){return mechanism},get driving(){return driving||!!mechanism},get drive(){return drive},get driveState(){return driveState},get stopped(){return halt},get eye(){return eye},get motor(){return motor},get unit(){return unit}, get elapsed(){return clock},get jets(){return jets},get nodes(){return nodes},
  render,tick,view,focusMechanism,
  enter(k,pos){
   previous=k;angle=pos;setPanel(false);panel7(false);pointers.clear();
   if(!ready){shell=ghost();mechanics();tubes();
    for(const z of ['front','duct','day','bed'])windField('hot',z);
    for(const z of ['front','open','loft'])windField('cold',z);
    legacy=scene9.children.filter(v=>!v.isLight);ready=true}
   document.body.classList.add('tech9');tech.hidden=false;
   panelState(false);last=frame='';if(driving||mechanism)toggleSection(false,false)
  },
  leave(){
   document.body.classList.remove('tech9');tech.hidden=true;panelState(false);
   scene9.background=null;target?.dispose();target=null;last='';pointers.clear();
   renderer.shadowMap.needsUpdate=true
  },
  key(e){
   if(inspection.key(e))return true;
   if(e.key==='Escape'){
    if(tech.classList.contains('open9'))panelState(false);
    else if(selected||which==='motor')view('main');
    else $('leave9').click();
    return true
   }
   if(e.code==='Space'&&(e.target.matches('#next14,#prev14')||!e.target.matches('input,select,button:focus-visible'))){if(!e.repeat)pause();return true}
   return false
  }
 }
})();
/* @include controls/startup.js */
