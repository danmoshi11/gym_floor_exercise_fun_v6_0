const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const all = d => fs.readdirSync(d, {withFileTypes:true}).filter(x=>!["node_modules",".git","demo-results"].includes(x.name)).flatMap(x => x.isDirectory()?all(path.join(d,x.name)):[path.join(d,x.name)]);
const results=[];
function element(){return {style:{},dataset:{},innerHTML:'',textContent:'',innerText:'',value:'',disabled:false,classList:{add(){},remove(){},toggle(){},contains(){return false;}},remove(){},appendChild(){},querySelector(){return element();},querySelectorAll(){return [];},addEventListener(){},removeEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:600,height:400};}};}
function context(){
 const elements=new Map(), saved=new Map(), logs=[], timers=[];
 const c={console:{log(){},warn(){},error(){}},document:{readyState:'loading',getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector(){return element();},querySelectorAll(){return [];},createElement:element,addEventListener(){},removeEventListener(){},body:element(),head:element()},localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v)),removeItem:k=>saved.delete(k)},ToastManager:{show(...a){logs.push(a);}},setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout(){},setInterval(){return 1;},clearInterval(){},requestAnimationFrame(){return 1;},cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},confirm:()=>true,prompt:()=>null,navigator:{clipboard:{writeText:async()=>{}}},btoa:s=>Buffer.from(s,'latin1').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('latin1'),URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},getComputedStyle:()=>({borderColor:'black'}),fetch:async()=>{throw new Error('network disabled for audit');},_elements:elements,_saved:saved,_logs:logs,_timers:timers};
 c.window=c;c.canvasManager={tracks:[],redraw(){},morandiColors:Array(8).fill('red'),canvas:{width:600,height:400}};const ctx=vm.createContext(c);vm.runInContext(read("src/scoring/scoring_session.js"),ctx,{filename:"src/scoring/scoring_session.js"});return ctx;
}
function run(c,p){vm.runInContext(read(p),c,{filename:p});}
function app(c){const s=read("src/app/app.js"),start=s.indexOf('const AppController = {'),end=s.indexOf('\n};',start);vm.runInContext(s.slice(start,end+3)+'\nwindow.AppController=AppController;',c);return c.AppController;}
function object(c,p,name){run(c,p);return vm.runInContext(name,c);}
const clone=x=>JSON.parse(JSON.stringify(x));
const skill=(id,difficulty='D',tags=[])=>({id,difficulty,nameZh:[id],tags});
const track=(id,skills,type='line')=>({id,type,skills,connections:skills.slice(1).map(()=> 'direct'),points:[{x:100,y:100},{x:200,y:200}]});
function check(id,fn){try{const detail=fn();results.push({id,status:'observed',...detail});}catch(e){results.push({id,status:'harness_error',error:String(e),stack:e.stack});}}
async function checkAsync(id,fn){try{results.push({id,status:'observed',...await fn()});}catch(e){results.push({id,status:'harness_error',error:String(e),stack:e.stack});}}

const assert = require('node:assert/strict');
let passed=0,failed=0;
function test(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(error){failed++;console.error('FAIL '+name+'\n'+error.stack);}}
function fixture(){
 const c=context();c.currentRoutineData={name:'test',brand:'gymnova',gymnastMode:'none'};
 run(c,"src/scoring/rules_engine.js");run(c,"src/scoring/d_score.js");run(c,"src/scoring/e_score_data.js");run(c,"src/scoring/e_score.js");
 const a=app(c);a.updateUIRoutineList=function(){c.ScoringSession.observe();this.runScoringEngine();};
 a.playShowcase=()=>{};a.renderHistory=()=>{};a.exportToImage=()=>{};
 c.canvasManager.tracks=[track('t',[skill('1.101','B',['cr1']),skill('1.102','C')],'curve')];
 c._d=vm.runInContext('ChoreographyEngine',c);c._e=vm.runInContext('ExecutionEngine',c);
 return c;
}
function completeJudging(c){c.ScoringSession.current.judgedTrackIds=c.canvasManager.tracks.filter(t=>t.type!=='transit').map(t=>t.id);c.ScoringSession.current.artistryConfirmed=true;}


function upgraded(stored){
 const c=fixture();if(stored)for(const [k,v]of stored)c._saved.set(k,v);
 run(c,"src/editor/flow_state_manager.js");run(c,'controllers/workspace_controller.js');run(c,"src/services/share_engine.js");
 const canvas=read("src/editor/canvas.js"),start=canvas.indexOf('clearAll: function() {'),end=canvas.indexOf('\n    },',start);
 vm.runInContext('canvasManager.clearAll='+canvas.slice(start+'clearAll: '.length,end+6),c);
 run(c,"src/editor/routine_document.js");run(c,"src/editor/routine_versions.js");run(c,"src/editor/routine_view.js");run(c,"src/editor/routine_controller.js");
 c.WorkspaceManager.init();return c;
}
function score(c){c.ScoringSession.begin('auto_e');c.AppController.runScoringEngine();c.ScoringSession.prepare(c.currentScoreReport);c.ScoringSession.finalize(c.currentScoreReport);return c.RoutineState.saveHistory('performance');}
function same(a,b){assert.equal(JSON.stringify(a),JSON.stringify(b));}
test('new entry modules parse and load after all legacy controllers',()=>{
 for(const name of ["src/editor/routine_document.js","src/editor/routine_view.js","src/editor/routine_controller.js"])new vm.Script(read(name));
 const html=read('index.html');assert.ok(html.indexOf("src/editor/routine_controller.js")>html.indexOf("src/music/music_flow_controller.js"));assert.ok(html.includes("styles/editor/routine_view.css"));
});
test('canonical round trip retains flags, faults, connections and music',()=>{
 const c=upgraded();c.currentRoutineData.musicId='music_1';c.currentRoutineData.musicUrl='blob:expired';c.currentRoutineData.musicMarkers=[{time:0},{time:8}];c.currentRoutineData.placedActions=[{id:'t',trackIndex:0}];
 c.canvasManager.tracks[0].manualDeductions=[{skillIdx:0,deduction:0,isDScore:true,rawAction:{no_cv:true}}];
 const doc=c.RoutineState.capture(),again=c.RoutineDocument.normalize(doc);same(doc,again);assert.equal(again.metadata.musicUrl,null);assert.equal(again.metadata.musicId,'music_1');assert.equal(again.tracks[0].manualDeductions[0].rawAction.no_cv,true);
});
test('normalizer neither aliases nor mutates the source',()=>{
 const c=upgraded(),source={name:'x',tracks:c.canvasManager.tracks};const before=JSON.stringify(source);const doc=c.RoutineDocument.normalize(source);doc.tracks[0].skills[0].nameZh[0]='changed';assert.equal(JSON.stringify(source),before);
});
test('each repeated action has its own stable instance identity',()=>{
 const c=upgraded();c.canvasManager.tracks[0].skills.push(clone(c.canvasManager.tracks[0].skills[0]));const a=c.RoutineState.capture();assert.notEqual(a.tracks[0].skills[0].instanceId,a.tracks[0].skills[2].instanceId);same(a,c.RoutineState.capture());
});
test('unsupported version and invalid input are rejected before application',()=>{
 const c=upgraded(),before=JSON.stringify(c.canvasManager.tracks),doc=c.RoutineState.capture();doc.schemaVersion=99;assert.throws(()=>c.RoutineState.apply(doc));assert.equal(JSON.stringify(c.canvasManager.tracks),before);
});
test('invalid points, unknown connection and duplicate track IDs are refused',()=>{
 const c=upgraded(),d=c.RoutineState.capture();const bad=clone(d);bad.tracks[0].points[0].x=NaN;assert.throws(()=>c.RoutineDocument.normalize(bad));const b=clone(d);b.tracks[0].connections[0]='whatever';assert.throws(()=>c.RoutineDocument.normalize(b));const duplicate=clone(d);duplicate.tracks.push(clone(duplicate.tracks[0]));assert.throws(()=>c.RoutineDocument.normalize(duplicate));
});
test('orphan action faults cannot silently migrate',()=>{
 const c=upgraded(),d=c.RoutineState.capture();d.tracks[0].manualDeductions=[{skillIdx:99,deduction:.1}];assert.throws(()=>c.RoutineState.apply(d));
});
test('a legacy history row migrates latest E and correct D separately',()=>{
 const c=upgraded(),r=c.RoutineDocument.normalize({id:'old',name:'old',tracks:c.canvasManager.tracks,scoreReport:{totalD:4},eScoreHistory:[{eScoreReport:{finalEScore:8},playbackMode:'manual_e'}]});assert.equal(r.reports.d.totalD,4);assert.equal(r.reports.e.finalEScore,8);assert.equal(r.playbackMode,'manual_e');
});
test('v2 share round trip preserves precise points and all routine metadata',()=>{
 const c=upgraded();c.currentRoutineData.name='中文成套';c.currentRoutineData.artistryDeductions=[{ruleId:'x',deduction:.1}];c.canvasManager.tracks[0].points[0].x=100.12345;
 const doc=c.RoutineState.capture(),parsed=c.ShareEngine.parseShareCode(c.ShareEngine.generateShareCode());same(doc,parsed.document);assert.equal(parsed.document.tracks[0].points[0].x,100.12345);
});
test('legacy share import clones dictionary objects rather than poisoning them',()=>{
 const c=upgraded();c.skillsData=[skill('1.101','B')];const payload={name:'old',gMode:'none',tracks:[{ty:'point',pts:[[100,100]],sk:['1.101|1.101'],ct:[],md:[]}]};const code='#GYM-'+Buffer.from(JSON.stringify(payload)).toString('base64')+'#';const parsed=c.ShareEngine.parseShareCode(code);assert.ok(parsed);parsed.tracks[0].skills[0].nameZh[0]='changed';assert.equal(c.skillsData[0].nameZh[0],'1.101');
});
test('malformed and unsupported shares fail without changing the board',()=>{
 const c=upgraded(),before=JSON.stringify(c.canvasManager.tracks);assert.equal(c.ShareEngine.parseShareCode('#GYM-???#'),null);const code='#GYM-'+Buffer.from(JSON.stringify({version:8})).toString('base64')+'#';assert.equal(c.ShareEngine.parseShareCode(code),null);assert.equal(JSON.stringify(c.canvasManager.tracks),before);
});
test('workspace switch restores E, mode, artistry and music rather than leaking them',()=>{
 const c=upgraded();score(c);c.currentRoutineData.artistryDeductions=[{ruleId:'a',deduction:.1}];c.currentRoutineData.musicMarkers=[{time:0},{time:9}];c.currentRoutineData.musicId='song';c.WorkspaceManager.saveCurrentState();const e=c.currentEScoreReport.finalEScore;
 c.WorkspaceManager.startNewBlankRoutine();assert.equal(c.currentEScoreReport,null);assert.equal(c.currentPlaybackMode,'auto_e');assert.equal(c.currentRoutineData.musicId,undefined);
 c.WorkspaceManager.executeSwitch(0);assert.equal(c.currentEScoreReport.finalEScore,e);assert.equal(c.currentRoutineData.musicId,'song');assert.equal(c.currentRoutineData.artistryDeductions[0].ruleId,'a');assert.equal(c.musicMarkers[1].time,9);
});
test('duplicate initialization does not discard open workspaces',()=>{
 const c=upgraded();c.WorkspaceManager.startNewBlankRoutine();const n=c.WorkspaceManager.workspaces.length;c.WorkspaceManager.init();assert.equal(c.WorkspaceManager.workspaces.length,n);
});
test('page reload restores all workspaces and active index',()=>{
 const c=upgraded();c.WorkspaceManager.startNewBlankRoutine();c.currentRoutineData.name='second';c.WorkspaceManager.saveCurrentState();const other=upgraded(c._saved);assert.equal(other.WorkspaceManager.workspaces.length,2);assert.equal(other.WorkspaceManager.currentIndex,1);assert.equal(other.currentRoutineData.name,'second');
});
test('same composition accumulates distinct performances in one history row',()=>{
 const c=upgraded();score(c);score(c);const records=JSON.parse(c._saved.get('gymChoreoHistory'));assert.equal(records.length,1);assert.equal(records[0].eScoreHistory.length,2);assert.notEqual(records[0].eScoreHistory[0].performanceId,records[0].eScoreHistory[1].performanceId);assert.ok(records[0].eScoreHistory[0].document.tracks);
});
test('saving the same performance twice is idempotent',()=>{
 const c=upgraded();score(c);c.RoutineState.saveHistory('performance');const records=JSON.parse(c._saved.get('gymChoreoHistory'));assert.equal(records.length,1);assert.equal(records[0].eScoreHistory.length,1);
});
test('editing and saving does not erase previous performance snapshots',()=>{
 const c=upgraded();score(c);const before=JSON.parse(c._saved.get('gymChoreoHistory'))[0].eScoreHistory[0];c.AppController.removeSkillFromTrack('t',0);c.RoutineState.saveHistory();const row=JSON.parse(c._saved.get('gymChoreoHistory'))[0];same(row.eScoreHistory[0],before);assert.equal(row.score,'待重新评分');assert.equal(row.tracks[0].skills.length,1);
});
test('undo and redo restore actual tracks, scores and dirty state',()=>{
 const c=upgraded();score(c);c.RoutineState.observe();const e=c.currentEScoreReport.finalEScore;c.AppController.removeSkillFromTrack('t',0);assert.equal(c.routineNeedsRecalculation,true);assert.equal(c.RoutineState.undo(),true);assert.equal(c.canvasManager.tracks[0].skills.length,2);assert.equal(c.currentEScoreReport.finalEScore,e);assert.equal(c.routineNeedsRecalculation,false);assert.equal(c.RoutineState.undo(true),true);assert.equal(c.canvasManager.tracks[0].skills.length,1);assert.equal(c.routineNeedsRecalculation,true);
});
test('unchanged rendering does not create phantom revisions or undo steps',()=>{
 const c=upgraded();c.RoutineState.observe();const revision=c.currentRoutineData.documentRevision||0;for(let i=0;i<4;i++)c.AppController.updateUIRoutineList();assert.equal(c.currentRoutineData.documentRevision||0,revision);assert.equal(c.RoutineState.undo(),false);
});
test('editing after undo clears redo',()=>{
 const c=upgraded();c.AppController.removeSkillFromTrack('t',0);c.RoutineState.undo();c.currentRoutineData.name='new';c.AppController.updateUIRoutineList();assert.equal(c.RoutineState.undo(true),false);
});
test('manual judging blocks load, switching, undo and saving',()=>{
 const c=upgraded();c.ScoringSession.begin('manual_e');const before=JSON.stringify(c.canvasManager.tracks);assert.throws(()=>c.RoutineState.apply(c.RoutineState.capture()));assert.equal(c.WorkspaceManager.executeSwitch(0),false);assert.throws(()=>c.RoutineState.undo());assert.throws(()=>c.RoutineState.saveHistory());assert.equal(JSON.stringify(c.canvasManager.tracks),before);
});
test('quota failure preserves the previous history and never reports saved',()=>{
 const c=upgraded();score(c);const before=c._saved.get('gymChoreoHistory'),set=c.localStorage.setItem;c.localStorage.setItem=(k,v)=>{if(k==='gymChoreoHistory')throw new Error('quota');set(k,v);};assert.equal(c.AppController.saveDraft(),false);assert.equal(c._saved.get('gymChoreoHistory'),before);
});
test('malformed history is left intact instead of overwritten by an empty list',()=>{
 const c=upgraded();c._saved.set('gymChoreoHistory','{broken');assert.equal(c.AppController.saveDraft(),false);assert.equal(c._saved.get('gymChoreoHistory'),'{broken');
});
test('corrupt workspace startup preserves original bytes and blocks replacement',()=>{
 const c=upgraded(new Map([['gymChoreoWorkspacesV2','{broken']]));assert.equal(c._saved.get('gymChoreoWorkspacesV2'),'{broken');assert.throws(()=>c.WorkspaceManager.saveCurrentState());assert.equal(c._saved.get('gymChoreoWorkspacesV2'),'{broken');
});
test('the workspace limit is enforced even through direct methods',()=>{
 const c=upgraded();for(let i=0;i<8;i++)c.WorkspaceManager.startNewBlankRoutine();assert.equal(c.WorkspaceManager.workspaces.length,5);
});
test('loading an invalid history item leaves current composition intact',()=>{
 const c=upgraded(),before=JSON.stringify(c.canvasManager.tracks);c._saved.set('gymChoreoHistory',JSON.stringify([{id:'bad',tracks:null}]));assert.equal(c.AppController.loadRoutine('bad'),false);assert.equal(JSON.stringify(c.canvasManager.tracks),before);
});
test('full action ledger includes supporting, repeated and uncounted actions',()=>{
 const c=upgraded();const t=c.canvasManager.tracks[0];t.skills.push({...skill('3.105','A'),ghost:true});t.skills.push(clone(t.skills[0]));t.connections=['direct','indirect','direct'];c.AppController.updateUIRoutineList();const html=c._elements.get('routineList').innerHTML;assert.ok(html.includes('3.105'));assert.ok(html.includes('辅助动作'));assert.ok(html.includes('重复，不再计 DV'));assert.ok(html.includes('间接连接'));assert.ok(html.includes('直接连接'));
});
test('DV explanations match counted skills and their sum',()=>{
 const c=upgraded();const r=c._d.calculateDScore(c.canvasManager.tracks),rows=r.trackReports.flatMap(t=>t.skills).filter(s=>s.dvStatus==='counted');assert.equal(rows.length,r.countedSkills.length);assert.ok(Math.abs(rows.reduce((s,r)=>s+c._d.diffValues[r.difficulty],0)-r.dv)<.00001);
});
test('CR explanation contains actual source actions',()=>{
 const c=upgraded(),r=c._d.calculateDScore(c.canvasManager.tracks);assert.equal(r.crDetails.cr1,true);assert.equal(r.crEvidence.cr1.length,2);assert.equal(r.crEvidence.cr1[0].trackId,'t');
});
test('CV award traces exactly sum to the engine result',()=>{
 const c=upgraded(),t=track('acro',[skill('4.101','C'),skill('5.101','C'),skill('5.102','E')]);const r=c._d.calculateDScore([t]),awards=r.trackReports[0].cvAwards;assert.ok(awards.length>0);assert.ok(Math.abs(awards.filter(a=>a.awarded).reduce((s,a)=>s+a.amount,0)-r.cv)<.00001);assert.equal(awards[0].skillIndices[0],0);
});
test('suppressed track CV traces do not claim an award',()=>{
 const c=upgraded(),t=track('acro',[skill('4.101','C'),skill('5.101','C')]);t.figNoCV=true;const r=c._d.calculateDScore([t]);assert.equal(r.cv,0);assert.equal(r.trackReports[0].cvAwards[0].awarded,false);
});
test('transit placeholders no longer crash the D engine',()=>{
 const c=upgraded(),t=track('move',[{nameZh:['移动路线'],difficulty:'-'}],'transit');assert.equal(c._d.calculateDScore([t]).totalD,0);
});
test('display escapes imported names and fault strings',()=>{
 const c=upgraded();c.canvasManager.tracks[0].skills[0].nameZh[0]='<img src=x onerror=alert(1)>';c.canvasManager.tracks[0].manualDeductions=[{skillIdx:0,deduction:.1,faultName:'<script>x</script>'}];c.AppController.updateUIRoutineList();const html=c._elements.get('routineList').innerHTML;assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<script>x'));
});
test('history display uses escaped text and preserves action count badges',()=>{
 const c=upgraded();c.RoutineView.renderHistory([{id:'x',name:'<img src=x>',score:'<b>x</b>',eScoreHistory:[{}]}]);const html=c._elements.get('historyGrid').innerHTML;assert.ok(html.includes('&lt;img'));assert.ok(html.includes('E分历史 (1)'));assert.ok(!html.includes('<img'));
});
test('clearing a landing marker clears its ND boolean too',()=>{
 const c=upgraded();const s=c.canvasManager.tracks[0].skills[0];s.hasOOB=true;s.oobStatus='end';s.oobFoot='double';assert.equal(c.ScoringSession.neutralDeduction(),.3);c.AppController.clearSkillOOB('t',0);assert.equal(c.ScoringSession.neutralDeduction(),0);
});
test('toolbar offers real save/undo/redo and portable document controls',()=>{
 const c=upgraded();c.AppController.updateUIRoutineList();const html=c._elements.get('routineList').innerHTML;for(const action of ['save','undo','redo','export','import'])assert.ok(html.includes('data-action="'+action+'"'));
});
test('legacy aggregate E deductions migrate without being lost',()=>{
 const c=upgraded(),t=clone(c.canvasManager.tracks[0]);delete t.manualDeductions;t.manualDeductionTotal=.7;const doc=c.RoutineDocument.normalize({tracks:[t]});assert.equal(doc.tracks[0].manualDeductions[0].deduction,.7);assert.equal(doc.tracks[0].manualDeductions[0].legacy,true);
});
test('inconsistent result totals are refused before state changes',()=>{
 const c=upgraded();score(c);const doc=c.RoutineState.capture();doc.reports.result.total+=1;assert.throws(()=>c.RoutineState.apply(doc));
});
test('switching identical composition copies keeps undo stacks isolated',()=>{
 const c=upgraded(),saved=c.RoutineState.capture();c.WorkspaceManager.startNewBlankRoutine();c.RoutineState.apply(saved);c.currentRoutineData.name='second edit';c.AppController.updateUIRoutineList();c.WorkspaceManager.executeSwitch(0);assert.equal(c.RoutineState.undo(),false);assert.equal(c.currentRoutineData.name,'test');c.WorkspaceManager.executeSwitch(1);assert.equal(c.RoutineState.undo(),true);assert.equal(c.currentRoutineData.name,'test');
});
test('flow cancellation restores tracks, metadata and score together',()=>{
 const c=upgraded();score(c);c.FlowStateManager.enterFlow('canvas_editing',{checkOrder:false});c.currentRoutineData.name='changed';c.AppController.removeSkillFromTrack('t',0);assert.equal(c.FlowStateManager.cancel('canvas_editing'),true);assert.equal(c.currentRoutineData.name,'test');assert.equal(c.canvasManager.tracks[0].skills.length,2);assert.equal(c.routineNeedsRecalculation,false);
});
test('cancel judging restores the complete prior viewing document',()=>{
 const c=upgraded();score(c);c.AppController.isViewingMode=true;c.currentRoutineData.artistryDeductions=[{ruleId:'old',deduction:.2}];const old=c.RoutineState.capture();c.ScoringSession.begin('manual_e');c.AppController.isViewingMode=false;c.currentRoutineData.name='during judging';c.ScoringSession.cancel();assert.equal(c.currentRoutineData.name,old.metadata.name);assert.equal(c.AppController.isViewingMode,true);assert.equal(c.currentRoutineData.artistryDeductions[0].ruleId,'old');
});
test('selecting an old performance restores its own action snapshot',()=>{
 const c=upgraded();const row=score(c),entry=row.eScoreHistory[0];c.AppController.removeSkillFromTrack('t',0);c.RoutineState.saveHistory();c.AppController.loadPerformance(row.id,entry.id);assert.equal(c.canvasManager.tracks[0].skills.length,2);assert.equal(c.AppController.isViewingMode,true);assert.equal(c.currentEScoreReport.performanceId,entry.performanceId);
});
test('workspace quota failure after history success reports partial persistence accurately',()=>{
 const c=upgraded(),set=c.localStorage.setItem;c.localStorage.setItem=(k,v)=>{if(k==='gymChoreoWorkspacesV2')throw new Error('quota');set(k,v);};const record=c.RoutineState.saveHistory();assert.ok(record);assert.ok(c._saved.get('gymChoreoHistory'));assert.ok(c._logs.some(l=>String(l[1]).includes('历史已保存')));
});
test('clearing the board can undo back to its complete scored document',()=>{
 const c=upgraded();score(c);c.RoutineState.observe();const id=c.currentRoutineData.documentId;c.canvasManager.clearAll();assert.equal(c.canvasManager.tracks.length,0);assert.equal(c.RoutineState.undo(),true);assert.equal(c.canvasManager.tracks.length,1);assert.equal(c.currentRoutineData.documentId,id);assert.ok(c.currentEScoreReport);
});
test('importing history into a new draft forks identity instead of overwriting source',()=>{
 const c=upgraded(),row=score(c);c.AppController.loadRoutine(row.id,true);assert.notEqual(c.currentRoutineData.documentId,row.id);assert.equal(c.currentRoutineData.forkedFrom,row.id);c.currentRoutineData.name='fork';c.AppController.updateUIRoutineList();c.RoutineState.saveHistory();const records=JSON.parse(c._saved.get('gymChoreoHistory'));assert.equal(records.length,2);assert.equal(records.find(r=>r.id===row.id).name,'test');
});
test('capturing a legacy catalog identity migrates live and motion references together',()=>{
 const c=upgraded(),s=c.canvasManager.tracks[0].skills[0];s.id='1.301';s.nameZh=['交换腿跳'];s.instanceId='legacy-switch';c.currentRoutineData.motionPlan={actions:[{instanceId:s.instanceId,skillId:'1.301'}]};
 const d=c.RoutineState.capture();assert.equal(s.id,'1.301-switch');assert.equal(s.legacyId,'1.301');assert.equal(c.currentRoutineData.motionPlan.actions[0].skillId,'1.301-switch');assert.equal(c.routineNeedsRecalculation,true);assert.equal(d.needsRecalculation,true);assert.ok(c.currentRoutineData.catalogIdentityMigration);
 const again=c.RoutineState.capture();assert.equal(again.tracks[0].skills[0].legacyId,'1.301');assert.equal(again.metadata.motionPlan.actions[0].skillId,'1.301-switch');
});
test('correcting an alias retains the original performance snapshot in history',()=>{
 const c=upgraded();score(c);const stored=c._saved.get('gymChoreoHistory'),s=c.canvasManager.tracks[0].skills[0];s.id='1.301';s.nameZh=['交换腿跳'];c.RoutineState.capture();assert.equal(c._saved.get('gymChoreoHistory'),stored);assert.equal(c.routineNeedsRecalculation,true);
});

test('failed workspace save does not publish unpersisted data into the workspace cache',()=>{
 const c=upgraded();c.WorkspaceManager.saveCurrentState();const before=clone(c.WorkspaceManager.workspaces);c.currentRoutineData.name='unsaved';c.localStorage.setItem=()=>{throw Error('quota');};assert.throws(()=>c.WorkspaceManager.saveCurrentState());same(c.WorkspaceManager.workspaces,before);assert.equal(c.currentRoutineData.name,'unsaved');
});
test('failed switch keeps the active routine, pointer and flow context together',()=>{
 const c=upgraded();c.WorkspaceManager.startNewBlankRoutine();c.currentRoutineData.name='second';c.WorkspaceManager.saveCurrentState();c.WorkspaceManager.executeSwitch(0);const original=c.localStorage.setItem;c.localStorage.setItem=(k,v)=>{if(k==='gymChoreoWorkspacesV2'&&JSON.parse(v).currentIndex===1)throw Error('quota');original(k,v);};assert.equal(c.WorkspaceManager.executeSwitch(1),false);assert.equal(c.WorkspaceManager.currentIndex,0);assert.equal(c.currentRoutineData.name,'test');assert.equal(c.FlowStateManager._currentWorkspaceId,c.WorkspaceManager.workspaces[0].id);
});
test('failed new workspace creation leaves no phantom draft',()=>{
 const c=upgraded();const original=c.localStorage.setItem;c.localStorage.setItem=(k,v)=>{if(k==='gymChoreoWorkspacesV2'&&JSON.parse(v).workspaces.length===2)throw Error('quota');original(k,v);};assert.equal(c.WorkspaceManager.startNewBlankRoutine(),false);assert.equal(c.WorkspaceManager.workspaces.length,1);assert.equal(c.currentRoutineData.name,'test');
});
test('failed deletion restores workspace order and the active identity',()=>{
 const c=upgraded();c.WorkspaceManager.startNewBlankRoutine();const before=clone(c.WorkspaceManager.workspaces);c.localStorage.setItem=()=>{throw Error('quota');};assert.equal(c.WorkspaceManager.deleteWorkspace(0),false);same(c.WorkspaceManager.workspaces,before);assert.equal(c.WorkspaceManager.currentIndex,1);
});
test('failed undo leaves live composition and undo/redo history unchanged',()=>{
 const c=upgraded();c.AppController.removeSkillFromTrack('t',0);const before=c.RoutineState.capture(),original=c.localStorage.setItem;c.localStorage.setItem=()=>{throw Error('quota');};assert.throws(()=>c.RoutineState.undo());same(c.RoutineState.capture(),before);c.localStorage.setItem=original;assert.equal(c.RoutineState.undo(),true);assert.equal(c.canvasManager.tracks[0].skills.length,2);
});
test('read-only old performances cannot replace the latest saved composition',()=>{
 const c=upgraded(),row=score(c),entry=row.eScoreHistory[0];c.AppController.removeSkillFromTrack('t',0);c.RoutineState.saveHistory();const before=c._saved.get('gymChoreoHistory');c.AppController.loadPerformance(row.id,entry.id);assert.throws(()=>c.RoutineState.saveHistory());assert.equal(c._saved.get('gymChoreoHistory'),before);
});
test('importing another saved routine creates an independent identity',()=>{
 const c=upgraded(),source=c.RoutineState.capture();c.RoutineState.saveHistory();c.WorkspaceManager.startNewBlankRoutine();assert.equal(c.RoutineState.importJSON(JSON.stringify(source)),true);assert.notEqual(c.currentRoutineData.documentId,source.id);assert.equal(c.currentRoutineData.forkedFrom,source.id);c.currentRoutineData.name='independent import';c.RoutineState.saveHistory();assert.equal(JSON.parse(c._saved.get('gymChoreoHistory')).length,2);
});
test('legacy duplicate editable identities cannot overwrite one history row',()=>{
 const c=upgraded(),source=c.RoutineState.capture();c.WorkspaceManager.startNewBlankRoutine();c.RoutineState.apply(source);assert.throws(()=>c.RoutineState.saveHistory());
});
test('switch clears stale modal action references even when track IDs match',()=>{
 const c=upgraded(),source=c.RoutineState.capture();c.AppController.modal.currentTrackId='t';c.AppController.modal.skills=[clone(source.tracks[0].skills[0])];c.pendingOOBTrack=c.canvasManager.tracks[0];c.RoutineState.apply(source);assert.equal(c.AppController.modal.currentTrackId,null);assert.equal(c.pendingOOBTrack,null);
});
test('modal replacement remaps faults using instance identities, including repeated skills',()=>{
 const c=upgraded();c.RoutineState.capture();const t=c.canvasManager.tracks[0];t.manualDeductions=[{skillIdx:0,deduction:.1,faultName:'first'},{skillIdx:1,deduction:.3,faultName:'second'}];c.AppController.modal.currentTrackId=t.id;c.AppController.modal.skills=[clone(t.skills[1])];c.AppController.modal.connections=[];c.AppController.saveTrackWithoutOOB();assert.equal(t.manualDeductions.length,1);assert.equal(t.manualDeductions[0].skillIdx,0);assert.equal(t.manualDeductions[0].faultName,'second');assert.doesNotThrow(()=>c.RoutineState.capture());
});
test('start-point OOB no longer retains a previous landing ND flag',()=>{
 const c=upgraded();const t=c.canvasManager.tracks[0];c.AppController.modal={currentTrackId:t.id,skills:[{...t.skills[0],hasOOB:true}],connections:[],oobStatus:['start'],oobFoot:['double']};c.AppController.closeOOBModal=()=>{};c.AppController.confirmOOBModal();assert.equal(t.skills[0].hasOOB,false);assert.equal(t.skills[0].figInvalid,true);
});
test('legacy empty arrangement objects migrate to arrays before slot rendering',()=>{
 const c=upgraded(),source=c.RoutineState.capture();source.metadata.placedActions={};assert.ok(Array.isArray(c.RoutineDocument.normalize(source).metadata.placedActions));
});
test('historical performance inspection does not replace the editing workspace',()=>{
 const c=upgraded(),row=score(c),entry=row.eScoreHistory[0];c.currentRoutineData.name='in-progress';c.AppController.updateUIRoutineList();const id=c.WorkspaceManager.workspaces[0].id;c.AppController.loadPerformance(row.id,entry.id);assert.equal(c.WorkspaceManager.workspaces.length,2);assert.equal(c.AppController.isViewingMode,true);assert.equal(c.WorkspaceManager.workspaces[0].document.metadata.name,'in-progress');c.WorkspaceManager.executeSwitch(0);assert.equal(c.currentRoutineData.name,'in-progress');assert.equal(c.WorkspaceManager.workspaces[0].id,id);
});
test('opening the same saved performance reuses its read-only workspace',()=>{
 const c=upgraded(),row=score(c),entry=row.eScoreHistory[0];c.AppController.loadPerformance(row.id,entry.id);c.WorkspaceManager.executeSwitch(0);c.AppController.loadPerformance(row.id,entry.id);assert.equal(c.WorkspaceManager.workspaces.length,2);assert.equal(c.WorkspaceManager.currentIndex,1);
});
test('a nested copy failing its final write cannot persist an intermediate blank workspace',()=>{
 const c=upgraded();c.WorkspaceManager.saveCurrentState();const before=c._saved.get('gymChoreoWorkspacesV2'),original=c.localStorage.setItem;c.localStorage.setItem=(k,v)=>{if(k==='gymChoreoWorkspacesV2'&&JSON.parse(v).workspaces.length>1)throw Error('quota');original(k,v);};assert.equal(c.AppController.copyCurrentRoutine(),false);assert.equal(c.WorkspaceManager.workspaces.length,1);assert.equal(c._saved.get('gymChoreoWorkspacesV2'),before);
});
console.log(JSON.stringify({passed,failed}));if(failed)process.exitCode=1;
