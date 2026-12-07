'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {parseArgs,startServer,makeWav,networkDecision}=require('./demo-support.cjs');
const opts=parseArgs(process.argv.slice(2)),out=opts.output||path.join(__dirname,'demo-results','rio2016-'+new Date().toISOString().replace(/[:.]/g,'-')),assets=opts.assets||path.join(__dirname,'assets');
const data=require("../src/data/reference_routines_data.js"),report={scope:'three Rio 2016 floor-final reference reconstructions; editorial geometry/timing',sourceIds:data.sources.map(s=>s.id),startedAt:new Date().toISOString(),steps:[],errors:[],limitations:['Route and 86-second timelines are editorial, not frame-synchronized.','Some support entries and dance identifications remain unverified.','Historical scores are reference-only.','Audio is a generated demo tone, not competition music.','3D poses are procedural schematics, not athlete motion capture.']};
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
 for(const template of data.routines){const item={id:template.id,athlete:template.athlete,startedAt:new Date().toISOString()};report.steps.push(item);console.log('START '+template.athlete);
  try{
   await caption('真实比赛参考 · '+template.name+' / 里约2016女子自由操决赛');await click('#referenceRoutineEntry');await page.locator('#referenceRoutineCatalog').waitFor({state:'visible'});
   assert.equal(await page.locator('[data-reference-load]').count(),3);await click('[data-reference-load="'+template.id+'"]');
   const loaded=await page.evaluate(()=>({id:window.currentRoutineData.documentId,reference:window.currentRoutineData.referenceCompetition,e:window.currentEScoreReport,result:window.currentPerformanceResult}));assert.equal(loaded.reference.athlete,template.athlete);assert.equal(loaded.reference.officialScore.total,template.officialScore.total);assert.equal(loaded.e,null);assert.equal(loaded.result,null);assert.notEqual(loaded.id,template.document.id);
   await page.locator('#routineList .reference-note').waitFor();await pause(opts.pause);await click('#routineList [data-action="motion"]');await page.locator('#motionWorkbench').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().valid),true);
   await page.evaluate(()=>{const box=document.createElement('aside');box.id='rioDemoNote';box.textContent='比赛动作参考重建 · 路线和时间为示意 · 历史成绩独立 · 下方2×仅为演示播放速度';Object.assign(box.style,{padding:'8px',border:'1px solid #b7c8ae',background:'#f0f5ea',font:'12px/1.5 system-ui',marginBottom:'8px'});document.querySelector('#motionWorkbench .motion-player').prepend(box);document.querySelector('.motion-warnings').open=false;});
   await page.locator('#motionAudio').setInputFiles({name:'DEMO_节奏（非比赛原曲）.wav',mimeType:'audio/wav',buffer:makeWav(88)});await page.waitForFunction(()=>window.MotionWorkbench.status().dirty);await page.locator('#motionAudioStatus').getByText('DEMO_节奏',{exact:false}).waitFor();await click('[data-motion="save"]');
   await click('[data-motion="view2d"]');await pause(opts.pause);await click('[data-motion="view3d"]');
   await page.locator('#motionRate').selectOption('2');
   await page.evaluate(()=>{window.__referenceSeen=[];window.__referenceClockError=0;window.__referenceTimer=setInterval(()=>{const s=window.MotionWorkbench.status();if(!s)return;if(s.instanceId&&!window.__referenceSeen.includes(s.instanceId))window.__referenceSeen.push(s.instanceId);if(s.audioTime!=null)window.__referenceClockError=Math.max(window.__referenceClockError,Math.abs(s.time-s.audioTime));},40);});
   await click('#motionPlay');
   await page.waitForFunction(()=>{const s=window.MotionWorkbench.status();return s&&!s.playing&&s.time>=s.duration-.05;},{},{timeout:80000});
   const state=await page.evaluate(()=>{clearInterval(window.__referenceTimer);return {seen:window.__referenceSeen,maxClockError:window.__referenceClockError,status:window.MotionWorkbench.status(),e:window.currentEScoreReport,result:window.currentPerformanceResult,templateUnchanged:window.ReferenceRoutines.getDocument(window.currentRoutineData.referenceCompetition.id.split('-').at(-1))?.reports};});
   const expected=template.document.tracks.flatMap(t=>t.skills.map(s=>s.instanceId));for(const id of expected)assert(state.seen.includes(id),'Playback skipped '+id);assert(state.maxClockError<.3,'Audio clock diverged');assert.equal(state.e,null);assert.equal(state.result,null);
   const downloadPromise=page.waitForEvent('download');await click('[data-motion="export"]');const download=await downloadPromise,exportFile=path.join(out,template.id+'-export.json');await download.saveAs(exportFile);const exported=JSON.parse(fs.readFileSync(exportFile,'utf8'));assert.equal(exported.metadata.referenceCompetition.officialScore.total,template.officialScore.total);assert.equal(exported.metadata.motionPlan.actions.length,expected.length);
   item.status='passed';item.visitedActions=expected.length;item.maximumClockError=state.maxClockError;item.runtimeDocumentId=loaded.id;item.officialScore=template.officialScore;await click('[data-motion="close"]');console.log('PASS '+template.athlete+' / '+expected.length+' actions');
  }catch(e){item.status='failed';item.error=e.message;console.error(e);await page.evaluate(()=>window.MotionWorkbench?.close(true)).catch(()=>{});process.exitCode=1;}
  item.finishedAt=new Date().toISOString();
 }
 assert.equal(new Set(report.steps.filter(s=>s.runtimeDocumentId).map(s=>s.runtimeDocumentId)).size,3,'Templates reused identity');
 report.summary={passed:report.steps.filter(s=>s.status==='passed').length,failed:report.steps.filter(s=>s.status==='failed').length,pageErrors:report.errors.length};if(report.summary.failed||report.errors.length)process.exitCode=1;
 await caption('三套参考成套演示完成 · '+report.summary.passed+' 通过 / '+report.summary.failed+' 失败');await pause(opts.pause);
}
main().catch(e=>{report.fatal=e.stack;process.exitCode=1;console.error(e);}).finally(async()=>{if(context)await context.close();if(browser)await browser.close();if(server)await server.close();report.finishedAt=new Date().toISOString();fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log('Report: '+path.join(out,'report.json'));});
