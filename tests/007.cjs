// Автономная проверка стоянки, освещения, границ и перемещения предметов.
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
 const p=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:true});
 await p.context().setOffline(true);
 p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,600))});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(-800))}});
 p.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
 if(dir)await fs.mkdir(dir,{recursive:true});
 p.setDefaultTimeout(25000);
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const click=async(...ids)=>{for(let id of ids)await p.click('#'+id);await wait()};
 const snap=async name=>{if(dir)await p.screenshot({path:path.join(dir,name+'.png')})};
 const check=async fn=>assert.equal(await p.evaluate(fn),true,fn.toString().slice(0,180));
 const select=async(id,i)=>{await p.selectOption('#'+id,{index:i});await wait()};
 const hour=async n=>{await p.click('[data-hour="'+n+'"]');await wait()};
 const input=async(id,v)=>{await p.evaluate(([id,v])=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))},[id,v]);await wait()};
 const bounds=()=>p.evaluate(()=>{
  let rects=[];
  const controls=document.querySelectorAll('header button,footer button,#bar7 button,#land7,#clearance,.tools button,#edit7,#special .rail6 button,#map6');
  for(const el of controls){
   if(!el.getClientRects().length)continue;
   const r=el.getBoundingClientRect();
   if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51)throw Error(el.id+' выходит за экран '+innerWidth);
   for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw Error(el.id+' / '+id+' '+innerWidth);
   rects.push([r,el.id])
  }
 });
 await p.goto(url);await wait();
 await check(()=>!earth7.visible&&!gear7.visible&&mode==='outside'&&!site7.active);
 await click('camp');await check(()=>mode==='camp'&&gear7.visible&&earth7.visible&&canopy.visible&&objects7.length===9);
 await snap('sea');
 await click('time7');await hour(13);
 const day=await p.evaluate(()=>[rig7.key.position.toArray(),rig7.key.intensity]);
 await hour(6.5);await check(()=>rig7.key.position.x>0&&rig7.key.castShadow);
 await hour(18.25);await check(()=>rig7.key.position.x<0&&rig7.key.intensity>0);
 await click('close7');await snap('sunset');await click('time7');await hour(22);
 assert.ok(day[1]>await p.evaluate(()=>rig7.key.intensity*6));
 await snap('lights');
 await click('close7');await snap('night');
 await click('time7','master7');await check(()=>fixedLamps7.every(l=>l.intensity===0)&&halo7.opacity===0);
 for(const [k,i] of [['salon',0],['kitchen',1],['awning',2],['tail',3],['bed',4]]){
  await click(k+'7');
  assert.equal(await p.evaluate(i=>fixedLamps7.every((l,j)=>(l.intensity>0)===(j===i)),i),true,k);
  await click(k+'7')
 }
 await click('master7');await input('kelvin7',6500);await check(()=>walkLight.color.r<walkLight.color.b);
 await input('power7',0);await check(()=>fixedLamps7.every(l=>l.intensity===0));
 await input('power7',80);await input('kelvin7',2800);await check(()=>walkLight.color.r>walkLight.color.b);
 await input('hourSlider7',1435);await check(()=>clockText7()==='23:55');
 await hour(22);await click('privacy7','close7');
 await check(()=>!canopy.visible&&door.position.z===0&&tail.rotation.x===0);await snap('open');
 await click('curtainToggle');await check(()=>state.rear===1&&state.sides===1&&state.cab===1);await snap('closed');
 await click('curtainToggle','time7','privacy7');
 await check(()=>canopy.visible&&state.slide===1&&state.frame===1&&!site7.privacy);
 await click('time7');await hour(13);await click('close7');
 console.log('Солнце, ночь, пять ламп, яркость, цвет, проверка окон с обеих сторон шторки');
 for(let i=1;i<7;i++){
  await select('place7',i);await check(()=>landscapes7.filter(o=>o.visible).length===1&&landscapes7[site7.place].visible);
  if(i===4)await check(()=>!objects7[4].visible&&fireLight7.intensity===0);
  await snap(['sea','forest','river','mountains','city','campground','winter'][i])
 }
 await select('place7',0);await check(()=>objects7[4].visible&&earth7.visible);
 await click('plan7');await check(()=>objects7.every(q=>!conflicts7(q)));
 await click('finish7','groundPosts','plan7');await snap('plan');
 await check(()=>objects7.every(q=>!conflicts7(q)));
 await check(()=>site7.edit&&!earth7.visible&&gear7.visible&&!$('plot7').hidden);
 const measure=()=>p.evaluate(()=>{const {width,length,area}=boundaries7();return [width,length,area]});
 const start=await measure();assert.ok(start[1]>7&&start[0]>5.5);
 const drag=async(x,z,X,Z)=>{
  const [a,b]=await p.evaluate(([x,z,X,Z])=>[project7(x,z),project7(X,Z)],[x,z,X,Z]);
  await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:4});await p.mouse.up();await wait()
 };
 await drag(2.45,-.435,4.92,1.05);
 await check(()=>objects7[0].x>4.8&&site7.selected===0&&frame7.drag===null);
 assert.ok((await measure())[0]>start[0]);await click('cw7');await check(()=>objects7[0].angle===75);
 await click('ccw7');await check(()=>objects7[0].angle===90);
 await drag(4.92,1.05,0,.4);await check(()=>$('warning7').classList.contains('hot')&&conflicts7(objects7[0]).includes('машиной'));
 await click('reset7');
 for(let i=0;i<6;i++){await select('object7',i);await click('visible7')}
 await check(()=>objects7.every(q=>!q.g.visible));
 const clear=await measure();assert.ok(clear[0]>4.44&&clear[0]<4.55);
 await click('roof7','hatch7','slide7');
 const packed=await measure();assert.ok(packed[0]<2.21&&packed[1]<5.56&&packed[1]>5.4&&packed[2]<13);
 await check(()=>!canopy.visible&&tail.rotation.x===0&&door.position.length()===0);
 await click('roof7','hatch7','slide7','finish7');
 await input('extension',1.2);await click('plan7');assert.ok(Math.abs((await measure())[0]-clear[0]+1.3)<.01);
 await click('reset7','finish7');await input('extension',2.5);
 await click('time7');await hour(22);await click('close7','walk');
 await check(()=>mode==='walk'&&gear7.visible&&earth7.visible&&!yard.visible&&canopy.visible&&state.reach===0&&lampGlow.intensity>0);
 await snap('walk');await click('walkMap','pick_inside');await snap('inside');
 await click('time7','master7');await check(()=>fixedLamps7.every(l=>l.intensity===0));await click('bed7','close7');await snap('nightlight');
 await click('leave6');await check(()=>mode==='camp');
 await click('sleep','lieDown');await check(()=>inBed()&&rest.i<2&&bunk.visible&&upperGlow7.intensity>0&&bedFill.intensity>0&&walkLight.intensity===0);
 await snap('nightbunk');await click('leaveBed');
 await click('outside','time7','studio7');await check(()=>!earth7.visible&&!gear7.visible&&!site7.active&&rig7.key.intensity===1.86&&scene.fog===null&&camera.far===70&&upperGlow7.intensity===0);
 console.log('Семь окружений, перетаскивание и поворот, пересечения, габариты, вылет 1,20 и 2,50 м, прогулка и возврат');
 for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1366,850]]){
  await p.setViewportSize({width,height});await wait();await bounds();
  await click('sleep');await bounds();await click('camp');await bounds();
  if(width===390){await p.tap('#time7');await hour(18.25);await p.tap('#close7');await wait();await snap('phone')}
  await click('plan7');await bounds();await check(()=>$('edit7').scrollWidth<=$('edit7').clientWidth+1);
  if(width===390)await snap('phonePlan');
  await p.keyboard.press('Escape');await wait();await check(()=>!site7.edit&&mode==='camp');
  await click('outside')
 }
 console.log('Проверено восемь размеров окна');
 await p.goto(url+'?plan#plot');await wait();
 await check(()=>site7.edit&&mode==='camp'&&objects7.length===9&&frame7.k>9&&!$('warning7').classList.contains('hot'));
 await select('object7',6);await click('visible7','cw7','finish7');
 await check(()=>objects7[6].g.visible&&objects7[6].angle===49&&!site7.edit);
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.goto(url+'?direct#night');await p.waitForFunction(()=>state.reach===2.5&&mode==='camp');
 await check(()=>clockText7()==='22:00'&&blaze7.scale.y!==1&&fireLight7.intensity>0);
 await click('draft');await check(()=>mode==='draft'&&!earth7.visible&&!gear7.visible&&renderer.clippingPlanes.length===1);
 await click('leave6');await p.waitForFunction(()=>state.reach===2.5&&mode==='camp');
 await click('outside');await p.waitForFunction(()=>!animating);
 await check(()=>!renderer.getContext().isContextLost());
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log('Анимация, прямой вход, возврат из чертежей, работа без сети и ошибок');
 } finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
