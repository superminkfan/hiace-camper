// Usage: node tests/view.cjs preview/Hiace-002.html /tmp/dir first camp=camp foot=groundPosts ...
const {chromium}=require('playwright'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const [file,dir,...jobs]=process.argv.slice(2);
(async()=>{
 const options={headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']};
 if(process.platform==='darwin')options.executablePath='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const browser=await chromium.launch(options);
 try{
 const errors=[],network=[];
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1,reducedMotion:'reduce'});
 await page.context().setOffline(true);
 page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,600))});
 page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,500));if(m.type()==='error')errors.push(m.text())});
 page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
 await fs.mkdir(dir,{recursive:true});
 await page.goto(pathToFileURL(path.resolve(file)).href);
 await page.waitForTimeout(500);assert.deepEqual(errors,[]);
 page.setDefaultTimeout(5000);
 for(let job of jobs){
 let [name,sequence]=job.split('=');
 for(let id of (sequence||'').split(',').filter(Boolean)){
 if(/^\d+x\d+$/.test(id)){
  let [width,height]=id.split('x').map(Number);await page.setViewportSize({width,height})
 }else if(id==='test'){
   const verify=require('./verify.cjs');await verify(page);
 }else if(id.includes(':')){
   let [cmd,...args]=id.split(':');
   if(cmd==='angle')await page.evaluate(([yaw,tilt,zoom])=>{goal.yaw=state.yaw=yaw;goal.tilt=state.tilt=tilt;state.zoom=goal.zoom=zoom||1;stage()},args.map(Number));
   if(cmd==='key')await page.keyboard.press(args[0]);
   if(cmd==='range')await page.evaluate(([input,value])=>{let i=document.getElementById(input);i.value=value;i.dispatchEvent(new Event('input'))},args)
 }else await page.click('#'+id)
 }
 await page.waitForTimeout(335);
 if(!name.startsWith('_'))await page.screenshot({path:path.join(dir,name+'.png')});
 console.log(name)
 }
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
