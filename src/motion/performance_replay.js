/* Read-only projection of a frozen performance onto an explicitly confirmed presentation timeline. */
(function(root){
 'use strict';
 const M=typeof module==='object'&&module.exports?require('./motion_plan.js'):root.MotionPlan;
 const I=typeof module==='object'&&module.exports?require('../scoring/scoring_incidents_v2.js'):root.ScoringIncidents;
 const clone=x=>JSON.parse(JSON.stringify(x)),finite=Number.isFinite,round=x=>Math.round(x*1000)/1000;
 function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
 function create(input,options={}){
  const doc=clone(input),p=doc.metadata?.motionPlan;
  if(!p)throw Error('请先在音乐与3D编排中保存路线和动作时间。');
  const plan=M.compile(doc,p);
  if(plan.events.some(e=>e.missingChoreo))throw Error('所选过渡资产引用失效，请先在编排窗口修复。');
  if(plan.events.some(e=>e.skillId&&(!e.confirmed||!e.asset)))throw Error('请先确认所有技巧的时间、位置和动画变体，再保存编排。');
  const incomplete=plan.events.some(e=>e.unresolved);if(incomplete&&!options.dOnly)throw Error('仍有待识别片段，不能关联整套E分；可使用不结算D/E的编排预览。');
  const e=doc.reports?.e,diagnostics=[],events=[];if(incomplete)diagnostics.push(plan.events.some(e=>e.unresolvedPreview)?'组成尚未完成：待识别片段仅作明确标记的非计分视觉试作，整套D/E不结算。':'组成尚未完成：待识别片段不生成姿态，整套D/E不结算。');
  const source={routineId:doc.id,revision:doc.revision||0,performanceId:options.dOnly?null:e?.performanceId||null,scoreInputKey:options.dOnly?null:e?.inputKey||null,...(options.dOnly?{presentationMode:'d-only'}:{}),
   timingPolicy:'presentation-v1: 示意时间段；动作/路线结束记入，全局艺术在末尾记入；不是比赛真实判罚时刻',timingSnapshot:clone(p)};
  let mode=options.dOnly?'d-only':'unscored',finalScore=null;if(options.dOnly)diagnostics.push('基础整套播放：仅列示D分，不使用或改写E报告。');
  if(e&&!options.dOnly){
   if(doc.reports.result?.performanceId&&e.performanceId!==doc.reports.result.performanceId)throw Error('评分记录的表演身份不一致。');
   if(doc.needsRecalculation)throw Error('成套已修改，旧E分不能用于当前成套；请重新评分或打开历史表演快照。');
   if(!finite(e.finalEScore)||e.finalEScore<0||e.finalEScore>10)throw Error('冻结E分无效。');
   if(e.noEScore||doc.playbackMode==='no_e')mode='no-e';
   else if(e.isFrozen===true){
    finalScore=e.finalEScore;mode='total-only';
    if(e.inputKey&&options.scoreKey&&e.inputKey!==options.scoreKey)throw Error('评分输入与冻结记录不一致，不能关联扣分。');
    const verified=!!e.inputKey&&e.inputKey===options.scoreKey&&!!e.performanceId;
    if(verified&&doc.playbackMode==='manual_e'&&!e.isCustom){
     const ledger=Array.isArray(e.effectiveDeductions)?e.effectiveDeductions:null;
     if(e.policyId && (!ledger || new Set(ledger.map(f=>f.sourceId)).size!==ledger.length))throw Error('新评分记录的有效扣分清单缺失或重复。');
     const push=(fault,where)=>{
      let amount=Number(fault.deduction);
      if(e.policyId && where.category!=='artistry' && !fault.isDScore){
       const assessed=ledger.find(f=>f.sourceId===where.sourceId);
       if(!assessed||assessed.ruleId!==fault.ruleId||assessed.skillInstanceId!==where.instanceId||assessed.requested!==amount||!finite(assessed.amount)||assessed.amount<0||assessed.amount>amount)throw Error('有效扣分清单与动作记录不一致。');
       amount=assessed.amount;
      }if(!finite(amount)||amount<0)throw Error('扣分金额无效。');
      events.push({...where,faultId:source.performanceId+':'+where.sourceId,ruleId:typeof fault.ruleId==='string'?fault.ruleId:null,
       label:String(fault.faultName||fault.name||'未命名判罚'),amount,category:fault.isDScore?'D':where.category||'E',visualStatus:'text-only'});
     };
     for(const track of doc.tracks){
      const path=plan.paths.find(p=>p.id===track.id);
      for(const [index,fault]of (track.manualDeductions||[]).entries()){
       let action=null;
       if(fault.skillIdx!=null){
        if(!Number.isInteger(fault.skillIdx)||!track.skills[fault.skillIdx])throw Error('判罚引用了不存在的动作实例。');
        action=plan.events.find(e=>e.trackId===track.id&&e.instanceId===track.skills[fault.skillIdx].instanceId);
        if(!action)throw Error('判罚动作缺少编排时间。');
       }
       const global=!!fault.isArtistry,sharedPhase=e.incidentPolicy&&fault.scoringEvent?e.sharedIncidents?.find(g=>g.id===fault.scoringEvent.id)?.phaseWindow:null,phase=fault.replayPhaseWindow||sharedPhase||[0,1];
       if(!Array.isArray(phase)||phase.length!==2||!phase.every(finite)||phase[0]<0||phase[1]>1||phase[0]>=phase[1])throw Error('扣分展示阶段无效。');
       const start=global?plan.duration:action?action.start+(action.end-action.start)*phase[0]:path.start;
       const end=global?plan.duration:action?action.start+(action.end-action.start)*phase[1]:path.end;
       push(fault,{sourceId:track.id+':'+index,trackId:track.id,instanceId:global?null:action?.instanceId||null,
        actionName:global?'全局艺术':action?.name||'路线整体',start,end,at:global?plan.duration:action?.end||path.end,
        phaseWindow:action&&!global?phase:null,timingSource:fault.replayPhaseWindow?'explicit-phase':'schematic-action-or-route',category:global?'artistry':'E'});
      }
     }
     if(e.incidentPolicy){
      const incidents=I?.forProfile?I.forProfile(e.incidentPolicy):I;
      if(e.incidentPolicy!==incidents?.id||doc.metadata.incidentProfile!==incidents.id)throw Error('冻结评分事件规则版本不匹配。');
      const groups=incidents.groups(doc.tracks,doc.metadata.incidentPerformanceId);
      for(const row of ledger.filter(a=>a.derivedFromIncident)){
       const group=groups.find(g=>g.id===row.incidentId),action=plan.events.find(a=>a.trackId===row.trackId&&a.instanceId===row.skillInstanceId);
       if(!group||!group.dSourceIds.length||!action||row.sourceId!=='incident:'+group.id||row.ruleId!=='landing_fall_on_mat'||row.requested!==1||row.amount!==1||row.performanceId!==e.performanceId||row.phase!==(group.phase||'landing')||JSON.stringify(row.phaseWindow||[0,1])!==JSON.stringify(group.phaseWindow||[0,1]))throw Error('共享落地扣分缺少可核验的D来源或编排时间。');
       const phase=group.phaseWindow||[0,1];
       events.push({sourceId:row.sourceId,trackId:row.trackId,instanceId:row.skillInstanceId,actionName:action.name,start:action.start+(action.end-action.start)*phase[0],end:action.start+(action.end-action.start)*phase[1],at:action.end,phaseWindow:phase,timingSource:group.phaseWindow?'shared-explicit-phase':'shared-incident-action-end',faultId:source.performanceId+':'+row.sourceId,ruleId:row.ruleId,label:'落地摔倒（与D判定共用事件）',amount:1,category:'E',visualStatus:'text-only',incidentId:row.incidentId});
      }
     }
     const seen=new Set();
     for(const fault of (Array.isArray(e.artistryItems)?e.artistryItems:[...(options.artistryRules||[]),...(doc.metadata.artistryDeductions||[])])){
      const id=fault.ruleId||fault.id||fault.name;if(seen.has(id))continue;seen.add(id);
      push({...fault,ruleId:fault.ruleId||fault.id},{sourceId:'artistry:'+String(id),trackId:null,instanceId:null,actionName:'全局艺术',start:plan.duration,end:plan.duration,at:plan.duration,phaseWindow:null,timingSource:'routine-end',category:'artistry'});
     }
     const sum=round(events.filter(x=>x.category!=='D').reduce((a,x)=>a+x.amount,0));
     if(Math.abs(Math.max(0,round(10-sum))-finalScore)<.0011&&(!finite(e.totalDeduction)||Math.abs(sum-e.totalDeduction)<.0011))mode='attributed';
     else{events.length=0;diagnostics.push('结构化明细合计与冻结E分不一致，仅显示原总分，不补造扣分。');}
    }
    if(mode==='total-only')diagnostics.push('仅有冻结总分或缺少可核验的逐动作明细；不推断扣分动作。');
   }else diagnostics.push('E报告尚未冻结，本次仅演示动作。');
  }
  if(plan.warnings.length)diagnostics.push(...plan.warnings);
  const nd=doc.reports?.result?.neutralDeduction;
  return freeze({format:'gymchoreo/performance-replay',schemaVersion:1,source,document:doc,events,duration:plan.duration,
   score:{mode,finalScore,...(incomplete?{compositionIncomplete:true}:{}),d:!incomplete&&!doc.reports?.d?.incomplete&&finite(doc.reports?.d?.totalD)?doc.reports.d.totalD:null,nd:finite(nd)?nd:null},diagnostics});
 }
 function sample(bundle,time){
  if(!finite(time))throw Error('放映时间无效。');const t=Math.min(bundle.duration,Math.max(0,time));
  const committed=bundle.events.filter(e=>e.at<=t),active=bundle.events.filter(e=>e.start<=t&&(t<e.end||(t===bundle.duration&&e.end===t)));
  const deduction=round(committed.filter(e=>e.category!=='D').reduce((a,e)=>a+e.amount,0));
  const mode=bundle.score.mode,currentE=mode==='attributed'?Math.max(0,round(10-deduction)):mode==='total-only'&&t>=bundle.duration?bundle.score.finalScore:null;
  return {time:t,active,committed,deduction,currentE,finalE:bundle.score.finalScore,mode};
 }
 function restore(value,options={}){
  if(value?.format!=='gymchoreo/performance-replay'||value.schemaVersion!==1||!value.document)throw Error('不支持的放映快照。');
  if(value.source?.presentationMode!=null&&value.source.presentationMode!=='d-only')throw Error('放映模式无效。');const b=create(value.document,{...options,dOnly:value.source?.presentationMode==='d-only'});
  if(value.source?.routineId!==b.source.routineId||value.source?.performanceId!==b.source.performanceId||JSON.stringify(value.source.timingSnapshot)!==JSON.stringify(b.source.timingSnapshot)||JSON.stringify(value.events)!==JSON.stringify(b.events))throw Error('快照身份、时间绑定或扣分事件被改动，请使用原始快照。');
  const extra={};
  if(Object.hasOwn(value,'audioReference')){const a=value.audioReference;if(a!==null&&(!a||typeof a.name!=='string'||a.name.length>500||!finite(a.duration)||a.duration<=0||!finite(a.size)||a.size<0||!finite(a.lastModified)))throw Error('音乐参考信息无效。');extra.audioReference=clone(a);}
  if(Object.hasOwn(value,'presentation'))extra.presentation=presentation(value.presentation,b.duration);
  return Object.keys(extra).length?freeze({...b,...extra}):b;
 }
 function presentation(value,duration){const Camera=typeof module==='object'&&module.exports?require('./camera_track.js'):root.CameraTrack;if(value==null)return {schemaVersion:1,visualEffects:true,cameraTrack:Camera.normalize(null,duration)};if(value.schemaVersion!==1||typeof value.visualEffects!=='boolean')throw Error('放映设置格式无效。');return {schemaVersion:1,visualEffects:value.visualEffects,cameraTrack:Camera.normalize(value.cameraTrack,duration)};}

 const API={create,createRoutine:(doc,options={})=>create(doc,{...options,dOnly:true}),sample,restore,presentation};if(typeof module==='object'&&module.exports)module.exports=API;else root.PerformanceReplay=API;
})(typeof window==='object'?window:globalThis);
