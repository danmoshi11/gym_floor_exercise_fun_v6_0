/* User-supplied CoP (2024-07-01) + Help Desk (April 2026), targeted E policy v1.
 * This version is immutable once released. It is not a full professional rules audit. */
(function(root){
 'use strict';
 const id='user-cop-e-v1',copy=x=>JSON.parse(JSON.stringify(x)),round=x=>Math.round(x*1000)/1000;
 const set=s=>new Set(s.split(' '));
 const doubles=set('4.501 4.601-180 4.601-pike 4.505 4.605 4.805 5.402-tuck 5.402-pike 5.502-tuck360 5.502-pike360 5.602 5.802 5.1002 5.603 5.703 5.803 5.903');
 const twisting=set('4.201-360tuck 4.201-180tuck 4.201-180pike 4.601-180 4.202-180 4.302-360 4.302-540 4.402 4.502 4.602 5.201-360layout 5.201-360tuck 5.201-180 5.301-540 5.301-720 5.401 5.501 5.601 5.502-tuck360 5.502-pike360 5.602 5.802 5.1002 5.703 5.803 5.903 5.204 5.304');
 const nonflight=set('3.101 3.201 3.103 3.203 3.104');
 const balance=set('landing_lack_of_balance_small landing_lack_of_balance_med');
 const fallRules=set('landing_hand_support landing_kneel_sit_on_mat landing_fall_on_mat landing_feet_not_first');
 const withdrawn=set('twist_crossing_legs_med twist_crossing_legs_large legs_apart_knees_large landing_lack_of_balance_large tuck_imprecise_2_med pike_imprecise_2_med balk_small balk_large body_posture_not_straight_med');
 const artistryAmounts={art_posture:[.1,.2],art_music_express:[.1,.2,.3],art_music_connect:[.1,.2,.3]};
 const source={copSHA256:'12a2365b45e980c3a9b4215da59cab39ef7bb177deaec6aaf10b5dcd2ad3544a',helpDeskSHA256:'01c9a03cd8faf9cb0e200b0c60f4704702c2fdc8c2d228d6775357b71cc4d42c'};
 function traits(s){
  if(!s||typeof s.id!=='string')throw Error('缺少动作编号。');
  const n=s.id,family=n.startsWith('1.')?'dance-flight':n.startsWith('2.')?'ground-turn':n.startsWith('3.')?'support':/^[45]\./.test(n)?'acro':'unknown';
  return {skillId:n,family,airborne:family==='dance-flight'||family==='acro'||family==='support'&&!nonflight.has(n),salto:/^[45]\./.test(n)&&!['4.103','4.104'].includes(n),rotations:doubles.has(n)?2:1,axialTwist:twisting.has(n),review:'targeted-traits-not-complete-professional-audit'};
 }
 function phase(rule,s){const t=traits(s);return rule.category==='landing'?(t.family==='ground-turn'?'balance':'landing'):rule.id?.startsWith('balk_')?'attempt':'execution';}
 function eligible(rule,s,context={}){
  const t=traits(s),r=rule.id||'';
  if(withdrawn.has(r))return false;
  if(r==='balk_med')return t.family==='acro'&&context.attemptNoElement===true;
  if(/^body_posture_not_straight_/.test(r))return t.family!=='ground-turn'&&t.family!=='dance-flight';
  if(/^twist_crossing_legs_/.test(r))return r==='twist_crossing_legs_small'&&t.salto&&t.axialTwist;
  if(/^legs_apart_knees_/.test(r)&&t.family==='ground-turn')return false;
  if(rule.category==='landing'&&t.family==='ground-turn')return balance.has(r);
  if(rule.category==='landing'&&!t.airborne)return false;
  if(/^(tuck|pike)_imprecise_/.test(r))return t.salto&&!t.axialTwist;
  return true;
 }
 function decorate(rule){
  const r=copy(rule);r.policyId=id;r.sourcePages=r.category==='artistry'?[57]:['general','landing'].includes(r.category)?[37]:[];r.sourceReview=r.sourcePages.length?'targeted-source-row':'pending-per-rule-source-review';
  if(artistryAmounts[r.id])r.amounts=[...artistryAmounts[r.id]];
  else r.amounts=[r.deduction];
  if(r.id==='balk_med')r.condition='仅本次技巧尝试未完成任何动作；已完成至少一个动作时不适用。';
  if(/^bent_knees_/.test(r.id))r.condition='只记录应伸直部分的错误；规定屈腿或有意编舞屈腿不因弯曲本身扣分。';
  if(r.category==='landing')r.condition='按实际落地错误选择；规定落地方式、弓步例外和转后失衡需分别判断。';
  return r;
 }
 function resolve(ruleId,rules){const r=rules.find(r=>r.id===ruleId);if(!r||withdrawn.has(ruleId))throw Error('此扣分项目不属于当前启用规则。');return decorate(r);}
 function adjudicate(tracks,selected,rules){
  const assessed=[],groups=new Map();let execution=0,fallCount=0,fallDeduction=0;const fallTrackIds=[];
  for(const t of tracks)for(const [index,f]of (t.manualDeductions||[]).entries()){
   if(f.isDScore)continue;
   const r=resolve(f.ruleId,rules),skill=t.skills?.[f.skillIdx];
   if(!skill||!Number.isInteger(f.skillIdx)||!f.skillInstanceId||f.skillInstanceId!==skill.instanceId)throw Error('新判罚必须关联当前动作实例。');
   if(!validate(r,skill,f.context)||r.target_tags?.includes('global'))throw Error('该扣分项目不适用于当前动作或阶段。');
   if(typeof f.deduction!=='number'||!r.amounts.includes(f.deduction))throw Error('该项目不允许此扣分金额。');
   const p=phase(r,skill),fall=fallRules.has(r.id),landingId=p==='landing'?(f.landingId||skill.instanceId+':landing-1'):null;
   if(f.phase&&f.phase!==p)throw Error('判罚阶段与规则不一致。');
   const a={sourceId:t.id+':'+index,trackId:t.id,skillInstanceId:skill.instanceId,ruleId:r.id,requested:f.deduction,amount:f.deduction,phase:p,landingId,isFall:fall};
   assessed.push(a);
   if(p==='landing'){
    const key=t.id+'\u0000'+skill.instanceId+'\u0000'+landingId;
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a);
   }
   if(fall){fallCount++;fallDeduction+=a.amount;if(!fallTrackIds.includes(t.id))fallTrackIds.push(t.id);}
  }
  for(const list of groups.values())if(!list.some(a=>a.isFall)){
   let used=0;for(const a of list){a.amount=round(Math.min(a.requested,Math.max(0,.8-used)));used=round(used+a.amount);}
  }
  for(const a of assessed)execution+=a.amount;
  const artistry=[],seen=new Set();
  for(const f of selected||[]){const r=resolve(f.ruleId||f.id,rules);if(!r.target_tags?.includes('global')||!r.amounts.includes(f.deduction))throw Error('艺术项目或金额不合法。');if(seen.has(r.id))throw Error('同一艺术项目只能选择一个档位。');seen.add(r.id);artistry.push({ruleId:r.id,name:r.name,deduction:f.deduction});}
  const artistic=round(artistry.reduce((sum,f)=>sum+f.deduction,0));
  return {policyId:id,source:copy(source),effectiveDeductions:assessed,artistryItems:artistry,totalDeduction:round(execution+artistic),artisticDeduction:artistic,fallCount,fallDeduction:round(fallDeduction),fallTrackIds,finalEScore:round(Math.max(0,10-execution-artistic))};
 }
 function displayFaults(track,rules){
  const report=adjudicate([track],[],rules),ledger=new Map(report.effectiveDeductions.map(a=>[a.sourceId,a]));
  return (track.manualDeductions||[]).map((f,i)=>({...f,requested:f.deduction,deduction:f.isDScore?f.deduction:ledger.get(track.id+':'+i).amount}));
 }
 function matchesTarget(r,s){const tags=r.target_tags||[],ids=r.target_ids||[],t=traits(s),kind=t.family==='acro'?'acro':t.family==='dance-flight'?'leaps':t.family==='ground-turn'?'turns':'hand_support';return ids.includes(s.id)||tags.includes('all')||tags.includes(kind)||(s.tags||[]).some(v=>tags.includes(v));}
 function validate(r,s,context={}){return matchesTarget(r,s)&&eligible(r,s,context);}
 function family(ruleId){return ruleId.replace(/_(small|med|large)$/,'');}
 const API={id,source,traits,phase,eligible,decorate,resolve,adjudicate,displayFaults,validate,family,withdrawn:[...withdrawn]};if(typeof module==='object'&&module.exports)module.exports=API;else root.ManualEPolicy=API;
})(typeof window==='object'?window:globalThis);
