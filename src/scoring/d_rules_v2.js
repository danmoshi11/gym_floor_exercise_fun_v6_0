/* D42: source-backed composition calculations, using stable D41 recognition records.
 * Partial rules review. User confirmations describe planned execution, not video analysis. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./d_recognition.js'));
 else root.DRecognition=factory(root.DRecognition);
})(typeof window==='object'?window:globalThis,function(previous){
 'use strict';
 const id='user-cop-d-v2',copy=x=>JSON.parse(JSON.stringify(x)),round=x=>Math.round(x*1000)/1000;
 const set=s=>new Set(s.split(' '));
 const handFlight=set('3.105 3.105b 3.305 3.106 3.107 3.107b 3.207');
 const aerial=set('4.103 4.104'),oneFootSaltos=set('4.105-tuck 4.105-pike');
 const doubles=set('4.501 4.601-180 4.601-pike 4.505 4.605 4.805 5.402-tuck 5.402-pike 5.502-tuck360 5.502-pike360 5.602 5.802 5.1002 5.603 5.703 5.803 5.903');
 const twisting360=set('4.201-360tuck 4.302-360 4.302-540 4.402 4.502 4.602 5.201-360layout 5.201-360tuck 5.301-540 5.301-720 5.401 5.501 5.601 5.502-tuck360 5.502-pike360 5.602 5.802 5.1002 5.803 5.903 5.304');
 const arabian=set('4.205-tuck 4.205-pike 4.505 4.605 4.805');
 const leaps=set('1.101 1.201 1.301 1.202 1.302 1.402-tour 1.301-switch 1.302-switch 1.402 1.204 1.105 1.305 1.405 1.309 1.409 1.409b 1.111 1.111b 1.211 1.311 1.112 1.112b 1.212');
 const hopOrJump=set('1.110 1.310 1.213 1.313 1.114 1.214 1.514');
 const splitLeaps=set('1.101 1.201 1.301 1.202 1.302 1.402-tour 1.301-switch 1.302-switch 1.402 1.204 1.305 1.405 1.309 1.409 1.409b');
 const tuckTurns=set('2.207 2.407 2.507');
 function traits(s){const n=typeof s?.id==='string'?s.id:'',salto=/^[45]\./.test(n)&&!aerial.has(n);return {salto,handFlight:handFlight.has(n),acroFlight:salto||handFlight.has(n),twoFootSalto:salto&&!oneFootSaltos.has(n),dance:/^[12]\./.test(n),acro:/^[345]\./.test(n),leap:leaps.has(n),hopOrJump:hopOrJump.has(n),split:splitLeaps.has(n),oneLegTurn:n.startsWith('2.')&&n!=='2.208',double:doubles.has(n),twist360:twisting360.has(n),direction:salto?(n.startsWith('5.')?'bwd':arabian.has(n)?'fwd':oneFootSaltos.has(n)?'side':'fwd'):null};}
 function key(s){if(s.id==='1.301-switch')return 'cop:1.205';if(s.id==='1.302-switch')return 'cop:1.304';if(s.id==='1.402')return 'cop:1.404';if(s.id==='1.402-tour')return 'cop:1.402';if(s.id.startsWith('1.'))return 'cop:'+s.id.replace(/[bcd]$/,'');return previous.key(s);}
 const value=s=>(s.difficulty.charCodeAt(0)-64)/10;
 const edge=(t,i)=>(t.connections||[])[i]||t.connectionType||'direct';
 function continuous(t,i){return edge(t,i)==='direct'||edge(t,i)==='indirect'&&(traits(t.skills[i]).handFlight||traits(t.skills[i+1]).handFlight);}
 function factPair(t,a,b,kind){const x=kind==='dance'?t.dScoringFacts?.dancePassage:(t.dScoringFacts?.turnConnections||[]).find(f=>f.firstInstanceId===a.instanceId&&f.secondInstanceId===b.instanceId);return !!x&&x.version===1&&x.firstInstanceId===a.instanceId&&x.secondInstanceId===b.instanceId&&x.firstSkillId===a.id&&x.secondSkillId===b.id&&(kind==='dance'?x.firstTakeoff==='one-foot'&&x.secondTakeoff==='one-foot'&&x.firstLanding==='one-foot'&&x.continuous===true&&x.travel==='forward':x.oppositeLeg===true&&x.noDemiPlie===true);}
 function lineSegments(t){const lines=[];let start=0;while(start<t.skills.length){if(!traits(t.skills[start]).acroFlight){start++;continue;}let end=start;while(end+1<t.skills.length&&traits(t.skills[end+1]).acroFlight&&continuous(t,end))end++;const flight=t.skills.slice(start,end+1);if(flight.length>=2&&flight.some(s=>traits(s).twoFootSalto)){let mixedEnd=end;while(mixedEnd+1<t.skills.length&&t.skills[mixedEnd+1].id.startsWith('1.')&&edge(t,mixedEnd)==='direct')mixedEnd++;lines.push({start,end,mixedEnd});}start=end+1;}return lines;}
 function calculate(input,options={}){
  const projection=prepare(input,options.catalog||previous.catalog()),tracks=projection.tracks;
  const report={policyId:id,dv:0,cr:0,cv:0,dmtBonus:0,compositionPenalty:0,downgradePenalty:0,totalD:0,additionalNeutralDeduction:projection.neutralDeduction,recognitionDecisions:projection.decisions,partialRuleReview:true,warnings:[],countedSkills:[],crDetails:{cr1:false,cr2:false,cr3:false,cr4:false},crEvidence:{cr1:[],cr2:[],cr3:[],cr4:[]},danceCandidates:[],turnCandidates:[],acroLines:[],maxCountingElements:8};
  const refs=s=>({...s._trace,name:s.nameZh[0]});let ordinal=0;
  for(const [ti,t]of tracks.entries()){
   t._index=ti;t.cvValue=0;t.dmtBonus=0;t._cvAwards=[];
   t.skills.forEach((s,si)=>{const e=t._dEffects[si]||{};s._trace={trackId:t.id,skillIndex:si,instanceId:s.instanceId,dvStatus:'not_selected'};s._invalid=!!s.figInvalid&&!['single_out','double_out','end'].includes(s.oobStatus)||['start','start_out'].includes(s.oobStatus)||!!e.no_dv;s._noCV=!!e.no_cv;s._noCR=!!e.no_cr;s._noDMT=!!e.no_dismount_bonus;s._blocked=false;});
   if(t.type==='transit')continue;
   for(const segment of lineSegments(t)){ordinal++;const l={id:t.id+':acro:'+segment.start,trackId:t.id,trackIndex:ti,ordinal,counting:ordinal<=4,...segment};report.acroLines.push(l);if(!l.counting){for(let i=l.start;i<=l.mixedEnd;i++)t.skills[i]._blocked='acro_limit';report.warnings.push('第'+ordinal+'条技巧串超出四串限制，不计入DV/CV。');}}
  }
  const lines=report.acroLines.filter(l=>l.counting),last=lines[lines.length-1];
  if(last)for(const t of tracks)for(const [si,s]of t.skills.entries())if(traits(s).acro&&(t._index>last.trackIndex||t._index===last.trackIndex&&si>last.mixedEnd)&&!s._blocked)s._blocked='after_last_line';
  let pool=[],seen=new Set(),tuckSeen=false;
  for(const t of tracks)for(const s of t.skills){
   if(t.type==='transit'){s._trace.dvStatus='transit';continue;}
   if(s._invalid){s._trace.dvStatus='not_recognized';continue;}
   if(s.ghost){s._trace.dvStatus='supporting';continue;}
   if(s._blocked){s._trace.dvStatus=s._blocked;continue;}
   if(seen.has(key(s))){s._trace.dvStatus='repeat';continue;}
   if(tuckTurns.has(s.id)&&tuckSeen){s._trace.dvStatus='turn_limit';continue;}
   seen.add(key(s));if(tuckTurns.has(s.id))tuckSeen=true;pool.push(s);
  }
  let dmt=null;
  if(last&&lines.length>1){const t=tracks[last.trackIndex];dmt=pool.filter(s=>s._trace.trackId===t.id&&s._trace.skillIndex>=last.start&&s._trace.skillIndex<=last.end&&traits(s).salto).sort((a,b)=>value(b)-value(a))[0]||null;}
  // A single line does not supply a credited dismount; omit its highest salto DV.
  if(lines.length===1){const l=lines[0],t=tracks[l.trackIndex],omitted=pool.filter(s=>s._trace.trackId===t.id&&s._trace.skillIndex>=l.start&&s._trace.skillIndex<=l.end&&traits(s).salto).sort((a,b)=>value(b)-value(a))[0];if(omitted){pool=pool.filter(s=>s!==omitted);omitted._trace.dvStatus='no_dmt_dv';}}
  const attempted=lines.length>=2,missing=!dmt;
  report.maxCountingElements=missing?7:8;
  if(missing&&!attempted){report.additionalNeutralDeduction=round(report.additionalNeutralDeduction+.5);report.warnings.push('没有可承认的下法尝试：ND 0.50从最终成绩扣除，不减D分。');}
  if(missing)report.warnings.push('下法DV未获承认，最多计7项；已尝试但未先落脚或重复时，不再扣无下法尝试0.50。');
  const maxAcro=missing?4:5,maxDance=5;let acro=0,dance=0;
  function count(s){const isDance=traits(s).dance;if(isDance)dance++;else acro++;s._trace.dvStatus='counted';report.countedSkills.push(s);}
  if(dmt)count(dmt);
  for(const s of pool.filter(s=>s!==dmt).sort((a,b)=>value(b)-value(a))){const isDance=traits(s).dance;if(report.countedSkills.length>=report.maxCountingElements){s._trace.dvStatus='outside_eight';continue;}if(isDance?dance>=maxDance:acro>=maxAcro){s._trace.dvStatus='category_limit';continue;}count(s);}
  if(dance<3)report.warnings.push('舞蹈类计分动作不足3项，不能用额外技巧替代其名额。');
  if(acro<(missing?2:3))report.warnings.push('技巧类计分动作不足，计分槽位未填满。');
  if(missing)report.warnings.push('7项类别槽位采用本模型的缺失下法分配（舞蹈最多5、技巧最多4），边界解释仍待专业复核。');
  report.dv=round(report.countedSkills.reduce((n,s)=>n+value(s),0));
  report.dismount={attempted,credited:!!dmt,instanceId:dmt?.instanceId||null,trackId:dmt?last.trackId:null,difficulty:dmt?.difficulty||null,missingAttemptND:missing&&!attempted ? 0.5 : 0};
  if(dmt&&lines.length>2&&value(dmt)>=.4&&!tracks[last.trackIndex].skills.slice(last.start,last.mixedEnd+1).some(s=>s._noDMT||s._invalid)){report.dmtBonus=.2;tracks[last.trackIndex].dmtBonus=.2;}
  // CR is not limited to the highest DV selection, but needs recognized execution.
  const eligible=(s)=>!s._invalid&&!s.ghost&&!s._noCR&&!s._blocked;
  for(const l of lines){const t=tracks[l.trackIndex];for(const s of t.skills.slice(l.start,l.end+1).filter(eligible)){const tr=traits(s);if(!tr.salto)continue;if(tr.twist360){report.crDetails.cr2=true;report.crEvidence.cr2.push(refs(s));}if(tr.double){report.crDetails.cr3=true;report.crEvidence.cr3.push(refs(s));}if(tr.direction==='fwd')report.crEvidence.cr4.push({...refs(s),direction:'fwd'});if(tr.direction==='bwd')report.crEvidence.cr4.push({...refs(s),direction:'bwd'});}}
  report.crDetails.cr4=report.crEvidence.cr4.some(s=>s.direction==='fwd')&&report.crEvidence.cr4.some(s=>s.direction==='bwd');
  for(const [ti,t]of tracks.entries())for(let i=0;i<t.skills.length-1;i++){const a=t.skills[i],b=t.skills[i+1],ta=traits(a),tb=traits(b);if(t.type==='transit'||!eligible(a)||!eligible(b)||!(ta.leap||ta.hopOrJump)||!(tb.leap||tb.hopOrJump)||key(a)===key(b)||!ta.split&&!tb.split)continue;const original=input[ti],oa=original.skills[i],ob=original.skills[i+1],confirmed=factPair(original,oa,ob,'dance');report.danceCandidates.push({trackId:t.id,firstInstanceId:oa.instanceId,secondInstanceId:ob.instanceId,firstSkillId:oa.id,secondSkillId:ob.id,names:[a.nameZh[0],b.nameZh[0]],confirmed});if(confirmed){report.crDetails.cr1=true;report.crEvidence.cr1=[refs(a),refs(b)];}}
  for(const [k,ok]of Object.entries(report.crDetails)){if(ok)report.cr+=.5;else report.warnings.push(k.toUpperCase()+'尚未满足或条件未确认。');}
  // CV is calculated per actual direct/bridged chain, rather than geometric tool type.
  const cvUsed=new Set();
  for(const t of tracks)for(let i=0;i<t.skills.length-1;i++)if(edge(t,i)==='indirect'&&traits(t.skills[i]).salto&&traits(t.skills[i+1]).salto)report.warnings.push('间接连接缺少明确辅助动作；请补入踺子/手翻等实际连接动作，当前不凭++符号给CV。');
  for(const [ti,t]of tracks.entries()){
   if(t.type==='transit')continue;
   const nodes=t.skills.map((s,i)=>({s,i})).filter(n=>!traits(n.s).handFlight);
   function relation(a,b){if(b.i===a.i+1)return edge(t,a.i)==='direct'?'direct':null;const mids=t.skills.slice(a.i+1,b.i);return mids.length&&mids.every(s=>traits(s).handFlight&&!s._invalid&&!s._noCV)&&Array.from({length:b.i-a.i},(_,j)=>continuous(t,a.i+j)).every(Boolean)?'indirect':null;}
   let start=0;
   while(start<nodes.length){let end=start;while(end+1<nodes.length&&relation(nodes[end],nodes[end+1])&&!nodes[end].s._noCV&&!nodes[end+1].s._noCV&&!nodes[end].s._invalid&&!nodes[end+1].s._invalid)end++;
    const seq=nodes.slice(start,end+1),local=new Map(),available=seq.map((n,i)=>{const s=n.s,k=key(s),prior=local.get(k)||[];prior.push(i);local.set(k,prior);return !s._invalid&&!s._noCV&&!s.ghost&&!s._blocked&&!cvUsed.has(k)&&prior.length<=2&&(!(traits(s).dance)&&prior.length===2?i===prior[0]+1&&relation(seq[prior[0]],n)==='direct':prior.length===1);});
    const candidates=[];
    function award(a,b,amount,connection){if(!amount||!available.slice(a,b+1).every(Boolean))return;candidates.push({a,b,amount,connection});}
    for(let j=0;j<seq.length-1;j++){const a=seq[j].s,b=seq[j+1].s,ta=traits(a),tb=traits(b),va=value(a)*10,vb=value(b)*10,kind=relation(seq[j],seq[j+1]),lo=Math.min(va,vb),hi=Math.max(va,vb);let amount=0;
     if(ta.salto&&tb.salto){amount=kind==='direct'?(hi>=5?.2:hi>=4&&lo>=2?.2:hi>=4?.1:lo>=3?.1:0):(hi>=4&&lo>=3?.2:hi>=4&&lo>=2?.1:0);}
     else if(ta.salto&&b.id.startsWith('1.')&&kind==='direct')amount=va>=5&&vb>=1||va>=4&&vb>=2?.1:0;
     else if(ta.oneLegTurn&&tb.oneLegTurn&&kind==='direct'&&hi>=4&&lo>=2){const oa=input[ti].skills[seq[j].i],ob=input[ti].skills[seq[j+1].i],confirmed=factPair(input[ti],oa,ob,'turn');report.turnCandidates.push({trackId:t.id,firstInstanceId:oa.instanceId,secondInstanceId:ob.instanceId,firstSkillId:oa.id,secondSkillId:ob.id,names:[a.nameZh[0],b.nameZh[0]],confirmed});if(confirmed)amount=.1;}
     award(j,j+1,amount,kind);
     if(j+2<seq.length&&seq.slice(j,j+3).every(n=>traits(n.s).salto)&&(kind==='indirect'||relation(seq[j+1],seq[j+2])==='indirect')){const lastValue=value(seq[j+2].s)*10;if(lastValue>=4)award(j,j+2,lastValue>=5?.2:.1,'indirect');}
    }
    // Disjoint edge intervals may share the middle endpoint of successive awards.
    const memo=new Map();
    const solve=i=>{if(memo.has(i))return memo.get(i);if(i>=seq.length-1)return {value:0,items:[]};let best=solve(i+1);for(const a of candidates.filter(a=>a.a===i)){const next=solve(a.b),sum=round(a.amount+next.value);if(sum>best.value)best={value:sum,items:[a,...next.items]};}memo.set(i,best);return best;};
    for(const a of solve(0).items){const used=seq.slice(a.a,a.b+1).map(n=>n.s);t._cvAwards.push({trackId:t.id,skillIndices:seq.slice(a.a,a.b+1).map(n=>n.i),names:used.map(s=>s.nameZh[0]),difficulties:used.map(s=>s.difficulty),connection:a.connection,amount:a.amount,awarded:true});for(const s of used)cvUsed.add(key(s));t.cvValue=round(t.cvValue+a.amount);}
    start=end+1;
   }
   report.cv=round(report.cv+t.cvValue);
  }
  report.totalD=round(report.dv+report.cr+report.cv+report.dmtBonus);
  report.trackReports=tracks.map(t=>({id:t.id,cvValue:t.cvValue,dmtBonus:t.dmtBonus,cvAwards:t._cvAwards,skills:t.skills.map(s=>({...s._trace,id:s.id,name:s.nameZh[0],difficulty:s.difficulty,invalid:s._invalid,noCR:s._noCR,noCV:s._noCV,ghost:!!s.ghost,original:s._dOriginal,decisions:s._dDecisions}))}));
  report.warnings.unshift('D42：按本版技巧串/构成与连接模型试算；未完成132项及全部技术条件的专业复核。');
  return report;
 }
 function validateFacts(tracks){for(const t of tracks){const f=t.dScoringFacts;if(f==null)continue;if(!f||f.version!==1||f.turnConnections!=null&&!Array.isArray(f.turnConnections))throw Error('D编排确认数据版本无效。');for(const x of [f.dancePassage,...(f.turnConnections||[])].filter(Boolean)){if(x.version!==1||['firstInstanceId','secondInstanceId','firstSkillId','secondSkillId'].some(k=>typeof x[k]!=='string'||!x[k]))throw Error('D编排确认身份无效。');}}}
 function prepare(tracks,items){validateFacts(tracks);const safe=copy(tracks);for(const t of safe)if(t.type==='transit')t.skills=[];return previous.prepare(safe,items||previous.catalog());}
 function confirm(input,candidate,kind,options={}){if(!['dance','turn'].includes(kind))throw Error('未知技术确认类型。');const tracks=copy(input),t=tracks.find(t=>t.id===candidate.trackId);if(!t)throw Error('路线已改变。');const report=calculate(tracks,options),list=kind==='dance'?report.danceCandidates:report.turnCandidates,c=list.find(c=>c.trackId===candidate.trackId&&c.firstInstanceId===candidate.firstInstanceId&&c.secondInstanceId===candidate.secondInstanceId);if(!c)throw Error('所选动作不符合当前确认条件。');const common={version:1,firstInstanceId:c.firstInstanceId,secondInstanceId:c.secondInstanceId,firstSkillId:c.firstSkillId,secondSkillId:c.secondSkillId};t.dScoringFacts=t.dScoringFacts||{version:1};if(kind==='dance')t.dScoringFacts.dancePassage={...common,firstTakeoff:'one-foot',secondTakeoff:'one-foot',firstLanding:'one-foot',continuous:true,travel:'forward'};else{t.dScoringFacts.turnConnections=(t.dScoringFacts.turnConnections||[]).filter(x=>x.firstInstanceId!==c.firstInstanceId||x.secondInstanceId!==c.secondInstanceId);t.dScoringFacts.turnConnections.push({...common,oppositeLeg:true,noDemiPlie:true});}return tracks;}
 const api={...previous,id,traits,key,calculate,prepare,confirm,validateFacts,additionalNeutralDeduction:tracks=>calculate(tracks).additionalNeutralDeduction};
 api.forProfile=profile=>profile===id?api:profile===previous.id?previous:null;api.supportedProfiles=[previous.id,id];return Object.freeze(api);
});
