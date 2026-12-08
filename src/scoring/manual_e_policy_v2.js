/* Targeted D40 corrections. D39's v1 module is retained byte-for-byte.
 * CoP 8.3 pp31-32, FX elements pp153/155/158/159/166; not a full audit. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./manual_e_policy.js'));
    else root.ManualEPolicy = factory(root.ManualEPolicy);
})(typeof window === 'object' ? window : globalThis, function (previous) {
    'use strict';
    if (!previous || previous.id !== 'user-cop-e-v1') throw Error('请先加载D39的E规则版本。');
    const id = 'user-cop-e-v2';
    const copy = value => JSON.parse(JSON.stringify(value));
    // Application IDs are stable. CoP references identify the semantic variant,
    // never create global aliases between the colliding application numbers.
    const references = {
        '1.301-switch': { number: '1.205', page: 153 },
        '1.302-switch': { number: '1.304', page: 153 },
        '1.402': { number: '1.404', page: 153 },
        '1.108': { number: '1.108', page: 155, finish: 'front-support' },
        '1.108b': { number: '1.108', page: 155, finish: 'front-support' },
        '1.208': { number: '1.208', page: 155, finish: 'front-support' },
        '1.208b': { number: '1.208', page: 155, finish: 'front-support' },
        '1.313b': { number: '1.313', page: 158, finish: 'front-support' },
        '1.214b': { number: '1.214', page: 159, finish: 'front-support' },
        '3.107b': { number: '3.107', page: 166, finish: 'front-support' }
    };
    const switchTargets = ['1.301-switch', '1.302-switch', '1.402', '1.204', '1.305', '1.405'];
    const contactRules = new Set(['landing_hand_touch_mat', 'landing_hand_support']);
    const feetRules = new Set(['landing_feet_not_first', 'landing_legs_apart', 'landing_deep_squat', 'landing_extra_step_hop', 'landing_large_step_jump']);
    const isSwitchRule = rule => /^split_leap_(swing_insufficient|leg_bent_small|leg_bent_med)$/.test(rule.id || '');

    function traits(skill) {
        const ref = references[skill.id];
        return { ...previous.traits(skill), ...(ref ? { copReference: copy(ref) } : {}),
            prescribedFinish: ref?.finish || 'feet-or-catalogue', review: 'targeted-d40-semantic-review-not-complete' };
    }
    function mappedRule(rule) {
        const r = copy(rule);
        if (isSwitchRule(r)) {
            r.target_ids = [...switchTargets];
            r.target_tags = [];
        }
        const extra = /^tuck_jump_/.test(r.id) ? ['1.313b'] : /^wolf_jump_/.test(r.id) ? ['1.214b'] :
            /^straddle_pike_/.test(r.id) ? ['1.108b', '1.208b'] : [];
        if (extra.length) r.target_ids = [...new Set([...(r.target_ids || []), ...extra])];
        return r;
    }
    function eligible(rule, skill, context = {}) {
        if (!previous.eligible(rule, skill, context)) return false;
        if (traits(skill).prescribedFinish === 'front-support') {
            if (feetRules.has(rule.id)) return false;
            if (contactRules.has(rule.id)) return context.unplannedContact === true;
        }
        return true;
    }
    function validate(rule, skill, context = {}) {
        return eligible(rule, skill, context) && previous.validate(mappedRule(rule), skill, context);
    }
    function decorate(rule) {
        const r = previous.decorate(mappedRule(rule));
        r.policyId = id;
        if (isSwitchRule(r)) r.sourcePages = [32, 153];
        else if (/^tuck_jump_/.test(r.id)) r.sourcePages = [31, 158];
        else if (/^wolf_jump_/.test(r.id)) r.sourcePages = [31, 159];
        else if (/^straddle_pike_/.test(r.id)) r.sourcePages = [31, 154, 155];
        if (isSwitchRule(r) || /^(tuck_jump|wolf_jump|straddle_pike)_/.test(r.id)) r.sourceReview = 'targeted-d40-source-row';
        if (contactRules.has(r.id)) r.condition = '规定俯撑不扣此项；仅额外、非规定的触垫或支撑错误，需逐动作确认。';
        return r;
    }
    function resolve(ruleId, rules) { return decorate(previous.resolve(ruleId, rules)); }
    function adjudicate(tracks, artistry, rules) {
        for (const track of tracks) for (const fault of track.manualDeductions || []) {
            if (fault.isDScore) continue;
            const skill = track.skills?.[fault.skillIdx], rule = resolve(fault.ruleId, rules);
            if (!skill || !validate(rule, skill, fault.context)) throw Error('此动作的规定落地或动作类型不适用该扣分项目。');
        }
        // Reuse the unchanged v1 amount, instance, landing-cap and artistry checks
        // after v2 canonical target/context validation, rather than fork their maths.
        return { ...previous.adjudicate(tracks, artistry, rules.map(mappedRule)), policyId: id };
    }
    function displayFaults(track, rules) {
        const ledger = new Map(adjudicate([track], [], rules).effectiveDeductions.map(a => [a.sourceId, a]));
        return (track.manualDeductions || []).map((f, i) => ({ ...f, requested: f.deduction,
            deduction: f.isDScore ? f.deduction : ledger.get(track.id + ':' + i).amount }));
    }
    const api = { ...previous, id, traits, eligible, validate, decorate, resolve, adjudicate, displayFaults };
    api.forProfile = profile => profile === id ? api : profile === previous.id ? previous : null;
    api.supportedProfiles = [previous.id, id];
    return Object.freeze(api);
});
