// Технический вид · локальная проверка, без сети. Аргументы: HTML и каталог для снимков.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const [file,dir]=process.argv.slice(2);
(async()=>{
 const params={headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']};
 if(process.platform==='darwin')params.executablePath='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const browser=await chromium.launch(params);
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1,reducedMotion:'no-preference',hasTouch:true});
  const url=pathToFileURL(path.resolve(file)).href,errors=[],net=[];
  await page.context().setOffline(true);
  page.setDefaultTimeout(22000);
  page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,480))});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',req=>{if(/^https?:/.test(req.url()))net.push(req.url())});
  if(dir)await fs.mkdir(dir,{recursive:true});
  const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
  const shot=async n=>{if(dir)await page.screenshot({path:path.join(dir,n+'.png')})};
  const check=async fn=>assert.equal(await page.evaluate(fn),true,fn.toString().slice(0,280));
  const press=async k=>{await page.keyboard.press(k);await wait()};
  const click=async(...ids)=>{for(const id of ids)await page.click('#'+id);await wait()};
  const slide=async(id,v)=>{await page.evaluate(([id,v])=>{const el=$(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},[id,v]);await wait()};
  const choose=async(id,value)=>{await page.selectOption('#'+id,value);await wait()};
  const bounds=()=>page.evaluate(()=>{
   const seen=[];
   for(const e of document.querySelectorAll('#tech9 button:not(#systems9 button),#dash10,#systems9')){
    if(!e.getClientRects().length||e.id==='pause10')continue;
    const r=e.getBoundingClientRect();
    if(r.left<-.51||r.top<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||e.scrollWidth>e.clientWidth+2)throw Error(e.id+' выходит за границы '+innerWidth+' '+JSON.stringify(r));
    for(const [a,id] of seen)if(r.left<a.right-.5&&r.right>a.left+.5&&r.top<a.bottom-.5&&r.bottom>a.top+.5)throw Error(e.id+' перекрывает '+id+' при '+innerWidth+'×'+innerHeight);
    seen.push([r,e.id])
   }
  });
  await page.goto(url+'#powertrain');await wait();
  await check(()=>climate9.driving&&!!climate9.drive&&climate9.driveState.engine>1300);
  await page.waitForFunction(()=>climate9.drive.phase>0);
  await click('pause10');const phase=await page.evaluate(()=>climate9.drive.phase);
  await page.emulateMedia({reducedMotion:'reduce'});await wait();
  await shot('main');await bounds();
  await check(()=>[[10,1,77,314,881],[30,2,230,943,1444],[60,3,460,1886,1886],[60,4,460,1886,1330],[90,4,690,2829,1994]].every(([v,k,w,f,i])=>{
   const s=calcDrive10(v,'cruise',0,k);
   return Math.abs(w-s.wheels[0])<1&&Math.abs(f-s.front)<1&&Math.abs(i-s.input)<1
  }));
  await check(()=>[0,2,3,1].every((c,i)=>Math.abs(diesel10(i*pi,c).y-.1985)<1e-6&&diesel10(i*pi,c).stroke===0)&&diesel10(0,0).y===diesel10(4*pi,0).y);
  await check(()=>calcDrive10(51,'cruise',4).gear===4&&calcDrive10(51,'cruise',3).gear===3&&calcDrive10(46,'cruise',4).gear===3);
  await check(()=>Object.keys(driveSpec10.modes).every(k=>Array.from({length:141},(_,v)=>calcDrive10(v,k)).every(s=>s.engine>=750&&s.engine<4900&&s.gear<=4&&s.gear>=1)));
  await check(()=>climate9.drive.rotors.filter(q=>q.userData.wheel!=null).length===4&&new THREE.Box3().setFromObject(climate9.motor).max.y<.711&&climate9.motor.position.x===mount10.origin[0]);
  await click('top9');await shot('power-top');await click('climate10');await shot('climate-top');
  await check(()=>!climate9.drive.root.visible&&climate9.motor.visible&&climate9.nodes.cp.g.position.distanceTo(V(...mount10.point(...mount10.cp)))<1e-6);
  await choose('part9','motor');await shot('climate-seat');
  const pose=await page.evaluate(()=>[...state.aim,state.yaw,state.tilt,...climate9.eye.position.toArray(),...climate9.eye.projectionMatrix.elements]);
  await click('powertrain10');assert.deepEqual(await page.evaluate(()=>[...state.aim,state.yaw,state.tilt,...climate9.eye.position.toArray(),...climate9.eye.projectionMatrix.elements]),pose);
  await shot('power-seat');await click('climate10');await check(()=>$('part9').value==='motor');
  await press('Escape');await check(()=>$('part9').value==='');
  await click('powertrain10','under9');await shot('under');
  await slide('alpha10',100);await shot('shafts');await slide('alpha10',85);
  await click('main9');await shot('cruise60');
  await choose('mode10','climb');await shot('climb60');
  await check(()=>climate9.driveState.gear===3&&climate9.driveState.input>1885);
  await choose('mode10','pull');await check(()=>climate9.driveState.gear<4);
  await choose('mode10','brake');await check(()=>climate9.driveState.flow===-1&&climate9.driveState.split===null);
  await slide('speed10',0);await check(()=>climate9.driveState.engine===750&&!climate9.driveState.flow&&climate9.driveState.front===0);
  await slide('speed10',60);await choose('mode10','slip');await shot('slip');
  await check(()=>climate9.driveState.front>climate9.driveState.rear&&climate9.driveState.wheels[3]>climate9.driveState.wheels[2]&&climate9.driveState.split===null);
  assert.equal(phase,await page.evaluate(()=>climate9.drive.phase));
  for(const id of ['front','rear','auto','transfer','turbo','diesel']){
   await choose('part10',id);await shot(id);await click('cut10');await shot('cut-'+id);
   assert.equal(await page.evaluate(()=>climate9.drive.cut),id);
   if(id==='front')await choose('mode10','cruise')
  }
  await choose('cylinder10','2');await check(()=>$('event10').textContent.includes('№3'));
  await click('photo10');await check(()=>$('gallery').open&&$('count').textContent==='39 / 39');await press('Escape');
  await slide('tempo10',.2);await click('pause10');await page.waitForFunction(v=>climate9.drive.phase!==v,phase);
  await click('pause10');await press('Escape');
  await check(()=>!climate9.drive.cut&&$('part10').value==='');
  await choose('part10','transfer');await click('toFront10');await shot('route-front');
  await check(()=>$('toFront10').getAttribute('aria-pressed')==='true'&&climate9.drive.rotors.filter(q=>q.userData.wheel!=null&&q.visible).length===2);
  await click('toRear10');await shot('route-rear');
  await check(()=>$('toRear10').getAttribute('aria-pressed')==='true'&&climate9.drive.rotors.filter(q=>q.userData.wheel!=null&&q.visible).every(q=>q.userData.wheel<2));
  await click('main9','cabin9');await shot('passenger');await click('main9');
  await check(()=>climate9.drive.rotors.filter(q=>q.userData.wheel!=null&&q.visible).length===4);
  await check(()=>climate9.drive.paths[1].p[0]===mount10.origin[0]&&climate9.drive.paths[1].p[1]===mount10.origin[1]&&climate9.drive.paths[0].p[0]>mount10.origin[0]);
  const count=await page.evaluate(()=>climate9.drive.rotors.length);
  for(let i=0;i<3;i++)await click('climate10','powertrain10');
  assert.equal(await page.evaluate(()=>climate9.drive.rotors.length),count);
  await click('mark10diesel','mark10diesel');await check(()=>climate9.drive.cut==='diesel');
  await press('Escape');await press('9');await check(()=>!climate9.driving&&mode==='climate');
  await click('powertrain10','main9');
  console.log('Расчёт, передача момента, разрезы, пауза, галерея, клавиатура и возврат в климат');
  for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[568,320],[667,375],[768,1024],[844,390],[870,650],[980,700],[1024,768],[1152,740],[1280,720],[1366,850]]){
   await page.setViewportSize({width,height});await wait();
   if([320,390,667,870].includes(width))await shot('phone'+width);
   await bounds();
   if([320,390,667].includes(width)){
    await page.tap('#expand9');await choose('part10','diesel');await page.tap('#mark10diesel');await wait();
    await shot('mobile-cut'+width);await bounds();
    await page.tap('#main9');await wait();
    const r=await page.locator('#speed10').boundingBox();
    await page.touchscreen.tap(r.x+r.width*.76,r.y+r.height/2);await wait();
    await check(()=>climate9.driveState.speed>92);
    await page.tap('#expand9');await press('Escape');await check(()=>!$('tech9').classList.contains('open9'))
   }
  }
  await page.emulateMedia({reducedMotion:'no-preference'});await wait();
  await click('main9');await slide('speed10',0);await click('pause10');
  const idle=await page.evaluate(()=>[climate9.drive.phase,...climate9.drive.rotors.filter(v=>v.userData.wheel!=null).map(w=>w.rotation.x)]);
  await page.waitForFunction(t=>climate9.drive.phase!==t,idle[0]);
  assert.deepEqual(await page.evaluate(()=>climate9.drive.rotors.filter(v=>v.userData.wheel!=null).map(w=>w.rotation.x)),idle.slice(1));
  await slide('speed10',55);await page.waitForFunction(t=>climate9.drive.rotors.find(v=>v.userData.wheel===0).rotation.x>t,idle[1]);
  await page.emulateMedia({reducedMotion:'reduce'});await wait();await check(()=>climate9.stopped);
  await click('leave9');await check(()=>mode==='outside'&&!document.body.classList.contains('tech9'));
  await page.goto(url+'#internal');await page.reload();await wait();
  await check(()=>mode==='climate'&&!climate9.driving&&photoset.length===39&&!renderer.getContext().isContextLost());
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('14 размеров, касания, переходы, работа без сетевых обращений');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
