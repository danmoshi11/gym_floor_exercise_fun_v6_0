// rules_engine.js (无模块纯前端全局版)
const RulesEngine = {
    matchesSkill: function(rule, skill, context = {}) {
        if (!rule || !skill || typeof skill.id !== 'string') return false;
        if ((rule.target_tags || []).includes('global')) return false;
        if (window.ManualEPolicy && !rule.isDScore && !rule.d_jury_actions) {
            const current=window.ManualEPolicy, profile=window.currentRoutineData?.manualEProfile;
            const policy=profile && current.forProfile ? current.forProfile(profile) : current;
            return !!policy && policy.validate(rule,skill,context);
        }
        // Targeted corrections from WAG CoP 2025-2028 §9.3. Old report values are not rewritten.
        if (['twist_crossing_legs_med','twist_crossing_legs_large','legs_apart_knees_large','landing_lack_of_balance_large'].includes(rule.id)) return false;
        if (rule.id === 'twist_crossing_legs_small') {
            const names = (skill.nameZh || []).join(' ');
            if (!/^[45]\./.test(skill.id) || !((skill.tags || []).includes('cr2') || /180|360|540|720|900|1080|1260|旋/.test(names))) return false;
        }
        if (/^legs_apart_knees_/.test(rule.id || '') && skill.id.startsWith('2.')) return false;
        const tags = rule.target_tags || [], ids = rule.target_ids || [];
        if (tags.includes('global')) return false;
        const kind = skill.id.startsWith('1.') ? 'leaps' : skill.id.startsWith('2.') ? 'turns' :
            skill.id.startsWith('3.') ? 'hand_support' : /^[45]\./.test(skill.id) ? 'acro' : 'unknown';
        return ids.some(id => String(id) === skill.id) || tags.includes('all') ||
            tags.includes(kind) || (skill.tags || []).some(tag => tags.includes(tag));
    },
    getLocalDeductions: function(selectedSkill, context = {}) {
        return {
            eJury: (window.e_jury_deductions || []).filter(rule => this.matchesSkill(rule, selectedSkill, context)),
            dJury: (window.d_jury_deductions || []).filter(rule => this.matchesSkill(rule, selectedSkill, context))
        };
    },

    // 全局扫描器：扫描 tracks 寻找宏观编排错误
    scanGlobalArtistry: function(tracks) {
        let warnings = [];
        const eDeductions = window.e_jury_deductions || [];
        const validTracks = tracks.filter(t => t.skills && t.skills.length > 0);
        if (validTracks.length === 0) return { warnings, manualTriggers: [] };

        const globalRules = eDeductions.filter(r => r.target_tags && r.target_tags.includes("global"));
        const getRule = (id) => globalRules.find(r => r.id === id);

        const firstTrack = validTracks[0];
        const lastTrack = validTracks[validTracks.length - 1];

        // 1. 开场接技巧
        if (firstTrack.type === 'line') {
            const rule = getRule('artistry_start_with_acro');
            if (rule) warnings.push(rule);
        }

        // 2. 技巧动作收尾
        if (lastTrack.type === 'line') {
            const rule = getRule('artistry_end_with_acro');
            if (rule) warnings.push(rule);
        }

        // 3. 超标技巧串
        let acroLinesCount = validTracks.filter(t => t.type === 'line').length;
        if (acroLinesCount > 4) {
            const rule = getRule('artistry_extra_acro_line');
            if (rule) warnings.push(rule);
        }

        const manualTriggers = globalRules.filter(r => 
            !['artistry_start_with_acro', 'artistry_end_with_acro', 'artistry_extra_acro_line'].includes(r.id)
        );

        return { warnings, manualTriggers };
    }
};

// 挂载到全局
window.RulesEngine = RulesEngine;
