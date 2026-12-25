 function refresh9(){
  tech.classList.toggle('compare10',!driving&&which==='motor');
  arrange();
  if(mechanism){
   const number=mechanism===susp?'12':'13',alpha=$('alpha'+number).valueAsNumber;
   opacity.value=(1-alpha/100)*(selected?.12:['fore','aft','first'].includes(which)?.32:1);
   $('opacity'+number).value=alpha+'%';
   el.hidden=!$('labels'+number).checked;
   const {detail,overview}=mechanism.show(which,selected);
   inspection.show(detail,overview);frame='';drawAgain();return
  }
  if(driving)return refreshDrive();
  const inspect=which==='motor',active=nodes[selected],airView=which==='air';
  const studyRear=rearIDs.includes(selected),pipes=$('pipes9').checked;
  pressed('front11',frontOn);
  // При осмотре скрытого узла показываем его до следующего перехода. Настройки остаются прежними.
  for(const [key,val] of Object.entries(layers)){
   const upper=key[0].toUpperCase()+key.slice(1);
   pressed(key+'9',val);pressed('quick'+upper+'9',val);
   net[key].visible=(val||inspect&&key==='engine'||active?.kind===key)&&pipes;
   dim(net[key],airView?.103:inspect&&key!=='engine'?.14:active&&active.kind!==key ? .098 : 0)
  }
  $('extra9').disabled=!layers.engine;
  pressed('quickHot9',layers.hot||frontOn);
  frontPipe.visible=pipes&&(frontOn||selected==='hf');heaterFeed.visible=pipes&&(frontOn||layers.hot||active?.kind==='hot');
  dim(frontPipe,airView||studyRear||inspect||active&&active.kind!=='hot'?.086:0);
  dim(heaterFeed,airView||inspect||active&&active.kind!=='hot'?.086:0);
  motor.visible=inspect||frontOn||layers.hot||layers.engine||layers.cold;
  dim(motor,airView?.058:active?.kind==='cold'||active?.kind==='hot' ? .108 : 0);
  extra.visible=selected==='sr'||$('extra9').checked;direct.visible=!extra.visible;
  if(ready)housings[0].position.z=layers.engine&&extra.visible ? .172 : .089;
  opacity.value=(100-$('alpha9').valueAsNumber)/100;
  $('alphaValue9').value=$('alpha9').value+'%';
  $('speedValue9').value=$('speed9').value.replace('.',',')+'×';
  const zones={bed:layout.lower,day:!layout.lower,duct:true,loft:layout.upper,open:!layout.upper,front:true};
  for(const {obj,zone,kind} of jets){
   // На крупном плане оставляем струи осматриваемой части, не меняя тумблеры.
   const related=studyRear?(kind==='hot'&&zone!=='front'):selected==='cr'?kind==='cold'&&zone!=='front':
    selected==='hf'||selected==='cf'?zone==='front'&&kind===active.kind:true;
   const on=zone==='front'&&kind==='hot'?frontOn:layers[kind];
   obj.visible=!inspect&&$('flow9').checked&&zones[zone]&&on&&related;
   obj.material.uniforms.uAir.value=airView&&zone==='front'?.075:
    (selected==='hr'||selected==='hd'||selected==='hc')&&zone!=='duct'?.165:1;
  }
  const airOn=jets.some(j=>j.obj.visible);
  for(const b of [$('play9'),$('pause9')]){
   const label=paused?'Запустить потоки':'Пауза';
   b.innerHTML=(paused?playSvg:pauseSvg)+(b.id==='play9'?label:'');
   b.setAttribute('aria-label',label);b.disabled=!airOn
  }
  $('speed9').disabled=!airOn;
  $('marks9').hidden=inspect||!$('labels9').checked;
  for(const n of pins){
   n.g.visible=n===active||isActive(n);n.pin.hidden=!n.g.visible;pressed(n.pin.id,n.id===selected)
   const rear=rearIDs.includes(n.id);
   dim(n.g,airView&&!rear&&n.id!=='cr'?.058:inspect&&n.id!=='cp'&&n.kind!=='engine'?.06:
    studyRear&&rear&&n.id!=='hc'?0:active&&active!==n?(active.kind===n.kind?.133:.043):0)
  }
  if(inspect||active){
   const detail=inspect?'1KZ под левым передним креслом. Зелёные патрубки идут к радиатору. Переключите раздел, чтобы увидеть АКПП в том же ракурсе.':active.note;
   inspection.show(detail,'',inspect?39:active.photo);
  }else{
   const total=pins.filter(q=>!['cp','hd','hv','hc'].includes(q.id)&&q.g.visible).length;
   const detail=airView&&$('flow9').checked?explainAir():'';
   inspection.show(detail||(total?'Теплообменников на схеме — '+total+'. Трассы и потоки условны.':'Включите печки, кондиционер или охлаждение мотора.'));
  }
  frame='';drawAgain()
 }
