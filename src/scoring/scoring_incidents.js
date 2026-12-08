/* D43: explicit observation identities. Old observations are never inferred/migrated.
 * CoP user edition: §8.1.3 p29, §9.3 pp37–38, §13.1 p55. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.ScoringIncidents=factory();
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const id='user-cop-incidents-v1',copy=x=>JSON.parse(JSON.stringify(x)),round=x=>Math.round(x*1000)/1000;
 const falls=new Set(['landing_hand_support','landing_kneel_sit_on_mat','landing_fall_on_mat','landing_feet_not_first']);
 const dFall=f=>f.isDScore&&/^D41:(landing-invalid|fall-after-completion):/.test(f.ruleId||'');
 function bind(skill,performanceId,phase,family,repeat=false){
  if(!skill?.instanceId||typeof performanceId!=='string'||!performanceId)throw Error('判罚缺少本次表演或动作实例。');
  if(!['landing','execution','balance','attempt'].includes(phase))throw Error('判罚阶段无效。');
  const key=performanceId+'|'+skill.instanceId+'|'+(phase==='landing'?'landing-1':phase);
  return {version:1,id:key,performanceId,phase,occurrenceId:repeat?family+'|'+Date.now().toString(36)+'|'+(++bind.serial):family};
 }
 bind.serial=0;
 function validate(tracks){
  const all=new Set();
  for(const t of tracks){
   const members=new Set((t.skills||[]).map(s=>s.instanceId));
   if(t.scoringOOB!=null){
    if(t.scoringOOB.version!==1||!Array.isArray(t.scoringOOB.events))throw Error('出界事件版本或列表无效。');
    if(hasLegacyOOB(t))throw Error('新旧出界记录并存，请先明确旧记录后再重新记录。');
    for(const e of t.scoringOOB.events){
     if(!e||typeof e.id!=='string'||!e.id||all.has(e.id)||!members.has(e.skillInstanceId)||!['landing','takeoff'].includes(e.phase)||!['single','double'].includes(e.contact)||e.phase==='takeoff'&&e.entirelyOutside!==true)throw Error('出界事件身份、动作或阶段无效。');
     if(e.phaseWindow!=null)checkWindow(e.phaseWindow);all.add(e.id);
    }
   }
   for(const f of t.manualDeductions||[]){const e=f.scoringEvent;if(e==null)continue;
    const s=t.skills?.[f.skillIdx];
    if(!s||s.instanceId!==f.skillInstanceId||e.version!==1||typeof e.performanceId!=='string'||!e.performanceId||typeof e.id!=='string'||!e.id||typeof e.occurrenceId!=='string'||!e.occurrenceId||!['landing','execution','balance','attempt'].includes(e.phase))throw Error('评分事件与当前动作实例不一致。');
    const canonical=e.performanceId+'|'+s.instanceId+'|'+(e.phase==='landing'?'landing-1':e.phase);
    if(e.id!==canonical)throw Error('评分事件身份不匹配。');
    if(f.phase&&f.phase!==e.phase)throw Error('评分事件与扣分阶段不一致。');
    if(f.replayPhaseWindow!=null)checkWindow(f.replayPhaseWindow);
   }
  }
  return true;
 }
 function checkWindow(w){if(!Array.isArray(w)||w.length!==2||!w.every(Number.isFinite)||w[0]<0||w[1]>1||w[0]>=w[1])throw Error('评分事件相对时间段无效。');}
 function hasLegacyOOB(t){return !!Number(t.nd)||(t.skills||[]).some(s=>s.oobStatus||s.hasOOB);}
 function active(f,performanceId){return !f.scoringEvent||f.scoringEvent.performanceId===performanceId;}
 function groups(tracks,performanceId){
  validate(tracks);const map=new Map();
  for(const t of tracks)for(const [i,f]of(t.manualDeductions||[]).entries()){
   if(!f.scoringEvent||!active(f,performanceId)||!(dFall(f)||!f.isDScore&&falls.has(f.ruleId)))continue;
   if(f.scoringEvent.phase!=='landing'||!f.isDScore&&f.deduction!==1)throw Error('摔倒事件的阶段或金额不合法。');
   const e=f.scoringEvent;let g=map.get(e.id);
   if(!g){g={id:e.id,performanceId:e.performanceId,trackId:t.id,skillInstanceId:f.skillInstanceId,skillIdx:f.skillIdx,fall:true,firstContact:'unknown',sourceIds:[],dSourceIds:[]};map.set(e.id,g);}
   g.sourceIds.push(t.id+':'+i);if(f.isDScore)g.dSourceIds.push(t.id+':'+i);
   if(f.replayPhaseWindow){if(g.phaseWindow&&JSON.stringify(g.phaseWindow)!==JSON.stringify(f.replayPhaseWindow))throw Error('同一次落地的时间段不一致，请使用同一动作阶段。');g.phaseWindow=copy(f.replayPhaseWindow);}
   const contact=f.ruleId==='landing_feet_not_first'||/^D41:landing-invalid:/.test(f.ruleId)?'not-feet-first':/^D41:fall-after-completion:/.test(f.ruleId)?'feet-first':'unknown';
   if(contact!=='unknown'){if(g.firstContact!=='unknown'&&g.firstContact!==contact)throw Error('同一次落地同时被标记为先落脚与未先落脚，请修正。');g.firstContact=contact;}
  }
  return [...map.values()];
 }
 function projectD(tracks,performanceId,policy,catalog){
  const landing=groups(tracks,performanceId),result=copy(tracks),warnings=[];
  for(const t of result){
   t.manualDeductions=(t.manualDeductions||[]).filter(f=>active(f,performanceId));
   for(const e of t.scoringOOB?.events||[])if(e.phase==='takeoff'){
    const s=t.skills.find(s=>s.instanceId===e.skillInstanceId);s.figInvalid=true;s.oobStatus='start_out';
   }
   for(const g of landing.filter(g=>g.trackId===t.id)){
    const s=t.skills[g.skillIdx],existing=t.manualDeductions.find(f=>dFall(f)&&f.scoringEvent?.id===g.id);
    if(!existing){const code=g.firstContact==='not-feet-first'?'landing-invalid':'fall-after-completion',card=policy.cards(s,catalog).find(r=>r.id.startsWith('D41:'+code+':'));
     if(!card)throw Error('此动作暂无可核验的落地D判定。');
     t.manualDeductions.push({skillIdx:g.skillIdx,skillInstanceId:s.instanceId,isDScore:true,deduction:0,ruleId:card.id,dDecision:policy.decision(card.id,s,catalog)});
    }
    if(g.firstContact==='unknown')warnings.push('落地事件'+g.id+'：已记录摔倒，先落脚条件尚未确认；暂保留DV并标注待核，不宣称完整D分。');
   }
  }
  return {tracks:result,landing,warnings};
 }
 function legacyND(t){
  if(Number(t.nd))return Math.abs(Number(t.nd));
  return round((t.skills||[]).reduce((n,s,i,ss)=>n+(s.oobStatus==='single_out'?.1:s.oobStatus==='double_out'?(i&&ss[i-1].oobStatus==='double_out'?0:.3):s.hasOOB||s.oobStatus==='end'?(s.oobFoot==='double'?.3:.1):0),0));
 }
 function neutral(tracks){validate(tracks);return round(tracks.reduce((n,t)=>n+(t.scoringOOB?t.scoringOOB.events.filter(e=>e.phase==='landing').reduce((a,e)=>a+(e.contact==='double'?.3:.1),0):legacyND(t)),0));}
 function setOOB(track,index,choice,repeat=false){
  if(!['single','double','takeoff'].includes(choice))throw Error('请选择落地单处/多处出界或完全界外起跳。');
  const t=copy(track),s=t.skills?.[index];if(!s?.instanceId||t.type==='transit')throw Error('请选择一个计分动作实例。');
  if(!t.scoringOOB&&hasLegacyOOB(t))throw Error('本路线有旧出界记录，无法辨认次数；请先用“清除本路线旧出界标记”，再逐次记录。');
  t.scoringOOB=t.scoringOOB||{version:1,events:[]};const phase=choice==='takeoff'?'takeoff':'landing';
  const old=t.scoringOOB.events.find(e=>e.skillInstanceId===s.instanceId&&e.phase===phase);
  if(!repeat)t.scoringOOB.events=t.scoringOOB.events.filter(e=>e.skillInstanceId!==s.instanceId||e.phase!==phase);
  t.scoringOOB.events.push({id:!repeat&&old?old.id:'oob|'+s.instanceId+'|'+Date.now().toString(36)+'|'+(++bind.serial),skillInstanceId:s.instanceId,phase,contact:choice==='single'?'single':'double',...(phase==='takeoff'?{entirelyOutside:true}:{}),source:'user-confirmed'});
  validate([t]);return t;
 }
 function clearOOB(track,index){const t=copy(track),s=t.skills?.[index];if(!s)throw Error('动作已改变。');if(t.scoringOOB)t.scoringOOB.events=t.scoringOOB.events.filter(e=>e.skillInstanceId!==s.instanceId);return t;}
 function clearLegacyOOB(track){const t=copy(track);delete t.nd;delete t.hasOOB;t.figNoCV=false;for(const s of t.skills||[]){if(s.oobStatus||s.hasOOB){s.figInvalid=false;delete s.oobStatus;delete s.hasOOB;delete s.oobFoot;}}delete t.scoringOOB;return t;}
 return Object.freeze({id,falls:[...falls],bind,validate,groups,projectD,neutral,setOOB,clearOOB,clearLegacyOOB,hasLegacyOOB,active});
});
