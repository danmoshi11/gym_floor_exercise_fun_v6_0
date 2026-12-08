/* User-specified technical input, not a video re-review or a replacement athlete restoration. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {upgraded,run}=require('../../tests/helpers/scoring_fixture.cjs');
const A=require('../../src/editor/project_archive.js'),M=require('../../src/motion/motion_plan.js');
async function main(){
 const c=upgraded();for(const f of ['data.js','src/scoring/e_jury_deductions.js','src/scoring/manual_e_policy.js','src/scoring/manual_e_policy_v2.js','src/scoring/scoring_incidents.js','src/scoring/manual_e_policy_v3.js','src/scoring/d_recognition.js','src/scoring/d_rules_v2.js'])run(c,f);
 const catalogue=vm.runInContext('skillsData',c),copy=x=>JSON.parse(JSON.stringify(x));
 c.currentRoutineData={name:'秦心怡动作清单：D=5.0条件验证（用户提供，非比赛审核）',documentId:'d43-qin-user-list-verification',brand:'gymnova',gymnastMode:'none',dScoreProfile:c.DRecognition.id,incidentProfile:c.ScoringIncidents.id,incidentPerformanceId:null,referenceInput:{source:'user-specified-action-list-2026-12-08',verifiedFromVideo:false,assumptions:['前团与后直720之间为明确辅助动作的间接衔接','跨结环与交换腿结环满足单脚起跳、首跳单脚落、连续向前的舞蹈串条件','三个技巧串及下法按规定完成，无摔倒'],note:'路线仅为规则测试排布，未导入或改写秦心怡已认可的空间路线、舞句、音乐或动画。'}};
 const groups=[['3.106','3.107','5.402-pike'],['2.403'],['4.101-tuck','3.106','3.107','5.301-720'],['1.307'],['2.407'],['3.106','3.107','5.402-tuck'],['1.309','1.305']];
 c.canvasManager.tracks=groups.map((ids,i)=>({id:'d43-qin-route-'+i,type:i===1||i===4?'point':i===3||i===6?'curve':'line',points:[{x:90+i*35,y:90},{x:160+i*35,y:260}],skills:ids.map((id,j)=>({...copy(catalogue.find(s=>s.id===id)),instanceId:'d43-qin-instance-'+i+'-'+j,...(id.startsWith('3.')?{ghost:true}:{})})),connections:ids.slice(1).map((_,j)=>i===2&&j===0?'indirect':'direct')}));
 let r=c.DRecognition.calculate(c.canvasManager.tracks);const candidate=r.danceCandidates.find(x=>x.trackId==='d43-qin-route-6');if(!candidate)throw Error('Missing expected ring-leap passage.');c.canvasManager.tracks=c.DRecognition.confirm(c.canvasManager.tracks,candidate,'dance');
 c.ScoringSession.begin('no_e');c.AppController.runScoringEngine();c.ScoringSession.finalize(c.currentScoreReport);
 const doc=c.RoutineState.capture();doc.metadata.motionPlan=M.create(doc);doc.metadata.motionPlan.actions.forEach(a=>a.confirmed=true);
 const out=path.resolve(__dirname,'../../examples/scoring/d43-qin-user-list.gymproject'),archive=await A.create(doc,null,null);fs.writeFileSync(out,JSON.stringify(archive,null,2)+'\n');
 const d=doc.reports.d;console.log(JSON.stringify({path:out,DV:d.dv,CR:d.cr,CV:d.cv,DMT:d.dmtBonus,D:d.totalD,counted:d.countedSkills.map(s=>({id:s.id,difficulty:s.difficulty})),noE:doc.reports.e.noEScore,notOfficial:true,notFullRestoration:true}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
