// Проверки 008 для локальной сборки. Запуск с путём к HTML и папкой снимков.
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
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
 if(dir)await fs.mkdir(dir,{recursive:true});
 p.setDefaultTimeout(25000);
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const click=async(...ids)=>{for(const id of ids)await p.click('#'+id);await wait()};
 const snap=async name=>{if(dir)await p.screenshot({path:path.join(dir,name+'.png')})};
 const check=async fn=>assert.equal(await p.evaluate(fn),true,fn.toString().slice(0,240));
 const select=async index=>{await p.selectOption('#place7',{index});await wait()};
 const press=async key=>{await p.keyboard.press(key);await wait()};
 const scene=async i=>assert.equal(await p.evaluate(i=>{
  if($('place7').selectedIndex!==i||site7.place!==i||!site7.active||yard.visible||horizon?.visible)return false;
  if(i===7)return !earth7.visible&&scene.background?.getHex()===0xffffff&&!scene.fog;
  return earth7.visible&&landscapes7[i].visible&&landscapes7.filter(q=>q.visible).length===1&&scene.background===null&&scene.fog===outdoorFog
 },i),true,'Фон '+i);
 const bounds=()=>p.evaluate(()=>{
  let rects=[];
  const controls=document.querySelectorAll('header button,footer button,#bar7 button,#land7,#clearance,.tools button,#special .rail6 button,#map6,#joy6');
  for(const el of controls){
   if(!el.getClientRects().length)continue;
   const r=el.getBoundingClientRect();
   if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51||el.scrollWidth>el.clientWidth+2)throw Error(el.id+' выходит за границы '+innerWidth+' / '+mode);
   for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw Error(el.id+' / '+id+' '+innerWidth+' / '+mode);
   rects.push([r,el.id])
  }
 });
 await p.goto(url+'#walk');await wait();
 await check(()=>mode==='walk'&&!canopy.visible&&!wt.upper&&!wt.reach&&!$('walkKit8').hidden);
 // Повернуть взгляд от двери к кассете в том же положении у входа.
 await p.evaluate(()=>{wt.tilt=-.3;drawAgain()});await wait();
 await check(()=>wt.target?.title==='Развернуть маркизу');
 await press('e');await check(()=>canopy.visible&&wt.target?.title==='Свернуть маркизу');
 await press('e');await check(()=>!canopy.visible);
 await press('0');
 await click('walkShade8','toggleShade8','ground8');
 await check(()=>canopy.visible&&wt.reach===2.5&&sticks.every(s=>s.sole.visible)&&!wt.open.slide&&!wt.open.hatch);
 await p.focus('#reach8');await press('Home');
 await check(()=>wt.reach===1.2&&options.reach===1.2&&$('extension').value==='1.2'&&!wt.keys.size);
 await press('End');await press('Escape');
 await check(()=>$('awningPanel8').hidden&&mode==='walk'&&Math.abs(endBar.position.x-3.382)<1e-6);
 await select(1);await click('walkShade8','viewShade8');await scene(1);await snap('awning');
 await click('walkShade8','body8');await snap('controls');
 await click('toggleShade8','closeShade8');await check(()=>!canopy.visible&&!endBar.visible&&sticks.every(s=>!s.post.visible));
 await click('things','pick_awning');await check(()=>canopy.visible&&sticks.every(s=>!s.sole.visible));
 await click('leave6','camp');await scene(1);await check(()=>canopy.visible&&!options.ground&&state.reach===2.5);
 await click('plan7','roof7','finish7','walk');await check(()=>!canopy.visible&&gear7.visible);
 await click('walkShade8','ground8','toggleShade8','closeShade8','leave6');
 await check(()=>mode==='camp'&&canopy.visible&&options.ground&&state.reach===2.5);
 console.log('Прямой вход, обе опоры, вылет, меню, возврат на стоянку и синхронизация с планом');
 for(const i of [1,2,3,4,5,6,0,7]){
  await select(i);await scene(i);
  if(i===7)await snap('white');
  await click('lounge');await scene(i);await check(()=>!roof.visible&&day.visible&&!gear7.visible);
  if(i===1||i===7)await snap(i===1?'lounge':'whiteLounge');
  await click('sleep');await scene(i);await check(()=>bunk.visible&&!roof.visible&&!night.visible);
  if(i===1||i===7)await snap(i===1?'sleep':'whiteSleep');
  if(i===7||i===1){
   await click('lieDown');await scene(i);await click('leaveBed','seats');await scene(i);
   await click('galley','cabinView');await scene(i);
   await click('walk');await scene(i);await click('leave6');await scene(i);
   await click('draft');await check(()=>!earth7.visible&&scene.background===null);
   await click('leave6');await scene(i)
  }
  await click('camp');await scene(i)
 }
 await click('lounge');await select(5);await scene(5);await click('sleep','rearView');await scene(5);
 await click('rearView','people','fitPlan','fitDone');await scene(5);
 console.log('Все восемь фонов в обоих разрезах, при осмотре изнутри и после возврата');
 await click('outside','walk','walkMap','pick_inside','fold8');
 await check(()=>wt.upper&&bunk.visible&&upperNight.visible&&!folded.visible&&wt.pose==='free'&&wt.p.y<=1.48);
 await click('fold8');await check(()=>!wt.upper&&!bunk.visible&&folded.visible&&wt.p.y>1.5);
 await click('loft6','pick_berth0');await check(()=>wt.pose==='bed'&&wt.bed===0&&wt.upper);await snap('upper');
 await click('fold8');await check(()=>wt.pose==='free'&&!wt.upper&&!bunk.visible&&folded.visible&&wt.p.z< -1.2);await snap('folded');
 await click('loft6','pick_berth1','rise6');await check(()=>wt.upper&&wt.pose==='free');
 await click('things','pick_loft');await check(()=>!wt.upper&&folded.visible);
 await click('lie6','pick_berth2','fold8','fold8');
 await check(()=>wt.pose==='bed'&&wt.bed===2&&!wt.upper&&night.visible);
 await click('rise6','things','pick_day','leave6');
 console.log('Уборка обеих полок, спуск, нижняя постель, высота камеры');
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1366,850]]){
  await p.setViewportSize({width,height});await wait();
  await click('sleep','bothBeds');await bounds();await click('lieDown');await bounds();await click('leaveBed','walk');await bounds();
  if(width===390){
   await p.tap('#walkShade8');await p.tap('#toggleShade8');await p.tap('#toggleShade8');await p.tap('#viewShade8');await wait();await snap('phone');
   await p.tap('#loft6');await p.tap('#pick_berth0');await p.tap('#fold8');await wait();await check(()=>wt.pose==='free'&&!wt.upper)
  }
  await click('leave6')
 }
 console.log('Десять размеров экрана и сенсорные команды');
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.goto(url+'?motion#walk');await click('walkShade8','toggleShade8');
 await p.waitForFunction(()=>wt.reach===2.5&&canopy.visible);
 await click('toggleShade8','closeShade8');await p.waitForFunction(()=>!canopy.visible&&wt.reach===0);
 await click('loft6','pick_berth1');await p.waitForFunction(()=>!wt.travel&&wt.pose==='bed');
 await click('fold8');await p.waitForFunction(()=>!wt.travel&&!wt.upper&&folded.visible&&wt.p.z< -1.2);
 await click('loft6','pick_berth0');await p.waitForFunction(()=>!wt.travel&&wt.pose==='bed');
 await click('rise6','fold8');await p.waitForFunction(()=>!wt.travel&&!wt.upper&&wt.pose==='free');
 await click('leave6','camp');await select(6);await click('lounge','sleep');
 await p.waitForFunction(()=>!animating);await scene(6);
 await check(()=>!renderer.getContext().isContextLost());
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log('Анимация, повторный вход, работа без сетевых обращений и ошибок');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
