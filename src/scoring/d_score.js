// ==========================================
// 自由体操 D分计算引擎 (d_score.js)
// ==========================================

const ChoreographyEngine = {
    diffValues: { 'A': 0.1, 'B': 0.2, 'C': 0.3, 'D': 0.4, 'E': 0.5, 'F': 0.6, 'G': 0.7, 'H': 0.8, 'I': 0.9, 'J': 1.0 },

    calculateDScore: function(tracks, options = {}) {
        if (!Array.isArray(tracks)) throw new Error('轨迹数据必须为数组。');
        if(!options.profile && tracks.some(t=>(t?.manualDeductions||[]).some(f=>f.isDScore&&f.dDecision)))throw Error('新版D判罚缺少评分规则版本，不能按旧算法忽略。');
        const current=window.DRecognition,policy=options.profile ? (current?.forProfile?current.forProfile(options.profile):current) : null;
        if(options.profile && (!policy||policy.id!==options.profile))throw Error('此D评分规则版本不可用。');
        if(options.incidentProfile){
            const currentIncidents=window.ScoringIncidents,incidents=currentIncidents?.forProfile?currentIncidents.forProfile(options.incidentProfile):currentIncidents;
            if(incidents?.id!==options.incidentProfile||policy?.id!=='user-cop-d-v2')throw Error('评分事件规则版本与D模型不匹配。');
            const projected=incidents.projectD(tracks,options.incidentPerformanceId,policy,options.catalog||policy.catalog());
            const report=policy.calculate(projected.tracks,options);
            report.incidentPolicy=incidents.id;report.sharedIncidents=projected.landing;
            report.warnings.unshift(...projected.warnings);report.incidentIncomplete=projected.warnings.length>0;
            if(report.incidentIncomplete)report.incomplete=true;
            return report;
        }
        if(policy?.calculate)return policy.calculate(tracks,options);
        const projection=policy?policy.prepare(tracks,options.catalog||policy.catalog()):null;
        const prepared = (projection?projection.tracks:tracks).map(track => {
            if (!track || !Array.isArray(track.skills)) throw new Error('轨迹缺少动作数组。');
            const t = JSON.parse(JSON.stringify(track));
            t.connections = Array.isArray(t.connections) ? t.connections : [];
            t.points = Array.isArray(t.points) ? t.points : [];
            t.figNoDV = false; t.figNoCR = false; t.figNoDMT = false;
            t._downgradePenalty = 0;
            if(!policy){delete t._dPolicy;delete t._dEffects;}
            t.skills.forEach((skill, skillIndex) => {
                skill._trace = { trackId:t.id, skillIndex, instanceId:skill.instanceId || t.id+":"+skillIndex, dvStatus:"not_selected" };
                if (t.type === "transit") {skill._trace.dvStatus="transit"; return;}
                if (!skill || typeof skill.id !== 'string' || !Array.isArray(skill.nameZh) ||
                    !Number.isFinite(this.diffValues[skill.difficulty])) {
                    throw new Error('存在无法识别的动作或难度，请重新选择该动作。');
                }
                skill.figInvalid = !!skill.figInvalid || ['start','start_out','single_out','double_out'].includes(skill.oobStatus);
                skill._noCV = false; skill._noCR = false; skill._noDMT = false;
                if(policy){const effects=t._dEffects[skillIndex];skill.figInvalid=skill.figInvalid||!!effects.no_dv;skill._noCV=!!effects.no_cv;skill._noCR=!!effects.no_cr;skill._noDMT=!!effects.no_dismount_bonus;}
            });
            (t.manualDeductions || []).filter(f => f.isDScore).forEach(fault => {
                const actions = fault.rawAction || fault.d_jury_actions || {};
                const targeted = Number.isInteger(fault.skillIdx) && fault.scope !== 'track';
                const targets = targeted ? [t.skills[fault.skillIdx]].filter(Boolean) : t.skills;
                targets.forEach(skill => {
                    if (actions.no_dv) skill.figInvalid = true;
                    if (actions.no_cv) skill._noCV = true;
                    if (actions.no_cr) skill._noCR = true;
                    if (actions.no_dismount_bonus) skill._noDMT = true;
                });
                if (actions.downgrade_to_other && !actions.no_dv && targets.length) {
                    const penalty = Number(actions.penalty ?? 0.1);
                    if (Number.isFinite(penalty) && penalty >= 0) t._downgradePenalty += penalty;
                }
                if (!targeted) {
                    t.figNoCV = t.figNoCV || !!actions.no_cv;
                    t.figNoDMT = t.figNoDMT || !!actions.no_dismount_bonus;
                }
            });
            return t;
        });
        const report = this._calculatePrepared(prepared);
        if(policy){report.policyId=policy.id;report.recognitionDecisions=projection.decisions;report.additionalNeutralDeduction=projection.neutralDeduction;report.partialRuleReview=true;report.warnings.unshift('D41局部规则：已按明确目标改认/同格排重；技巧串、下法与完整连接规则仍待核验。');}
        report.trackReports = prepared.map(t => ({
            id: t.id, cvValue: t.cvValue || 0, dmtBonus: t.dmtBonus || 0,
            skills: t.skills.map(s => ({ ...s._trace, invalid: !!s.figInvalid, noCR: !!s._noCR, noCV: !!s._noCV, ghost:!!s.ghost, difficulty:s.difficulty, id:s.id, name:s.nameZh?.[0] || "移动路线", ...(policy?{original:s._dOriginal,decisions:s._dDecisions}: {}) })),
            cvAwards:t._cvAwards || []
        }));
        return report;
    },

    _calculatePrepared: function(tracks) {
        let totalDowngradePenalty = tracks.reduce((sum, t) => sum + (t._downgradePenalty || 0), 0);
        let report = {
            dv: 0, cr: 0, cv: 0, dmtBonus: 0, compositionPenalty: 0, totalD: 0,
            warnings: [], countedSkills: [],
            crDetails: { cr1: false, cr2: false, cr3: false, cr4: false }
        };

        let allSkills = [];
        let seenIds = new Set();
        let acroLinesCount = 0; 
        let validAcroLines = []; 
        let tuckTurnCount = 0;  
        tracks.forEach(t => t.dmtBonus = 0); // ✨ 先清空所有路线的下法标记 

        tracks.forEach(track => {
            // 纯路线工具，跳过不处理
            if (track.type === 'transit') return;

            let isAcroLine = track.type === 'line' && track.skills.length > 0;
            if (isAcroLine) {
                acroLinesCount++;
                
                // ⚠️ 检查技巧串起始点是否出界（整个串无效）
                if (track.points && track.points.length > 0) {
                    const startPoint = track.points[0];
                    // 使用实际画布尺寸计算边界，避免硬编码导致的判定不一致
                    const canvas = typeof canvasManager !== 'undefined' && canvasManager.canvas ? canvasManager.canvas : { width: 600, height: 400 };
                    const marginX = canvas.width / 14;
                    const marginY = canvas.height / 14;
                    const isOutOfBounds = startPoint.x < marginX || startPoint.x > canvas.width - marginX || 
                                         startPoint.y < marginY || startPoint.y > canvas.height - marginY;
                    
                    if (isOutOfBounds) {
                        report.warnings.push(`⛔ 第 ${acroLinesCount} 串技巧起始点出界，该串所有动作不计入难度！`);
                        track.figNoCV = true;
                        track.skills.forEach(s => { s.figInvalid = true; s._trace.dvStatus="start_out"; });
                        return;
                    }
                }
                
                if (acroLinesCount <= 4) validAcroLines.push(track);
                else report.warnings.push(`⛔ 规则限制：第 ${acroLinesCount} 串技巧串超出 4 串限制，不计入 DV！`);
            }

            track.skills.forEach(skill => {
                // ⭐ 跳过幽灵动作（3.105、3.106、3.107），它们只显示不参与难度计算
                if (skill.figInvalid || skill.ghost) {skill._trace.dvStatus=skill.figInvalid?"not_recognized":"supporting";return;}
                let isDance = skill.id.startsWith('1.') || skill.id.startsWith('2.');
                let isTuckTurn = skill.nameZh.join().includes("蹲转");
                let canCountDV = true;

                if (isAcroLine && acroLinesCount > 4) {canCountDV=false;skill._trace.dvStatus="acro_limit";}
                // ⭐ 幽灵动作不计入重复检测，所以检查重复前先排除幽灵动作
                const recognitionKey=track._dPolicy && window.DRecognition ? (window.DRecognition.forProfile?.(track._dPolicy)||window.DRecognition).key(skill) : skill.id;
                if (seenIds.has(recognitionKey)) {
                    canCountDV = false; skill._trace.dvStatus="repeat";
                    report.warnings.push(`⚠️ 动作 [${skill.nameZh[0]}] 重复，只计入第一次 DV。`);
                }
                if (isTuckTurn) {
                    if (tuckTurnCount > 0) {
                        canCountDV = false; skill._trace.dvStatus="turn_limit";
                        report.warnings.push(`⚠️ 蹲转动作全套只能计入一次 DV。`);
                    }
                    tuckTurnCount++;
                }

                if (canCountDV) {
                    seenIds.add(recognitionKey);
                    allSkills.push({ ...skill, isDance: isDance });
                }
            });
        });

        // 2. 计算 DV
        allSkills.sort((a, b) => this.diffValues[b.difficulty] - this.diffValues[a.difficulty]);
        let danceCount = 0, acroCount = 0;
        
        allSkills.forEach(skill => {
            
            if (report.countedSkills.length >= 8) {skill._trace.dvStatus="outside_eight";return;} 
            if (skill.isDance && danceCount < 5) {
                skill._trace.dvStatus="counted"; report.countedSkills.push(skill);
                danceCount++;
            } else if (!skill.isDance && acroCount < 5) {
                skill._trace.dvStatus="counted"; report.countedSkills.push(skill);
                acroCount++;
            } else {skill._trace.dvStatus="category_limit";}
        });

        report.countedSkills.forEach(skill => report.dv += this.diffValues[skill.difficulty]);
        if (danceCount < 3) report.warnings.push(`⚠️ 舞蹈不足！当前 ${danceCount}/3 个。`);
        if (acroCount < 3) report.warnings.push(`⚠️ 技巧不足！当前 ${acroCount}/3 个。`);

        // 3. 计算 CR
        this.evaluateCR(tracks, allSkills, report);

        // 4. 计算 下法奖励
        if (acroLinesCount === 1) {
            report.compositionPenalty = 0.5; 
            report.warnings.push(`⛔ 只有 1 串技巧，认定为【无下法】，D分扣除 0.5 分！`);
        } else if (acroLinesCount === 2) {
            report.dmtBonus = 0;
            report.warnings.push(`⚠️ 只有 2 串技巧，无法获得 0.2 下法加分（需3串及以上）。`);
        } else if (acroLinesCount >= 3) {
            let lastValidLine = validAcroLines[validAcroLines.length - 1];
            if (!lastValidLine) {
                report.warnings.push("没有可认定的下法技巧串。");
            } 
            let highestDmtVal = -1;
            (lastValidLine ? lastValidLine.skills : []).filter(s => !s.figInvalid && !s.ghost && !s._noDMT).forEach(s => {
                let val = this.diffValues[s.difficulty];
                if (val > highestDmtVal) highestDmtVal = val;
            });
            if(lastValidLine?._dPolicy && lastValidLine.skills.some(s=>s._noDMT)){highestDmtVal=-1;report.warnings.push('最后技巧路线有明确不认下法奖励的判定，不能改取同串另一动作补发奖励。');}
            if (highestDmtVal >= 0.4) {
                report.dmtBonus = 0.2;
                lastValidLine.dmtBonus = 0.2; // ✨ 核心：将 0.2 的下法加分印章，精准盖在这条路线上！
            } else if (highestDmtVal !== -1) {
                report.warnings.push(`💡 最后一串最高难度未达 D 组，缺少下法 0.2 奖励。`);
            }
        }

        // ==========================================
        // 终极核算：下法加分二次核查与 D裁剥夺拦截
        // ==========================================
        report.dmtBonus = 0;
        tracks.forEach(t => {
            // 🟢 如果这条路线被 D裁判定无下法加分，或整体动作无效
            if (t.figNoDMT || t.figNoDV) {
                t.dmtBonus = 0; // 剥夺加分
            }
            // 累加真正的下法加分（通常只有最后一条技巧串有分）
            if (t.dmtBonus) {
                report.dmtBonus += t.dmtBonus;
            }
        });
        report.cv = this.calculateCV(tracks);
        // 格式化精度
        report.dv = parseFloat(report.dv.toFixed(2));
        report.cv = parseFloat(report.cv.toFixed(2));
        
        // ✨ 终极汇总：难度价值 + 编排要求 + 连接加分 + 下法加分 - D裁降组扣分
        report.totalD = parseFloat(Math.max(0, report.dv + report.cr + report.cv + report.dmtBonus - report.compositionPenalty - totalDowngradePenalty).toFixed(3));
        report.downgradePenalty = totalDowngradePenalty;
        
        return report;
    },

    evaluateCR: function(tracks, allSkills, report) {
        let hasFwd = false, hasBwd = false;
        report.crEvidence={cr1:[],cr2:[],cr3:[],cr4:[]};
        const evidence=s=>({...s._trace,name:s.nameZh[0]});
        const forwards=[],backwards=[];
        tracks.forEach(track => {
            const eligible = track.skills.filter(s => !s.figInvalid && !s.ghost && !s._noCR);
            if (track.type === 'curve' && eligible.length >= 2) {
                let uniqueSkills = new Set(eligible.map(s => track._dPolicy && window.DRecognition ? (window.DRecognition.forProfile?.(track._dPolicy)||window.DRecognition).key(s) : s.id));
                if (uniqueSkills.size >= 2 && eligible.some(s => s.tags && s.tags.includes('cr1'))) {
                    report.crDetails.cr1 = true;
                    report.crEvidence.cr1=eligible.map(evidence);
                }
            }
        });
        if (!report.crDetails.cr1) report.warnings.push(`⚠️ CR1未满足：缺少舞蹈串(含180°劈叉)。`);

        allSkills.forEach(skill => {
            if (skill._noCR) return;
            if (skill.tags) {
                if (skill.tags.includes('cr2')) {report.crDetails.cr2=true;report.crEvidence.cr2.push(evidence(skill));}
                if (skill.tags.includes('cr3')) {report.crDetails.cr3=true;report.crEvidence.cr3.push(evidence(skill));}
                if (skill.tags.includes('fwd')) {hasFwd=true;forwards.push(evidence(skill));}
                if (skill.tags.includes('bwd')) {hasBwd=true;backwards.push(evidence(skill));}
            }
        });

        if (!report.crDetails.cr2) report.warnings.push(`⚠️ CR2未满足：空翻缺≥360°转体。`);
        if (!report.crDetails.cr3) report.warnings.push(`⚠️ CR3未满足：缺双周空翻。`);
        if (hasFwd && hasBwd) {report.crDetails.cr4=true;report.crEvidence.cr4=[...forwards,...backwards];}
        else report.warnings.push(`⚠️ CR4未满足：成套中需同时包含【向前】和【向后】空翻。`);

        if (report.crDetails.cr1) report.cr += 0.5;
        if (report.crDetails.cr2) report.cr += 0.5;
        if (report.crDetails.cr3) report.cr += 0.5;
        if (report.crDetails.cr4) report.cr += 0.5;
    },

    calculateCV: function(tracks) {
        let cvScore = 0;
        // 将难度字母转换为数值，方便做大小比较：A=1, B=2, C=3, D=4, E=5...
        const getVal = (diff) => this.diffValues[diff] * 10; 

        tracks.forEach(track => {
            track.cvValue = 0; // ✨【核心新增】：每次重算前，初始化单条路线的专属 CV 为 0
            if (track.type === 'transit') return; // 纯路线无加分
            
            let trackCv = 0;
            track._cvAwards=[];let context=null;
            const addCV=amount=>{trackCv+=amount;track._cvAwards.push({...context,amount,awarded:true});}; // ✨【核心新增】：设立单串 CV 计数器
            
            // ⭐ 过滤掉幽灵动作（3.105、3.106、3.107），它们只显示不参与CV计算
            // 同时保留连接关系，用于正确判断间接连接
            const validSkills = [];
            const validConnections = [];
            
            track.skills.forEach((skill, index) => {
                if (!skill.ghost) {
                    validSkills.push(skill);
                    // 保留当前动作与下一个非幽灵动作之间的连接类型
                    if (index < track.skills.length - 1) {
                        // 找到下一个非幽灵动作
                        let nextNonGhostIndex = index + 1;
                        while (nextNonGhostIndex < track.skills.length && 
                               track.skills[nextNonGhostIndex].ghost) {
                            nextNonGhostIndex++;
                        }
                        // 如果找到了下一个非幽灵动作，记录连接类型（取第一个连接符）
                        if (nextNonGhostIndex < track.skills.length) {
                            let connIndex = index;
                            // 如果当前是幽灵动作之后，找到第一个非幽灵动作的连接
                            while (connIndex < track.skills.length - 1 && 
                                   track.skills[connIndex].ghost) {
                                connIndex++;
                            }
                            if (connIndex < track.skills.length - 1) {
                                validConnections.push((track.connections || [])[connIndex] || track.connectionType || 'direct');
                            }
                        }
                    }
                }
            });
            
            if (validSkills.length >= 2) {
                // 遍历每个技巧串里相邻的两个动作间隙（跳过幽灵动作）
                for (let i = 0; i < validSkills.length - 1; i++) {
                    let s1 = validSkills[i];
                    let s2 = validSkills[i+1];
                    if (s1.figInvalid || s2.figInvalid || s1._noCV || s2._noCV) continue;
                    let v1 = getVal(s1.difficulty);
                    let v2 = getVal(s2.difficulty);
                    
                    // 读取当前颗粒度连接符 (如果没选则默认 direct)
                    let currentConnectType = 'direct';
                    if (validConnections[i]) {
                        currentConnectType = validConnections[i];
                    } else if (track.connectionType) {
                        currentConnectType = track.connectionType;
                    }
                    
                    let isDirect = (currentConnectType === 'direct');
                    context={trackId:track.id,skillIndices:[s1._trace?.skillIndex,s2._trace?.skillIndex],names:[s1.nameZh[0],s2.nameZh[0]],difficulties:[s1.difficulty,s2.difficulty],connection:currentConnectType}; 
                    
                    let type1 = s1.id.startsWith('2.') ? 'turn' : (s1.id.startsWith('1.') ? 'dance' : 'acro');
                    let type2 = s2.id.startsWith('2.') ? 'turn' : (s2.id.startsWith('1.') ? 'dance' : 'acro');

                    if (track.type === 'line') { 
                        // ==========================================
                        // 1. 混合连接 (技巧 + 舞蹈，必须直接)
                        // ==========================================
                        if (type1 === 'acro' && type2 === 'dance' && isDirect) {
                            if (v1 === 4 && v2 >= 2) addCV(0.1); // 💡 修改：cvScore 改为 trackCv
                            if (v1 >= 5 && v2 >= 1) addCV(0.1);  
                        }
                        // ==========================================
                        // 2. 纯技巧连接 (Acro + Acro)
                        // ==========================================
                        else if (type1 === 'acro' && type2 === 'acro') {
                            
                            if (isDirect) { 
                                // 【情况 A： '+' 直接连接】
                                if ((v1 >= 1 && v2 >= 5) || (v1 >= 5 && v2 >= 1)) {
                                    addCV(0.2); 
                                } 
                                else if ((v1 >= 2 && v2 >= 4) || (v1 >= 4 && v2 >= 2)) {
                                    addCV(0.2); 
                                }
                                else if ((v1 === 1 && v2 === 4) || (v1 === 4 && v2 === 1)) {
                                    addCV(0.1); 
                                } 
                                else if (v1 === 3 && v2 === 3) {
                                    addCV(0.1); 
                                }
                                
                            } else { 
                                // 【情况 B： '++' 间接连接】
                                let matched3Skill = false;
                                
                                if (i >= 1) {
                                    let s0 = validSkills[i-1];
                                    let type0 = s0.id.startsWith('2.') ? 'turn' : (s0.id.startsWith('1.') ? 'dance' : 'acro');
                                    let prevConnectType = validConnections[i-1] || (track.connectionType || 'direct');
                                    
                                    if (type0 === 'acro' && prevConnectType === 'direct') {
                                        let v0 = getVal(s0.difficulty);
                                        
                                        if (v0 >= 1 && v1 >= 1 && v2 >= 5) {
                                            context={...context,skillIndices:[s0._trace?.skillIndex,...context.skillIndices],names:[s0.nameZh[0],...context.names],difficulties:[s0.difficulty,...context.difficulties]};
                                            addCV(0.2);
                                            matched3Skill = true;
                                        }
                                        else if (v0 >= 1 && v1 >= 1 && v2 === 4) {
                                            context={...context,skillIndices:[s0._trace?.skillIndex,...context.skillIndices],names:[s0.nameZh[0],...context.names],difficulties:[s0.difficulty,...context.difficulties]};
                                            addCV(0.1);
                                            matched3Skill = true;
                                        }
                                    }
                                }
                                
                                if (!matched3Skill) {
                                    if ((v1 >= 3 && v2 >= 4) || (v1 >= 4 && v2 >= 3)) {
                                        addCV(0.2);
                                    }
                                    else if ((v1 === 2 && v2 === 4) || (v1 === 4 && v2 === 2)) {
                                        addCV(0.1);
                                    }
                                }
                            }
                        }
                    } 
                    // ==========================================
                    // 3. 单腿立转连接 (Turn + Turn)
                    // ==========================================
                    // ==========================================
                    // 3. 单腿立转连接 (Turn + Turn)
                    // ==========================================
                    else if (type1 === 'turn' && type2 === 'turn' && isDirect) {
                        // 🟢 取消了 track.type === 'point' 的严格限制，并完美支持 D+B 或 B+D
                        if ((v1 >= 4 && v2 >= 2) || (v1 >= 2 && v2 >= 4)) {
                            addCV(0.1);
                        }
                    }
                }
            }
            // 🟢 新增：如果 D 裁判定该串无连接价值，CV 强制清零！
            if (track.figNoCV || track.figNoDV) {
                trackCv = 0; track._cvAwards.forEach(a=>{a.awarded=false;a.reason="路线连接未获承认";});
            }
            // ✨【核心功能点】：将当前行算出的 CV 完美封存进入 track 对象
            track.cvValue = parseFloat(trackCv.toFixed(2));
            // 累加汇总给总D分引擎
            cvScore += track.cvValue;
        });
        return parseFloat(cvScore.toFixed(2));
    },

    // ==========================================
    // ✨ 动作级别出界判定系统
    // ==========================================
    // oobStatus 取值:
    //   null/undefined: 正常
    //   'start_out': 起始点出界（整个串无效）
    //   'single_out': 单脚出界（当前动作无效，后续可继续）
    //   'double_out': 双脚出界（当前及后续动作无效）
    
    // 设置单个动作的出界状态
    setSkillOOB: function(track, skillIndex, oobType) {
        if (!track.skills || track.skills.length <= skillIndex) return;
        
        const skill = track.skills[skillIndex];
        skill.oobStatus = oobType;
        
        // 根据出界类型设置影响范围
        if (oobType === 'double_out') {
            // 双脚出界：当前及后续所有动作无效
            for (let i = skillIndex; i < track.skills.length; i++) {
                track.skills[i].oobStatus = 'double_out';
                track.skills[i].figInvalid = true;
            }
            // 双脚出界时 CV 不认可
            track.figNoCV = true;
        } else if (oobType === 'single_out') {
            // 单脚出界：仅当前动作无效，后续可继续
            skill.figInvalid = true;
            // 单脚出界时 CV 仍可认可
        }
    },
    
    // 获取动作是否有效（考虑出界状态）
    isSkillValid: function(skill) {
        if (!skill) return false;
        if (skill.figInvalid) return false;
        if (skill.oobStatus === 'start_out' || 
            skill.oobStatus === 'double_out' ||
            skill.oobStatus === 'single_out') {
            return false;
        }
        return true;
    },
    
    // 检查技巧串的CV是否有效（考虑出界情况）
    isCVValid: function(track) {
        if (track.figNoCV) return false;
        if (!track.skills || track.skills.length < 2) return true;
        
        // 检查是否有双脚出界的情况
        const hasDoubleOut = track.skills.some(s => s.oobStatus === 'double_out');
        if (hasDoubleOut) return false;
        
        // 检查是否有起始点出界
        const hasStartOut = track.skills.some(s => s.oobStatus === 'start_out');
        if (hasStartOut) return false;
        
        return true;
    }
};
