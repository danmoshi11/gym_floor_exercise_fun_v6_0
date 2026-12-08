// Scoring session v1: one result per performance, shared by playback and reports.
(function () {
    'use strict';
    const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
    const round = value => Math.round((Number(value) || 0) * 1000) / 1000;
    const modeOf = value => value === 'skip_to_d' ? 'auto_e' : (value || 'auto_e');
    let sequence = 0;

    const Session = {
        current: null,
        isActive: function () {
            return ['preparing', 'awaiting-input', 'judging'].includes(this.current?.status);
        },
        // Preserve the effective legacy gameplay until a rule profile is selected.
        // A configured cap applies only to ordinary E deductions, never falls or D cards.
        policy: { perSkillExecutionCap: null },

        tracks: function () {
            return typeof canvasManager !== 'undefined' ? canvasManager.tracks : [];
        },

        inputKey: function (source) {
            const meta = source ? source.metadata : (window.currentRoutineData || {});
            const serialized = JSON.stringify({
                athlete: meta.gymnastMode || 'none', brand: meta.brand || 'gymnova',
                mode: modeOf(source ? source.playbackMode : window.currentPlaybackMode),
                artistry: meta.artistryDeductions || [],
                ...(meta.manualEProfile ? {manualEProfile:meta.manualEProfile} : {}),
                ...(meta.dScoreProfile ? {dScoreProfile:meta.dScoreProfile} : {}),
                ...(meta.incidentProfile?{incidentProfile:meta.incidentProfile,incidentPerformanceId:meta.incidentPerformanceId??null}:{}),
                tracks: (source ? source.tracks : this.tracks()).map(t => ({
                    id: t.id, type: t.type, points: t.points || [],
                    ...(t.scoringOOB?{scoringOOB:t.scoringOOB}:{}),
                    ...(t.dScoringFacts?{dScoringFacts:t.dScoringFacts}:{}),
                    connections: Array.from({length:Math.max(0,(t.skills||[]).length-1)}, (_,i)=>(t.connections||[])[i]||t.connectionType||'direct'), connectionType: t.connectionType || 'direct',
                    nd: t.nd || 0, figNoCV: !!t.figNoCV,
                    skills: (t.skills || []).map(s => ({
                        id: s.id, name: s.nameZh, difficulty: s.difficulty, tags: s.tags,
                        ...(meta.incidentProfile?{instanceId:s.instanceId}:{}),
                        ghost: !!s.ghost, figInvalid: !!s.figInvalid,
                        oobStatus: s.oobStatus, oobFoot: s.oobFoot, hasOOB: !!s.hasOOB
                    })),
                    faults: t.manualDeductions || [],
                    legacyDeduction: Array.isArray(t.manualDeductions) ? undefined : t.manualDeductionTotal
                }))
            });
            // Compact change detector only; this is not an anti-cheat signature.
            let left = 2166136261, right = 0x9E3779B9;
            for (let i = 0; i < serialized.length; i++) {
                const code = serialized.charCodeAt(i);
                left = Math.imul(left ^ code, 16777619);
                right = Math.imul(right ^ code, 2246822519);
            }
            return 'v1:' + serialized.length + ':' + (left >>> 0).toString(16) + ':' + (right >>> 0).toString(16);
        },

        neutralDeduction: function () {
            const meta=window.currentRoutineData||{};
            if(meta.incidentProfile){
                const current=window.ScoringIncidents,incidents=current?.forProfile?current.forProfile(meta.incidentProfile):current;
                if(incidents?.id!==meta.incidentProfile)throw Error('评分事件版本不可用。');
                const d=ChoreographyEngine.calculateDScore(this.tracks(),{profile:meta.dScoreProfile,incidentProfile:meta.incidentProfile,incidentPerformanceId:meta.incidentPerformanceId});
                return round((d.additionalNeutralDeduction||0)+incidents.neutral(this.tracks()));
            }
            const current=window.DRecognition,profile=window.currentRoutineData?.dScoreProfile,policy=current?.forProfile?current.forProfile(profile):current?.id===profile?current:null;
            const additional=policy?(policy.additionalNeutralDeduction?policy.additionalNeutralDeduction(this.tracks()):policy.prepare(this.tracks()).neutralDeduction):0;
            return round(additional+this.tracks().reduce((total, t) => {
                // Legacy track.nd is negative; normalize only when reading it.
                const explicit = Number(t.nd);
                if (Number.isFinite(explicit) && explicit !== 0) return total + Math.abs(explicit);
                return total + (t.skills || []).reduce((sum, s, index, skills) => {
                    if (s.oobStatus === 'single_out') return sum + 0.1;
                    // Legacy double_out is propagated to later actions by the editor.
                    if (s.oobStatus === 'double_out') {
                        if (index > 0 && skills[index - 1].oobStatus === 'double_out') return sum;
                        return sum + 0.3;
                    }
                    if (s.hasOOB || s.oobStatus === 'end') return sum + (s.oobFoot === 'double' ? 0.3 : 0.1);
                    return sum;
                }, 0);
            }, 0));
        },

        randomFromSeed: function (seed) {
            let state = 2166136261;
            for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
            return function () {
                state += 0x6D2B79F5;
                let x = Math.imul(state ^ (state >>> 15), 1 | state);
                x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
                return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
            };
        },

        lockFinish: function (locked) {
            const button = document.getElementById('finishRoutineBtn');
            if (!button) return;
            button.disabled = locked;
            button.classList.toggle('opacity-50', locked);
            button.classList.toggle('cursor-not-allowed', locked);
        },

        begin: function (mode, skipAnimation) {
            window.CompositionReview?.assertScorable(this.tracks());
            if (!['auto_e','manual_e','no_e','skip_to_d','input_e'].includes(mode)) throw new Error('评分方式无效。');
            if (this.isActive()) throw new Error('请先完成或取消本次评分。');
            if (!this.tracks().some(t => t.type !== 'transit' && t.skills?.length)) throw new Error('请先添加计分动作。');
            const previous = {
                tracks: clone(this.tracks()), eReport: clone(window.currentEScoreReport),
                dReport: clone(window.currentScoreReport), result: clone(window.currentPerformanceResult), playbackMode: window.currentPlaybackMode,
                artistry: clone(window.currentRoutineData?.artistryDeductions || []),
                needsRecalculation: window.routineNeedsRecalculation === true,
                profileSettings:Object.fromEntries(['manualEProfile','dScoreProfile','incidentProfile','incidentPerformanceId'].filter(k=>Object.hasOwn(window.currentRoutineData,k)).map(k=>[k,clone(window.currentRoutineData[k])]))
            };
            window.currentPlaybackMode = mode === 'input_e' ? 'auto_e' : modeOf(mode);
            if (window.currentPlaybackMode === 'manual_e') {
                this.tracks().forEach(t => { t.manualDeductions = []; t.manualDeductionTotal = 0; });
                window.currentRoutineData.artistryDeductions = [];
                if (window.ManualEPolicy) window.currentRoutineData.manualEProfile = window.ManualEPolicy.id;
            }
            if(window.DRecognition && !window.DRecognition.hasLegacy(this.tracks()))window.currentRoutineData.dScoreProfile=window.DRecognition.id;
            const id = 'performance_' + Date.now() + '_' + (++sequence);
            if(window.ManualEPolicy?.incidentProfile&&window.currentPlaybackMode==='manual_e')window.currentRoutineData.incidentProfile=window.ManualEPolicy.incidentProfile;
            else if(window.ScoringIncidents && window.currentRoutineData.manualEProfile==='user-cop-e-v3'&&!window.ScoringIncidents.forProfile)window.currentRoutineData.incidentProfile=window.ScoringIncidents.id;
            if(window.currentRoutineData.incidentProfile)window.currentRoutineData.incidentPerformanceId=window.currentPlaybackMode==='manual_e'?id:null;
            this.current = {
                id, seed: id, mode: window.currentPlaybackMode, totalInput: mode === 'input_e',
                status: window.currentPlaybackMode === 'manual_e' ? 'judging' : 'preparing',
                previous, skipAnimation: !!skipAnimation, invalidated: false,
                inputKey: this.inputKey(), report: null, result: null, saved: false,
                judgedTrackIds: [], artistryConfirmed: false
            };
            window.currentEScoreReport = null;
            window.currentPerformanceResult = null;
            window.routineNeedsRecalculation = false;
            this.lockFinish(this.current.status === 'judging');
            return this.current;
        },

        validReport: function (report) {
            return report && report.status !== 'failed' && Number.isFinite(report.finalEScore) &&
                report.finalEScore >= 0 && report.finalEScore <= 10;
        },

        prepare: function (dReport) {
            const mode = modeOf(window.currentPlaybackMode);
            const session = this.current;
            const existing = window.currentEScoreReport;
            if ((!session || window.AppController?.isViewingMode) && this.validReport(existing)) {
                if (!existing.performanceId) existing.performanceId = 'legacy_' + Date.now() + '_' + (++sequence);
                return existing;
            }
            if (session && session.invalidated) throw new Error('成套已修改，请重新开始表演后再结算。');
            if (session && session.report) return session.report;
            if (mode === 'manual_e') return null; // Judging is finalized after all cards and artistry.
            let report;
            if (mode === 'no_e') {
                report = { finalEScore: 0, noEScore: true, details: [], fallTrackIds: [] };
            } else if (session?.totalInput || window.currentRoutineData?.gymnastMode === 'custom') {
                if (!this.validReport(existing) || !existing.isCustom) throw new Error('请先输入自定义 E 分。');
                report = existing;
            } else {
                report = ExecutionEngine.calculateEScore(window.currentRoutineData?.gymnastMode || 'none',
                    this.tracks(), dReport.totalD, {
                        playbackMode: mode,
                        random: session ? this.randomFromSeed(session.seed) : Math.random
                    });
            }
            if (!this.validReport(report)) throw new Error('E 分结果无效，未生成成绩。');
            return this.setReport(report);
        },

        setReport: function (report) {
            if (!this.validReport(report)) throw new Error('E 分必须为 0 到 10 之间的有效数字。');
            const session = this.current;
            const copy = clone(report);
            copy.performanceId = session?.id || copy.performanceId || 'legacy_' + Date.now() + '_' + (++sequence);
            copy.seed = session?.seed || copy.seed;
            copy.playbackMode = modeOf(window.currentPlaybackMode);
            copy.inputKey = this.inputKey();
            copy.scoreSource = copy.noEScore ? 'no-e' : copy.isCustom ? 'manual-total' :
                copy.playbackMode === 'manual_e' ? 'manual-deductions' : 'game-simulation';
            if (session) session.report = copy;
            window.currentEScoreReport = copy;
            return copy;
        },

        finalize: function (dReport) {
            // A saved performance opened after editing another routine owns its own result.
            const viewingSaved = window.AppController?.isViewingMode && this.validReport(window.currentEScoreReport);
            const session = viewingSaved && window.currentEScoreReport.performanceId !== this.current?.id ? null : this.current;
            const key = this.inputKey();
            if (!Number.isFinite(dReport?.totalD)) throw new Error('D 分结果无效，未生成成绩。');
            if(dReport.incidentIncomplete)throw Error('摔倒后的先落脚或转体完成条件未确认，请在D区确认后再结算。');
            if (session?.invalidated) throw new Error('成套已修改，请重新开始表演。');
            if (session?.status === 'failed' || session?.status === 'cancelled') throw new Error('本次表演未完成。');
            if (session?.result && session.result.inputKey === key &&
                session.result.performanceId === window.currentEScoreReport?.performanceId) return session.result;
            let report;
            if (modeOf(window.currentPlaybackMode) === 'manual_e' && !window.AppController?.isViewingMode) {
                if (session?.status === 'judging') {
                    const needed = this.tracks().filter(t => t.type !== 'transit' && t.skills?.length).map(t => t.id);
                    if (!session.artistryConfirmed || needed.some(id => !session.judgedTrackIds.includes(id))) {
                        throw new Error('请完成所有路线执裁和艺术总评后再结算。');
                    }
                }
                report = this.setReport(ExecutionEngine.calculateEScore(
                    window.currentRoutineData?.gymnastMode || 'none', this.tracks(), dReport.totalD,
                    { playbackMode: 'manual_e', manualEProfile:window.currentRoutineData?.manualEProfile, artistryDeductions: window.currentRoutineData?.artistryDeductions || [] }));
            } else {
                report = this.prepare(dReport);
            }
            if (!this.validReport(report)) throw new Error('尚未完成执裁，未生成成绩。');
            const nd = this.neutralDeduction();
            report.isFrozen = true;
            report.status = 'completed';
            report.inputKey = key;
            const result = {
                performanceId: report.performanceId, dReport: clone(dReport), eReport: clone(report),
                neutralDeduction: nd, total: round(Math.max(0, dReport.totalD + report.finalEScore - nd)),
                inputKey: key, status: 'completed'
            };
            if (session && (!window.AppController?.isViewingMode || session.id === report.performanceId)) {
                session.status = 'completed'; session.inputKey = key;
                session.result = result; session.report = report;
            }
            window.currentPerformanceResult = result;
            window.routineNeedsRecalculation = false;
            this.lockFinish(false);
            return result;
        },

        invalidate: function () {
            window.routineNeedsRecalculation = true;
            if (window.currentEScoreReport) window.currentEScoreReport.isFrozen = false;
            window.currentPerformanceResult = null;
            if (this.current && this.current.status !== 'judging') this.current.invalidated = true;
        },

        observe: function () {
            const report = window.currentEScoreReport;
            if (this.current?.status === 'judging') return;
            if (report?.inputKey && report.inputKey !== this.inputKey()) this.invalidate();
        },

        detachForLoad: function () {
            if (this.isActive()) {
                ToastManager.show('warning', '正在评分', '请先完成或取消本次评分，再加载成套。');
                return false;
            }
            if (typeof canvasManager?.stopHighlightAnimation === 'function') canvasManager.stopHighlightAnimation();
            this.current = null;
            window.currentPerformanceResult = null;
            this.lockFinish(false);
            return true;
        },

        fail: function (error) {
            if (this.current) this.current.status = 'failed';
            window.currentEScoreReport = null;
            window.currentPerformanceResult = null;
            this.lockFinish(false);
            ToastManager.show('error', '本次评分未完成', error?.message || '请检查动作与判罚数据后重试。');
        },

        cancel: function () {
            const session = this.current;
            if (!session || session.status === 'completed') return;
            if (typeof canvasManager?.stopHighlightAnimation === 'function') canvasManager.stopHighlightAnimation();
            const previous = session.previous;
            window.currentPerformanceResult = clone(previous?.result) || null;
            document.getElementById('customScoreModal')?.classList.add('hidden');
            document.getElementById('artistryScoreModal')?.remove();
            if (previous) {
                canvasManager.tracks = clone(previous.tracks);
                window.currentEScoreReport = clone(previous.eReport);
                window.currentScoreReport = clone(previous.dReport);
                window.currentPlaybackMode = previous.playbackMode;
                window.currentRoutineData.artistryDeductions = clone(previous.artistry);
                window.routineNeedsRecalculation = previous.needsRecalculation;
                if(previous.profileSettings){for(const k of ['manualEProfile','dScoreProfile','incidentProfile','incidentPerformanceId'])delete window.currentRoutineData[k];Object.assign(window.currentRoutineData,clone(previous.profileSettings));}
            }
            this.current = null;
            this.lockFinish(false);
        }
    };
    window.ScoringSession = Session;
})();
