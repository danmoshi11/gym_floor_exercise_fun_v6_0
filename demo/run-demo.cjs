'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {parseArgs, startServer, makeWav, networkDecision} = require('./demo-support.cjs');
const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log('node demo/run-demo.cjs [--project 项目目录] [--url http://localhost:端口] [--fast] [--headless] [--record] [--only dictionary,draw] [--channel msedge] [--pause 1800]');
  process.exit(0);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const output = path.join(__dirname, 'demo-results', new Date().toISOString().replace(/[:.]/g, '-'));
const report = {startedAt:new Date().toISOString(), target:null, baseline:'A/B v1.1', mode:'isolated-fixture-demo', steps:[], errors:[], requests:[], limitations:[
  '不是生产环境全功能验收；演示样例由脚本预置。',
  '排行榜为模拟读取，所有 HTTP 写入被拦截；不验证真实上传、支付、审核、认证、数据库策略。',
  '音乐只演示本地导入和播放器，不包含完整打点/拖拽对齐/音乐现场回放。',
  '3D模型、手机触摸、打印机、管理员页面、兑换成功及全部异常分支未自动覆盖。'
]};
let browser, context, page, server;
const downloadJobs=[];

// All selectors are tied to the reviewed A/B page. Failure is recorded, never called a pass.
const byCall = call => `[onclick*="${call}"]`;
async function click(selector) { await checkpoint(); await page.locator(selector).first().click(); await sleep(160); }
async function hold() { await checkpoint(); await sleep(opts.pause); }
async function checkpoint() {
  for (;;) {
    const state = await page.evaluate(() => window.__gymDemoControl || {});
    if (state.stop) throw Object.assign(new Error('用户停止演示'), {stopDemo:true});
    if (state.skip) { await page.evaluate(() => {window.__gymDemoControl.skip=false;}); throw Object.assign(new Error('用户跳过本章'), {skipDemo:true}); }
    if (!state.paused) return;
    await sleep(200);
  }
}
async function caption(title, text) {
  console.log(`\n${title} — ${text}`);
  await page.evaluate(({title,text}) => {
    document.getElementById('gymDemoTitle').textContent=title;
    document.getElementById('gymDemoText').textContent=text;
  }, {title,text});
}
async function clean() {
  await page.evaluate(() => {
    if (window.ScoringSession?.current?.status==='judging') window.ManualJurySystem.abortJury();
    if (typeof canvasManager!=='undefined') canvasManager.stopHighlightAnimation?.();
    const flow=window.FlowStateManager?.getCurrentFlow();
    if (flow) window.FlowStateManager.exitFlow(flow,true);
    for (const id of ['finalScoreModal','artistryScoreModal','skillDetailModal','escoreHistoryModal','escoreDetailsModal','showcaseOverlay','newRoutineOptions']) document.getElementById(id)?.remove();
    for (const id of ['setupModal','skillModal','oobModal','oobSettingsModal','playbackOptionsModal','customScoreModal','uploadModal','uploadMusicModal','coinCodeModal','musicTutorialModal']) document.getElementById(id)?.classList.add('hidden');
    document.getElementById('juryCardDeck')?.classList.add('translate-y-full');
  });
}
async function fixture(mode) {
  await clean();
  await page.evaluate(mode => {
    window.ScoringSession.detachForLoad();
    window.currentEScoreReport=null; window.currentScoreReport=null; window.currentPerformanceResult=null;
    const pick = prefix => {
      const s=skillsData.find(s=>s.id.startsWith(prefix) && !s.isGhostable && !s.isStandalone);
      if (!s) throw new Error(`无样例动作 ${prefix}`);
      return JSON.parse(JSON.stringify(s));
    };
    window.currentRoutineData={name:'自动演示·示例成套',brand:'gymnova',gymnastMode:mode || gymnastsData[0].id,gymnastName:'DEMO 体验选手',initialized:true};
    isRoutineInitialized=true;
    canvasManager.tracks=[
      {type:'curve',points:[{x:160,y:620},{x:300,y:500},{x:440,y:600}],skills:[pick('1.')],nd:0},
      {type:'line',points:[{x:140,y:640},{x:640,y:160}],skills:[pick('5.'),pick('4.')],connections:['direct'],nd:0},
      {type:'point',points:[{x:620,y:280}],skills:[pick('2.')],nd:0},
      {type:'line',points:[{x:620,y:180},{x:160,y:600}],skills:[pick('5.')],nd:0}
    ].map((t,i)=>({...t,id:`demo_track_${i}`,color:canvasManager.morandiColors[i],connectionType:'direct',manualDeductions:[]}));
    window.currentPlaybackMode='auto_e';
    window.AppController.applyViewingMode(false);
    selectBrand('gymnova'); canvasManager.redraw(); window.AppController.updateUIRoutineList();
    document.getElementById('displayRoutineName').textContent=window.currentRoutineData.name;
    switchTab('builder');
  },mode || null);
}
async function result() {
  await page.locator('#finalScoreModal').waitFor({state:'visible',timeout:45000});
  const data=await page.evaluate(()=>window.currentPerformanceResult);
  assert.ok(data && Number.isFinite(data.total), '未生成有效结算结果');
  assert.ok(Math.abs(data.total-Math.max(0,data.dReport.totalD+data.eReport.finalEScore-data.neutralDeduction))<0.002, '总分公式不一致');
  await hold(); return data;
}
async function playback(mode) {
  await click('#finishRoutineBtn');
  await page.locator('#playbackOptionsModal').waitFor({state:'visible'});
  await click(byCall(`startPlayback('${mode}')`));
}

const chapters = [
  {id:'dictionary', title:'01 动作字典、筛选与详情', text:'先认识动作库：按组别和难度筛选，打开一张动作卡查看说明、视频与评论入口。', run:async()=>{
    await click('#tabBtnDictionary'); await page.locator('#skillsGrid [onclick]').first().waitFor();
    await page.locator('#groupFilter').selectOption('5'); await page.locator('#diffFilter').selectOption('C'); await hold();
    await page.locator('#groupFilter').selectOption('all'); await page.locator('#diffFilter').selectOption('all');
    await page.locator('#searchInput').fill('');
    await click('#skillsGrid [onclick]'); await page.locator('#skillDetailModal').waitFor({state:'visible'}); await hold();
    await page.evaluate(()=>window.AppController.closeSkillDetail());
  }},
  {id:'setup', title:'02 设置成套、选手与场地', text:'新建示例成套，选择内置选手并更换场地。这些配置只保存在演示浏览器里。', run:async()=>{
    await clean(); await click('#tabBtnBuilder');
    await page.evaluate(()=>canvasManager.startNewRoutine());
    await page.locator('#routineNameInput').fill('自动演示·我的第一套');
    await click(byCall('AppController.openGymnastModal()'));
    await click('#gymnastListGrid [onclick]');
    await click('[data-brand="taishan"]'); await hold();
    await click('#setupModal '+byCall('enterBuilder()'));
    await page.locator('#viewBuilder').waitFor({state:'visible'});
  }},
  {id:'draw', title:'03 真实画线与动作连接', text:'自动移动鼠标画技巧路线，再通过动作弹窗添加两个动作。后续章节会载入较完整的预置示例成套。', run:async()=>{
    await fixture();
    await page.evaluate(()=>{canvasManager.tracks=[];canvasManager.redraw();window.AppController.updateUIRoutineList();});
    await click('#tool-line');
    const box=await page.locator('#floorCanvas').boundingBox(); assert.ok(box,'画布不可见');
    await page.mouse.move(box.x+box.width*.2,box.y+box.height*.78); await page.mouse.down();
    await page.mouse.move(box.x+box.width*.78,box.y+box.height*.2,{steps:24}); await page.mouse.up();
    await page.locator('#skillModal').waitFor({state:'visible'});
    await page.evaluate(()=>{
      const selected=window.AppController.modal.availableSkills.filter(s=>!s.isGhostable && !s.isStandalone).slice(0,2);
      if(selected.length!==2) throw new Error('找不到两项可连接的示例动作');
      selected.forEach((s,i)=>{
        const el=[...document.querySelectorAll('#modalSkillList [onclick]')].find(el=>el.getAttribute('onclick')===`AppController.addToCart('${s.id}', '${s.nameZh[0]}')`);
        if(!el) throw new Error('示例动作未显示在列表里');el.dataset.demoSkill=String(i);
      });
    });
    for(let i=0;i<2;i++) await click(`[data-demo-skill="${i}"]`);
    const count=await page.evaluate(()=>window.AppController.modal.skills.length); assert.equal(count,2,'未加入两个动作');
    await click('#modalCurrentQueue '+byCall('toggleConnection('));
    await hold(); await click('#modalConfirmBtn');
    const n=await page.evaluate(()=>canvasManager.tracks[0]?.skills.length); assert.equal(n,2);
  }},
  {id:'oob',title:'04 出界设置与 ND',text:'在预置成套上设置单脚落地出界，观察侧栏扣分，再恢复界内。',run:async()=>{
    await fixture();
    await page.evaluate(()=>{
      window.AppController.openModalById(canvasManager.tracks[1].id);
      document.getElementById('skillModal').classList.add('hidden');
      window.AppController.openOOBModal();
    });
    await click('#oobSettingsModal '+byCall("setOOBForSkill(0, 'end_single')"));
    await hold(); await click('#oobSettingsConfirmBtn');
    assert.ok((await page.evaluate(()=>window.ScoringSession.neutralDeduction()))>0,'出界未产生ND'); await hold();
    await page.evaluate(()=>{
      window.AppController.openModalById(canvasManager.tracks[1].id);
      document.getElementById('skillModal').classList.add('hidden');
      window.AppController.openOOBModal();
    });
    await click('#oobSettingsModal '+byCall("setOOBForSkill(0, 'none')"));
    await click('#oobSettingsConfirmBtn');
    assert.equal(await page.evaluate(()=>window.ScoringSession.neutralDeduction()),0);
  }},
  {id:'quick',title:'05 快速自动评分',text:'点击直接出分，展示 D、E、ND 和最终成绩；再次打开成绩单不应重新随机打分。',run:async()=>{
    await fixture(); await playback('skip_to_d'); const before=await result();
    await page.evaluate(()=>window.AppController.showFinalScoreBoard());
    const after=await result(); assert.equal(before.total,after.total); assert.equal(before.performanceId,after.performanceId);
  }},
  {id:'automatic',title:'06 播放成套并自动给 E',text:'演示真实路线动画，等播放完成后查看系统执行分。',run:async()=>{
    await fixture(); await playback('auto_e'); await result();
  }},
  {id:'d-only',title:'07 只看 D 分',text:'播放同一套动作，选择不给 E 分的观赏模式。',run:async()=>{
    await fixture(); await playback('no_e'); const r=await result(); assert.equal(r.eReport.noEScore,true);
  }},
  {id:'custom',title:'08 自定义选手与 E 分',text:'输入明确的 8.500 分，查看结算是否保留自定义值。',run:async()=>{
    await fixture('custom'); await playback('skip_to_d');
    await page.locator('#customScoreModal').waitFor({state:'visible'});
    await page.locator('#customEScoreInput').fill('8.500');
    await click('#customScoreModal '+byCall('confirmCustomScore()'));
    assert.equal((await result()).eReport.finalEScore,8.5);
  }},
  {id:'manual',title:'09 亲自执裁、撤销判罚与艺术分',text:'逐条路线执裁：将 E 裁卡拖进动作，先撤销再重新添加，最后确认艺术与编排总评。',run:async()=>{
    await fixture(); await playback('manual_e');
    let applied=false;
    for(let i=0;i<4;i++) {
      await page.waitForFunction(i=>window.ManualJurySystem.currentTrack?.id===`demo_track_${i}` && document.querySelector('#dropZone_0'),i,{timeout:40000});
      await checkpoint();
      if (!applied) {
        // Filter card payloads, retaining the actual page's HTML5 drag/drop handlers.
        const card=await page.evaluate(()=>{
          const cards=[...document.querySelectorAll('#juryCardContainer [ondragstart]')];
          const el=cards.find(el=>{const m=el.getAttribute('ondragstart').match(/'([^']+)'/);if(!m)return false;const r=JSON.parse(decodeURIComponent(m[1]));return !r.isDScore && r.deduction>0 && r.deduction<1;});
          if(!el) throw new Error('本路线没有可用的 E 裁卡'); el.id='gymDemoFaultCard'; return '#gymDemoFaultCard';
        });
        await page.locator(card).dragTo(page.locator('#dropZone_0'));
        assert.ok(await page.evaluate(()=>window.ManualJurySystem.appliedFaults[0].length>0),'拖拽未写入判罚'); await hold();
        await click('#dropZone_0 '+byCall('removeFault('));
        assert.equal(await page.evaluate(()=>window.ManualJurySystem.appliedFaults[0].length),0);
        await page.locator(card).dragTo(page.locator('#dropZone_0')); applied=true;
      }
      await hold(); await click('#juryCardDeck '+byCall('confirmAndContinue()'));
    }
    await page.locator('#artistryScoreModal').waitFor({state:'visible',timeout:40000});
    const choice=page.locator('#artistryCheckboxes input:not(:disabled)').first();
    if(await choice.count()) await choice.check();
    await hold(); await click('#artistryScoreModal '+byCall('confirmArtistryAndFinish()')); await result();
  }},
  {id:'cancel',title:'10 取消执裁并恢复',text:'重新开启一次执裁后点击取消，验证回到开始前的成套。',run:async()=>{
    await fixture();
    const before=await page.evaluate(()=>JSON.stringify(canvasManager.tracks));
    await playback('manual_e'); await page.locator('#dropZone_0').waitFor({timeout:30000});
    await click('#juryCardDeck '+byCall('abortJury()'));
    assert.equal(await page.evaluate(()=>JSON.stringify(canvasManager.tracks)),before);
    assert.equal(await page.evaluate(()=>window.ScoringSession.current),null); await hold();
  }},
  {id:'history',title:'11 成绩历史、详情与恢复',text:'完成一轮评分，进入草稿历史，打开 E 分详情并载回成套。',run:async()=>{
    await fixture(); await playback('skip_to_d'); await result(); await clean();
    await click('#tabBtnHistory'); await page.locator('#historyGrid [data-history-action], #historyGrid [onclick]').first().waitFor(); await hold();
    const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('gymChoreoHistory')||'[]')[0]?.id); assert.ok(id,'历史未保存');
    await page.evaluate(id=>window.AppController.showEScoreHistoryModal(id),id);
    await page.locator('#escoreHistoryModal').waitFor({state:'visible'}); await hold();
    await click('#escoreHistoryModal [data-entry-action="details"], #escoreHistoryModal [onclick*="viewEScoreDetails("]'); await page.locator('#escoreDetailsModal').waitFor(); await hold();
    await clean();
    // Clear only the isolated fixture to avoid accepting any destructive confirm.
    await page.evaluate(()=>{canvasManager.tracks=[];});
    await page.evaluate(id=>window.AppController.loadRoutine(id),id);
    await page.locator('#viewBuilder').waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>window.currentRoutineData.name),'自动演示·示例成套');
    assert.equal(await page.evaluate(()=>canvasManager.tracks.length),4);
  }},
  {id:'share',title:'12 生成分享数据',text:'演示本地分享编码与解析；云端提取码、字段完整迁移仍需后续开发，本章不发布到线上。',run:async()=>{
    await fixture();
    const data=await page.evaluate(()=>{const code=window.ShareEngine.generateShareCode();const parsed=window.ShareEngine.parseShareCode(code);return {code,tracks:parsed?.tracks.length};});
    assert.ok(data.code.startsWith('#GYM-')); assert.equal(data.tracks,4);
    await caption('12 本地分享编码已生成',`示例编码长 ${data.code.length} 个字符；解析得到 ${data.tracks} 条路线。此为内部接口演示，未执行云端分享。`); await hold();
  }},
  {id:'music',title:'13 本地音乐导入与播放',text:'导入脚本合成的短 WAV 音频，保存到独立演示音乐库，再播放、暂停和调节音量。',run:async()=>{
    await clean(); await click('#tab-music');
    await click(byCall('showUploadMusicModal()'));
    await page.locator('#uploadMusicModal input[type=file]').setInputFiles({name:'DEMO-tone.wav',mimeType:'audio/wav',buffer:makeWav()});
    await page.locator('#uploadStep2').waitFor({state:'visible'}); await hold();
    await click('#uploadMusicModal '+byCall('uploadToLocalOnly()'));
    await page.locator('#uploadStep4').waitFor({state:'visible'});
    await page.evaluate(()=>window.cancelMusicUpload());
    const card=page.locator('#musicLibraryGrid [onclick]').filter({hasText:'DEMO-tone.wav'}).first();
    await card.waitFor(); await card.click();
    await page.waitForFunction(()=>typeof MusicPlayer!=='undefined' && MusicPlayer.audio?.currentTime>0,{},{timeout:12000});
    await page.locator('#volumeSlider').fill('30'); await page.locator('#volumeSlider').dispatchEvent('change');
    await hold(); await click('#playPauseBtn');
  }},
  {id:'leaderboard',title:'14 奖牌榜界面（模拟数据）',text:'展示一个只读的示例排行榜。显示 DEMO 标记，不执行发布、扣币或真实远端读取。',run:async()=>{
    await clean(); await click('#tabBtnLeaderboard');
    await page.locator('#leaderboardListGrid').getByText('DEMO 示例成套',{exact:true}).waitFor({state:'visible'}); await hold();
  }},
  {id:'workspace',title:'15 多草稿工作区切换',text:'先保存当前工作区，在独立浏览器中新建一张草稿纸，再切回原有成套。这里只验证路线恢复，不代表完整状态迁移已修复。',run:async()=>{
    await fixture();
    const before=await page.evaluate(()=>{window.WorkspaceManager.saveCurrentState();return {index:window.WorkspaceManager.currentIndex,count:window.WorkspaceManager.workspaces.length};});
    await page.evaluate(()=>window.WorkspaceManager.startNewBlankRoutine());
    assert.equal(await page.evaluate(()=>window.WorkspaceManager.workspaces.length),before.count+1); await hold();
    await clean();
    await page.evaluate(index=>window.WorkspaceManager.executeSwitch(index),before.index);
    assert.equal(await page.evaluate(()=>canvasManager.tracks.length),4); await hold();
  }},
  {id:'edit',title:'16 修改动作与评分失效',text:'在成套上删除一个动作，观察 D 分重新计算；原来的最终成绩必须标记为需要重算。',run:async()=>{
    await fixture(); await playback('skip_to_d'); await result(); await clean();
    const before=await page.evaluate(()=>canvasManager.tracks[1].skills.length);
    await page.evaluate(()=>window.AppController.removeSkillFromTrack(canvasManager.tracks[1].id,0));
    assert.equal(await page.evaluate(()=>canvasManager.tracks[1].skills.length),before-1);
    assert.equal(await page.evaluate(()=>window.routineNeedsRecalculation),true);
    assert.equal(await page.evaluate(()=>window.currentPerformanceResult),null); await hold();
  }},
  {id:'export',title:'17 下载成绩明细图',text:'调用网页已有的明细图导出，等待真实下载事件；文件会保存到本次演示记录目录。',run:async()=>{
    await fixture(); await playback('skip_to_d'); await result();
    const downloadPromise=page.waitForEvent('download',{timeout:25000}).then(download=>({download}),error=>({error}));
    await click('#finalScoreModal '+byCall('generateDetailImage()'));
    const received=await downloadPromise; if(received.error) throw received.error;
    const download=received.download;
    const failure=await download.failure(); assert.equal(failure,null);
    await hold();
  }},
  {id:'tools',title:'18 兑换、上传入口与缓存统计',text:'依次展示兑换和素材上传表单，再查看缓存统计。这些操作不会兑换积分、删除数据或上传素材。',run:async()=>{
    await clean(); await page.evaluate(()=>window.openCoinCodeModal()); await page.locator('#coinCodeModal').waitFor({state:'visible'}); await hold();
    await page.evaluate(()=>window.closeCoinCodeModal());
    await page.evaluate(()=>document.getElementById('uploadModal').classList.remove('hidden'));
    await page.locator('#uploadModal').waitFor({state:'visible'}); await hold(); await clean();
    await click('#tabBtnHistory'); await click(byCall('showCacheStats()')); await hold();
  }}
];

async function main() {
  const ids=new Set(chapters.map(c=>c.id));
  for(const id of opts.only) if(!ids.has(id)) throw new Error(`未知章节 ${id}；支持 ${[...ids].join(',')}`);
  fs.mkdirSync(output,{recursive:true});
  const {chromium}=require('playwright');
  if(!opts.url) {
    if(!fs.existsSync(path.join(opts.project,'index.html')) || !fs.existsSync(path.join(opts.project,"src/scoring/scoring_session.js"))) throw new Error('请把 demo 目录放到已应用 A/B 更新的项目根目录，或传 --project 你的项目目录。');
    server=await startServer(opts.project);
  }
  const url=opts.url || server.url; report.target=url;
  browser=await chromium.launch({headless:opts.headless,slowMo:opts.headless?0:65,channel:opts.channel});
  context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block',acceptDownloads:true,...(opts.record?{recordVideo:{dir:path.join(output,'video'),size:{width:1440,height:1000}}}:{})});
  await context.tracing.start({screenshots:true,snapshots:true,sources:false});
  const leaderboard=[{id:'demo-1',routine_name:'DEMO 示例成套',username:'DEMO 演示用户',short_code:'DEMO01',d_score:4.2,e_score:8.5,total_score:12.7,share_code:'',is_public:true}];
  await context.route('**/*',async route=>{
    const r=route.request(); const decision=networkDecision({url:r.url(),method:r.method(),resourceType:r.resourceType()},new URL(url).origin,leaderboard);
    if(decision.kind==='continue') return route.continue();
    report.requests.push({kind:decision.kind,method:r.method(),path:new URL(r.url()).pathname});
    return route.fulfill({status:decision.status,headers:{'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*','content-range':'0-0/*'},body:JSON.stringify(decision.body)});
  });
  page=await context.newPage(); page.setDefaultTimeout(12000);
  page.on('pageerror',error=>report.errors.push({type:'pageerror',message:error.message}));
  page.on('requestfailed',r=>report.errors.push({type:'requestfailed',path:new URL(r.url()).pathname,error:r.failure()?.errorText}));
  page.on('response',r=>{if(r.status()>=400)report.errors.push({type:'http',status:r.status(),path:new URL(r.url()).pathname});});
  // Prompt text, identities and destructive confirms are never accepted automatically.
  page.on('dialog',async dialog=>{report.errors.push({type:'dialog',message:dialog.message()});await dialog.dismiss();});
  page.on('download',download=>{
    const filename=path.basename(download.suggestedFilename()).replace(/[^\w.\-\u4e00-\u9fff]/g,'_');
    downloadJobs.push(download.saveAs(path.join(output,filename)).catch(error=>{report.errors.push({type:'download',message:error.message});}));
  });
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.AppController && window.ScoringSession && typeof canvasManager!=='undefined' && typeof skillsData!=='undefined',{},{timeout:30000});
  await page.locator('#globalLoader').waitFor({state:'hidden',timeout:20000});
  await page.evaluate(()=>{
    window.__gymDemoControl={paused:false,skip:false,stop:false};
    const el=document.createElement('aside'); el.id='gym-demo-overlay';
    Object.assign(el.style,{position:'fixed',left:'12px',top:'76px',width:'310px',zIndex:'2147483647',background:'#101c34ee',color:'white',padding:'15px',borderRadius:'14px',boxShadow:'0 8px 30px #0005',font:'14px/1.6 system-ui',pointerEvents:'none'});
    el.innerHTML='<b style="color:#67e8f9">自动演示 · 独立样例环境</b><div id="gymDemoTitle"></div><p id="gymDemoText" style="margin:8px 0"></p><div style="display:flex;gap:8px"><button id="gymDemoPause">暂停</button><button id="gymDemoSkip">跳过本章</button><button id="gymDemoStop">结束</button></div>';
    for(const b of el.querySelectorAll('button')) Object.assign(b.style,{background:'#334155',color:'white',border:'0',padding:'6px 10px',borderRadius:'6px',cursor:'pointer',pointerEvents:'auto'});
    document.body.append(el);
    document.getElementById('gymDemoPause').onclick=e=>{window.__gymDemoControl.paused=!window.__gymDemoControl.paused;e.target.textContent=window.__gymDemoControl.paused?'继续':'暂停';};
    document.getElementById('gymDemoSkip').onclick=()=>{window.__gymDemoControl.skip=true;window.__gymDemoControl.paused=false;};
    document.getElementById('gymDemoStop').onclick=()=>{window.__gymDemoControl.stop=true;window.__gymDemoControl.paused=false;};
  });
  await click('#heroSection '+byCall('enterSystem()')); await page.locator('#heroSection').waitFor({state:'hidden'});
  for (const chapter of chapters) {
    if(opts.only.length && !opts.only.includes(chapter.id)) {report.steps.push({id:chapter.id,status:'not-selected'});continue;}
    const item={id:chapter.id,title:chapter.title,startedAt:new Date().toISOString()}; report.steps.push(item);
    try {
      await clean(); await caption(chapter.title,chapter.text); await hold(); await chapter.run(); item.status='passed';
    } catch(error) {
      item.status=error.skipDemo?'skipped':error.stopDemo?'stopped':'failed'; item.message=error.message;
      console.error(`[${item.status}] ${chapter.id}: ${error.message}`);
      if(error.stopDemo) break;
      if(!error.skipDemo && !page.isClosed()) await page.screenshot({path:path.join(output,`${chapter.id}-failed.png`)}).catch(()=>{});
      await clean().catch(()=>{});
    } finally {item.finishedAt=new Date().toISOString();}
  }
  report.summary={passed:report.steps.filter(s=>s.status==='passed').length,failed:report.steps.filter(s=>s.status==='failed').length,skipped:report.steps.filter(s=>s.status==='skipped').length,stopped:report.steps.filter(s=>s.status==='stopped').length};
  await caption('本次演示结束',`成功 ${report.summary.passed} 章，失败 ${report.summary.failed} 章。详细结果保存在 demo-results。未选章节及未覆盖能力不计为通过。`);
  if(!opts.headless) await sleep(6000);
  if(report.summary.failed || report.summary.stopped) process.exitCode=1;
}
main().catch(error=>{report.fatal=error.stack||error.message;process.exitCode=1;console.error(error.message);}).finally(async()=>{
  report.finishedAt=new Date().toISOString(); fs.mkdirSync(output,{recursive:true});
  await Promise.allSettled(downloadJobs);
  if(context) await context.tracing.stop({path:path.join(output,'trace.zip')}).catch(()=>{});
  if(context) await context.close().catch(()=>{});
  if(browser) await browser.close().catch(()=>{});
  if(server) await server.close();
  fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2),'utf8');
  console.log(`\n演示记录：${path.join(output,'report.json')}`);
});
