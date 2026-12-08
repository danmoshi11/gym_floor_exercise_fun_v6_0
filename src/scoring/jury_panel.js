/* D44 native-button jury UI. All changes use ManualJurySystem.applyRule/removeFault. */
(function(){
 'use strict';
 const J=window.ManualJurySystem,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clone=x=>JSON.parse(JSON.stringify(x)),num=n=>Number(n||0).toFixed(1);
 const live=()=>J.getPolicy()?.id==='user-cop-e-v4';
 const ownership=()=>live()&&window.ScoringSession?.current?.status==='judging'&&canvasManager.tracks.includes(J.currentTrack)&&!window.AppController?.isViewingMode;
 const attrs=()=>`data-jury-performance="${esc(window.ScoringSession?.current?.id)}" data-jury-track="${esc(J.currentTrack?.id)}"`;
 const current=()=>J.currentTrack?.skills?.[P.activeIndex];
 const faults=()=>J.appliedFaults.flatMap((items,skillIdx)=>items.map(f=>({...f,skillIdx,skillInstanceId:J.currentTrack.skills[skillIdx].instanceId})));
 const label=r=>J.getPolicy().family(r.id)==='landing_step'?'额外步伐 / 小跳 / 大跨步':r.name.replace(/[（(](小错|中错|大错|砸锅)[）)]/g,'');
 const drag=(ruleId,amount,isDScore,name)=>`draggable="true" ondragstart="ManualJurySystem.dragStart(event,'${encodeURIComponent(JSON.stringify({ruleId,deduction:amount,isDScore,name})).replace(/'/g,'%27')}')" ondragend="ManualJurySystem.dragEnd(event)"`;
 const phaseNames={execution:'动作执行',landing:'落地',balance:'转后平衡',attempt:'空跑尝试'};
 const P={activeIndex:0,phase:'all',selectedOnly:false,
  select(index){if(!ownership()||!Number.isInteger(index)||!J.currentTrack.skills[index])return false;const wasRoute=!!document.activeElement?.getAttribute?.('data-jury-select');this.activeIndex=index;this.render();this.renderRoutes();if(wasRoute)document.getElementById('routineList')?.querySelector?.(`[data-jury-select="${index}"]`)?.focus?.();return true;},
  apply(ruleId,amount,isDScore=false,repeat=false){
   if(!ownership())return false;const s=current(),policy=J.getPolicy();
   try{
    const r=isDScore?J.getDPolicy().cards(s).find(r=>r.id===ruleId):policy.resolve(ruleId,window.e_jury_deductions||[]);if(!r)throw Error('动作或规则已改变。');
    const list=J.appliedFaults[this.activeIndex],match=list.findIndex(f=>isDScore?f.isDScore&&f.ruleId===ruleId:!f.isDScore&&f.ruleId===ruleId&&f.deduction===amount);
    if(match>=0&&!repeat){J.removeFault(this.activeIndex,match);return true;}
    return J.applyRule({ruleId,deduction:isDScore?0:amount,isDScore},this.activeIndex,{repeat});
   }catch(e){window.ToastManager?.show('error','判罚未修改',e.message);return false;}
  },
  remove(index){if(!ownership()||!Number.isInteger(index))return false;J.removeFault(this.activeIndex,index);return true;},
  summary(){
   const t={...J.currentTrack,manualDeductions:faults()},policy=J.getPolicy(),rules=window.e_jury_deductions||[];
   const route=policy.adjudicate([t],[],rules),tracks=canvasManager.tracks.map(x=>x===J.currentTrack?t:x);
   const routine=policy.adjudicate(tracks,window.currentRoutineData?.artistryDeductions||[],rules);
   const meta=window.currentRoutineData,d=ChoreographyEngine.calculateDScore(tracks,{profile:meta.dScoreProfile,incidentProfile:meta.incidentProfile,incidentPerformanceId:meta.incidentPerformanceId});
   return {route,routine,d};
  },
  render(){
   if(!live()||!current())return;const container=document.getElementById('juryCardContainer'),deck=document.getElementById('juryCardDeck');if(!container)return;
   const focused=document.activeElement,focusKey=focused?.getAttribute?.('data-jury-rule'),focusAmount=focused?.getAttribute?.('data-jury-amount'),focusContext=focused?.getAttribute?.('data-jury-context'),focusRemove=focused?.getAttribute?.('data-jury-remove'),focusPrev=focused?.hasAttribute?.('data-jury-prev'),focusNext=focused?.hasAttribute?.('data-jury-next'),focusPhase=focused?.hasAttribute?.('data-jury-phase'),focusSelected=focused?.hasAttribute?.('data-jury-selected');
   deck?.classList.add('uses-click-jury');const s=current(),policy=J.getPolicy(),context=J.skillContext(this.activeIndex),selected=J.appliedFaults[this.activeIndex]||[];
   const search=(document.getElementById('juryCardSearch')?.value||'').trim().toLowerCase(),filter=document.getElementById('juryCardFilter')?.value||'all';
   let summary;try{summary=this.summary();}catch(e){container.innerHTML=`<p role="alert">${esc(e.message)}</p>`;return;}
   const groups=new Map();
   for(const raw of window.e_jury_deductions||[]){let r;try{r=policy.resolve(raw.id,window.e_jury_deductions);}catch{continue;}
    if(!policy.validate(r,s,context)||r.target_tags?.includes('global'))continue;
    const phase=policy.phase(r,s),family=policy.family(r.id),isSelected=selected.some(f=>!f.isDScore&&policy.family(f.ruleId)===family);
    if(this.phase!=='all'&&phase!==this.phase||filter==='d_jury'||this.selectedOnly&&!isSelected||filter==='selected'&&!isSelected)continue;
    if(search&&!r.name.toLowerCase().includes(search)&&!label(r).toLowerCase().includes(search))continue;
    const amounts=r.amounts.filter(n=>!['0.1','0.3'].includes(filter)||n===Number(filter));if(!amounts.length)continue;
    const key=phase+'|'+family;if(!groups.has(key))groups.set(key,{name:label(r),phase,family,choices:[],rules:[]});
    const g=groups.get(key);g.rules.push(r);for(const amount of amounts)if(!g.choices.some(x=>x.amount===amount))g.choices.push({ruleId:r.id,amount});
   }
   const rows=[...groups.values()].map(g=>{
    const own=selected.map((f,index)=>({f,index})).filter(({f})=>!f.isDScore&&policy.family(f.ruleId)===g.family),choice=own.at(-1)?.f,amount=choice?.deduction??g.choices[0].amount,repeatRule=g.choices.find(x=>x.amount===amount)||g.choices[0];
    return `<div class="jury-row"><div><strong>${esc(g.name)}</strong><small>${phaseNames[g.phase]}${own.length?' · '+own.length+'次':''}</small></div><div class="jury-amounts">${g.choices.sort((a,b)=>a.amount-b.amount).map(x=>`<button type="button" ${attrs()} data-jury-rule="${esc(x.ruleId)}" data-jury-amount="${x.amount}" ${drag(x.ruleId,x.amount,false,g.name)} aria-pressed="${own.some(({f})=>f.deduction===x.amount)}">−${num(x.amount)}</button>`).join('')}${g.choices.some(x=>x.amount<1)?`<button type="button" ${attrs()} data-jury-rule="${esc(repeatRule.ruleId)}" data-jury-amount="${repeatRule.amount}" data-jury-repeat="1" title="确实再次发生才另记一次">再记一次</button>`:''}</div></div>`;
   }).join('');
   const dCards=J.getDPolicy().cards(s).filter(r=>!(s.id.startsWith('2.')&&r.id.startsWith('D41:landing-invalid:'))&&(filter!=='e_jury'&&!['0.1','0.3'].includes(filter))&&(!search||(r.fault_condition||'').toLowerCase().includes(search))&&(!this.selectedOnly||selected.some(f=>f.isDScore&&f.ruleId===r.id))&&(filter!=='selected'||selected.some(f=>f.isDScore&&f.ruleId===r.id)));
   const dHTML=dCards.map(r=>{const target=r.decisionSpec?.targetSkillId?J.getDPolicy().catalog().find(x=>x.id===r.decisionSpec.targetSkillId):null,on=selected.some(f=>f.isDScore&&f.ruleId===r.id);return `<button type="button" class="jury-d-choice" ${attrs()} data-jury-rule="${esc(r.id)}" data-jury-d="1" data-jury-amount="0" ${drag(r.id,0,true,r.fault_condition)} aria-pressed="${on}">${target?`<span>${esc(s.nameZh[0])}〔${s.difficulty}〕 <b class="jury-recognition-arrow">→</b> ${esc(target.nameZh[0])}〔${target.difficulty}〕</span>`:`<span>${esc(r.fault_condition)}</span>`}</button>`;}).join('');
   const applied=selected.map((f,index)=>`<li><span>${f.isDScore?'D：':'E 原选 −'+num(f.deduction)+'：'}${esc(f.name||f.faultName||f.ruleId)}</span><button type="button" ${attrs()} data-jury-remove="${index}" aria-label="撤销 ${esc(f.name||f.ruleId)}">撤销</button></li>`).join('');
   const effective=summary.route.effectiveDeductions.filter(f=>f.skillInstanceId===s.instanceId),pending=summary.d.incidentIncomplete;
   const messages=effective.filter(f=>f.reason).map(f=>`<li>${esc(f.reason)}</li>`).join('');
   container.innerHTML=`<div class="jury-panel-v4"><nav class="jury-action-nav" aria-label="选择本次动作"><button type="button" ${attrs()} data-jury-prev ${this.activeIndex===0?'disabled':''}>上一动作</button><div><strong>${esc(s.nameZh?.[0])}〔${s.difficulty}〕</strong><small>路线 ${canvasManager.tracks.indexOf(J.currentTrack)+1} · 动作 ${this.activeIndex+1}/${J.currentTrack.skills.length} · ${esc(s.instanceId)}</small></div><button type="button" ${attrs()} data-jury-next ${this.activeIndex===J.currentTrack.skills.length-1?'disabled':''}>下一动作</button></nav>
    <div class="jury-conditions"><label><input type="checkbox" data-jury-context="attempt" ${attrs()} ${J.attemptNoElement?'checked':''}> 本次技巧尝试未完成任何动作</label>${policy.requiresLandingContext?.(s)?`<label><input type="checkbox" data-jury-context="two-feet" ${attrs()} ${context.twoFootLanding?'checked':''}> 本次实际为双脚落地（才提供步伐扣分）</label>`:''}${policy.traits(s).prescribedFinish==='front-support'||s.id.startsWith('2.')?`<label><input type="checkbox" data-jury-context="contact" ${attrs()} ${context.unplannedContact?'checked':''}> 非规定造型的额外手触垫/支撑</label>`:''}<label><input type="checkbox" data-jury-selected ${attrs()} ${this.selectedOnly?'checked':''}> 仅看已选</label><label>阶段 <select data-jury-phase ${attrs()}>${[['all','全部'],...Object.entries(phaseNames)].map(([value,name])=>`<option value="${value}" ${this.phase===value?'selected':''}>${name}</option>`).join('')}</select></label></div>
    <div class="jury-split"><section class="jury-d-region" aria-label="D承认与改认"><h3>D · 承认与改认</h3><p>确认事实或目标，不另扣E差值。再次点击可撤销。</p>${dHTML||'<p>无匹配项目</p>'}<p class="jury-live-d" role="status">全套D ${pending?'待核条件':summary.d.totalD.toFixed(2)}</p>${pending?'<p role="alert">请确认先落脚或转体完成条件，之后才能结算。</p>':''}</section>
    <section class="jury-e-region" aria-label="E执行扣分"><h3>E · 执行扣分</h3><p>一行一种错误，只列本动作合法档位。相同错误换档；确实再次发生再增加次数。</p>${rows||'<p>没有符合当前筛选的扣分项。</p>'}</section></div>
    <section class="jury-selected"><h3>本动作已选 · 生效E扣 ${num(effective.reduce((n,f)=>n+f.amount,0))}</h3><ul>${applied||'<li>尚无判罚</li>'}</ul>${messages?`<ul class="jury-rule-notes">${messages}</ul>`:''}</section>
    <footer role="status"><span>本路线 E扣 −${num(summary.route.totalDeduction)}</span><span>本轮 E扣 −${num(summary.routine.totalDeduction)}（艺术确认前为暂计）</span><span>ND 单列 −${num(window.ScoringSession.neutralDeduction())}</span></footer></div>`;
   this.bind(container);
   const safe=v=>String(v).replace(/["\\]/g,'\\$&');
   if(focusKey)container.querySelector?.(`[data-jury-rule="${safe(focusKey)}"][data-jury-amount="${safe(focusAmount)}"]`)?.focus?.();
   else if(focusContext)container.querySelector?.(`[data-jury-context="${safe(focusContext)}"]`)?.focus?.();
   else if(focusRemove!=null)(container.querySelector?.(`[data-jury-remove="${safe(focusRemove)}"]`)||container.querySelector?.('[data-jury-prev]'))?.focus?.();
   else if(focusPrev||focusNext)(container.querySelector?.(focusNext?'[data-jury-next]:not(:disabled)':'[data-jury-prev]:not(:disabled)')||container.querySelector?.(focusNext?'[data-jury-prev]':'[data-jury-next]'))?.focus?.();
   else if(focusPhase||focusSelected)container.querySelector?.(focusPhase?'[data-jury-phase]':'[data-jury-selected]')?.focus?.();
  },
  validTarget(button){return ownership()&&button.dataset.juryPerformance===window.ScoringSession.current.id&&button.dataset.juryTrack===J.currentTrack.id;},
  bind(container){if(container.dataset.juryClickBound==='1')return;container.dataset.juryClickBound='1';
   container.addEventListener('click',event=>{const b=event.target.closest('[data-jury-rule],[data-jury-remove],[data-jury-prev],[data-jury-next]');if(!b||!this.validTarget(b))return;
    if(b.dataset.juryRule)this.apply(b.dataset.juryRule,Number(b.dataset.juryAmount),b.dataset.juryD==='1',b.dataset.juryRepeat==='1');
    else if(b.dataset.juryRemove!=null)this.remove(Number(b.dataset.juryRemove));else this.select(this.activeIndex+(b.hasAttribute('data-jury-prev')?-1:1));
   });
   container.addEventListener('change',event=>{const b=event.target;if(!this.validTarget(b))return;if(b.dataset.juryContext==='attempt')J.setAttemptContext(b.checked);else if(b.dataset.juryContext==='contact')J.setContactContext(this.activeIndex,b.checked);else if(b.dataset.juryContext==='two-feet'){J.twoFootLandings=J.twoFootLandings||{};J.twoFootLandings[current().instanceId]=b.checked;this.render();}else if(b.hasAttribute('data-jury-selected')){this.selectedOnly=b.checked;this.render();}else if(b.hasAttribute('data-jury-phase')){this.phase=b.value;this.render();}});
  },
  renderRoutes(){if(!live()||!J.currentTrack)return;const list=document.getElementById('routineList');if(!list)return;
   list.innerHTML=`<div class="jury-route-actions"><h3>执裁本路线</h3><p>选中一次动作，在执裁台点选扣分；也可以拖入卡片。完成后确认本路线。</p>${J.currentTrack.skills.map((s,index)=>`<section class="jury-route-skill"><button type="button" data-jury-select="${index}" ${attrs()} aria-pressed="${index===this.activeIndex}">${index+1}. ${esc(s.nameZh?.[0])}〔${s.difficulty}〕</button><div id="dropZone_${index}" class="drop-zone" ondragover="ManualJurySystem.dragOver(event)" ondragleave="ManualJurySystem.dragLeave(event)" ondrop="ManualJurySystem.drop(event,${index})"></div></section>`).join('')}</div>`;
   list.onclick=event=>{const b=event.target.closest('[data-jury-select]');if(b&&this.validTarget(b))this.select(Number(b.dataset.jurySelect));};J.appliedFaults.forEach((_,i)=>J.updateDropZoneUI(i));
  }
 };
 const deck=J.initCardDeck;J.initCardDeck=function(){if(live())return P.render();document.getElementById('juryCardDeck')?.classList.remove('uses-click-jury');return deck.apply(this,arguments);};
 const show=J.showPanel;J.showPanel=function(track,index,callback){P.activeIndex=0;P.phase='all';P.selectedOnly=false;return show.call(this,track,index,callback);};
 const zones=J.renderJuryDropZones;J.renderJuryDropZones=function(){return live()?P.renderRoutes():zones.apply(this,arguments);};
 const scroll=J.bindScrollEvents;J.bindScrollEvents=function(){if(!live())return scroll.apply(this,arguments);};
 J.onSelectionChanged=function(){if(live()){P.render();P.renderRoutes();}};
 window.JuryPanel=P;
})();
