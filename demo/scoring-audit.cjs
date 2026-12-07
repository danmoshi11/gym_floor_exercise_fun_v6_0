'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {parseArgs,startServer,makeWav,networkDecision}=require('./demo-support.cjs');
const opts=parseArgs(process.argv.slice(2)),out=opts.output||path.join(__dirname,'demo-results','release-audit-'+new Date().toISOString().replace(/[:.]/g,'-')),assets=opts.assets||path.join(__dirname,'assets');
const assetCount=Object.keys(require("../src/motion/choreography_assets.js").assets).length,skillCount=Object.keys(require("../src/motion/motion_plan.js").assets).length;
const report={scope:'D37 E scoring lifecycle; isolated browser and synthetic deductions, not professional rule verification',startedAt:new Date().toISOString(),steps:[],errors:[],limitations:['Isolated local browser; all remote writes blocked.','Fault-injected storage failures, fixture routines and synthesized music.','Window inventory checks appearance/layout; not every remote business transaction.','Desktop and 390px viewport, not real mobile touch or all browser engines.']};
report.sourceHashes=Object.fromEntries(["src/editor/routine_controller.js","src/editor/editor_policy.js","styles/ui/studio_ui.css","src/editor/flow_state_manager.js","src/app/app.js","src/editor/canvas.js","src/music/music_flow_controller.js"].map(name=>[name,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(opts.project,name))).digest('hex')]));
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
 report.videoClockOrigin=Date.now();page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>report.errors.push(e.message));page.on('dialog',d=>d.dismiss());
 await page.goto(server.url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ReferenceRoutines&&window.RoutineState&&window.WorkspaceManager?.workspaces?.length);await page.locator('#globalLoader').waitFor({state:'hidden'});
 await click('#heroSection [onclick*="enterSystem()"]');await page.locator('#heroSection').waitFor({state:'hidden'});await click('#tabBtnBuilder');



 const check=async(name,fn)=>{try{await caption(name);await fn();await pause(opts.pause);report.steps.push({name,status:'passed'});console.log('PASS '+name);}catch(e){report.steps.push({name,status:'failed',message:e.message});console.log('FAIL '+name+' — '+e.message);}};



 const source=JSON.parse(fs.readFileSync(path.join(opts.project,'examples/choreography/d7-hand-support.json'),'utf8'));
 async function load(){await page.evaluate(doc=>{
  window.ScoringSession.cancel();canvasManager.stopAnimation?.();window.ScoringSession.current=null;
  window.RoutineState.apply(doc);window.WorkspaceManager.saveCurrentState();
 },source);}
 await check('01 点击工具栏进入评分，直接输入E总分并冻结',async()=>{
  await load();await click('#routineList [data-action="score-e"]');
  await click('#playbackOptionsModal button[onclick*="input_e"]');
  await page.locator('#customScoreModal').waitFor({state:'visible'});
  assert.equal(await page.evaluate(()=>window.EditorPolicy.capabilities().canSwitch),false);
  await page.locator('#customEScoreInput').fill('8.125');
  await page.evaluate(()=>window.ScoringSession.current.skipAnimation=true);
  await click('#customScoreModal button[onclick*="confirmCustomScore"]');
  await page.locator('#finalScoreModal').waitFor({state:'visible'});
  const r=await page.evaluate(()=>({e:window.currentEScoreReport,source:window.currentPerformanceResult.eReport.scoreSource}));
  assert.equal(r.e.finalEScore,8.125);assert.equal(r.e.isFrozen,true);assert.equal(r.source,'manual-total');
 });
 await check('02 输入E总分取消后恢复原文档和编辑能力',async()=>{
  await load();const before=await page.evaluate(()=>window.RoutineDocument.semantic(window.RoutineState.capture()));
  await click('#routineList [data-action="score-e"]');await click('#playbackOptionsModal button[onclick*="input_e"]');
  await click('#customScoreModal button[onclick*="cancelScoring"]');
  assert.equal(await page.evaluate(()=>window.RoutineDocument.semantic(window.RoutineState.capture())),before);
  assert.equal(await page.evaluate(()=>window.EditorPolicy.capabilities().canEdit),true);
 });
 await check('03 手动执裁的扣分、撤销和取消保持成套身份',async()=>{
  await load();const before=await page.evaluate(()=>window.currentRoutineData.documentId);
  await click('#routineList [data-action="score-e"]');await click('#playbackOptionsModal button[onclick*="manual_e"]');
  await page.waitForFunction(()=>window.ManualJurySystem.currentTrack);
  await page.evaluate(()=>{
   const j=window.ManualJurySystem,rule=window.RulesEngine.getLocalDeductions(j.currentTrack.skills[0]).eJury[0];
   if(!rule)throw Error('fixture has no applicable E rule');
   j.drop({preventDefault(){},target:{closest(){return null;}},dataTransfer:{getData(){return encodeURIComponent(JSON.stringify({name:rule.name,ruleId:rule.id,deduction:rule.deduction,targetTags:rule.target_tags,targetIds:rule.target_ids}));}}},0);
   if(j.appliedFaults[0].length!==1)throw Error('deduction was not applied');
   j.removeFault(0,0);if(j.currentDeductions!==0)throw Error('deduction undo failed');
  });
  await click('#juryCardDeck button[onclick*="abortJury"]');
  assert.equal(await page.evaluate(()=>window.currentRoutineData.documentId),before);
  assert.equal(await page.evaluate(()=>window.ScoringSession.current),null);
 });
 await check('04 艺术总评提示不自动勾选，允许取消',async()=>{
  await load();await page.evaluate(()=>{window.ScoringSession.begin('manual_e');window.AppController.showArtistryPanel();});
  assert.equal(await page.locator('#artistryCheckboxes input:checked').count(),0);
  await click('#artistryScoreModal button[onclick*="abortJury"]');
  assert.equal(await page.evaluate(()=>window.EditorPolicy.capabilities().canEdit),true);
 });
 await check('05 系统模拟一次生成，反复查看不重新掷骰',async()=>{
  await load();await click('#routineList [data-action="score-e"]');
  await click('#playbackOptionsModal button[onclick*="skip_to_d"]');
  await page.locator('#finalScoreModal').waitFor({state:'visible'});
  const before=await page.evaluate(()=>JSON.stringify(window.currentEScoreReport));
  await page.evaluate(()=>window.AppController.showFinalScoreBoard());
  assert.equal(await page.evaluate(()=>JSON.stringify(window.currentEScoreReport)),before);
  assert.equal(await page.evaluate(()=>window.currentEScoreReport.simulation.modelId),'legacy-gameplay-v1');
 });
 report.summary={passed:report.steps.filter(s=>s.status==='passed').length,failed:report.steps.filter(s=>s.status==='failed').length,pageErrors:report.errors.length};
 if(report.summary.failed||report.errors.length)process.exitCode=1;
 await page.screenshot({path:path.join(out,'scoring-final.png')});
}
main().catch(e=>{report.fatal=e.stack;process.exitCode=1;console.error(e);}).finally(async()=>{
 if(context)await context.close();if(browser)await browser.close();if(server)await server.close();
 report.finishedAt=new Date().toISOString();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'scoring-report.json'),JSON.stringify(report,null,2)+'\n');
});
