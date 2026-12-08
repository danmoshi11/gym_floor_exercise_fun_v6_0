/* D44: balance falls and explicit recognition context. Released incident v1 is retained. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./scoring_incidents.js'));
 else root.ScoringIncidents=factory(root.ScoringIncidents);
})(typeof window==='object'?window:globalThis,function(previous){
 'use strict';
 const id='user-cop-incidents-v2',copy=x=>JSON.parse(JSON.stringify(x));
 const dFall=f=>f.isDScore&&/^D41:(landing-invalid|fall-after-completion):/.test(f.ruleId||'');
 function groups(tracks,performanceId){
  previous.validate(tracks);const balanced=copy(tracks),balance=[],map=new Map();
  for(const t of balanced)t.manualDeductions=(t.manualDeductions||[]).map((f,sourceIndex)=>{
   const s=t.skills?.[f.skillIdx];if(!s?.id.startsWith('2.')||!f.scoringEvent||!previous.active(f,performanceId)||!(dFall(f)||!f.isDScore&&previous.falls.includes(f.ruleId)))return f;
   if(f.scoringEvent.phase!=='balance'||!f.isDScore&&f.deduction!==1||f.ruleId==='landing_feet_not_first'||/^D41:landing-invalid:/.test(f.ruleId))throw Error('地面转体摔倒应记录转后平衡阶段，不使用未先落脚判定。');
   const original=tracks.find(x=>x.id===t.id);
   let g=map.get(f.scoringEvent.id);
   if(!g){g={id:f.scoringEvent.id,performanceId,trackId:t.id,skillInstanceId:s.instanceId,skillIdx:f.skillIdx,phase:'balance',fall:true,firstContact:'not-applicable',completion:'unknown',sourceIds:[],dSourceIds:[]};map.set(g.id,g);balance.push(g);}
   g.sourceIds.push(t.id+':'+sourceIndex);if(f.isDScore){g.dSourceIds.push(t.id+':'+sourceIndex);g.completion='confirmed';}
   if(f.replayPhaseWindow){if(g.phaseWindow&&JSON.stringify(g.phaseWindow)!==JSON.stringify(f.replayPhaseWindow))throw Error('同一次跌倒的时间段不一致。');g.phaseWindow=copy(f.replayPhaseWindow);}
   if(original.manualDeductions.some(x=>x.isDScore&&previous.active(x,performanceId)&&x.skillInstanceId===s.instanceId&&x.dDecision?.group==='recognition'&&x.dDecision.targetSnapshot))g.completion='confirmed-other';
   return {...f,isDScore:true,ruleId:'D44:balance-placeholder'};
  });
  return [...previous.groups(balanced,performanceId).map(g=>({...g,phase:'landing'})),...balance];
 }
 function projectD(tracks,performanceId,policy,catalog){
  policy.prepare(tracks,catalog);
  const landing=groups(tracks,performanceId),clean=copy(tracks);
  for(const t of clean)t.manualDeductions=(t.manualDeductions||[]).filter(f=>!(t.skills[f.skillIdx]?.id.startsWith('2.')&&f.scoringEvent&&previous.active(f,performanceId)&&dFall(f)||t.skills[f.skillIdx]?.id.startsWith('2.')&&f.scoringEvent&&previous.active(f,performanceId)&&previous.falls.includes(f.ruleId)));
  const projected=previous.projectD(clean,performanceId,policy,catalog);
  // Explicit actual two-foot landing of the first leap invalidates its one-foot CR1 condition only in this performance projection.
  for(const t of projected.tracks)if(t.dScoringFacts?.dancePassage){
   const fact=t.dScoringFacts.dancePassage,source=tracks.find(x=>x.id===t.id);
   if((source.manualDeductions||[]).some(f=>previous.active(f,performanceId)&&f.scoringEvent&&f.skillInstanceId===fact.firstInstanceId&&f.context?.twoFootLanding===true))fact.firstLanding='two-feet';
  }
  for(const g of landing.filter(g=>g.phase==='balance')){
   const t=projected.tracks.find(t=>t.id===g.trackId),s=t.skills[g.skillIdx],card=policy.cards(s,catalog).find(r=>r.id.startsWith('D41:fall-after-completion:'));
   if(!card)throw Error('当前转体缺少明确的D判定接口。');
   t.manualDeductions.push({skillIdx:g.skillIdx,skillInstanceId:s.instanceId,isDScore:true,deduction:0,ruleId:card.id,dDecision:policy.decision(card.id,s,catalog)});
   if(g.completion==='unknown')projected.warnings.push('转体跌倒事件'+g.id+'：请在D区确认已完成，或选择已核实的改认目标；当前DV只作待核试算。');
  }
  return {...projected,landing};
 }
 const api={...previous,id,groups,projectD};api.forProfile=p=>p===id?api:p===previous.id?previous:null;api.supportedProfiles=[previous.id,id];return Object.freeze(api);
});
