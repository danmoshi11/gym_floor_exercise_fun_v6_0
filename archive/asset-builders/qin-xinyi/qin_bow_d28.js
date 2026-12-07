/* D28: source-rechecked seated-back/forward-chest pulse and run entry.
   Opt-in asset versions; schematic local geometry, not calibrated motion capture. */
(function(root){'use strict';
const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,D=node?require('./qin_motion_continuation.js'):root.QinMotionContinuation,B=node?require('./qin_materials_d26.js'):root.QinMaterialsD26,P=node?require('./qin_opening_d27.js'):root.QinOpeningD27;
const copy=R.copy,rad=d=>d*Math.PI/180,old=D.assets[0],frames=copy(old.frames.filter(f=>f.time<=1)),observations=[];
const originalAt=t=>F.localPose(old,(t-13.4)/old.duration),L0=copy(originalAt(15.3).joints.footL),R0=copy(originalAt(15.3).joints.footR),closeR=[-.34,.05,-.21];
// Source time, authored root x/y, facing, trunk lean, independent hand targets,
// free foot events. The knee bend and the forward chest are separate events.
const rows=[
 [14.55,-.44,.94,-365,-7,[[.03,1.12,.20],[.03,1.10,-.21]],'old','双臂从低后位快速绕上，身体回升，尚未开始第二次下沉'],
 [14.7,-.48,.79,-365,18,[[.30,.98,.24],[.32,.94,-.24]],'old','髋向后坐，胸口向斜前送，双臂向前上方延伸'],
 [14.85,-.49,.75,-368,23,[[.29,1.00,.22],[.36,.95,-.25]],'old','第二次下沉低位，胸口仍前送，手臂保持斜前而非垂直举臂'],
 [15,-.46,.87,-380,10,[[.08,1.12,.20],[.55,.55,-.22]],'old','从低位回升，一臂高位保留，另一臂逐渐落向前方'],
 [15.15,-.44,.94,-385,2,[[.03,.94,.36],[.52,.38,-.30]],'old','起身落步后，双臂先后下放，游离脚开始回收'],
 [15.3,-.43,.94,-380,1,[[-.14,.48,.52],[.34,.20,-.32]],'old','一臂向低侧后绕，另一手从腹前经过'],
 [15.45,-.43,.92,-372,4,[[-.08,.12,.34],[.24,.17,-.30]],'old','手臂落低，开始收脚；不是持续站立高臂'],
 [15.6,-.46,.86,-365,12,[[.28,.51,.24],[.24,.26,-.28]],'gather','屈膝并提起回收脚，前臂先从低位绕向身前'],
 [15.75,-.51,.74,-365,24,[[.31,.96,.24],[.37,.91,-.24]],'plant','回收脚落近，髋继续后坐，两臂从前方向斜上伸长'],
 [15.85,-.54,.70,-365,28,[[.35,.99,.23],[.38,.95,-.23]],'close','俯身乐句低位：髋后坐、胸前送、双臂斜前伸；并非只屈膝'],
 [15.95,-.54,.70,-365,28,[[.36,1.00,.22],[.39,.95,-.23]],'close','低位短暂延长，先保留胸口和臂线，不提前站起来'],
 [16.05,-.51,.74,-363,23,[[.34,.91,.25],[.38,.86,-.25]],'close','开始回升；双手仍在前上方，髋与胸同步回到支撑上方'],
 [16.15,-.47,.79,-360,18,[[.34,.59,.25],[.40,.56,-.24]],'close','屈肘收臂到胸前，身体仍有前倾，不突然变直立'],
 [16.25,-.44,.85,-357,13,[[-.06,.20,.27],[.31,.25,-.25]],'lift','双手降至腰附近，抬起游离膝，开始由舞句转为起跑'],
 [16.35,-.41,.90,-352,11,[[-.22,.15,.26],[.34,.27,-.25]],'run','支撑脚推地、游离膝前送，形成低位异侧摆臂'],
 [16.4,-.39,.91,-350,12,[[-.24,.16,.26],[.35,.27,-.25]],'run','接助跑第一步，保持前倾和低位异侧摆臂；不插入直立过渡']
];
const footPlace=(v,yaw,hip)=>[hip[0]+v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),v[1],hip[2]+v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)];
for(const[t,x,y,deg,lean,hands,phase,note]of rows){const hip=[x,y,-.1],yaw=rad(deg),orientation=F.rotation({twist:yaw,lean:rad(lean)}),ends={},poles={};
 if(phase==='old'){const p=originalAt(t);ends.footL=copy(p.joints.footL);ends.footR=copy(p.joints.footR);}
 else if(phase==='gather'){ends.footL=copy(L0);ends.footR=[-.40,.24,-.18];}
 else{ends.footR=copy(closeR);ends.footL=copy(L0);if(phase==='lift')ends.footL=footPlace([.22,.24,.12],yaw,hip);if(phase==='run')ends.footL=footPlace([.28,.35,.12],yaw,hip);}
 for(const[i,s]of ['L','R'].entries()){ends['hand'+s]=R.math.add(hip,F.rotate(hands[i],orientation));poles['elbow'+s]=R.math.add(hip,F.rotate([.33,.54,s==='L'?.45:-.45],orientation));poles['knee'+s]=footPlace([.50,hip[1]-.45,s==='L'?.16:-.16],yaw,hip);}
 let pose;try{pose=F.make({hip,orientation,ends,poles});}catch(e){throw Error('D28 bow '+t+': '+e.message);}
 frames.push({time:+(t-13.4).toFixed(5),pose});observations.push({sourceTime:t,observed:note,inferred:{hip,headingDegrees:deg,leanDegrees:lean,handTargets:copy(hands),feet:copy({L:ends.footL,R:ends.footR}),footEvent:phase},confidence:{timing:'manual-source-event-review-about-0.1s',geometry:'authored-local-geometry-not-measured-metres',anatomicalSides:'rig-local-labels-not-professionally-confirmed',torso:'single-rigid-trunk-not-segmented-spine'}});
}
function contacts(fs){for(let i=0;i<fs.length;i++){fs[i].pose.contacts={};for(const k of ['footL','footR'])if(fs[i].pose.joints[k][1]<.08&&(!fs[i+1]||R.math.norm(R.math.sub(fs[i].pose.joints[k],fs[i+1].pose.joints[k]))<.002))fs[i].pose.contacts[k]=copy(fs[i].pose.joints[k]);}}
contacts(frames);frames[0].pose=copy(old.frames[0].pose);
const bow=copy(old);Object.assign(bow,{assetVersion:2,name:'秦·俯身复核 后坐前送—斜前伸臂—收臂起跑',frames,source:'D28-source-event-bow-recheck-not-motion-capture'});bow.provenance={...bow.provenance,observed:'14.4—16.4秒重新区分髋后坐、胸前送、斜前伸臂与起跑；13.4—14.4秒沿用旧事件帧。',reviewed:false};bow.motionStudy={...bow.motionStudy,role:'decorative-reference',intent:'髋后坐与胸前送共同形成低位舞句，短暂延长后收臂提膝进入助跑',observations:copy(observations),supersedes:{assetId:old.assetId,assetVersion:1},sourceFidelityApproved:false,rigLimitations:['no-independent-shoulder-hip-twist-or-spine-curve','no-palms-fingers-or-toe-contact-surfaces'],reusedSourceRange:[13.4,14.4]};F.validate(bow);
const run=copy(B.assets.find(a=>a.assetId==='ref_qin2025_first-source-run-material'));run.assetVersion=2;run.name='秦·衔接复核 收臂起跑与低摆臂趋步';run.source='D28-source-run-entry-study-not-motion-capture';
// Cancel the existing clip's -45-degree route heading at the shared source endpoint.
// This transform aligns one observed boundary; it does not blend a standing filler.
const last=bow.frames.at(-1).pose,origin=run.frames[0].pose.joints.hip,q=F.axisAngle('y',-Math.PI/4),transform=v=>{const d=F.rotate([v[0]-last.joints.hip[0],v[1],v[2]-last.joints.hip[2]],q);return[origin[0]+d[0],d[1],origin[2]+d[2]];};
run.frames[0].pose={joints:Object.fromEntries(Object.entries(last.joints).map(([k,v])=>[k,transform(v)])),contacts:Object.fromEntries(Object.entries(last.contacts).map(([k,v])=>[k,transform(v)])),orientation:F.multiply(q,last.orientation)};
// Source-specific early acceleration: gradual heading change rather than a boundary snap.
for(const[index,angle,lean]of [[1,30,15],[2,15,10]]){const p=run.frames[index].pose,hip=p.joints.hip,turn=F.axisAngle('y',-rad(angle)),ends={},poles={};for(const s of ['L','R']){for(const k of ['foot'+s,'hand'+s])ends[k]=R.math.add(hip,F.rotate(R.math.sub(p.joints[k],hip),turn));for(const k of ['knee'+s,'elbow'+s])poles[k]=R.math.add(hip,F.rotate(R.math.sub(p.joints[k],hip),turn));}run.frames[index].pose=F.make({hip,angles:{twist:rad(angle),lean:rad(lean)},ends,poles});}
contacts(run.frames);run.provenance={...run.provenance,observed:'16.4秒入口保留前倾与提膝/低位摆臂，16.6—16.8秒逐步转入既有助跑；17秒起保留旧助跑姿态。',reviewed:false};run.motionStudy={...run.motionStudy,intent:'从舞句最后一次下沉直接进入助跑，不插入直立站姿；其后技巧仍调用原库',supersedes:{assetId:run.assetId,assetVersion:1},sourceFidelityApproved:false,entryAlignment:{sourceTime:16.4,sourceAssetId:bow.assetId,sourceAssetVersion:2,headingCompensationDegrees:45,status:'same-source-endpoint-geometric-alignment-not-extra-observation'},earlyHeading:'authored-transition-between-source-facing-and-existing-estimated-route-heading-not-camera-calibrated'};F.validate(run);
const assets=[bow,run],entries=copy(P.catalog.entries);for(const e of entries){const a=assets.find(a=>a.provenance.start===e.sourceRange[0]&&a.provenance.end===e.sourceRange[1]);if(a){e.assetRefs=[{assetId:a.assetId,assetVersion:2}];e.name=a.name;e.notes=a.motionStudy.intent;e.revision='D28-bow-and-run-entry';}}
const catalog={...P.catalog,entries,assets:[...P.catalog.assets,...assets],get(ref){return copy(assets.find(a=>a.assetId===ref.assetId&&a.assetVersion===ref.assetVersion)||P.catalog.get(ref));},quality(a){return assets.some(x=>x.assetId===a.assetId&&x.assetVersion===a.assetVersion)?'source-study':P.catalog.quality(a);}};
const API={assets,observations,catalog};if(node)module.exports=API;else root.QinBowD28=API;
})(typeof window==='object'?window:globalThis);
