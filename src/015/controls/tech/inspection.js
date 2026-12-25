 // 014. Указатель осмотра следует за выбранным узлом сцены, включая подписи и прямые ссылки.
 const inspection=(()=>{
  const order={
   climate10:[
    ['Отопление','hf','hc','hr','hd','hv'],
    ['Кондиционирование','cp','cc','cf','cr'],
    ['Охлаждение двигателя','motor','mr','sr']
   ],
   powertrain10:[
    ['Двигатель','diesel','turbo'],['Трансмиссия','auto','transfer','shafts'],
    ['Оси и колёса','front','rear','wheels']
   ],
   suspension12:[
    ['Передняя подвеска','upper','lower','knuckle','torsion','anchor','fshock','fbar','stops','cradle','cv'],
    ['Задняя подвеска','beam','coils','trailing','links','panhard','rshock','rbar','bumps']
   ],
   steering13:[
    ['От руля к рейке','steer','angle','shaft'],['Рулевой механизм','rack','tie','knuckles'],
    ['Гидроусилитель','pump','hoses']
   ],
   brakes13:[
    ['Тормозной привод','pedal','booster','master'],['ABS и магистрали','abs','sensors','hydro'],
    ['Передние тормоза','disc','caliper'],['Задние тормоза','drum','slave'],['Стояночный тормоз','parking','levers']
   ]
  };
  const names={climate10:'Климат',powertrain10:'Двигатель и трансмиссия',suspension12:'Подвеска',steering13:'Рулевое управление',brakes13:'Тормоза'};
  const card=$('card14'),menu=$('index14'),list=$('list14'),bar=$('progress14'),summary=$('summary14');
  const pad=i=>String(i).padStart(2,'0');
  let tab='',items=[],index=-1;
  function build(key){
   tab=key;index=-1;items=[];bar.replaceChildren();list.replaceChildren();
   $('heading14').textContent=names[key];
   const source=mechanism?Object.fromEntries(mechanism.nodes.map(n=>[n.id,n])):driving?drive.nodes:nodes;
   for(const [category,...ids] of order[key]){
    const label=document.createElement('h4'),group=document.createElement('div');
    label.textContent=category;list.append(label,group);
    for(const id of ids){
     const n=id==='motor'?{name:'1KZ под левым креслом',kind:'engine'}:source[id];
     const title=id==='turbo'?'Турбокомпрессор':n.name;
     const item=document.createElement('button'),num=document.createElement('span'),segment=document.createElement('i');
     num.textContent=pad(items.length+1);item.append(num,title);item.dataset.node=id;
     item.onclick=()=>{menu.close();go(id)};
     group.append(item);bar.append(segment);
     const tone=mechanism?mechanism.tones[n.kind]:driving?({front:'#80c8ff',rear:'#ffbf75'})[n.kind]:temp[n.kind];
     items.push({id,title,category,item,segment,tone,cut:n.cut||id==='fshock'||id==='rshock'})
    }
   }
  }
  function show(detail,overview='',photo=0){
   const key=section||(driving?'powertrain10':'climate10');
   if(tab!==key)build(key);
   const id=which==='motor'?'motor':selected;
   const i=items.findIndex(n=>n.id===id),n=items[i],total=items.length;
   if(i!==index||card.dataset.tab!==key||!id){
    index=i;card.dataset.tab=key;card.dataset.node=id;
    const title=n?.title||overview||({air:'Обдув',top:'Вид сверху',under:'Вид снизу',cabin:driving?'Вид слева':'Из салона'})[which]||'Общий вид';
    $('title14').textContent=title;
    $('title14').setAttribute('aria-label',n?title+', '+(i+1)+' из '+total:title);
    $('prev14').title='←  '+items[(i<0?total-1:(i+total-1)%total)].title;
    $('next14').title='→  '+items[(i+1)%total].title;
    $('count14').textContent=n?pad(i+1)+' / '+pad(total):total+' узлов';
    $('group14').textContent=n?.category||names[key];
    $('cutLabel14').hidden=!n?.cut;
    card.style.setProperty('--tone14',n?.tone||'var(--mint14)');
    $('actions10').hidden=!(driving&&drive.builders[id]);
    $('pic14').hidden=!photo;
    if(photo){
     $('pic14').textContent='Фото '+photo;
     $('pic14').onclick=()=>{current=photo-1;$('photos').click()}
    }
    items.forEach((v,j)=>{
     if(j===i)v.item.setAttribute('aria-current','true');else v.item.removeAttribute('aria-current');
     v.segment.className=j===i?'here14':j<i?'seen14':''
    });
    summary.scrollTop=0
   }
   if(summary.textContent!==detail)summary.textContent=detail
  }
  function go(id){
   if(mechanism)focusMechanism(id);
   else if(driving)driveFocus(id);
   else focus(id)
  }
  function step(dir){
   const start=index<0&&dir<0?0:index;
   go(items[(start+dir+items.length)%items.length].id)
  }
  $('prev14').onclick=()=>step(-1);$('next14').onclick=()=>step(1);
  $('all14').onclick=()=>{
   menu.showModal();
   const active=items[Math.max(index,0)].item;
   active.focus({preventScroll:true});
   if(index<0)list.scrollTop=0;else active.scrollIntoView({block:'center'})
  };
  $('close14').onclick=()=>menu.close();
  $('overview14').onclick=()=>{menu.close();view('main')};
  menu.addEventListener('close',drawAgain);
  list.addEventListener('keydown',e=>{
   const i=items.findIndex(v=>v.item===e.target);
   if(i<0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
   const cols=matchMedia('(max-width:470px)').matches?1:2;
   const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols,Home:0,End:items.length-1}[e.key];
   if(next===undefined)return;
   e.preventDefault();
   const button=items[Math.max(0,Math.min(next,items.length-1))].item;
   button.focus({preventScroll:true});button.scrollIntoView({block:'nearest'})
  });
  menu.addEventListener('click',e=>{
   if(e.target!==menu)return;
   const r=menu.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()
  });
  // Браузер прокручивает длинную сводку по вертикали. Горизонтальный жест остаётся на карточке.
  let touch=null,swiped=false;
  card.addEventListener('pointerdown',e=>{
   swiped=false;
   if(e.pointerType==='mouse'||!e.isPrimary){touch=null;return}
   touch={x:e.clientX,y:e.clientY,id:e.pointerId};
   e.target.setPointerCapture(e.pointerId)
  });
  card.addEventListener('pointercancel',()=>{touch=null});
  card.addEventListener('pointerup',e=>{
   if(!touch||e.pointerId!==touch.id)return;
   const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;
   if(abs(dx)>44&&abs(dx)>1.5*abs(dy)){swiped=true;step(dx<0?1:-1)}
  });
  card.addEventListener('click',e=>{
   if(swiped&&e.detail){e.preventDefault();e.stopPropagation()}
   swiped=false
  },true);
  function key(e){
   if(e.shiftKey||tech.classList.contains('open9')||e.target.matches('input,select,textarea,[contenteditable]'))return false;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    step(e.key==='ArrowLeft'?-1:1);return true
   }
   return false
  }
  return {show,key}
 })();
