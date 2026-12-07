/* D18: manually re-observed 27.9–31.55s phrase. No rejected trial poses are used. */
(function(root){
'use strict';
const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,D=node?require('./qin_motion_continuation.js'):root.QinMotionContinuation,V=node?require("../../../src/motion/reference_motion_assets"):root.ReferenceMotionAssets;
const copy=R.copy,rad=x=>x*Math.PI/180,tail=D.assets.at(-1).frames.at(-1).pose;
// source seconds, facing degrees, world hip x/y/z, forward lean, lateral tilt,
// local left/right hand positions relative to hip, observed event.
// The broadcast camera follows the athlete: world distances are authored, not measured.
const rows=[
[27.9,90,-1.14,.98,.14,0,0,[.66,.48,.20],[.05,.65,-.55],'承接D17落步展臂；首帧完整沿用旧姿态'],
[28.05,72,-1.10,.97,.16,3,1,[.12,1.10,.24],[.40,.53,-.54],'高臂伸长，另一臂朝镜头斜前方伸出，后脚收进'],
[28.25,55,-.98,.95,.18,5,2,[.02,1.12,.22],[.48,.51,-.47],'前脚着地，保持一高一前的臂线'],
[28.35,48,-.91,.94,.19,7,2,[-.08,1.10,.24],[.50,.50,-.43],'前脚承重，身体微向行进方向倾斜，后脚准备经过'],
[28.55,40,-.76,.95,.20,9,3,[-.19,.99,.32],[-.12,.55,-.78],'高臂屈肘绕过头顶，另一臂侧开；游离脚从身旁经过'],
[28.70,35,-.63,.96,.20,8,2,[-.28,.89,.31],[-.28,.55,-.68],'脚尖向前点送，头顶手臂继续回绕'],
[28.85,30,-.50,.95,.21,6,1,[-.20,.98,.28],[-.42,.53,-.50],'前脚落下，双臂形成高低不同的斜线'],
[29.0,22,-.40,.96,.21,5,1,[-.04,1.12,.21],[-.61,.49,-.24],'高臂重新伸直上举，另一臂保持外展'],
[29.15,12,-.29,.98,.21,6,0,[-.10,1.10,.22],[-.64,.47,-.24],'转到向右的侧面，前伸游离腿离地'],
[29.30,5,-.17,.98,.21,7,0,[-.28,1.00,.26],[-.63,.45,-.24],'前腿伸出到低位峰值，后臂开始向斜后方落下'],
[29.50,0,.00,.96,.21,8,1,[-.45,.87,.26],[-.61,.43,-.24],'侧身长步落脚，后侧高臂向斜上方延伸'],
[29.65,-3,.18,.96,.21,9,1,[-.44,.82,.26],[-.22,.43,-.55],'后脚跟离地，前侧手臂开始向前送'],
[29.85,-6,.45,.97,.21,10,2,[-.44,.81,.25],[.40,.46,-.49],'游离脚经过支撑脚，前臂从体侧向前展开'],
[30.05,-9,.68,.97,.21,12,2,[-.44,.81,.25],[.78,.48,-.22],'一臂向前平伸，另一臂斜后上伸，形成长线'],
[30.20,-12,.72,.95,.21,14,2,[-.44,.81,.25],[.79,.48,-.21],'迈出长步，前脚落地，保持前后分臂'],
[30.35,-14,.74,.94,.21,15,3,[-.44,.81,.25],[.78,.48,-.22],'重心移向前脚，后腿伸长'],
[30.55,-16,.75,.95,.21,15,3,[-.44,.81,.25],[.78,.49,-.23],'前后站距保持，胸肩前送并保持展开，后脚跟抬起'],
[30.75,-19,.76,.95,.21,16,2,[-.44,.81,.25],[.78,.49,-.23],'保持前后站距，肩胸转向逐渐露出背面'],
[30.95,-22,.77,.94,.21,16,1,[-.44,.81,.25],[.78,.49,-.23],'保持前平举与后斜上举，前膝柔和屈曲'],
[31.10,-25,.78,.93,.21,17,0,[-.45,.79,.25],[.70,.55,-.24],'前臂开始屈肘向脸侧回收，保持落步后的站位'],
[31.25,-29,.79,.92,.21,18,-1,[-.45,.78,.25],[.42,.61,-.24],'前肘抬起，手收到颈前，后臂继续伸长'],
[31.40,-32,.80,.91,.21,18,-2,[-.45,.78,.25],[.36,.59,-.22],'侧背朝向下适度前倾，保持一展一收的臂形'],
[31.55,-34,.81,.91,.21,17,-2,[-.46,.77,.25],[.40,.59,-.24],'收臂造型结束附近；不把随后的技术转动编进舞句']
];
// Foot positions are world-space authored step targets. Equal adjacent positions mark
// real stance intervals; swing clearance is explicit and is never scaled with path length.
const feet={
L:[[27.9,tail.joints.footL],[28.35,tail.joints.footL],[28.55,[-.94,.17,.34]],[28.70,[-.56,.12,.34]],[28.85,[-.24,.05,.33]],[29.50,[-.24,.05,.33]],[29.65,[.04,.16,.32]],[29.85,[.48,.12,.32]],[30.05,[1.02,.05,.33]],[31.55,[1.02,.05,.33]]],
R:[[27.9,tail.joints.footR],[28.05,[-.91,.13,.45]],[28.25,[-.69,.05,.10]],[28.85,[-.69,.05,.10]],[29.0,[-.37,.16,.10]],[29.15,[.05,.20,.10]],[29.30,[.37,.15,.10]],[29.50,[.42,.05,.09]],[31.55,[.42,.05,.09]]]
};
function footAt(s,t){const a=feet[s];let j=a.findIndex(f=>f[0]>=t-1e-9);if(j<=0)return copy(a[0][1]);const l=a[j-1],r=a[j],u=(t-l[0])/(r[0]-l[0]);return l[1].map((v,i)=>v+(r[1][i]-v)*u);}
const frames=rows.map(([t,yaw,x,y,z,lean,side,L,H],i)=>{if(!i)return{time:0,pose:copy(tail)};const a=rad(yaw),q=F.multiply(F.axisAngle('y',-a),F.multiply(F.axisAngle('x',rad(side)),F.axisAngle('z',-rad(lean)))),place=v=>[x+v[0]*Math.cos(a)-v[2]*Math.sin(a),y+v[1],z+v[0]*Math.sin(a)+v[2]*Math.cos(a)],ends={},poles={};for(const [n,s]of ['L','R'].entries()){ends['foot'+s]=footAt(s,t);ends['hand'+s]=place(n?H:L);poles['knee'+s]=place([.65,-.4,s==='L'?.15:-.15]);poles['elbow'+s]=place(s==='L'&&L[0]<-.03?[-.5,.6,.55]:s==='R'&&t>=31.10?[.8,.2,-.25]:[.12,.55,s==='L'?.55:-.55]);}let pose;try{pose=F.make({hip:[x,y,z],orientation:q,ends,poles});}catch(e){throw Error('D18 '+t+': '+e.message+' '+JSON.stringify(R.limbs.map(([a,b,c])=>[c,R.math.norm(R.math.sub(F.skeleton([x,y,z],q).joints[a],ends[c]))])));}return{time:+(t-27.9).toFixed(3),pose};});
for(let i=0;i<frames.length;i++){const f=frames[i],n=frames[i+1];f.pose.contacts={};for(const s of ['L','R']){const k='foot'+s,p=f.pose.joints[k];if(p[1]<=.08&&(!n||R.math.norm(R.math.sub(p,n.pose.joints[k]))<1e-8))f.pose.contacts[k]=copy(p);}}
// Preserve the D17 join including its outgoing support. The next event retains that anchor.
frames[0].pose=copy(tail);
const observations=rows.map(([sourceTime,facingDegrees,x,y,z,lean,side,leftHand,rightHand,observed])=>({sourceTime,observed,inferred:{facingDegrees,hip:[x,y,z],leanDegrees:lean,sideDegrees:side,leftHand,rightHand},confidence:{timing:'manual-source-event-observation-approximately-0.05s',geometry:'authored-not-metric-calibrated',anatomicalSides:'inferred-under-occlusion',torso:'rigid-trunk-inclination-not-spine-curvature'}}));
const asset=F.create();Object.assign(asset,{assetId:'ref_qin2025_forward-step-armline-study',assetVersion:1,name:'秦·向右行进与前后分臂收势',duration:3.65,frames,source:'source-timed-manual-reobservation-not-motion-capture',provenance:{...V.source,start:27.9,end:31.55,status:'source-timed-reconstruction-attempt',observed:'按前进落步、绕头展臂、侧身长步、前后分臂与屈肘收势重新观察。',adaptation:'现有15点骨架；整体躯干前倾与少量侧倾，未增加脊柱关节。相机跟拍下的距离、深度、身体角度和遮挡侧别均为推断。',reviewed:false,limitations:['非运动捕捉，未做专业动作审核或米制标定','没有手腕、脚尖或胸腰分段；手臂细节与躯干曲线仍有差距','仅舞句示意，不认定后续技术转体，不自动增加D/E/ND']},motionStudy:{schemaVersion:1,clock:'source-seconds',intent:{action:'向右连续迈步，头顶绕臂转为一前一后长线，最后前臂屈肘收至颈前',supportIntent:'交替落步和明确离地脚，约30.05秒后保持前后站距；不持续倒滑或额外旋转',accentTimes:[28.55,29.3,30.05,31.25]},observations,rootSpace:'shared-local-origin-after-first-acro',metricDistanceMeasured:false,excludedSourceRanges:[[16.4,21.2]],appearanceChanged:false}});F.validate(asset);
const API={assets:[asset],observations:copy(observations),get(id,version=1){return copy(id===asset.assetId&&version===1?asset:null);}};if(node)module.exports=API;else root.QinMotionFollowthrough=API;
})(typeof window==='object'?window:globalThis);
