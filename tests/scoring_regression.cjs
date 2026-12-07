const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const all = d => fs.readdirSync(d, {withFileTypes:true}).filter(x=>!['node_modules','.git','demo-results'].includes(x.name)).flatMap(x => x.isDirectory()?all(path.join(d,x.name)):[path.join(d,x.name)]);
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

test('all shipped JavaScript and HTML inline scripts parse',()=>{
 for(const f of all(root)){
  if(f.endsWith('.js')||f.endsWith('.cjs'))new vm.Script(fs.readFileSync(f,'utf8'),{filename:f});
  if(f.endsWith('.html'))for(const m of fs.readFileSync(f,'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   if(!/\bsrc\s*=/.test(m[1])&&/\S/.test(m[2]))new vm.Script(m[2],{filename:f});
  }
 }
});
test('main entry loads exactly one judge and no overriding app/audio controller',()=>{
 const html=read('index.html').replace(/<!--[\s\S]*?-->/g,'');
 const scripts=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!/^https?:/.test(x));
 for(const file of scripts)assert.ok(fs.existsSync(path.join(root,file)),file);
 assert.ok(scripts.includes("src/scoring/scoring_session.js"));
 assert.equal(scripts.filter(x=>/jury_(system|controller)/.test(x)).length,1);
 assert.ok(!scripts.includes("archive/legacy-code/controllers/app_controller.js"));assert.ok(!scripts.includes("archive/legacy-code/controllers/audio_controller.js"));
});
test('D score does not mutate source actions, flags or points',()=>{
 const c=fixture(),t=c.canvasManager.tracks;t[0].manualDeductions=[{skillIdx:0,isDScore:true,rawAction:{no_dv:true}}];
 const before=JSON.stringify(t);const r=c._d.calculateDScore(t);assert.equal(JSON.stringify(t),before);assert.equal(r.trackReports[0].skills[0].invalid,true);
});
test('D cards apply to the selected action and survive card confirmation',()=>{
 const c=fixture();run(c,'controllers/jury_controller.js');const j=c.ManualJurySystem;
 j.currentTrack=c.canvasManager.tracks[0];j.currentDeductions=0;j.appliedFaults=[[{name:'no DV',ruleId:'D:test',isDScore:true,rawAction:{no_dv:true},deduction:0}],[]];
 j.confirmAndContinue();const saved=c.canvasManager.tracks[0].manualDeductions[0];assert.ok(saved.isDScore);assert.ok(saved.rawAction.no_dv);assert.equal(saved.skillIdx,0);assert.equal(c._d.calculateDScore(c.canvasManager.tracks).dv,.3);
});
test('removing a D fault restores difficulty without residual invalid flags',()=>{
 const c=fixture(),t=c.canvasManager.tracks[0];t.manualDeductions=[{skillIdx:0,isDScore:true,rawAction:{no_dv:true}}];assert.equal(c._d.calculateDScore([t]).dv,.3);t.manualDeductions=[];assert.equal(c._d.calculateDScore([t]).dv,.5);assert.equal(t.skills[0].figInvalid,undefined);
});
test('no-CR card does not remove difficulty value',()=>{
 const c=fixture(),t=c.canvasManager.tracks[0];t.manualDeductions=[{skillIdx:0,isDScore:true,rawAction:{no_cr:true}}];const r=c._d.calculateDScore([t]);assert.equal(r.dv,.5);assert.equal(r.crDetails.cr1,false);
});
test('invalid actions cannot satisfy dance CR1',()=>{
 const c=fixture();c.canvasManager.tracks[0].skills.forEach(s=>s.figInvalid=true);const r=c._d.calculateDScore(c.canvasManager.tracks);assert.equal(r.dv,0);assert.equal(r.crDetails.cr1,false);
});
test('invalid member prevents connection value',()=>{
 const c=fixture(),t=track('a',[skill('4.101','D'),skill('4.102','B')]);t.skills[0].figInvalid=true;assert.equal(c._d.calculateDScore([t]).cv,0);
});
test('legacy connections fall back to track connection type',()=>{
 const c=fixture(),t=track('a',[skill('4.101','D'),skill('4.102','B')]);delete t.connections;t.connectionType='direct';assert.equal(c._d.calculateDScore([t]).cv,.2);
});
test('all out-of-bounds acro lines and empty routine do not crash',()=>{
 const c=fixture(),ts=[1,2,3].map(i=>{const t=track('t'+i,[skill('4.10'+i)]);t.points[0]={x:0,y:0};return t;});const r=c._d.calculateDScore(ts);assert.ok(Number.isFinite(r.totalD));assert.equal(r.dv,0);assert.equal(r.dmtBonus,0);assert.equal(c._d.calculateDScore([]).totalD,0);
});
test('missing-dismount penalty is separate and included once',()=>{
 const c=fixture(),ts=[track('a',[skill('4.101','D')]),track('d',[skill('1.101','D',['cr1']),skill('1.102','D')],'curve')];const r=c._d.calculateDScore(ts);assert.equal(r.compositionPenalty,.5);assert.equal(r.dmtBonus,0);assert.equal(r.totalD,Math.max(0,Math.round((r.dv+r.cr+r.cv-.5)*1000)/1000));
});
test('three valid lines grant one dismount bonus',()=>{
 const c=fixture();const r=c._d.calculateDScore([1,2,3].map(i=>track('t'+i,[skill('4.10'+i,'D')])));assert.equal(r.dmtBonus,.2);assert.equal(r.compositionPenalty,0);
});
test('unknown difficulty is rejected instead of producing NaN',()=>{
 const c=fixture();assert.throws(()=>c._d.calculateDScore([track('a',[skill('4.101','?')])]),/无法识别/);
});
test('empty manual E returns a consistent result',()=>{
 const c=fixture();c.currentPlaybackMode='manual_e';assert.equal(c._e.calculateEScore('none',[],0).finalEScore,10);
});
test('manual E excludes D card numbers and ignores stale display totals',()=>{
 const c=fixture(),t=c.canvasManager.tracks[0];t.manualDeductions=[{isDScore:true,deduction:1},{deduction:.5,faultName:'test'}];t.manualDeductionTotal=8;c.currentPlaybackMode='manual_e';assert.equal(c._e.calculateEScore('none',[t],0).finalEScore,9.5);
});
test('first judging round includes execution and artistry once',()=>{
 const c=fixture();c.ScoringSession.begin('manual_e');const t=c.canvasManager.tracks[0];t.manualDeductions=[{deduction:.5,faultName:'test'}];t.manualDeductionTotal=.5;c.currentRoutineData.artistryDeductions=[{ruleId:'a',name:'art',deduction:.1}];completeJudging(c);c.AppController.runScoringEngine();const r=c.ScoringSession.finalize(c.currentScoreReport);assert.equal(r.eReport.finalEScore,9.4);assert.equal(c.ScoringSession.finalize(c.currentScoreReport).eReport.finalEScore,9.4);
});
test('the same automatic artistry rule is not deducted twice',()=>{
 const c=fixture();c.currentPlaybackMode='manual_e';c.RulesEngine.scanGlobalArtistry=()=>({warnings:[{id:'same',name:'a',deduction:.1}]});const r=c._e.calculateEScore('none',[],0,{artistryDeductions:[{ruleId:'same',name:'a',deduction:.1}]});assert.equal(r.finalEScore,9.9);
});
test('falls retain full 1.0 and are identified independently of D cards',()=>{
 const c=fixture();c.currentPlaybackMode='manual_e';const t=c.canvasManager.tracks[0];t.manualDeductions=[{isDScore:true,deduction:1},{ruleId:'landing_fall_on_mat',isFall:true,deduction:1,faultName:'fall'}];const r=c._e.calculateEScore('none',[t],0);assert.equal(r.fallCount,1);assert.equal(r.fallDeduction,1);assert.equal(r.finalEScore,9);
});
test('automatic simulation is deterministic for the saved seed',()=>{
 const c=fixture();c.currentPlaybackMode='auto_e';const r1=c._e.calculateEScore('none',c.canvasManager.tracks,4,{random:c.ScoringSession.randomFromSeed('fixed')});const r2=c._e.calculateEScore('none',c.canvasManager.tracks,4,{random:c.ScoringSession.randomFromSeed('fixed')});assert.equal(JSON.stringify(r1),JSON.stringify(r2));
});
test('animation preparation and opening scoreboard twice roll E only once',()=>{
 const c=fixture(),a=c.AppController;let rolls=0,saves=0;const original=c._e.calculateEScore;c._e.calculateEScore=function(...args){rolls++;return original.apply(this,args);};a.saveRoutineToHistory=()=>{saves++;};c.ScoringSession.begin('auto_e');a.triggerFinishAnimation();const score=c.currentEScoreReport.finalEScore;a.showFinalScoreBoard();a.showFinalScoreBoard();assert.equal(c.currentEScoreReport.finalEScore,score);assert.equal(rolls,1);assert.equal(saves,1);
});
test('manual scoreboard recomputes after card confirmation',()=>{
 const c=fixture(),a=c.AppController;c.ScoringSession.begin('manual_e');const t=c.canvasManager.tracks[0];t.manualDeductions=[{deduction:.5,faultName:'test'}];completeJudging(c);a.saveRoutineToHistory=()=>{};a.showFinalScoreBoard();assert.equal(c.currentEScoreReport.finalEScore,9.5);
});
test('custom E is preserved and seeded automatic engine is never called',()=>{
 const c=fixture();c.currentRoutineData.gymnastMode='custom';c.ScoringSession.begin('auto_e');c.ScoringSession.setReport({finalEScore:9.123,isCustom:true,fallTrackIds:[],details:[]});c.AppController.runScoringEngine();c._e.calculateEScore=()=>{throw new Error('should not roll');};assert.equal(c.ScoringSession.finalize(c.currentScoreReport).eReport.finalEScore,9.123);
});
test('D-only report never receives simulated E',()=>{
 const c=fixture();c.ScoringSession.begin('no_e');c.AppController.runScoringEngine();c._e.calculateEScore=()=>{throw new Error('should not roll');};const r=c.ScoringSession.finalize(c.currentScoreReport);assert.equal(r.eReport.noEScore,true);assert.equal(r.eReport.finalEScore,0);
});
test('D=4, E=8, legacy ND=-.3 gives total 11.7',()=>{
 const c=fixture();c.canvasManager.tracks[0].nd=-.3;c.currentPlaybackMode='auto_e';c.currentEScoreReport={finalEScore:8,isFrozen:true};assert.equal(c.ScoringSession.finalize({totalD:4}).total,11.7);
});
test('new end-OOB flags and propagated double-out are not double-counted',()=>{
 const c=fixture();c.canvasManager.tracks[0].skills=[{oobStatus:'double_out'},{oobStatus:'double_out'}];assert.equal(c.ScoringSession.neutralDeduction(),.3);c.canvasManager.tracks[0].nd=-.3;assert.equal(c.ScoringSession.neutralDeduction(),.3);c.canvasManager.tracks[0].nd=0;c.canvasManager.tracks[0].skills=[{oobStatus:'end',oobFoot:'double',hasOOB:true}];assert.equal(c.ScoringSession.neutralDeduction(),.3);
});
test('an explicit new performance can roll again',()=>{
 const c=fixture();c.ScoringSession.begin('auto_e');const first=c.ScoringSession.current.id;c.AppController.runScoringEngine();c.ScoringSession.finalize(c.currentScoreReport);c.ScoringSession.begin('auto_e');assert.notEqual(c.ScoringSession.current.id,first);assert.equal(c.ScoringSession.current.report,null);
});
test('replaying a saved result neither rerolls nor resaves it',()=>{
 const c=fixture();c.AppController.isViewingMode=true;c.currentEScoreReport={finalEScore:8.765,isFrozen:true};c.AppController.saveRoutineToHistory=()=>{throw new Error('must not save');};c._e.calculateEScore=()=>{throw new Error('must not roll');};c.AppController.showFinalScoreBoard();assert.equal(c.currentEScoreReport.finalEScore,8.765);
});
test('deleting an action removes its faults and shifts surviving indices',()=>{
 const c=fixture(),t=c.canvasManager.tracks[0];t.manualDeductions=[{skillIdx:0,deduction:.1},{skillIdx:1,deduction:.5}];t.manualDeductionTotal=.6;c.currentEScoreReport={finalEScore:9.4,isFrozen:true};c.AppController.removeSkillFromTrack('t',0);assert.equal(t.manualDeductions.length,1);assert.equal(t.manualDeductions[0].skillIdx,0);assert.equal(t.manualDeductionTotal,.5);assert.equal(c.currentEScoreReport.isFrozen,false);
});
test('editing completed composition invalidates the cached result',()=>{
 const c=fixture();c.ScoringSession.begin('auto_e');c.AppController.runScoringEngine();c.ScoringSession.finalize(c.currentScoreReport);c.AppController.deleteTrack('t');assert.equal(c.currentEScoreReport.isFrozen,false);assert.ok(c.ScoringSession.current.invalidated);assert.throws(()=>c.ScoringSession.finalize({totalD:0}),/重新开始/);
});
test('a scoring failure does not create a full-mark report',()=>{
 const c=fixture();c._e.calculateEScore=()=>{throw new Error('test engine failure');};c.ScoringSession.begin('auto_e');c.AppController.triggerFinishAnimation();assert.equal(c.currentEScoreReport,null);assert.equal(c.ScoringSession.current.status,'failed');
});
test('cancel manual judging restores the previous result and action data',()=>{
 const c=fixture();c.currentPlaybackMode='auto_e';c.currentEScoreReport={finalEScore:8,isFrozen:true};c.canvasManager.tracks[0].manualDeductions=[{deduction:.2,faultName:'old'}];c.ScoringSession.begin('manual_e');c.canvasManager.tracks[0].manualDeductions=[{deduction:1}];c.ScoringSession.cancel();assert.equal(c.currentEScoreReport.finalEScore,8);assert.equal(c.currentPlaybackMode,'auto_e');assert.equal(c.canvasManager.tracks[0].manualDeductions[0].deduction,.2);assert.equal(c.ScoringSession.current,null);
});
test('optional .8 execution cap excludes falls and zero-valued D cards',()=>{
 const c=fixture();run(c,'controllers/jury_controller.js');const j=c.ManualJurySystem;j.currentTrack=c.canvasManager.tracks[0];j.appliedFaults=[[],[]];j.currentDeductions=0;j.updateDropZoneUI=()=>{};j.updateTotalUI=()=>{};c.ScoringSession.policy.perSkillExecutionCap=.8;
 const drop=p=>j.drop({preventDefault(){},target:{closest(){return null;}},dataTransfer:{getData(){return encodeURIComponent(JSON.stringify(p));}}},0);
 drop({name:'test',deduction:.5});drop({name:'test',deduction:.5});drop({name:'fall',deduction:1,isFall:true});drop({name:'D',ruleId:'D:test',deduction:0,isDScore:true,rawAction:{no_dv:true}});assert.equal(Math.round(j.currentDeductions*10)/10,1.8);assert.equal(j.appliedFaults[0].length,4);
});
test('invalid card value and wrong action target are refused',()=>{
 const c=fixture();run(c,'controllers/jury_controller.js');const j=c.ManualJurySystem;j.currentTrack=c.canvasManager.tracks[0];j.appliedFaults=[[],[]];
 for(const p of [{deduction:-1},{deduction:'bad'},{deduction:.1,targetIds:['5.999']}])j.drop({preventDefault(){},target:{closest(){return null;}},dataTransfer:{getData(){return encodeURIComponent(JSON.stringify(p));}}},0);assert.equal(j.appliedFaults[0].length,0);
});
test('judge flow exit does not recursively call itself',()=>{
 const c=fixture();run(c,"src/editor/flow_state_manager.js");c.FlowStateManager._updateFlowIndicator=()=>{};run(c,'controllers/jury_controller.js');const j=c.ManualJurySystem;c.FlowStateManager.enterFlow('judging',{onExit:()=>j.hidePanelUI()});j.hidePanel(true);assert.equal(c.FlowStateManager.getCurrentFlow(),'idle');
});
test('ordinary animation skip clears animation state and completes once',()=>{
 const c=fixture();c.AppController.isViewingMode=true;run(c,"src/editor/canvas.js");const b=vm.runInContext('canvasManager',c);b.tracks=[track('t',[skill('1.101')],'curve')];b.redraw=()=>{};let button;c.document.createElement=()=>{const e=element();button=e;return e;};let finishes=0;b.playHighlightAnimation(()=>finishes++,[]);button.onclick();button.onclick();assert.equal(b.isAnimating,false);assert.equal(finishes,1);
});
test('cache initialization never schedules deletion of formal history',()=>{
 const c=fixture();run(c,'controllers/cache_manager.js');const history=Array.from({length:21},(_,i)=>({id:21-i}));c._saved.set('gymChoreoHistory',JSON.stringify(history));c.CacheManager.init();assert.equal(JSON.parse(c.localStorage.getItem('gymChoreoHistory')).length,21);c.CacheManager.cleanOldHistory();const kept=JSON.parse(c.localStorage.getItem('gymChoreoHistory'));assert.equal(kept[0].id,21);assert.equal(kept.length,20);
});
test('the window and lexical audio object resolve to the same instance',()=>{
 const c=fixture(),s=read("src/app/app.js"),start=s.indexOf('const AudioEngine = {'),end=s.indexOf('window.AudioEngine = AudioEngine;',start)+'window.AudioEngine = AudioEngine;'.length;vm.runInContext(s.slice(start,end),c);assert.equal(vm.runInContext('AudioEngine === window.AudioEngine',c),true);assert.equal(typeof c.AudioEngine.stop,'function');
});
test('manual result cannot finish before all tracks and artistry are confirmed',()=>{
 const c=fixture();c.ScoringSession.begin('manual_e');c.AppController.runScoringEngine();assert.throws(()=>c.ScoringSession.finalize(c.currentScoreReport),/完成所有路线/);assert.equal(c.ScoringSession.current.status,'judging');
});
test('opening a saved result after another invalidated session preserves its own score',()=>{
 const c=fixture();c.ScoringSession.begin('auto_e');c.ScoringSession.invalidate();c.AppController.isViewingMode=true;c.currentEScoreReport={performanceId:'saved',finalEScore:8.432,isFrozen:true};assert.equal(c.ScoringSession.finalize({totalD:4}).eReport.finalEScore,8.432);
});
test('blank custom E input is refused',()=>{
 const c=fixture();c.ScoringSession.begin('auto_e');c.document.getElementById('customEScoreInput').value=' ';c.AppController.confirmCustomScore();assert.equal(c.currentEScoreReport,null);
});
test('music showcase owns and removes only its own event listeners',()=>{
 const c=fixture();run(c,"src/editor/canvas.js");const b=vm.runInContext('canvasManager',c);b.redrawBasedOnTime=()=>{};b.redraw=()=>{};
 const listeners=new Map();const ws={on(name,handler){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(handler);return()=>listeners.get(name).delete(handler);},un(name,handler){listeners.get(name)?.delete(handler);},getCurrentTime:()=>0,getDuration:()=>10,isPlaying:()=>false,pause(){},play(){},seekTo(){}};
 const emit=name=>{for(const fn of listeners.get(name)||[])fn();};
 c.AudioEngine={wavesurfer:ws};c.musicMarkers=[{time:0},{time:10}];c.currentRoutineData.placedActions=[{trackIndex:0}];let native=0,finished=0;ws.on('finish',()=>native++);
 b.playMusicSyncShowcase({onComplete:()=>finished++});b.playMusicSyncShowcase({onComplete:()=>finished++});assert.equal(listeners.get('finish').size,2);emit('finish');assert.equal(native,1);assert.equal(finished,1);assert.equal(listeners.get('finish').size,1);assert.equal(b._musicShowcaseActive,false);
});
test('stopping a music showcase detaches its callbacks without emitting completion',()=>{
 const c=fixture();run(c,"src/editor/canvas.js");const b=vm.runInContext('canvasManager',c);b.redrawBasedOnTime=()=>{};b.redraw=()=>{};const listeners=new Map();const ws={on(n,f){if(!listeners.has(n))listeners.set(n,new Set());listeners.get(n).add(f);return()=>listeners.get(n).delete(f);},getCurrentTime:()=>0,getDuration:()=>10,isPlaying:()=>false,pause(){}};
 c.AudioEngine={wavesurfer:ws};c.musicMarkers=[{time:0},{time:10}];c.currentRoutineData.placedActions=[{}];let finished=0;b.playMusicSyncShowcase({onComplete:()=>finished++});b.stopAnimation();for(const fn of listeners.get('finish')||[])fn();assert.equal(finished,0);assert.equal(b.isAnimating,false);assert.equal(b._musicShowcaseActive,false);
});

console.log(JSON.stringify({passed,failed}));
if(failed)process.exitCode=1;

