/* D7 representative technical keyframes. No score calculation or motion capture. */
(function(root){
 'use strict';const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);},TAU=2*Math.PI;
 const edges=[['hip','neck'],['neck','head']];for(const k of ['L','R'])edges.push(['hip','hip'+k],['hip'+k,'knee'+k],['knee'+k,'foot'+k],['neck','shoulder'+k],['shoulder'+k,'elbow'+k],['elbow'+k,'hand'+k]);
 function base(){const j={hip:[0,0,0],neck:[0,.48,0],head:[0,.73,0]};for(const [side,k]of [[-1,'L'],[1,'R']]){j['hip'+k]=[0,0,side*.125];j['knee'+k]=[0,-.44,side*.125];j['foot'+k]=[0,-.87,side*.125];j['shoulder'+k]=[0,.43,side*.2];j['elbow'+k]=[.08,.14,side*.24];j['hand'+k]=[.12,-.13,side*.25];}return j;}
 function leg(j,k,h,bend=0,z=0){const side=k==='L'?-1:1,hip=j['hip'+k];const direction=a=>[Math.sin(a)*Math.cos(z),-Math.cos(a)*Math.cos(z),Math.sin(z)*side];const t=direction(h),s=direction(h-bend);j['knee'+k]=hip.map((v,i)=>v+t[i]*.44);j['foot'+k]=j['knee'+k].map((v,i)=>v+s[i]*.43);}
 function mix(a,b,u){const f=smooth(u),j={};for(const k of Object.keys(a))j[k]=a[k].map((v,i)=>v+(b[k][i]-v)*f);return j;}
 function local(j,{yaw=0,roll=0,twist=0,lift=0,side=false,hipFloor=null}={}){const out={};for(const [k,v]of Object.entries(j)){const tx=v[0]*Math.cos(twist)-v[2]*Math.sin(twist),tz=v[0]*Math.sin(twist)+v[2]*Math.cos(twist),x=side?tx:tx*Math.cos(roll)+v[1]*Math.sin(roll),y=side?v[1]*Math.cos(roll)-tz*Math.sin(roll):-tx*Math.sin(roll)+v[1]*Math.cos(roll),z=side?v[1]*Math.sin(roll)+tz*Math.cos(roll):tz;out[k]=[x*Math.cos(yaw)-z*Math.sin(yaw),y,x*Math.sin(yaw)+z*Math.cos(yaw)];}const ground=.025-Math.min(...Object.values(out).map(p=>p[1])),dy=Math.max(ground,hipFloor===null?-Infinity:hipFloor-out.hip[1])+lift;for(const v of Object.values(out))v[1]+=dy;return out;}
 function plank(){const j={hip:[0,.29,0],neck:[.44,.32,0],head:[.68,.35,0]};for(const [side,k]of [[-1,'L'],[1,'R']]){j['hip'+k]=[0,.29,side*.125];j['knee'+k]=[-.43,.16,side*.125];j['foot'+k]=[-.86,.025,side*.125];j['shoulder'+k]=[.40,.31,side*.2];j['elbow'+k]=[.44,.17,side*.24];j['hand'+k]=[.45,.025,side*.25];}return j;}
 function handstand(){const j={hip:[0,1.05,0],neck:[0,.57,0],head:[0,.34,0]};for(const [side,k]of [[-1,'L'],[1,'R']]){j['hip'+k]=[0,1.05,side*.125];j['knee'+k]=[0,1.49,side*.125];j['foot'+k]=[0,1.92,side*.125];j['shoulder'+k]=[0,.62,side*.2];j['elbow'+k]=[0,.33,side*.2];j['hand'+k]=[0,.025,side*.2];}return j;}
 function jumpShape(a,q){const j=base(),s=Math.sin(Math.PI*q),bell=smooth(q/.25)*(1-smooth((q-.72)/.28)),shape=a.shape,change=-1+2*smooth((q-.08)/.28);
  for(const [side,k]of [[-1,'L'],[1,'R']]){
   let h=0,bend=0,z=0;
   if(['tour-jete','tour-ring','switch-ring','split-ring','sissone-ring','stag-ring','stag'].includes(shape)){
    const exchange=['tour-jete','tour-ring','switch-ring'].includes(shape)?change:1;h=-side*Math.PI/2*bell*exchange;
    if(k==='L'&&['stag','stag-ring'].includes(shape))bend=2.1*bell;
    if(shape==='sissone-ring')h-=Math.PI/4*bell;
   }
   if(shape.includes('ring')){
    if(k==='R')bend=(shape==='sissone-ring'?2.2:Math.PI*3/4)*bell;
    j.neck=[-.18*bell,.48-.05*bell,0];j.head=[-.38*bell,.73-.43*bell,0];
   }
   if(shape==='sheep'){h=-1.4*bell;bend=2.0*bell;j.neck=[-.18*bell,.48-.05*bell,0];j.head=[-.30*bell,.73-.40*bell,0];}
   if(shape==='pike')h=1.85*s;
   if(shape==='straddle-pike'){h=1.82*bell;z=.65*bell;}
   if(shape==='open-straddle'){z=Math.PI/2*bell;}
   if(shape==='switch-straddle'){h=(q<.4?side*.9*(1-smooth(q/.4)):0);z=Math.PI/2*bell;}
   if(['wolf','switch-wolf'].includes(shape)){h=1.8*bell;bend=k==='R'?2.3*bell:0;if(shape==='switch-wolf'&&q<.35)h=side*.75*(1-smooth(q/.35));}
   if(shape==='tuck'){h=2.0*s;bend=2.4*s;}
   if(shape==='cat'){const t=k==='L'?q:q-.34,peak=Math.sin(Math.PI*clamp(t/.66));h=1.95*peak;bend=2.2*peak;}
   if(shape==='scissors'){const t=k==='L'?q:q-.18;h=1.9*smooth(t/.24)*(1-smooth((t-.62)/.20));}
   if(shape==='L-hop'&&k==='L')h=Math.PI/2;
   if(shape==='fouette'&&k==='L')h=Math.PI/2-(Math.PI/2+1.85)*smooth((q-.35)/.4);
   leg(j,k,h,bend,z);
   if(a.takeoff==='one-leg'&&!['L-hop','fouette'].includes(shape)){
    const entry=(k==='L'?.24:-.12)*(1-smooth(q/.16));j['knee'+k][0]+=.44*Math.sin(entry);j['foot'+k][0]+=.87*Math.sin(entry);
   }
   if(a.landing==='one-leg'){
    const exit=(k==='L'?.35:-.10)*smooth((q-.84)/.16);j['knee'+k][0]+=.44*Math.sin(exit);j['foot'+k][0]+=.87*Math.sin(exit);
   }
   j['elbow'+k]=[.08,.40+.26*s,side*(.24+.10*s)];j['hand'+k]=[.16,.40+.52*s,side*(.28+.10*s)];
   if(shape.includes('ring')||shape==='sheep'){j['elbow'+k]=[.08-.20*bell,.40+.08*bell,side*(.24+.10*bell)];j['hand'+k]=[.16-.41*bell,.40+.16*bell,side*(.28+.17*bell)];}
  }return j;
 }
 function leap(a,q,yaw){const prone=a.landing==='front-support',flight=prone?clamp(q/.78):q,j=jumpShape(a,flight),twist=(a.twists||0)*TAU*flight;
  const roll=a.shape==='horizontal-hop'?Math.PI/2*smooth(q/.18):prone?Math.PI/2*smooth((q-.53)/.25):0;
  const horizontal=a.shape==='horizontal-hop',actualYaw=horizontal?yaw+twist:yaw,actualTwist=horizontal?0:twist;
  const height=.6*Math.sin(Math.PI*flight),p=local(j,{yaw:actualYaw,twist:actualTwist,roll,lift:height,hipFloor:.895});
  if(prone&&q>=.78){const supportPose=plank();if(a.supportLegs==='straddle')for(const [side,k]of [[-1,'L'],[1,'R']]){supportPose['knee'+k][2]=side*.3;supportPose['foot'+k][2]=side*.5;}const target=local(supportPose,{yaw:yaw+(a.twists||0)*TAU});return {joints:mix(p,target,(q-.78)/.10),rotation:{yaw:actualYaw,twist:actualTwist,roll},support:q>=.88,stage:q>=.88?'front-support':'landing'};}
  return {joints:p,rotation:{yaw:actualYaw,twist:actualTwist,roll},support:false,stage:prone?'flight-to-support':'jump'};
 }
 function stand(){return local(base());}
 function entryHandstand(a,q){const h=handstand(),s=stand();if(a.entry==='kick'){
   const lunge=structured(s);lunge.neck=[.40,.75,0];lunge.head=[.63,.77,0];for(const k of ['L','R']){lunge['shoulder'+k]=[.35,.70,k==='L'?-.2:.2];lunge['elbow'+k]=[.55,.35,k==='L'?-.2:.2];lunge['hand'+k]=[.75,.025,k==='L'?-.2:.2];}lunge.footL=[-.4,.35,-.125];lunge.kneeL=[-.2,.60,-.125];return q<.5?mix(s,lunge,q*2):mix(lunge,h,(q-.5)*2);
  }
  const j=base(),f=Math.sin(Math.PI*q);for(const k of ['L','R'])leg(j,k,a.entry==='back-roll'?2.0*f:-(k==='L'?1.0:1.6)*f,a.entry==='back-roll'?2.3*f:0);
  j.neck[0]-=.12*f;j.head[0]-=.22*f;for(const k of ['L','R']){j['elbow'+k]=[0,.72,k==='L'?-.2:.2];j['hand'+k]=[0,1.02,k==='L'?-.2:.2];}
  const rotated=local(j,{roll:-Math.PI*q,lift:a.entry==='walkover'?.08*f:0});return q<.72?rotated:mix(rotated,h,(q-.72)/.28);
 }
 function structured(j){return Object.fromEntries(Object.entries(j).map(([k,v])=>[k,[...v]]));}
 function supportSequence(a,q,yaw){
  if(a.shape==='handstand'){
   const turn=smooth((q-.38)/.34)*(a.turns||0)*TAU;let j,stage;
   if(q<.38){j=entryHandstand(a,q/.38);stage=a.entry+'-entry';}
   else if(q<=.75){j=handstand();stage='handstand-turn';}
   else {j=mix(handstand(),stand(),(q-.75)/.25);stage='return-to-stand';}
   return {joints:local(j,{yaw:yaw+turn}),rotation:{yaw:yaw+turn,roll:0,twist:0},support:q>=.38&&q<=.75,stage};
  }
  if(a.shape==='hecht-roll'){
   const j=base(),t=smooth((q-.25)/.55),fold=Math.sin(Math.PI*t);for(const k of ['L','R']){leg(j,k,2.0*fold,2.4*fold);j['elbow'+k]=[.08,.72,k==='L'?-.2:.2];j['hand'+k]=[.10,1.02,k==='L'?-.2:.2];}
   const roll=q<.25?Math.PI/2*smooth(q/.25):Math.PI/2+(TAU-Math.PI/2)*t,p=local(j,{yaw,roll,lift:q<.25?.32*Math.sin(Math.PI*q/.25):.04*fold});
   return {joints:q>.85?mix(p,local(base(),{yaw}),(q-.85)/.15):p,rotation:{yaw,roll,twist:0},support:q>.35&&q<.73,stage:q<.25?'hecht-flight':q<.85?'forward-roll':'stand-return'};
  }
  if(a.shape==='twisting-support'){
   const j=base(),r=smooth((q-.18)/.72),roll=a.direction*TAU*r,twist=((a.preTwists||0)*smooth(q/.25)+(a.postTwists||0)*smooth((q-.68)/.32))*TAU;
   for(const k of ['L','R']){j['elbow'+k]=[.02,.72,k==='L'?-.2:.2];j['hand'+k]=[.04,1.02,k==='L'?-.2:.2];}
   const contact=r>=.43&&r<=.57,lift=contact?0:.1*Math.sin(Math.PI*r)**2;
   return {joints:local(j,{yaw,roll,twist,lift}),rotation:{yaw,roll,twist},support:contact,stage:q<.25?'pre-support-turn':q<.68?'hand-support':'post-support-turn'};
  }
  // Tsavdaridou: explicitly staged original preset, not a solved acrobatic trajectory.
  const first=smooth(q/.18)*Math.PI/2,last=smooth((q-.75)/.25)*Math.PI/2,sidePhase=clamp((q-.18)/.57),j=base();for(const [side,k]of [[-1,'L'],[1,'R']])leg(j,k,0,0,Math.PI/2*Math.sin(Math.PI*sidePhase));
  const roll=TAU*sidePhase,p=local(j,{yaw:yaw+first+last,roll,side:true,lift:.5*Math.sin(Math.PI*sidePhase)}),target=local(plank(),{yaw:yaw+Math.PI});
  return {joints:q>.78?mix(p,target,(q-.78)/.15):p,rotation:{yaw:yaw+first+last,roll,twist:0},support:q>=.93,stage:q<.18?'quarter-entry':q<.75?'aerial-cartwheel':q<.93?'quarter-to-support':'front-support'};
 }
 function pose(sample){const a=sample.event.asset,q=clamp((sample.progress-.06)/.88),p=sample.position,yaw=p.heading+(sample.event.facing==='reverse'?Math.PI:0),result=a.kind==='leap'?leap(a,q,yaw):supportSequence(a,q,yaw);for(const v of Object.values(result.joints)){v[0]+=p.x;v[2]+=p.z;}return {...result,edges,kind:a.kind};}
 const API={pose,plank,handstand};if(typeof module==='object'&&module.exports)module.exports=API;else root.TechnicalPoses=API;
})(typeof window==='object'?window:globalThis);
