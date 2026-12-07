/* Deterministic shot evaluation from the same time as music/pose. No camera timers. */
(function(root){
 'use strict';
 const presets={wide:{label:'全场',yaw:-.65,pitch:1.1,zoom:.82,follow:false},overhead:{label:'俯视全场',yaw:0,pitch:1.5,zoom:.82,follow:false},side:{label:'侧面全身',yaw:-Math.PI/2,pitch:.18,zoom:3.4,follow:true},front:{label:'正面全身',yaw:0,pitch:.22,zoom:3.3,follow:true},follow:{label:'斜前跟随',yaw:-.65,pitch:.6,zoom:3.2,follow:true}};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),copy=x=>JSON.parse(JSON.stringify(x)),smooth=t=>t*t*(3-2*t);
 function normalize(value,duration){
  if(value==null)return {schemaVersion:1,shots:[]};if(value.schemaVersion!==1||!Array.isArray(value.shots)||value.shots.length>100)throw Error('镜头轨道格式无效。');
  const q=copy(value),ids=new Set();q.shots.sort((a,b)=>a.start-b.start);let end=0;
  for(const s of q.shots){if(typeof s.shotId!=='string'||!s.shotId||ids.has(s.shotId)||!Object.hasOwn(presets,s.preset)||![s.start,s.end,s.ease].every(Number.isFinite)||s.start<end-1e-8||s.end<=s.start||s.start<0||s.end>duration+1e-8||s.ease<0||s.ease>Math.min(.8,(s.end-s.start)/2)+1e-8)throw Error('镜头时段重叠、参数越界或ID重复。');ids.add(s.shotId);end=s.end;}
  return q;
 }
 function camera(preset,sample,model){const p=presets[preset]||presets.wide;let target=[0,0,0];if(p.follow){if(model?.joints){const values=Object.values(model.joints);target=[0,1,2].map(i=>(Math.min(...values.map(p=>p[i]))+Math.max(...values.map(p=>p[i])))/2);}else target=[sample.position.x,1.1,sample.position.z];}return {yaw:p.yaw,pitch:p.pitch,zoom:p.zoom,target};}
 function sample(track,time,pose,model){
  const base=camera('wide',pose,model),shot=track.shots.find(s=>time>=s.start&&time<s.end);if(!shot)return {...base,shotId:null,preset:'wide'};
  const desired=camera(shot.preset,pose,model),f=shot.ease?smooth(clamp(Math.min((time-shot.start)/shot.ease,(shot.end-time)/shot.ease),0,1)):1;
  let yaw=desired.yaw-base.yaw;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));return {yaw:base.yaw+yaw*f,pitch:base.pitch+(desired.pitch-base.pitch)*f,zoom:base.zoom+(desired.zoom-base.zoom)*f,target:base.target.map((n,i)=>n+(desired.target[i]-n)*f),shotId:shot.shotId,preset:shot.preset};
 }
 function project(v,cam,width,height){const target=cam.target||[0,0,0],vx=v[0]-target[0],vy=v[1]-target[1],vz=v[2]-target[2],x=vx*Math.cos(cam.yaw)-vz*Math.sin(cam.yaw),z=vx*Math.sin(cam.yaw)+vz*Math.cos(cam.yaw),y=vy*Math.cos(cam.pitch)-z*Math.sin(cam.pitch),dep=24-vy*Math.sin(cam.pitch)-z*Math.cos(cam.pitch),scale=Math.min(width,height)*1.5*cam.zoom/Math.max(dep,5);return [width/2+x*scale,height*.54-y*scale];}
 function fit(cam,model,width,height){const q=copy(cam);if(!model?.joints||!width||!height)return q;for(let i=0;i<35;i++){const points=Object.values(model.joints).map(v=>project(v,q,width,height));if(points.every(([x,y])=>x>=24&&x<=width-24&&y>=24&&y<=height-24))return q;q.zoom*=.9;}return q;}
 function suggestions(plan){return normalize({schemaVersion:1,shots:plan.events.filter(e=>e.end-e.start>=1).slice(0,100).map((e,i)=>({shotId:'suggested_'+i+'_'+e.instanceId,start:e.start,end:e.end,ease:Math.min(.55,(e.end-e.start)/3),preset:e.asset?.kind==='salto'?'side':e.asset?.kind==='turn'?'front':e.movement?'follow':'wide'}))},plan.duration);}
 const API={presets,normalize,sample,project,fit,suggestions};if(typeof module==='object'&&module.exports)module.exports=API;else root.CameraTrack=API;
})(typeof window==='object'?window:globalThis);
