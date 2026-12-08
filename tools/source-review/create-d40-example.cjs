/* Deterministic, synthetic E-rule fixture. No athlete/video score is claimed. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {upgraded,run}=require('../../tests/helpers/scoring_fixture.cjs'),M=require('../../src/motion/motion_plan.js'),A=require('../../src/editor/project_archive.js');
async function main(){
 const c=upgraded();for(const f of ['data.js','src/scoring/e_jury_deductions.js','src/scoring/manual_e_policy.js','src/scoring/manual_e_policy_v2.js'])run(c,f);
 const catalog=vm.runInContext('skillsData',c),clone=x=>JSON.parse(JSON.stringify(x));
 const ids=['1.301-switch','1.108','1.313b'];
 c.currentRoutineData={...c.currentRoutineData,documentId:'d40-e-teaching-project',name:'D40：E规则教学（非比赛成绩）',gymnastMode:'none',notes:'Synthetic E-only teaching example. D is an unreviewed engine trial. No music/video restoration is claimed.'};
 c.canvasManager.tracks=ids.map((id,i)=>({id:'d40-teaching-route-'+i,type:'curve',skills:[{...clone(catalog.find(s=>s.id===id)),instanceId:'d40-teaching-instance-'+i}],points:[{x:100+i*60,y:100},{x:140+i*60,y:170}],connections:[]}));
 c.ScoringSession.begin('manual_e');c.ScoringSession.current.id='d40-teaching-performance';c.ScoringSession.current.seed='d40-teaching-seed';
 const errors=[{ruleId:'split_leap_swing_insufficient',deduction:.1},{ruleId:'landing_hand_touch_mat',deduction:.3,context:{unplannedContact:true}},{ruleId:'tuck_jump_knees_low',deduction:.3}];
 c.canvasManager.tracks.forEach((t,i)=>{const f=errors[i],rule=c.ManualEPolicy.resolve(f.ruleId,c.e_jury_deductions);t.manualDeductions=[{...f,faultName:rule.name,skillIdx:0,skillInstanceId:t.skills[0].instanceId,phase:c.ManualEPolicy.phase(rule,t.skills[0])}];});
 c.ScoringSession.current.judgedTrackIds=c.canvasManager.tracks.map(t=>t.id);c.ScoringSession.current.artistryConfirmed=true;
 c.AppController.runScoringEngine();c.ScoringSession.finalize(c.currentScoreReport);
 const d=c.RoutineState.capture();d.metadata.motionPlan=M.create(d);d.metadata.motionPlan.actions.forEach(a=>a.confirmed=true);
 const archive=await A.create(d,null,null),dest=path.resolve(__dirname,'../../examples/scoring');fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,'d40-e-teaching.gymproject'),JSON.stringify(archive,null,2)+'\n');
 console.log(JSON.stringify({example:'examples/scoring/d40-e-teaching.gymproject',policy:d.reports.e.policyId,E:d.reports.e.finalEScore,synthetic:true,officialScore:false}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
