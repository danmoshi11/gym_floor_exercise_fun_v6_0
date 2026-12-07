/* D21: source-observed run-up/hurdle and front tuck step-out candidate.
   New motions use their own local origin; sourcePlacement belongs to this reference example. */
(function(root){
'use strict';const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,D=node?require('./qin_motion_corner_phrase.js'):root.QinMotionCornerPhrase,V=node?require("../../../src/motion/reference_motion_assets"):root.ReferenceMotionAssets;
const copy=R.copy,rad=v=>v*Math.PI/180,tail=D.assets.at(-1).frames.at(-1).pose;
const runRows=[
[43.8,1170,-2.10,.98,.20,0,'join','接D20助跑前站姿，首帧完全沿用'],
[44.1,1170,-2.10,.98,.20,0,'low','保留短暂停顿，手臂在体侧'],
[44.3,1140,-2.03,.99,.22,3,'runA','迈出第一步，身体开始转向行进方向'],
[44.45,1110,-1.86,.98,.24,5,'runB','前脚落地，另一腿准备向前经过'],
[44.6,1100,-1.63,1.00,.28,6,'runA','后脚离地向前，手臂小幅交替摆动'],
[44.75,1100,-1.38,.98,.32,6,'runB','交替落脚，重心逐渐向前送'],
[44.9,1100,-1.10,1.02,.40,7,'runA','继续加快步伐，游离脚经过'],
[45.05,1100,-.83,.97,.44,8,'runB','前脚落地，手臂仍是助跑摆动'],
[45.2,1100,-.52,1.00,.51,8,'runA','下一步抬腿前送'],
[45.35,1100,-.15,.95,.57,9,'runB','支撑转换，开始为趋步整理身体'],
[45.5,1100,.20,1.02,.66,8,'wide','游离腿抬起，双臂从低位打开'],
[45.65,1100,.42,.98,.72,5,'wide','前脚短暂落下，接小幅趋步'],
[45.8,1100,.60,1.10,.78,3,'wide','趋步中双脚短暂离地，双臂展开；不认定为难度动作'],
[45.9,1100,.72,.94,.78,6,'low','双脚并近落下，准备前空翻起跳'],
[46.0,1100,.77,.88,.80,12,'frontHigh','屈膝预压，双臂前上摆'],
[46.1,1100,.80,.88,.81,15,'frontHigh','起跳前准备姿态；下一段保留同一姿态']
];
const marks={L:[[43.8,tail.joints.footL],[44.1,tail.joints.footL],[44.3,[-1.95,.15,.18]],[44.45,[-1.65,.05,.23]],[44.75,[-1.65,.05,.23]],[44.9,[-1.12,.20,.42]],[45.05,[-.55,.05,.48]],[45.35,[-.55,.05,.48]],[45.5,[.20,.24,.68]],[45.65,[.45,.05,.72]],[45.8,[.62,.18,.80]],[45.9,[.85,.05,.87]],[46.1,[.85,.05,.87]]],R:[[43.8,tail.joints.footR],[44.45,tail.joints.footR],[44.6,[-1.65,.19,.34]],[44.75,[-1.15,.05,.40]],[45.05,[-1.15,.05,.40]],[45.2,[-.50,.21,.58]],[45.35,[.10,.05,.65]],[45.65,[.10,.05,.65]],[45.8,[.22,.40,.67]],[45.9,[.70,.05,.65]],[46.1,[.70,.05,.65]]]};
const arms={low:[[-.04,-.04,.4],[-.04,-.04,-.4]],runA:[[.40,.30,.3],[-.25,.16,-.35]],runB:[[-.25,.16,.35],[.40,.30,-.3]],wide:[[.02,.48,.87],[.02,.48,-.87]],frontHigh:[[.38,.87,.30],[.38,.87,-.30]]};
function interpolate(rows,t){const j=rows.findIndex(f=>f[0]>=t-1e-9);if(j<=0)return copy(rows[0][1]);const a=rows[j-1],b=rows[j],u=(t-a[0])/(b[0]-a[0]);return a[1].map((v,i)=>v+(b[1][i]-v)*u);}
function moveOrigin(p,origin){const q=copy(p);for(const v of Object.values(q.joints)){v[0]-=origin.x;v[2]-=origin.z;}for(const v of Object.values(q.contacts)){v[0]-=origin.x;v[2]-=origin.z;}F.validatePose(q);return q;}
function finishContacts(frames,first){for(let i=0;i<frames.length;i++){const f=frames[i],n=frames[i+1];f.pose.contacts={};for(const k of ['footL','footR'])if(f.pose.joints[k][1]<=.08&&(!n||R.math.norm(R.math.sub(f.pose.joints[k],n.pose.joints[k]))<1e-8))f.pose.contacts[k]=copy(f.pose.joints[k]);}frames[0].pose=copy(first);return frames;}
const runWorld=runRows.map(([t,yaw,x,y,z,lean,arm],i)=>{if(!i||t<=44.1)return{sourceTime:t,pose:copy(tail)};const q=F.rotation({twist:rad(yaw),lean:rad(lean)}),hip=[x,y,z],place=v=>R.math.add(hip,F.rotate(v,F.axisAngle('y',-rad(yaw)))),ends={},poles={};for(const [n,s]of ['L','R'].entries()){ends['foot'+s]=interpolate(marks[s],t);ends['hand'+s]=place(arms[arm][n]);poles['knee'+s]=place([.65,-.4,s==='L'?.14:-.14]);poles['elbow'+s]=place([.3,.5,s==='L'?.5:-.5]);}try{return{sourceTime:t,pose:F.make({hip,orientation:q,ends,poles})};}catch(e){throw Error('D21 run '+t+': '+e.message);}});finishContacts(runWorld,tail);
// seconds, whole-body forward rotation, world hip x/y/z, legs/arms intent, observation.
const airRows=[
[46.1,15,.80,.88,.81,'join','join','接起跳预压，保持实际双足支撑'],
[46.2,20,.85,.99,.83,'push','frontHigh','伸腿推地，手臂前上送；之后释放支撑'],
[46.267,55,.98,1.30,.88,'long','reach','双脚离地，身体向前转动，手臂开始下收'],
[46.333,100,1.12,1.58,.93,'gather','tuck','屈髋屈膝收团，手臂靠近小腿'],
[46.4,150,1.25,1.75,.98,'tuck','tuck','团身继续向前翻转，头胸转向下方'],
[46.467,185,1.38,1.80,1.03,'tuck','tuck','倒置收团峰值附近，腾空不设地面支点'],
[46.533,235,1.50,1.70,1.07,'tuck','tuck','团身越过倒置，开始准备开团'],
[46.6,280,1.60,1.53,1.11,'gather','open','手臂打开，髋膝开始伸展'],
[46.667,325,1.68,1.30,1.14,'extend','open','开团并分腿，前脚准备向地面送出'],
[46.733,350,1.75,1.08,1.16,'step','open','第一只脚下降，另一腿继续前摆'],
[46.8,360,1.82,.97,1.18,'land','open','单脚回到地面，另一腿保持游离，进入分腿落'],
[46.9,372,1.94,.94,1.22,'exit','open','支撑脚保持，身体前送准备下一动作；踺子尚未纳入本段']
];
const leg={long:[[-.05,-.90,.12],[-.05,-.90,-.12]],gather:[[.28,-.38,.12],[.28,-.38,-.12]],tuck:[[.30,-.18,.12],[.30,-.18,-.12]],extend:[[.25,-.75,.12],[-.12,-.65,-.12]],step:[[.20,-.90,.12],[-.12,-.65,-.12]]};
const airArms={frontHigh:[[.38,.87,.30],[.38,.87,-.30]],reach:[[.5,.45,.25],[.5,.45,-.25]],tuck:[[.38,.03,.25],[.38,.03,-.25]],open:[[.02,.48,.87],[.02,.48,-.87]]};
const landing=[1.88,.05,1.30],frontWorld=airRows.map(([t,roll,x,y,z,feet,arm],i)=>{if(!i)return{sourceTime:t,pose:copy(runWorld.at(-1).pose)};const q=F.rotation({twist:rad(1100),lean:rad(roll)}),hip=[x,y,z],place=v=>R.math.add(hip,F.rotate(v,q)),ends={},poles={};for(const [n,s]of ['L','R'].entries()){ends['hand'+s]=place(airArms[arm][n]);poles['elbow'+s]=place([.3,.4,s==='L'?.5:-.5]);poles['knee'+s]=place(['tuck','gather'].includes(feet)?[.45,.4,s==='L'?.15:-.15]:[.65,-.1,s==='L'?.15:-.15]);if(feet==='push')ends['foot'+s]=copy(runWorld.at(-1).pose.joints['foot'+s]);else if(feet==='land'||feet==='exit')ends['foot'+s]=s==='L'?copy(landing):feet==='land'?[2.19,.35,1.17]:[2.20,.20,1.20];else ends['foot'+s]=place(leg[feet][n]);}try{return{sourceTime:t,pose:F.make({hip,orientation:q,ends,poles})};}catch(e){throw Error('D21 front '+t+': '+e.message);}});finishContacts(frontWorld,runWorld.at(-1).pose);
function make(id,name,start,end,world,rows,origin,technical){const a=F.create(),observations=rows.map((r,i)=>({sourceTime:r[0],observed:r.at(-1),inferred:{hipWorld:copy(world[i].pose.joints.hip),...(technical?{forwardRotationDegrees:r[1]}:{facingDegrees:r[1],leanDegrees:r[5]})},confidence:{timing:'manual-source-event-about-0.03-0.05s',geometry:'authored-not-metric-calibrated',supportAndSides:'inferred-under-occlusion',classification:technical?'candidate-not-official-recognition':'preparatory-non-scoring'}}));Object.assign(a,{assetId:'ref_qin2025_'+id,assetVersion:1,name:'秦·'+name,duration:+(end-start).toFixed(3),frames:world.map(f=>({time:+(f.sourceTime-start).toFixed(3),pose:moveOrigin(f.pose,origin)})),source:'manual-source-event-study-not-motion-capture',provenance:{...V.source,start,end,status:'source-timed-reconstruction-attempt',reviewed:false,adaptation:'按源事件制作助跑、趋步和前团分腿落；距离/高度/角度/接触为推断，不含后续技巧。',limitations:['未专业动作审核，非测量或动力学模拟','肢体和胸腰细节受15点刚性躯干限制','不是整串技巧或整套完成，不自动增加D/E/ND']},motionStudy:{schemaVersion:1,clock:'source-seconds',role:technical?'technical-reference':'decorative-reference',...(technical?{candidateSkillIds:['4.101-tuck'],classificationConfirmed:false,airborneSourceRange:[46.267,46.8]}:{}),rootSpace:'asset-local-origin',sourcePlacement:{x:origin.x,z:origin.z,heading:0},metricDistanceMeasured:false,appearanceChanged:false,observations,intent:{action:technical?'起跳前预压、前团收团翻转、开团分腿落与前送':'助跑前停顿、逐渐加速交替步、趋步和前空翻预压',supportIntent:technical?'腾空释放所有地面支点；单脚落地后保留支撑，另一腿前摆':'足部交替支撑，趋步短暂离地，落下后并近双脚预压',accentTimes:technical?[46.2,46.467,46.733,46.8]:[44.1,44.9,45.5,45.8,46.1]},excludedSourceRanges:[[16.4,21.2]]}});F.validate(a);return a;}
const assets=[make('runup-hurdle-study','助跑趋步与前空翻预压',43.8,46.1,runWorld,runRows,{x:-2.1,z:.2},false)],technicalAssets=[make('front-tuck-stepout-source-study','前团分腿落（候选技巧示意）',46.1,46.9,frontWorld,airRows,{x:.8,z:.81},true)];
const all=[...assets,...technicalAssets],API={assets,technicalAssets,observations:all.flatMap(a=>copy(a.motionStudy.observations)),get(id,version=1){return copy(all.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMotionAcroEntry=API;
})(typeof window==='object'?window:globalThis);
