/* New v4 floor phrases; old reference v1 copies stay selectable and immutable. */
(function(root){
 'use strict';const node=typeof module==='object'&&module.exports,R=node?require('./motion_rig.js'):root.MotionRig,F=node?require('./floor_motion.js'):root.FloorMotion,V=node?require('./reference_motion_assets.js'):root.ReferenceMotionAssets,copy=R.copy;
 const l2=R.math.norm(R.math.sub(R.rest.footL,R.rest.kneeL)),kx=Math.sqrt(.25-.48*.48),end=kx-l2;
 const presets={
 kneel:F.make({hip:[0,.53,0],ends:{footL:[end,.05,.12],footR:[end,.05,-.12],handL:[.1,.95,.48],handR:[.1,.95,-.48]},poles:{kneeL:[kx,.05,.12],kneeR:[kx,.05,-.12]},contacts:['kneeL','kneeR','footL','footR']}),
 seated:F.make({hip:[0,.05,0],ends:{footL:[.82,.05,.3],footR:[.5,.05,-.4],handL:[-.2,.05,.45],handR:[.2,.7,-.45]},poles:{kneeL:[.4,.4,.2],kneeR:[.25,.45,-.2]},contacts:['hip','handL']}),
 bridge:F.make({hip:[0,.8,0],angles:{lean:160*Math.PI/180},ends:{footL:[-.45,.05,.18],footR:[-.45,.05,-.18],handL:[.6,.05,.25],handR:[.6,.05,-.25]},poles:{kneeL:[-.3,.5,.2],kneeR:[-.3,.5,-.2],elbowL:[.7,.3,.3],elbowR:[.7,.3,-.3]},contacts:['footL','footR','handL','handR']}),
 side:F.make({hip:[0,.05,0],ends:{footL:[.1,.05,.95],footR:[.2,.05,-.4],handL:[.25,.05,.2],handR:[.1,.8,-.55]},poles:{kneeL:[.08,.2,.45],kneeR:[.1,.4,-.2]},contacts:['hip','handL']}),
 lunge:F.make({hip:[0,.45,0],ends:{footL:[.55,.05,.15],footR:[-.3-l2,.05,-.12],handL:[.2,1.15,.4],handR:[.2,1.15,-.4]},poles:{kneeL:[.4,.5,.15],kneeR:[-.3,.05,-.12]},contacts:['kneeR','footR','footL']}),
 back:F.make({hip:[0,.05,0],angles:{lean:Math.PI/2},ends:{footL:[-.8,.05,.2],footR:[-.8,.05,-.2],handL:[.4,.05,.7],handR:[.4,.05,-.7]},poles:{kneeL:[-.4,.4,.2],kneeR:[-.4,.4,-.2],elbowL:[.4,.3,.4],elbowR:[.4,.3,-.4]},contacts:['hip','neck']})};
 const arms=(p,left,right)=>{let q=copy(p);if(left)q=F.move(q,'handL',left);if(right)q=F.move(q,'handR',right);return q;};
 const unlocked=p=>{const q=copy(p);q.contacts={};return q;};
 function phrase(id,name,start,finish,poses,version=1){const a=F.create(),duration=Math.round((finish-start)*1000)/1000,frames=[];poses.forEach((p,i)=>{const t=i*duration/(poses.length-1);frames.push({time:t,pose:copy(p)});if(i<poses.length-1&&Object.keys(p.contacts).length){const release=unlocked(p),next=poses[i+1];for(const [k,v]of Object.entries(p.contacts))if(next.contacts[k]&&R.math.norm(R.math.sub(v,next.contacts[k]))<.003)release.contacts[k]=copy(v);if(Object.keys(release.contacts).length!==Object.keys(p.contacts).length)frames.push({time:t+Math.min(.24,duration/(poses.length-1)*.2),pose:release});}});Object.assign(a,{assetId:id,assetVersion:version,name,duration,frames,source:'uploaded-video-observed-floor-contact-adaptation-not-motion-capture-or-reviewed',provenance:{...V.source,start,end:finish,status:'schematic-floor-adaptation',observed:name,adaptation:'按单机位观察补编姿态与触地时序；脊柱仍为刚性段，无法重建真实背弓/手指/足尖或碰撞。',reviewed:false,limitations:['不是运动员原版或专业动作审核','落点/朝向/衔接为示意推断']}});try{F.validate(a);}catch(e){throw Error(id+': '+e.message);}return a;}
 const halfRise=F.make({hip:[0,.65,0],ends:{footL:[.35,.05,.15],footR:[-.65,.05,-.12],handL:[.2,1.15,.4],handR:[.2,1.15,-.4]},poles:{kneeL:[.4,.7,.15],kneeR:[-.3,.5,-.12]}});
 const seatedTurn=F.turn(presets.seated,'y',Math.PI/3);
 const assets=[
 phrase('ref_qin2025_seated-to-kneel','秦·参考 坐姿收腿与跪起',61.8,63.2,[presets.seated,presets.kneel]),
 phrase('ref_qin2025_floor-bridge','秦·参考 跪姿后弯手足支撑（直躯干示意）',63.2,65.4,[presets.kneel,presets.bridge,presets.kneel]),
 phrase('ref_qin2025_kneeling-arms','秦·参考 跪坐展臂回收',65.4,67.5,[presets.kneel,arms(presets.kneel,[.12,1.4,.5],[.12,.8,-.6]),presets.kneel]),
 phrase('ref_qin2025_low-side-reach','秦·参考 低位侧展（多支点版）',67.5,71.7,[presets.kneel,presets.seated,presets.side,arms(presets.side,null,[.2,.95,-.45])],2),
 phrase('ref_qin2025_low-turn-reach','秦·参考 低位坐转展臂（多支点版）',71.8,74.1,[presets.side,presets.seated,seatedTurn,arms(seatedTurn,null,[.15,.9,-.5])],2),
 phrase('ref_qin2025_seated-return','秦·参考 地面转姿与跪起',94,95.5,[presets.seated,presets.kneel]),
 phrase('ref_qin2025_final-lunge','秦·参考 跪起弓步结束（膝支撑版）',95.5,97.7,[presets.kneel,halfRise,presets.lunge,arms(presets.lunge,[.3,.65,.5],[.2,1.05,-.55])],2)
 ];
 const API={presets,assets,get(id,version){return copy(assets.find(a=>a.assetId===id&&(version==null||a.assetVersion===version))||null);}};if(node)module.exports=API;else root.FloorMotionAssets=API;
})(typeof window==='object'?window:globalThis);
