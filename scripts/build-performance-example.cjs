'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),M=require("../src/motion/motion_plan.js"),P=require("../src/motion/performance_replay.js");
const root=path.resolve(__dirname,'..'),c={console};c.window=c;vm.createContext(c);
for(const name of ['data.js',"src/editor/routine_document.js","src/scoring/scoring_session.js","src/scoring/e_jury_deductions.js","src/scoring/d_jury_deductions.js","src/scoring/rules_engine.js","src/scoring/d_score.js","src/scoring/e_score.js"])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),c);
const pick=id=>vm.runInContext('skillsData',c).find(s=>s.id===id);
const copy=x=>JSON.parse(JSON.stringify(x));
let d=c.RoutineDocument.normalize({name:'D9 · 同一技巧两次出现的扣分回放示例',brand:'gymnova',gymnastMode:'none',initialized:true,tracks:[
 {id:'d9-route-1',type:'line',points:[{x:130,y:660},{x:660,y:130}],skills:[{...copy(pick('5.201-360layout')),instanceId:'d9-first'},{...copy(pick('5.201-360layout')),instanceId:'d9-second'}],connections:['direct'],manualDeductions:[{skillIdx:0,ruleId:'bent_knees_small',faultName:'屈膝（第一实例）',deduction:.1},{skillIdx:1,ruleId:'twist_crossing_legs_med',faultName:'绞腿（第二实例）',deduction:.3},{skillIdx:0,ruleId:'demo-d',faultName:'D裁示例判定（独立列示）',deduction:0,isDScore:true}],audioSync:{startTime:0,endTime:8}},
 {id:'d9-travel',type:'transit',points:[{x:660,y:130},{x:660,y:660}],skills:[],audioSync:{startTime:8,endTime:12}},
 {id:'d9-route-2',type:'line',points:[{x:660,y:660},{x:130,y:130}],skills:[{...copy(pick('4.101-tuck')),instanceId:'d9-third'}],nd:-.1,manualDeductions:[{scope:'track',ruleId:'demo-route',faultName:'路线整体执行示例',deduction:.1}],audioSync:{startTime:12,endTime:16}}
]});
d.id='d9-performance-example';d.metadata.documentId=d.id;d.playbackMode='manual_e';d.metadata.artistryDeductions=[{ruleId:'demo-artistry',name:'全局艺术示例',deduction:.1}];
d.metadata.motionPlan=M.create(d);d.metadata.motionPlan.actions.forEach(a=>a.confirmed=true);
c.currentRoutineData=d.metadata;c.currentPlaybackMode=d.playbackMode;c.canvasManager={tracks:d.tracks,canvas:{width:800,height:800}};
d.reports.d=vm.runInContext('ChoreographyEngine',c).calculateDScore(d.tracks);
d.reports.e=vm.runInContext('ExecutionEngine',c).calculateEScore('none',d.tracks,d.reports.d.totalD,{playbackMode:'manual_e',artistryDeductions:d.metadata.artistryDeductions});
Object.assign(d.reports.e,{performanceId:'d9-manual-demo-performance',isFrozen:true,status:'completed',inputKey:c.ScoringSession.inputKey(d)});
d.reports.result={performanceId:d.reports.e.performanceId,dReport:copy(d.reports.d),eReport:copy(d.reports.e),neutralDeduction:.1,total:Math.round(Math.max(0,d.reports.d.totalD+d.reports.e.finalEScore-.1)*1000)/1000,inputKey:d.reports.e.inputKey,status:'completed'};
d.metadata.performanceExample='原创流程验证夹具；金额由现有手动评分引擎计算，非运动员比赛记录；时间是编排示意。';
const b=P.create(d,{scoreKey:c.ScoringSession.inputKey(d),artistryRules:c.RulesEngine.scanGlobalArtistry(d.tracks).warnings});
if(b.score.mode!=='attributed')throw Error('example attribution failed');
fs.writeFileSync(path.join(root,'examples/performance/d9-scored-routine.json'),JSON.stringify(d,null,2)+'\n');fs.writeFileSync(path.join(root,'examples/performance/d9-replay-snapshot.json'),JSON.stringify(b,null,2)+'\n');console.log(JSON.stringify({duration:b.duration,score:b.score,events:b.events.length}));
