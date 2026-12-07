'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {parseArgs, startServer, makeWav, networkDecision} = require('./demo-support.cjs');
const opts = parseArgs(process.argv.slice(2));
opts.record=true;
if(!opts.assets && fs.existsSync(path.join(__dirname,'assets')))opts.assets=path.join(__dirname,'assets');
if (opts.help) {
  console.log('node demo/full-flow.cjs [--project 项目目录] [--url http://localhost:端口] [--fast] [--headless] [--record] [--only dictionary,draw] [--channel msedge] [--pause 1800]');
  process.exit(0);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const output = opts.output || path.join(__dirname, 'demo-results', new Date().toISOString().replace(/[:.]/g, '-'));
const report = {coverage:{local:'真实浏览器交互与断言',remote:'模拟只读数据，真实写入被拦截',assets:'界面图片为占位素材；3D为程序化样片'}, startedAt:new Date().toISOString(), target:null, baseline:'A/B + C + motion D1', mode:'isolated-fixture-demo', steps:[], errors:[], requests:[], limitations:[
  '不是生产环境全功能验收；演示样例由脚本预置。',
  '排行榜为模拟读取，所有 HTTP 写入被拦截；不验证真实上传、支付、审核、认证、数据库策略。',
  '音乐与3D章节使用合成音频；动作仍是未经专业审核的程序化样片。',
  '真实第三方动作资产、手机触摸、打印机、管理员页面、兑换成功及全部异常分支未自动覆盖。'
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
    if(!document.getElementById('gym-demo-overlay')){
      window.__gymDemoControl={paused:false,skip:false,stop:false};const el=document.createElement('aside');el.id='gym-demo-overlay';Object.assign(el.style,{position:'fixed',left:'12px',top:'76px',width:'310px',zIndex:'2147483647',background:'#101c34ee',color:'white',padding:'15px',borderRadius:'10px',font:'14px/1.6 system-ui',pointerEvents:'none'});
      el.innerHTML='<b>自动演示 · 独立样例</b><div id="gymDemoTitle"></div><p id="gymDemoText"></p><button id="gymDemoPause">暂停</button><button id="gymDemoSkip">跳过本章</button><button id="gymDemoStop">结束</button>';document.body.append(el);
      for(const b of el.querySelectorAll('button'))Object.assign(b.style,{pointerEvents:'auto',background:'#345145',color:'white',padding:'5px 8px',margin:'3px',border:'0'});
      document.getElementById('gymDemoPause').onclick=e=>{window.__gymDemoControl.paused=!window.__gymDemoControl.paused;e.target.textContent=window.__gymDemoControl.paused?'继续':'暂停';};document.getElementById('gymDemoSkip').onclick=()=>{window.__gymDemoControl.skip=true;window.__gymDemoControl.paused=false;};document.getElementById('gymDemoStop').onclick=()=>{window.__gymDemoControl.stop=true;};
    }
    document.getElementById('gymDemoTitle').textContent=title;
    document.getElementById('gymDemoText').textContent=text;
  }, {title,text});
}
async function clean() {
  await page.evaluate(() => {
    window.MotionWorkbench?.close(true);
    if (window.ScoringSession?.current?.status==='judging') window.ManualJurySystem.abortJury();
    if (typeof canvasManager!=='undefined') canvasManager.stopHighlightAnimation?.();
    const flow=window.FlowStateManager?.getCurrentFlow();
    if (flow && flow!=='idle') window.FlowStateManager.exitFlow(flow,true);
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
        await page.locator('#dropZone_0 '+byCall('removeFault(')).first().locator('..').hover();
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
    const before=await page.evaluate(()=>JSON.stringify(window.RoutineState.capture().tracks));
    await playback('manual_e'); await page.locator('#dropZone_0').waitFor({timeout:30000});
    await click('#juryCardDeck '+byCall('abortJury()'));
    assert.equal(await page.evaluate(()=>JSON.stringify(window.RoutineState.capture().tracks)),before);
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

async function motionFixture(){
  await clean();
  await page.evaluate(()=>{
    window.ScoringSession.detachForLoad();window.currentScoreReport=null;window.currentEScoreReport=null;window.currentPerformanceResult=null;
    window.currentRoutineData={name:'音乐与3D · 连续技巧成套',brand:'gymnova',gymnastMode:'none',gymnastName:'DEMO',initialized:true};isRoutineInitialized=true;
    const pick=(id,i)=>{const s=skillsData.find(s=>s.id===id);if(!s)throw Error('缺少动作 '+id);return {...JSON.parse(JSON.stringify(s)),instanceId:'motion_skill_'+i};};
    canvasManager.tracks=[
      {id:'motion_a',type:'line',points:[{x:140,y:640},{x:640,y:140}],skills:[pick('3.106',0),pick('3.107',1),pick('5.101-tuck',2)],connections:['direct','direct'],audioSync:{startTime:0,endTime:5}},
      {id:'motion_move',type:'transit',points:[{x:640,y:140},{x:600,y:300}],skills:[],audioSync:{startTime:5,endTime:7}},
      {id:'motion_b',type:'line',points:[{x:600,y:300},{x:180,y:620}],skills:[pick('4.101-tuck',3),pick('4.101-pike',4),pick('4.202',5)],connections:['direct','direct'],audioSync:{startTime:7,endTime:12}},
      {id:'motion_missing',type:'point',points:[{x:180,y:620}],skills:[{...pick('3.101',6),id:'demo-missing-animation',nameZh:['缺失动画回归夹具（非表内动作）']}],audioSync:{startTime:12,endTime:14}}
    ].map((t,i)=>({...t,nd:0,manualDeductions:[],color:canvasManager.morandiColors[i],connectionType:'direct'}));
    window.currentPlaybackMode='no_e';window.AppController.applyViewingMode(false);selectBrand('gymnova');canvasManager.redraw();window.AppController.updateUIRoutineList();window.WorkspaceManager.saveCurrentState();switchTab('builder');
  });
}
async function openMotion(){await click('#routineList [data-action="motion"]');await page.locator('#motionWorkbench').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>window.MotionWorkbench.status()?.valid),true);await page.evaluate(()=>{const title=document.getElementById('gymDemoTitle')?.textContent,description=document.getElementById('gymDemoText')?.textContent,el=document.createElement('aside');el.id='motionDemoCaption';el.textContent=title+' · '+description;Object.assign(el.style,{background:'#e4ece2',padding:'8px 10px',marginBottom:'8px',borderLeft:'3px solid #55795d',font:'12px/1.6 system-ui',color:'#3d5f42'});for(const [label,key]of [['暂停脚本','paused'],['跳过本章','skip'],['结束演示','stop']]){const button=document.createElement('button');button.type='button';button.textContent=label;button.style.margin='4px';button.style.fontSize='11px';button.onclick=()=>{if(key==='paused'){window.__gymDemoControl.paused=!window.__gymDemoControl.paused;button.textContent=window.__gymDemoControl.paused?'继续脚本':'暂停脚本';}else{window.__gymDemoControl[key]=true;window.__gymDemoControl.paused=false;}};el.append(button);}document.querySelector('#motionWorkbench .motion-player').prepend(el);});}
const motionChapters=[
{id:'motion-setup',title:'19 路线绑定与动作微调',text:'载入独立连续技巧样例，通过主网页入口安排路线与动作；修改起落位置，选择后手翻变体，并确认一个动作。',run:async()=>{
  await motionFixture();await openMotion();
  const end=page.locator('[data-action-track="0"][data-action-skill="0"][data-field="timeEnd"]');await end.fill('1.4');await end.press('Tab');
  const pos=page.locator('[data-action-track="0"][data-action-skill="0"][data-field="pathEnd"]');await pos.fill('30');await pos.press('Tab');
  await page.locator('[data-action-track="0"][data-action-skill="1"][data-field="variantId"]').selectOption('two-arm');
  await page.locator('[data-action-track="0"][data-action-skill="0"][data-field="confirmed"]').check();
  await click('[data-motion="save"]');
  const a=await page.evaluate(()=>window.currentRoutineData.motionPlan.actions.find(a=>a.instanceId==='motion_skill_0'));
  assert.equal(a.pathEnd,.3);assert.ok(Math.abs(a.timeEnd-.28)<1e-6);assert.equal(a.confirmed,true);
  const routeEnd=page.locator('[data-binding="0"][data-field="end"]');await routeEnd.fill('4.9');await routeEnd.press('Tab');assert.equal(await page.locator('[data-action-track="0"][data-action-skill="0"][data-field="confirmed"]').isChecked(),false);await hold();
}},
{id:'motion-audio',title:'20 同一时钟播放音乐与动作',text:'导入合成演示音频，播放整套并切换视角；确认音频时间与画面时间一致。',run:async()=>{
  await motionFixture();await openMotion();await page.locator('#motionAudio').setInputFiles({name:'DEMO_节奏.wav',mimeType:'audio/wav',buffer:makeWav(16)});
  await page.locator('#motionAudioStatus').getByText('DEMO_节奏.wav',{exact:false}).waitFor();await click('[data-motion="save"]');
  await click('[data-motion="view3d"]');await click('#motionPlay');await sleep(1100);const a=await page.evaluate(()=>window.MotionWorkbench.status());assert.ok(a.time>.3);assert.ok(Math.abs(a.time-a.audioTime)<.15);
  await click('[data-motion="view2d"]');const b=await page.evaluate(()=>window.MotionWorkbench.status());assert.ok(b.time>=a.time-.05);assert.equal(b.mode,'2d');
  await click('[data-motion="view3d"]');await sleep(500);await click('#motionPlay');const before=await page.evaluate(()=>window.MotionWorkbench.status().time);await sleep(300);const after=await page.evaluate(()=>window.MotionWorkbench.status().time);assert.ok(Math.abs(before-after)<.08);await hold();
}},
{id:'motion-chain',title:'21 踺子、后手翻与空翻连续演示',text:'同一条路线依次播放踺子、双臂后手翻和后团。暂停后可以旋转视角，不会重新计分。',run:async()=>{
  await motionFixture();await openMotion();await click('[data-motion="view3d"]');await click('#motionPlay');await sleep(4300);await click('#motionPlay');
  assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().assets),6);
  const box=await page.locator('#motionStage').boundingBox();await page.mouse.move(box.x+box.width*.5,box.y+box.height*.45);await page.mouse.down();await page.mouse.move(box.x+box.width*.72,box.y+box.height*.57,{steps:12});await page.mouse.up();
  assert.equal(await page.evaluate(()=>window.currentPerformanceResult),null);await hold();
}},
{id:'motion-missing',title:'22 缺少动画与时间错误提示',text:'定位专门构造的缺失资产夹具（非表内动作）；再尝试让路线时间重叠，确认系统拒绝错误且保留原编排。',run:async()=>{
  await motionFixture();await openMotion();await click('[data-motion="jump"][data-track="3"][data-skill="0"]');await page.locator('#motionCurrent').getByText('缺少该变体动画',{exact:false}).waitFor();
  const original=await page.locator('[data-binding="1"][data-field="start"]').inputValue();const el=page.locator('[data-binding="1"][data-field="start"]');await el.fill('1');await el.press('Tab');await page.locator('#motionMessage').getByText('路线时间重叠',{exact:false}).waitFor();assert.equal(await page.locator('[data-binding="1"][data-field="start"]').inputValue(),original);await hold();
}},
{id:'motion-roundtrip',title:'23 保存、刷新与编排恢复',text:'保存完整编排并刷新网页，重新进入后检查稳定 ID、动作微调和路线时间仍然一致。音乐文件按设计需要重新选择。',run:async()=>{
  await motionFixture();await openMotion();await click('[data-motion="save"]');await click('[data-motion="close"]');const before=await page.evaluate(()=>JSON.stringify(window.currentRoutineData.motionPlan));
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.currentRoutineData?.motionPlan,{},{timeout:30000});await page.locator('#globalLoader').waitFor({state:'hidden'});
  await click('#heroSection '+byCall('enterSystem()'));await page.locator('#heroSection').waitFor({state:'hidden'});await click('#tabBtnBuilder');
  assert.equal(await page.evaluate(()=>JSON.stringify(window.currentRoutineData.motionPlan)),before);await openMotion();assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().assets),6);await hold();
}},
{id:'motion-history',title:'24 撤销、重做与完整导出',text:'修改最后一条路线时长，保存后用网页工具栏撤销、重做；下载 JSON 并检查它包含完整动作编排。',run:async()=>{
  await motionFixture();await openMotion();await click('[data-motion="save"]');await click('[data-motion="close"]');
  await openMotion();const el=page.locator('[data-binding="3"][data-field="end"]');await el.fill('14.5');await el.press('Tab');await click('[data-motion="save"]');await click('[data-motion="close"]');
  assert.equal(await page.evaluate(()=>window.currentRoutineData.motionPlan.bindings.find(b=>b.trackId==='motion_missing').end),14.5);
  await click('#routineList [data-action="undo"]');assert.equal(await page.evaluate(()=>window.currentRoutineData.motionPlan.bindings.find(b=>b.trackId==='motion_missing').end),14);
  await click('#routineList [data-action="redo"]');assert.equal(await page.evaluate(()=>window.currentRoutineData.motionPlan.bindings.find(b=>b.trackId==='motion_missing').end),14.5);
  const download=page.waitForEvent('download');await click('#routineList [data-action="export"]');const d=await download;const file=await d.path(),data=JSON.parse(fs.readFileSync(file,'utf8'));assert.ok(data.metadata.motionPlan);assert.equal(data.metadata.motionPlan.actions.length,7);await hold();
}},
{id:'motion-save-failure',title:'25 存储失败后可重试',text:'模拟一次工作区写入失败，确认原存档保留、改动仍可导出，并在恢复存储后成功重试。',run:async()=>{
  await motionFixture();await openMotion();const before=await page.evaluate(()=>({stored:localStorage.getItem('gymChoreoWorkspacesV2'),plan:window.currentRoutineData.motionPlan||null}));
  await page.evaluate(()=>{window.__originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='gymChoreoWorkspacesV2')throw new DOMException('DEMO quota failure','QuotaExceededError');return window.__originalStorageSet.call(this,k,v);};});
  try{await click('[data-motion="save"]');await page.locator('#motionMessage').getByText('编排未保存',{exact:false}).waitFor();const after=await page.evaluate(()=>({stored:localStorage.getItem('gymChoreoWorkspacesV2'),plan:window.currentRoutineData.motionPlan||null}));assert.deepEqual(after,before);assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().dirty),true);await hold();}
  finally{await page.evaluate(()=>{Storage.prototype.setItem=window.__originalStorageSet;delete window.__originalStorageSet;});}
  await click('[data-motion="save"]');assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().dirty),false);assert.ok(await page.evaluate(()=>window.currentRoutineData.motionPlan));await hold();
}},
{id:'motion-reorder',title:'25 路线重排仍按 ID 绑定',text:'重排画板路线后，编排时间仍属于原路线；刷新音乐槽位两次也不会覆盖绑定。',run:async()=>{
  await motionFixture();await openMotion();await click('[data-motion="save"]');await click('[data-motion="close"]');
  const before=await page.evaluate(()=>JSON.stringify(window.currentRoutineData.motionPlan));
  await page.locator('#routineList [data-track-index="0"] > header').dragTo(page.locator('#routineList [data-track-index="1"] > header')); 
  const order=await page.evaluate(()=>canvasManager.tracks.map(t=>t.id));assert.notEqual(order[0],'motion_a','拖拽没有重排路线');
  await page.evaluate(()=>{window.updateRoutineSlots();window.updateRoutineSlots();});assert.equal(await page.evaluate(()=>JSON.stringify(window.currentRoutineData.motionPlan)),before);
  await openMotion();assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().valid),true);await hold();
}}
];
chapters.splice(chapters.findIndex(c=>c.id==='leaderboard'),0,...motionChapters);
chapters.push({id:'json-import',title:'27 完整 JSON 导出后重新导入',text:'下载当前编排，再从网页文件入口重新导入；核对动作实例、路线时间及微调数据完整往返。',run:async()=>{
  await motionFixture();await openMotion();await click('[data-motion="save"]');await click('[data-motion="close"]');
  const pending=page.waitForEvent('download');await click('#routineList [data-action="export"]');const download=await pending,file=await download.path(),bytes=fs.readFileSync(file),expected=JSON.parse(bytes);
  await page.evaluate(()=>{canvasManager.tracks=[];window.AppController.updateUIRoutineList();});
  await page.locator('#routineList [data-action="import"]').setInputFiles({name:'DEMO_完整成套.json',mimeType:'application/json',buffer:bytes});
  await page.waitForFunction(data=>window.currentRoutineData?.documentId===data.id&&canvasManager.tracks.length===data.count&&window.currentRoutineData?.motionPlan,{id:expected.id,count:expected.tracks.length});
  assert.deepEqual(await page.evaluate(()=>window.currentRoutineData.motionPlan),expected.metadata.motionPlan);
  assert.deepEqual(await page.evaluate(()=>canvasManager.tracks.map(t=>t.skills.map(s=>s.instanceId))),expected.tracks.map(t=>t.skills.map(s=>s.instanceId)));
  await openMotion();assert.equal(await page.evaluate(()=>window.MotionWorkbench.status().valid),true);await hold();
}});

chapters.forEach((c,i)=>{c.title=c.title.replace(/^\d+/,String(i+1).padStart(2,'0'));});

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
  browser=await chromium.launch({headless:opts.headless,slowMo:opts.headless?0:65,channel:opts.channel,executablePath:opts.executable});
  context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block',acceptDownloads:true,...(opts.record?{recordVideo:{dir:path.join(output,'video'),size:{width:1440,height:1000}}}:{})});
  await context.tracing.start({screenshots:true,snapshots:true,sources:false});
  const leaderboard=[{id:'demo-1',routine_name:'DEMO 示例成套',username:'DEMO 演示用户',short_code:'DEMO01',d_score:4.2,e_score:8.5,total_score:12.7,share_code:'',is_public:true}];
  await context.route('**/*',async route=>{
    const r=route.request(),u=new URL(r.url());
    if(opts.assets && ['GET','HEAD'].includes(r.method())){
      const mapping=[[/cdn\.tailwindcss\.com/,'tailwind.css'],[/html2canvas.*\.js/,'html2canvas.js'],[/plugins\/regions/,'regions.js'],[/plugins\/timeline/,'timeline.js'],[/wavesurfer.*\.js/,'wavesurfer.js'],[/three(?:\.min)?\.js/,'three.js'],[/GLTFLoader\.js/,'GLTFLoader.js'],[/gsap.*\.js/,'gsap.js'],[/supabase-js/,'supabase.js']];
      const entry=mapping.find(([pattern])=>pattern.test(r.url()));
      if(entry){const file=path.join(opts.assets,entry[1]);if(fs.existsSync(file)){const body=entry[1]==='tailwind.css'?'window.tailwind={config:{}};{const s=document.createElement("style");s.textContent='+JSON.stringify(fs.readFileSync(file,'utf8'))+';document.head.append(s);}':fs.readFileSync(file);return route.fulfill({contentType:'text/javascript',body});}}
      if(/\.mp4$/.test(u.pathname)&&fs.existsSync(path.join(opts.assets,'placeholder.mp4')))return route.fulfill({contentType:'video/mp4',body:fs.readFileSync(path.join(opts.assets,'placeholder.mp4')),headers:{'access-control-allow-origin':'*'}});
    }
    if(r.resourceType()==='image')return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><rect width="180" height="120" fill="#e4e9e2"/><text x="30" y="65" font-family="sans-serif" font-size="16" fill="#6c806b">DEMO ASSET</text></svg>',headers:{'access-control-allow-origin':'*'}});
    const decision=networkDecision({url:r.url(),method:r.method(),resourceType:r.resourceType()},new URL(url).origin,leaderboard);
    if(decision.kind==='continue') return route.continue();
    report.requests.push({kind:decision.kind,method:r.method(),path:new URL(r.url()).pathname});
    return route.fulfill({status:decision.status,headers:{'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*','content-range':'0-0/*'},body:JSON.stringify(decision.body)});
  });
  report.videoStartedAt=Date.now();
  page=await context.newPage(); page.setDefaultTimeout(12000);
  page.on('pageerror',error=>report.errors.push({type:'pageerror',message:error.message}));
  page.on('requestfailed',r=>{if(r.url().startsWith('blob:')&&r.failure()?.errorText==='net::ERR_ABORTED')report.requests.push({kind:'expected-media-disposal'});else report.errors.push({type:'requestfailed',path:new URL(r.url()).pathname,error:r.failure()?.errorText});});
  page.on('response',r=>{if(r.status()>=400)report.errors.push({type:'http',status:r.status(),path:new URL(r.url()).pathname});});
  // Prompt text, identities and destructive confirms are never accepted automatically.
  page.on('dialog',async dialog=>{const expected=dialog.type()==='confirm'&&/加载将替换当前画板|导入将替换当前画板|清空当前画板|未保存.*关闭|编排尚未保存/.test(dialog.message());report.requests.push({kind:expected?'expected-confirm':'dismissed-dialog',message:dialog.message()});if(expected)await dialog.accept();else await dialog.dismiss();});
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
      item.videoOffsetSeconds=(Date.now()-report.videoStartedAt)/1000;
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
  report.summary.pageErrors=report.errors.filter(e=>e.type==='pageerror').length;
  if(report.summary.failed || report.summary.stopped || report.summary.pageErrors) process.exitCode=1;
}
main().catch(error=>{report.fatal=error.stack||error.message;process.exitCode=1;console.error(error.message);}).finally(async()=>{
  report.finishedAt=new Date().toISOString(); fs.mkdirSync(output,{recursive:true});
  await Promise.allSettled(downloadJobs);
  if(context) await context.tracing.stop({path:path.join(output,'trace.zip')}).catch(()=>{});
  if(context) await context.close().catch(()=>{});
  if(browser) await browser.close().catch(()=>{});
  if(server) await server.close();
  const videos=fs.existsSync(path.join(output,'video'))?fs.readdirSync(path.join(output,'video')).filter(x=>x.endsWith('.webm')):[];
  report.video=videos.map(v=>'video/'+v);
  fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2),'utf8');
  const escape=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  fs.writeFileSync(path.join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>自动演示验证记录</title><style>body{max-width:1100px;margin:30px auto;font:15px/1.7 system-ui;color:#293b33}video{width:100%}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left}.passed{color:#287342}.failed{color:#b24b39}</style><h1>自由操 · 自动演示与验证</h1><p>独立样例数据；排行榜为模拟读取，真实写入已拦截。未覆盖能力见 report.json。</p>'+videos.map(v=>'<video controls src="video/'+encodeURIComponent(v)+'"></video>').join('')+'<table><tr><th>流程</th><th>状态</th><th>说明</th></tr>'+report.steps.map(s=>'<tr><td>'+escape(s.title||s.id)+'</td><td class="'+escape(s.status)+'">'+escape(s.status)+'</td><td>'+escape(s.message||'')+'</td></tr>').join('')+'</table><h2>运行错误</h2><pre>'+escape(JSON.stringify(report.errors,null,2))+'</pre>');
  console.log(`\n演示记录：${path.join(output,'report.json')}`);
});
