/* D44: source-reviewed turn falls and specific exclusion rules; E1/E2/E3 unchanged. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./manual_e_policy_v3.js'),require('./scoring_incidents_v2.js'),()=>({}),()=>require('./d_rules_v2.js'));
 else root.ManualEPolicy=factory(root.ManualEPolicy,root.ScoringIncidents,()=>root.currentRoutineData||{},()=>root.DRecognition);
})(typeof window==='object'?window:globalThis,function(previous,I,metadata,dPolicy){
 'use strict';
 const id='user-cop-e-v4',copy=x=>JSON.parse(JSON.stringify(x)),round=x=>Math.round(x*1000)/1000,base=previous.forProfile('user-cop-e-v2');
 const turnFalls=new Set(['landing_hand_support','landing_kneel_sit_on_mat','landing_fall_on_mat']);
 const profileOptions=o=>({performanceId:metadata().incidentPerformanceId,...o});
 function eligible(r,s,context={}){if(['landing_extra_step_hop','landing_large_step_jump'].includes(r.id)&&dPolicy()?.traits(s).leap&&context.twoFootLanding!==true)return false;if(s.id.startsWith('2.')&&(turnFalls.has(r.id)||r.id==='landing_hand_touch_mat'))return turnFalls.has(r.id)||context.unplannedContact===true;return base.eligible(r,s,context);}
 function validate(r,s,context={}){if(s.id.startsWith('2.')&&(turnFalls.has(r.id)||r.id==='landing_hand_touch_mat'))return (r.target_tags||[]).includes('all')&&eligible(r,s,context);return eligible(r,s,context)&&base.validate(r,s,context);}
 function family(ruleId){return ['landing_extra_step_hop','landing_large_step_jump'].includes(ruleId)?'landing_step':['landing_hand_touch_mat','landing_hand_support'].includes(ruleId)?'landing_contact':base.family(ruleId);}
 function decorate(rule){const r={...base.decorate(rule),policyId:id};if(turnFalls.has(r.id)||r.id==='landing_hand_touch_mat'){r.sourcePages=[37];r.helpDeskPages=[39,40,41];}return r;}
 const resolve=(ruleId,rules)=>decorate(base.resolve(ruleId,rules));
 function adjudicate(tracks,artistry,rules,options={}){
  options=profileOptions(options);I.validate(tracks);const groups=I.groups(tracks,options.performanceId),assessed=[];
  for(const t of tracks)for(const [index,f]of(t.manualDeductions||[]).entries()){
   if(f.isDScore||!I.active(f,options.performanceId))continue;
   const s=t.skills?.[f.skillIdx],r=resolve(f.ruleId,rules),event=f.scoringEvent;
   if(!s||!Number.isInteger(f.skillIdx)||!f.skillInstanceId||s.instanceId!==f.skillInstanceId||!event)throw Error('新版判罚必须关联本次事件和动作实例。');
   if(!validate(r,s,f.context)||r.target_tags?.includes('global')||typeof f.deduction!=='number'||!r.amounts.includes(f.deduction))throw Error('此动作、条件或金额不适用该扣分项目。');
   const phase=base.phase(r,s);if(event.phase!==phase||f.phase&&f.phase!==phase)throw Error('判罚事件阶段与规则不一致。');
   assessed.push({sourceId:t.id+':'+index,trackId:t.id,skillInstanceId:s.instanceId,ruleId:r.id,requested:f.deduction,amount:f.deduction,phase,landingId:phase==='landing'?(f.landingId||s.instanceId+':landing-1'):null,isFall:I.falls.includes(r.id),incidentId:event.id,occurrenceId:event.occurrenceId,performanceId:event.performanceId});
  }
  const buckets=new Map();for(const a of assessed){const key=a.isFall?'fall|'+a.incidentId:a.incidentId+'|'+a.occurrenceId+'|'+family(a.ruleId);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(a);}
  const suppress=(a,winner,reason)=>{a.amount=0;a.suppressedBy=winner.sourceId;a.reason=reason;};
  for(const list of buckets.values()){const winner=list.reduce((a,b)=>b.requested>a.requested?b:a);for(const a of list)if(a!==winner)suppress(a,winner,a.isFall?'同一次跌倒只记一次':'同一次错误保留最高档位');}
  for(const g of groups){
   let fall=assessed.find(a=>a.incidentId===g.id&&a.isFall&&a.amount>0);
   if(!fall){const t=tracks.find(t=>t.id===g.trackId),s=t.skills[g.skillIdx],r=resolve('landing_fall_on_mat',rules);if(!validate(r,s))throw Error('此动作尚无明确跌倒E映射。');
    fall={sourceId:'incident:'+g.id,trackId:g.trackId,skillInstanceId:g.skillInstanceId,ruleId:r.id,requested:1,amount:1,phase:g.phase,landingId:g.phase==='landing'?s.instanceId+':landing-1':null,isFall:true,incidentId:g.id,occurrenceId:'fall',performanceId:g.performanceId,derivedFromIncident:true,sourceDecisionIds:copy(g.dSourceIds),...(g.phaseWindow?{phaseWindow:copy(g.phaseWindow)}:{})};assessed.push(fall);
   }
   // Help Desk p41: clearly unawarded because feet did not land first => fall only.
   if(g.firstContact==='not-feet-first')for(const a of assessed)if(a.trackId===g.trackId&&a.skillInstanceId===g.skillInstanceId&&!a.isFall)suppress(a,fall,'未先落脚，依Help Desk页41只记摔倒，不叠加该动作执行错误');
   // Touch without falling and support on the same physical contact are alternatives.
   for(const a of assessed)if(a.incidentId===g.id&&a.ruleId==='landing_hand_touch_mat'&&assessed.some(b=>b.incidentId===g.id&&b.ruleId==='landing_hand_support'&&b.occurrenceId===a.occurrenceId))suppress(a,fall,'同一次手接触已按支撑跌倒记录，不再记未摔倒触垫');
  }
  const landings=new Map();for(const a of assessed)if(a.phase==='landing'){if(!landings.has(a.incidentId))landings.set(a.incidentId,[]);landings.get(a.incidentId).push(a);}
  for(const list of landings.values())if(!list.some(a=>a.isFall&&a.amount>0)){let used=0;for(const a of list){a.amount=round(Math.min(a.amount,Math.max(0,.8-used)));used=round(used+a.amount);}}
  const art=base.adjudicate([],artistry,rules),execution=round(assessed.reduce((n,a)=>n+a.amount,0)),fallRows=assessed.filter(a=>a.isFall&&a.amount>0);
  return {...art,policyId:id,incidentPolicy:I.id,effectiveDeductions:assessed,totalDeduction:round(execution+art.artisticDeduction),fallCount:fallRows.length,fallDeduction:round(fallRows.reduce((n,a)=>n+a.amount,0)),fallTrackIds:[...new Set(fallRows.map(a=>a.trackId))],finalEScore:round(Math.max(0,10-execution-art.artisticDeduction)),sharedIncidents:groups};
 }
 function displayFaults(track,rules,options={}){const report=adjudicate([track],[],rules,options),ledger=new Map(report.effectiveDeductions.map(a=>[a.sourceId,a]));return [...(track.manualDeductions||[]).map((f,index)=>({...f,requested:f.deduction,deduction:f.isDScore?0:ledger.get(track.id+':'+index)?.amount||0,...(ledger.get(track.id+':'+index)?.reason?{scoringNote:ledger.get(track.id+':'+index).reason}:{})})),...report.effectiveDeductions.filter(a=>a.derivedFromIncident).map(a=>({skillIdx:track.skills.findIndex(s=>s.instanceId===a.skillInstanceId),skillInstanceId:a.skillInstanceId,ruleId:a.ruleId,faultName:'跌倒（与D判定共用事件）',deduction:a.amount,derivedFromIncident:true,incidentId:a.incidentId}))];}
 const api={...previous,id,incidentProfile:I.id,requiresLandingContext:s=>!!dPolicy()?.traits(s).leap,eligible,validate,family,decorate,resolve,adjudicate,displayFaults};api.forProfile=p=>p===id?api:previous.forProfile(p);api.supportedProfiles=[...previous.supportedProfiles,id];return Object.freeze(api);
});
