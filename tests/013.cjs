// 013. Только техническая сцена, локальный файл в автономном Chrome.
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
   for(const e of document.querySelectorAll('#tech9 button:not(#systems9 button),#dash10,#systems9,#test12,#travel12,#section13,#slider13,#tooltip13')){
    if(!e.getClientRects().length)continue;
    const r=e.getBoundingClientRect();
    if(r.left<-.51||r.top<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||e.scrollWidth>e.clientWidth+2)throw Error(e.id+' выходит за границы '+innerWidth+' '+JSON.stringify(r));
    for(const [a,id] of seen)if(r.left<a.right-.5&&r.right>a.left+.5&&r.top<a.bottom-.5&&r.bottom>a.top+.5)throw Error(e.id+' перекрывает '+id+' при '+innerWidth+'×'+innerHeight);
    seen.push([r,e.id])
   }
  });
  await page.goto(url+'#steering');await wait();
  await check(()=>mode==='climate'&&climate9.mechanism.state.paused&&climate9.mechanism.root.visible);
  await shot('steering');
  const angles=await page.evaluate(()=>{
   const {info,state}=climate9.mechanism;
   let err=0,mirror=0,wrong=0;
   const values=[];
   for(let i=-540;i<=540;i++){
    $('control13').value=i;$('control13').oninput();
    const [right,left]=info.angles;
    if(i&&(Math.sign(left)!==-Math.sign(i)||Math.sign(right)!==-Math.sign(i)||Math.abs(i>0?right:left)<=Math.abs(i>0?left:right)))wrong++;
    if(!i&&(left||right||Number.isFinite(info.radius)))wrong++;
    if(i>0)mirror=Math.max(mirror,Math.abs(right+values[540-i][1]),Math.abs(left+values[540-i][0]));
    for(const c of info.corners){
     err=Math.max(err,Math.abs(c.distance-.310),Math.abs(c.kn.rotation.y-c.frontWheel.rotation.y));
     if(c.boot.scale.y<=0)wrong++
    }
    if(!state.paused||state.input!==i||Math.abs(info.dx+i*Math.PI/18000)>1e-10)wrong++;
    values.push(info.angles)
   }
   return {err,mirror,wrong,lock:info.angles.map(v=>v*180/Math.PI)}
  });
  console.log(angles);assert(angles.err<1e-6&&angles.mirror<1e-6&&!angles.wrong);
  await click('straight13');await check(()=>climate9.mechanism.info.dx===0);
  await click('left13');await check(()=>climate9.mechanism.state.input===-540);
  await click('second13','right13');await check(()=>climate9.mechanism.info.trail.visible&&climate9.mechanism.state.input===540);
  await shot('tracks');
  await slide('control13',240);await click('first13','mark13rack');
  await check(()=>climate9.mechanism.info.trail.visible);
  await click('main9','assist13');await check(()=>climate9.mechanism.nodes.filter(n=>!n.g.visible).length===2);
  await choose('part13','pump');await check(()=>climate9.mechanism.state.assist);
  const inspect=async count=>{
   const ids=await page.evaluate(()=>climate9.mechanism.nodes.map(n=>n.id));
   assert.equal(ids.length,count);
   for(const id of ids){
    await choose('part13',id);await bounds();
    assert(await page.evaluate(id=>{
     const n=climate9.mechanism.nodes.find(q=>q.id===id);
     return n.g.visible&&!n.pin.hidden&&n.pin.getAttribute('aria-pressed')==='true'&&$('note13').textContent.includes(n.name)
    },id),id);
    await shot(id)
   }
   await click('main9','top9','under9','in9','out9','tires13','labels13');await slide('alpha13',100);
   await check(()=>$('marks9').hidden&&$('opacity13').value==='100%');
   await click('tires13','labels13','main9');await slide('alpha13',90)
  };
  await inspect(8);
  await click('play13');await page.waitForFunction(()=>climate9.mechanism.state.input>280);
  await click('play13');await check(()=>climate9.mechanism.state.paused);
  await click('zero13','brakes13');await shot('brakes');
  await check(()=>climate9.mechanism.state.paused&&climate9.mechanism.state.input===52);
  await inspect(12);await click('zero13','second13','hand13');await shot('parkingDrum');
  await check(()=>{
   const {info,state}=climate9.mechanism;
   return state.park&&!info.p&&info.rotors.filter(q=>!q.fore).every(r=>r.arm.rotation.x<0&&r.shoePairs.every(h=>h.hinge.rotation.x*h.k>0)&&r.plungers.every(q=>q.piston.position.z*q.k===.021))
  });
  await click('hand13','main9');
  await check(()=>{
   const {info}=climate9.mechanism;
   for(let i=0;i<=100;i++){
    $('control13').value=i;$('control13').oninput();
    const p=i/100;
    if(info.p!==p||info.left!==p||info.leg.rotation.x!==-p*.205||info.pistons[0].p.position.z!==.025+p*.026)return false;
    for(const r of info.rotors){
     if(r.fore){
      if(r.pads.some(q=>Math.abs(q.pad.position.x*q.k-(.035-.014*p))>1e-8))return false
     }else if(r.plungers.some(q=>Math.abs(q.piston.position.z*q.k-(.021+.014*p))>1e-8))return false
    }
   }
   return true
  });
  await click('abs13');await choose('part13','abs');await shot('absActive');await choose('part13','caliper');await shot('absCaliper');
  await check(()=>{
   const m=climate9.mechanism,{info,state}=m;
   if(!info.active||info.left>=info.p||info.leftLine.emissiveIntensity>=info.foreLine.emissiveIntensity)return false;
   const labels=new Set();
   for(let i=0;i<180;i++){
    state.clock=i/100;$('control13').oninput();labels.add(info.label);
    if(!(info.left>0&&info.left<=info.p&&info.p===.9))return false
   }
   return labels.size===3
  });
  await slide('control13',25);await check(()=>!climate9.mechanism.info.active);
  await click('hand13','play13');await page.waitForFunction(()=>climate9.mechanism.info.active);
  await click('play13');await check(()=>climate9.mechanism.info.rotors.every(q=>q.angle===q.spin.rotation.x&&q.angle===q.tone.rotation.x&&q.angle===q.tire.rotation.x&&(q.fore?q.angle>0:q.angle===0)));
  await click('zero13','main9');await check(()=>!climate9.mechanism.state.park&&!climate9.mechanism.state.abs&&!climate9.mechanism.state.input);
  await click('suspension12');await check(()=>climate9.suspension.root.visible&&climate9.mechanism===climate9.suspension);
  await click('powertrain10');await check(()=>!climate9.mechanism&&climate9.drive.root.visible&&!climate9.suspension.root.visible);
  await click('steering13','climate10');await check(()=>!climate9.mechanism&&!climate9.drive.root.visible);
  await click('brakes13');await check(()=>!climate9.mechanism.state.input);await slide('control13',60);
  await click('steering13');await check(()=>!climate9.mechanism.state.input);await slide('control13',330);
  const sizes=[[1520,900],[1381,820],[1366,850],[1280,720],[1221,690],[1110,630],[1024,768],[851,600],[850,586],[768,1024],[671,390],[667,375],[640,360],[600,350],[581,340],[560,350],[555,350],[540,720],[375,667],[430,932],[390,844],[360,640],[320,568]];
  for(const [w,h] of sizes){
   await resize(w,h);
   for(const tab of ['steering13','brakes13']){
    if(w<560)await choose('section13',tab);else await click(tab);
    await bounds();
    if(w===390||w===667)await shot(tab+'-'+w);
    for(const id of ['first13','second13','main9']){
     await page.evaluate(id=>$(id).click(),id);await wait();await bounds()
    }
    if(w===390){
     await check(()=>$('tooltip13').clientHeight>0&&$('readA13').textContent===$('miniA13').textContent);
     if(tab==='steering13'){await click('second13');await shot('phoneTracks');await click('main9')}
     await page.tap('#expand9');await wait();
     await check(()=>$('systems9').scrollWidth<=$('systems9').clientWidth);
     await choose('part13',tab==='brakes13'?'drum':'angle');await bounds();await shot('phone-'+tab);
     await page.tap('#zero13');await page.tap('#main9');await wait()
    }
   }
  }
  await resize(1280,800);
  for(const [hash,id] of [['rack','rack'],['tracks',''],['disc','disc'],['drum','drum'],['brakes','']]){
   await page.goto(url+'#'+hash);await page.reload();await wait();
   assert.equal(await page.inputValue('#part13'),id);
   if(hash==='tracks')await check(()=>climate9.mechanism.info.trail.visible);
   if(hash==='brakes')await check(()=>climate9.mechanism.info.rotors.length===4)
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.reload();await wait();
  await page.waitForFunction(()=>climate9.mechanism.state.revision>6);
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>climate9.mechanism.state.paused);
  console.log('20 узлов, 1081 положение руля, 101 положение педали, 3 фазы ABS, 6 ссылок');
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('013 · '+sizes.length+' размеров, без ошибок и внешних запросов');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
