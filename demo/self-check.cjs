'use strict';
// Checks the demo's transport/fixtures and its contract with the A/B sources.
// Does not launch a browser and does not claim UI end-to-end coverage.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {parseArgs,startServer,makeWav,networkDecision}=require('./demo-support.cjs');
const opts=parseArgs(process.argv.slice(2));
let count=0;
function check(name, fn) {fn();console.log(`PASS ${++count}: ${name}`);}
async function main() {
  check('默认与组合参数',()=>{assert.equal(parseArgs([]).pause,1800);assert.deepEqual(parseArgs(['--only','quick,manual','--fast']).only,['quick','manual']);assert.equal(parseArgs(['--headless']).headless,true);});
  check('无效参数不能静默吞掉',()=>{assert.throws(()=>parseArgs(['--pause','NaN']));assert.throws(()=>parseArgs(['--url','file:///x']));assert.throws(()=>parseArgs(['--channel','other']));assert.throws(()=>parseArgs(['--project']));});
  const sample=[{routine_name:'DEMO 示例成套'}], origin='http://localhost:8080';
  const decision=(url,method='GET',resourceType='fetch')=>networkDecision({url,method,resourceType},origin,sample);
  check('任意 HTTP 写入均被阻止',()=>{for(const method of ['POST','PUT','PATCH','DELETE']) for(const host of [origin,'https://example.invalid']) assert.equal(decision(host+'/x',method).kind,'blocked');});
  check('排行榜读取返回明确的样例',()=>assert.deepEqual(decision('https://example.invalid/rest/v1/global_leaderboard?select=*').body,sample));
  check('其他数据库读取没有访问远端',()=>assert.deepEqual(decision('https://example.invalid/rest/v1/skill_comments').body,[]));
  check('外部 XHR 采用空样例',()=>assert.equal(decision('https://example.invalid/api/profile').kind,'fixture'));
  check('CDN脚本、音频与本地脚本可通过',()=>{assert.equal(decision('https://cdn.example.invalid/sdk.js','GET','script').kind,'continue');assert.equal(decision('https://cdn.example.invalid/x.wav').kind,'continue');assert.equal(decision(origin+"/src/app/app.js",'GET','script').kind,'continue');});
  check('本地敏感接口被阻止',()=>assert.equal(decision(origin+'/upload/file').kind,'blocked'));
  check('生成的WAV头和长度正确',()=>{const wav=makeWav(1);assert.equal(wav.subarray(0,4).toString(),'RIFF');assert.equal(wav.length,32044);assert.equal(wav.readUInt32LE(40),32000);});
  for(const name of ['run-demo.cjs','demo-support.cjs','self-check.cjs']) check(`${name}语法`,()=>new vm.Script(fs.readFileSync(path.join(__dirname,name),'utf8'),{filename:name}));
  const root=opts.project;
  const read=name=>fs.readFileSync(path.join(root,name),'utf8');
  const index=read('index.html'), app=read("src/app/app.js"), jury=read('controllers/jury_controller.js'), workspace=read('controllers/workspace_controller.js');
  const fixedIds=['skillsGrid','groupFilter','diffFilter','searchInput','tabBtnDictionary','tabBtnBuilder','tabBtnHistory','tabBtnLeaderboard','tab-music','routineNameInput','setupModal','gymnastListGrid','floorCanvas','tool-line','skillModal','modalSkillList','modalConfirmBtn','finishRoutineBtn','playbackOptionsModal','customScoreModal','customEScoreInput','juryCardDeck','artistryScoreModal','oobSettingsModal','oobSettingsConfirmBtn','historyGrid','musicLibraryGrid','volumeSlider','playPauseBtn','leaderboardListGrid','coinCodeModal','uploadModal'];
  check('所有静态页面选择器匹配A/B页面',()=>{for(const id of fixedIds.filter(id=>id!=='artistryScoreModal'))assert.ok(index.includes(`id="${id}"`),`缺少#${id}`);assert.ok(app.includes('id="artistryScoreModal"'));});
  check('评分会话入口已加载',()=>assert.ok(index.includes('src="src/scoring/scoring_session.js"')));
  check('演示调用的AppController接口存在',()=>{for(const name of ['openModalById','openOOBModal','clearSkillOOB','showFinalScoreBoard','showEScoreHistoryModal','loadRoutine','removeSkillFromTrack','closeSkillDetail']) assert.match(app,new RegExp(`${name}: function`),name);});
  check('手动裁判接口存在',()=>{for(const name of ['abortJury','confirmAndContinue','removeFault','drop'])assert.match(jury,new RegExp(`${name}: function`),name);});
  check('草稿工作区接口与现有名称一致',()=>{for(const name of ['startNewBlankRoutine','executeSwitch','saveCurrentState'])assert.match(workspace,new RegExp(`${name}: function`),name);});
  check('出界按钮参数精确匹配模板',()=>assert.ok(app.includes("setOOBForSkill(${index}, 'end_single')")));
  check('音乐导入、播放与缓存入口存在',()=>{const music=read("src/music/music_uploads.js");assert.ok(music.includes('window.uploadToLocalOnly'));assert.ok(read("src/music/music_library.js").includes('window.MusicPlayer'));assert.ok(read('controllers/cache_manager.js').includes('window.showCacheStats'));});
  const server=await startServer(root);
  try {
    let r=await fetch(server.url);check('静态服务正确返回首页',()=>{assert.equal(r.status,200);assert.ok(r.headers.get('content-type').startsWith('text/html'));});
    r=await fetch(server.url+"src/app/app.js",{headers:{range:'bytes=0-9'}});const bytes=await r.arrayBuffer();check('媒体所需范围请求',()=>{assert.equal(r.status,206);assert.equal(bytes.byteLength,10);});
    r=await fetch(server.url+"src/app/app.js",{headers:{range:'bytes=999999999-'}});check('非法范围返回416',()=>assert.equal(r.status,416));
    r=await fetch(server.url+"src/app/app.js",{method:'HEAD'});check('HEAD不返回文件内容',()=>assert.equal(r.headers.get('content-length'),String(fs.statSync(path.join(root,"src/app/app.js")).size)));
    for(const file of ['.env','%2e%2e%5csecret.html','node_modules/test.js','demo-results/report.json']) {r=await fetch(server.url+file);check(`拒绝非展示文件 ${file}`,()=>assert.equal(r.status,403));}
    r=await fetch(server.url,{method:'POST'});check('本地静态服务拒绝写入',()=>assert.equal(r.status,405));
  } finally {await server.close();}
  console.log(`\n${count} 项脚本自检通过。未执行真实浏览器演示。`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
