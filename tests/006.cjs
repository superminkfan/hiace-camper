// Прогулка, предметы, чертежи. Браузер без сети, пустой профиль.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const [file,dir]=process.argv.slice(2);
(async()=>{
 const options={headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']};
 if(process.platform==='darwin')options.executablePath='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const browser=await chromium.launch(options);
 try{
 const errors=[],network=[],url=pathToFileURL(path.resolve(file)).href;
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:true});
 await page.context().setOffline(true);
 page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,600))});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
 if(dir)await fs.mkdir(dir,{recursive:true});
 await page.goto(url);
 page.setDefaultTimeout(15000);
 const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const click=async(...ids)=>{for(let id of ids)await page.click('#'+id);await wait()};
 const snap=async name=>{if(dir)await page.screenshot({path:path.join(dir,name+'.png')})};
 const check=async fn=>assert.equal(await page.evaluate(fn),true,fn.toString().slice(0,180));
 await click('walk');await check(()=>mode==='walk'&&!!wt.target&&wt.target.title.includes('Сдвижная'));
 await page.keyboard.down('w');await page.waitForFunction(()=>wt.p.x<1.17);await page.keyboard.up('w');
 await check(()=>wt.p.x>=1.1);await page.keyboard.press('e');await wait();
 await check(()=>door.position.z< -1.17&&tail.rotation.x===0);
 await page.keyboard.press('0');await wait();await snap('entrance');
 await page.keyboard.down('w');await page.waitForFunction(()=>wt.p.x<.6);await page.keyboard.up('w');await wait();
 await check(()=>wt.p.x>.29&&wt.p.x<.61);
 await page.mouse.move(759,322);await page.mouse.down();await page.mouse.move(479,391,{steps:3});await page.mouse.up();
 await check(()=>wt.yaw>2);
 await click('walkMap','pick_inside');await snap('inside');
 await page.mouse.click(683,425);await wait();
 await check(()=>wt.pose==='sit'&&wt.seat===5);await click('rise6');
 await page.keyboard.press('c');await page.waitForFunction(()=>wt.p.y<1.52);
 await click('walkMap','pick_aisle');await page.keyboard.down('w');await page.waitForFunction(()=>wt.p.z< -1.39);await page.keyboard.up('w');
 await check(()=>wt.p.z> -2.3);
 await click('walkMap','pick_aisle');
 const joystick=await page.locator('#joy6').boundingBox();
 await page.mouse.move(joystick.x+joystick.width/2,joystick.y+4);await page.mouse.down();
 await page.waitForFunction(()=>wt.p.z< -1.17);await page.mouse.up();await wait();
 await check(()=>wt.jx===0&&wt.jy===0);
 await click('things','pick_light');await check(()=>!wt.light&&walkLight.intensity===0);
 await click('things','pick_light');
 await click('things','pick_hatch');await snap('tail');await check(()=>tail.rotation.x>1.5&&door.position.z< -1.17);
 await click('things','pick_flap');await check(()=>leaf.rotation.x>1.55);
 await click('things','pick_hatch');await check(()=>!wt.flap&&leaf.rotation.x===0);
 await click('things','pick_driver');await snap('driver');await check(()=>cabDoors[-1].parent.rotation.y>1);
 await click('things','pick_passenger');await check(()=>cabDoors[1].parent.rotation.y< -1);
 for(let id of await page.evaluate(()=>Object.keys(lockers))){
  await click('things','pick_'+id);
  assert.ok(await page.evaluate(k=>wt.open[k]&&(k==='shutter'?shutter.scale.y<.03:Math.abs(lockers[k].g.parent.rotation.y)>1.3),id));
  await snap(id);
  await click('things','pick_'+id);
  assert.ok(await page.evaluate(k=>wt.amount[k]===0,id))
 }
 console.log('Ходьба, закрытый и открытый проёмы, поворот, приседание, двери и 7 фасадов');
 for(let i=0;i<7;i++){
  await click('chair6','pick_chair'+i);
  assert.ok(await page.evaluate(k=>wt.seat===k&&!seatHeads[k].visible&&camera.position.distanceTo(V(...places[k][2]))<.001,i))
 }
 await click('rise6','babyBtn','try6');await check(()=>infant.visible&&!dining.visible&&!night.visible);
 await snap('baby');await click('chair6');await check(()=>$('pick_chair6').disabled);
 await page.keyboard.press('Escape');await click('lie6','pick_berth2');
 await check(()=>wt.pose==='free'&&wt.baby&&!wt.lower);
 await click('babyBtn','try6');await check(()=>!infant.visible&&dining.visible);
 await click('things','pick_table');await check(()=>!dining.visible);
 await click('things','pick_day');
 for(let i=0;i<4;i++){
  await click(i<2?'loft6':'lie6','pick_berth'+i);
  assert.ok(await page.evaluate(k=>wt.bed===k&&wt.pose==='bed'&&(k<2?bunk:night).visible&&camera.position.y>(k<2?1.9:1.088),i));
  if(i===0||i===2)await snap('berth'+i);
  await click('rise6');await check(()=>wt.pose==='free'&&wt.p.z< -1.22)
 }
 await click('leave6');await check(()=>mode==='outside'&&!yard.visible&&!infant.visible&&dining.visible&&door.position.z===0);
 console.log('Семь мест, блокировка занятого места и постели, оба яруса и возврат');
 await click('draft');
 await check(()=>mode==='draft'&&renderer.clippingPlanes.length===1&&sheet.spec.dims.length>=9);
 await snap('plan');
 const view=async name=>{await page.click('[data-side="'+name+'"]');await wait()};
 const change=async id=>{await page.selectOption('#layout6',id);await wait()};
 const pick=async (x,y)=>{await page.mouse.click(x,y);await wait()};
 const k=await page.evaluate(()=>sheet.scale);
 await pick(571,332);await pick(571+k,332);
 await check(()=>Math.abs(sheet.lines[0].a.distanceTo(sheet.lines[0].b)-1)<.01);
 await click('undo6');await check(()=>!sheet.lines.length);
 await click('real6');
 const xy=await page.evaluate(()=>[-.125,.125].map(z=>sheetXY(V(-.125,1.21,z))));
 for(let a of xy)await pick(...a);
 await check(()=>sheet.lines.length===1&&Math.abs(sheet.lines[0].a.distanceTo(sheet.lines[0].b)-.25)<.012&&Math.abs(sheet.lines[0].a.y-1.204)<.004);
 await view('side');await snap('side');await check(()=>sheet.lines.length===1&&sheet.lines[0].view==='');
 await click('wipe6');await view('top');await pick(...xy[0]);
 await view('side');await check(()=>sheet.geo&&sheet.first!==null);
 const other=await page.evaluate(()=>sheetXY(V(0,1.175,.04)));
 await pick(...other);
 await check(()=>sheet.lines.length===1&&sheet.lines[0].a.distanceTo(sheet.lines[0].b)>.1);
 await click('wipe6');await change('both');await snap('both');
 await view('front');await snap('front');await view('rear');await snap('rear');
 await click('glass6');await check(()=>!renderer.clippingPlanes.length&&[...origMaterial.keys()].every(o=>o.material.transparent));
 await click('skin6');await snap('skin');
 await click('slice6');await change('child');await view('top');await snap('planBaby');
 await check(()=>infant.visible&&!dining.visible&&sheet.plane.constant>1.53);
 await change('day');
 await page.evaluate(()=>{$('cut6').value=350;$('cut6').dispatchEvent(new Event('input'))});
 await wait();await check(()=>sheet.plane.constant<.86);
 await page.evaluate(()=>{$('cut6').value=645;$('cut6').dispatchEvent(new Event('input'))});
 await click('openCal');
 await page.click('#sources6 summary');await page.click('[data-check-photo="12"]');
 await check(()=>$('gallery').open&&current===11);
 await page.keyboard.press('Escape');await check(()=>$('cal6').open);
 await page.fill('#real_x','169');await page.fill('#real_y','250');await page.fill('#real_z','520');await page.fill('#real_tw','75');
 await page.click('#calForm .primary6');await wait();
 await check(()=>abs(van.scale.x*1.712-1.69)<.00001&&abs(van.scale.y*2.421-2.5)<.0001&&abs(van.scale.z*5.2645-5.2)<.0001&&abs(dining.scale.x*van.scale.x*.802-.75)<.00001);
 await snap('calibrated');
 await click('flat6');await pick(400,378);await pick(512,461);
 const promise=page.waitForEvent('download');await click('save6');const download=await promise;
 if(dir)await download.saveAs(path.join(dir,'drawing.png'));assert.ok(!await download.failure());
 await click('grow6');await check(()=>sheet.zoom>1);await click('fit6');await check(()=>sheet.zoom===1);
 await page.keyboard.press('Escape');await wait();
 await check(()=>van.scale.equals(V(1,1,1))&&dining.scale.equals(V(1,1,1))&&!renderer.clippingPlanes.length&&mode==='outside');
 console.log('Плоская рулетка, лучи по столу, четыре вида, калибровка и выгрузка PNG');
 await page.goto(url+'?direct#draft');await wait();await check(()=>mode==='draft');
 const bounds=()=>page.evaluate(()=>{
  let rects=[];
  const controls=document.querySelectorAll('#special .rail6 button,#joy6,#sheet6');
  for(const el of controls){
   if(!el.getClientRects().length)continue;
   const r=el.getBoundingClientRect();
   if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51)throw Error(el.id+' выходит за экран '+innerWidth);
   for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw Error(el.id+' / '+id+' '+innerWidth);
   rects.push([r,el.id])
  }
 });
 await click('leave6');
 for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1366,850]]){
  await page.setViewportSize({width,height});await wait();
  await page.tap('#walk');await wait();await bounds();
  if(width===390){await snap('phone');await page.tap('#use6');await wait();await check(()=>wt.open.slide===1)}
  await click('leave6','draft');await bounds();
  if(width===390)await snap('phoneDraft');
  await click('leave6')
 }
 console.log('Сенсорный ввод и размеры браузера');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(url+'?walk#walk');await wait();
 await click('use6');await page.waitForFunction(()=>wt.amount.slide===1);
 await click('loft6','pick_berth0');await page.waitForFunction(()=>!wt.travel);await check(()=>wt.pose==='bed'&&camera.position.y>1.92);
 await click('rise6');await page.waitForFunction(()=>!wt.travel);await check(()=>wt.pose==='free'&&camera.position.z< -1.2);
 await click('leave6');await check(()=>mode==='outside'&&!renderer.getContext().isContextLost());
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log('Анимированные переходы и автономный запуск без ошибок');
 } finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
