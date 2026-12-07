const fs=require('fs'),path=require('path'),base=path.resolve(__dirname,'..')+path.sep,R=require(base+"src/motion/motion_rig.js"),T=require(base+"src/motion/travel_motion.js"),M=require(base+"src/motion/motion_plan.js"),CP=require(base+"src/motion/choreography_plan.js"),H=require(base+"src/motion/motion_handoffs.js");
const d=JSON.parse(fs.readFileSync(base+'examples/creative/d10-creative-routine.json')),p=d.metadata.motionPlan,id=p.choreographyClips[0].clipId;
const bridge=H.forClip(d,CP.clear(p,id),id).asset;bridge.assetId='custom_d12_reference_handoff';bridge.name='首尾对齐练习 · 原姿态参考（推断）';
const walk=T.create({steps:12,distance:6,duration:8});walk.assetId='custom_d12_route_walk_12';walk.name='十二步沿线 · 交替落脚（原创示意）';
let q=R.copy(p);q.bindings[1].end=18;q.bindings[2].start=18;q.bindings[2].end=22;const cs=q.choreographyClips;cs[1].endOffset=10;
q=CP.assignCustom(q,cs[0].clipId,bridge);q=CP.assignCustom(q,cs[1].clipId,walk);q=CP.spatialEnd(q,cs[1].clipId,1);
const next=M.apply(d,q);next.metadata.name='D12 · 原姿态参考与十二步沿线（示意）';M.compile(next);
fs.mkdirSync(base+'examples/d12',{recursive:true});for(const [name,x]of [['d12-reference-handoff.json',bridge],['d12-route-walk.json',walk],['d12-walking-routine.json',next]])fs.writeFileSync(base+'examples/d12/'+name,JSON.stringify(x,null,2)+'\n');console.log(M.compile(next).duration, M.compile(next).warnings);
