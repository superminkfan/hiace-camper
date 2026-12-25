 function focusMechanism(id,instant=false){
  if(!id)return view(selected?backView:'main');
  if(!selected)backView=which;
  selected=id;which='';panelState(false);pose(mechanism.camera(id),instant)
 }
 function toggleSection(on,keep=true,key=''){
  if(key||mechanism)keep=false;
  if(mechanism)mechanism.root.visible=false;
  if(key&&!benches[key]){
   const args=[scene9,skin,dim,el,focusMechanism,playSvg,pauseSvg];
   benches[key]=key==='suspension12'?(susp=suspension12(...args)):chassis13(...args,key==='brakes13')
  }
  section=key;mechanism=benches[key]||null;
  if(mechanism){mechanism.root.visible=true;mechanism.activate?.()}
  const braking=key==='brakes13',newBench=braking||key==='steering13';
  const heading=braking?'Тормоза':newBench?'Рулевое управление':'Подвеска';
  tech.classList.toggle('susp12',key==='suspension12');
  tech.classList.toggle('chassis13',newBench);
  tech.classList.toggle('braking13',braking);
  for(const id of ['suspension12','steering13','brakes13'])pressed(id,key===id);
  $('section13').value=key||(on?'powertrain10':'climate10');
  const paired=keep&&!selected&&((!on&&which==='cabin')||(on&&which==='motor'));
  const keepPose=keep&&!selected&&which!=='cabin'&&which!=='motor'&&which!=='air';
  if(!on)backView=keepPose?which:'main';
  if(on&&!drive){
   drive=powertrain10(scene9,skin,dim);
   for(const n of Object.values(drive.nodes)){
    const pin=n.pin=document.createElement('button');
    pin.id='mark10'+n.id;pin.style.setProperty('--tone',drive.tones[n.kind]);pin.textContent=n.name;
    pin.onclick=()=>{if(selected===n.id&&drive.builders[n.id])toggleCut();else driveFocus(n.id===selected?'':n.id)};
    el.append(pin)
   }
  }
  driving=on;opened=false;route='';selected='';panelState(false);
  tech.classList.toggle('drive10',on);
  pressed('climate10',!on&&!mechanism);pressed('powertrain10',on);
  panel.setAttribute('aria-label',mechanism?heading:on?'Двигатель и трансмиссия':'Настройки климата');
  panel.querySelector('h3').lastChild.nodeValue=mechanism?heading:on?'Трансмиссия':'Климат';
  panel.querySelector('h3 svg').style.display=on||mechanism?'none':'';
  $('expand9').lastChild.nodeValue='Панель';
  $('cabin9').textContent=on?'Слева':'Из салона';
  for(const g of legacy)g.visible=!on&&!mechanism;
  runGhost.visible=!on&&!mechanism;
  panel.scrollTop=0;
  if(drive)drive.root.visible=on;
  for(const pin of el.querySelectorAll('button'))pin.hidden=true;
  $('leaders9').replaceChildren();last=frame='';
  if(paired){if(on)view('cabin',true);else focus('motor')}
  else if(keepPose)refresh9();else view('main',true)
 }
