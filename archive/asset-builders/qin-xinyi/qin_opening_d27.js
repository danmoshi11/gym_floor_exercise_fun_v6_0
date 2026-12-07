/* Source-event revision, opt-in @2. Older source assets are never rewritten.
   Coordinates are authored local geometry, not monocular motion capture. */
(function(root){'use strict';
const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,B=node?require('./qin_materials_d26.js'):root.QinMaterialsD26,S=node?require('./qin_source_assembly.js'):root.QinSourceAssembly,T=node?require('./qin_motion_study.js'):root.QinMotionStudy;
const copy=R.copy,rad=d=>d*Math.PI/180,observations=[];
// t, heading, root x/z/y, forward lean, side tilt, L/R hand and elbow intents,
// L/R feet, candidate support, visible event. Limbs use independent paths.
const low=[[-.03,.04,.33],[-.08,.07,-.33]],lowE=[[.1,.30,.38],[.10,.32,-.4]],
  close=[[.03,.05,.12],[.01,.05,-.12]],wide=[[.0,.05,.34],[.05,.05,-.29]],
  ring=[[.06,1.08,.12],[.09,1.07,-.10]],ringE=[[.03,.84,.38],[.04,.85,-.38]],
  cross=[[.48,.60,-.23],[-.12,.10,.36]],crossE=[[.34,.55,.05],[-.27,.26,-.23]];
const rows=[
 [.9,105,0,0,.95,1,-2,[[.28,.22,.18],[.03,.08,-.30]],[[.20,.40,.35],[.15,.35,-.4]],[[.20,.06,-.02],[-.12,.05,-.15]],'R','交叉行进，近侧手从腹前向上收，另一手在体侧'],
 [1.05,103,.04,0,.96,-2,-3,[[.30,.53,.15],[.01,.10,-.30]],[[.27,.39,.40],[.13,.32,-.39]],close,'L','单手屈肘提至胸前；另一臂不跟随抬起'],
 [1.25,100,.08,.01,.96,2,-1,[[.22,.18,.22],[-.06,.12,-.38]],lowE,[[.04,.05,.12],[.20,.08,.02]],'L','胸前手迅速回落，交叉脚换重心（脚被字幕遮挡）'],
 [1.45,97,.12,.02,.91,-4,4,[[.48,.42,.25],[-.30,.18,-.40]],[[.3,.44,.41],[-.13,.35,-.43]],wide,'R','一臂向前上方送，另一臂向后打开，开始屈膝'],
 [1.7,92,.14,.02,.86,-8,6,[[.55,.88,.23],[-.34,.20,-.38]],[[.38,.7,.28],[-.16,.38,-.43]],wide,'R','膝部下沉、胸口上提，前手伸至斜上，背侧手保持低位'],
 [1.9,92,.14,.02,.87,-5,5,[[.63,.66,.20],[-.34,.20,-.38]],[[.38,.57,.33],[-.16,.38,-.43]],wide,'R','前手沿弧线降到胸前高度，身体仍在低位'],
 [2.1,96,.14,.02,.93,1,1,[[.32,.48,.18],[-.20,.12,-.34]],[[.27,.39,.40],[-.05,.31,-.42]],close,'R','前手收回胸前，伸膝回升；不是整段匀速展臂'],
 [2.3,100,.17,.01,.94,2,-3,[[.25,.23,.16],[.04,.10,-.29]],[[.3,.35,.35],[.17,.30,-.38]],[[.22,.06,-.01],[0,.05,-.13]],'L','屈肘手向腹部下收，交叉落步（下肢部分遮挡）'],
 [2.55,100,.23,0,.96,0,-2,[[-.07,.08,.37],[-.17,.14,-.39]],lowE,[[.03,.05,.12],[.22,.06,.01]],'R','手臂经体侧低位向后扫，继续交叉行进'],
 [2.8,96,.31,0,.95,-2,2,[[.02,.40,.75],[-.03,.35,-.70]],[[.1,.45,.49],[.10,.41,-.48]],wide,'L','双臂从低位向两侧展开，肩线有高低差'],
 [3.05,92,.35,0,.94,-4,4,[[.01,.98,.39],[.0,.46,-.82]],[[.06,.72,.36],[.07,.47,-.52]],wide,'R','一臂斜上另一臂侧平，延伸胸口，保留非对称轮廓'],
 [3.3,90,.38,0,.96,-3,3,[[.02,1.06,.28],[.02,.65,-.71]],[[.04,.78,.30],[.06,.58,-.49]],close,'L','侧臂逐渐上绕，双手尚未同时到头顶'],
 [3.55,90,.38,0,.98,-1,0,[[.04,1.10,.17],[.04,1.04,-.19]],ringE,close,'L','双臂上举收近，开始头顶交叠'],
 [3.78,90,.38,0,.98,1,-2,ring,ringE,close,'L','头顶交叠后屈肘成圆；肘先外张，手并非侧平举'],
 [3.95,90,.38,0,.97,2,-3,[[.04,1.04,.20],[.08,1.03,-.20]],ringE,close,'L','头顶圆臂短暂保留，游离腿开始向侧抬起'],
 [4.15,90,.38,.01,.95,0,5,[[.04,.80,.60],[.02,1.10,-.25]],[[.06,.61,.43],[.04,.80,-.27]],[[.01,.05,.12],[.02,.26,-.78]],'L','双臂打开到斜上，侧抬腿离地（不是地面点脚）'],
 [4.35,90,.38,.02,.94,-2,7,[[.03,.76,.62],[.02,1.10,-.25]],[[.06,.59,.43],[.04,.80,-.27]],[[.01,.05,.12],[.02,.44,-.965]],'L','侧抬直腿到局部最高，支撑腿稳定；脚尖与确切髋角仍示意'],
 [4.55,90,.38,.01,.93,1,4,[[.01,.64,.70],[.03,.92,-.47]],[[.07,.52,.47],[.08,.70,-.38]],[[.01,.05,.12],[.01,.18,-.60]],'L','游离腿向宽站位落下，手臂开始外放下降'],
 [4.75,90,.38,0,.89,3,3,[[.14,.22,.42],[.04,.24,-.48]],[[.15,.36,.40],[.16,.37,-.43]],wide,'LR','落成宽站距并屈膝，双臂快速从两侧扫低'],
 [4.93,94,.38,0,.86,4,6,[[.32,.17,-.04],[-.18,.10,-.30]],[[.30,.35,.30],[-.10,.29,-.37]],wide,'LR','前臂从腹前横扫向对侧，另一臂往身后绕；不先回普通胸前抱臂'],
 [5.12,98,.38,0,.88,-3,7,cross,crossE,wide,'LR','宽站低重心，近侧臂横过胸前伸出，另一手绕到背后'],
 [5.35,98,.38,0,.89,-4,7,cross,crossE,wide,'LR','伸臂定势形成，胸口斜展；刚性骨架不能独立表达肩髋拧转'],
 [5.7,98,.38,0,.89,-4,7,cross,crossE,wide,'LR','定势保持，保留侧倾、宽站距和前后交错手臂']
];
const world=(v,yaw,hip)=>R.math.add(hip,[v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),v[1],v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)]);
let prior=[],anchors={};
function poseRow(row){const[t,heading,x,z,h,lean,side,hands,elbows,feet,support,note]=row,yaw=rad(heading),hip=[x,h,z],orientation=F.rotation({twist:yaw,lean:rad(lean),side:rad(side)}),ends={},poles={},active=support.split('').map(s=>'foot'+s);
 for(const[i,s]of ['L','R'].entries()){
  const k='foot'+s,target=world(feet[i],yaw,[x,0,z]);if(active.includes(k)){if(!prior.includes(k))anchors[k]=copy(target);ends[k]=copy(anchors[k]);}else ends[k]=target;
  ends['hand'+s]=R.math.add(hip,F.rotate(hands[i],orientation));poles['elbow'+s]=R.math.add(hip,F.rotate(elbows[i],orientation));poles['knee'+s]=world([.37,-.43,s==='L'?.18:-.18],yaw,hip);
 }
 prior=active;let pose;try{pose=F.make({hip,orientation,ends,poles});}catch(e){throw Error('D27 opening '+t+': '+e.message);}
 const evidence={sourceTime:t,observed:note,inferred:{headingDegrees:heading,hip:copy(hip),leanDegrees:lean,sideDegrees:side,handTargets:copy(hands),elbowPoles:copy(elbows),footTargets:copy(feet),supportCandidates:active},confidence:{sourceTiming:'manual-source-event-review-about-0.1s',metricGeometry:'authored-not-calibrated',anatomicalSides:'inferred-visible-side-labels-not-professionally-verified',feet:t>=5.7?'closeup-occluded-reuse-last-visible-stance':t<5.1?'score-overlay-partly-occluded-foot-geometry-inferred':'visible-wide-stance-point-contact-inferred'}};
 observations.push(evidence);return{time:t,pose,active};
}
const first=rows.map(poseRow),holdTimes=[5.7,8.35,8.45,8.55,8.6];
const held=holdTimes.map(t=>{const row=copy(rows.at(-1));row[0]=t;
 if(t>=8.45){const u=(t-8.35)/.25;row[7]=R.math.mix(cross[0],[.24,.32,.20],u);row[7]=[row[7],R.math.mix(cross[1],[-.10,.12,-.35],u)];row[8]=[[.3,.45,.30],[-.08,.30,-.35]];row[5]=-4+3*u;row[6]=7-5*u;}
 row[11]=t<=8.35?'近景定势保持；下肢沿用5秒多可见宽站姿，遮挡推断':'手先从横胸定势向低位释放；原片8.45秒已开始动，脚位遮挡推断';return poseRow(row);
});
const releaseRows=[
 [8.6,98,.38,0,.89,-1,2,[[.24,.32,.20],[-.10,.12,-.35]],[[.3,.45,.30],[-.08,.30,-.35]],wide,'LR','双手已从定势落下，进入展臂与转向'],
 [8.75,75,.38,0,.91,0,0,[[.02,.47,.79],[.02,.46,-.79]],[[.06,.47,.51],[.06,.46,-.51]],close,'R','双臂从低位打开；近景只见上身，脚位为推断'],
 [8.88,25,.38,0,.93,0,0,[[.04,.90,.46],[.06,.82,-.51]],[[.1,.67,.39],[.12,.62,-.4]],[[.22,.06,-.03],[0,.05,-.12]],'R','转肩转髋，双臂由两侧上绕，接全景交叉步'],
 [9,-20,.38,0,.92,0,0,ring,ringE,wide,'R','9秒全景可见交叉步与环臂；末姿与既有下一素材同源端点对齐']
].map(poseRow);
// Same source-time endpoint as D16/D17. Copy, never edit its independent asset.
const endpoint=copy(T.assets[0].frames[0].pose);for(const v of [...Object.values(endpoint.joints),...Object.values(endpoint.contacts)])v[0]+=.38;releaseRows.at(-1).pose=endpoint;
function asset(index,frames,intent){const old=B.assets[index],a=copy(old);a.assetVersion=2;a.name=['秦·开场复核 横胸手势—圆臂—侧抬腿','秦·开场复核 宽站横胸定势与释放','秦·开场复核 展臂转向接快速舞句'][index];a.source='D27-source-event-opening-revision-not-motion-capture';
 for(let i=0;i<frames.length;i++){const p=frames[i].pose,next=frames[i+1]?.pose;p.contacts={};for(const k of frames[i].active)if(p.joints[k][1]<=.08&&(!next||R.math.norm(R.math.sub(p.joints[k],next.joints[k]))<.002))p.contacts[k]=copy(p.joints[k]);}
 a.frames=frames.map(f=>({time:+(f.time-old.provenance.start).toFixed(5),pose:copy(f.pose)}));a.provenance={...a.provenance,observed:intent,status:'source-rechecked-opening-awaiting-human-fidelity-review',reviewed:false};a.motionStudy={...a.motionStudy,intent,observations:copy(observations.filter(o=>o.sourceTime>=old.provenance.start&&o.sourceTime<=old.provenance.end)),supersedes:{assetId:old.assetId,assetVersion:1},sourceFidelityApproved:false,rigLimitations:['rigid-torso-no-independent-shoulder-hip-twist','no-palms-fingers-toe-mechanics','closeup-and-score-overlay-occlude-foot-placement'],endpointCopy:index===2?{sourceAssetId:T.assets[0].assetId,sourceTime:9,reason:'same-source-time-geometric-alignment-not-extra-observation'}:null};
 F.validate(a);return a;
}
const assets=[asset(0,first,'区分胸前手势与低位背臂，屈膝回升后不对称展臂、头顶交叠圆臂，侧抬直腿再落宽站；最后横胸伸臂与背后手势。'),asset(1,held,'定势保留低重心、躯干侧倾和横胸/背后臂线；8.45秒起释放，不拖到8.6秒才开始。近景下肢遮挡推断。'),asset(2,releaseRows,'双臂由低到侧展再上绕，转向接9秒既有快速舞句；末端对齐同源独立素材副本。')];
const entries=copy(S.entries);for(const e of entries){const a=assets.find(a=>a.provenance.start===e.sourceRange[0]&&a.provenance.end===e.sourceRange[1]);if(a){e.assetRefs=[{assetId:a.assetId,assetVersion:a.assetVersion}];e.notes=a.motionStudy.intent;e.name=a.name;e.revision='D27-opening-recheck';}}
const catalog={...S,entries,assets:[...S.assets,...assets],get(ref){return copy(assets.find(a=>a.assetId===ref.assetId&&a.assetVersion===ref.assetVersion)||S.get(ref));},quality(a){return assets.some(x=>x.assetId===a.assetId&&x.assetVersion===a.assetVersion)?'source-study':S.quality(a);}};
const API={assets,observations,catalog};if(node)module.exports=API;else root.QinOpeningD27=API;
})(typeof window==='object'?window:globalThis);
