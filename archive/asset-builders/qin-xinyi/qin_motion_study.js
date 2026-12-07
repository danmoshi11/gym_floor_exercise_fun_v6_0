/* D16: a source-timed, hand-observed motion study. NOT captured motion or a scored skill.
   Each row is an observed event, with inferred metric geometry explicitly separated.
   Unwrapped facing is retained in evidence; short quaternion intervals preserve winding. */
(function(root){
 'use strict';
 const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion.js"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig.js"):root.MotionRig,V=node?require("../../../src/motion/reference_motion_assets.js"):root.ReferenceMotionAssets;
 const rad=x=>x*Math.PI/180,copy=R.copy;
 // t, unwrapped heading (inferred), root X/Z (inferred m), hip height,
 // arm phrase, foot phrase, support label, visible observation.
 const observations=[
 [9,-20,0,0,.92,'circle','open','R','交叉步承重，双臂向头顶收起'],
 [9.1,-55,.01,0,.94,'circle','close','R','双臂屈肘成环，身体开始快速转向'],
 [9.2,-100,.02,-.02,.99,'circle','close','R','背向镜头，足部收近，双臂保持头顶圆弧'],
 [9.3,-140,.02,-.02,1.01,'circle','close','R','继续转向，双手靠近头顶'],
 [9.4,-200,0,-.02,.93,'up','close','R','经侧面朝向，开始屈膝下降'],
 [9.5,-235,-.05,0,.84,'asym','close','R','转到朝镜头方向，一臂直上另一臂斜上'],
 [9.6,-245,-.07,0,.78,'asym','close','R','屈膝最低附近，保持不对称高臂'],
 [9.8,-245,-.08,0,.80,'asym','close','R','结束低位保持，准备转向与换步'],
 [9.9,-235,-.09,0,.89,'wide','close','R','开始起身，双臂展开并转向'],
 [10,-210,-.11,0,.99,'liftArms','liftL','R','游离腿屈膝提起，手臂收至头肩附近'],
 [10.1,-180,-.12,0,1.01,'liftArms','liftL','R','侧向提膝，支撑腿伸直'],
 [10.2,-175,-.14,0,.97,'liftArms','unfoldL','R','游离小腿开始向前下方释放'],
 [10.3,-165,-.20,.02,.91,'point','stepL','R','前脚向前落步，上体开始前送'],
 [10.4,-160,-.28,.02,.88,'point','open','L','前后脚分开，单臂前伸'],
 [10.5,-155,-.30,.02,.86,'sweep','open','L','上体前倾，双臂向下后方扫动'],
 [10.6,-155,-.30,.02,.86,'low','open','L','前倾保持附近，手臂经过身体下方'],
 [10.7,-160,-.30,.02,.91,'wide','close','L','躯干回升，后脚收近，双臂开始打开'],
 [10.8,-210,-.28,.02,.98,'wide','close','L','立起并转向镜头，双臂侧展'],
 [10.9,-255,-.25,.02,.99,'high','open','L','双臂斜上，重新打开站距'],
 [11,-270,-.24,.02,.99,'high','open','L','面向镜头的高臂展开'],
 [11.1,-275,-.22,.02,.98,'circle','open','L','双臂向头上收合，准备再次转向'],
 [11.2,-310,-.18,-.02,.95,'circle','liftR','L','转身时收腿屈膝，手臂经过头顶'],
 [11.3,-350,-.14,-.05,.94,'bent','liftR','L','继续侧向转身，屈肘收臂'],
 [11.4,-400,-.10,-.08,.90,'front','close','L','背面逐渐出现，双臂降至身前'],
 [11.5,-440,-.10,-.08,.90,'waist','close','L','转至背向镜头，脚收近，手靠腰侧'],
 [11.6,-450,-.14,-.08,.92,'low','stepR','L','背向镜头开始侧向迈步，手臂下放'],
 [11.8,-450,-.36,-.10,.96,'wide','open','R','迈步后两臂侧展，站距打开'],
 [12,-440,-.48,-.16,.98,'asym2','liftL','R','一臂上举一臂侧展，游离腿收起'],
 [12.2,-450,-.48,-.16,.97,'head','liftL','R','游离腿屈膝，抬臂侧手靠近头部'],
 [12.4,-450,-.48,-.16,.96,'circle','liftL','R','双臂收回头顶，开始落下游离脚'],
 [12.6,-440,-.48,-.16,.88,'asym2','open','LR','落成宽站距，膝部下沉，单臂上举'],
 [12.9,-430,-.48,-.16,.86,'high','open','LR','保持宽站距低重心，双臂高举变化'],
 [13.1,-415,-.48,-.16,.86,'bent','open','LR','双臂下降至肩头附近，上体开始转向'],
 [13.2,-395,-.47,-.15,.84,'front','close','R','重心收近，两膝弯曲，继续转向'],
 [13.3,-370,-.45,-.12,.82,'low','close','R','收脚下沉，手臂落至身体两侧'],
 [13.4,-360,-.42,-.10,.83,'low','close','R','侧身低重心，进入下一段碎步']
 ].map(([sourceTime,facingDegrees,x,z,height,arms,feet,support,observed])=>({sourceTime,observed,inferred:{facingDegrees,root:[x,z],height,arms,feet,support},confidence:{timing:'observed-at-0.1s-sampling',sequence:'visible-manual-observation',anatomicalLeftRight:'inferred-at-occluded-crossings',facing:'inferred-continuous-not-FIG-turn-count',root:'authored-relative-displacement-not-calibrated-meters',support:'inferred-point-contact-not-toe-mechanics'}}));
 const hands={circle:[[.06,1.11,.29],[.06,1.11,-.29]],up:[[.02,1.14,.18],[.02,1.14,-.18]],asym:[[.02,1.14,.18],[.02, .98,-.62]],asym2:[[.02,1.14,.18],[.02,.48,-.89]],wide:[[.02,.48,.89],[.02,.48,-.89]],high:[[.02,1.0,.60],[.02,1.0,-.60]],liftArms:[[.05,1.08,.20],[.60,.60,-.20]],bent:[[.40,.67,.25],[.40,.67,-.25]],point:[[.68,.51,.14],[.14,.28,-.34]],sweep:[[.28,-.05,.48],[-.26,.04,-.48]],low:[[-.05,-.06,.42],[-.05,-.06,-.42]],front:[[.48,.25,.16],[.48,.25,-.16]],waist:[[.03,.10,.28],[.03,.10,-.28]],head:[[.04,.72,.26],[.04,.46,-.70]]};
 const feet={open:[[.25,.05,.18],[-.24,.05,-.18]],close:[[.035,.05,.12],[.015,.05,-.12]],liftL:[[-.12,.51,.12],[0,.05,-.12]],liftR:[[0,.05,.12],[-.12,.42,-.12]],unfoldL:[[.36,.20,.12],[0,.05,-.12]],stepL:[[.40,.08,.12],[0,.05,-.12]],stepR:[[0,.05,.12],[.38,.08,-.12]]};
 const frames=[];let previous=null,anchors={};
 for(const o of observations){const g=o.inferred,yaw=rad(g.facingDegrees),hip=[...g.root];const place=(v,vertical=false)=>[hip[0]+v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),v[1]+(vertical?g.height:0),hip[1]+v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)];
  const ends={},poles={},support=g.support.split('').map(s=>'foot'+s);
  for(const [i,s]of ['L','R'].entries()){const k='foot'+s,goal=place(feet[g.feet][i]);if(support.includes(k)){if(!previous?.support.includes(k))anchors[k]=copy(goal);ends[k]=copy(anchors[k]);}else ends[k]=goal;
   const arm=hands[g.arms][i];ends['hand'+s]=place(arm,true);poles['elbow'+s]=place([.25,.55,s==='L'?.45:-.45],true);poles['knee'+s]=place([.45,-.4,s==='L'?.14:-.14],true);
  }
  const lean=o.sourceTime>=10.4&&o.sourceTime<=10.7?(o.sourceTime===10.4?18:o.sourceTime===10.7?12:35):0;
  let p;try{p=F.make({hip:[g.root[0],g.height,g.root[1]],orientation:F.multiply(F.axisAngle('y',-yaw),F.axisAngle('z',-rad(lean))),ends,poles});}catch(e){throw Error('Qin study '+o.sourceTime+': '+e.message);}
  frames.push({time:o.sourceTime-9,pose:p,support});previous={support};
 }
 // A label becomes a locked contact only over a genuinely stationary endpoint interval.
 // Release at the observed event; no extra 0.24s pause/hold is invented.
 for(let i=0;i<frames.length;i++){const f=frames[i],next=frames[i+1];for(const k of f.support)if(!next||R.math.norm(R.math.sub(f.pose.joints[k],next.pose.joints[k]))<.002)f.pose.contacts[k]=copy(f.pose.joints[k]);delete f.support;}
 const definitions=[['turn-knee-study','转身—沉膝—提膝落步',9,10.8],['turn-step-study','收臂转向—展臂侧步',10.8,13.4]];
 const assets=definitions.map(([slug,name,start,end])=>{const selected=frames.filter(f=>f.time>=start-9-1e-8&&f.time<=end-9+1e-8).map(f=>({time:Math.round((f.time-(start-9))*1000)/1000,pose:copy(f.pose)})),a=F.create();Object.assign(a,{assetId:'ref_qin2025_'+slug,assetVersion:1,name:'秦·细拆试作 '+name,duration:Math.round((end-start)*1000)/1000,frames:selected,source:'source-timed-manual-motion-study-not-motion-capture',provenance:{...V.source,start,end,status:'source-timed-reconstruction-attempt',observed:'0.1秒采样人工观察，动作顺序与事件时刻细拆；空间参数为显式推断。',adaptation:'连续全身转向、提膝/下沉/前倾及非匀速局部位移；米制距离和深度未标定。',reviewed:false,limitations:['非运动捕捉，未经专业审核；不是完整还原','左右腿遮挡、支撑脚、深度与连续角度仍为推断','无真实脚尖/脊柱/接触面；不能自动判断FIG难度或扣分']},motionStudy:{schemaVersion:1,clock:'source-seconds',rootSpace:'shared-local-origin-for-both-phrases',observations:copy(observations.filter(o=>o.sourceTime>=start&&o.sourceTime<=end)),metricDistanceMeasured:false}});F.validate(a);return a;});
 const API={observations:copy(observations),assets,get(id,version=1){return copy(assets.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMotionStudy=API;
})(typeof window==='object'?window:globalThis);
