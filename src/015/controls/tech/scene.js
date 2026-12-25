 const tech=$('tech9'), panel=$('systems9'), el=$('marks9');
 const temp={hot:'#ff6666',cold:'#55b4ff',engine:'#54dbbc'};
 const scene9=new T.Scene(),sky9=new T.Scene(),eye=new T.PerspectiveCamera(24,1,.015,100);
 let target=null,ready=false,previous='',angle='',last='',frame='',unit=1,selected='',which='main';
 let paused=prefs.matches,clock=0, opacity={value:.25};
 const layers={hot:true,cold:true,engine:true};
 // 011. Своя компоновка, не меняющая салон, «Ночлег» и «Прогулку».
 const layout={upper:false,lower:false},furniture={},outerAlpha={value:1};
 let frontOn=true,backView='main';
 const rearIDs=['hr','hd','hv','hc'];
 const outlet=[-.268,.643,-.4265];
 const passage=[[-.713,.695,-.255],[-.713,.644,-.30],[-.713,.643,-.505],
                [-.688,.643,-.586],[-.608,.643,-.611],[-.37,.643,-.611],
                [-.295,.643,-.587],[-.268,.643,-.532],outlet];
 const bedAlpha={value:1};
 const mobile=matchMedia('(max-width:850px),(max-height:530px)');
 const nodes={},net={},jets=[],housings=[],motor=group(scene9);
 const areas={
  main:{...views.climate,yaw:1.13,tilt:.24},
  air:{...views.climate,yaw:1.06,tilt:.177,span:3.94,depth:2.46,aim:[0,1.33,-.126]},
  top:{...views.climate,yaw:-pi/2,tilt:1.55,depth:3.85,aim:[0,1,.03]},
  under:{...views.climate,yaw:-.89,tilt:-.83,span:3.9,depth:3.22,aim:[0,.51,1.27]},
  cabin:{...views.climate,yaw:pi-.051,tilt:.097,span:3.12,depth:2.6,fov:57,aim:[0,1.28,.58]}
 };
 // Якоря и ракурсы в локальной системе Hiace. Вправо по ходу движения — минус X.
 const parts=[
  ['hr','hot','Задняя печка',[-.713,.816,-.255],1,.85,.39,1.72,'Вентилятор подаёт воздух через горячий радиатор в нижний канал правого борта. Положение блока принято по аналогам H100.'],
  ['hv','hot','Диффузор под диваном',outlet,1,.52,.36,1.45,'Чёрная решётка в основании двухместного дивана за ножкой стола. Подключение к печке предполагается.',24],
  ['hd','hot','Воздуховод',[-.513,.643,-.611],1,.67,.67,1.68,'От правого борта канал поворачивает под двухместный диван к решётке. Скрытая трасса условна.',24],
  ['hc','hot','Регуляторы печки',[-.726,1.027,.69],0,1.32,.08,1.1,'Ползунки температуры и вентилятора за водителем. Выход тёплого воздуха расположен ниже, под дальним диваном.',31],
  ['hf','hot','Передняя печка',[-.05,1.043,2.112],0,-.84,.36,1.67,'Под панелью приборов. Нагревает воздух для обдува стекла и ног водителя и пассажира.',35],
  ['cr','cold','Задний испаритель',[0,2.051,1.14],0,2.58,-.34,2.24,'Потолочный блок над кабиной обдувает жилую часть через четыре дефлектора. Корпус и переключатель видны на фото.',28],
  ['cf','cold','Передний испаритель',[.382,1.035,2.112],0,.57,.27,1.8,'За панелью со стороны пассажира. Воздух остывает и теряет влагу, затем поступает к дефлекторам кабины.',35],
  ['cp','cold','Компрессор',mount10.point(...mount10.cp),1,-.85,-.26,1.23,'У двигателя под кабиной. Компрессор сжимает хладагент для обоих испарителей. Положение привода показано условно.',39],
  ['cc','cold','Конденсор',[0,.241,2.195],1,-.36,-.97,1.87,'Внизу за передним бампером. Хладагент отдаёт тепло наружному воздуху. Сверху установлен электровентилятор.'],
  ['mr','engine','Радиатор двигателя',[0,.606,1.852],1,-.58,.29,1.86,'Основной радиатор стоит вертикально перед двигателем. Через него проходит антифриз, связанный с обеими печками.',39],
  ['sr','engine','Доп. радиатор',[0,.326,2.195],1,-1.13,-.25,1.72,'Возможная комплектация H100. Горизонтальный радиатор над конденсором включается в контур двигателя. На этой машине не подтверждён.']
 ];
 const pins=[];
 for(const [id,kind,name,p,lower,yaw,tilt,span,note,photo] of parts){
  const g=group(scene9,...p),pin=document.createElement('button');
  const a=V(...p);
  nodes[id]={id,kind,name,g,a,lower,yaw,tilt,span,note,photo,pin};
  pin.textContent=name;pin.id='mark9'+id;pin.style.setProperty('--tone',temp[kind]);
  pin.onclick=()=>focus(id===selected?'':id);el.append(pin);pins.push(nodes[id]);
 }
 const colors={hot:0xff4840,cold:0x238bff,engine:0x2ad8ab};
 const skin=(c,r=.35,m=.39,shine=.06)=>mat(c,m,r,{emissive:c,emissiveIntensity:shine});
 const metal=skin(0xa6bacd,.32,.72),iron=skin(0x263e53,.42,.45),dark=skin(0x102233),rub=skin(0x12212a,.6,.16),alloy=skin(0xe4f0f3,.23,.7);
 const paint9={},bright9={},ret={};
 for(const k of Object.keys(colors)){
  const c=colors[k];
  paint9[k]=skin(c,.32,.38,.32);
  bright9[k]=new T.MeshBasicMaterial({color:temp[k],toneMapped:false});
  ret[k]=skin(new T.Color(c).lerp(new T.Color(0xffffff),.128),.34,.42,.13);
  net[k]=group(scene9);
 }
 const extra=group(net.engine),direct=group(net.engine);
 const frontPipe=group(scene9),heaterFeed=group(scene9);
