// 011. Проверяется только «Внутреннее устройство → Климат», без сети. Аргументы — HTML и папка снимков.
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
  const resize=async(width,height)=>{await page.setViewportSize({width,height});await wait()};
  const click=async(...ids)=>{for(const id of ids)await page.click('#'+id);await wait()};
  const slide=async(id,v)=>{await page.evaluate(([id,v])=>{const el=$(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},[id,v]);await wait()};
  const choose=async(id,value)=>{await page.selectOption('#'+id,value);await wait()};
  const bounds=()=>page.evaluate(()=>{
   const seen=[];
   for(const e of document.querySelectorAll('#tech9 button:not(#systems9 button),#dash10,#systems9')){
    if(!e.getClientRects().length)continue;
    const r=e.getBoundingClientRect();
    if(r.left<-.51||r.top<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||e.scrollWidth>e.clientWidth+2)throw Error(e.id+' выходит за границы '+innerWidth+' '+JSON.stringify(r));
    for(const [a,id] of seen)if(r.left<a.right-.5&&r.right>a.left+.5&&r.top<a.bottom-.5&&r.bottom>a.top+.5)throw Error(e.id+' перекрывает '+id+' при '+innerWidth+'×'+innerHeight);
    seen.push([r,e.id])
   }
  });
  await page.goto(url+'#climate');await wait();
  const elapsed=()=>page.evaluate(()=>climate9.elapsed);
  const frame=()=>page.screenshot({clip:{x:127,y:186,width:771,height:436}});
  const zones=()=>page.evaluate(()=>climate9.jets.filter(j=>j.obj.visible).map(j=>j.kind+'/'+j.zone));
  const layout=async(upper,lower)=>{
   assert.deepEqual(await page.evaluate(()=>{
    const f=climate9.furniture;
    return [f.upper.visible,f.stowed.visible,f.lower.visible,f.seats.visible,
     $('upper11').getAttribute('aria-pressed')==='true',$('lower11').getAttribute('aria-pressed')==='true']
   }),[upper,!upper,lower,!lower,upper,lower]);
   assert.deepEqual(await zones(),['hot/front','hot/duct',lower?'hot/bed':'hot/day','cold/front',upper?'cold/loft':'cold/open']);
  };
  await check(()=>mode==='climate'&&!climate9.driving&&climate9.jets.length===7);
  await page.waitForFunction(()=>climate9.elapsed>.08);
  await layout(false,false);await bounds();
  const geometry=await page.evaluate(()=>{
   const errors=new Set(),sizes={};
   for(const j of climate9.jets){
    const {position:p,uv}=j.obj.geometry.attributes,zone=j.zone;
    if(zone==='front')continue;
    sizes[zone]=p.count/2;
    for(let i=0;i<p.count;i+=2){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=uv.getX(i);
     const bad=(ok,what)=>{if(!ok)errors.add(zone+' '+what)};
     bad(Number.isFinite(x+y+z)&&y>.5535&&Math.abs(x)<.76,'кузов');
     if(zone==='duct'){
      if(!t)bad(Math.hypot(x+.713,y-.695,z+.255)<.01,'стык с печкой');
      if(t===1)bad(Math.abs(z+.4265)<.004&&Math.abs(x+.268)<.005,'стык с решёткой');
      continue
     }
     if(j.kind==='hot'){
      if(t===0)bad(Math.abs(x+.268)<.103&&Math.abs(y-.643)<.025&&Math.abs(z+.4015)<.006,'источник вне диффузора');
      if(zone==='day'){
       if(y<1.17)bad(Math.hypot(x+.19,z)>.043,'ножка стола');
       if(y>1.14&&y<1.23)bad(x<-.595||x>.216||Math.abs(z)>.266,'столешница');
       if(y<.94)bad(z<.42&&(x>.305||z>-.42),'диваны');
      }else if(y>.751&&y<.943){
       bad(z<0&&x>.325,'пересечение постели')
      }
      bad(y<1.645,'над нижней зоной')
     }else{
      if(t===0)bad(Math.min(Math.abs(Math.abs(x)-.168),Math.abs(Math.abs(x)-.348))<.055&&Math.abs(z-.966)<.012,'стык с потолочной консолью');
      if(zone==='loft'&&z>=-1.04)bad(y>1.76,'пересечение верхней полки');
      if(zone==='open'&&Math.abs(z)<.27)bad(y>1.21,'столешница');
      if(z>.8&&z<.865&&y>=2.016)bad(Math.abs(x)>.162,'экран консоли')
     }
    }
   }
   return {sizes,errors:[...errors]}
  });
  console.log(geometry);assert.deepEqual(geometry.errors,[]);
  await click('air9');
  await page.waitForFunction(()=>Math.abs(state.yaw-goal.yaw)<.001);
  const first=await frame(),t=await elapsed();
  await page.waitForFunction(t=>climate9.elapsed>t+.23,t);
  assert.notDeepEqual(first,await frame());
  await click('play9');
  const held=await elapsed();
  await page.emulateMedia({reducedMotion:'reduce'});await wait();
  await click('main9');await shot('climate');await click('air9');await shot('day');
  const a=await frame();
  await click('lower11');await layout(false,true);await shot('lower');assert.notDeepEqual(a,await frame());
  await click('upper11');await layout(true,true);await shot('both');
  const b=await frame();assert.notDeepEqual(a,b);assert.equal(await elapsed(),held);
  await click('mark9hv');await shot('vent-bed');await click('mark9hv');
  await check(()=>$('air9').getAttribute('aria-pressed')==='true');
  assert.deepEqual(await frame(),b);
  await click('lower11');await layout(true,false);await shot('upper');
  await click('upper11');await layout(false,false);assert.deepEqual(await frame(),a);
  await click('front11','cold9','engine9');
  assert.deepEqual(await zones(),['hot/duct','hot/day']);await shot('heat');
  await click('lower11');assert.deepEqual(await zones(),['hot/duct','hot/bed']);await shot('heat-bed');
  await click('play9');await page.waitForFunction(t=>climate9.elapsed>t+.18,held);
  await click('play9','hot9');await check(()=>$('play9').disabled&&$('speed9').disabled);
  await click('front11');assert.deepEqual(await zones(),['hot/front']);
  await click('front11','cold9','upper11');assert.deepEqual(await zones(),['cold/front','cold/loft']);await shot('cool-bed');
  const ice=await frame(),frozen=await elapsed();
  await click('play9');await page.waitForFunction(t=>climate9.elapsed>t+.2,frozen);
  await click('play9');assert.notDeepEqual(await frame(),ice);
  await click('upper11');assert.deepEqual(await zones(),['cold/front','cold/open']);await shot('cool');
  await click('hot9','front11','engine9','lower11');
  for(const id of ['hr','hc','hd','hv','cr']){
   await choose('part9',id);await bounds();
   assert(await page.evaluate(id=>climate9.nodes[id].g.visible&&$('mark9'+id).getAttribute('aria-pressed')==='true',id));
   if(id==='hv')await check(()=>document.querySelector('#nodeNote9 button')?.textContent==='Фото 24');
   if(id==='hd'||id==='hv'||id==='hr')await shot(id);
   if(id==='hd'||id==='hv')assert.deepEqual(await zones(),['hot/duct','hot/day'])
  }
  await click('air9','lower11','upper11','flow9');assert.deepEqual(await zones(),[]);
  await check(()=>$('play9').disabled);
  await click('flow9');await layout(true,true);
  await slide('speed9',2);await check(()=>$('speedValue9').value==='2×');
  await slide('alpha9',100);await click('pipes9','labels9');await check(()=>$('marks9').hidden&&$('alphaValue9').value==='100%');
  await click('labels9','pipes9');await slide('alpha9',75);await slide('speed9',1);
  await click('top9');await shot('top');await click('air9');
  const sizes=[[1366,850],[1280,720],[1110,630],[1024,768],[851,600],[850,586],[768,1024],[667,375],[640,360],[581,340],[580,360],[555,350],[540,720],[430,932],[390,844],[360,640],[320,568]];
  for(const [w,h] of sizes){
   await resize(w,h);await bounds();
   if([390,667,320].includes(w))await shot('phone'+w);
   await click('main9');await bounds();await click('air9');await bounds();
   if(w===390){
    for(const id of ['lower11','upper11'])await page.tap('#'+id);await wait();await layout(false,false);
    await click('expand9');await check(()=>$('systems9').scrollWidth<=$('systems9').clientWidth);
    await choose('part9','hv');await click('close9');await bounds();
    await click('air9','upper11','lower11');await layout(true,true)
   }
  }
  await page.goto(url+'#airbeds');await page.reload();await wait();await layout(true,true);
  await check(()=>mode==='climate'&&$('air9').getAttribute('aria-pressed')==='true'&&$('play9').textContent.includes('Запустить'));
  await page.goto(url+'#airflow');await page.reload();await wait();await layout(false,false);
  await check(()=>mode==='climate'&&$('air9').getAttribute('aria-pressed')==='true');
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('Климат 011 · 4 компоновки, 17 размеров, без внешних запросов');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
