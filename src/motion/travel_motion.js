/* Opt-in schematic walking: route root position plus explicit planted-foot intervals.
   A deterministic pose at any time; no accumulated contact state or second clock. */
(function(root){
 'use strict';
 const node=typeof module==='object'&&module.exports,R=node?require('./motion_rig.js'):root.MotionRig;
 const {add,sub,mul,norm,mix,clamp}=R.math,cache=new WeakMap();
 function prepare(points){
  if(!Array.isArray(points)||!points.length||points.length>20000||points.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)))throw Error('沿线路径坐标无效。');
  if(cache.has(points))return cache.get(points);
  const sums=[0];for(let i=1;i<points.length;i++)sums.push(sums.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
  const data={points,sums,length:sums.at(-1)};cache.set(points,data);return data;
 }
 function point(data,u){
  const d=clamp(u,0,1)*data.length;if(!data.length)return {...data.points[0],heading:0};
  let lo=1,hi=data.points.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(data.sums[mid]<d)lo=mid+1;else hi=mid;}
  let i=lo;while(i<data.points.length-1&&data.sums[i]===data.sums[i-1])i++;
  const a=data.points[i-1],b=data.points[i],n=data.sums[i]-data.sums[i-1],f=n?clamp((d-data.sums[i-1])/n,0,1):0;
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,heading:Math.atan2(b.z-a.z,b.x-a.x)};
 }
 function context(asset,value){return value||{points:[{x:-asset.travel.referenceDistance/2,z:0},{x:asset.travel.referenceDistance/2,z:0}],pathStart:0,pathEnd:1};}
 function position(asset,u,value){
  const c=context(asset,value),a=c.pathStart??0,b=c.pathEnd??1;if(![a,b].every(Number.isFinite)||a<0||b<a||b>1)throw Error('沿线空间比例无效。');
  const data=prepare(c.points),f=a+(b-a)*clamp(u,0,1),p=point(data,f),window=Math.min(.025,Math.max(.005,(b-a)*.035)),before=point(data,Math.max(a,f-window)),after=point(data,Math.min(b,f+window));
  if(Math.hypot(after.x-before.x,after.z-before.z)>1e-8)p.heading=Math.atan2(after.z-before.z,after.x-before.x);return p;
 }
 function runs(asset,foot){
  const list=[];for(let i=0;i<asset.frames.length-1;i++){const a=asset.frames[i],b=asset.frames[i+1];if(!a.pose.contacts[foot])continue;
   const start=a.time/asset.duration,end=b.time/asset.duration,anchor=R.copy(a.pose.contacts[foot]),last=list.at(-1);
   if(last&&Math.abs(last.end-start)<1e-8&&norm(sub(last.local,anchor))<.003)last.end=end;else list.push({start,end,local:anchor});
  }
  const last=asset.frames.at(-1);if(last.pose.contacts[foot]&&(!list.length||list.at(-1).end<1-1e-8))list.push({start:1,end:1,local:R.copy(last.pose.contacts[foot])});
  return list;
 }
 function schedule(asset){
  R.validate(asset);if(asset.schemaVersion!==3)throw Error('只有沿线走步提供足部支撑时序。');
  const feet={};for(const foot of ['footL','footR']){
   const planted=runs(asset,foot),bounds=[...new Set([0,1,...planted.flatMap(r=>[r.start,r.end])])].sort((a,b)=>a-b);
   feet[foot]=bounds.slice(0,-1).map((start,i)=>{const end=bounds[i+1],mid=(start+end)/2,support=planted.some(r=>mid>=r.start&&mid<r.end),time=start*asset.duration;const frameIndex=Math.max(0,asset.frames.findIndex(f=>Math.abs(f.time-time)<1e-6));return {start:time,end:end*asset.duration,planted:support,frameIndex};});
  }
  return {duration:asset.duration,feet,finalContacts:['footL','footR'].filter(foot=>asset.frames.at(-1).pose.contacts[foot])};
 }
 function transform(v,p,settings){const yaw=p.heading+(settings.headingOffset||0),z=v[2]*(settings.mirror?-1:1);return [p.x+v[0]*Math.cos(yaw)-z*Math.sin(yaw),v[1],p.z+v[0]*Math.sin(yaw)+z*Math.cos(yaw)];}
 function footprints(asset,value,settings={}){
  return Object.fromEntries(['footL','footR'].map(foot=>[foot,runs(asset,foot).map(r=>({...r,world:transform(r.local,position(asset,(r.start+r.end)/2,value),settings)}))]));
 }
 function goal(asset,foot,u,marks,value,settings){
  const active=marks.find(r=>u>=r.start-1e-10&&(u<r.end-1e-10||(u>=1&&r.end===1)));
  if(active)return {point:active.world,planted:true,run:{start:active.start,end:active.end}};
  const before=marks.filter(r=>r.end<=u+1e-10).at(-1),after=marks.find(r=>r.start>=u-1e-10),start=before?.end??0,end=after?.start??1;
  const a=before?.world||transform(asset.frames[0].pose.joints[foot],position(asset,0,value),settings),b=after?.world||transform(asset.frames.at(-1).pose.joints[foot],position(asset,1,value),settings),f=end>start?clamp((u-start)/(end-start),0,1):0,p=mix(a,b,f);p[1]+=Math.sin(Math.PI*f)*asset.travel.swingHeight;
  return {point:p,planted:false,run:{start,end}};
 }
 function pose(asset,u,value,settings={}){
  if(asset.schemaVersion!==3||!Number.isFinite(u))throw Error('需要明确的沿线走步资产和有限时间。');u=clamp(u,0,1);
  const p=position(asset,u,value),model=R.sample(asset,u,p,settings),marks=footprints(asset,value,settings);model.contactWorld={};model.footPhases={};
  for(const [side,foot]of [['L','footL'],['R','footR']]){
   const g=goal(asset,foot,u,marks[foot],value,settings),hip='hip'+side,knee='knee'+side,result=R.ik(model.joints[hip],model.joints[knee],model.joints[foot],g.point,model.joints[knee],150);
   if(result.clamped)throw Error('落脚点超出腿部可达范围，请缩短空间范围、增加步数或调整髋高度。');
   model.joints[knee]=result.mid;model.joints[foot]=result.end;if(g.planted)model.contactWorld[foot]=R.copy(g.point);model.footPhases[foot]={planted:g.planted,...g.run};
  }
  if(Object.values(model.joints).flat().some(v=>!Number.isFinite(v))||Math.min(...Object.values(model.joints).map(v=>v[1]))<.019)throw Error('沿线姿态无效或穿入地面，请调整造型。');
  model.kind='custom-travel';model.routePosition=p;return model;
 }
 function validateMapping(asset,value,settings={}){
  R.validate(asset);if(asset.schemaVersion!==3)throw Error('非沿线走步资产。');const c=context(asset,value),marks=footprints(asset,c,settings);
  for(const list of Object.values(marks))for(let i=1;i<list.length;i++)if(Math.hypot(list[i].world[0]-list[i-1].world[0],list[i].world[2]-list[i-1].world[2])>asset.travel.maxStride+1e-8)throw Error('步幅超过设定上限，请缩短片段路程或增加步数。');
  const times=new Set([0,1]);for(let i=0;i<=100;i++)times.add(i/100);for(const f of asset.frames)for(const d of [-1e-6,0,1e-6])times.add(clamp(f.time/asset.duration+d,0,1));
  const data=prepare(c.points),a=c.pathStart??0,b=c.pathEnd??1;let sharp=0;for(let i=1;i<c.points.length-1;i++){
   const before=c.points[i-1],here=c.points[i],after=c.points[i+1],aa=Math.atan2(here.z-before.z,here.x-before.x),bb=Math.atan2(after.z-here.z,after.x-here.x);
   if(Math.abs(Math.atan2(Math.sin(bb-aa),Math.cos(bb-aa)))>Math.PI/4&&data.length&&b>a){const t=(data.sums[i]/data.length-a)/(b-a);if(t>0&&t<1){if(++sharp>64)throw Error('路线急转过多，请拆分过渡片段。');times.add(t);}}
  }
  for(const t of times)pose(asset,t,c,settings);return {samples:times.size,distance:data.length*(b-a),footprints:marks};
 }
 function create(options={}){
  const style=options.style||'alternating',styles={alternating:'交替步',soft:'低重心柔步',prance:'高抬脚小步',cross:'交叉步'};if(!Object.hasOwn(styles,style))throw Error('走步类型不支持。');const steps=options.steps??4,duration=options.duration??4,distance=options.distance??2.4,lift=options.lift??(style==='prance'?.24:style==='soft'?.06:.12);
  if(!Number.isInteger(steps)||steps<2||steps>12||!Number.isFinite(duration)||duration<.6||duration>120)throw Error('走步需要2—12步、0.6—120秒。');
  let neutral=R.contact(R.contact(R.pose(),'footL',true),'footR',true);neutral=R.height(neutral,style==='soft'?.82:.9);if(style==='cross'){for(const foot of ['footL','footR']){neutral=R.contact(neutral,foot,false);neutral=R.move(neutral,foot,[.05,.05,foot==='footL'?-.04:.04]);neutral=R.contact(neutral,foot,true);}}for(const k of ['L','R'])neutral=R.move(neutral,'knee'+k,[.3,.5,k==='L'?.12:-.12]);
  const intervals={footL:[],footR:[]},knots=new Set([0,1]);for(let i=0;i<steps;i++){const start=Math.max(0,(i-(style==='soft'?.2:.1))/steps),end=Math.min(1,(i+(style==='soft'?1.2:style==='prance'?1:1.1))/steps),foot=i%2?'footR':'footL';intervals[foot].push({start,end});knots.add(start);knots.add(end);}
  const asset=R.upgrade(R.create());asset.schemaVersion=3;asset.rigId='schematic-15-travel-v1';asset.name=(style==='alternating'?'沿线走步':styles[style])+' · '+steps+'步';asset.duration=duration;asset.source='original-schematic-mid-stance-walk-template-user-editable-not-reviewed';asset.travel={schemaVersion:1,planner:'mid-stance-v1',referenceDistance:distance,swingHeight:lift,maxStride:1.8,templateSteps:steps,...(style==='alternating'?{}:{style})};
  asset.frames=[...knots].sort((a,b)=>a-b).map(u=>{let p=R.copy(neutral);for(const foot of ['footL','footR'])if(u!==1&&!intervals[foot].some(r=>u>=r.start-1e-10&&u<r.end-1e-10))delete p.contacts[foot];
   for(const [side,sign]of [['L',1],['R',-1]])p=R.move(p,'hand'+side,[Math.sin(u*Math.PI*steps)*.15*sign,1.06,.5*sign]);p.torso={lean:0,side:0,twist:0};return {time:u*duration,pose:p};});
  R.validate(asset);validateMapping(asset);return asset;
 }
 const API={prepare,position,runs,schedule,footprints,pose,validateMapping,create};if(node)module.exports=API;else root.TravelMotion=API;
})(typeof window==='object'?window:globalThis);
