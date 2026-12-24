// Проверка локальной страницы 002 через tests/view.cjs.
const assert=require('node:assert/strict');
module.exports=async page=>{
  const click=id=>page.click('#'+id);
  const input=(id,x)=>page.evaluate(([id,x])=>{
    let el=document.getElementById(id);el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))
  },[id,x]);
  const check=async fn=>assert.equal(await page.evaluate(fn),true,fn.toString().slice(0,200));
  await click('outside');
  await check(()=>photoset.length===39 && !$('failed').getClientRects().length && renderer.getContext().isContextLost()===false);
  await page.evaluate(async()=>{
    for(const [name,source,data] of photoset){
      const im=new Image();im.src=data;await im.decode();
      if(!(im.naturalWidth>100 && im.naturalHeight>100))throw new Error(name)
    }
  });
  const a=await page.evaluate(()=>goal.yaw);
  await page.mouse.move(400,370);await page.mouse.down();await page.mouse.move(556,415,{steps:4});await page.mouse.up();
  assert.ok(Math.abs((await page.evaluate(()=>goal.yaw))-a)>.2);
  await click('plus');await check(()=>goal.zoom>1);await click('home');await check(()=>goal.zoom===1);
  console.log('Галерея 39 из 39, вращение, масштаб и сброс');
  await click('camp');
  await check(()=>{stage();return options.reach===2.5&&tent.length===3.15&&canopy.visible&&!options.ground});
  for(let id of ['bodyPosts','groundPosts']){
    await click(id);
    for(let d of [1.2,1.95,2.5]){
      await input('extension',d);
      await page.evaluate(([ground,d])=>{
        stage();
        const close=(a,b)=>{if(Math.abs(a-b)>.00001)throw new Error([a,b].join(' ≠ '))};
        close(endBar.position.x-tent.x,d);
        if(sticks.length!==2||options.ground!==ground)throw new Error('Вариант опор');
        for(const k of sticks){
          if(!k.post.visible||k.sole.visible!==ground||k.footShadow.visible!==ground)throw new Error('Опоры');
          const tip=endBar.position.clone().add(V(0,-.042,k.railZ));
          const foot=ground?V(tip.x,.022,tip.z):k.socket;
          close(k.pin.position.distanceTo(foot),0);
          if(ground)close(new T.Box3().setFromObject(k.sole,true).min.y,0);
          close(k.lower.localToWorld(V(0,-.5,0)).distanceTo(foot),0);
          close(k.upper.localToWorld(V(0,.5,0)).distanceTo(tip),0);
          close(k.lower.localToWorld(V(0,.5,0)).distanceTo(k.upper.localToWorld(V(0,-.5,0))),0)
        }
      },[id==='groundPosts',d])
    }
  }
  console.log('Опоры, шарниры и точки контакта на вылетах 1,20 / 1,95 / 2,50 м');
  await click('bodyPosts');await click('sleep');
  await check(()=>{stage();return day.visible&&!night.visible&&bunk.visible&&upperNight.visible&&!folded.visible&&!canopy.visible});
  await click('photos');await check(()=>$('count').textContent==='32 / 39');
  await page.keyboard.press('ArrowRight');await check(()=>$('count').textContent==='33 / 39');await page.keyboard.press('Escape');
  await click('bottomBed');await check(()=>{stage();return !day.visible&&night.visible&&!bunk.visible&&folded.visible});
  await click('bothBeds');await check(()=>{stage();return !day.visible&&night.visible&&bunk.visible&&!folded.visible});
  await click('rearView');await check(()=>{stage();return state.frame===0&&secondary==='back'&&roof.visible&&door.position.length()===0});
  await click('curtainToggle');
  await check(()=>{stage();return state.sides===1&&state.rear===1&&state.cab===1});
  await click('curtainSettings');
  await input('cab',40);await input('sides',76);await input('rear',7);
  await check(()=>{stage();return state.cab===.4&&state.sides===.76&&state.rear===.07&&$('curtainToggle').getAttribute('aria-pressed')==='mixed'});
  await page.keyboard.press('Escape');await check(()=>$('curtainPanel').hidden&&secondary==='back');
  await click('curtainToggle');await click('curtainToggle');await check(()=>state.cab===0&&state.rear===0&&state.sides===0);
  await page.evaluate(()=>{
    if(tracks.length!==12)throw new Error('Шторки');
    // Контроль границ ткани по вершинам и зазоров в крайних и промежуточных положениях.
    for(const f of [0,.03,.25,.5,.75,1]){
      placeCurtains({sides:f,cab:f,rear:f});
      for(const tr of tracks){
        const p=tr.cloth.geometry.attributes.position;
        const fail=msg=>{throw new Error([tr.name,msg,f].join(' '))};
        let gap=Infinity;
        for(let i=0;i<p.count;i++){
          let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
          if(!Number.isFinite(x+y+z))fail('координаты');
          let u=tr.zone==='sides'?z:x;
          if(tr.side*(u-tr.center)<-.000001)fail('центр');
          gap=Math.min(gap,Math.abs(u-tr.center));
          if(tr.zone==='sides'){
            if(Math.abs(x)<.7389||Math.abs(x)>.766||y<1.306)fail('борт');
            if(x>0 && z<-1.249 && y<1.412)fail('мойка');
            if(x<0 && z<-1.51 && y<1.408)fail('тумба')
          }
          if(tr.zone==='cab' && (z<1.072||z>1.10))fail('кресло');
          if(tr.zone==='rear' && (z>-2.419||z<-2.447||y<1.278||y>1.949))fail('дверь')
        }
        if(f===1&&gap>.00001)fail('щель')
      }
      for(const t of [0,.12,.19,.4,.7,1]){
        unfold(t,2.5,false);van.updateMatrixWorld(true);
        for(const tr of tracks){
          const box=new T.Box3().setFromObject(tr.cloth,true);
          if(tr.frame.parent===door&&t>=.19&&box.min.x<.87)throw new Error('Дверь касается борта');
          if(tr.frame.parent===gate&&t===1&&box.min.y<2.22)throw new Error('Задняя шторка')
        }
      }
    }
    stage()
  });
  console.log('Три компоновки спальных мест, фото 32, ткань на шести карнизах и движение дверей');
  await click('loft');await click('galley');
  await check(()=>{stage();return state.frame===1&&Math.abs(leaf.rotation.x-pi/2)<.000001&&Math.abs(brace.rotation.y-pi/2)<.000001});
  await click('table');await check(()=>{stage();return leaf.rotation.x===0&&brace.rotation.y===pi});
  await click('table');await click('sinkView');
  await check(()=>{
    stage();
    const ray=new T.Raycaster(V(.525,1.58,-2.085),V(0,-1,0));
    const hit=ray.intersectObject(inside,true)[0];
    return secondary==='sink'&&Math.abs(basin.y-hit.point.y-basin.depth)<.001;
  });
  await click('cabinView');
  await check(()=>{stage();return secondary==='cabin'&&tail.rotation.x===0&&leaf.rotation.x===0&&lampGlow.getWorldPosition(V()).y>2});
  await click('hatchView');
  await check(()=>{stage();return secondary===''&&leaf.rotation.x>1.57&&lampGlow.getWorldPosition(V()).z< -2.6});
  console.log('Откидной столик, кронштейн, глубина чаши и плафон на двери');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,850]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>{
      for(const name of Object.keys(views)){
        preset(name);
        let rects=[];
        for(const el of document.querySelectorAll('header button,footer button,.tools button,footer input')){
          if(!el.getClientRects().length)continue;
          const r=el.getBoundingClientRect();
          if(r.left<-.51||r.top<0||r.right>innerWidth+.51||r.bottom>innerHeight+.51)throw new Error(el.id+' выходит за экран '+innerWidth);
          for(const [b,id] of rects)if(r.left<b.right-.5&&r.right>b.left+.5&&r.top<b.bottom-.5&&r.bottom>b.top+.5)throw new Error(el.id+' / '+id+' '+innerWidth);
          rects.push([r,el.id])
        }
      }
      preset('outside')
    });
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await click('camp');
  await page.waitForFunction(()=>state.frame===1&&state.reach===2.5,null,{timeout:15000});
  await click('galley');
  await page.waitForFunction(()=>state.reach===0&&state.openLeaf===1,null,{timeout:15000});
  await click('outside');
  await page.waitForFunction(()=>state.frame===0&&state.openLeaf===0,null,{timeout:15000});
  console.log('Раскладка кнопок при четырёх размерах окна и переходы с анимацией')
};
