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
 await click('lounge');await snap('layout');
 await check(()=>pins.length===7&&seatHeads.length===7&&pins.every(p=>!p.pin.hidden));
 let positions=new Set();
 for(let i=1;i<=7;i++){
  await click('spot'+i);
  const a=await lens();
  positions.add(a.xyz.join(' '));
  assert.ok(a.xyz[1]>1.52&&a.xyz[1]<1.7);
  assert.ok((i<=2||i>5?1:-1)*a.forward[2]>.69);
  assert.ok(await page.evaluate(i=>mode==='seats'&&activeSeat===i-1&&secondary==='seat'+i&&seatHeads.every((h,n)=>h.visible===(n!==i-1))&&left.visible&&right.visible&&roof.visible&&horizon.visible,i));
  await snap('seat'+i);
  await click('reverse');
  const b=await lens();
  assert.deepEqual(b.xyz,a.xyz);
  assert.ok(a.forward[2]*b.forward[2]<-.62);
  await snap('back'+i);
  await click('home');assert.deepEqual((await lens()).xyz,a.xyz);
  await click('lounge');await check(()=>seatHeads.every(x=>x.visible)&&!horizon.visible)
 }
 assert.equal(positions.size,7);
 console.log('Семь меток и семь разных мест, правильное направление и разворот без смещения камеры');
 await click('seats');await click('chooseSeat');await snap('plan');
 await click('dashOverview');await check(()=>secondary==='dashOverview'&&current===34);
 await click('curtainToggle');
 await check(()=>state.cab===1&&camera.position.z>1.10);
 await click('clearView');await snap('overview');await click('clearView');
 await click('curtainToggle');await click('photos');await check(()=>$('count').textContent==='35 / 39');
 await page.keyboard.press('Escape');await click('nextSeat');await check(()=>secondary==='seat1');
 await click('prevSeat');await check(()=>secondary==='seat7');
 for(let i=1;i<=7;i++){
  await click('chooseSeat');await click('seat'+i);
  assert.ok(await page.evaluate(i=>secondary==='seat'+i&&activeSeat===i-1&&!$('chairMap').open,i))
 }
 await click('nextSeat');await check(()=>secondary==='seat1');
 await click('clearView');await check(()=>document.body.classList.contains('clean')&&!$('seatSet').getClientRects().length);
 await snap('driver');await page.keyboard.press('Escape');await check(()=>!document.body.classList.contains('clean')&&mode==='seats');
 await click('nextSeat');await click('clearView');await snap('passenger');await click('clearView');
 const before=await lens();
 await page.mouse.move(484,359);await page.mouse.down();await page.mouse.move(714,229,{steps:5});await page.mouse.up();
 await page.waitForFunction(()=>Math.abs(state.yaw-goal.yaw)<.001);
 const after=await lens();
 assert.deepEqual(after.xyz,before.xyz);
 assert.ok(Math.abs(after.forward[0]-before.forward[0])>.2);
 assert.ok(after.forward[1]>before.forward[1]+.2);
 await click('plus');await page.waitForFunction(()=>Math.abs(state.zoom-goal.zoom)<.01);
 assert.ok((await lens()).fov<before.fov);
 await click('home');await check(()=>Math.abs(camera.fov-74)<.01);
 await page.keyboard.press('ArrowUp');await page.waitForFunction(()=>state.tilt<.50);
 await click('curtainToggle');await check(()=>state.cab===1&&state.rear===1&&state.sides===1&&horizon.visible);
 await click('reverse');await snap('privacy');await click('curtainToggle');
 await check(()=>sideMirrors.every(o=>o.pane.material===o.reflection)&&rearMirror.material===mirrorMaterial);
 console.log('Схема, общий ракурс, фото 35, мышь, стрелки, приближение, зеркала, шторки и скрытие панелей');
 await page.evaluate(()=>{
  // Луч проходит сквозь каждый подстаканник и прорезь до нижней полки.
  van.updateMatrixWorld(true);
  for(const x of [...cupXs,-.277]){
   const ray=new T.Raycaster(V(crown.position.x+x,1.21,crown.position.z-.012),V(0,-1,0));
   const hit=ray.intersectObject(inside,true)[0];const y=hit.point.y;
   if(y<1.098||y>1.113)throw new Error('Вырез столика перекрыт на высоте '+y)
  }
 });
 console.log('Оба подстаканника и прорезь открыты до нижней полки');
 await page.keyboard.press('Escape');await wait();await check(()=>mode==='lounge');
 for(const [w,h] of [[320,568],[390,844],[568,320],[667,375],[844,390],[768,1024],[1366,850]]){
  await page.setViewportSize({width:w,height:h});await wait();
  await page.evaluate(()=>{
   for(const {pin} of pins){
    const r=pin.getBoundingClientRect();
    const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    if(el!==pin)throw new Error(innerWidth+' метка '+pin.id+' под '+el?.id)
   }
  });
  await page.tap('#spot1');await wait();
  await page.evaluate(()=>{
   const rects=[];
   for(const el of document.querySelectorAll('header button,footer button,.tools button')){
    if(!el.getClientRects().length)continue;
    const r=el.getBoundingClientRect();
    if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51)throw new Error(el.id+' выходит за экран '+innerWidth);
    for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw new Error(el.id+' / '+id+' '+innerWidth);
    rects.push([r,el.id])
   }
   if(!document.querySelector('#prevSeat svg').getClientRects().length)throw new Error('Стрелки')
  });
  if(w===390)await snap('phone');
  await page.tap('#chooseSeat');await page.tap('#seat2');await wait();await check(()=>secondary==='seat2');
  await click('lounge');
 }
 console.log('Сенсорный выбор мест и вёрстка на семи размерах экрана');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await click('spot1');await click('reverse');
 await page.waitForFunction(()=>Math.abs(goal.yaw-state.yaw)<.001);await check(()=>camera.getWorldDirection(V()).z<-.9);
 await click('outside');await page.waitForFunction(()=>Math.abs(goal.fov-state.fov)<.001);
 await check(()=>!horizon.visible&&rearMirror.material===mir&&seatHeads.every(h=>h.visible)&&!renderer.getContext().isContextLost());
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log('Переходы с анимацией, нет запросов к сети и ошибок JavaScript');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
