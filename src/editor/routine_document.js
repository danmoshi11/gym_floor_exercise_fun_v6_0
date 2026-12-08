// Versioned, JSON-only routine documents. No DOM, scoring or network side effects.
(function () {
    'use strict';
    const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
    let sequence = 0;
    const id = prefix => prefix + '_' + Date.now().toString(36) + '_' + (++sequence).toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    const modes = ['auto_e', 'manual_e', 'no_e'];
    const mode = value => modes.includes(value) ? value : 'auto_e';
    const finite = value => typeof value === 'number' && Number.isFinite(value);
    const D = {
        VERSION: 2, clone, id, mode,
        normalize: function (source) {
            if (!source || typeof source !== 'object' || Array.isArray(source)) throw new Error('成套必须是对象。');
            if (source.document) source = source.document;
            const modern = source.format === 'gymchoreo/routine';
            if (source.format && !modern) throw new Error('不支持的成套格式。');
            if (modern && source.schemaVersion !== 2) throw new Error('成套版本不受支持，请先升级程序。');
            const raw = modern ? source : null;
            const metadata = clone(raw ? raw.metadata : (source.routineData || source));
            if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) throw new Error('缺少成套信息。');
            for (const key of ['tracks','document','scoreReport','eScoreReport','dReport','eReport','reports','eScoreHistory','currentPerformanceResult','format','schemaVersion']) delete metadata[key];
            metadata.name = String(metadata.name || '未命名成套').slice(0, 250);
            metadata.brand = ['gymnova','taishan','spieth','gaofei'].includes(metadata.brand) ? metadata.brand : 'gymnova';
            metadata.gymnastMode = String(metadata.gymnastMode || metadata.gMode || 'none');
            metadata.gymnastName = String(metadata.gymnastName || metadata.gName || '');
            if (typeof metadata.musicUrl === 'string' && metadata.musicUrl.startsWith('blob:')) metadata.musicUrl=null;
            if (metadata.musicMarkers != null && (!Array.isArray(metadata.musicMarkers) || metadata.musicMarkers.some(m=>!m || !finite(m.time) || m.time<0))) throw new Error('音乐标记时间无效。');
            if(metadata.placedActions!=null&&!Array.isArray(metadata.placedActions)){
                if(typeof metadata.placedActions==='object'&&Object.keys(metadata.placedActions).length===0)metadata.placedActions=[];
                else throw new Error('音乐槽位必须是数组，请先备份并修复旧编排。');
            }
            const trackSource = source.tracks;
            if (!Array.isArray(trackSource) || trackSource.length > 100) throw new Error('路线数组缺失或超过100条。');
            const trackIds = new Set(), instanceIds = new Set();
            const catalogMigrations=[];
            const tracks = clone(trackSource).map(t => {
                if (!t || !['line','curve','point','support','transit'].includes(t.type) || !Array.isArray(t.skills) || !Array.isArray(t.points)) throw new Error('路线结构不完整。');
                if (t.skills.length > 100 || t.points.length > 20000 || t.points.some(p => !p || !finite(p.x) || !finite(p.y))) throw new Error('动作过多或路线坐标无效。');
                if (trackIds.has(t.id)) throw new Error('存在重复路线编号，请先修复引用关系。');
                t.id = typeof t.id === 'string' && t.id ? t.id : id('track');
                trackIds.add(t.id);
                t.skills.forEach(s => {
                    if (!s || typeof s !== 'object') throw new Error('动作数据无效。');
                    if (t.type !== 'transit' && (typeof s.id !== 'string' || !Array.isArray(s.nameZh) || !/^[A-J]$/.test(s.difficulty))) throw new Error('动作缺少编号、名称或有效难度。');
                    s.instanceId = typeof s.instanceId === 'string' && s.instanceId && !instanceIds.has(s.instanceId) ? s.instanceId : id('skill');
                    instanceIds.add(s.instanceId);
                    const names=Array.isArray(s.nameZh)?s.nameZh:[];
                    const alias=s.id==='1.301'&&names.some(n=>['交换腿跳','交换腿纵劈叉单脚(跨)跳'].includes(n))?'1.301-switch':s.id==='1.302'&&names.some(n=>['交换腿180','交换腿跨跳转体 180°'].includes(n))?'1.302-switch':null;
                    if(alias){const previous=s.id;s.id=alias;s.legacyId=previous;s.catalogNumber=previous;catalogMigrations.push({instanceId:s.instanceId,from:previous,to:alias});}

                });
                t.connections = Array.from({length:Math.max(0,t.skills.length-1)}, (_,i) => {
                    const c = Array.isArray(t.connections) ? t.connections[i] : undefined;
                    const value = c || t.connectionType || 'direct';
                    if (!['direct','indirect'].includes(value)) throw new Error('连接类型无法识别，请确认直接或间接连接。');
                    return value;
                });
                t.connectionType = t.connectionType === 'indirect' ? 'indirect' : 'direct';
                if (t.nd != null && !finite(t.nd)) throw new Error('中性扣分必须是有限数值。');
                if (t.manualDeductions != null && !Array.isArray(t.manualDeductions)) throw new Error('判罚记录必须是数组。');
                if (!Array.isArray(t.manualDeductions) && Number(t.manualDeductionTotal)>0) {
                    if (!finite(t.manualDeductionTotal)) throw new Error('旧版判罚合计无效。');
                    t.manualDeductions=[{deduction:t.manualDeductionTotal,scope:'track',faultName:'旧记录合计扣分（明细缺失）',legacy:true}];
                }
                t.manualDeductions = t.manualDeductions || [];
                t.manualDeductions.forEach(f => {
                    if (!f || !finite(f.deduction) || f.deduction < 0) throw new Error('判罚分值无效。');
                    if (f.skillIdx != null && (!Number.isInteger(f.skillIdx) || f.skillIdx < 0 || f.skillIdx >= t.skills.length)) throw new Error('判罚引用了不存在的动作。');
                });
                return t;
            });
            if(!metadata.dScoreProfile && tracks.some(t=>t.manualDeductions.some(f=>f.isDScore&&f.dDecision)))throw Error('新版D判罚缺少评分规则版本，请使用原工程文件。');
            if(metadata.dScoreProfile){const current=window.DRecognition,policy=current?.forProfile?current.forProfile(metadata.dScoreProfile):current?.id===metadata.dScoreProfile?current:null;if(!policy)throw Error('D评分规则版本不可用，请先更新程序。');policy.prepare(tracks);}
            const hasIncidents=tracks.some(t=>t.scoringOOB||(t.manualDeductions||[]).some(f=>f.scoringEvent));
            if(hasIncidents&&!metadata.incidentProfile)throw Error('评分事件缺少规则版本。');
            if(metadata.incidentProfile){
                const current=window.ScoringIncidents,incidents=current?.forProfile?current.forProfile(metadata.incidentProfile):current;
                if(incidents?.id!==metadata.incidentProfile||metadata.dScoreProfile!=='user-cop-d-v2')throw Error('评分事件规则版本不可用或D模型不匹配。');
                if(metadata.incidentPerformanceId!=null&&(typeof metadata.incidentPerformanceId!=='string'||!metadata.incidentPerformanceId))throw Error('评分事件的表演身份无效。');
                incidents.validate(tracks);
            }
            if(['user-cop-e-v3','user-cop-e-v4'].includes(metadata.manualEProfile)&&!metadata.incidentProfile)throw Error('新版手动评分缺少事件规则版本。');
            if(metadata.manualEProfile==='user-cop-e-v4'&&metadata.incidentProfile!=='user-cop-incidents-v2')throw Error('E4必须使用对应的第二版事件规则。');
            if(catalogMigrations.length){
                metadata.catalogIdentityMigration={version:1,recalculationRequestedAtMigration:true,changes:catalogMigrations};
                for(const change of catalogMigrations)for(const action of metadata.motionPlan?.actions||[])if(action.instanceId===change.instanceId&&action.skillId===change.from)action.skillId=change.to;
            }
            const history = !modern && Array.isArray(source.eScoreHistory) ? source.eScoreHistory : [];
            const latest = history[history.length - 1];
            const reports = clone(raw ? raw.reports || {} : {
                d:source.scoreReport || source.dReport || null,
                e:source.eScoreReport || source.eReport || latest?.eScoreReport || null,
                result:source.currentPerformanceResult || null
            });
            if (reports.d && !finite(reports.d.totalD)) throw new Error('D分报告无效。');
            if (reports.e && (!finite(reports.e.finalEScore) || reports.e.finalEScore < 0 || reports.e.finalEScore > 10)) throw new Error('E分报告无效。');
            if (reports.result && (!finite(reports.result.total) || !reports.result.dReport || !reports.result.eReport)) throw new Error('最终成绩记录无效。');
            if (reports.result) {
                const r=reports.result;
                if (!reports.d || !reports.e || !finite(r.neutralDeduction) || r.neutralDeduction<0 ||
                    r.dReport.totalD!==reports.d.totalD || r.eReport.finalEScore!==reports.e.finalEScore ||
                    Math.abs(r.total-Math.max(0,reports.d.totalD+reports.e.finalEScore-r.neutralDeduction))>0.002) throw new Error('最终成绩与D、E或ND报告不一致。');
            }
            const docId = String(raw?.id || metadata.documentId || source.id || id('routine'));
            metadata.documentId = docId;
            return {
                format:'gymchoreo/routine', schemaVersion:2, id:docId,
                revision:Number.isInteger(raw?.revision) && raw.revision >= 0 ? raw.revision : 0,
                metadata, tracks, reports, playbackMode:mode(raw?.playbackMode || source.playbackMode || latest?.playbackMode),
                needsRecalculation:!!(catalogMigrations.length || raw?.needsRecalculation || (!modern && source.needsRecalculation)),
                isViewing:!!raw?.isViewing
            };
        },
        semantic: function (doc) {
            const value = clone(doc);
            delete value.reports; delete value.revision; delete value.isViewing; delete value.needsRecalculation;
            delete value.metadata.eScoreHistory;
            delete value.metadata.documentRevision;
            value.tracks.forEach(t => {delete t.cvValue; delete t.dmtBonus;});
            return JSON.stringify(value);
        },
        legacy: function (source) {
            const doc = this.normalize(source);
            return {...clone(doc.metadata), id:doc.id, tracks:clone(doc.tracks), document:doc,
                scoreReport:clone(doc.reports.d), eScoreReport:clone(doc.reports.e),
                dReport:clone(doc.reports.d), eReport:clone(doc.reports.e),
                gMode:doc.metadata.gymnastMode, gName:doc.metadata.gymnastName,
                playbackMode:doc.playbackMode, needsRecalculation:doc.needsRecalculation};
        },
        readArray: function (key) {
            const raw = localStorage.getItem(key);
            if (!raw) return [];
            let value; try {value=JSON.parse(raw);} catch {throw new Error(key+' 已损坏；原数据未被覆盖，请先导出备份。');}
            if (!Array.isArray(value)) throw new Error(key+' 不是记录数组；原数据未被覆盖。');
            return value;
        },
        write: function (key, value) {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized); // A quota failure leaves the previous value intact.
        }
    };
    window.RoutineDocument = D;
})();
