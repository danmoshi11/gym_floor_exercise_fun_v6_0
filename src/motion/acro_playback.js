/* Opt-in library rendering profile. Same skill IDs/counts; one canonical rig.
   Procedural phase geometry, not source motion capture or a dynamics solver. */
(function(root){'use strict';
const node=typeof module==='object'&&module.exports,R=node?require('./motion_rig'):root.MotionRig,F=node?require('./floor_motion'):root.FloorMotion,{add,sub,mul,norm,unit,mix}=R.math;
const id='canonical-acro-v1',supported=['3.106','3.107','4.101-tuck','5.402-pike','5.301-720'],clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},TAU=Math.PI*2;
function validate(value,skillId){if(value==null)return null;if(!value||value.id!==id||value.version!==1||!supported.includes(skillId))throw Error('统一技巧骨架版本或动作编号不支持。');if(value.landing!=null&&(value.landing!=='front-stepout'||skillId!=='4.101-tuck'))throw Error('该落地设置只支持前团分腿落代表。');if(value.entryPose!=null){F.validatePose(value.entryPose);if(Math.hypot(value.entryPose.joints.hip[0],value.entryPose.joints.hip[2])>1e-7)throw Error('技巧入口姿态必须以髋为局部原点。');}return R.copy(value);}
function point(points,u){const lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.z-points[i].z)),total=lengths.reduce((a,b)=>a+b,0);let d=clamp(u)*total;for(let i=0;i<lengths.length;i++){if(!lengths[i])continue;if(d<=lengths[i]+1e-8){const a=points[i],b=points[i+1],f=clamp(d/lengths[i]);return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,heading:Math.atan2(b.z-a.z,b.x-a.x)};}d-=lengths[i];}const i=lengths.findLastIndex(n=>n>0);return{...points.at(-1),heading:i<0?0:Math.atan2(points[i+1].z-points[i].z,points[i+1].x-points[i].x)};}
function position(s,u){const c=s.event.acroContext;return point(c.points,c.pathStart+(c.pathEnd-c.pathStart)*clamp(u));}
function raw(asset,u,profile){const phase=smooth(u),ro=asset.kind==='roundoff',spring=asset.kind==='handspring',salto=asset.kind==='salto',land=salto?smooth((u-.86)/.14):0;
 const entryUp=profile.entryPose?F.rotate([0,1,0],profile.entryPose.orientation):[0,1,0],startLean=ro?Math.atan2(entryUp[0],entryUp[1]):0;
 const roll=ro?startLean+(TAU-startLean)*phase:spring?-TAU*phase:(asset.direction||-1)*TAU*(asset.rotations||1)*phase,twist=salto?(asset.twists||0)*TAU*phase:0,yaw=ro?Math.PI*phase:0,
 orientation=F.multiply(F.rotation({twist:yaw,lean:roll+.38*land}),F.axisAngle('y',-twist)),p=F.skeleton([0,0,0],orientation),fold=salto?Math.sin(Math.PI*phase)**1.25:0;
 for(const [s,sign]of [['L',1],['R',-1]]){
  const hip=p.joints['hip'+s],shoulder=p.joints['shoulder'+s],toWorld=v=>F.rotate(v,orientation),tuck=asset.shape==='tuck',pike=asset.shape==='pike',h=salto?((tuck?1.9:pike?1.65:0)*fold+.10+(profile.landing==='front-stepout'?(s==='L'?.35:-.60):.60)*land):.10,knee=salto?(tuck?2.3*fold:.20)+(profile.landing==='front-stepout'?(s==='L'?.35:.65):1.20)*land:.20,
  split=ro?.58*Math.sin(Math.PI*phase)*Math.sin(Math.PI*clamp(phase/.72))*sign:0,
  leg1=[Math.sin(h+split),-Math.cos(h+split),0],leg2=[Math.sin(h+split-knee),-Math.cos(h+split-knee),0];
  p.joints['knee'+s]=add(hip,toWorld(mul(leg1,.5)));p.joints['foot'+s]=add(p.joints['knee'+s],toWorld(mul(leg2,norm(sub(R.rest.footL,R.rest.kneeL)))));
  const angle=salto?(.08+(tuck||pike?1.65:1.4)*fold+1.40*land):.08,elbow=salto?.08+.35*fold+.15*land:.08,lateral=.035,
  arm=a=>[Math.sin(a)*Math.cos(lateral),Math.cos(a)*Math.cos(lateral),sign*Math.sin(lateral)];
  p.joints['elbow'+s]=add(shoulder,toWorld(mul(arm(angle),norm(sub(R.rest.elbowL,R.rest.shoulderL)))));p.joints['hand'+s]=add(p.joints['elbow'+s],toWorld(mul(arm(angle+elbow),norm(sub(R.rest.handL,R.rest.elbowL)))));
 }
 const lift=salto?(asset.rotations===2?1.0:.85)*Math.sin(Math.PI*phase):.06*Math.sin(Math.PI*phase)**2*(1-smooth((u-.26)/.12)*(1-smooth((u-.68)/.10))),dy=.05-Math.min(...Object.values(p.joints).map(v=>v[1]))+lift;
 for(const v of Object.values(p.joints))v[1]+=dy;
 return{pose:p,roll,twist,yaw,phase,stage:salto?(u<.14?'takeoff':u<.84?'flight':'landing'):u<.24?'entry':u<.66?'hand-support':'rebound'};
}
function local(asset,u,profile){const r=raw(asset,u,profile);if(profile.entryPose&&u<.16){const a=R.copy(profile.entryPose),b=r.pose;a.contacts={};b.contacts={};r.pose=F.between(a,b,smooth(u/.16));}return r;}
function pose(sample){const e=sample.event,a=e.asset,profile=e.acroPlayback;if(!profile||!supported.includes(e.skillId))throw Error('统一技巧骨架缺少有效配置。');const u=clamp(sample.progress),face=sample.position.heading+(e.facing==='reverse'?Math.PI:0),turn=F.axisAngle('y',-face),r=local(a,u,profile),p=sample.position,world=v=>{const d=F.rotate(v,turn);return[p.x+d[0],d[1],p.z+d[2]];},joints=Object.fromEntries(Object.entries(r.pose.joints).map(([k,v])=>[k,world(v)])),contacts={};
 const support=a.kind==='roundoff'||a.kind==='handspring',centre=a.kind==='roundoff'?.48:.5;
 if(support&&u>=centre-.09&&u<=centre+.09){
  const anchorPose=raw(a,centre,profile).pose,anchorPosition=position(sample,centre),ramp=smooth((u-(centre-.09))/.035)*smooth(((centre+.09)-u)/.035);
  const originalHands={L:[...joints.handL],R:[...joints.handR]};for(const v of Object.values(joints))v[1]-=.065*ramp;
  for(const s of ['L','R']){const k='hand'+s,anchorTurn=F.axisAngle('y',-(anchorPosition.heading+(e.facing==='reverse'?Math.PI:0))),v=F.rotate(anchorPose.joints[k],anchorTurn),anchor=[anchorPosition.x+v[0],.05,anchorPosition.z+v[2]],goal=mix(originalHands[s],anchor,ramp),ik=R.ik(joints['shoulder'+s],joints['elbow'+s],joints[k],goal,joints['elbow'+s],170);if(ik.clamped)throw Error('技巧手撑与路线距离不兼容，请缩短该技巧路程或调整时间分段。');joints['elbow'+s]=ik.mid;joints[k]=ik.end;if(ramp>1-1e-8)contacts[k]=anchor;
  }
 }
 if(Math.min(...Object.values(joints).map(v=>v[1]))<.019)throw Error('统一技巧关节穿地。');
 for(const s of ['L','R'])if((u===0||u===1)&&joints['foot'+s][1]<=.08)contacts['foot'+s]=R.copy(joints['foot'+s]);
 const orientation=F.multiply(turn,r.pose.orientation),forward=F.rotate([1,0,0],orientation),yaw=Math.hypot(forward[0],forward[2])>1e-8?Math.atan2(forward[2],forward[0]):face;
 return{joints,edges:R.copy(R.edges),kind:'canonical-library-acro',orientation,rotation:{yaw,roll:r.roll,twist:r.twist},contactWorld:contacts,support:Object.keys(contacts).length>0,stage:r.stage,profile:id,professionalReview:false};
}
function validateMapping(event,heading){for(let i=0;i<=100;i++){const u=i/100,p=point(event.acroContext.points,event.pathStart+(event.pathEnd-event.pathStart)*u);pose({event,position:p,progress:u});}return true;}
const API={id,supported,validate,validateMapping,pose,raw};if(node)module.exports=API;else root.AcroPlayback=API;
})(typeof window==='object'?window:globalThis);
