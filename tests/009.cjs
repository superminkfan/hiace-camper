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
  const elapsed=()=>page.evaluate(()=>climate9.elapsed);
  const frame=()=>page.screenshot({clip:{x:130,y:234,width:692,height:292}});
  const bounds=()=>page.evaluate(()=>{
   const selector=mode==='climate'?'#tech9 button:not(#systems9 button), #systems9':'nav.modes button';
   let rects=[];
   for(let b of document.querySelectorAll(selector)){
    if(!b.getClientRects().length)continue;
    const r=b.getBoundingClientRect();
    if(r.left<-.51||r.top<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||b.scrollWidth>b.clientWidth+2)
     throw Error(b.id+' выходит за границы '+innerWidth+' / '+mode+' '+JSON.stringify(r));
    for(let [a,id] of rects)if(r.left<a.right-.5&&r.right>a.left+.5&&r.top<a.bottom-.5&&r.bottom>a.top+.5)throw Error('Пересечение '+id+' / '+b.id+' '+innerWidth);
    rects.push([r,b.id])
   }
  });
  await page.goto(url+'#climate');await wait();
  await check(()=>mode==='climate'&&climate9.jets.length===2&&climate9.jets.every(v=>v.obj.visible)&&Object.values(climate9.nodes).filter(n=>n.g.visible).length===7&&!climate9.nodes.sr.g.visible);
  await bounds();await shot('climate');
  const a=await frame(),t=await elapsed();
  await page.waitForFunction(t=>climate9.elapsed>t+.23,t);
  assert.notDeepEqual(a,await frame());
  await click('play9');
  const saved=await elapsed(),paused=await frame();
  await wait();assert.equal(await elapsed(),saved);assert.deepEqual(paused,await frame());
  await slide('speed9',2);await click('play9');
  await page.waitForFunction(t=>climate9.elapsed>t+.24,t);
  await check(()=>$('speedValue9').value==='2×'&&climate9.jets.every(j=>j.obj.material.uniforms.uTime.value===climate9.elapsed));
  await page.emulateMedia({reducedMotion:'reduce'});await wait();
  await check(()=>$('play9').textContent.includes('Запустить'));
  await slide('speed9',1);await click('cold9','engine9');
  await check(()=>climate9.jets[0].obj.visible&&!climate9.jets[1].obj.visible&&Object.values(climate9.nodes).filter(n=>n.g.visible).length===2);
  await shot('heat');await click('hot9','cold9');
  await check(()=>!climate9.jets[0].obj.visible&&climate9.jets[1].obj.visible&&Object.values(climate9.nodes).filter(n=>n.g.visible).length===4);
  await shot('ac');await click('flow9');await check(()=>climate9.jets.every(j=>!j.obj.visible)&&$('play9').disabled);
  await click('engine9','extra9','hot9','under9');
  await check(()=>state.tilt<0&&climate9.nodes.sr.g.visible&&$('nodeNote9').textContent.includes('7'));
  await shot('under');await click('top9');await shot('top');
  const pipes=await frame();await click('pipes9');assert.notDeepEqual(pipes,await frame());
  await click('pipes9','flow9','labels9');await check(()=>$('marks9').hidden);
  await slide('alpha9',100);await click('main9');await shot('components');
  await check(()=>$('alphaValue9').value==='100%');await slide('alpha9',75);await click('labels9','extra9','cabin9');
  await shot('interior');await click('main9','mark9cr');
  await check(()=>$('part9').value==='cr'&&state.aim[1]===2.051&&$('nodeNote9').textContent.includes('28'));
  await shot('evaporator');await page.click('#nodeNote9 button');await check(()=>$('gallery').open&&$('count').textContent==='28 / 39');
  await press('Escape');await check(()=>!$('gallery').open&&mode==='climate');
  await press('Escape');await check(()=>$('part9').value==='');
  for(const id of ['hf','hr','cc','mr','cf','cp','sr']){
   await page.selectOption('#part9',id);await wait();
   assert(await page.evaluate(id=>climate9.nodes[id].g.visible&&$('mark9'+id).getAttribute('aria-pressed')==='true'&&$('part9').value===id,id));
   if(id==='sr'||id==='cp')await shot(id)
  }
  await click('extra9');await check(()=>$('part9').value===''&&!climate9.nodes.sr.g.visible);
  await click('in9');await check(()=>goal.zoom>1);
  await page.mouse.move(257,290);await page.mouse.down();await page.mouse.move(417,365,{steps:5});await page.mouse.up();
  await check(()=>Math.abs(goal.yaw-views.climate.yaw)>.1);
  await press('0');await check(()=>state.zoom===1);
  await click('about9');await check(()=>$('helpClimate9').open);await press('Escape');await click('leave9');
  await check(()=>mode==='outside'&&!document.body.classList.contains('tech9'));
  console.log('Движение и пауза, восемь узлов, три контура, доп. радиатор, фото и ракурсы');
  await click('camp');await page.selectOption('#place7',{index:1});await click('sleep','loft');
  await press('9');await check(()=>mode==='climate'&&$('systems9').isConnected);
  await press('Escape');await check(()=>mode==='sleep'&&site7.place===1&&earth7.visible&&bunk.visible&&!night.visible);
  await click('seats','climate','leave9');await check(()=>mode==='seats'&&secondary==='seat1');
  await click('outside','climate');await press('8');await check(()=>mode==='draft');await click('leave6');await check(()=>mode==='climate');
  await click('leave9');
  for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[568,320],[667,375],[768,1024],[844,390],[870,650],[980,700],[1024,768],[1152,740],[1280,720],[1366,850]]){
   await page.setViewportSize({width,height});await wait();await bounds();
   await click('climate');await bounds();
   if(width===390||width===320||width===667){
    await shot('phone'+width);
    await page.tap('#quickEngine9');await page.tap('#expand9');await wait();
    await check(()=>!climate9.nodes.mr.g.visible&&$('tech9').classList.contains('open9'));
    await page.tap('#engine9');await page.tap('#extra9');await page.tap('#close9');await wait();
    await check(()=>climate9.nodes.sr.g.visible);await bounds();
    await page.tap('#expand9');await page.tap('#extra9');await page.tap('#close9');await wait()
   }
   await click('leave9')
  }
  await check(()=>!renderer.getContext().isContextLost()&&photoset.length===39);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('Возврат к прежним режимам, 14 размеров окна, касания, работа без сети и ошибок WebGL');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
