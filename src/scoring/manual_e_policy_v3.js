/* D43 incident-aware manual E. Released E1/E2 modules remain unchanged. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./manual_e_policy_v2.js'),require('./scoring_incidents.js'),()=>({}));
 else root.ManualEPolicy=factory(root.ManualEPolicy,root.ScoringIncidents,()=>root.currentRoutineData||{});
})(typeof window==='object'?window:globalThis,function(previous,I,metadata){
 'use strict';
 if(previous?.id!=='user-cop-e-v2'||!I)throw Error('请先加载D40规则和评分事件模型。');
 const id='user-cop-e-v3',copy=x=>JSON.parse(JSON.stringify(x)),round=x=>Math.round(x*1000)/1000;
 const profileOptions=options=>({performanceId:metadata().incidentPerformanceId,...options});
 function adjudicate(tracks,artistry,rules,options={}){
  options=profileOptions(options);I.validate(tracks);const groups=I.groups(tracks,options.performanceId),prepared=copy(tracks),origins=new Map();
  for(const t of prepared){const indices=[];t.manualDeductions=(t.manualDeductions||[]).filter((f,index)=>{if(!I.active(f,options.performanceId))return false;if(!f.isDScore&&!f.scoringEvent)throw Error('新版手动扣分缺少本次事件身份，请重新执裁或保留旧版成绩。');indices.push(index);return true;});origins.set(t.id,indices);}
  const raw=previous.adjudicate(prepared,artistry,rules),assessed=raw.effectiveDeductions.map(a=>{
   const t=prepared.find(t=>t.id===a.trackId),index=Number(a.sourceId.slice(a.sourceId.lastIndexOf(':')+1)),f=t.manualDeductions[index],e=f.scoringEvent;
   if(e.phase!==a.phase)throw Error('事件阶段与适用规则不一致。');
   return {...a,sourceId:t.id+':'+origins.get(t.id)[index],incidentId:e.id,occurrenceId:e.occurrenceId,performanceId:e.performanceId,amount:a.requested};
  });
  // One occurrence has one severity. A second actual step/error needs a new occurrence.
  const buckets=new Map();
  for(const a of assessed){const key=a.isFall?'fall|'+a.incidentId:a.incidentId+'|'+a.occurrenceId+'|'+previous.family(a.ruleId);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(a);}
  for(const list of buckets.values()){const winner=list.reduce((a,b)=>b.requested>a.requested?b:a);for(const a of list)if(a!==winner){a.amount=0;a.suppressedBy=winner.sourceId;a.reason=a.isFall?'同一次落地的摔倒只记一次':'同一次错误保留最高严重程度';}}
  for(const g of groups){if(assessed.some(a=>a.incidentId===g.id&&a.isFall&&a.amount>0))continue;
   const t=tracks.find(t=>t.id===g.trackId),s=t.skills[g.skillIdx],rule=previous.resolve('landing_fall_on_mat',rules);
   if(!previous.validate(rule,s))throw Error('此动作尚无可核验的落地摔倒E映射，请保留待核记录。');
   assessed.push({sourceId:'incident:'+g.id,trackId:g.trackId,skillInstanceId:g.skillInstanceId,ruleId:'landing_fall_on_mat',requested:1,amount:1,phase:'landing',landingId:s.instanceId+':landing-1',isFall:true,incidentId:g.id,occurrenceId:'fall',performanceId:g.performanceId,derivedFromIncident:true,sourceDecisionIds:copy(g.dSourceIds),...(g.phaseWindow?{phaseWindow:copy(g.phaseWindow)}:{})});
  }
  const landings=new Map();for(const a of assessed)if(a.phase==='landing'){if(!landings.has(a.incidentId))landings.set(a.incidentId,[]);landings.get(a.incidentId).push(a);}
  for(const list of landings.values())if(!list.some(a=>a.isFall&&a.amount>0)){let used=0;for(const a of list){a.amount=round(Math.min(a.amount,Math.max(0,.8-used)));used=round(used+a.amount);}}
  const execution=round(assessed.reduce((n,a)=>n+a.amount,0)),fallRows=assessed.filter(a=>a.isFall&&a.amount>0);
  return {...raw,policyId:id,incidentPolicy:I.id,effectiveDeductions:assessed,totalDeduction:round(execution+raw.artisticDeduction),fallCount:fallRows.length,fallDeduction:round(fallRows.reduce((n,a)=>n+a.amount,0)),fallTrackIds:[...new Set(fallRows.map(a=>a.trackId))],finalEScore:round(Math.max(0,10-execution-raw.artisticDeduction)),sharedIncidents:groups};
 }
 function displayFaults(track,rules,options={}){
  const r=adjudicate([track],[],rules,options),ledger=new Map(r.effectiveDeductions.map(a=>[a.sourceId,a]));
  const originals=(track.manualDeductions||[]).map((f,i)=>({...f,requested:f.deduction,deduction:f.isDScore?0:ledger.get(track.id+':'+i)?.amount||0,...(!I.active(f,profileOptions(options).performanceId)?{scoringNote:'其他表演记录，本次不计'}:ledger.get(track.id+':'+i)?.reason?{scoringNote:ledger.get(track.id+':'+i).reason}:{})}));
  return [...originals,...r.effectiveDeductions.filter(a=>a.derivedFromIncident).map(a=>({skillIdx:track.skills.findIndex(s=>s.instanceId===a.skillInstanceId),skillInstanceId:a.skillInstanceId,ruleId:a.ruleId,faultName:'落地摔倒（与D判定共用事件）',deduction:a.amount,derivedFromIncident:true,incidentId:a.incidentId}))];
 }
 const api={...previous,id,adjudicate,displayFaults,decorate:rule=>({...previous.decorate(rule),policyId:id}),resolve:(ruleId,rules)=>({...previous.resolve(ruleId,rules),policyId:id})};
 api.forProfile=profile=>profile===id?api:previous.forProfile(profile);api.supportedProfiles=[...previous.supportedProfiles,id];return Object.freeze(api);
});
