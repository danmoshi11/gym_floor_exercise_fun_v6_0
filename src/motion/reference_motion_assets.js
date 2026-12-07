/* Observed phrases from the user's video. Hand-authored schematic adaptations, never scoring IDs. */
(function(root){
 'use strict';const node=typeof module==='object'&&module.exports,R=node?require('./motion_rig.js'):root.MotionRig,T=node?require('./travel_motion.js'):root.TravelMotion;
 const source={fileName:'feb9d8e701e02e7844d32c2fe2097068.mp4',duration:101.517642,sha256:'3c7bf26f56a8ebef1d4472181e3fa31c6dccdcae3d80a70a192335608c8c44df',event:'2025全国体操锦标赛女子全能决赛',athlete:'秦心怡',timebase:'seconds-from-uploaded-file-start',method:'manual-frame-observation-and-authored-schematic-keyframes',reviewed:false};
 const deg=x=>x*Math.PI/180;
 function pose(o={}){let p=R.pose();p.torso={lean:0,side:0,twist:0};if(o.h)p=R.height(p,o.h);if(o.lean||o.side||o.twist)p=R.orient(p,{lean:deg(o.lean||0),side:deg(o.side||0),twist:deg(o.twist||0)});
  if(o.h&&o.h<.7)for(const [k,z]of [['L',.12],['R',-.12]])p=R.move(p,'knee'+k,[.5,.5,z]);
  for(const k of ['footL','footR','handL','handR','kneeL','kneeR'])if(o[k]){try{if(k.startsWith('foot')&&o.h<.7){const side=k.at(-1),r=R.ik(p.joints['hip'+side],p.joints['knee'+side],p.joints[k],o[k],[o[k][0]*.5,p.joints.hip[1]+.5,o[k][2]],150);p.joints['knee'+side]=r.mid;p.joints[k]=r.end;R.validatePose(p);}else p=R.move(p,k,o[k]);}catch(e){throw Error(k+': '+e.message);}}for(const k of o.contacts||[])p=R.contact(p,k,true);return p;
 }
 const defs=[
  ['opening-fan','展臂环抱',.9,4.8,'fixed','开场展开双臂、举臂收合，再打开。',[
   {handL:[.05,1,.48],handR:[.05,1,-.48]}, {side:8,handL:[.1,1.84,.5],handR:[.1,1.1,-.6]}, {handL:[.05,2.04,.18],handR:[.05,2.04,-.18]}, {handL:[.1,1.65,.72],handR:[.1,1.65,-.72]}]],
  ['point-and-gaze','前指回望',4.8,8.5,'fixed','单臂前伸、另一手靠腰；近景遮住足部。',[
   {twist:-12,handL:[.5,1.5,.1],handR:[-.1,1.02,-.22]}, {twist:15,handL:[.57,1.47,.12],handR:[-.12,1.05,-.18]}, {twist:10,side:6,handL:[.54,1.52,.14],handR:[-.1,1.03,-.2]}]],
  ['knee-and-rise','提膝沉起',8.6,13.4,'fixed','提膝、举臂、转向后屈膝沉起；全身方向变化被简化。',[
   {h:.95,handL:[.1,1.8,.4],handR:[.1,1.8,-.4]}, {h:.94,footL:[.35,.42,.18],handL:[.2,1.55,.55],handR:[.2,1.8,-.4]}, {h:.8,twist:22,handL:[.1,1.1,.6],handR:[.1,1.1,-.6]}, {h:.98,handL:[.05,1.95,.3],handR:[.05,1.95,-.3]}]],
  ['pulse-walk','碎步与双臂脉冲',13.4,16.4,'walk','小步屈膝与双臂短促开合。',[
   {handL:[.2,1.3,.4],handR:[.2,1.3,-.4]},{handL:[.35,1.15,.12],handR:[.35,1.15,-.12]},{handL:[.1,1.5,.6],handR:[.1,1.5,-.6]},{handL:[.15,1.2,.4],handR:[.15,1.2,-.4]}]],
  ['lift-and-open','上举后展',21.2,23.7,'fixed','技巧落地后举臂、上体后展，再收回。',[
   {h:.88,handL:[.1,1.2,.5],handR:[.1,1.2,-.5]},{handL:[.05,2.03,.3],handR:[.05,2.03,-.3]},{lean:-15,handL:[-.15,1.65,.65],handR:[-.15,1.65,-.65]},{handL:[.3,1.4,.4],handR:[.3,1.4,-.4]}]],
  ['side-touch','侧点地与开臂',24,27.9,'fixed','屈膝、侧伸腿、开臂；高踢腿幅度做了下调。',[
   {h:.85,handL:[.2,1.2,.4],handR:[.2,1.2,-.4]},{h:.94,footL:[.05,.05,.38],handL:[.05,1.8,.55],handR:[.05,1.8,-.55]},{h:.86,footR:[.05,.05,-.4],handL:[.15,1.4,.6],handR:[.15,1.4,-.6]},{h:.95,footL:[.3,.32,.25],handL:[.05,1.65,.7],handR:[.05,1.65,-.7]}]],
  ['ribbon-walk','交替步与绕臂',28,31.7,'walk','连续行进、双臂上举与斜向打开。',[
   {handL:[.05,1.8,.25],handR:[.05,1.8,-.25]},{twist:10,handL:[.1,1.6,.65],handR:[.1,1.15,-.45]},{twist:-10,handL:[.1,1.15,.45],handR:[.1,1.7,-.55]},{handL:[.1,1.5,.6],handR:[.1,1.5,-.6]}]],
  ['diagonal-walk','斜臂轻步',33.5,36.3,'walk','单腿转身之后轻步、斜向伸臂；不包含之前转体难度。',[
   {handL:[.2,1.2,.5],handR:[.2,1.2,-.5]},{side:7,handL:[.05,1.8,.4],handR:[.05,1.2,-.6]},{side:-5,handL:[.1,1.2,.55],handR:[.1,1.8,-.4]},{handL:[.15,1.3,.4],handR:[.15,1.3,-.4]}]],
  ['arc-and-fold','弧臂屈伸',36.4,43.8,'fixed','弓步打开、举臂成环、上体后展、双臂收合。',[
   {h:.88,footL:[.32,.05,.2],handL:[.1,1.8,.45],handR:[.1,1.2,-.55]},{h:.98,handL:[.1,1.95,.28],handR:[.1,1.95,-.28]},{h:.9,lean:-17,handL:[-.1,1.4,.65],handR:[-.1,1.4,-.65]},{h:.98,handL:[.1,1.9,.3],handR:[.1,1.9,-.3]},{h:.94,handL:[.2,1.1,.4],handR:[.2,1.1,-.4]}]],
  ['reach-step','伸展交替步',50.1,55.4,'walk','交替步伴单臂斜上伸展与双臂开合。',[
   {handL:[.3,1.4,.3],handR:[.3,1.4,-.3]},{lean:-8,handL:[.1,1.8,.4],handR:[-.1,1.15,-.55]},{handL:[.1,1.7,.5],handR:[.1,1.7,-.5]},{side:8,handL:[.1,1.9,.2],handR:[.1,1.2,-.6]}]],
  ['gather-before-leap','收步上举',55.5,58.1,'fixed','跳跃前的收步、双臂打开与上举；不含58秒后的腾空跳跃。',[
   {h:.94,handL:[.1,1.1,.55],handR:[.1,1.1,-.55]},{h:.98,lean:-10,handL:[.05,1.65,.7],handR:[.05,1.65,-.7]},{h:.88,handL:[.2,1.25,.4],handR:[.2,1.25,-.4]},{h:.98,handL:[.1,1.92,.35],handR:[.1,1.92,-.35]}]],
  ['low-side-reach','低位侧展（简化）',67.5,71.7,'fixed','由跪姿转为低侧弓步、单手近地、另一臂侧展；骨架不能锁膝，起势改为低蹲。',[
   {h:.65,handL:[.2,.9,.4],handR:[.2,.9,-.4]},{h:.48,lean:25,footL:[.05,.05,.55],footR:[.05,.05,-.38],handL:[.35,.24,.25],handR:[.1,1.1,-.6]},{h:.4,side:-12,footL:[.02,.05,.7],footR:[.1,.05,-.35],handL:[.25,.3,.18],handR:[.15,1.1,-.6]},{h:.43,footL:[.02,.05,.68],footR:[.1,.05,-.35],handL:[.2,.95,.5],handR:[.25,.8,-.5]}]],
  ['low-turn-reach','低位转向展臂（简化）',71.8,74.1,'fixed','低位侧伸腿、转向、双臂交替；只重建躯干转向，不重建臀部滑转。',[
   {h:.43,footL:[.05,.05,.62],handL:[.1,.9,.5],handR:[.1,.9,-.5]},{h:.6,twist:32,footL:[.05,.05,.55],handL:[.2,1.1,.3],handR:[.2,.65,-.5]},{h:.6,twist:-24,footR:[.05,.05,-.6],handL:[.15,.7,.5],handR:[.15,1.1,-.35]},{h:.5,footR:[.05,.05,-.5],handL:[.15,1.2,.35],handR:[.15,.8,-.5]}]],
  ['rise-and-flourish','起身小步展臂',74.7,79.8,'walk','由地面起身后的行进与手臂花饰；省略起身前的手撑坐姿。',[
   {handL:[.1,1.75,.5],handR:[.1,1.75,-.5]},{twist:12,handL:[.35,1.3,.25],handR:[.1,1.6,-.6]},{twist:-8,handL:[.1,1.55,.6],handR:[.35,1.25,-.25]},{handL:[.2,1.35,.4],handR:[.2,1.35,-.4]}]],
  ['final-lunge','弓步结束造型（简化）',95.5,97.7,'fixed','跪起后伸出一腿、弓步与手臂造型；后膝/小腿贴地无法由现有支点准确表达。',[
   {h:.58,handL:[.1,1.3,.3],handR:[.1,1.3,-.3]},{h:.48,footL:[.5,.05,.15],footR:[-.4,.05,-.15],handL:[.25,1.25,.25],handR:[.25,1.15,-.3]},{h:.44,lean:12,footL:[.55,.05,.15],footR:[-.48,.05,-.15],handL:[.4,1.12,.22],handR:[.25,.8,-.4]},{h:.44,lean:25,footL:[.55,.05,.15],footR:[-.48,.05,-.15],handL:[.4,.38,.25],handR:[.2,1.1,-.5]}]]
 ];
 const assets=defs.map(([slug,name,start,end,mode,observed,shapes],i)=>{
  let a;if(mode==='walk'){a=T.create({steps:6,duration:end-start,distance:1.8,lift:i===13?.16:.09});a.frames=a.frames.map((f,j)=>{const o=shapes[Math.min(shapes.length-1,Math.floor(j*shapes.length/a.frames.length))];let q=R.copy(f.pose);if(o.twist||o.side||o.lean){q=R.orient(q,{lean:deg(o.lean||0),side:deg(o.side||0),twist:deg(o.twist||0)});for(const foot of ['footL','footR'])if(!q.contacts[foot])q=R.move(q,foot,f.pose.joints[foot]);}for(const k of ['handL','handR'])if(o[k])q=R.move(q,k,o[k]);return {...f,pose:q};});}
  else {a=R.upgrade(R.create());a.duration=end-start;a.frames=shapes.map((o,j)=>({time:j*(end-start)/(shapes.length-1),pose:(()=>{try{return pose(o);}catch(e){throw Error(slug+' frame '+j+': '+e.message);}})()}));}
  a.assetId='ref_qin2025_'+slug;a.assetVersion=1;a.name='秦·参考 '+name;a.source='user-video-observed-schematic-adaptation-not-original-or-reviewed';a.provenance={...source,start,end,observed,adaptation:mode==='walk'?'落脚时序和1.8米参考路程为补编；非画面测量。':'15点骨架关键帧推断；局部位移/手指/表情/足尖/精确旋转省略。',status:'schematic-adaptation',limitations:['非运动捕捉，未经专业审核','不是运动员原版，不能用于自动判定难度或E扣分']};try{R.validate(a);if(a.schemaVersion===3)T.validateMapping(a);}catch(e){throw Error(slug+': '+e.message);}return a;
 });
 const API={source,assets,get(id){return R.copy(assets.find(a=>a.assetId===id)||null);}};if(node)module.exports=API;else root.ReferenceMotionAssets=API;
})(typeof window==='object'?window:globalThis);
