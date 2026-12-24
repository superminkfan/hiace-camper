// 012. Только техническая сцена, локальный файл в автономном Chrome.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const [file,dir]=process.argv.slice(2);
(async()=>{
 const params={headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']};
 if(process.platform==='darwin')params.executablePath='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const browser=await chromium.launch(params);
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:true});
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
   for(const e of document.querySelectorAll('#tech9 button:not(#systems9 button),#dash10,#systems9,#test12,#travel12')){
    if(!e.getClientRects().length)continue;
    const r=e.getBoundingClientRect();
    if(r.left<-.51||r.top<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||e.scrollWidth>e.clientWidth+2)throw Error(e.id+' выходит за границы '+innerWidth+' '+JSON.stringify(r));
    for(const [a,id] of seen)if(r.left<a.right-.5&&r.right>a.left+.5&&r.top<a.bottom-.5&&r.bottom>a.top+.5)throw Error(e.id+' перекрывает '+id+' при '+innerWidth+'×'+innerHeight);
    seen.push([r,e.id])
   }
  });
  await page.goto(url+'#suspension');await wait();
  await check(()=>mode==='climate'&&climate9.suspension.root.visible&&climate9.suspension.paused);
  await shot('main');
  const results=await page.evaluate(()=>{
   const S=climate9.suspension,zero=S.rearPose(0,0),A=V(-.44,.446,axles[0]-.219);
   const report={front:0,rear:0,hub:0,pan:0,lower:0,upper:0,joints:0,minPiston:1,maxPiston:0};
   const length=q=>q.point(.398,-.034,-.219).distanceTo(A);
   const arm=(q,s,t)=>q.point(s*(t?.276:.466),t?.091:-.11,t?.022:.02).distanceTo(V(s*(t?.276:.466),t?.442:.251,axles[0]+(t?.46:.76)));
   const max=(k,err)=>report[k]=Math.max(report[k],Math.abs(err));
   for(let l=-65;l<=65;l++){
    const f=S.solveFront(l/1000);report.front++;
    max('hub',f.w.y-.341-l/1000);
    max('joints',f.p.distanceTo(f.q)-Math.hypot(.045,.266));
    max('joints',f.q.distanceTo(V(.316,.485,0))-Math.hypot(.255,.004));
    for(let r=-65;r<=65;r++){
     const q=S.rearPose(l/1000,r/1000);report.rear++;
     max('hub',q.point(.719,0,0).y-.341-l/1000);max('hub',q.point(-.719,0,0).y-.341-r/1000);
     max('pan',length(q)-length(zero));
     for(const s of [-1,1])for(const t of [false,true])max(t?'upper':'lower',arm(q,s,t)-arm(zero,s,t))
    }
   }
   for(const test of ['diagonal','roll','both','front','rear','fl','fr','rl','rr']){
    $('test12').value=test;
    for(const mm of [-65,-34,0,34,65]){
     $('stroke12').value=mm;$('stroke12').dispatchEvent(new Event('input'));
     for(const d of S.dampers){
      const p=d.stem.position.y-.285;
      report.minPiston=Math.min(p,report.minPiston);report.maxPiston=Math.max(p,report.maxPiston)
     }
     for(const [i,w] of S.wheels.entries())max('hub',w.g.position.y-.341-S.travel[i^1]/1000);
     for(const [i,f] of S.front.entries()){
      const a=f.lower.localToWorld(V(.397,-.034,0)),b=f.upper.localToWorld(V(.255,-.004,0));
      max('joints',f.kn.localToWorld(V()).distanceTo(a));max('joints',f.kn.localToWorld(V(-.045,.266,0)).distanceTo(b));
      max('hub',f.kn.localToWorld(V(.103,.126,0)).distanceTo(S.wheels[i].g.position))
     }
    }
   }
   return report
  });
  console.log(results);
  assert(results.hub<.000001&&results.pan<.000001&&results.lower<.000001&&results.joints<.000001&&results.upper<.003);
  assert(results.minPiston>.055&&results.maxPiston<.206);
  await choose('test12','diagonal');await slide('stroke12',54);await wait();
  const travel=()=>page.evaluate(()=>climate9.suspension.travel.map(v=>Math.round(v)));
  assert.deepEqual(await travel(),[54,-54,-54,54]);
  await click('fore12');await bounds();await shot('front');
  await click('mark12upper');await check(()=>$('part12').value==='upper');
  await click('mark12upper');await check(()=>$('fore12').getAttribute('aria-pressed')==='true');
  await click('aft12');await bounds();await shot('rear');
  await click('mark12coils');await page.keyboard.press('Escape');await check(()=>$('aft12').getAttribute('aria-pressed')==='true');
  const ids=await page.evaluate(()=>climate9.suspension.nodes.map(n=>n.id));
  assert.equal(ids.length,18);
  for(const id of ids){
   await choose('part12',id);await bounds();
   assert(await page.evaluate(id=>{
    const s=climate9.suspension,n=s.nodes.find(n=>n.id===id);
    return n.g.visible&&!n.pin.hidden&&n.pin.getAttribute('aria-pressed')==='true'&&
     s.dampers.every(d=>d.cut.visible===(id===d.id&&d.s>0))&&$('note12').textContent.includes(n.name)
   },id),id);
   if(['coils','fshock','rshock','torsion','panhard','lower'].includes(id))await shot(id)
  }
  await click('under9');await check(()=>climate9.suspension.wheels.every(q=>!q.pad.visible));await shot('under');
  await click('top9','tires12','labels12');await slide('alpha12',100);
  await check(()=>$('marks9').hidden&&$('opacity12').value==='100%'&&climate9.suspension.wheels.every(q=>!q.g.visible));
  await shot('bare');await click('tires12','labels12','main9');await slide('alpha12',85);
  await click('reset12');assert.deepEqual(await travel(),[0,0,0,0]);
  for(const [id,v] of [['fl',53],['fr',-31],['rl',5],['rr',-60]])await slide(id+'12',v);
  assert.deepEqual(await travel(),[53,-31,5,-60]);await check(()=>$('test12').value==='manual');
  await slide('stroke12',-60);assert.deepEqual(await travel(),[-53,31,-5,60]);
  await click('play12');await page.waitForFunction(()=>Math.abs(climate9.suspension.travel[3])<43);
  await click('play12');const held=await travel();await wait();assert.deepEqual(await travel(),held);
  await choose('test12','fl');await slide('stroke12',40);assert.deepEqual(await travel(),[40,0,0,0]);
  await click('powertrain10');await check(()=>climate9.drive.root.visible&&!climate9.suspension.root.visible);
  await click('suspension12','climate10');await check(()=>!climate9.drive.root.visible&&!climate9.suspension.root.visible&&$('climate10').getAttribute('aria-pressed')==='true');
  await click('suspension12');assert.deepEqual(await travel(),[40,0,0,0]);
  await choose('test12','diagonal');
  const sizes=[[1366,850],[1280,720],[1221,690],[1110,630],[1024,768],[851,600],[850,586],[768,1024],[667,375],[640,360],[600,350],[581,340],[555,350],[540,720],[430,932],[390,844],[360,640],[320,568]];
  for(const [w,h] of sizes){
   await resize(w,h);await click('main9');await bounds();
   if([390,667,320].includes(w))await shot('phone'+w);
   await click('fore12');await bounds();await click('aft12');await bounds();
   if(w===390){
    await page.tap('#expand9');await wait();
    await check(()=>$('systems9').scrollWidth<=$('systems9').clientWidth);
    await choose('part12','rshock');await bounds();await shot('mobileShock');
    await page.tap('#reset12');await wait();assert.deepEqual(await travel(),[0,0,0,0]);
    await page.tap('#main9');await wait()
   }
  }
  await page.goto(url+'#rear-suspension');await page.reload();await wait();await check(()=>$('aft12').getAttribute('aria-pressed')==='true');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(url+'#front-suspension');await page.reload();await wait();await check(()=>$('fore12').getAttribute('aria-pressed')==='true'&&!climate9.suspension.paused);
  await page.waitForFunction(()=>climate9.suspension.revision>4);
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>climate9.suspension.paused);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('Подвеска 012 · 18 узлов, 9 испытаний и ручной ход, 18 размеров, 3 ссылки, без внешних запросов');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
