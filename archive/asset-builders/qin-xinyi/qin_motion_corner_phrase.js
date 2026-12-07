/* D20: source-observed phrases 36.4–43.8s. Existing versions are immutable.
   Step distances, depth, support side and body angles are authored inferences. */
(function(root){
'use strict';const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,D=node?require('./qin_motion_turn_exit.js'):root.QinMotionTurnExit,V=node?require("../../../src/motion/reference_motion_assets"):root.ReferenceMotionAssets;
const copy=R.copy,rad=x=>x*Math.PI/180,tail=D.assets[0].frames.at(-1).pose;
// source time, unwrapped facing, hip x/y/z, lean/side degrees, arm intent, observation.
const rowsA=[
[36.4,900,.17,.98,.20,0,0,'join','承接D19末姿态，屈肘准备向上展臂'],
[36.525,925,.16,.99,.20,1,1,'asym','一臂先向斜上方伸展，另一臂从身前经过'],
[36.65,950,.10,.99,.20,2,1,'v','双臂上举成V形，游离脚向前点送'],
[36.775,965,.01,.97,.20,3,1,'v','前脚继续点送，身体转向侧背面'],
[36.9,975,-.09,.95,.20,4,2,'wide','前脚落下，双臂由高位向两侧打开'],
[37.025,975,-.14,.93,.20,5,2,'low','保持前后站距，双臂下降'],
[37.15,975,-.16,.93,.20,6,2,'face','一手靠近面前，另一手低位靠近腰侧'],
[37.275,975,-.16,.92,.20,7,3,'faceHigh','手从面前向上经过，前膝柔和屈曲'],
[37.4,975,-.16,.92,.20,7,2,'face','抬手后沿面前回收，保持柔和前膝'],
[37.525,960,-.18,.96,.20,5,1,'low','手臂回落，后脚开始离地，准备下一步'],
[37.65,930,-.27,.98,.20,4,0,'low','后脚收近并向前经过，重心继续向左移动'],
[37.775,910,-.38,.99,.20,3,0,'high','双臂再次向斜上方启动，前脚伸出'],
[37.9,900,-.48,.98,.20,3,0,'v','前脚落下，双臂伸至高位，另一腿准备经过'],
[38.025,900,-.63,.98,.20,4,1,'v','向左长步，游离腿在低位前伸'],
[38.15,900,-.77,.98,.20,4,1,'wide','前脚继续送出，双臂外开下降'],
[38.275,900,-.88,.97,.20,3,0,'low','前脚落下，手臂落至体侧'],
[38.4,910,-1.02,.98,.20,2,0,'low','后脚经过，准备抬臂转身'],
[38.525,940,-1.13,.98,.20,1,1,'frontHigh','后脚落下，双臂从身前向头顶绕起'],
[38.65,970,-1.18,.99,.18,0,2,'ring','身体转向背面，双臂围至头顶附近'],
[38.775,990,-1.18,.98,.16,0,3,'ring','游离脚向侧前方点送，头顶环臂保持'],
[38.9,990,-1.18,.97,.16,1,3,'ring','点脚落下，保持高位手臂与错步站姿'],
[39.15,990,-1.18,.97,.16,1,2,'ringOpen','头顶双臂开始向两侧打开'],
[39.275,990,-1.18,.98,.16,0,1,'wide','双臂向侧方展开，脚位基本保持'],
[39.4,990,-1.18,.97,.16,0,0,'diagonal','一臂斜上、一臂侧下，准备转回正面']
];
const rowsB=[
[39.4,990,-1.18,.97,.16,0,0,'join','承接环臂打开后的斜臂造型'],
[39.55,1030,-1.16,.96,.17,2,1,'wide','原站位上转肩转髋，双臂外开'],
[39.7,1080,-1.13,.94,.18,3,1,'backLine','朝向侧面，游离腿屈膝从后方小幅摆起'],
[39.85,1120,-1.10,.94,.20,3,1,'diagonal','游离脚继续回收，单臂向斜上方延伸'],
[40.0,1160,-1.06,.94,.20,2,0,'asym','转向镜头，游离脚向侧点出'],
[40.15,1170,-1.05,.95,.20,1,0,'front','侧点落脚，另一手臂从身前经过'],
[40.3,1170,-1.10,.96,.20,2,0,'low','双臂回落，屈膝准备向左迈步'],
[40.4,1170,-1.15,.96,.20,3,0,'low','游离脚收进，再向左侧送出'],
[40.475,1160,-1.26,.965,.20,3,-.5,'wide','迈步启动时手臂先经肩侧展开，再向斜上方伸出'],
[40.55,1150,-1.38,.97,.20,3,-1,'diagonal','向左迈出，双臂分成一高一侧'],
[40.7,1150,-1.65,.98,.20,2,-1,'wide','前脚向角区点送，双臂外展开'],
[40.85,1170,-1.88,.95,.20,1,0,'high','前脚落地，双臂向上绕起'],
[41.0,1170,-2.04,.98,.20,0,0,'ring','后脚收近，双臂围至头顶'],
[41.15,1170,-2.10,.99,.20,0,0,'ring','后脚落定，在角区保持站位'],
[41.3,1210,-2.10,.99,.20,-4,1,'ring','头顶环臂中肩胸向侧面转开'],
[41.45,1230,-2.10,.97,.20,-10,1,'up','高位手臂保持，头胸向后上方展开'],
[41.575,1210,-2.10,.94,.20,-20,0,'arch','后展峰值附近，手臂开始沿身前下扫'],
[41.7,1190,-2.10,.86,.20,-15,0,'front','屈膝下沉，双臂向前下方回收'],
[41.85,1170,-2.10,.79,.20,-5,0,'low','低重心附近，双臂落至体侧'],
[42.0,1170,-2.10,.85,.20,2,0,'wide','伸膝回升，双臂从低位外开'],
[42.15,1170,-2.10,.95,.20,0,0,'wide','重心继续抬高，双臂伸至肩侧'],
[42.3,1170,-2.10,1.01,.20,-3,0,'v','双臂高举，站立拉高；不加腾空或转体'],
[42.45,1170,-2.10,.99,.20,0,0,'ring','高位伸展后，双手向头顶收成环形'],
[42.6,1170,-2.10,.94,.20,0,0,'ring','保持环臂，膝部小幅柔和下沉'],
[42.75,1170,-2.10,.95,.20,0,0,'ring','头顶造型短暂停留，脚位保持'],
[42.9,1170,-2.10,.98,.20,0,0,'high','从环臂向上外方打开'],
[43.05,1170,-2.10,.98,.20,0,0,'wide','双臂降至肩侧'],
[43.2,1170,-2.10,.98,.20,0,0,'low','双臂向下收至体侧'],
[43.4,1170,-2.10,.98,.20,0,0,'low','静止准备姿态，等待后续助跑'],
[43.8,1170,-2.10,.98,.20,0,0,'low','保留助跑前停顿；本资产到此结束']
];
// Relative-to-hip arm targets; arch targets rotate with the torso, all others with yaw.
const arms={asym:[[.03,1.10,.22],[.50,.55,-.40]],v:[[.02,1.01,.55],[.02,1.01,-.55]],wide:[[.02,.48,.87],[.02,.48,-.87]],low:[[-.04,-.04,.40],[-.04,-.04,-.40]],face:[[.32,.65,.24],[-.04,.10,-.30]],faceHigh:[[.16,.89,.24],[-.04,.10,-.30]],high:[[.02,.98,.52],[.02,.98,-.52]],frontHigh:[[.40,.86,.32],[.40,.86,-.32]],ring:[[.05,1.03,.05],[.05,1.03,-.05]],ringOpen:[[.10,.98,.52],[.10,.98,-.52]],diagonal:[[.03,1.10,.22],[.12,.38,-.79]],front:[[.63,.46,.24],[.63,.46,-.24]],backLine:[[-.45,.57,.47],[.12,.55,-.82]],up:[[.02,1.10,.20],[.02,1.10,-.20]],arch:[[.35,1.03,.23],[.35,1.03,-.23]]};
const marksA={L:[[36.4,tail.joints.footL],[36.525,tail.joints.footL],[36.65,[-.17,.13,.10]],[36.775,[-.30,.09,.11]],[36.9,[-.35,.05,.12]],[37.9,[-.35,.05,.12]],[38.025,[-.60,.16,.12]],[38.15,[-1.02,.10,.13]],[38.275,[-1.10,.05,.13]],[39.4,[-1.10,.05,.13]]],R:[[36.4,tail.joints.footR],[37.525,tail.joints.footR],[37.65,[-.05,.16,.32]],[37.775,[-.55,.13,.32]],[37.9,[-.70,.05,.32]],[38.275,[-.70,.05,.32]],[38.4,[-1.02,.16,.31]],[38.525,[-1.30,.05,.30]],[38.65,[-1.43,.13,.30]],[38.775,[-1.56,.09,.30]],[38.9,[-1.58,.05,.30]],[39.4,[-1.58,.05,.30]]]};
const marksB={L:[[39.4,[-1.10,.05,.13]],[40.3,[-1.10,.05,.13]],[40.4,[-1.18,.16,-.02]],[40.55,[-1.62,.17,.07]],[40.7,[-2.00,.12,.07]],[40.85,[-2.22,.05,.07]],[43.8,[-2.22,.05,.07]]],R:[[39.4,[-1.58,.05,.30]],[39.55,[-1.58,.05,.30]],[39.7,[-1.30,.17,.38]],[39.85,[-1.35,.22,.35]],[40.0,[-1.40,.13,.30]],[40.15,[-1.34,.05,.26]],[40.85,[-1.34,.05,.26]],[41.0,[-2.00,.15,.32]],[41.15,[-1.96,.05,.32]],[43.8,[-1.96,.05,.32]]]};
function interpolate(rows,t){const j=rows.findIndex(f=>f[0]>=t-1e-9);if(j<=0)return copy(rows[0][1]);const a=rows[j-1],b=rows[j],u=(t-a[0])/(b[0]-a[0]);return a[1].map((v,i)=>v+(b[1][i]-v)*u);}
function build(rows,marks,previous){const frames=[];for(const [t,yaw,x,y,z,lean,side,arm]of rows){if(!frames.length){frames.push({sourceTime:t,pose:copy(previous)});continue;}const q=F.rotation({twist:rad(yaw),lean:rad(lean),side:rad(side)}),hip=[x,y,z],place=(v,torso=false)=>R.math.add(hip,F.rotate(v,torso?q:F.axisAngle('y',-rad(yaw)))),ends={},poles={};for(const [n,s]of ['L','R'].entries()){ends['foot'+s]=interpolate(marks[s],t);ends['hand'+s]=place(arms[arm][n],arm==='arch'||['up','front'].includes(arm)&&t>41);poles['knee'+s]=place([.6,-.4,s==='L'?.14:-.14]);poles['elbow'+s]=place([.25,.60,s==='L'?.55:-.55]);}let pose;try{pose=F.make({hip,orientation:q,ends,poles});}catch(e){throw Error('Qin D20 '+t+': '+e.message+' '+JSON.stringify(R.limbs.map(([a,b,c])=>[c,R.math.norm(R.math.sub(F.skeleton(hip,q).joints[a],ends[c]))])));}frames.push({sourceTime:t,pose});}
for(let i=0;i<frames.length;i++){const f=frames[i],n=frames[i+1];f.pose.contacts={};for(const k of ['footL','footR'])if(f.pose.joints[k][1]<=.08&&(!n||R.math.norm(R.math.sub(f.pose.joints[k],n.pose.joints[k]))<1e-8))f.pose.contacts[k]=copy(f.pose.joints[k]);}frames[0].pose=copy(previous);return frames;}
const fa=build(rowsA,marksA,tail),fb=build(rowsB,marksB,fa.at(-1).pose);
const defs=[['point-step-overhead-study','点步展臂与头顶环臂',36.4,39.4,rowsA,fa,'上举点步、面前收手、再次长步，转向背面后头顶环臂','交替落步后换支撑；36.9—37.4秒和38.9秒之后保留站位变化，而非匀速走步',[36.65,37.275,37.9,38.9]],['corner-arc-pulse-study','转身小摆腿与角区环臂沉起',39.4,43.8,rowsB,fb,'转回正面、屈膝小摆腿和侧点，向角区落步后环臂后展、下沉回升与收臂','41.15秒后双脚保持位置，保留后展、低位、回升、环臂和助跑前停顿',[39.85,40.85,41.575,41.85,42.3,42.6]]];
const assets=defs.map(([id,name,start,end,rows,frames,action,supportIntent,accentTimes])=>{const a=F.create(),observations=rows.map(([sourceTime,facingDegrees,x,y,z,lean,side,arms,observed],i)=>({sourceTime,observed,inferred:{facingDegrees,hip:copy(frames[i].pose.joints.hip),leanDegrees:lean,sideDegrees:side,arms},confidence:{timing:'manual-source-event-approximately-0.05s',geometry:'authored-not-metric-calibrated',anatomicalSidesAndSupport:'inferred-under-occlusion',torso:'rigid-trunk-inclination-not-spine-curvature'}}));Object.assign(a,{assetId:'ref_qin2025_'+id,assetVersion:1,name:'秦·'+name,duration:+(end-start).toFixed(3),frames:frames.map(f=>({time:+(f.sourceTime-start).toFixed(3),pose:copy(f.pose)})),source:'manual-source-event-study-not-motion-capture',provenance:{...V.source,start,end,status:'source-timed-reconstruction-attempt',reviewed:false,adaptation:'按摆臂、点步、转向和站定沉起制作；相机跟拍下的真实距离、深度、左右侧别与身体角度为推断。',limitations:['非运动捕捉，未专业动作审核','刚性躯干、无手指/腕/足尖或真实接触面','装饰舞句不自动产生D/E/ND，未加入后续助跑和技巧']},motionStudy:{schemaVersion:1,clock:'source-seconds',role:'decorative-reference',intent:{action,supportIntent,accentTimes},observations,rootSpace:'shared-local-origin-after-first-acro',metricDistanceMeasured:false,appearanceChanged:false,excludedSourceRanges:[[16.4,21.2]]}});F.validate(a);return a;});
const API={assets,observations:assets.flatMap(a=>copy(a.motionStudy.observations)),get(id,version=1){return copy(assets.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMotionCornerPhrase=API;
})(typeof window==='object'?window:globalThis);
