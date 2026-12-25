 let shell;
 function isActive(n){return n.id==='hf'?frontOn:layers[n.kind]&&(n.id!=='sr'||$('extra9').checked)}
 function arrange(){
  const upper=!driving&&!mechanism&&layout.upper,lower=!driving&&!mechanism&&layout.lower;
  furniture.upper.visible=upper;furniture.stowed.visible=!upper;
  furniture.lower.visible=lower;furniture.seats.visible=!lower;
  const study=!driving&&!mechanism&&(which==='air'||rearIDs.includes(selected)||selected==='cr');
  furniture.plinth.visible=!driving&&!mechanism;
  outerAlpha.value=study?.3:1;
  bedAlpha.value=driving||mechanism?.55:selected&&study?.65:study?1.49:1;
  for(const [key,shown] of Object.entries(layout)){
   const id=key+'11',el=$(id);
   pressed(id,shown);el.querySelector('small').textContent=(shown?'Разложен':'Сложен')+(key==='upper'?'ы':'а');
  }
 }
 for(const key of Object.keys(layout))$(key+'11').onclick=()=>{
  layout[key]=!layout[key];refresh9()
 };
 function explainAir(){
  const heat=layout.lower?'Тепло выходит из-под кровати в боковой проход.':'Тёплый воздух огибает ножку стола и поднимается у его краёв.';
  const cold=layout.upper?'Холодный воздух проходит над полками и опускается за их краем.':layout.lower?'Холодный воздух опускается прямо к кровати.':'Воздух от кондиционера опускается между диванами.';
  return [layers.hot?heat:'',layers.cold?cold:''].filter(Boolean).join(' ')
 }
 function panelState(open){
  tech.classList.toggle('open9',open);
  $('expand9').setAttribute('aria-expanded',String(open));
  if(open)panel.scrollTop=0
 }
 const playSvg='<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8Z"/></svg>';
 const pauseSvg='<svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="3"/></svg>';
 // В приближении приглушаем соседние детали, в том числе второй теплообменник в пакете.
 const muted=new Map();
 function dim(root,amount){
  if(root.userData.fade===amount)return;
  root.userData.fade=amount;
  root.traverse(o=>{
   if(!o.isMesh)return;
   const original=o.userData.stock??=o.material;
   if(!amount){o.material=original;return}
   const key=original.uuid+'-'+amount;
   if(!muted.has(key)){
    const m=original.clone();m.transparent=true;m.opacity=amount;m.depthWrite=false;m.side=T.FrontSide;
    muted.set(key,m)
   }
   o.material=muted.get(key)
  })
 }
 // Раздел 010 разделяет камеру, фон и цикл отрисовки с «Климатом».
 let driving=false,drive,legacy,runGhost,driveState,opened=false,halt=prefs.matches,route='';
 const driveViews={
  main:{...views.climate,aim:[0,.825,0],yaw:-1.19,tilt:.39,depth:3.37,span:6.16},
  top:areas.top,
  under:{...areas.top,aim:[0,.34,.06],tilt:-1.28,span:5.72,depth:2.46},
  cabin:{...areas.main,yaw:pi/2,tilt:.038,aim:[.24,.611,1.114],span:2.59,depth:1.66}
 };
 // Общая камера и разметка для трёх механических стендов.
 let mechanism=null,section='',susp;
 const benches={};
