// ==========================================
// 裁判打分系统 (ManualJurySystem)
// ==========================================
window.ManualJurySystem = {
    getIncidents: function(){const i=window.ScoringIncidents,p=window.currentRoutineData?.incidentProfile;return i?.forProfile?i.forProfile(p):i?.id===p?i:null;},
    getDPolicy: function(){const current=window.DRecognition,profile=window.currentRoutineData?.dScoreProfile;return current?.forProfile?current.forProfile(profile):current?.id===profile?current:null;},
    getPolicy: function() {
        const current=window.ManualEPolicy, profile=window.currentRoutineData?.manualEProfile;
        return current?.forProfile ? current.forProfile(profile) : current?.id===profile ? current : null;
    },
    skillContext: function(index) {
        const instance=this.currentTrack?.skills?.[index]?.instanceId;
        return {attemptNoElement:this.attemptNoElement===true,unplannedContact:!!instance&&this.landingContexts?.[instance]===true,...(this.getPolicy()?.id==='user-cop-e-v4'?{twoFootLanding:!!instance&&this.twoFootLandings?.[instance]===true}:{})};
    },
    setContactContext: function(index, checked) {
        const skill=this.currentTrack?.skills?.[index], policy=this.getPolicy();
        if(!skill?.instanceId || policy?.traits(skill).prescribedFinish!=='front-support'&&!(policy?.id==='user-cop-e-v4'&&skill.id.startsWith('2.')))return;
        if(!this.landingContexts)this.landingContexts={};
        this.landingContexts[skill.instanceId]=checked===true;
        this.initCardDeck();
    },
    currentTrack: null,
    nextCallback: null,
    currentDeductions: 0,
    appliedFaults: [], 
    activeGhostNode: null, // 用于暂存残影节点，防止垃圾回收导致拖拽闪退
    isMinimized: false,   // 面板折叠状态

    // 追加在 ManualJurySystem 对象内部
    abortJury: function() {
        ScoringSession.cancel();
        this.nextCallback = null;
        this.currentTrack = null;
        this.landingContexts = {};
        this.twoFootLandings = {};
        this.appliedFaults = [];
        this.currentDeductions = 0;
        this.hidePanel(true);
        document.getElementById('artistryScoreModal')?.remove();
        if (window.AppController) window.AppController.updateUIRoutineList();
        ToastManager.show('info', '已取消执裁', '已恢复开始本次执裁前的成套和成绩。');
    },
    // 1. 智能套牌牌库加载
    // ==========================================
    initCardDeck: function() {
        const container = document.getElementById('juryCardContainer');
        if (!container) return;
        
        // ==========================================
        // 1. 数据规整化与映射 (修复 D 裁没有扣分数值导致的崩溃)
        // ==========================================
        const eDeductions = (window.e_jury_deductions || []).map(r => ({
            ...r, 
            isDScore: false, 
            displayName: r.name || r.full_description || "未命名",
            displayCat: r.category || 'general',
            deductionNum: r.deduction || 0 // E裁保留数值
        }));
        
        const dPolicy=this.getDPolicy();
        const dSource=dPolicy?Array.from(new Map((this.currentTrack?.skills||[]).flatMap(s=>dPolicy.cards(s)).map(r=>[r.id,r])).values()):(window.d_jury_deductions||[]);
        const dDeductions = dSource.map(r => ({
            ...r, 
            isDScore: true, 
            displayName: r.fault_condition || r.description || "未命名",
            displayCat: r.element_category || 'general',
            deductionNum: 0 // 🟢 D裁无具体分值，赋为 0 防崩溃
        }));
        
        // 过滤掉包含 'global' 标签的全局艺术分
        let allRules = [...eDeductions, ...dDeductions].filter(r => !(r.target_tags && r.target_tags.includes("global")));

        // ==========================================
        // 2. 靶向匹配当前路线的动作 (根据 target_ids 强过滤)
        // ==========================================
        const cardFilter = document.getElementById('juryCardFilter')?.value || 'all';
        const searchVal = (document.getElementById('juryCardSearch')?.value || '').toLowerCase();
        
        let filtered = allRules.filter(rule =>
            (!searchVal || rule.displayName.toLowerCase().includes(searchVal)) &&
            (cardFilter === 'd_jury' ? rule.isDScore : cardFilter === 'e_jury' ? !rule.isDScore :
                ['0.1','0.3'].includes(cardFilter) ? !rule.isDScore && rule.deductionNum === Number(cardFilter) : true) &&
            (this.currentTrack?.skills || []).some((skill,index) => RulesEngine.matchesSkill(rule, skill, this.skillContext(index)))
        );

        // ==========================================
        // 3. 按照文件的 Category 完美归类分组
        // ==========================================
        const groups = { D_Jury: {}, E_Jury: {} };
        
        // 中文美化映射表
        const catMap = {
            'general': '通用规则/姿态',
            'acro': '技巧动作',
            'dance': '舞蹈/跳步',
            'artistry': '艺术编排',
            'landing': '落地/出界',
            'turns': '转体动作',
            '通用规则 (General)': '通用规则',
            '所有单腿立转 (Turns on 1 leg)': '单腿立转',
            '所有跳跃 (Leaps and Jumps)': '跳跃动作'
        };

        filtered.forEach(rule => {
            let targetGroup = rule.isDScore ? groups.D_Jury : groups.E_Jury;
            // 采用原文件的 category，如果能查到中文翻译就用中文
            let cnCat = catMap[rule.displayCat] || rule.displayCat; 
            
            if (!targetGroup[cnCat]) targetGroup[cnCat] = [];
            targetGroup[cnCat].push(rule);
        });

        const usesPolicy = this.getPolicy();
        const renderGroupCards = (groupObj, isDZone) => {
            let html = '';
            for (const [catName, rules] of Object.entries(groupObj)) {
                // E 裁按扣分数值从大到小排，D裁按顺序不动
                if (!isDZone) rules.sort((a, b) => a.deductionNum - b.deductionNum);
                
                let chipsHtml = '';
                rules.forEach(rule => {
                    let colorClass = isDZone ? 'bg-blue-50 text-blue-700 border-blue-300 hover:border-blue-500' :
                        (rule.deductionNum >= 1.0 ? 'bg-rose-100 text-rose-700 border-rose-300 hover:border-rose-500' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400');
                    
                    const payload = JSON.stringify({ 
                        name: rule.displayName, 
                        deduction: rule.deductionNum, 
                        isArtistry: false, 
                        isDScore: rule.isDScore,
                        ruleId: rule.id || ('D:' + rule.displayName),
                        rawAction: rule.d_jury_actions || null,
                        targetIds: rule.target_ids || [],
                        targetTags: rule.target_tags || [],
                        isFall: rule.id === 'landing_fall_on_mat' || (rule.category === 'landing' && rule.deductionNum >= 1)
                    });
                    
                    // 🟢 D裁卡片特殊视觉：显示警告符号取代 -0.0
                    const displayValue = isDZone ? '<span class="text-blue-500 text-[10px]">⚠️ 降组/无效</span>' : `-${rule.deductionNum.toFixed(1)}`;
                    
                    chipsHtml += `
                        <div draggable="true" ondragstart="ManualJurySystem.dragStart(event, '${encodeURIComponent(payload)}')" ondragend="ManualJurySystem.dragEnd(event)" title="${rule.displayName}"
                             class="${colorClass} border px-2 py-1.5 rounded cursor-grab active:cursor-grabbing transition-transform hover:-translate-y-0.5 flex flex-col items-center justify-between gap-1 w-24 text-center shadow-sm">
                            <span class="text-[10px] font-bold leading-tight w-full overflow-hidden text-ellipsis" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
                                ${rule.displayName}
                            </span>
                            <span class="text-xs font-black">${displayValue}</span>
                        </div>
                    `;
                });

                let headerBorder = isDZone ? 'border-blue-200' : 'border-rose-200';
                let headerBg = isDZone ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800';

                html += `
                    <div class="bg-white border ${headerBorder} rounded-xl p-2 shrink-0 flex flex-col gap-1 w-fit min-w-[120px] max-w-[280px] shadow-sm">
                        <div class="text-[10px] font-black ${headerBg} px-2 py-0.5 rounded text-center mb-1 sticky top-0" title="${catName}">${catName}</div>
                        <div class="flex flex-wrap gap-1 justify-center">${chipsHtml}</div>
                    </div>
                `;
            }
            return html || `<div class="text-slate-400 text-xs w-full text-center mt-6">该动作暂无专属${isDZone?'降组':'扣分'}项</div>`;
        };

        // ==========================================
        // 4. 渲染双区布局 🟢 (严格的 3:7 宽度配比)
        // ==========================================
        container.innerHTML = `${usesPolicy?`<label class="text-xs text-slate-600" style="display:block;min-width:190px;padding:8px"><input type="checkbox" ${this.attemptNoElement?'checked':''} onchange="ManualJurySystem.setAttemptContext(this.checked)"> 本次技巧尝试未完成任何动作<br><small>同一错误换档会替换；Shift拖入另记一次。规定屈腿与编舞动作不因姿势本身扣分。</small></label>`:''}
            <div class="flex w-full gap-3 pb-2 min-h-[500px] max-h-[50vh]">
                <div style="flex: 3;" class="bg-blue-50/50 p-2 rounded-xl border border-blue-100 flex flex-col min-w-0">
                    <div class="text-xs font-black text-blue-700 border-b border-blue-200 pb-1 mb-2 shrink-0">🟦 D裁 (降组/无效)</div>
                    <div class="flex flex-wrap gap-2 overflow-y-auto items-start min-w-0 custom-scrollbar content-start flex-1 p-1">
                        ${renderGroupCards(groups.D_Jury, true)}
                    </div>
                </div>
                <div style="flex: 7;" class="bg-rose-50/50 p-2 rounded-xl border border-rose-100 flex flex-col min-w-0">
                    <div class="text-xs font-black text-rose-700 border-b border-rose-200 pb-1 mb-2 shrink-0">🟥 E裁 (执行扣分)</div>
                    <div class="flex flex-wrap gap-2 overflow-y-auto items-start min-w-0 custom-scrollbar content-start flex-1 p-1">
                        ${renderGroupCards(groups.E_Jury, false)}
                    </div>
                </div>
            </div>
        `;
    },

    bindScrollEvents: function() {
        const container = document.getElementById('juryCardContainer');
        if (!container || container.dataset.scrollBound === 'true') return;
        let isDown = false, startX, scrollLeft;

        container.addEventListener('mousedown', (e) => {
            if (e.target.closest('[draggable="true"]')) return;
            isDown = true; container.classList.add('cursor-grabbing');
            startX = e.pageX - container.offsetLeft; scrollLeft = container.scrollLeft;
        });
        container.addEventListener('mouseleave', () => { isDown = false; container.classList.remove('cursor-grabbing'); });
        container.addEventListener('mouseup', () => { isDown = false; container.classList.remove('cursor-grabbing'); });
        container.addEventListener('mousemove', (e) => {
            if (!isDown) return; e.preventDefault();
            const x = e.pageX - container.offsetLeft;
            container.scrollLeft = scrollLeft - (x - startX) * 1.5;
        });
        container.dataset.scrollBound = 'true';
    },

    // ==========================================
    // 2. HTML5 拖拽安全升级（绝不拒绝、绝不闪退）
    // ==========================================
    dragStart: function(event, encodedPayload) {
        event.dataTransfer.setData('text/plain', encodedPayload);
        event.dataTransfer.effectAllowed = 'copy';
        const data = JSON.parse(decodeURIComponent(encodedPayload));

        // 🛡️ 核心修复：创建残影，挂载到隐藏区域，绝不瞬间回收
        const ghost = document.createElement('div');
        ghost.className = "bg-white border-2 border-indigo-500 text-indigo-700 font-black px-3 py-1.5 rounded-lg shadow-xl flex items-center gap-1.5 pointer-events-none select-none text-xs";
        ghost.style.position = 'fixed'; ghost.style.top = '-500px'; ghost.style.left = '-500px';
        ghost.innerHTML = `<span>⚖️ ${data.name}</span> <span class="bg-rose-100 text-rose-600 px-1 rounded">-${data.deduction.toFixed(1)}</span>`;
        document.body.appendChild(ghost);
        
        event.dataTransfer.setDragImage(ghost, 40, 15);
        this.activeGhostNode = ghost; // 固化引用，阻断 GC 垃圾回收机制

        setTimeout(() => event.target.classList.add('opacity-40', 'scale-90'), 0);
    },
    
    dragEnd: function(event) {
        event.target.classList.remove('opacity-40', 'scale-90');
        // 🛡️ 拖拽彻底结束，安全销毁残影节点
        if (this.activeGhostNode && this.activeGhostNode.parentNode) {
            this.activeGhostNode.parentNode.removeChild(this.activeGhostNode);
            this.activeGhostNode = null;
        }
    },
    
    dragOver: function(event) {
        event.preventDefault(); 
        event.dataTransfer.dropEffect = 'copy';
        const dropZone = event.target.closest('.drop-zone');
        if (dropZone) dropZone.classList.add('bg-indigo-50', 'border-indigo-400', 'scale-[1.01]', 'shadow-inner');
    },
    
    dragLeave: function(event) {
        const dropZone = event.target.closest('.drop-zone');
        if (dropZone) dropZone.classList.remove('bg-indigo-50', 'border-indigo-400', 'scale-[1.01]', 'shadow-inner');
    },
    
    drop: function(event, skillIndex) {
        event.preventDefault();
        const zone = event.target.closest('.drop-zone');
        if (zone) zone.classList.remove('bg-indigo-50', 'border-indigo-400', 'scale-[1.01]', 'shadow-inner');
        const raw = event.dataTransfer.getData('text/plain');
        if (!raw || raw === 'remove_fault' || !this.appliedFaults[skillIndex]) return;
        try{return this.applyRule(JSON.parse(decodeURIComponent(raw)),skillIndex,{repeat:!!event.shiftKey});}
        catch(error){ToastManager.show('error','卡片未添加',error.message);return false;}
    },
    applyRule: function(payload,skillIndex,options={}) {
        if(!this.currentTrack?.skills?.[skillIndex]||!this.appliedFaults[skillIndex])return false;
        if(this.getPolicy()?.id==='user-cop-e-v4'&&(window.ScoringSession?.current?.status!=='judging'||!canvasManager.tracks.includes(this.currentTrack)||window.AppController?.isViewingMode))return false;
        const beforeFaults=JSON.parse(JSON.stringify(this.appliedFaults)),beforeTotal=this.currentDeductions;
        try {
            const profile = this.getPolicy();
            const value = Number(payload.deduction);
            if (typeof payload.deduction !== 'number' || !Number.isFinite(value) || value < 0 || (!payload.isDScore && value === 0)) throw new Error('扣分卡片数值无效。');
            const skill = this.currentTrack?.skills?.[skillIndex];
            if ((payload.targetIds?.length || payload.targetTags?.length) && !RulesEngine.matchesSkill({id:payload.ruleId,isDScore:payload.isDScore,target_ids:payload.targetIds,target_tags:payload.targetTags}, skill, this.skillContext(skillIndex))) {
                throw new Error('该卡片不适用于此动作。');
            }
            let data = { ...payload, isDScore:!!payload.isDScore, deduction: payload.isDScore ? 0 : value };
            if (profile && !payload.isDScore) {
                const rule=profile.resolve(payload.ruleId,window.e_jury_deductions||[]),context=this.skillContext(skillIndex);
                if(!profile.validate(rule,skill,context)||!rule.amounts.includes(value))throw Error('此动作/阶段不允许该扣分项目或金额。');
                const phase=profile.phase(rule,skill);
                data={...data,name:rule.name,deduction:value,isFall:['landing_hand_support','landing_kneel_sit_on_mat','landing_fall_on_mat','landing_feet_not_first'].includes(rule.id),phase,context,skillInstanceId:skill.instanceId,landingId:phase==='landing'?skill.instanceId+':landing-1':null};
                const family=profile.family(rule.id),list=this.appliedFaults[skillIndex];
                const old=list.findIndex(f=>!f.isDScore&&profile.family(f.ruleId||'')===family&&f.phase===phase);
                if(old>=0&&!options.repeat)list.splice(old,1);
            }
            if(data.isDScore && this.getDPolicy()){
                const decision=this.getDPolicy().decision(data.ruleId,skill);
                data={...data,name:decision.reason,deduction:0,rawAction:null,dDecision:decision,skillInstanceId:skill.instanceId};
                this.appliedFaults[skillIndex]=this.appliedFaults[skillIndex].filter(f=>!f.isDScore||f.dDecision?.group!==decision.group);
            }
            if (data.isDScore && this.appliedFaults[skillIndex].some(f => f.isDScore && f.ruleId === data.ruleId)) return;
            const cap = window.ScoringSession?.policy.perSkillExecutionCap;
            if (!profile && !data.isDScore && !data.isFall && Number.isFinite(cap) && cap >= 0) {
                const used = this.appliedFaults[skillIndex].filter(f => !f.isDScore && !f.isFall)
                    .reduce((sum, f) => sum + f.deduction, 0);
                data.deduction = Math.round(Math.min(value, Math.max(0, cap - used)) * 1000) / 1000;
                if (data.deduction <= 0) { ToastManager.show('info', '已达执行扣分上限', '摔倒与 D 裁判罚仍可单独记录。'); return; }
            }
            if(window.currentRoutineData?.incidentProfile && window.ScoringIncidents){
                const phase=data.phase||(data.dDecision?.group==='landing-effect'?(skill.id.startsWith('2.')&&this.getPolicy()?.id==='user-cop-e-v4'?'balance':'landing'):'execution');
                data.scoringEvent=window.ScoringIncidents.bind(skill,window.ScoringSession.current?.id,phase,data.isDScore?data.dDecision.group:profile.family(data.ruleId),!!options.repeat&&!data.isDScore);
            }
            this.appliedFaults[skillIndex].push(data);
            this.currentDeductions = this.appliedFaults.flat().filter(f => !f.isDScore).reduce((sum, f) => sum + f.deduction, 0);
            this.updateDropZoneUI(skillIndex);
            this.updateTotalUI();
            this.onSelectionChanged?.();return true;
        } catch (error) {
            this.appliedFaults=beforeFaults;this.currentDeductions=beforeTotal;this.updateDropZoneUI(skillIndex);this.updateTotalUI();
            ToastManager.show('error', '卡片未添加', error.message);return false;
        }
    },
    setAttemptContext: function(value) {
        this.attemptNoElement=!!value;
        // Context does not rewrite a committed fault; removal/re-judging remains explicit.
        this.initCardDeck();
    },
    dragFaultStart: function(event, skillIndex, faultIndex) {
        event.dataTransfer.setData('text/plain', 'remove_fault');
        event.dataTransfer.effectAllowed = 'move';
        const fault = this.appliedFaults[skillIndex][faultIndex];

        const ghost = document.createElement('div');
        ghost.className = "bg-rose-50 border-2 border-rose-500 text-rose-700 font-black px-3 py-1.5 rounded-lg shadow-xl pointer-events-none select-none text-xs";
        ghost.style.position = 'fixed'; ghost.style.top = '-500px'; ghost.style.left = '-500px';
        ghost.innerHTML = `<span>🗑️ 撤销: ${fault.name}</span>`;
        document.body.appendChild(ghost);
        
        event.dataTransfer.setDragImage(ghost, 40, 15);
        this.activeGhostNode = ghost;

        setTimeout(() => event.target.classList.add('opacity-30', 'scale-90'), 0);
    },

    dragFaultEnd: function(event, skillIndex, faultIndex) {
        event.target.classList.remove('opacity-30', 'scale-90');
        if (this.activeGhostNode && this.activeGhostNode.parentNode) {
            this.activeGhostNode.parentNode.removeChild(this.activeGhostNode);
            this.activeGhostNode = null;
        }
        if (event.dataTransfer.dropEffect === 'none') {
            this.removeFault(skillIndex, faultIndex);
            ToastManager.show('info', '销毁成功', '卡片已移出，扣分已撤销！', 1500);
        }
    },

    // ==========================================
    // 3. 【新增】：面板高保真折叠收纳控制器
    // ==========================================
    toggleMinimize: function() {
        const deck = document.getElementById('juryCardDeck');
        const arrow = document.getElementById('juryToggleArrow');
        const text = document.getElementById('juryToggleText');
        if (!deck) return;

        this.isMinimized = !this.isMinimized;

        if (this.isMinimized) {
            // 极限折叠：利用 CSS Calc 仅露出 55px 高度的头部栏，卡牌隐藏
            deck.style.transform = 'translateY(calc(100% - 55px))';
            if (arrow) arrow.style.transform = 'rotate(180deg)';
            if (text) text.innerText = '展开';
        } else {
            // 完全恢复原状
            deck.style.transform = 'translateY(0)';
            if (arrow) arrow.style.transform = 'rotate(0deg)';
            if (text) text.innerText = '收起';
        }
    },

    removeFault: function(skillIndex, faultIndex) {
        if(this.getPolicy()?.id==='user-cop-e-v4'&&(window.ScoringSession?.current?.status!=='judging'||!canvasManager.tracks.includes(this.currentTrack)||window.AppController?.isViewingMode))return false;
        const fault = this.appliedFaults[skillIndex]?.[faultIndex];
        if (!fault) return;
        if (!fault.isDScore) this.currentDeductions -= fault.deduction;
        this.appliedFaults[skillIndex].splice(faultIndex, 1);
        this.updateDropZoneUI(skillIndex);
        this.updateTotalUI();
        this.onSelectionChanged?.();return true;
    },

    updateDropZoneUI: function(skillIndex) {
        const zone = document.getElementById(`dropZone_${skillIndex}`);
        if (!zone) return;
        const faults = this.appliedFaults[skillIndex];
        
        if (faults.length === 0) {
            zone.innerHTML = `<div class="text-slate-400 font-bold text-[10px] pointer-events-none flex flex-col items-center gap-0.5"><span class="text-sm">📥</span> 将扣分卡片拖放于此</div>`;
            return;
        }
        
        let html = '<div class="flex flex-wrap gap-1 w-full p-0.5">';
        faults.forEach((f, idx) => {
            let colorClass = f.deduction >= 1.0 ? 'bg-rose-100 text-rose-700 border-rose-200' : 'bg-white text-slate-700 border-slate-200';
            let textColor = 'text-rose-500';
            
            // ✨ 根据卡片属性赋色
            if (f.isDScore) {
                colorClass = 'bg-blue-100 text-blue-700 border-blue-300';
                textColor = 'text-blue-600';
            } else if (f.isArtistry) {
                colorClass = 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-300';
                textColor = 'text-fuchsia-600';
            }

            html += `
                <div draggable="true"
                     ondragstart="ManualJurySystem.dragFaultStart(event, ${skillIndex}, ${idx})"
                     ondragend="ManualJurySystem.dragFaultEnd(event, ${skillIndex}, ${idx})"
                     class="${colorClass} border px-1.5 py-1 rounded-md text-[10px] font-bold shadow-sm flex items-center gap-1 group transform transition-all cursor-grab active:cursor-grabbing hover:scale-105">
                    <span>${f.name} <span class="${textColor} ml-0.5">-${f.deduction.toFixed(1)}</span></span>
                    <button onclick="ManualJurySystem.removeFault(${skillIndex}, ${idx})" class="text-slate-300 hover:text-red-500 bg-white/50 rounded-full w-3 h-3 flex items-center justify-center hidden group-hover:flex transition-colors">&times;</button>
                </div>
            `;
        });
        html += '</div>';
        zone.innerHTML = html;
    },

    updateTotalUI: function() {
        this.currentDeductions = Math.round(this.currentDeductions * 10) / 10;
        let label = `-${this.currentDeductions.toFixed(1)}`;
        if(this.currentTrack && this.getPolicy()){
            const faults=this.appliedFaults.flatMap((list,skillIdx)=>list.map(f=>({...f,skillIdx,skillInstanceId:this.currentTrack.skills[skillIdx]?.instanceId})));
            const report=this.getPolicy().adjudicate([{...this.currentTrack,manualDeductions:faults}],[],window.e_jury_deductions||[]),requested=this.currentDeductions;
            this.currentDeductions=report.totalDeduction;
            label=`-${report.totalDeduction.toFixed(1)}`+(requested!==report.totalDeduction?`（原选${requested.toFixed(1)}）`:'');
        }
        document.getElementById('juryDeckTotalDeduction').innerText = label;
    },

    showPanel: function(track, index, nextCallback) {
        if (track.type === 'transit' || !track.skills || track.skills.length === 0) {
            if (typeof nextCallback === "function") nextCallback(); 
            return;
        }

        this.currentTrack = track;
        this.landingContexts = {};
        this.twoFootLandings = {};
        this.attemptNoElement = false;
        this.nextCallback = nextCallback;
        this.currentDeductions = 0;
        this.appliedFaults = track.skills.map((_, i) => (track.manualDeductions || [])
            .filter(f => f.skillIdx === i).map(f => ({ ...f, name: f.name || f.faultName })));
        this.currentDeductions = this.appliedFaults.flat().filter(f => !f.isDScore)
            .reduce((sum, f) => sum + (Number(f.deduction) || 0), 0); 
        this.isMinimized = false; 
        
        // ✨ 进入手动打分模式时，禁用"完成编排并亮相"按钮
        const finishBtn = document.getElementById('finishRoutineBtn');
        if (finishBtn) {
            finishBtn.disabled = true;
            finishBtn.classList.add('opacity-50', 'cursor-not-allowed');
            finishBtn.classList.remove('hover:-translate-y-0.5');
        } 
        
        const deck = document.getElementById('juryCardDeck');
        const arrow = document.getElementById('juryToggleArrow');
        const text = document.getElementById('juryToggleText');
        if(deck) deck.style.transform = 'translateY(0)';
        if(arrow) arrow.style.transform = 'rotate(0deg)';
        if(text) text.innerText = '收起';

        this.updateTotalUI();
        this.initCardDeck();
        this.bindScrollEvents();

        const searchInput = document.getElementById('juryCardSearch');
        const filterSelect = document.getElementById('juryCardFilter');
        if(searchInput) searchInput.oninput = () => this.initCardDeck();
        if(filterSelect) filterSelect.onchange = () => this.initCardDeck();

        if(deck) {
            deck.classList.remove('translate-y-full');
            deck.classList.add('translate-y-0');
        }

        this.renderJuryDropZones(track, index);
        this.appliedFaults.forEach((_, i) => this.updateDropZoneUI(i));

        // ✨【FlowStateManager】进入裁判打分模式
        if (window.FlowStateManager) {
            window.FlowStateManager.enterFlow('judging', {
                autoSave: true,
                snapshot: window.currentRoutineData,
                onExit: () => {
                    // 退出时自动收起裁判面板
                    this.hidePanelUI();
                }
            });
        }

        const sessionId = window.ScoringSession?.current?.id;
        setTimeout(() => {
            if (this.currentTrack !== track || window.ScoringSession?.current?.id !== sessionId) return;
            const hints = RulesEngine.scanGlobalArtistry(canvasManager.tracks).warnings || [];
            if (hints.length) ToastManager.show('info', '艺术总评提示', '路线形状不能判断真实艺术表现；请在最后的艺术总评中核实后手动选择扣分。', 4500);
        }, 500);
    },

    renderJuryDropZones: function(track, trackIndex) {
        const list = document.getElementById('routineList');
        let html = `
            <div class="bg-indigo-600 p-3 mb-3 rounded-xl shadow-md text-white border border-indigo-500 relative overflow-hidden select-none">
                <h3 class="font-black text-sm mb-0.5 relative z-10">E裁模式：路线 ${trackIndex + 1}</h3>
                <p class="text-indigo-200 text-[10px] font-bold relative z-10">请从下方牌库拖拽卡片至下方相应的动作虚线框</p>
            </div>
        `;

        track.skills.forEach((skill, idx) => {
            const policy=this.getPolicy(), planned=policy?.traits(skill).prescribedFinish==='front-support';
            const contactHint=planned?`<label class="block text-xs text-slate-600 p-2"><input type="checkbox" data-contact-context="${idx}" ${this.skillContext(idx).unplannedContact?'checked':''} onchange="ManualJurySystem.setContactContext(${idx},this.checked)"> 规定俯撑以外，发生额外触垫／支撑错误<br><small>正常俯撑不算跌倒；勾选后才提供额外触垫／支撑扣分，实际跌倒仍可另选。</small></label>`:'';
            html += `
                <div class="mb-3 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden transform transition-all duration-300">
                    <div class="bg-slate-50 px-2.5 py-2 border-b border-slate-100 flex justify-between items-center select-none">
                        <div class="font-black text-slate-800 text-xs flex items-center gap-1.5">
                            <span class="bg-white border border-slate-200 w-5 h-5 rounded-full flex items-center justify-center text-[9px] shadow-sm text-slate-400">${idx+1}</span> 
                            ${skill.nameZh[0]}
                        </div>
                        <span class="text-[9px] font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 shadow-sm">${skill.difficulty} 组</span>
                    </div>
                    ${contactHint}
                    <div class="p-2 bg-white">
                        <div id="dropZone_${idx}" 
                             class="drop-zone border-2 border-dashed border-slate-300 rounded-xl min-h-[60px] flex flex-col items-center justify-center p-1.5 transition-all duration-200 bg-slate-50"
                             ondragover="ManualJurySystem.dragOver(event)"
                             ondragleave="ManualJurySystem.dragLeave(event)"
                             ondrop="ManualJurySystem.drop(event, ${idx})">
                            <div class="text-slate-400 font-bold text-xs pointer-events-none flex flex-col items-center gap-0.5">
                                <span class="text-base">📥</span> 将扣分卡片拖拽放置于此
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        list.innerHTML = html;
        
        // 🛡️ 核心注入：在 CSS 树中封杀所有 drop-zone 子元素的鼠标事件，实现 100% 精准释放吸入！
        const styleId = "dropZoneFixStyle";
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.innerHTML = `.drop-zone .drop-placeholder { pointer-events: none; }`;
            document.head.appendChild(style);
        }
    },

    confirmAndContinue: function() {
        if (!this.currentTrack) return;
        if(this.getPolicy()?.id==='user-cop-e-v4'&&(window.ScoringSession?.current?.status!=='judging'||window.AppController?.isViewingMode||!canvasManager.tracks.includes(this.currentTrack)))return false;
        const faults = [];
        this.appliedFaults.forEach((items, skillIdx) => items.forEach(f => faults.push({
            skillIdx, skillInstanceId: this.currentTrack.skills[skillIdx]?.instanceId || null, faultName: f.name || f.faultName, deduction: Number(f.deduction) || 0,
            ruleId: f.ruleId || null, isArtistry: !!f.isArtistry, isDScore: !!f.isDScore,
            isFall: !!f.isFall, rawAction: f.rawAction ? JSON.parse(JSON.stringify(f.rawAction)) : null,
            scope: f.scope || 'skill', ...(f.scoringEvent?{scoringEvent:JSON.parse(JSON.stringify(f.scoringEvent))}:{}), ...(f.replayPhaseWindow?{replayPhaseWindow:[...f.replayPhaseWindow]}:{}), ...(f.dDecision?{dDecision:JSON.parse(JSON.stringify(f.dDecision))}:{}), ...(f.phase?{phase:f.phase,context:f.context||{},landingId:f.landingId||null}:{})
        })));
        if(['user-cop-e-v3','user-cop-e-v4'].includes(this.getPolicy()?.id)){
            const candidate={...this.currentTrack,manualDeductions:faults};
            try{this.getPolicy().adjudicate([candidate],[],window.e_jury_deductions||[]);this.getIncidents().projectD([candidate],window.currentRoutineData.incidentPerformanceId,this.getDPolicy(),this.getDPolicy().catalog());}
            catch(error){ToastManager.show('error','本路线未提交',error.message);return false;}
        }
        this.currentTrack.manualDeductions = faults;
        this.currentTrack.manualDeductionTotal = Math.round(faults.filter(f => !f.isDScore)
            .reduce((sum, f) => sum + f.deduction, 0) * 1000) / 1000;
        const session = window.ScoringSession?.current;
        if (session?.status === 'judging' && !session.judgedTrackIds.includes(this.currentTrack.id)) {
            session.judgedTrackIds.push(this.currentTrack.id);
        }
        const callback = this.nextCallback;
        this.nextCallback = null;
        this.currentTrack = null;
        this.landingContexts = {};
        this.twoFootLandings = {};
        this.appliedFaults = [];
        this.hidePanel(true);
        if (window.AppController) window.AppController.updateUIRoutineList();
        if (typeof callback === 'function') callback();
    },
    // ✨【FlowStateManager】隐藏裁判面板（退出裁判模式）
    hidePanelUI: function() {
        const deck = document.getElementById('juryCardDeck');
        if (deck) { deck.classList.remove('translate-y-0'); deck.classList.add('translate-y-full'); deck.style.transform = ''; }
    },

    hidePanel: function(force = false) {
        this.hidePanelUI();
        if (window.ScoringSession?.current?.status !== 'judging') ScoringSession.lockFinish(false);
        if (window.FlowStateManager?.getCurrentFlow() === 'judging') {
            window.FlowStateManager.exitFlow('judging', force);
        }
    }
};

window.showManualEJuryPanel = function(track, index, nextCallback) {
    ManualJurySystem.showPanel(track, index, nextCallback);
};
