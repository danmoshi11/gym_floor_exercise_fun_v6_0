/* Explicit per-skill visual variants. Never identifies skills or computes scores. */
(function(root){
'use strict';const node=typeof module==='object'&&module.exports,R=node?require('./motion_rig'):root.MotionRig,copy=R.copy;
const key=a=>'source-study:'+a.assetId+'@'+a.assetVersion;
function validate(skillId,a){R.validate(a);if(a.motionStudy?.role!=='technical-reference'||!Array.isArray(a.motionStudy.candidateSkillIds)||!a.motionStudy.candidateSkillIds.includes(skillId))throw Error('技巧示意与所选动作编号不匹配，不能作为过渡舞句替代。');return a;}
function variants(skillId){const catalog=node?require("../../assets/reference/qin-xinyi/catalog"):root.QinAssetCatalog;return(catalog?.technicalAssets||[]).filter(a=>a.motionStudy?.candidateSkillIds?.includes(skillId)).map(a=>({key:key(a),asset:copy(a),name:a.name}));}
function bind(action,asset){validate(action.skillId,asset);const base=copy(action);delete base.sourceRoute;delete base.routeBinding;delete base.sourceHeadingOffset;return{...base,variantId:key(asset),referenceMotion:copy(asset),pathEnd:action.pathStart,confirmed:false};}
function resolve(action,skillId){if(action.referenceMotion==null)return null;const a=validate(skillId,action.referenceMotion);if(action.variantId!==key(a))throw Error('技巧示意版本与选择不一致，请重新选择动画。');return copy(a);}
const API={key,validate,variants,bind,resolve};if(node)module.exports=API;else root.TechnicalStudyBinding=API;
})(typeof window==='object'?window:globalThis);
