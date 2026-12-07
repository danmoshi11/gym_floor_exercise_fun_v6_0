'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {parseArgs,startServer,makeWav,networkDecision}=require('./demo-support.cjs');
const opts=parseArgs(process.argv.slice(2)),out=opts.output||path.join(__dirname,'demo-results','choreography-'+new Date().toISOString().replace(/[:.]/g,'-')),assets=opts.assets||path.join(__dirname,'assets');
const assetCount=Object.keys(require("../src/motion/choreography_assets.js").assets).length,skillCount=Object.keys(require("../src/motion/motion_plan.js").assets).length;
const data=require("../src/data/reference_routines_data.js"),report={scope:assetCount+' procedural choreography assets, independent hover preview and real browser editing',sourceIds:require("../src/motion/choreography_assets.js").references.map(s=>s.id),startedAt:new Date().toISOString(),steps:[],errors:[],limitations:['Original procedural choreography, not athlete motion capture.',assetCount+' assets implemented; individual variants and professional review are incomplete.','Existing skill mapping is '+skillCount+' of 132.','Step contact is schematic, not physically solved foot locking.','Test audio is synthesized; video is silent.']};
let browser,context,page,server;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function caption(text){await page.evaluate(text=>{let el=document.getElementById('referenceDemoCaption');if(!el){el=document.createElement('div');el.id='referenceDemoCaption';Object.assign(el.style,{position:'fixed',bottom:'12px',left:'16px',zIndex:'2147483647',padding:'10px 16px',background:'#223d31ee',color:'#fff',font:'14px/1.6 system-ui',borderRadius:'5px',pointerEvents:'none'});document.body.append(el);}el.textContent=text;},text);}
async function click(selector){await page.locator(selector).first().click();await pause(opts.pause);}
async function main(){
 fs.mkdirSync(out,{recursive:true});const {chromium}=require('playwright');server=await startServer(opts.project);
 browser=await chromium.launch({headless:opts.headless,executablePath:opts.executable,channel:opts.channel});
 context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:path.join(out,'video'),size:{width:1440,height:1000}},acceptDownloads:true,serviceWorkers:'block'});
 await context.route('**/*',async route=>{const r=route.request(),u=new URL(r.url());
  if(['GET','HEAD'].includes(r.method())){const mapping=[[/cdn\.tailwindcss\.com/,'tailwind.css'],[/html2canvas.*\.js/,'html2canvas.js'],[/plugins\/regions/,'regions.js'],[/plugins\/timeline/,'timeline.js'],[/wavesurfer.*\.js/,'wavesurfer.js'],[/three(?:\.min)?\.js/,'three.js'],[/GLTFLoader\.js/,'GLTFLoader.js'],[/gsap.*\.js/,'gsap.js'],[/supabase-js/,'supabase.js']],entry=mapping.find(([re])=>re.test(r.url()));
   if(entry&&fs.existsSync(path.join(assets,entry[1]))){const body=entry[1]==='tailwind.css'?'window.tailwind={config:{}};{const s=document.createElement("style");s.textContent='+JSON.stringify(fs.readFileSync(path.join(assets,entry[1]),'utf8'))+';document.head.append(s);}':fs.readFileSync(path.join(assets,entry[1]));return route.fulfill({contentType:'text/javascript',body});}
   if(/\.mp4$/.test(u.pathname)&&fs.existsSync(path.join(assets,'placeholder.mp4')))return route.fulfill({contentType:'video/mp4',body:fs.readFileSync(path.join(assets,'placeholder.mp4'))});
  }
  if(r.resourceType()==='image')return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><rect width="180" height="120" fill="#e8eee4"/><text x="20" y="60" fill="#74836e">DEMO IMAGE</text></svg>'});
  const decision=networkDecision({url:r.url(),method:r.method(),resourceType:r.resourceType()},new URL(server.url).origin,[]);if(decision.kind==='continue')return route.continue();return route.fulfill({status:decision.status,contentType:'application/json',body:JSON.stringify(decision.body),headers:{'access-control-allow-origin':'*'}});
 });
 page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>report.errors.push(e.message));page.on('dialog',d=>d.dismiss());
 await page.goto(server.url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ReferenceRoutines&&window.RoutineState&&window.WorkspaceManager?.workspaces?.length);await page.locator('#globalLoader').waitFor({state:'hidden'});
 await click('#heroSection [onclick*="enterSystem()"]');await page.locator('#heroSection').waitFor({state:'hidden'});await click('#tabBtnBuilder');

 const check=async(name,fn)=>{await fn();report.steps.push({name,status:'passed'});console.log('PASS '+name);};
 await page.evaluate(()=>{
  const pick=skillsData.find(s=>s.id==='5.101-tuck');
  const doc=window.RoutineDocument.normalize({name:'过渡舞句 · 可编辑示例（非运动员原版）',initialized:true,tracks:[
   {id:'choreo-demo-transition',type:'transit',points:[{x:280,y:400},{x:520,y:400}],skills:[],audioSync:{startTime:0,endTime:16}},
   {id:'choreo-demo-skill',type:'line',points:[{x:520,y:400},{x:560,y:400}],skills:[{...pick,instanceId:'demo-tuck'}],audioSync:{startTime:16,endTime:18}}
  ],playbackMode:'no_e'});window.RoutineState.apply(doc);window.WorkspaceManager.saveCurrentState();switchTab('builder');
 });
 await click('#routineList [data-action="motion"]');await page.locator('#motionWorkbench').waitFor({state:'visible'});await click('[data-motion="view3d"]');
 await page.evaluate(()=>{const el=document.createElement('aside');el.textContent='过渡资产工作台 · 鼠标悬停先预览，再切分并拖入 · 自制舞句，非比赛原版';Object.assign(el.style,{padding:'8px',border:'1px solid #c6d0ba',background:'#e8eee3',font:'12px/1.6 system-ui'});document.querySelector('.motion-player').prepend(el);document.querySelector('.motion-warnings').open=false;});
 await check('named asset cards and animated independent hover previews',async()=>{
  assert.equal(await page.locator('[data-choreo-asset]').count(),assetCount);
  const before=await page.evaluate(()=>({plan:JSON.stringify(window.currentRoutineData.motionPlan||null),time:window.MotionWorkbench.status().time,dirty:window.MotionWorkbench.status().dirty}));
  for(const asset of Object.values(require("../src/motion/choreography_assets.js").assets)){
   const card=page.locator(`[data-choreo-asset="${asset.id}"]`);await card.hover();await page.locator('.choreo-preview').waitFor({state:'visible'});assert((await page.locator('#choreoPreviewName').textContent()).includes(asset.name));assert.equal(await page.locator('.choreo-preview').evaluate(el=>!!el.closest('#motionWorkbench')),true);const first=await page.locator('#choreoPreviewCanvas').evaluate(c=>c.toDataURL());await pause(650);const second=await page.locator('#choreoPreviewCanvas').evaluate(c=>c.toDataURL());assert.notEqual(first,second,'Preview is static: '+asset.name);await pause(opts.pause);
  }
  await page.locator('.motion-header h2').hover();await page.locator('.choreo-preview').waitFor({state:'hidden'});
  const after=await page.evaluate(()=>({plan:JSON.stringify(window.currentRoutineData.motionPlan||null),time:window.MotionWorkbench.status().time,dirty:window.MotionWorkbench.status().dirty}));assert.deepEqual(after,before);
 });
 await check('create and split transition into four real UI slots',async()=>{
  await click('[data-choreo="init"]');await click('[data-choreo="half"]');
  await page.locator('[data-choreo-clip]').nth(1).click();await click('[data-choreo="half"]');
  await page.locator('[data-choreo-clip]').nth(0).click();await click('[data-choreo="half"]');assert.equal(await page.locator('[data-choreo-clip]').count(),4);
 });
 const slot=i=>page.locator('[data-choreo-clip]').nth(i);
 await check('click applies stationary dance and native mouse drag applies deer step',async()=>{
  await slot(0).click();await click('[data-choreo-asset="choreo.dance.01"]');assert((await slot(0).textContent()).includes('流光展臂'));
  await page.locator('[data-choreo-asset="choreo.travel.12"]').dragTo(slot(1));assert((await slot(1).textContent()).includes('鹿感轻步'));
  const field=page.locator('[data-choreo-field="pathEnd"]');await field.fill('65');await field.press('Tab');assert.equal(await field.inputValue(),'65');
 });
 await check('complete turning phrase and stationary finish have separate spatial anchors',async()=>{
  await slot(2).click();await click('[data-choreo-asset="choreo.travel.08"]');await page.locator('[data-choreo-field="pathEnd"]').fill('100');await page.locator('[data-choreo-field="pathEnd"]').press('Tab');
  await slot(3).click();await click('[data-choreo-asset="choreo.travel.30"]');assert((await slot(3).textContent()).includes('100→100%'));
 });
 await check('local undo redo and explicit split protection',async()=>{
  await click('[data-choreo="undo"]');assert((await slot(3).textContent()).includes('待编排'));await click('[data-choreo="redo"]');assert((await slot(3).textContent()).includes('定格收势'));
  await slot(2).click();await click('[data-choreo="half"]');assert((await page.locator('#motionMessage').textContent()).includes('完整舞句'));assert.equal(await page.locator('[data-choreo-clip]').count(),4);
 });
 await check('posture warning and missing assets do not fabricate scores',async()=>{
  await slot(0).click();await click('[data-choreo-asset="choreo.dance.17"]');assert((await page.locator('#motionWarnings').textContent()).includes('入口需要单膝低位'));await click('[data-choreo="undo"]');assert((await slot(0).textContent()).includes('流光展臂'));
  assert.equal(await page.evaluate(()=>window.currentEScoreReport),null);assert.equal(await page.evaluate(()=>window.currentPerformanceResult),null);
 });
 await check('save audio, run all four clips plus a skill on one clock',async()=>{
  await page.locator('#motionAudio').setInputFiles({name:'DEMO_自制节奏.wav',mimeType:'audio/wav',buffer:makeWav(20)});await page.locator('#motionAudioStatus').getByText('DEMO_自制节奏',{exact:false}).waitFor();await click('[data-motion="save"]');
  await page.evaluate(()=>{window.__seenClips=[];window.__clockError=0;window.__clipTimer=setInterval(()=>{const s=window.MotionWorkbench.status();if(s.instanceId&&!window.__seenClips.includes(s.instanceId))window.__seenClips.push(s.instanceId);if(s.audioTime!=null)window.__clockError=Math.max(window.__clockError,Math.abs(s.time-s.audioTime));},30);});
  await click('#motionPlay');await page.waitForFunction(()=>{const s=window.MotionWorkbench.status();return s&&!s.playing&&s.time>=18;},{},{timeout:30000});
  const result=await page.evaluate(()=>{clearInterval(window.__clipTimer);return {seen:window.__seenClips,error:window.__clockError,expected:window.currentRoutineData.motionPlan.choreographyClips.map(c=>c.clipId)};});for(const id of result.expected)assert(result.seen.includes(id));assert(result.seen.includes('demo-tuck'));report.playback=result;assert(result.error<.5,'Frame sampling lag: '+result.error);
 });
 let exported,expected;
 await check('JSON export includes stable independent clip instances and evidence',async()=>{
  expected=await page.evaluate(()=>window.currentRoutineData.motionPlan.choreographyClips);
  const waiting=page.waitForEvent('download');await click('[data-motion="export"]');const download=await waiting;exported=path.join(out,'choreography-export.json');await download.saveAs(exported);const doc=JSON.parse(fs.readFileSync(exported,'utf8'));assert.deepEqual(doc.metadata.motionPlan.choreographyClips,expected);assert.equal(doc.metadata.motionPlan.schemaVersion,2);assert.equal(doc.reports.e,null);assert(expected.every(c=>c.evidence.includes('not-competition')));
 });
 await click('[data-motion="close"]');
 await check('page reload preserves the saved choreography',async()=>{
  report.reloadBefore=await page.evaluate(()=>({live:!!window.currentRoutineData?.motionPlan,stored:JSON.parse(localStorage.getItem('gymChoreoWorkspacesV2')||'null')?.workspaces.map(w=>({id:w.id,plan:!!w.document?.metadata?.motionPlan}))}));await page.reload({waitUntil:'domcontentloaded'});try{await page.waitForFunction(()=>window.currentRoutineData?.motionPlan,{},{timeout:20000});}catch(e){report.reloadFailure=await page.evaluate(()=>({live:window.currentRoutineData,stored:localStorage.getItem('gymChoreoWorkspacesV2'),workspaces:window.WorkspaceManager?.workspaces,body:document.body.innerText.slice(-2500)}));throw e;}await page.locator('#globalLoader').waitFor({state:'hidden'});await click('#heroSection [onclick*="enterSystem()"]');await click('#tabBtnBuilder');assert.deepEqual(await page.evaluate(()=>window.currentRoutineData.motionPlan.choreographyClips),expected);
  await click('#routineList [data-action="motion"]');await page.locator('#motionWorkbench').waitFor({state:'visible'});assert.equal(await page.locator('[data-choreo-clip]').count(),4);
 });
 await check('keyboard focus previews without changing saved composition',async()=>{const before=await page.evaluate(()=>JSON.stringify(window.currentRoutineData.motionPlan));await page.locator('[data-choreo-asset="choreo.dance.02"]').focus();await page.locator('.choreo-preview').waitFor({state:'visible'});await pause(1000);assert.equal(await page.evaluate(()=>JSON.stringify(window.currentRoutineData.motionPlan)),before);await page.locator('[data-motion="close"]').focus();await page.locator('.choreo-preview').waitFor({state:'hidden'});});
 await click('[data-motion="close"]');
 await check('Rio reference opens in a new draft and user choreography is preserved',async()=>{await click('#referenceRoutineEntry');await click('[data-reference-load="biles"]');assert.equal(await page.evaluate(()=>window.currentRoutineData.referenceCompetition.athlete),'Simone Biles');assert.equal(await page.evaluate(()=>window.currentRoutineData.motionPlan.choreographyClips?.length||0),0);
  await click('#routineList [data-action="motion"]');await page.locator('#motionWorkbench').waitFor({state:'visible'});await click('[data-motion="view3d"]');await click('[data-choreo="init"]');await click('[data-choreo-asset="choreo.dance.02"]');await click('[data-motion="save"]');
  assert.equal(await page.evaluate(()=>window.currentRoutineData.motionPlan.choreographyClips[0].evidence),'editorial-choreography-not-competition-transcription');assert.equal(await page.evaluate(()=>window.ReferenceRoutines.getDocument('biles').metadata.motionPlan.choreographyClips?.length||0),0);
  await page.evaluate(()=>{const el=document.createElement('aside');el.textContent='拜尔斯参考成套 · 开场舞句为用户演示补编，非原比赛动作还原';el.style.cssText='padding:8px;background:#e7eddf;color:#405d3e;font:12px/1.6 system-ui';document.querySelector('.motion-player').prepend(el);document.querySelector('.motion-warnings').open=false;});await click('#motionPlay');await pause(3800);if(await page.evaluate(()=>window.MotionWorkbench.status().playing))await click('#motionPlay');await click('[data-motion="close"]');});
 report.summary={passed:report.steps.length,failed:0,pageErrors:report.errors.length};if(report.errors.length)process.exitCode=1;
 await caption('过渡舞句验证完成 · '+report.steps.length+'项通过 · 悬停、拖放、播放、保存与恢复');await pause(1500);
}
main().catch(e=>{report.fatal=e.stack;report.summary={passed:report.steps.length,failed:1,pageErrors:report.errors.length};process.exitCode=1;console.error(e);}).finally(async()=>{if(page&&!page.isClosed()&&report.fatal)await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});if(context)await context.close();if(browser)await browser.close();if(server)await server.close();report.finishedAt=new Date().toISOString();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log('Report: '+path.join(out,'report.json'));});
