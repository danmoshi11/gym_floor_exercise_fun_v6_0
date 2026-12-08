// Read-only scoring explanations plus compact editing controls.
(function(){
    'use strict';
    const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const status={counted:'计入 DV',outside_eight:'未入本次计分槽位',category_limit:'达到类别上限',repeat:'重复，不再计 DV',turn_limit:'同类转体计分限制',not_recognized:'难度未获承认',supporting:'辅助动作，不计 DV',acro_limit:'技巧串数量超限',start_out:'起点出界，难度未承认',not_selected:'未选入 DV',no_dmt_dv:'无下法资格，此项不计DV',after_last_line:'末串后的技巧不计DV'};
    const names={line:'技巧路线',curve:'跳步路线',point:'转体路线',support:'支撑动作',transit:'移动路线'};
    const crNames={cr1:'舞蹈串与劈叉要求',cr2:'空翻含纵轴转体',cr3:'双周空翻',cr4:'前后方向空翻'};
    const number=value=>Number(value||0).toFixed(2);
    const V={
        escape,
        renderPerformances:function(record){
            document.getElementById('escoreHistoryModal')?.remove();const modal=document.createElement('div');modal.id='escoreHistoryModal';modal.className='routine-modal';
            const entries=Array.isArray(record.eScoreHistory)?record.eScoreHistory:[];
            modal.innerHTML=`<div class="routine-modal-body"><header><h3>${escape(record.name)} · E分历史</h3><button type="button" data-close>关闭</button></header>${entries.map((entry,i)=>`<article class="routine-track"><div style="padding:10px"><strong>${escape(entry.name||'表演记录')}</strong><p>E ${number(entry.eScoreReport?.finalEScore)} · ${escape(entry.date||'')}</p><button type="button" data-entry="${i}" data-entry-action="details">查看扣分明细</button>${entry.document?`<button type="button" data-entry="${i}" data-entry-action="load">在独立草稿查看</button>`:'<small>旧记录缺少完整表演快照</small>'}</div></article>`).join('')||'<p>暂无E分记录。</p>'}</div>`;
            modal.onclick=event=>{if(event.target.closest('[data-close]'))modal.remove();const button=event.target.closest('[data-entry]');if(!button)return;const entry=entries[Number(button.dataset.entry)];if(button.dataset.entryAction==='details')window.AppController.viewEScoreDetails(entry.id,record.id);else{modal.remove();window.AppController.loadPerformance(record.id,entry.id);}};document.body.appendChild(modal);
        },
        renderPerformanceDetails:function(entry){
            document.getElementById('escoreDetailsModal')?.remove();const modal=document.createElement('div');modal.id='escoreDetailsModal';modal.className='routine-modal';
            modal.innerHTML=`<div class="routine-modal-body"><header><h3>${escape(entry.name||'扣分明细')}</h3><button type="button">关闭</button></header><p>E ${number(entry.eScoreReport?.finalEScore)}</p><p>${escape(entry.eScoreReport?.simulation ? '游戏模拟结果：非真实动作质量识别' : entry.eScoreReport?.isCustom ? '直接输入的E总分：没有逐动作扣分明细' : entry.eScoreReport?.calculationPolicy === 'confirmed-deductions-v2' ? '用户逐项确认的扣分记录' : '历史评分记录：沿用原有结果')}</p><ul>${(entry.eScoreReport?.details||[]).map(line=>'<li>'+escape(line)+'</li>').join('')||'<li>无扣分明细。</li>'}</ul></div>`;modal.querySelector('button').onclick=()=>modal.remove();document.body.appendChild(modal);
        },
        renderHistory:function(records){
            const grid=document.getElementById('historyGrid');if(!grid)return;
            grid.innerHTML=records.length?records.map((r,i)=>`<article class="routine-track"><header><span>${escape(r.name||r.document?.metadata?.name||'未命名成套')}</span></header><div style="padding:10px"><p>${escape(r.score||'暂存')}</p><small>${escape(r.date||'')}</small><div class="routine-toolbar"><button type="button" data-history-action="load" data-record="${i}">恢复已存版本</button><button type="button" data-history-action="copy" data-record="${i}">复制为新成套</button><button type="button" data-history-action="scores" data-record="${i}">E分历史 (${(r.eScoreHistory||[]).length})</button><button type="button" data-history-action="share" data-record="${i}">复制完整口令</button><button type="button" data-history-action="delete" data-record="${i}">删除</button></div></div></article>`).join(''):'<p class="routine-empty">尚无保存的成套。</p>';
            grid.onclick=event=>{const button=event.target.closest('[data-history-action]');if(!button)return;const r=records[Number(button.dataset.record)];if(!r)return;const A=window.AppController;switch(button.dataset.historyAction){case'load':A.loadRoutine(r.id);break;case'copy':A.loadRoutine(r.id,true);break;case'scores':A.showEScoreHistoryModal(r.id);break;case'share':A.shareFromHistory(r.id);break;case'delete':A.deleteHistory(r.id);break;}};
        },
        render:function(tracks,report,readonly){
            const list=document.getElementById('routineList');if(!list)return;
            const reports=report?.trackReports||[];
            const sourceNames=refs=>(refs||[]).map(ref=>escape(ref.name)).join('、');
            let html='<div class="routine-toolbar"><button type="button" data-action="calculate-d">计算 D 分</button><button type="button" data-action="score-e">E分评分</button><button type="button" data-action="routine-play">随音乐播放成套</button><button type="button" data-action="save">保存草稿</button><button type="button" data-action="versions">编辑版本</button><button type="button" data-action="copy-current">复制为新成套</button><button type="button" data-action="motion">音乐与 3D 演示</button><button type="button" data-action="pose-studio">创作演示动作</button><button type="button" data-action="performance">E分与扣分回放</button><label class="routine-file">导入放映快照<input type="file" accept="application/json,.json" data-action="import-performance"></label><button type="button" data-action="references">真实比赛示例</button><a class="routine-file" href="examples/index.html" target="_blank" rel="noopener">示例工程库</a><button type="button" data-action="undo">撤销</button><button type="button" data-action="redo">重做</button><button type="button" data-action="export">导出成套</button><button type="button" data-action="export-project">导出工程</button><label class="routine-file">打开工程<input type="file" accept=".gymproject,application/json" data-action="import-project"></label><label class="routine-file">导入成套<input type="file" accept="application/json,.json" data-action="import"></label></div>';
            html+='<p class="routine-muted">保存会更新当前成套；独立改编请先复制。历次已评分表演可在 E 分历史中查看。</p>';
            if(readonly)html+='<div class="routine-readonly"><span>已存记录只读，继续改编请使用上方“复制为新成套”。</span></div>';
            if(window.ReferenceRoutines)html+=window.ReferenceRoutines.referenceHTML(window.currentRoutineData?.referenceCompetition);
            if(window.routineNeedsRecalculation)html+='<p class="routine-pending" role="status">成套已修改，原表演成绩待重新计算。</p>';
            const pending=tracks.filter(t=>window.CompositionReview?.pending(t)).length;if(pending)html+=`<p class="routine-pending" role="status">视频核对草稿：${pending}段尚未识别。打开音乐与3D窗口核对分类，再回2D选择技巧；当前不能计算整套D分。路线为未标定估计。</p>`;
            let total=0;
            tracks.forEach((track,ti)=>{
                const detail=reports.find(r=>r.id===track.id),skills=track.skills||[];
                html+=`<section class="routine-track track-card" data-track-index="${ti}" ${readonly?'':'draggable="true"'}><header><span>路线 ${ti+1} · ${window.CompositionReview?.pending(track)?'待识别':names[track.type]||'路线'}</span><span class="routine-route-values">CV ${number(detail?.cvValue)} · 下法 ${number(detail?.dmtBonus)}</span>${readonly?'':`<button type="button" data-action="edit" data-track="${ti}">编辑</button><button type="button" data-action="delete-track" data-track="${ti}">删除路线</button>`}</header>`;
                if(track.type==='transit'){
                    html+='<div class="routine-transit">移动 / 过渡：保留在表演顺序中，不计难度。</div>';
                }else skills.forEach((skill,si)=>{
                    total++;const recognition=detail?.skills?.[si]||{},counted=recognition.dvStatus==='counted';
                    const ePolicy=window.AppController?.getManualEPolicy?.();
                    const faults=(ePolicy?ePolicy.displayFaults(track,window.e_jury_deductions||[]):(track.manualDeductions||[])).filter(f=>f.skillIdx===si||f.scope==='track');
                    if(si>0){const connection=(track.connections||[])[si-1]||track.connectionType||'direct';html+=`<div class="routine-connection"><span aria-label="${connection==='direct'?'直接连接':'间接连接'}">${connection==='direct'?'+':'++'}</span><span>${connection==='direct'?'直接连接':'间接连接'}</span>${readonly?'':`<button type="button" data-action="connection" data-track="${ti}" data-skill="${si-1}">切换</button>${connection==='indirect'&&!skill.ghost&&!skills[si-1].ghost&&[skill,skills[si-1]].every(s=>/^[45]\./.test(s.id)&&!['4.103','4.104'].includes(s.id))?`<button type="button" data-action="indirect" data-track="${ti}" data-skill="${si-1}">补入中间动作</button>`:''}`}</div>`;}
                    html+=`<div class="routine-skill ${counted?'is-counted':''}" data-skill-instance="${escape(skill.instanceId||'')}"><span class="routine-difficulty">${escape(skill.difficulty)}</span><div class="routine-skill-main"><strong>${escape(skill.nameZh?.[0]||skill.nameEn||'未命名动作')}</strong><div class="routine-skill-meta"><span>${escape(skill.id)}</span>${skill.referenceEvidence?`<span title="${escape(skill.referenceEvidence.note||'')}">${escape(window.ReferenceRoutines?.evidenceLabel(skill)||'参考动作')}</span>`:''}<span>${escape(status[recognition.dvStatus]||'待计算')}</span>${recognition.noCR?'<span>CR 不承认</span>':''}${recognition.noCV?'<span>CV 不承认</span>':''}${skill.oobStatus?`<span>出界：${escape(skill.oobStatus)}${skill.oobFoot==='double'?'（双脚）':''}</span>`:''}</div></div><span class="routine-value">${counted?number(ChoreographyEngine.diffValues[recognition.difficulty||skill.difficulty]):'—'}</span>${readonly?'':`<button type="button" data-action="delete-skill" data-track="${ti}" data-skill="${si}" aria-label="删除动作">删除</button>`}</div>`;
                    if(window.currentRoutineData?.dScoreProfile==='user-cop-d-v2'&&window.ScoringIncidents){
                        const oob=track.scoringOOB?.events.filter(e=>e.skillInstanceId===skill.instanceId)||[];
                        html+=`<details class="routine-oob"><summary>出界记录：${oob.length}次</summary><p class="routine-muted">落地出界单独扣ND，不自动取消DV；完全界外起跳另行确认。重复点同档会替换，只有“另一次”才增加次数。</p>${oob.map(e=>`<p>${e.phase==='takeoff'?'完全界外起跳 · D不承认':`落地${e.contact==='double'?'双脚/多部位':'一脚/手'}出界 · ND -${e.contact==='double'?'0.3':'0.1'}`}</p>`).join('')}${readonly?'':`<div class="routine-toolbar">${[['single','落地一处 -0.1'],['double','落地多处 -0.3'],['takeoff','确认完全界外起跳'],['clear','清除此动作记录']].map(([choice,label])=>`<button type="button" data-action="oob" data-track="${ti}" data-skill="${si}" data-choice="${choice}">${label}</button>`).join('')}<button type="button" data-action="oob" data-track="${ti}" data-skill="${si}" data-choice="single" data-repeat="1">另一次一处出界 +0.1</button><button type="button" data-action="oob" data-track="${ti}" data-skill="${si}" data-choice="double" data-repeat="1">另一次多处出界 +0.3</button></div>`}</details>`;
                    }
                    if(recognition.decisions?.length){const changed=recognition.decisions.some(d=>d.group==='recognition'&&d.targetSkillId)||recognition.invalid;
                        if(changed)html+=`<div data-d-recognition style="color:#b91c1c;font-size:12px;padding:6px 12px">${escape(skill.nameZh?.[0])}〔${escape(skill.difficulty)}〕 <span aria-label="D裁改认">→</span> ${recognition.invalid?'不予认可':escape(recognition.name)+'〔'+escape(recognition.difficulty)+'〕'}</div>`;
                    }
                    if(faults.length)html+='<ul class="routine-faults">'+faults.map(f=>`<li>${f.isDScore?'D 裁判定':'E 扣分 -'+number(f.deduction)}：${escape(f.faultName||'未命名判罚')}${f.scoringNote?' · '+escape(f.scoringNote):''}${f.requested!==undefined&&f.requested!==f.deduction?'（原选'+number(f.requested)+'）':''}</li>`).join('')+'</ul>';
                });
                if(!readonly&&window.ScoringIncidents?.hasLegacyOOB(track))html+=`<p class="routine-pending">旧出界次数不明确，保留原算法；清除后需逐次重新记录。<button type="button" data-action="oob" data-track="${ti}" data-skill="0" data-choice="clear-legacy">清除本路线旧出界标记</button></p>`;
                html+='</section>';
            });
            if(!tracks.length)html+='<p class="routine-empty">在场地上绘制路线，再配置动作。</p>';
            html+='<p class="routine-legend">+ 直接连接 · ++ 间接连接 · — 不计入本次 DV。未计分动作仍完整保留。</p>';
            if(report){
                if(report.danceCandidates||report.turnCandidates){
                    html+='<section class="routine-explanation"><h3>D编排条件确认</h3><p class="routine-muted">由用户确认编排技术条件；不会从曲线、动画或音乐自动识别。改变动作后请重新确认。</p>';
                    for(const kind of ['dance','turn'])for(const c of (kind==='dance'?report.danceCandidates:report.turnCandidates)||[]){
                        const text=kind==='dance'?'确认：两跳单脚起跳、首跳单脚落、连续向前无走步停顿':'确认：异腿迈步进入转体，无半蹲';
                        html+=`<div class="routine-rule"><span>${c.names.map(escape).join(' + ')} · ${c.confirmed?'已确认':'待确认'}</span>${readonly||c.confirmed?'':`<button type="button" data-action="confirm-d-condition" data-kind="${kind}" data-track-id="${escape(c.trackId)}" data-first="${escape(c.firstInstanceId)}" data-second="${escape(c.secondInstanceId)}">${text}</button>`}</div>`;
                    }
                    if(!readonly)for(const t of tracks.filter(t=>t.dScoringFacts))html+=`<button type="button" data-action="clear-d-conditions" data-track-id="${escape(t.id)}">撤销本路线技术确认</button>`;
                    html+='</section>';
                }
                html+='<section class="routine-explanation"><h3>构成要求 CR <span>'+number(report.cr)+'</span></h3>';
                for(const [cr,title]of Object.entries(crNames)){const met=!!report.crDetails?.[cr];html+=`<div class="routine-rule"><span>${met?'✓':'○'} ${title}</span><b>${met?'+0.50':'0.00'}</b><small>${met?(sourceNames(report.crEvidence?.[cr])||'当前规则判定满足'):'当前成套未满足此项'}</small></div>`;}
                html+='<h3>连接价值 CV <span>'+number(report.cv)+'</span></h3>';
                let awards=0;
                reports.forEach(r=>(r.cvAwards||[]).forEach(a=>{awards++;html+=`<div class="routine-rule"><span>${a.names.map(escape).join(a.connection==='direct'?' + ':' ++ ')}</span><b>${a.awarded?'+'+number(a.amount):'0.00'}</b><small>${a.difficulties.map(escape).join(' + ')} · ${a.connection==='direct'?'直接':'间接'}连接 · ${a.awarded?'当前规则匹配':escape(a.reason)}</small></div>`;}));
                if(!awards)html+='<p class="routine-muted">没有获得连接加分的组合；连接关系仍保留在动作序列中。</p>';
                html+=`<div class="routine-d-summary"><span>DV <b>${number(report.dv)}</b></span><span>CR <b>${number(report.cr)}</b></span><span>CV <b>${number(report.cv)}</b></span><span>下法 <b>${number(report.dmtBonus)}</b></span><span>D 扣分 <b>-${number((report.compositionPenalty||0)+(report.downgradePenalty||0))}</b></span><span>额外ND <b>-${number(report.additionalNeutralDeduction)}</b></span><span>D <b>${report.incidentIncomplete?'待核落地条件':report.incomplete?'待识别':number(report.totalD)}</b></span></div><p class="routine-muted">依据当前项目规则引擎生成；规则条款的全面复核仍待单独验收。</p></section>`;
            }
            list.innerHTML=html;
            const count=document.getElementById('skillCount');if(count)count.textContent=`${total} 个动作 · ${report?.countedSkills?.length||0}/${report?.maxCountingElements||8} 计分`;
            if(list.dataset.routineBound!=='1'){
                list.dataset.routineBound='1';
                list.addEventListener('click',event=>{
                    const button=event.target.closest('[data-action]');if(!button||button.tagName==='INPUT')return;
                    const action=button.dataset.action,ti=Number(button.dataset.track),si=Number(button.dataset.skill),track=canvasManager.tracks[ti];
                    const state=window.RoutineState;if(!state)return;
                    try{
                        if(action==='confirm-d-condition')window.RoutineActions.confirmCondition(button.dataset.kind,{trackId:button.dataset.trackId,firstInstanceId:button.dataset.first,secondInstanceId:button.dataset.second});else if(action==='clear-d-conditions')window.RoutineActions.clearConditions(button.dataset.trackId);else if(action==='score-e'){if(window.EditorPolicy.allow('canEdit'))window.saveRoutine();}else if(action==='calculate-d')window.RoutineActions.calculateD();else if(action==='routine-play')window.PerformanceStage.openRoutine();else if(action==='export-project')window.ProjectSession.exportFile(state.capture()).catch(e=>ToastManager.show('error','工程未导出',e.message));else if(action==='versions')window.VersionTimeline.open();
                        else if(action==='copy-current')window.AppController.copyCurrentRoutine();
                        else if(action==='indirect')window.IndirectEditor.open(track.id,track.skills[si].instanceId,track.skills[si+1].instanceId);
                        else if(action==='save')window.AppController.saveDraft();
                        else if(action==='pose-studio')window.PoseStudio.open();
                        else if(action==='performance')window.PerformanceStage.open();
                        else if(action==='motion')window.MotionWorkbench.open('2d');
                        else if(action==='references')window.ReferenceRoutines.open();
                        else if(action==='undo')state.undo();else if(action==='redo')state.undo(true);else if(action==='export')state.exportJSON();
                        else if(!window.AppController.isViewingMode && track){
                            if(action==='oob')window.RoutineActions.editOOB(track.id,si,button.dataset.choice,button.dataset.repeat==='1');
                            if(action==='edit')window.AppController.openModalById(track.id);
                            if(action==='delete-skill')window.AppController.removeSkillFromTrack(track.id,si);
                            if(action==='delete-track')window.SidebarInteraction.deleteTrack(ti);
                            if(action==='connection'){track.connections[si]=track.connections[si]==='direct'?'indirect':'direct';window.AppController.markRoutineModified();window.AppController.updateUIRoutineList();}
                        }
                    }catch(e){ToastManager.show('error','操作未完成',e.message);}
                });
                let importSerial=0;
                list.addEventListener('change',async event=>{if(!['import','import-performance','import-project'].includes(event.target.dataset.action))return;const file=event.target.files?.[0];if(!file)return;const serial=++importSerial,workspace=window.WorkspaceManager.workspaces[window.WorkspaceManager.currentIndex]?.id,routine=window.currentRoutineData?.documentId;try{if(file.size>(event.target.dataset.action==='import-project'?window.ProjectArchive.LIMITS.package:4*1024*1024)){ToastManager.show('error','文件过大',event.target.dataset.action==='import-project'?'请选择38MB以内的工程文件。':'请选择4MB以内的成套文件。');return;}const text=await file.text();if(serial!==importSerial)return;if(workspace!==window.WorkspaceManager.workspaces[window.WorkspaceManager.currentIndex]?.id||routine!==window.currentRoutineData?.documentId){ToastManager.show('info','导入已取消','读取期间已切换草稿或成套，请在目标草稿重新选择文件。');return;}if(event.target.dataset.action==='import-project'){await window.ProjectSession.importText(text,()=>serial===importSerial&&workspace===window.WorkspaceManager.workspaces[window.WorkspaceManager.currentIndex]?.id&&routine===window.currentRoutineData?.documentId);}else if(event.target.dataset.action==='import-performance')window.PerformanceStage.openSnapshot(JSON.parse(text));else window.RoutineState.importJSON(text);}catch(e){if(serial===importSerial)ToastManager.show('error','导入未完成',e.message);}finally{if(event.target.files?.[0]===file)event.target.value='';}});
                list.addEventListener('dragstart',event=>{if(event.target.closest('[data-action]'))return;const card=event.target.closest('[data-track-index]');if(card&&!window.AppController.isViewingMode)window.SidebarInteraction.dragStartTrack(event,Number(card.dataset.trackIndex));});
                list.addEventListener('dragover',event=>{if(event.target.closest('[data-track-index]'))event.preventDefault();});
                list.addEventListener('drop',event=>{const card=event.target.closest('[data-track-index]');if(card&&!window.AppController.isViewingMode)window.SidebarInteraction.dropTrack(event,Number(card.dataset.trackIndex));});
                list.addEventListener('dragend',event=>window.SidebarInteraction.dragEndTrack(event));
            }
        }
    };
    window.RoutineView=V;
})();
