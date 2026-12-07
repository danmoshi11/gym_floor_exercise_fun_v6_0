/* Procedural schematic poses; replaceable by a rigged asset renderer later. */
(function(root){
  'use strict';
  const C=typeof module==='object'&&module.exports?require('./choreography_assets.js'):root.ChoreographyAssets;
  const Travel=typeof module==='object'&&module.exports?require('./travel_motion.js'):root.TravelMotion;
  const Rig=typeof module==='object'&&module.exports?require('./motion_rig.js'):root.MotionRig;
  const Camera=typeof module==='object'&&module.exports?require('./camera_track.js'):root.CameraTrack;
  const T=typeof module==='object'&&module.exports?require('./technical_poses.js'):root.TechnicalPoses;
  const Guides=typeof module==='object'&&module.exports?require('./motion_observation_guides.js'):root.MotionObservationGuides;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  function pose(sample){
    if(sample.event?.acroPlayback){const api=typeof module==='object'&&module.exports?require('./acro_playback'):root.AcroPlayback;return api.pose(sample);}
    if(sample.event?.choreo?.sourceRoute){const api=typeof module==='object'&&module.exports?require('./source_route_motion'):root.SourceRouteMotion;if(!api)throw Error('原动画沿线预演模块未加载。');return api.pose(sample.event.customMotion,sample.progress,sample.routeContext||sample.event.routeContext,sample.event.routeBinding,sample.event.choreo);}
    if(sample.event?.routeBinding){const RB=typeof module==='object'&&module.exports?require('./route_bound_motion'):root.RouteBoundMotion;return RB.pose(sample.event.customMotion,sample.progress,sample.routeContext||sample.event.routeContext,sample.event.routeBinding,sample.event.choreo||{});}
    if(sample.event?.customMotion?.schemaVersion===3)return Travel.pose(sample.event.customMotion,sample.progress,sample.travelContext||sample.event.travelContext,sample.event.choreo||{});
    if(sample.event?.customMotion)return Rig.sample(sample.event.customMotion,sample.progress,sample.position,sample.event.choreo||{});
    if(sample.event?.asset?.addedIn==='D7')return T.pose(sample);
    if(sample.event?.asset?.kind==='choreography'||sample.event?.defaultMovement)return C.pose(sample);
    const {event:e,position:p,progress:u}=sample,a=e?.asset,kind=a?.kind;
    const phase=a?clamp((u-.08)/.84):0,fold=kind==='salto'?Math.sin(Math.PI*phase):0;
    let roll=0,yaw=p.heading+((e?.facing==='reverse')?Math.PI:0),lift=0,twist=0;
    if(kind==='salto'){
      const somersaultPhase=a.arabian?clamp((phase-.18)/.82):phase;
      if(a.arabian)yaw+=Math.PI*clamp(phase/.23);
      roll=a.direction*somersaultPhase*Math.PI*2*(a.rotations||1);
      const twistProgress=a.twistPhase==='late'?clamp((phase-.58)/.42):phase;
      twist=(a.twists||0)*Math.PI*2*twistProgress;
      lift=Math.sin(Math.PI*phase)*(a.whip?.48:a.rotations===2?1.45:1.15);
      if(a.plane==='side')yaw-=Math.PI/2;
    }
    if(kind==='aerial'){roll=phase*Math.PI*2;lift=Math.sin(Math.PI*phase)*.48;if(a.plane==='side')yaw-=Math.PI/2;}
    if(kind==='leap'){twist=(a.twists||0)*Math.PI*2*phase;lift=Math.sin(Math.PI*phase)*.55;}
    if(kind==='turn')yaw+=(a.turns||1)*Math.PI*2*phase;
    if(kind==='handspring'){roll=(a.direction??-1)*phase*Math.PI*2;lift=Math.sin(Math.PI*phase)**2*.13;if(a.direction===1)lift*=clamp((Math.abs(phase-.5)-.15)/.2);}
    if(kind==='roundoff'){roll=phase*Math.PI*2;yaw+=Math.PI*phase;lift=Math.sin(Math.PI*phase)**2*.08;}
    const joints={hip:[0,0,0],neck:[0,.48,0],head:[0,.73,0]};
    for(const [side,k]of [[-1,'L'],[1,'R']]){
      const tuck=a?.shape==='tuck',pike=a?.shape==='pike',f=(tuck||pike)?fold:0;
      const hipAngle=(tuck?1.9:pike?1.65:0)*f,kneeAngle=tuck?2.3*f:0;
      joints['hip'+k]=[0,0,.125*side];
      joints['knee'+k]=[Math.sin(hipAngle)*.44,-Math.cos(hipAngle)*.44,.125*side];
      const knee=joints['knee'+k];joints['foot'+k]=[knee[0]+Math.sin(hipAngle-kneeAngle)*.43,knee[1]-Math.cos(hipAngle-kneeAngle)*.43,.125*side];
      joints['shoulder'+k]=[0,.43,.20*side];
      // Raised straight arms in the support phase give a visible hand contact.
      const raised=kind==='handspring'||kind==='roundoff',split=kind==='roundoff'?Math.sin(Math.PI*phase)*.19*side:0;
      joints['elbow'+k]=raised?[.03+split,.72,.20*side]:[.13+.20*f,.13,.23*side];
      joints['hand'+k]=raised?[.06+split,1.02,.20*side]:[.23+.22*f,-.13+.1*f,.20*side];
      if(kind==='roundoff'){joints['knee'+k][2]+=.23*side*Math.sin(Math.PI*phase);joints['foot'+k][2]+=.40*side*Math.sin(Math.PI*phase);}
      if(kind==='leap'){
        const spread=Math.sin(Math.PI*phase),switchSign=a.shape==='switch'?-Math.cos(Math.PI*clamp((phase-(a.switchStart??.2))/(a.switchDuration??.5))):1;
        const angle=spread*(a.splitAngle??1.45)*side*switchSign;
        if(a.shape==='straddle'){
          joints['knee'+k]=[0,-Math.cos(angle)*.44,.125*side+Math.sin(Math.abs(angle))*.44*side];
          joints['foot'+k]=[0,-Math.cos(angle)*.87,.125*side+Math.sin(Math.abs(angle))*.87*side];
        }else{
          const thigh=[Math.sin(angle)*.44,-Math.cos(angle)*.44,.125*side];
          const shin=a.shape==='stag'&&side===-1?angle-spread*2.1:angle;
          joints['knee'+k]=thigh;joints['foot'+k]=[thigh[0]+Math.sin(shin)*.43,thigh[1]-Math.cos(shin)*.43,.125*side];
        }
      }
      if(kind==='leap'&&a.takeoff==='one-leg'){
        // Separate the single-leg leap entry from a two-foot split jump.
        const angle=(side===-1?.28:-.12)*Math.max(0,1-phase/.18)+(side===-1?-.12:.28)*Math.max(0,(phase-.85)/.15);
        joints['knee'+k][0]+=Math.sin(angle)*.44;joints['foot'+k][0]+=Math.sin(angle)*.87;
      }
      if(kind==='leap'&&['straight-jump','pike-jump','cat-jump','wolf-jump'].includes(a.shape)){
        const spread=Math.sin(Math.PI*phase);let h=0,bend=0;
        if(a.shape==='pike-jump')h=1.75*spread;
        if(a.shape==='cat-jump'){const peak=Math.sin(Math.PI*clamp((phase-(side===-1?0:.38))/.62));h=1.85*peak;bend=2.15*peak;}
        if(a.shape==='wolf-jump'){h=(side===-1?1.75:1.65)*spread;bend=side===-1?0:2.25*spread;}
        const knee=[Math.sin(h)*.44,-Math.cos(h)*.44,.125*side];joints['knee'+k]=knee;joints['foot'+k]=[knee[0]+Math.sin(h-bend)*.43,knee[1]-Math.cos(h-bend)*.43,.125*side];
        joints['elbow'+k]=[.12,.52,.24*side];joints['hand'+k]=[.16,.76,.25*side];
      }
      if(kind==='handspring'&&a.landing==='step-out'){
        const angle=.35*Math.sin(Math.PI*phase)*side+.16*phase*side;
        joints['knee'+k]=[Math.sin(angle)*.44,-Math.cos(angle)*.44,.125*side];joints['foot'+k]=[Math.sin(angle)*.87,-Math.cos(angle)*.87,.125*side];
      }
      if(kind==='aerial'){
        const split=Math.sin(Math.PI*phase)*1.40,angle=side===-1?split+.25*(1-phase):-split-.15*phase;
        joints['knee'+k]=[Math.sin(angle)*.44,-Math.cos(angle)*.44,.125*side];joints['foot'+k]=[Math.sin(angle)*.87,-Math.cos(angle)*.87,.125*side];
        joints['elbow'+k]=[.12,.60,.25*side];joints['hand'+k]=[.28,.81,.24*side];
      }
      if(kind==='aerial'&&a.plane==='side'){
        // Lateral split in the cartwheel plane, with no hand-support phase.
        const angle=side*Math.sin(Math.PI*phase)*1.45;
        joints['knee'+k]=[0,-Math.cos(angle)*.44,.125*side+Math.sin(angle)*.44];
        joints['foot'+k]=[0,-Math.cos(angle)*.87,.125*side+Math.sin(angle)*.87];
      }
      if(kind==='salto'&&a.whip){
        // A flatter flight arc and a visible open-hip arch distinguish whip from layout.
        const arch=Math.sin(Math.PI*phase)*.16;
        joints.neck[0]=-arch;joints.head[0]=-arch*1.5;
        joints['knee'+k][0]-=arch*.5;joints['foot'+k][0]-=arch;
      }
      if(kind==='turn'){
        if(a.shape==='wolf'){
          const hipAngle=side===-1?1.5:1.15,kneeAngle=side===-1?0:2.4;
          const knee=[Math.sin(hipAngle)*.44,-Math.cos(hipAngle)*.44,.125*side];
          joints['knee'+k]=knee;joints['foot'+k]=[knee[0]+Math.sin(hipAngle-kneeAngle)*.43,knee[1]-Math.cos(hipAngle-kneeAngle)*.43,.125*side];
        }else if(a.shape==='low-passé'&&side===-1){joints['knee'+k]=[.18,-.25,-.18];joints['foot'+k]=[.05,-.58,-.12];joints['elbow'+k]=[.24,.25,-.20];joints['hand'+k]=[.34,.38,-.12];
        }else if(a.shape==='L'&&side===-1){joints['knee'+k]=[.44,0,-.125];joints['foot'+k]=[.87,0,-.125];}
      }
    }
    if(kind==='turn'&&['held-split','attitude','back-hold','scale','illusion','back-spin'].includes(a.shape)){
      const free=(h,bend=0)=>{joints.kneeL=[Math.sin(h)*.44,-Math.cos(h)*.44,-.125];joints.footL=[joints.kneeL[0]+Math.sin(h-bend)*.43,joints.kneeL[1]-Math.cos(h-bend)*.43,-.125];};
      if(a.shape==='held-split'){
        free(Math.PI);joints.elbowL=[0,.62,-.20];joints.handL=[0,.87,-.125];
      }
      if(a.shape==='attitude'){
        free(-Math.PI/2,Math.PI/2);joints.elbowL=[0,.43,-.46];joints.handL=[0,.43,-.73];
      }
      if(a.shape==='back-hold'){
        free(-Math.PI/2,1.9);
        for(const k of ['L','R']){joints['elbow'+k]=[-.26,.48,k==='L'?-.23:.15];joints['hand'+k]=[...joints.footL];}
      }
      if(a.shape==='scale'){
        free(-1.95);joints.neck=[.42,.23,0];joints.head=[.64,.34,0];
        for(const [side,k]of [[-1,'L'],[1,'R']]){joints['shoulder'+k]=[.38,.21,side*.2];joints['elbow'+k]=[.42,.24,side*.47];joints['hand'+k]=[.45,.28,side*.73];}
      }
      if(a.shape==='illusion'){
        const lean=Math.PI*2/3*Math.sin(Math.PI*phase);free(-1.5*lean);
        joints.neck=[.48*Math.sin(lean),.48*Math.cos(lean),0];joints.head=[.73*Math.sin(lean),.73*Math.cos(lean),0];
        for(const [side,k]of [[-1,'L'],[1,'R']]){joints['shoulder'+k]=[.43*Math.sin(lean),.43*Math.cos(lean),side*.2];joints['elbow'+k]=[.25*Math.sin(lean),.25*Math.cos(lean),side*.35];joints['hand'+k]=[.10*Math.sin(lean),.10*Math.cos(lean),side*.28];}
      }
      if(a.shape==='back-spin'){
        joints.hip=[0,.08,0];joints.neck=[-.44,0,0];joints.head=[-.68,.03,0];
        for(const [side,k]of [[-1,'L'],[1,'R']]){joints['hip'+k]=[0,.08,side*.125];joints['knee'+k]=[-.40,.48,side*.125];joints['foot'+k]=[-.74,.74,side*.125];joints['shoulder'+k]=[-.40,.01,side*.20];joints['elbow'+k]=[-.26,.08,side*.45];joints['hand'+k]=[-.12,.13,side*.64];}
      }
    }
    const rotated={};for(const [k,v]of Object.entries(joints)){const tx=v[0]*Math.cos(twist)-v[2]*Math.sin(twist),tz=v[0]*Math.sin(twist)+v[2]*Math.cos(twist),x=a?.plane==='side'?tx:tx*Math.cos(roll)+v[1]*Math.sin(roll),y=a?.plane==='side'?v[1]*Math.cos(roll)-tz*Math.sin(roll):-tx*Math.sin(roll)+v[1]*Math.cos(roll),z=a?.plane==='side'?v[1]*Math.sin(roll)+tz*Math.cos(roll):tz;rotated[k]=[x*Math.cos(yaw)-z*Math.sin(yaw),y,x*Math.sin(yaw)+z*Math.cos(yaw)];}
    const lowest=Math.min(...Object.values(rotated).map(v=>v[1])),height=-lowest+lift+.025;
    for(const v of Object.values(rotated)){v[0]+=p.x;v[1]+=height;v[2]+=p.z;}
    const edges=[['hip','neck'],['neck','head']];for(const k of ['L','R'])edges.push(['hip','hip'+k],['hip'+k,'knee'+k],['knee'+k,'foot'+k],['neck','shoulder'+k],['shoulder'+k,'elbow'+k],['elbow'+k,'hand'+k]);
    return {joints:rotated,edges,kind,rotation:{roll,twist,yaw},support:(kind==='handspring'||kind==='roundoff')&&phase>.32&&phase<.68};
  }
  class Renderer{
    constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.mode='3d';this.observationGuides=true;this.yaw=-.65;this.pitch=.64;this.zoom=1;this.drag=null;this.target=[0,0,0];
      canvas.onpointerdown=e=>{this.drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
      canvas.onpointermove=e=>{if(!this.drag||this.mode!=='3d')return;this.yaw+=(e.clientX-this.drag.x)*.008;this.pitch=clamp(this.pitch+(e.clientY-this.drag.y)*.006,.15,1.5);this.drag={x:e.clientX,y:e.clientY};};
      canvas.onpointerup=canvas.onpointercancel=()=>{this.drag=null;};this.wheel=e=>{e.preventDefault();this.zoom=clamp(this.zoom-e.deltaY*.001,.65,this.maxZoom||1.7);};canvas.addEventListener('wheel',this.wheel,{passive:false});
    }
    dispose(){this.canvas.onpointerdown=this.canvas.onpointermove=this.canvas.onpointerup=this.canvas.onpointercancel=null;this.canvas.removeEventListener('wheel',this.wheel);}
    project(v){const c=this.canvas,w=c.clientWidth,h=c.clientHeight;if(this.mode==='2d'){const s=Math.min(w,h)*.065*this.zoom;return [w/2+v[0]*s,h/2+v[2]*s-v[1]*s*.08];}return Camera.project(v,this,w,h);}
    line(points,color,width=1,close=false,fill=null){const c=this.ctx;c.beginPath();points.forEach((v,i)=>{const p=this.project(v);if(i)c.lineTo(...p);else c.moveTo(...p);});if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
    dot(p,color,r){const c=this.ctx,q=this.project(p);c.beginPath();c.arc(q[0],q[1],r,0,Math.PI*2);c.fillStyle=color;c.fill();}
    text(p,text){const q=this.project(p);this.ctx.font='12px system-ui';this.ctx.fillStyle='#294e43';this.ctx.fillText(text,q[0]+10,q[1]-12);}
    draw(plan,sample,options={}){const c=this.canvas,ctx=this.ctx,w=c.clientWidth,h=c.clientHeight,r=Math.min(root.devicePixelRatio||1,2);if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r);}ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);
      this.line([[-6,0,-6],[6,0,-6],[6,0,6],[-6,0,6]],'#819a83',2,true,'#e6ece2');for(let i=-4;i<=4;i+=2){this.line([[-6,0,i],[6,0,i]],'#ced9c9');this.line([[i,0,-6],[i,0,6]],'#ced9c9');}
      if(!plan)return;
      for(const path of plan.paths)this.line(path.points.map(p=>[p.x,.015,p.z]),path.id===sample?.event?.trackId?'#477967':'#b4c2b4',path.id===sample?.event?.trackId?3:1.5);
      if(!sample||options.showAvatar===false)return;if(sample.event?.unresolved&&!sample.event.unresolvedPreview){ctx.fillStyle='#8b4e23';ctx.font='14px system-ui';ctx.fillText('待识别片段 · 保留时间与路线，不自动生成动作',16,h-24);return;}
      const p=sample.rootPosition||sample.position,e=sample.event;
      if(this.mode==='2d'||(!e?.asset&&!e?.defaultMovement&&e)){this.dot([p.x,.04,p.z],e&&!e.asset&&!e.movement?'#ac7a38':'#355e50',7);this.text([p.x,.08,p.z],e?.name||'连接移动');return;}
      const model=options.poseOverride||(e?pose(sample):C.pose({...sample,event:{asset:{...C.get('choreo.travel.30'),pattern:'settle'},choreo:{}},progress:1}));this.dot([p.x,.015,p.z],'#c5d2c2',7);
      if(options.referenceModel){ctx.save();ctx.globalAlpha=.45;for(const [a,b]of options.referenceModel.edges)this.line([options.referenceModel.joints[a],options.referenceModel.joints[b]],'#4b80ac',2);ctx.restore();}
      for(const [a,b]of model.edges)this.line([model.joints[a],model.joints[b]],b.endsWith('L')?'#355f50':b.endsWith('R')?'#77938a':'#294e43',6);
      if(model.contactWorld)for(const v of Object.values(model.contactWorld))this.dot(v,'#bd7f32',5);
      this.dot(model.joints.head,'#bd9271',8);if(model.support){for(const k of ['L','R'])if(model.joints['hand'+k][1]<.2)this.dot(model.joints['hand'+k],'#ba8251',5);}
      if(this.observationGuides===true)Guides?.draw(this,model);
      this.text([p.x,3.25,p.z],(e?.name||'等待／连接')+' · 示意');
    }
  }
  const API={Renderer,pose};if(typeof module==='object'&&module.exports)module.exports=API;else root.MotionRenderer=API;
})(typeof window==='object'?window:globalThis);
