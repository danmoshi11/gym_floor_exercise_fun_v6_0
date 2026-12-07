/* Small, explicitly schematic effects. Frozen amounts never control joint angles. */
(function(root){
 'use strict';const R=typeof module==='object'&&module.exports?require('./motion_rig.js'):root.MotionRig,{add,sub,mul,dot,norm,unit,clamp}=R.math;
 const supported=id=>/^bent_knees_(small|med|large)$/.test(id||'')?'knee-flexion':/^twist_crossing_legs_(small|med|large)$/.test(id||'')?'cross-legs':null;
 function apply(base,sample,faults,enabled=true){
  const model=R.copy(base),applied=[],unsupported=[],e=sample.event,asset=e?.asset;
  const candidates=(faults||[]).filter(f=>f.category==='E'&&f.instanceId===e?.instanceId);
  const lowest=Math.min(...Object.values(model.joints).map(v=>v[1])),air=clamp((lowest-.08)/.15,0,1);
  const upright=unit(sub(model.joints.neck,model.joints.hip)),side=unit(sub(model.joints.hipL,model.joints.hipR));
  let forward=unit([upright[1]*side[2]-upright[2]*side[1],upright[2]*side[0]-upright[0]*side[2],upright[0]*side[1]-upright[1]*side[0]]);
  for(const fault of candidates){const kind=supported(fault.ruleId),progress=clamp((sample.progress-(fault.phaseWindow?.[0]||0))/Math.max(.001,(fault.phaseWindow?.[1]??1)-(fault.phaseWindow?.[0]||0)),0,1),strength=Math.sin(Math.PI*progress)*air;
   if(!enabled||!kind||asset?.kind!=='salto'||asset.shape!=='layout'||base.support||strength<1e-5||(kind==='cross-legs'&&!(asset.twists>0))){unsupported.push(fault.faultId);continue;}
   for(const [k,sign]of [['L',1],['R',-1]]){
    const a=model.joints['hip'+k],b=model.joints['knee'+k],c=model.joints['foot'+k],axis=unit(sub(c,a)),l1=norm(sub(b,a)),l2=norm(sub(c,b));let target;
    if(kind==='knee-flexion'){const current=Math.acos(clamp(dot(unit(sub(b,a)),unit(sub(c,b))),-1,1)),flex=Math.min(1.3,current+.65*strength),d=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(flex));target=add(a,mul(axis,d));}
    else{const mid=mul(add(model.joints.hipL,model.joints.hipR),.5),center=add(mid,mul(upright,-(l1+l2)*.96));target=add(center,mul(side,-sign*.11*strength));target=add(c,mul(sub(target,c),strength));}
    const r=R.ik(a,b,c,target,add(a,mul(forward,.5)),150);model.joints['knee'+k]=r.mid;model.joints['foot'+k]=r.end;
   }
   applied.push({faultId:fault.faultId,kind});
  }
  const min=Math.min(...Object.values(model.joints).map(v=>v[1]));if(applied.length&&min<.025)for(const v of Object.values(model.joints))v[1]+=.025-min;
  return {model,applied,unsupported};
 }
 const API={apply,supported};if(typeof module==='object'&&module.exports)module.exports=API;else root.VisualEffects=API;
})(typeof window==='object'?window:globalThis);
