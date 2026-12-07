/* D17: the next source-observed dance phrases. Existing D16 assets are immutable.
   Coordinates, anatomical side under occlusion and support mechanics remain inferred. */
(function(root){
 'use strict';
 const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion.js"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig.js"):root.MotionRig,V=node?require("../../../src/motion/reference_motion_assets.js"):root.ReferenceMotionAssets,D=node?require('./qin_motion_study.js'):root.QinMotionStudy;
 const copy=R.copy,rad=x=>x*Math.PI/180;
 const arm={low:[[-.05,-.06,.42],[-.05,-.06,-.42]],wide:[[.02,.48,.89],[.02,.48,-.89]],high:[[.02,1,.60],[.02,1,-.60]],up:[[.02,1.14,.18],[.02,1.14,-.18]],circle:[[.06,1.06,.29],[.06,1.06,-.29]],front:[[.57,.46,.25],[.57,.46,-.25]],gather:[[.40,.67,.25],[.40,.67,-.25]],asym:[[.02,1.14,.18],[.02,.70,-.81]],reach:[[.66,.48,.20],[.05,.65,-.55]],waist:[[.03,.10,.28],[.03,.10,-.28]],bentOpen:[[.08,.79,.65],[.08,.79,-.65]],back:[[-.40,.45,.5],[-.40,.45,-.5]],archOpen:[[.15,.6,.70],[-.45,.25,-.45]],backKickArms:[[-.04,1.04,.20],[.45,.70,-.25]],sweep:[[-.25,.05,.38],[-.25,.05,-.38]]};
 const foot={lungeR:[[-.24,.05,.16],[.35,.05,-.16]],close:[[.035,.05,.12],[.015,.05,-.12]],open:[[.25,.05,.18],[-.24,.05,-.18]],pointL:[[.40,.07,.12],[0,.05,-.12]],pointR:[[0,.05,.12],[.40,.07,-.12]],liftL:[[-.10,.35,.12],[0,.05,-.12]],liftR:[[0,.05,.12],[-.10,.30,-.12]],sideL:[[.04,.08,.43],[0,.05,-.12]],sideR:[[0,.05,.12],[.04,.08,-.43]],backKickL:[[-.40,1.55,.12],[0,.05,-.12]],backLiftL:[[-.35,.40,.12],[0,.05,-.12]],backPointL:[[-.40,.08,.12],[0,.05,-.12]],kickR:[[0,.05,.12],[.80,1.30,-.12]],float:[[.03,.16,.13],[.02,.16,-.13]]};
 // source time, continuous facing, inferred root X/Z and hip height, arms, feet,
 // candidate support, lean angle, visible observation. No regular-frame padding.
 const blocks=[[
 [13.4,-360,-.42,-.10,.83,'low','close','R',0,'接续上一段：侧身屈膝，双臂低位'],
 [13.6,-370,-.43,-.10,.91,'wide','liftL','R',0,'抬起游离膝，双臂由低向两侧打开'],
 [13.8,-375,-.43,-.10,.97,'high','pointL','R',0,'游离脚向前点出，双臂快速上举'],
 [14.0,-375,-.43,-.10,.88,'front','close','R',8,'双臂在头前回收，屈膝下沉'],
 [14.1,-375,-.43,-.10,.83,'gather','close','R',8,'膝部继续屈曲，双手从面前下降'],
 [14.3,-370,-.44,-.10,.81,'low','close','R',0,'低位停顿附近，双臂落至体侧'],
 [14.4,-365,-.44,-.10,.87,'wide','close','R',0,'第二次摆臂向外上方启动'],
 [14.6,-365,-.44,-.10,.94,'up','close','R',-6,'双臂高举，躯干轻微后展'],
 [14.8,-365,-.44,-.10,.80,'front','close','R',8,'双臂向斜前方伸出，迅速下沉'],
 [14.9,-370,-.44,-.10,.78,'asym','close','R',0,'低重心保持，双臂分成一高一前'],
 [15.0,-380,-.44,-.10,.88,'asym','open','R',0,'起身并打开站距，保持不对称手臂'],
 [15.2,-385,-.44,-.10,.94,'gather','open','L',0,'落步后屈肘收臂，换到前脚承重'],
 [15.3,-380,-.43,-.10,.94,'wide','open','L',0,'单臂从肩侧打开，游离脚准备收回'],
 [15.5,-370,-.42,-.10,.87,'low','liftR','L',0,'双臂回落，小幅提膝收脚'],
 [15.6,-365,-.42,-.10,.84,'front','close','L',0,'双臂在胸前经过，双膝再屈曲'],
 [15.8,-365,-.42,-.10,.78,'asym','close','L',-5,'一臂高举一臂前伸，第三次低位脉冲'],
 [16.0,-365,-.42,-.10,.79,'reach','close','L',0,'低重心向前送臂，后臂打开'],
 [16.1,-360,-.42,-.10,.81,'gather','close','L',0,'屈肘收臂，准备结束舞句'],
 [16.2,-355,-.41,-.10,.84,'low','close','L',0,'双臂向下，身体准备转入助跑'],
 [16.4,-350,-.39,-.10,.88,'front','pointR','L',5,'迈出助跑前第一步；本资产到此结束']
 ],[
 [21.2,110,0,0,.91,'low','close','R',0,'技巧落地后的起身收脚，双臂从低位开始'],
 [21.4,110,-.05,.02,.95,'front','pointL','R',0,'交叉迈步，双臂从身前收合'],
 [21.5,100,-.08,.02,1.05,'gather','float','',0,'双脚短暂离地，双臂向上收起；轻弹跳未作难度认定'],
 [21.6,95,-.10,.02,.99,'up','close','L',0,'足部回落，双臂上举'],
 [21.8,90,-.10,.02,.98,'bentOpen','sideL','R',0,'游离腿向侧点出，双臂屈肘外开'],
 [22.0,120,-.18,.02,.92,'bentOpen','open','L',0,'侧步落下，重心移向另一侧'],
 [22.1,150,-.23,.02,.96,'circle','liftR','L',0,'收腿转向，双臂回到头顶附近'],
 [22.2,175,-.28,.02,.97,'up','close','L',0,'向上伸展并继续转到侧面'],
 [22.4,180,-.32,.02,.96,'up','close','L',-5,'侧身高位伸展，脚步收近'],
 [22.5,180,-.38,.02,.94,'circle','pointR','L',-12,'前脚迈出，头胸开始向后上方打开'],
 [22.6,180,-.46,.02,.94,'archOpen','lungeR','R',-23,'前后脚分开，胸部后展，双臂向后打开'],
 [22.7,180,-.50,.02,.92,'archOpen','lungeR','R',-25,'后展最大附近，后腿随后准备收回'],
 [22.8,180,-.53,.02,.94,'sweep','liftL','R',-18,'双臂下扫，后腿屈膝收近'],
 [22.9,180,-.55,.02,.97,'low','liftL','R',-7,'身体回正，游离脚从后方回收'],
 [23.0,180,-.58,.02,.98,'wide','close','R',0,'双臂向体侧打开，重新站起'],
 [23.2,175,-.66,.02,.99,'back','pointL','R',0,'迈小步，双臂向后侧展开'],
 [23.4,175,-.78,.02,.98,'gather','open','L',0,'前脚落地，双臂回到身前'],
 [23.6,180,-.84,.02,.98,'front','close','L',0,'脚步收近，双臂前平举'],
 [23.7,180,-.86,.02,1.08,'front','float','',0,'短暂轻弹起，双臂仍在胸前；不自动计分'],
 [23.8,180,-.88,.02,1.01,'gather','close','R',0,'双足落回，屈肘收臂'],
 [24.0,180,-.94,.02,.88,'front','open','R',0,'迈出前脚并下沉，开始下一舞句']
 ],[
 [24.0,180,-.94,.02,.88,'front','open','R',0,'接续前脚下沉与胸前收臂'],
 [24.2,180,-.98,.02,.82,'low','close','R',0,'双膝下沉，后脚向内收，双臂下落'],
 [24.3,180,-.98,.02,.85,'wide','close','R',0,'双臂向外启动，身体开始回升'],
 [24.5,175,-.98,.02,.94,'high','close','R',0,'双臂快速上举，站立拉高'],
 [24.6,165,-.98,.02,.93,'back','close','R',0,'手臂绕向后侧，身体轻微转向'],
 [24.8,150,-.98,.02,.83,'low','close','R',0,'再度屈膝，双臂从低位经过'],
 [25.0,140,-.98,.02,.95,'gather','close','R',0,'从低位立起，双手收向胸前'],
 [25.2,180,-.98,.02,.98,'low','sideR','L',0,'游离腿侧点，双臂向外展开'],
 [25.4,240,-.98,.02,.99,'high','open','L',0,'转向背面，双臂抬至斜上方'],
 [25.6,270,-.98,.02,1.0,'up','open','L',0,'背向镜头，双臂伸直高举'],
 [25.8,270,-.98,.02,.97,'front','open','L',0,'高举后的双臂从头前下降'],
 [26.0,270,-.98,.02,.95,'waist','open','L',0,'双手靠腰，保持宽站距'],
 [26.2,270,-.98,.02,.84,'waist','open','LR',0,'保持背面，屈膝下沉'],
 [26.4,270,-.98,.02,.80,'waist','open','LR',0,'低位停顿，双手靠腰'],
 [26.6,265,-.97,.02,.85,'gather','open','R',0,'一臂收起另一臂伸出，身体回升'],
 [26.8,250,-1.05,.30,.94,'reach','sideL','R',0,'侧伸游离腿，双臂作前伸与头侧造型'],
 [27.0,230,-1.07,.18,.97,'asym','backPointL','R',0,'身体转到侧面，游离腿开始向后摆动'],
 [27.1,195,-1.13,.145,1.02,'backKickArms','backLiftL','R',0,'游离腿向后抬起并屈膝，双臂收近头侧'],
 [27.2,180,-1.16,.14,1.04,'backKickArms','backKickL','R',0,'游离腿向后屈膝摆起，脚部高于髋，支撑腿保持伸展'],
 [27.3,180,-1.16,.14,1.04,'backKickArms','backKickL','R',0,'屈膝后摆腿峰值附近，手臂靠近肩头'],
 [27.4,155,-1.21,.15,.98,'wide','backPointL','R',0,'游离腿下落，双臂打开，身体转向镜头'],
 [27.6,110,-1.08,.14,.98,'asym','open','L',0,'落脚后朝向镜头，一臂高举另一臂侧展'],
 [27.8,90,-1.12,.14,.99,'asym','pointR','L',0,'交替迈步，保持不对称展臂'],
 [27.9,90,-1.14,.14,.98,'reach','pointR','L',0,'前脚继续迈出，准备接后续绕臂行进']
 ]];
 const observations=[...new Map(blocks.flat().map(row=>[row[0],row])).values()].map(([sourceTime,facingDegrees,x,z,height,arms,feet,support,lean,observed])=>({sourceTime,observed,inferred:{facingDegrees,root:[x,z],height,arms,feet,support,lean},confidence:{timing:'manual-source-event-observation-approximately-0.05s',geometry:'authored-not-metric-calibrated',support:'inferred-point-contacts-no-toe-model',anatomicalSides:'inferred-when-crossed-or-occluded'}}));
 const groups=[blocks[0],[...blocks[1],...blocks[2].slice(1)]],groupFrames=[];
 for(let gi=0;gi<groups.length;gi++){const frames=[],anchors={};let prev=[];
  if(gi===0){const tail=D.assets.at(-1).frames.at(-1).pose;for(const [k,v]of Object.entries(tail.contacts)){anchors[k]=copy(v);prev.push(k);}}
  for(const row of groups[gi]){const [t,angle,x,z,height,hands,feet,support,lean]=row,yaw=rad(angle),place=(v,vertical=false)=>[x+v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),v[1]+(vertical?height:0),z+v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)],ends={},poles={},active=support.split('').map(s=>'foot'+s);
   for(const [i,s]of ['L','R'].entries()){const k='foot'+s,target=place(foot[feet][i]);if(active.includes(k)){if(!prev.includes(k))anchors[k]=copy(target);ends[k]=copy(anchors[k]);}else ends[k]=target;ends['hand'+s]=place(arm[hands][i],true);poles['elbow'+s]=place([.25,.55,s==='L'?.45:-.45],true);poles['knee'+s]=place([s==='L'&&feet.startsWith('back')?-.55:.45,-.4,s==='L'?.14:-.14],true);}
   let pose;try{pose=gi===0&&frames.length===0?copy(D.assets.at(-1).frames.at(-1).pose):F.make({hip:[x,height,z],orientation:F.multiply(F.axisAngle('y',-yaw),F.axisAngle('z',-rad(lean))),ends,poles});}catch(e){const sk=F.skeleton([x,height,z],F.multiply(F.axisAngle('y',-yaw),F.axisAngle('z',-rad(lean))));throw Error('Qin continuation '+t+': '+e.message+' '+JSON.stringify(R.limbs.map(([a,b,c])=>[c,R.math.norm(R.math.sub(sk.joints[a],ends[c])),R.math.norm(R.math.sub(R.rest[a],R.rest[b]))+R.math.norm(R.math.sub(R.rest[b],R.rest[c]))])));}
   pose.contacts={};frames.push({sourceTime:t,pose,active});prev=active;
  }
  for(let i=0;i<frames.length;i++){const f=frames[i],next=frames[i+1];for(const k of f.active)if(!next||R.math.norm(R.math.sub(f.pose.joints[k],next.pose.joints[k]))<.002)f.pose.contacts[k]=copy(f.pose.joints[k]);delete f.active;}groupFrames.push(frames);
 }
 const intentions=[
 {action:'近原地屈膝沉起与点脚，手臂从体侧过头顶再回到胸前',supportIntent:'主支撑脚承重，游离脚点出与收回；不持续沿线走步',accentTimes:[13.8,14.3,14.6,14.9,15.8]},
 {action:'落地收脚后轻弹、侧点步，换支撑转侧身，一步后展再收腿回正',supportIntent:'轻弹腾空明确释放支点，迈步后再换支撑；后展不是全身后倒',accentTimes:[21.5,21.8,22.2,22.7,23.7]},
 {action:'摆臂屈伸转到背面宽站距，停顿后转侧身单腿屈膝后摆，落步再展臂',supportIntent:'后摆腿时髋转到支撑脚上方，另一条腿完成摆起—峰值—回落',accentTimes:[24.5,25.6,26.4,27.3,27.6]}
 ];
 const defs=[['pulse-point-study','摆臂脉冲与前点步',13.4,16.4,0],['rebound-arch-study','轻弹交叉步与后展回收',21.2,24,1],['side-kick-study','收放臂侧步与屈膝后摆腿',24,27.9,1]];
 const assets=defs.map(([id,name,start,end,group],index)=>{const a=F.create();Object.assign(a,{assetId:'ref_qin2025_'+id,assetVersion:1,name:'秦·细拆续作 '+name,duration:+(end-start).toFixed(3),frames:groupFrames[group].filter(f=>f.sourceTime>=start&&f.sourceTime<=end).map(f=>({time:+(f.sourceTime-start).toFixed(3),pose:copy(f.pose)})),source:'source-timed-manual-continuation-study-not-motion-capture',provenance:{...V.source,start,end,status:'source-timed-reconstruction-attempt',observed:'按动作事件记录摆臂、支撑转换、下沉、轻弹、后展和踢腿，关键帧不均匀分布。',adaptation:'继续D16的15点骨架与局部根位移；真实距离/深度、遮挡左右腿、支撑与角度为推断。',reviewed:false,limitations:['未做真实米制标定或专业动作审核','非运动捕捉；脚尖、脊柱和接触面仍未建模','轻弹与踢腿不作FIG难度认定，不自动加D/E/ND']},motionStudy:{schemaVersion:1,clock:'source-seconds',intent:copy(intentions[index]),observations:copy(observations.filter(o=>o.sourceTime>=start&&o.sourceTime<=end)),rootSpace:group===0?'shared-local-origin-with-D16':'shared-local-origin-after-first-acro',metricDistanceMeasured:false,excludedSourceRanges:[[16.4,21.2]]}});F.validate(a);return a;});
 const API={assets,observations:copy(observations),get(id,version=1){return copy(assets.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMotionContinuation=API;
})(typeof window==='object'?window:globalThis);
