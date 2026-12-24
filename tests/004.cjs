// Запуск с абсолютным или относительным путём к выпуску и папкой для снимков.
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
 const lens=()=>page.evaluate(()=>({xyz:camera.position.toArray(),forward:camera.getWorldDirection(V()).toArray(),fov:camera.fov}));
 const input=async(id,value)=>{
  await page.evaluate(([id,value])=>{
   const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))
  },[id,value]);
  await wait()
 };
 await click('sleep');await check(()=>options.upper&&!options.lower&&!$('clearance').hidden&&bedPins[2].hidden);
 await click('lieDown');await check(()=>inBed()&&rest.i===0&&bunk.visible&&day.visible&&!night.visible);
 await click('leaveBed');await click('bottomBed');await click('sleepSpot3');
 await check(()=>rest.i===2&&!bunk.visible&&night.visible&&positionFor(2).span>140);
 await click('pickBerth');await click('expandBoth');
 await check(()=>bunk.visible&&night.visible&&positionFor(2).span<74);
 await click('downHere');await click('leaveBed');await click('bothBeds');await snap('layout');
 await click('clearance');await click('bed1');await snap('comparison');
 await check(()=>$('slice').getBoundingClientRect().height>155&&$('slice').querySelectorAll('text').length===6);
 await click('downHere');await click('leaveBed');
 const data=await page.evaluate(()=>{
  let logs=[];
  for(let i=0;i<4;i++){
   const m=positionFor(i);
   logs.push([m.base,m.stop,m.span,m.free].map(n=>Number(n.toFixed(3))));
   if(Math.round(m.span)!==(i<2?61:73)||Math.round(m.free)!==(i<2?33:45))throw new Error(JSON.stringify(m))
  }
  return logs
 });
 console.log('Обивка, преграда (м), высота от постели и зазор над лицом (см)',JSON.stringify(data));
 // Отдельная проверка геометрии реальной сцены по лучу из глаз.
 const checkEye=async()=>{
  await page.evaluate(()=>{
   const m=positionFor(rest.i);
   if(camera.position.distanceTo(V(...m.eye))>.00001)throw new Error('Положение глаз');
   const ray=new T.Raycaster(camera.position,V(0,1,0)),objects=[];
   van.traverseVisible(o=>{if(o.isMesh)objects.push(o)});
   const hit=ray.intersectObjects(objects,false)[0];
   if(!hit||Math.abs(hit.point.y-m.stop)>.001)throw new Error('Ближайшая преграда '+JSON.stringify([m,hit?.point]));
   if(Math.abs((hit.distance-.04)*100-m.free)>.1)throw new Error('Неверный зазор')
  })
 };
 let viewpoints=new Set();
 for(let i=0;i<4;i++){
  await click('sleepSpot'+(i+1));
  assert.equal(await page.evaluate(()=>rest.i),i);
  const a=await lens();
  assert.ok(a.xyz[2]<0&&a.forward[2]>.9);
  viewpoints.add(a.xyz.join(' '));
  await checkEye();await snap('bed'+(i+1));
  await click('lookUp');
  await check(()=>camera.getWorldDirection(V()).y>.99999&&!$('zenith').hidden);
  assert.deepEqual((await lens()).xyz,a.xyz);await checkEye();
  if(i===0||i===2)await snap('up'+(i+1));
  await click('lookUp');await click('swapEnds');
  const b=await lens();assert.ok(b.xyz[2]>0&&b.forward[2]<-.9);
  viewpoints.add(b.xyz.join(' '));await checkEye();
  if(i===0||i===2)await snap('reverse'+(i+1));
  await click('swapEnds');await click('leaveBed')
 }
 assert.equal(viewpoints.size,8);
 console.log('Все четыре места в двух направлениях, восемь камер и независимая проверка лучом по видимым поверхностям');
 await click('sleepSpot1');
 const start=await lens();
 await page.mouse.move(455,420);await page.mouse.down();await page.mouse.move(665,295,{steps:5});await page.mouse.up();
 await page.waitForFunction(()=>Math.abs(state.yaw-goal.yaw)<.01);
 let moved=await lens();assert.deepEqual(moved.xyz,start.xyz);
 assert.ok(Math.abs(moved.forward[0]-start.forward[0])>.2);
 await click('home');await click('plus');await page.waitForFunction(()=>state.zoom>1.2);
 assert.ok((await lens()).fov<start.fov);await click('home');
 await page.keyboard.press('ArrowUp');await page.waitForFunction(()=>state.tilt<-.2);await click('home');
 await click('clearView');await check(()=>!$('clearance').getClientRects().length&&!$('restSet').getClientRects().length);
 await page.keyboard.press('Escape');
 await click('curtainToggle');await check(()=>state.sides===1&&state.cab===1&&inBed());await click('curtainToggle');
 await click('nextBed');await check(()=>rest.i===1);
 await click('prevBed');await check(()=>rest.i===0);
 await click('lookUp');await click('pickBerth');
 await input('pillow',13);
 await check(()=>Math.round(positionFor(0).free)===28);
 assert.ok(Math.abs((await lens()).xyz[1]-start.xyz[1]-.05)<.00001);
 await input('headSize',23);await check(()=>Math.round(positionFor(2).free)===37);
 await input('across',20);await check(()=>positionFor(0).free<24);
 await click('resetRest');await click('flipHead');await input('across',-26);
 await check(()=>positionFor(0).what===3&&Math.round(positionFor(0).free)===18);
 await checkEye();await snap('monitor');
 await input('pillow',18);await input('headSize',28);await checkEye();
 await check(()=>$('measurement').textContent.includes('почти нет'));
 await click('resetRest');await click('flipHead');await click('bed4');await click('downHere');
 await check(()=>rest.i===3&&inBed()&&rest.head===20&&rest.pillow===8);
 await page.keyboard.press('Escape');await wait();await check(()=>!secondary&&mode==='sleep');
 console.log('Вращение, зум, шторки, подушка, профиль, смещение под экран, возврат к разрезу');
 for(const [w,h] of [[320,568],[390,844],[568,320],[667,375],[844,390],[768,1024],[1366,850]]){
  await page.setViewportSize({width:w,height:h});await wait();
  for(let face=0;face<2;face++){
   await page.evaluate(()=>{
    for(const pin of bedPins){
     const r=pin.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     if(at!==pin)throw new Error(innerWidth+' метка '+pin.id+' под '+at?.id)
    }
   });
   await page.tap(face?'#sleepSpot4':'#sleepSpot1');await wait();
   if(w===390&&face===0)await snap('phone');
   await page.evaluate(()=>{
    const rects=[];
    for(const el of document.querySelectorAll('header button,footer button,.tools button,#clearance')){
     if(!el.getClientRects().length)continue;
     const r=el.getBoundingClientRect();
     if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51)throw new Error(el.id+' выходит за экран '+innerWidth);
     for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw new Error(el.id+' / '+id+' '+innerWidth);
     rects.push([r,el.id])
    }
   });
   await page.tap('#clearance');await wait();
   await check(()=>$('sleepPlan').scrollWidth<=$('sleepPlan').clientWidth+1&&$('slice').getBoundingClientRect().height>90);
   await page.tap('#flipHead');await page.tap('#downHere');await click('leaveBed');
  }
 }
 console.log('Сенсорный выбор, плашка и схема на семи размерах экрана');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await click('sleepSpot3');await click('lookUp');
 await page.waitForFunction(()=>!$('zenith').hidden);await checkEye();
 await click('leaveBed');await click('outside');await page.waitForFunction(()=>Math.abs(goal.fov-state.fov)<.001);
 await check(()=>!cushions.visible&&!horizon.visible&&$('zenith').hidden&&!renderer.getContext().isContextLost());
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log('Переходы с анимацией и работа без сети');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
