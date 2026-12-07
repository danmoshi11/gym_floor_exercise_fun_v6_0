/* Source-position review, deliberately separate from scoring and routine mutation.
   Ground/support estimates are not final pelvis trajectories or motion capture. */
(function(root){'use strict';
const copy=x=>JSON.parse(JSON.stringify(x)),finite=Number.isFinite;
function validate(data){
 if(data?.format!=='gymchoreo/source-spatial-review'||data.schemaVersion!==1||typeof data.reviewId!=='string'||!data.reviewId||!/^([a-f0-9]{64})$/.test(data.source?.sha256)||!Array.isArray(data.sourceRange)||data.sourceRange.length!==2||!data.sourceRange.every(finite)||data.sourceRange[0]<0||data.sourceRange[1]<=data.sourceRange[0])throw Error('空间复核文件身份或来源无效。');
 if(data.notRoutineDocument!==true||data.readyFor3DAssembly!==false||data.metricAccuracyApproved!==false)throw Error('空间草稿不能标为已审核成套。');
 if(!Array.isArray(data.observations)||data.observations.length<2||data.observations.length>300)throw Error('空间观察点数量无效。');
 let last=-1;const ids=new Set;
 for(const p of data.observations){
  if(!p||typeof p.id!=='string'||ids.has(p.id)||!finite(p.time)||p.time<=last||p.time<data.sourceRange[0]||p.time>data.sourceRange[1]||!Array.isArray(p.pixel)||p.pixel.length!==2||!p.pixel.every(finite)||p.pixel[0]<0||p.pixel[0]>1280||p.pixel[1]<0||p.pixel[1]>720||![p.position?.x,p.position?.z,p.originalPosition?.x,p.originalPosition?.z].every(v=>finite(v)&&Math.abs(v)<=12)||!['standing','floor','inferred-ground'].includes(p.support)||typeof p.note!=='string'||p.note.length>500)throw Error('空间观察点无效或时间顺序错误。');
  ids.add(p.id);last=p.time;
 }
 if(data.observations[0].time!==data.sourceRange[0]||last!==data.sourceRange[1])throw Error('空间观察点未覆盖完整核对范围。');
 if(!Array.isArray(data.legacySamples)||data.legacySamples.length<2||data.legacySamples.length>10000)throw Error('旧路线样本无效。');
 last=-1;for(const p of data.legacySamples){if(!finite(p.time)||p.time<=last||![p.x,p.z].every(finite))throw Error('旧路线样本顺序或位置无效。');last=p.time;}
 if(data.legacySamples[0].time!==data.sourceRange[0]||last!==data.sourceRange[1])throw Error('旧路线未覆盖完整核对范围。');
 return data;
}
function between(rows,time,position){const t=Math.max(rows[0].time,Math.min(rows.at(-1).time,time));let lo=0,hi=rows.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(rows[m].time<=t)lo=m;else hi=m;}const a=rows[lo],b=rows[hi],u=(t-a.time)/(b.time-a.time),p=position(a),q=position(b);return{x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u};}
function sample(data,time){if(!finite(time))throw Error('核对时间无效。');return{candidate:between(data.observations,time,p=>p.position),legacy:between(data.legacySamples,time,p=>p),interpolated:true,meaning:'support-area-estimate-not-pelvis-trajectory'};}
function move(data,id,position){validate(data);if(![position?.x,position?.z].every(v=>finite(v)&&Math.abs(v)<=6))throw Error('请把空间观察点放在12米地板以内。');const result=copy(data),p=result.observations.find(p=>p.id===id);if(!p)throw Error('空间观察点不存在。');p.position=copy(position);p.manualAdjustment=true;p.reviewStatus='manual-adjustment-unverified';return validate(result);}
function reset(data){const result=copy(data);for(const p of result.observations){p.position=copy(p.originalPosition);delete p.manualAdjustment;p.reviewStatus=p.originalReviewStatus;}return validate(result);}
const API={validate,sample,move,reset,copy};if(typeof module==='object'&&module.exports)module.exports=API;else root.SourceRouteReview=API;
})(typeof window==='object'?window:globalThis);
