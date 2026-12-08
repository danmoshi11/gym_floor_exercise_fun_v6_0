/* Reproducible implementation inventory, not professional per-skill certification. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {fixture,run}=require('../../tests/helpers/scoring_fixture.cjs'),P=require('../../src/scoring/manual_e_policy.js');
const c=fixture();for(const f of ['data.js','src/scoring/e_jury_deductions.js','src/scoring/manual_e_policy.js'])run(c,f);
const skills=vm.runInContext('skillsData',c),rules=c.e_jury_deductions;
const rows=skills.map(s=>({skillId:s.id,name:s.nameZh,traits:P.traits(s),reviewStatus:'draft-targeted-rules-only',allowed:rules.filter(r=>!r.target_tags?.includes('global')&&P.validate(r,s)).map(r=>({ruleId:r.id,amounts:P.decorate(r).amounts,phase:P.phase(r,s),sourcePages:P.decorate(r).sourcePages,sourceReview:P.decorate(r).sourceReview,condition:P.decorate(r).condition||null})),conditional:rules.filter(r=>!P.validate(r,s)&&P.validate(r,s,{attemptNoElement:true})).map(r=>({ruleId:r.id,context:{attemptNoElement:true},amounts:P.decorate(r).amounts})),blocked:rules.filter(r=>!r.target_tags?.includes('global')&&!P.validate(r,s,{attemptNoElement:true})).map(r=>r.id)}));
const ids=new Set(skills.map(s=>s.id)),stale=[...new Set(rules.flatMap(r=>r.target_ids||[]).filter(id=>!ids.has(id)))];
const report={release:'D39',policyId:P.id,sources:P.source,skillCount:rows.length,ruleCount:rules.length,fullProfessionalReview:false,allSkillRulesReviewed:false,scope:'Actual code selection, including inherited and unreviewed rows. Allowed is not proof of official applicability. Only F38-01..06 addressed for new sessions.',staleLegacyTargetIds:stale,rows};
const dest=path.resolve(__dirname,'../../docs/verification/d39');fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,'skill-rule-inventory.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({skills:rows.length,rules:rules.length,staleLegacyTargetIds:stale}));
