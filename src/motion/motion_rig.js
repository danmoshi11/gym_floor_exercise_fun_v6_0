/* Canonical schematic rig, constrained two-link editing, versioned user keyframes. */
(function(root){
 'use strict';const floorAPI=()=>typeof module==='object'&&module.exports?require('./floor_motion.js'):root.FloorMotion;
 const copy=x=>JSON.parse(JSON.stringify(x)),add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),norm=a=>Math.hypot(...a),unit=a=>norm(a)>1e-9?mul(a,1/norm(a)):[1,0,0],mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const limbs=[['hipL','kneeL','footL',150],['hipR','kneeR','footR',150],['shoulderL','elbowL','handL',155],['shoulderR','elbowR','handR',155]];
 const rest={hip:[0,1.05,0],neck:[0,1.55,0],head:[0,1.82,0]};
 for(const [k,s]of [['L',1],['R',-1]])Object.assign(rest,{['hip'+k]:[0,1.05,.12*s],['knee'+k]:[0,.55,.12*s],['foot'+k]:[.05,.05,.12*s],['shoulder'+k]:[0,1.5,.2*s],['elbow'+k]:[0,1.2,.48*s],['hand'+k]:[0,.95,.62*s]});
 const edges=[['hip','neck'],['neck','head']];for(const k of ['L','R'])edges.push(['hip','hip'+k],['hip'+k,'knee'+k],['knee'+k,'foot'+k],['neck','shoulder'+k],['shoulder'+k,'elbow'+k],['elbow'+k,'hand'+k]);
 const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 function ik(a,b,c,target,pole=b,maxFlex=155){
  const l1=norm(sub(b,a)),l2=norm(sub(c,b));if(l1<1e-5||l2<1e-5)throw Error('骨段长度无效。');
  const axis=unit(sub(target,a)),minimum=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(maxFlex*Math.PI/180));
  const dist=clamp(norm(sub(target,a)),minimum+1e-7,l1+l2-1e-7),end=add(a,mul(axis,dist)),x=(l1*l1-l2*l2+dist*dist)/(2*dist),height=Math.sqrt(Math.max(0,l1*l1-x*x));
  let side=sub(sub(pole,a),mul(axis,dot(sub(pole,a),axis)));if(norm(side)<1e-6)side=sub([1,0,0],mul(axis,axis[0]));if(norm(side)<1e-6)side=sub([0,0,1],mul(axis,axis[2]));
  const mid=add(add(a,mul(axis,x)),mul(unit(side),height));return {mid,end,clamped:norm(sub(end,target))>.003};
 }
 const torsoKeys=['lean','side','twist'];
 function angles(p){return p.torso||{lean:0,side:0,twist:0};}
 function rotate(v,a,inverse=false){const z=-a.lean,x=a.side,y=a.twist;
  const rz=(v,t)=>[v[0]*Math.cos(t)-v[1]*Math.sin(t),v[0]*Math.sin(t)+v[1]*Math.cos(t),v[2]],rx=(v,t)=>[v[0],v[1]*Math.cos(t)-v[2]*Math.sin(t),v[1]*Math.sin(t)+v[2]*Math.cos(t)],ry=(v,t)=>[v[0]*Math.cos(t)-v[2]*Math.sin(t),v[1],v[0]*Math.sin(t)+v[2]*Math.cos(t)];
  return inverse?rz(rx(ry(v,-y),-x),-z):ry(rx(rz(v,z),x),y);
 }
 function checkAngles(a){if(!a||Object.keys(a).length!==3||torsoKeys.some(k=>!Number.isFinite(a[k]))||Math.abs(a.lean)>85*Math.PI/180+1e-8||Math.abs(a.side)>65*Math.PI/180+1e-8||Math.abs(a.twist)>Math.PI+1e-8)throw Error('躯干角度超出范围（前后85°、侧倾65°、朝向180°）。');}
 function orient(p,a){if(p?.orientation!=null)return floorAPI().orient(p,a);validatePose(p);checkAngles(a);const q=copy(p),old=angles(p),hip=p.joints.hip;q.torso=copy(a);for(const [k,v]of Object.entries(p.joints))q.joints[k]=add(hip,rotate(rotate(sub(v,hip),old,true),a));
  for(const [x,y,z,max]of limbs){const target=p.contacts[z]||[q.joints[z][0],Math.max(.03,q.joints[z][1]),q.joints[z][2]],r=ik(q.joints[x],q.joints[y],q.joints[z],target,q.joints[y],max);if(p.contacts[z]&&r.clamped)throw Error('当前躯干角度无法保持支点，请调整高度或解除支点。');q.joints[y]=r.mid;q.joints[z]=r.end;}
  validatePose(q);return q;
 }
 function upgrade(asset){validate(asset);if(asset.schemaVersion>=2)return copy(asset);const q=copy(asset);q.schemaVersion=2;q.rigId='schematic-15-v2';for(const f of q.frames)f.pose.torso={lean:0,side:0,twist:0};return q;}
 function pose(){return {joints:copy(rest),contacts:{}};}
 function validatePose(p){if(p?.orientation!=null)return floorAPI().validatePose(p);
  if(!p||!p.joints||!p.contacts||Array.isArray(p.contacts))throw Error('造型数据缺失。');
  if(Object.keys(p.joints).length!==15||Object.keys(rest).some(k=>!vector(p.joints[k])||p.joints[k].some(n=>Math.abs(n)>4)))throw Error('关节必须为15个有限坐标。');
  if(p.joints.hip[1]<.28||p.joints.hip[1]>1.5)throw Error('髋高度超出编辑范围。');
  for(const [a,b]of edges)if(Math.abs(norm(sub(p.joints[a],p.joints[b]))-norm(sub(rest[a],rest[b])))>.002)throw Error('骨长发生变化，请使用约束编辑。');
  const a=angles(p);checkAngles(a);for(const k of ['neck','head','hipL','hipR','shoulderL','shoulderR'])if(norm(sub(sub(p.joints[k],p.joints.hip),rotate(sub(rest[k],rest.hip),a)))>.002)throw Error('躯干连接偏移无效。');
  if(Object.values(p.joints).some(v=>v[1]<.019))throw Error('关节穿入地面。');
  for(const [a,b,c,max]of limbs){const flex=Math.acos(clamp(dot(unit(sub(p.joints[b],p.joints[a])),unit(sub(p.joints[c],p.joints[b]))),-1,1))*180/Math.PI;if(flex>max+.1)throw Error('关节屈曲超出范围。');}
  for(const [k,v]of Object.entries(p.contacts))if(!limbs.some(l=>l[2]===k)||!vector(v)||v[1]>.08||v[1]<.019||norm(sub(p.joints[k],v))>.003)throw Error('支点必须是固定在地面的手或脚。');
  return p;
 }
 function move(p,joint,target){if(p?.orientation!=null)return floorAPI().move(p,joint,target);
  validatePose(p);if(!vector(target))throw Error('目标坐标无效。');const q=copy(p),limb=limbs.find(l=>l[1]===joint||l[2]===joint);if(!limb)throw Error('请拖动手脚或膝肘关节。');
  const [a,b,c,max]=limb;if(q.contacts[c]&&joint===c)throw Error('该支点已锁定，请先解除。');
  const goal=joint===b?q.joints[c]:[clamp(target[0],-2,2),Math.max(.03,target[1]),clamp(target[2],-2,2)],pole=joint===b?target:q.joints[b];
  const result=ik(q.joints[a],q.joints[b],q.joints[c],goal,pole,max);q.joints[b]=result.mid;q.joints[c]=result.end;
  if(q.contacts[c]&&norm(sub(q.joints[c],q.contacts[c]))>.003)throw Error('这个位置无法保持锁定支点。');validatePose(q);return q;
 }
 function height(p,y){if(p?.orientation!=null)return floorAPI().height(p,y);validatePose(p);if(!Number.isFinite(y)||y<.28||y>1.5)throw Error('髋高度应在0.28—1.50米。');const q=copy(p),dy=y-p.joints.hip[1];for(const v of Object.values(q.joints))v[1]+=dy;
  for(const [a,b,c,max]of limbs){const target=p.contacts[c]||[q.joints[c][0],Math.max(.03,q.joints[c][1]),q.joints[c][2]],r=ik(q.joints[a],q.joints[b],q.joints[c],target,q.joints[b],max);q.joints[b]=r.mid;q.joints[c]=r.end;if(p.contacts[c]&&r.clamped)throw Error('当前高度无法保持支点，请降低幅度或解除支点。');}
  validatePose(q);return q;
 }
 function translate(p,delta){if(p?.orientation!=null)return floorAPI().translate(p,delta);validatePose(p);if(!vector(delta))throw Error('髋部位移无效。');const q=copy(p);for(const v of Object.values(q.joints))for(let i=0;i<3;i++)v[i]+=delta[i];
  for(const [a,b,c,max]of limbs){const target=p.contacts[c]||[q.joints[c][0],Math.max(.03,q.joints[c][1]),q.joints[c][2]],r=ik(q.joints[a],q.joints[b],q.joints[c],target,q.joints[b],max);if(p.contacts[c]&&r.clamped)throw Error('髋部位移无法保持锁定支点。');q.joints[b]=r.mid;q.joints[c]=r.end;}validatePose(q);return q;
 }
 function targetFor(asset,index){return asset.endpointTargets?.find(t=>t.edge===(index===0?'start':index===asset.frames.length-1?'end':null))||null;}
 function endpointReport(asset,index,joint){const target=targetFor(asset,index);if(!target)return null;const p=asset.frames[index].pose,errors=Object.keys(rest).map(k=>({joint:k,error:norm(sub(p.joints[k],target.joints[k]))})),selected=errors.find(e=>e.joint===joint),limb=limbs.find(l=>l[2]===joint);let reachable=null;
  if(limb){const [a,b,c,max]=limb,l1=norm(sub(p.joints[b],p.joints[a])),l2=norm(sub(p.joints[c],p.joints[b])),d=norm(sub(target.joints[c],p.joints[a])),min=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(max*Math.PI/180));reachable=d<=l1+l2+.003&&d>=min-.003;}return {max:Math.max(...errors.map(e=>e.error)),mean:errors.reduce((n,e)=>n+e.error,0)/errors.length,selected: selected?.error??null,reachable,errors,sourceInstanceId:target.sourceInstanceId};
 }
 function contact(p,joint,on){if(p?.orientation!=null)return floorAPI().contact(p,joint,on);validatePose(p);const q=copy(p);if(!limbs.some(l=>l[2]===joint))throw Error('仅支持手脚支点。');if(!on){delete q.contacts[joint];return q;}const target=[q.joints[joint][0],.05,q.joints[joint][2]],limb=limbs.find(l=>l[2]===joint),[a,b,c,max]=limb,r=ik(q.joints[a],q.joints[b],q.joints[c],target,q.joints[b],max);if(r.clamped)throw Error('手脚无法到达地面；请先调整髋高度或造型。');q.joints[b]=r.mid;q.joints[c]=r.end;q.contacts[joint]=copy(r.end);validatePose(q);return q;}
 function validate(asset){if(asset?.schemaVersion===4)return floorAPI().validate(asset);
  if(!asset||asset.format!=='gymchoreo/custom-motion'||!((asset.schemaVersion===1&&asset.rigId==='schematic-15-v1')||(asset.schemaVersion===2&&asset.rigId==='schematic-15-v2')||(asset.schemaVersion===3&&asset.rigId==='schematic-15-travel-v1'))||asset.nonScoring!==true)throw Error('自定义动作格式或骨架版本不受支持。');
  if(typeof asset.assetId!=='string'||!asset.assetId||asset.assetId.length>120||!Number.isSafeInteger(asset.assetVersion)||asset.assetVersion<1||typeof asset.name!=='string'||!asset.name.trim()||asset.name.length>120||!Number.isFinite(asset.duration)||asset.duration<.3||asset.duration>120||!Array.isArray(asset.frames)||asset.frames.length<2||asset.frames.length>32)throw Error('自定义动作身份、时长或关键帧无效。');
  if(asset.endpointTargets!=null){if(!Array.isArray(asset.endpointTargets)||asset.endpointTargets.length>2)throw Error('首尾参考结构无效。');const seen=new Set();for(const t of asset.endpointTargets){if(!t||!['start','end'].includes(t.edge)||seen.has(t.edge)||!t.joints||Object.keys(t.joints).length!==15||Object.keys(rest).some(k=>!vector(t.joints[k])||t.joints[k].some(n=>Math.abs(n)>20))||typeof t.sourceInstanceId!=='string'||t.sourceInstanceId.length>250)throw Error('首尾参考坐标或来源无效。');seen.add(t.edge);}}
  if(asset.schemaVersion===3){const t=asset.travel;if(t?.style!=null&&!['soft','prance','cross'].includes(t.style))throw Error('走步类型不支持。');if(!t||t.schemaVersion!==1||t.planner!=='mid-stance-v1'||!Number.isFinite(t.referenceDistance)||t.referenceDistance<.2||t.referenceDistance>12||!Number.isFinite(t.swingHeight)||t.swingHeight<.04||t.swingHeight>.35||!Number.isFinite(t.maxStride)||t.maxStride<.4||t.maxStride>1.8)throw Error('沿线动作规划参数无效。');for(const f of asset.frames){if(Math.hypot(f.pose.joints.hip[0],f.pose.joints.hip[2])>.002||f.pose.contacts.handL||f.pose.contacts.handR)throw Error('沿线走步的髋水平位置由路线控制，且不支持手部地面支点。');}for(const foot of ['footL','footR'])if(!asset.frames.some(f=>f.pose.contacts[foot]))throw Error('沿线走步两脚都需要明确的支撑时段。');}
  let last=-1;for(const f of asset.frames){if(!Number.isFinite(f.time)||f.time<=last||f.time<0||f.time>asset.duration)throw Error('关键帧时间必须递增。');validatePose(f.pose);if(asset.schemaVersion===1&&torsoKeys.some(k=>Math.abs(angles(f.pose)[k])>1e-8))throw Error('旧骨架不支持躯干角度，请显式升级。');if(asset.schemaVersion>=2&&!f.pose.torso)throw Error('新版关键帧缺少躯干方向。');last=f.time;}
  if(asset.frames[0].time!==0||Math.abs(last-asset.duration)>1e-7)throw Error('关键帧必须从0覆盖到动作结束。');
  for(let i=0;i<asset.frames.length-1;i++)for(const [k,v]of Object.entries(asset.frames[i].pose.contacts))if(norm(sub(v,asset.frames[i+1].pose.joints[k]))>.003)throw Error('锁定支点跨帧发生移动；请先增加解除支点的关键帧。');
  for(let i=0;i<asset.frames.length-1;i++)for(let k=1;k<16;k++)between(asset.frames[i].pose,asset.frames[i+1].pose,k/16);
  return asset;
 }
 function between(a,b,t){
  const q=pose();for(const k of Object.keys(rest))q.joints[k]=mix(a.joints[k],b.joints[k],t);
  q.contacts=copy(a.contacts);
  if(a.torso||b.torso){const aa=angles(a),bb=angles(b),delta=Math.atan2(Math.sin(bb.twist-aa.twist),Math.cos(bb.twist-aa.twist));q.torso={lean:aa.lean+(bb.lean-aa.lean)*t,side:aa.side+(bb.side-aa.side)*t,twist:Math.atan2(Math.sin(aa.twist+delta*t),Math.cos(aa.twist+delta*t))};for(const k of ['neck','head','hipL','hipR','shoulderL','shoulderR'])q.joints[k]=add(q.joints.hip,rotate(sub(rest[k],rest.hip),q.torso));}
  for(const [x,y,z,max]of limbs){const target=a.contacts[z]||q.joints[z],offset=sub(q.joints[x],a.joints[x]),r=ik(q.joints[x],add(a.joints[y],offset),add(a.joints[z],offset),target,q.joints[y],max);q.joints[y]=r.mid;q.joints[z]=r.end;}
  validatePose(q);return q;
 }
 function sample(asset,u,position={x:0,z:0,heading:0},settings={}){if(asset?.schemaVersion===4)return floorAPI().sample(asset,u,position,settings);
  if(!Number.isFinite(u))throw Error('动作预览时间无效。');const time=clamp(u,0,1)*asset.duration,frames=asset.frames;let p;
  if(time>=asset.duration)p=copy(frames.at(-1).pose);else{const i=Math.max(0,frames.findIndex((f,i)=>frames[i+1]&&time>=f.time&&time<frames[i+1].time)),a=frames[i],b=frames[i+1];p=between(a.pose,b.pose,(time-a.time)/(b.time-a.time));}
  const yaw=position.heading+(settings.headingOffset||0),mirror=settings.mirror?-1:1,joints={};for(const [k,v]of Object.entries(p.joints)){const z=v[2]*mirror;joints[k]=[position.x+v[0]*Math.cos(yaw)-z*Math.sin(yaw),v[1],position.z+v[0]*Math.sin(yaw)+z*Math.cos(yaw)];}
  const contactWorld={};for(const [k,v]of Object.entries(p.contacts)){const z=v[2]*mirror;contactWorld[k]=[position.x+v[0]*Math.cos(yaw)-z*Math.sin(yaw),v[1],position.z+v[0]*Math.sin(yaw)+z*Math.cos(yaw)];}return {joints,edges:copy(edges),...(p.torso?{torso:copy(p.torso)}:{}),contactWorld,kind:'custom-keyframes',support:!!(p.contacts.handL||p.contacts.handR),rotation:{yaw,roll:0,twist:0},contacts:copy(p.contacts)};
 }
 function create(){return {format:'gymchoreo/custom-motion',schemaVersion:1,rigId:'schematic-15-v1',assetId:'custom_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),assetVersion:1,name:'我的舞句',duration:2,nonScoring:true,source:'user-authored-keyframes-not-reviewed',frames:[{time:0,pose:pose()},{time:2,pose:pose()}]};}
 function bridge(from,to,duration=1.2,name='自定义衔接'){if(from?.schemaVersion===4||to?.schemaVersion===4)return floorAPI().bridge(from,to,duration,name);
  if(from)validate(from);if(to)validate(to);if(from?.schemaVersion===3||to?.schemaVersion===3)throw Error('沿线走步需在编排中读取实际端点，再生成固定衔接；不能直接使用原始帧。');if(!Number.isFinite(duration)||duration<.3||duration>30)throw Error('衔接时长应在0.3—30秒。');const a=from?copy(from.frames.at(-1).pose):pose(),b=to?copy(to.frames[0].pose):pose(),v2=from?.schemaVersion===2||to?.schemaVersion===2;
  if(v2){a.torso=copy(angles(a));b.torso=copy(angles(b));}const shared={};for(const [k,v]of Object.entries(a.contacts))if(b.contacts[k]&&norm(sub(v,b.contacts[k]))<.003)shared[k]=copy(v);const aa=copy(a),bb=copy(b);aa.contacts=copy(shared);bb.contacts=copy(shared);const result=create();Object.assign(result,{name:String(name).slice(0,120),duration,source:'generated-keyframe-bridge-with-explicit-contact-release-not-reviewed',frames:[{time:0,pose:a},{time:duration*.15,pose:aa},{time:duration*.85,pose:bb},{time:duration,pose:b}]});if(v2){result.schemaVersion=2;result.rigId='schematic-15-v2';}validate(result);return result;
 }
 const API={copy,pose,validatePose,move,height,contact,validate,sample,create,ik,translate,targetFor,endpointReport,angles,orient,upgrade,bridge,edges,limbs,rest,math:{add,sub,mul,dot,norm,unit,mix,clamp}};
 if(typeof module==='object'&&module.exports)module.exports=API;else root.MotionRig=API;
})(typeof window==='object'?window:globalThis);
