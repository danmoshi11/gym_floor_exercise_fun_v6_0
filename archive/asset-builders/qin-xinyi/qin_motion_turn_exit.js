/* D19: source-observed high-leg turn and its separate dance exit.
   A technical visual study is not a transition and cannot award a difficulty value. */
(function(root){
'use strict';const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,D=node?require('./qin_motion_followthrough.js'):root.QinMotionFollowthrough,V=node?require("../../../src/motion/reference_motion_assets"):root.ReferenceMotionAssets;
const copy=R.copy,rad=x=>x*Math.PI/180,tail=D.assets[0].frames.at(-1).pose,anchor=[1.35,.05,.14];
// seconds, continuous yaw, hip x/y/z, lean, side, foot-mode, arm-mode, observation.
const turnRows=[
[31.55,-34,.81,.91,.21,17,-2,'join','join','接D18收臂造型，首姿态完全沿用'],
[31.675,-28,.84,.92,.21,14,-1,'held','open','前臂重新打开，保持前后站距'],
[31.8,-15,.94,.95,.20,10,0,'step','open','后脚向前迈，重心送向新的支撑点'],
[31.925,0,1.15,.97,.20,5,0,'plant','wide','新支撑脚落下，另一腿开始从后方摆起'],
[32.05,15,1.24,1.00,.20,3,0,'back','wide','游离腿屈膝从后侧经过，双臂向体侧延伸'],
[32.175,40,1.27,1.00,.20,3,0,'pass','wide','游离腿向前摆，支撑膝仍柔和屈曲'],
[32.3,70,1.27,.98,.20,4,0,'kick','wide','前摆腿伸长，准备上举，身体转向镜头'],
[32.425,90,0,1.01,0,2,0,'raise','reach','游离腿继续上举，手臂开始靠近腿部'],
[32.5,115,0,1.035,0,0,0,'lift','catch','高腿接近头侧，开始收臂扶腿'],
[32.575,170,0,1.043,0,0,0,'vertical','grasp','腿已高举，手靠近足踝，继续转动'],
[32.65,230,0,1.043,0,0,0,'vertical','grasp','高举腿保持，侧面转向背面'],
[32.725,290,0,1.043,0,0,0,'vertical','grasp','背面附近，支撑点保持，整体持续转向'],
[32.8,350,0,1.043,0,0,0,'vertical','grasp','转过侧面，仍保持高腿与扶腿手'],
[32.875,410,0,1.043,0,0,0,'vertical','grasp','再向正面转来，双臂靠近头腿区域'],
[32.95,470,0,1.043,0,0,0,'vertical','grasp','经过正面附近，继续同方向旋转'],
[33.025,530,0,1.043,0,0,0,'vertical','grasp','高腿侧面轮廓，身体持续转动'],
[33.1,590,0,1.043,0,0,0,'vertical','grasp','再次朝向背面，支撑腿拉高'],
[33.175,650,0,1.043,0,0,0,'vertical','grasp','背面高腿形态保持，转动将要减速'],
[33.25,710,0,1.043,0,0,0,'vertical','grasp','转向侧面，保持高腿与收臂'],
[33.325,770,0,1.043,0,0,0,'vertical','grasp','回到正面附近，高腿尚未放下'],
[33.4,810,0,1.04,0,0,0,'vertical','release','开始打开一臂，准备放腿退出'],
[33.475,835,0,1.02,0,2,0,'lower','release','高腿下降，另一臂向斜上方展开'],
[33.55,860,0,1.00,0,3,0,'low','diagonal','游离腿向前低位送出，转动减慢'],
[33.65,895,0,.98,0,3,0,'point','diagonal','腿落至低位点脚附近，准备接转身舞步']
];
const danceRows=[
[33.65,895,0,.98,0,3,0,'join','join','接技巧退出末姿态，保留原支撑'],
[33.8,960,1.22,.91,.20,4,1,'land','wide','游离脚落下，双臂打开，转向背面'],
[34.0,990,1.12,.96,.20,5,2,'hold','wide','背向镜头，重心落向新前脚，双臂前后打开'],
[34.15,990,1.05,.97,.20,4,1,'collect','sweep','后脚收近，双臂从低位经过'],
[34.3,980,.95,.98,.20,3,0,'close','front','收脚转肩，一臂从身前送出'],
[34.45,950,.82,.98,.20,5,1,'pass','diagonal','向左继续迈步，单臂斜上伸展'],
[34.6,920,.65,.98,.20,6,2,'forward','diagonal','前脚向左点送，另一手臂向下展开'],
[34.7,910,.565,.98,.20,5,1,'forward','wide','高臂沿体侧向外下扫，衔接落步'],
[34.8,900,.48,.98,.20,5,1,'plant','low','前脚落地，双臂落至体侧附近'],
[34.95,910,.35,.99,.20,3,0,'repass','open','后脚向前收进，一臂重新向上绕起'],
[35.15,900,.23,.99,.20,1,0,'settle','asym','并近脚步，一臂高举另一臂向前打开'],
[35.3,890,.18,.98,.20,0,0,'hold','wide','站位稳定，双臂沿体侧打开'],
[35.425,900,.17,.97,.20,0,0,'hold','low','双臂向下收，准备头胸上提'],
[35.55,900,.17,.98,.20,-8,0,'hold','high','双臂向前上方带起，头胸向后上方展开'],
[35.675,900,.17,1.04,.20,-22,0,'hold','up','双臂上举，胸部后展接近峰值'],
[35.8,900,.17,1.04,.20,-28,0,'hold','arch','后展峰值附近，手臂从头后上方向两侧打开'],
[35.925,900,.17,.86,.20,-12,0,'hold','front','双臂回落，屈膝下沉，头胸开始回收'],
[36.05,900,.17,.80,.20,8,0,'hold','low','低重心附近，双臂落下，不持续行走'],
[36.175,900,.17,.88,.20,4,0,'hold','back','伸膝回升，双臂从后侧经过'],
[36.3,900,.17,.98,.20,0,0,'hold','diagonal','站起并侧开手臂，结束本段沉起'],
[36.4,900,.17,.98,.20,0,0,'hold','bent','屈肘收合准备下一舞句；本批到此']
];
const arms={open:[[.55,.52,.35],[.55,.52,-.35]],wide:[[.02,.48,.87],[.02,.48,-.87]],reach:[[.45,.75,.25],[.30,.75,-.30]],catch:[[.18,1.05,.17],[.13,.77,-.27]],grasp:[[.04,.982,.12],[.10,.74,-.13]],release:[[.04,1.10,.20],[.35,.65,-.4]],diagonal:[[.03,1.10,.20],[.18,.44,-.77]],low:[[-.06,-.05,.4],[-.06,-.05,-.4]],front:[[.64,.46,.23],[.64,.46,-.23]],sweep:[[-.3,.05,.4],[.05,.3,-.65]],asym:[[.03,1.10,.20],[.55,.50,-.42]],high:[[.10,.98,.53],[.10,.98,-.53]],up:[[.02,1.10,.20],[.02,1.10,-.20]],arch:[[.35,1.03,.23],[.35,1.03,-.23]],back:[[-.44,.44,.50],[-.44,.44,-.50]],bent:[[.20,.72,.45],[.20,.72,-.45]]};
const techFoot={back:[-.35,.55,.12],pass:[.35,.55,.12],kick:[.70,.62,.12],raise:[.63,1.10,.12],lift:[.25,1.88,.12],vertical:[.04,2.025,.12],lower:[.48,1.83,.12],low:[.69,.65,.12],point:[.38,.09,.12]};
const footMarks={L:[[33.8,[.84,.05,.28]],[34.3,[.84,.05,.28]],[34.45,[.62,.16,.20]],[34.6,[.31,.12,.12]],[34.8,[.20,.05,.08]],[36.4,[.20,.05,.08]]],R:[[33.8,anchor],[34.0,anchor],[34.15,[1.12,.15,.13]],[34.3,[.95,.05,.10]],[34.45,[.95,.05,.10]],[34.6,[.75,.13,.25]],[34.8,[.50,.16,.30]],[34.95,[.25,.12,.32]],[35.15,[.10,.05,.32]],[36.4,[.10,.05,.32]]]};
const interpolate=(rows,t)=>{const j=rows.findIndex(f=>f[0]>=t-1e-9);if(j<=0)return copy(rows[0][1]);const [a,b]=[rows[j-1],rows[j]],u=(t-a[0])/(b[0]-a[0]);return a[1].map((v,i)=>v+(b[1][i]-v)*u);};
function build(rows,previous,technical){const frames=[];for(const row of rows){let [t,yaw,x,y,z,lean,side,feet,arm]=row;if(!frames.length){frames.push({sourceTime:t,pose:copy(previous)});continue;}const a=rad(yaw),q=F.rotation({twist:a,lean:rad(lean),side:rad(side)});if(technical&&t>=32.425){x=anchor[0]-.12*Math.sin(a);z=anchor[2]+.12*Math.cos(a);}const hip=[x,y,z],place=(v,torso=false)=>R.math.add(hip,F.rotate(v,torso?q:F.axisAngle('y',-a))),foot=v=>{const p=place([v[0],0,v[2]]);p[1]=v[1];return p;},ends={},poles={};
 if(technical){ends.footR=t<=31.675?copy(tail.joints.footR):t===31.8?[.9,.16,.16]:copy(anchor);ends.footL=t<=31.925?copy(tail.joints.footL):foot(techFoot[feet]);}else{for(const s of ['L','R'])ends['foot'+s]=interpolate(footMarks[s],t);}
 for(const [n,s]of ['L','R'].entries()){ends['hand'+s]=place(arms[arm][n],!technical&&t>=35.55);poles['knee'+s]=place([.6,-.4,s==='L'?.14:-.14]);poles['elbow'+s]=place([.35,.65,s==='L'?.55:-.55]);}
 if(technical&&arm==='grasp')ends.handL=copy(ends.footL);
 let pose;try{pose=F.make({hip,orientation:q,ends,poles});}catch(e){throw Error('Qin D19 '+t+': '+e.message+' '+JSON.stringify(R.limbs.map(([a,b,c])=>[c,R.math.norm(R.math.sub(F.skeleton(hip,q).joints[a],ends[c]))])));}frames.push({sourceTime:t,pose});}
 for(let i=0;i<frames.length;i++){const f=frames[i],next=frames[i+1];f.pose.contacts={};for(const k of ['footL','footR'])if(f.pose.joints[k][1]<=.08&&(!next||R.math.norm(R.math.sub(f.pose.joints[k],next.pose.joints[k]))<1e-8))f.pose.contacts[k]=copy(f.pose.joints[k]);}frames[0].pose=copy(previous);return frames;}
const turnFrames=build(turnRows,tail,true),danceFrames=build(danceRows,turnFrames.at(-1).pose,false);
function make(id,name,start,end,rows,frames,technical){const a=F.create();const observations=rows.map(([sourceTime,facingDegrees,x,y,z,lean,side,feet,arms,observed],i)=>({sourceTime,observed,inferred:{facingDegrees,hip:copy(frames[i].pose.joints.hip),leanDegrees:lean,sideDegrees:side,feet,arms},confidence:{timing:'manual-event-observation-approximately-0.05s',geometry:'authored-not-metric-calibrated',sidesAndSupport:'inferred-under-occlusion',classification:technical?'candidate-not-official-difficulty-recognition':'decorative-non-scoring'}}));Object.assign(a,{assetId:'ref_qin2025_'+id,assetVersion:1,name:'秦·'+name,duration:+(end-start).toFixed(3),frames:frames.map(f=>({time:+(f.sourceTime-start).toFixed(3),pose:copy(f.pose)})),source:'manual-source-event-study-not-motion-capture',provenance:{...V.source,start,end,status:'source-timed-reconstruction-attempt',reviewed:false,adaptation:'现有15点刚性躯干；高举腿、扶足、转向和迈步按视频制作，非测量数据。',limitations:['未做专业审核，非运动捕捉','距离/深度/左右侧别/足尖与支撑力学为推断','单刚性躯干不能表现胸腰曲线']},motionStudy:{schemaVersion:1,clock:'source-seconds',role:technical?'technical-reference':'decorative-reference',candidateSkillIds:technical?['2.403']:[],classificationConfirmed:false,activeTurnSourceRange:technical?[32.425,33.4]:null,intent:{action:technical?'换支撑、前摆高举腿、扶足连续立转、放腿退出':'转身落步、向左轻步分臂、站定上举后展与屈膝回升',supportIntent:technical?'单支撑脚不平移，髋随身体朝向绕支撑点小幅调整；扶足手与高腿端点相随':'落步后再换支撑，约35.15秒后保持站位完成躯干律动',accentTimes:technical?[32.3,32.575,32.95,33.4,33.55]:[34.0,34.8,35.675,36.05]},observations,rootSpace:'shared-local-origin-after-first-acro',metricDistanceMeasured:false,appearanceChanged:false,excludedSourceRanges:[[16.4,21.2]]}});F.validate(a);return a;}
const technicalAssets=[make('held-leg-turn-source-study','高举腿扶足立转（候选技巧示意）',31.55,33.65,turnRows,turnFrames,true)],assets=[make('turn-exit-arch-study','落腿转身轻步与后展沉起',33.65,36.4,danceRows,danceFrames,false)];
const all=[...technicalAssets,...assets],API={assets,technicalAssets,observations:all.flatMap(a=>copy(a.motionStudy.observations)),get(id,version=1){return copy(all.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMotionTurnExit=API;
})(typeof window==='object'?window:globalThis);
