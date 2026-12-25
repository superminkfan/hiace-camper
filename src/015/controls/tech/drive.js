 function driveFocus(id){
  if(!id)return view('main');
  selected=id;which='';opened=false;route='';panelState(false);drivePose()
 }
 function drivePose(){
  const n=drive.nodes[selected],inside=opened&&selected==='diesel';
  let {yaw,tilt,span}=n;
  if(inside){yaw=pi/2;tilt=.045;span=.94}
  if(opened&&selected==='turbo'){yaw=-1.05;tilt=.36;span=.43}
  if(opened&&selected==='transfer'){yaw=1.09;tilt=.61;span=.77}
  if(opened&&selected==='auto'){yaw=1.39;tilt=.25;span=1.13}
  if(opened&&['front','rear'].includes(selected)){yaw=selected==='front'?2.51:.67;tilt=.47;span=.58}
  pose({yaw,tilt,span,aim:selected==='wheels'?[0,.34,.05]:selected==='shafts'?[.35,.312,.04]:n.a.toArray(),depth:inside?.722:span*.72,fov:26})
 }
 function toggleCut(){
  if(!drive?.builders[selected])return;
  opened=!opened;route='';panelState(false);drivePose()
 }
 function followRoute(id){
  opened=false;route=route===id?'':id;panelState(false);
  if(!route)return drivePose();
  const front=route==='front';
  pose({...driveViews.under,aim:[.12,.33,front?.85:-.625],span:3.26,depth:2.33,tilt:-1.44})
 }
 $('toFront10').onclick=()=>followRoute('front');$('toRear10').onclick=()=>followRoute('rear');
 function cycleText(){
  if(!driving||drive.cut!=='diesel')return;
  const i=+$('cylinder10').value,value=drive.cycle(i);
  if($('cycle10').textContent!==value){
   $('cycle10').textContent=value;
   $('event10').textContent='№'+(i+1)+' · '+value
  }
 }
 function updateSpeed(){
  const v=+$('speed10').value,scenario=$('mode10').value;
  const keep=driveState?.scenario===scenario&&abs(driveState.speed-v)<12;
  const s=driveState=calcDrive10(v,scenario,keep?driveState.gear:0);
  const number=Math.round,rev=q=>number(q)+' об/мин';
  $('km10').value=v;$('gear10').textContent='D'+s.gear;$('rpm10').value=number(s.engine);
  $('speed10').setAttribute('aria-valuetext',v+' км/ч');
  $('scenario10').textContent=!v?'Холостой ход':({cruise:'Ровный ход',pull:'Разгон',climb:'Подъём',brake:'Торможение',slip:'Буксует левое переднее'})[scenario];
  $('event10').textContent=!v?'Стоянка':s.flow<0?'К мотору':!s.flow?'Накат':s.slip?'Пробуксовка':s.locked?'Блокировка':'Скольжение';
  $('front10').textContent='Перед '+(s.split?'≈50%':'—');
  $('rear10').textContent='Зад '+(s.split?'≈50%':'—');
  $('load10').textContent=(!v?'Двигатель работает, колёса стоят.':s.flow<0?'Колёса приводят двигатель.':!s.flow?'На малой скорости связь разомкнута.':s.slip?'Буксует левое переднее колесо. Доли момента неизвестны.':s.locked?'Гидротрансформатор заблокирован.':'Насос вращается быстрее турбины.')+' Вход АКПП · '+rev(s.input)+'.';
  const notes={
   diesel:'Коленвал · '+rev(s.engine)+'. За два оборота проходят четыре такта. Порядок работы 1 → 3 → 4 → 2. Синий клапан впуска, оранжевый — выпуска.',
   turbo:'Газы вращают оранжевую турбину и через вал — синий компрессор. Стрелки показывают вход газов и выход воздуха. Темп условный и зависит от нагрузки.',
   auto:'Золотое колесо насоса · '+rev(s.engine)+', синее турбинное · '+rev(s.input)+'. Подсвечена ступень '+s.gear+' из четырёх. Условная схема АКПП A340F.',
   transfer:'Вход · '+rev(s.output)+'. '+(s.slip?'Передний выход быстрее заднего.':s.split?'При равном сцеплении принято деление пополам.':'Тяги от мотора нет.')+' Межосевой механизм условный.',
   front:'Левое · '+rev(s.wheels[3])+', правое · '+rev(s.wheels[2])+'. '+(s.slip?'Сателлиты вращаются на своей оси.':'Сателлиты неподвижны относительно корпуса.'),
   rear:'Обе полуоси · '+rev(s.wheels[0])+'. Ведущая шестерня вращает венец. Главная пара 4,100.',
   shafts:'Передний · '+rev(s.front)+', задний · '+rev(s.rear)+'. Передний выход предположительно слева. Задний вал проходит между баком и выхлопом.',
   wheels:'Скорость без скольжения · '+rev(s.wheels[0])+'. '+(s.slip?'Левое переднее · '+rev(s.wheels[3])+'.':'Радиус качения принят равным 346 мм.')
  };
  let detail=notes[selected]||'Выберите узел на схеме. Голубая ветвь ведёт к передним колёсам, оранжевая — к задним. Доли момента примерные.';
  if(route)detail=route==='front'?'От бокового выхода раздатки вдоль АКПП к переднему редуктору и двум ШРУСам. Кардан · '+rev(s.front)+'.':'От заднего выхода раздатки к главной передаче и полуосям моста. Кардан · '+rev(s.rear)+'.';
  inspection.show(detail);
  $('cycle10').textContent='';cycleText();
  drive.update(s,0);drawAgain()
 }
 function refreshDrive(){
  const n=drive.nodes[selected];
  $('branch10').hidden=!['transfer','shafts'].includes(selected);
  pressed('toFront10',route==='front');pressed('toRear10',route==='rear');
  $('photo10').hidden=selected!=='diesel';
  $('cut10').textContent=opened?'Закрыть разрез':'Открыть разрез';pressed('cut10',opened);
  $('cylinder10').hidden=!(opened&&selected==='diesel');
  $('pause10').innerHTML=halt?playSvg:pauseSvg;
  $('pause10').setAttribute('aria-label',halt?'Запустить':'Пауза');
  $('rate10').value=(+$('tempo10').value).toFixed(1).replace('.',',')+'×';
  $('opacity10').value=$('alpha10').value+'%';
  opacity.value=(1-$('alpha10').valueAsNumber/100)*(n?(opened?.1:.34):1);
  $('marks9').hidden=!$('labels10').checked&&!n;
  drive.show(selected,opened,$('flux10').checked,$('alpha10').valueAsNumber<100,route,which==='cabin');
  for(const q of Object.values(drive.nodes)){
   const active=q===n;
   q.pin.hidden=!!n&&!active;
   pressed(q.pin.id,active);
   q.pin.textContent=active?q.name+(drive.builders[q.id]?(opened?' · Закрыть разрез':' · Разрез'):' · Назад'):q.name
  }
  updateSpeed();frame=''
 }
 $('powertrain10').onclick=()=>{if(!driving)toggleSection(true)};
 $('climate10').onclick=()=>{if(driving||mechanism)toggleSection(false)};
 for(const id of ['suspension12','steering13','brakes13'])$(id).onclick=()=>{if(section!==id)toggleSection(false,false,id)};
 $('section13').onchange=()=>{$($('section13').value).click()};
 for(const id of ['alpha13','tires13','labels13'])$(id).oninput=refresh9;
 for(const id of ['fore','aft'])$(id+'12').onclick=()=>view(id);
 for(const id of ['alpha12','tires12','labels12'])$(id).oninput=refresh9;
 $('mode10').onchange=$('speed10').oninput=updateSpeed;
 $('cut10').onclick=toggleCut;$('cylinder10').onchange=cycleText;
 $('photo10').onclick=()=>{current=38;$('photos').click()};
 $('pause10').onclick=()=>{halt=!halt;refreshDrive()};
 for(const id of ['alpha10','labels10','flux10','tempo10'])$(id).oninput=refreshDrive;
