const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const [file,dir]=process.argv.slice(2);
(async()=>{
 const options={headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']};
 if(process.platform==='darwin')options.executablePath='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const browser=await chromium.launch(options);
 try{
 const errors=[],network=[];
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:true});
 await page.context().setOffline(true);
 page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,600))});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
 if(dir)await fs.mkdir(dir,{recursive:true});
 await page.goto(pathToFileURL(path.resolve(file)).href);
 page.setDefaultTimeout(7500);
 const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const click=async id=>{await page.click('#'+id);await wait()};
 const snap=async name=>{if(dir)await page.screenshot({path:path.join(dir,name+'.png')})};
 const check=async fn=>assert.equal(await page.evaluate(fn),true,fn.toString().slice(0,180));
 const input=async(id,value)=>{
  await page.evaluate(([id,value])=>{
   const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))
  },[id,value]);
  await wait()
 };
 // Сверяем заданный рост с длиной реальной сетки от волос до носков.
 // Край внизу определён по основанию подушки. Наверху берём только ткань.
 const measure=async()=>{
  const results=await page.evaluate(()=>{
   van.updateMatrixWorld(true);
   const pads=[bunk,night].map((part,k)=>{
    const b=new T.Box3();
    part.traverse(o=>{
     if(o.isMesh&&o.material===occluded.get(k?edgeSeat:berthMat))b.expandByObject(o,true)
    });
    if(b.isEmpty())throw new Error('Нет поверхности '+k);
    return b
   });
   return fit.figures.map(({root,head,body},i)=>{
    const shape=new T.Box3().setFromObject(head,true).expandByObject(body,true),pad=pads[i<2?0:1];
    const headGap=(rest.front?pad.max.z-shape.max.z:shape.min.z-pad.min.z)*100;
    const footGap=(rest.front?shape.min.z-pad.min.z:pad.max.z-shape.max.z)*100;
    const size=shape.getSize(V()).z*100;
    if(Math.abs(size-fit.heights[i])>.001 || Math.abs(headGap-fit.inset)>.01 ||
     Math.round(footGap)!==lengthAt(i).gap || $('feet'+i).textContent!==gapText(Math.round(footGap)))throw new Error(JSON.stringify({i,size,headGap,footGap,fitSize:fit.heights[i]}));
    return [size,headGap,footGap].map(Math.round)
   })
  });
  return results
 };
 await click('sleep');await check(()=>options.upper&&!options.lower&&!fit.seen);
 await click('people');await check(()=>fit.open&&fit.present.every(Boolean)&&bunk.visible&&night.visible&&!day.visible&&sleepers.visible);
 assert.deepEqual(await measure(),[[180,8,9],[165,8,24],[175,8,21],[160,8,36]]);
 await snap('side');
 await click('fitPlan');await wait();
 await check(()=>fit.top&&$('footGuide').querySelectorAll('g').length===4&&bunk.position.x===0&&night.position.x===0);
 await measure();await snap('plan');
 for(let i=0;i<4;i++){
  await click('occupy'+i);
  assert.equal(await page.evaluate(i=>!fit.figures[i].root.visible&&$('feet'+i).textContent==='Пусто'&&$('footGuide').querySelectorAll('g').length===3,i),true);
  if(i===2)await snap('three');
  await click('occupy'+i)
 }
 await click('fitAll');await check(()=>!fit.present.some(Boolean)&&fit.figures.every(p=>!p.root.visible)&&!$('footGuide').querySelector('g'));
 await click('fitAll');await measure();
 const setNumber=async(i,n)=>{
  const el=page.locator('#cm'+i);await el.fill(String(n));await el.press('Enter');await wait()
 };
 await setNumber(0,200);await setNumber(1,90);await input('stature2',220);await input('stature3',196);
 assert.deepEqual(await measure(),[[200,8,-11],[90,8,99],[220,8,-24],[196,8,0]]);
 await check(()=>$('feet0').classList.contains('over')&&!$('feet3').classList.contains('over'));
 await snap('overhang');
 await click('fitFlip');await measure();await input('insetValue',0);await measure();
 await input('insetValue',25);await measure();await click('fitSide');await measure();
 await click('fitFlip');await measure();
 await setNumber(2,300);await setNumber(1,1);
 await check(()=>fit.heights[2]===220&&fit.heights[1]===90&&$('cm1').value==='90');
 await input('insetValue',8);
 for(let i=0;i<4;i++)await input('stature'+i,180);
 assert.deepEqual(await measure(),[[180,8,9],[180,8,9],[180,8,16],[180,8,16]]);
 await click('fitPlan');await snap('same');await click('fitSide');
 console.log('Четыре независимых места, все вместе, обе ориентации, рост 90–220 см, отступ 0–25 см, запас, ноль и свес проверены по геометрии');
 const start=await page.evaluate(()=>camera.position.toArray());
 await page.mouse.move(594,364);await page.mouse.down();await page.mouse.move(799,440,{steps:5});await page.mouse.up();
 await page.waitForFunction(()=>Math.abs(state.yaw-goal.yaw)<.01);assert.notDeepEqual(await page.evaluate(()=>camera.position.toArray()),start);
 await click('home');await click('plus');await click('plus');await page.waitForFunction(()=>state.zoom>1.53);
 await snap('closer');await click('fitDone');
 await check(()=>!fit.open&&!secondary&&fit.figures.every(p=>p.root.visible&&p.head.visible));
 await click('loft');await check(()=>fit.figures[0].root.visible&&!fit.figures[2].root.visible);
 await click('bottomBed');await check(()=>!fit.figures[1].root.visible&&fit.figures[3].root.visible);
 await click('bothBeds');
 for(let i=0;i<4;i++){
  await click('sleepSpot'+(i+1));await check(()=>inBed()&&!fit.figures[rest.i].head.visible&&fit.figures[rest.i].body.visible&&fit.figures.filter(p=>p.head.visible).length===3);
  if(i===1)await snap('lying');
  await click('swapEnds');await click('lookUp');
  await check(()=>camera.getWorldDirection(V()).y>.99999&&camera.position.distanceTo(V(...positionFor(rest.i).eye))<.00001);
  await click('leaveBed')
 }
 await click('outside');await check(()=>!sleepers.visible&&!cushions.visible);
 await click('sleep');await click('people');await check(()=>fit.heights.every(v=>v===180));
 await click('fitPlan');await page.keyboard.press('Escape');await check(()=>!fit.open&&bunk.position.x===0&&!fit.top);
 await click('people');await click('fitAll');await click('fitDone');await click('people');
 await check(()=>!fit.present.some(Boolean));await click('fitAll');
 await check(()=>fit.heights.every(v=>v===180));
 console.log('Поворот, приближение, обзор лёжа с людьми, скрытие вместе с ярусом и восстановление значений');
 for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1366,850]]){
  await page.setViewportSize({width,height});await wait();
  await click('fitDone');await page.tap('#people');await wait();
  await page.tap('#occupy1');await wait();await check(()=>!fit.figures[1].root.visible);
  await page.tap('#occupy1');await wait();
  for(const view of ['fitSide','fitPlan']){
   await click(view);
   if(width===390||width===320||width===568)await snap(view+width);
   await page.evaluate(()=>{
    const panel=$('fitPanel');
    if(panel.scrollWidth>panel.clientWidth+1)throw new Error('Горизонтальная прокрутка '+innerWidth);
    const rects=[];
    for(const el of document.querySelectorAll('header button, #fitControls button, #footGuide g rect, .tools button, #fitPanel')){
     if(!el.getClientRects().length)continue;
     const r=el.getBoundingClientRect();
     if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51)throw new Error(el.id+' выходит за экран '+innerWidth);
     for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw new Error(el.id+' / '+id+' '+innerWidth+' '+r.x+' '+r.y);
     rects.push([r,el.id||'Метка'])
    }
   })
  }
 }
 console.log('Сенсорный ввод, элементы управления и подписи в двух ракурсах на восьми размерах окна');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto(pathToFileURL(path.resolve(file)).href+'?direct#four');await wait();
 await check(()=>fit.open&&bunk.visible&&night.visible&&fit.figures.length===4&&!renderer.getContext().isContextLost());
 await click('fitPlan');await click('fitDone');await page.waitForFunction(()=>!animating);
 await check(()=>!fit.open&&mode==='sleep'&&sleepers.visible);
 console.log('Прямой вход, анимация и работа без сети');
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
