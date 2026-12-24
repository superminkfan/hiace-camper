// 014. Только техническая сцена, локальный файл в автономном Chrome.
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
  const sizes=[[1630,950],[1381,820],[1366,850],[1311,740],[1280,720],[1211,690],[1110,630],[1024,768],[930,670],[851,600],[850,586],[768,1024],[740,531],[680,566],[667,375],[640,360],[600,350],[581,340],[560,350],[555,350],[540,720],[430,932],[390,844],[375,667],[360,640],[320,568]];
  function layout(){
   const seen=[],issues=[];
   for(const e of document.querySelectorAll('#tech9 button:not(#systems9 button,#card14 button,dialog button,#dash10 button),#dash10,#systems9,#test12,#travel12,#section13,#slider13,#card14,.top9 h2')){
    if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;
    const r=e.getBoundingClientRect();
    if(r.left<-.51||r.top<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||e.scrollWidth>e.clientWidth+2)issues.push(e.id+' выходит за границы');
    for(const [a,id] of seen)if(r.left<a.right-.5&&r.right>a.left+.5&&r.top<a.bottom-.5&&r.bottom>a.top+.5)issues.push(e.id+' перекрывает '+id);
    seen.push([r,e.id])
   }
   return issues
  }
  const tabs=['climate10','powertrain10','suspension12','steering13','brakes13'];
  const routes=[
   'hf hc hr hd hv cp cc cf cr motor mr sr',
   'diesel turbo auto transfer shafts front rear wheels',
   'upper lower knuckle torsion anchor fshock fbar stops cradle cv beam coils trailing links panhard rshock rbar bumps',
   'steer angle shaft rack tie knuckles pump hoses',
   'pedal booster master abs sensors hydro disc caliper drum slave parking levers'
  ].map(s=>s.split(' '));
  const card=page.locator('#card14');
  const current=async id=>assert.equal(await card.getAttribute('data-node'),id);
  const press=async key=>{await page.keyboard.press(key);await wait()};
  const bounds=async title=>assert.deepEqual(await page.evaluate(layout),[],title);
  const jump=async id=>{
   await click('all14');await page.click('#list14 [data-node="'+id+'"]');await wait();
   await current(id);await check(()=>!$('index14').open)
  };
  await page.goto(url+'#climate');await wait();await shot('main');
  await check(()=>mode==='climate'&&!document.querySelector('#part9,#part10,#part12,#part13'));
  for(const [t,tab] of tabs.entries()){
   if(t)await click(tab);
   const ids=routes[t];
   assert.deepEqual(await page.locator('#list14 button').evaluateAll(a=>a.map(b=>b.dataset.node)),ids);
   await current('');
   const y=(await page.locator('#next14').boundingBox()).y;
   await click('prev14');await current(ids.at(-1));await click('next14');
   for(const [i,id] of ids.entries()){
    if(i)await page.keyboard.press('ArrowRight');
    await current(id);
    assert(await page.evaluate(({i,id})=>{
     const x=$('card14'),title=$('title14').textContent;
     const pin=climate9.mechanism?.nodes.find(n=>n.id===id)?.pin||
      (climate9.driving?$('mark10'+id):$('mark9'+id));
     return $('list14').querySelector('[aria-current=true]').dataset.node===id&&
      $('progress14').children[i].classList.contains('here14')&&
      $('count14').textContent.startsWith(String(i+1).padStart(2,'0')+' / ' )&&
      title&&$('summary14').textContent.length>25&&
      (id==='motor'||pin?.getAttribute('aria-pressed')==='true')&&x.clientWidth>=x.scrollWidth
    },{i,id}),id);
    assert.equal((await page.locator('#next14').boundingBox()).y,y);
    if(['hv','turbo','rshock','rack','caliper'].includes(id)){await wait();await shot(id)}
   }
   await press('ArrowRight');await current(ids[0]);await press('ArrowLeft');await current(ids.at(-1));
   await click('all14');
   await check(()=>$('index14').open&&document.activeElement.getAttribute('aria-current')==='true');
   await press('Home');await check(()=>document.activeElement===$('list14').querySelector('button'));
   await press('ArrowRight');await current(ids.at(-1));
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.node),ids[1]);
   await press('Escape');
   await check(()=>!$('index14').open);
   await jump(ids[2]);await press('ArrowLeft');await current(ids[1]);
   await press('Escape');await current('');await bounds(tab);
   console.log(tab,ids.length)
  }
  await click('mark13disc');await current('disc');await press('ArrowRight');await current('caliper');
  await click('all14');await shot('contents');await click('overview14');await current('');
  await click('hand13','abs13');await slide('control13',71);await slide('alpha13',75);
  await click('next14');await jump('drum');
  await check(()=>{
   const {state}=climate9.mechanism;
   return state.input===71&&state.abs&&state.park&&state.paused&&$('alpha13').value==='75'
  });
  const aim=()=>page.evaluate(()=>[goal.yaw,goal.tilt]);
  const start=await aim();
  await press('Shift+ArrowLeft');assert.notEqual((await aim())[0],start[0]);await current('drum');
  await press('Shift+ArrowRight');await press('ArrowDown');assert.notEqual((await aim())[1],start[1]);await current('drum');
  await press('ArrowUp');await current('drum');
  await page.focus('#control13');await press('ArrowRight');await current('drum');
  await check(()=>$('control13').value==='72');
  await click('steering13','assist13');await slide('control13',-280);await jump('pump');await press('ArrowRight');
  await current('hoses');await check(()=>!climate9.mechanism.state.assist&&climate9.mechanism.state.input===-280);
  await click('next14');await press('Space');await page.waitForFunction(()=>!climate9.mechanism.state.paused);
  await press('ArrowRight');await current('angle');await check(()=>!climate9.mechanism.state.paused);
  await press('Space');await check(()=>climate9.mechanism.state.paused);
  await click('suspension12','all14');await press('End');await press('ArrowLeft');await press('Enter');await current('rbar');
  await click('all14');await shot('suspensionIndex');await click('overview14');await slide('fl12',41);await slide('rr12',-28);
  const travel=()=>page.evaluate(()=>climate9.suspension.travel);
  const before=await travel();
  await jump('rshock');await click('next14');assert.deepEqual(await travel(),before);
  await check(()=>climate9.suspension.paused&&$('test12').value==='manual');
  await page.focus('#test12');await press('ArrowLeft');await current('rbar');
  await click('powertrain10');await slide('speed10',83);await choose('mode10','climb');await slide('tempo10',.3);
  await click('next14','cut10');await current('diesel');
  await check(()=>!$('cylinder10').hidden&&!$('photo10').hidden&&climate9.drive.cut==='diesel');
  await shot('diesel');await click('next14');await current('turbo');
  await check(()=>$('cylinder10').hidden&&$('photo10').hidden&&climate9.stopped&&climate9.driveState.speed===83&&$('tempo10').value==='0.3'&&$('mode10').value==='climb');
  await jump('transfer');await click('toFront10');
  await check(()=>$('summary14').textContent.includes('ШРУС'));
  await press('ArrowRight');await current('shafts');
  await click('climate10','front11');await slide('alpha9',65);await slide('speed9',1.25);
  await click('next14');await current('hf');await check(()=>climate9.nodes.hf.g.visible);
  await jump('sr');await check(()=>climate9.nodes.sr.g.visible&&!$('extra9').checked);
  await click('main9');
  await check(()=>!climate9.nodes.hf.g.visible&&!climate9.nodes.sr.g.visible&&$('alpha9').value==='65'&&$('speed9').value==='1.25');
  await click('front11');await jump('hv');await check(()=>$('pic14').textContent==='Фото 24');
  await click('main9');
  const touch=await page.context().newCDPSession(page);
  async function swipe(dx,dy=0){
   const b=await card.boundingBox(),x=b.x+b.width*.5-dx/2,y=b.y+b.height*.61-dy/2;
   for(let i=0;i<7;i++){
    await touch.send('Input.dispatchTouchEvent',{
     type:i===0?'touchStart':i===6?'touchEnd':'touchMove',
     touchPoints:i===6?[]:[{x:x+dx*i/5,y:y+dy*i/5}]
    })
   }
   await wait()
  }
  await resize(390,844);
  for(const [t,id] of tabs.entries()){
   if(t)await choose('section13',id);
   await swipe(-111);await current(routes[t][0]);
   await swipe(111);await current(routes[t].at(-1));
   await swipe(1,58);await current(routes[t].at(-1));
   await page.tap('#next14');await wait();await current(routes[t][0]);
   await jump(routes[t][2]);await bounds(id);
   await page.tap('#expand9');await wait();
   await check(()=>$('tech9').classList.contains('open9')&&$('systems9').scrollWidth<=$('systems9').clientWidth);
   await page.tap('#close9');await wait();await current(routes[t][2]);
   if(t===2){await jump('panhard');await click('all14');await shot('phoneContents');await click('close14')}
   if(t===4){await click('zero13');await slide('control13',60);await jump('drum');await shot('phoneDrum')}
  }
  for(const [w,h] of sizes){
   await resize(w,h);
   for(const [i,tab] of tabs.entries()){
    if(w<560)await choose('section13',tab);else await click(tab);
    await bounds(w+' '+tab);
    const problems=await page.evaluate(ids=>{
     const missed=[],y=$('next14').getBoundingClientRect().top,x=$('card14'),summary=$('summary14');
     for(const id of ids){
      $('next14').click();
      if(x.dataset.node!==id||Math.abs($('next14').getBoundingClientRect().top-y)>1||
       x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1||summary.clientHeight<30||
       (innerHeight>700&&summary.scrollHeight>summary.clientHeight+1))missed.push(id)
     }
     return missed
    },routes[i]);
    assert.deepEqual(problems,[],w+' '+tab);
    await wait();await bounds(w+' '+tab+' конец');
    if(w===667&&tab==='brakes13')await shot('side');
    if(w===320&&tab==='climate10')await shot('compact')
   }
  }
  console.log(sizes.length+' размеров, свайпы, пауза, камера и сохранение настроек');
  await resize(1366,850);
  for(const [hash,id] of [['rack','rack'],['disc','disc'],['drum','drum'],['tracks',''],['front-suspension',''],['airbeds','']]){
   await page.goto(url+'#'+hash);await page.reload();await wait();await current(id);
   if(id){await press('ArrowRight');await current(({rack:'tie',disc:'caliper',drum:'slave'})[id])}
   if(hash==='tracks')await check(()=>climate9.mechanism.info.trail.visible);
   if(hash==='front-suspension')await check(()=>$('fore12').getAttribute('aria-pressed')==='true');
   if(hash==='airbeds')await check(()=>climate9.furniture&&$('upper11').getAttribute('aria-pressed')==='true')
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(url+'#steering');await page.reload();await wait();
  await page.waitForFunction(()=>climate9.mechanism.state.revision>6);
  await click('next14','next14');await check(()=>!climate9.mechanism.state.paused);
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>climate9.mechanism.state.paused);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('014 · 58 позиций в пяти вкладках, без ошибок и внешних запросов');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
