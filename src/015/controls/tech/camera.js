 function pose(cam,instant=false){
  spin(false);
  Object.assign(goal,{yaw:state.yaw+wrap(cam.yaw-state.yaw),tilt:cam.tilt,fov:cam.fov,aim:cam.aim.slice(),depth:cam.depth,span:cam.span,zoom:1,panX:0,panY:0});
  if(instant||prefs.matches){
   for(const k of ['yaw','tilt','fov','span','depth','zoom','panX','panY'])state[k]=goal[k];
   state.aim=goal.aim.slice()
  }
  for(const name in areas)pressed(name+'9',which===name);
  if(mechanism)for(const id of mechanism===susp?['fore','aft']:['first','second'])pressed(id+(mechanism===susp?'12':'13'),id===which);
  refresh9()
 }
 function view(name,instant=false){
  selected='';opened=false;route='';which=name;panelState(false);
  if(!driving)backView=name;
  if(mechanism)return pose(mechanism.camera(name),instant);
  const cam=driving?driveViews[name]:areas[name];
  pose(driving&&name==='top'&&widthPx<560?{...cam,yaw:pi,depth:5.79,span:2.33}:cam,instant)
 }
 function focus(id){
  if(id==='motor'){
   selected='';which='motor';panelState(false);pose(driveViews.cabin);return
  }
  if(!id)return view(backView);
  const n=nodes[id];selected=id;which='';
  const {yaw,tilt,span}=n;
  const aim=id==='hr'?[-.51,.85,-.27]:id==='hv'?[-.145,.747,-.259]:n.a.toArray();
  pose({yaw,tilt,span,aim,depth:span*.75,fov:27});
  panelState(false)
 }
 function labels(w,hi,lo){
  const seg=$('leaders9'),bins=[[],[]],small=widthPx<=580,short=heightPx<=530;
  const limit=mechanism?Math.max(0,(lo-hi-w*(which==='main'||which==='top'||which==='under'?1.43:.94))/2-41):(which==='main'||which==='top'||which==='air')?Math.max(0,(lo-hi-w*.71*state.zoom)/2-55):0;
  const viewTop=hi,viewBottom=lo;
  hi+=limit;lo-=limit;
  let svg='';
  for(const n of mechanism?mechanism.nodes:driving?Object.values(drive.nodes):pins){
   const q=(driving&&n.id==='wheels'&&selected?V(0,.34,.05):n.a.clone()).project(eye),x=(q.x+1)*.5*widthPx,y=(1-q.y)*.5*heightPx;
   const simplify=mechanism?!mechanism.pinVisible(n,small||short,w):!driving&&!selected&&(['hc','hd'].includes(n.id)||which==='air'&&!['hv','hr','cr'].includes(n.id)||
     (short||small)&&['cp','cf','hf','cc','sr'].includes(n.id)&&(layers.hot||layers.cold));
   const tight=!selected&&(lo-hi<180||w<315);
   const essential=mechanism||driving||['hr','cr','mr'].includes(n.id);
   n.pin.hidden=simplify||tight&&!essential||driving&&which==='cabin'&&['wheels','shafts','front','rear'].includes(n.id)||driving&&!selected&&(small||short)&&['turbo','wheels','shafts'].includes(n.id)||!n.g.visible||q.z<0||q.z>1||x<4||x>w-4||y<viewTop||y>viewBottom||!!selected&&selected!==n.id;
   if(n.pin.hidden)continue;
   const side=selected?0:mechanism?.side?mechanism.side(n):mechanism&&widthPx<560&&heightPx>widthPx&&['main','top','under'].includes(which)?
     +(which==='main'?n.ax==='fore':n.ax==='aft'):driving||mechanism?n.lower:which==='under'?+(['hr','cp','cc','sr'].includes(n.id)):which==='cabin'?+(['hr','cp','cc','sr','mr'].includes(n.id)):n.lower;
   bins[side].push({n,x,y,width:n.pin.offsetWidth})
  }
  for(let side of [0,1]){
   const points=bins[side].sort((a,b)=>a.x-b.x);
   const sets=[[]];let len=0;
   for(const p of points){
    if(len+p.width+13>w&&len>0){sets.push([]);len=0}
    sets.at(-1).push(p);len+=p.width+6
   }
   for(let [row,items] of sets.entries()){
    if(!items.length)continue;
    const h=items[0].n.pin.offsetHeight;
    const margin=(short?0:small?3:12)+row*(h+5);
    const top=side?lo-h-margin:hi+margin;
    let right=w-6;
    for(let i=items.length-1;i>=0;i--){
     const p=items[i];p.left=Math.min(p.x-p.width/2,right-p.width);right=p.left-6
    }
    let left=6;
    for(const p of items){
     let {x,y,n,width}=p;p.left=Math.max(left,p.left);
     left=p.left+width+6;
     n.pin.style.transform='translate('+Math.round(p.left)+'px,'+Math.round(top)+'px)';
     const color=mechanism?mechanism.tones[n.kind]:driving?drive.tones[n.kind]:temp[n.kind],endX=p.left+width*.5,endY=side?top:top+h;
     const gap=(sets.length-row-1)*(h+5);
     const elbow=mix(endY,y,.25);
     const path=gap>0?'M'+x+' '+y+' L'+(p.left+4)+' '+(endY+(side?-1:1)*(gap+5))+' L'+(p.left+4)+' '+endY:
       'M'+x+' '+y+' L'+endX+' '+elbow+' V'+endY;
     svg+='<path d="'+path+'" stroke="'+color+'" opacity=".65"/><circle cx="'+x+'" cy="'+y+'" r="3.3" stroke="#f7fcff" fill="'+color+'"/>'
    }
   }
  }
  seg.innerHTML=svg
 }
