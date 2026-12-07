/* Explicit classification on source-review drafts only. No inference from names. */
(function(root){'use strict';
 const roles={unresolved:'待识别',transition:'舞句／走步（非计分）','run-up':'独立助跑（非计分）',technical:'技巧（回2D选择动作）'};
 const pending=t=>t.compositionRole==='unresolved'||t.compositionRole==='technical'&&!t.skills.length;
 function assertScorable(tracks){const items=tracks.filter(pending);if(items.length)throw Error('还有 '+items.length+' 段待识别或未选择技巧；请在音乐与3D窗口核对分类，回2D选择真实动作后再计算整套D分。');}
 function reference(p){if(p==null)return null;if(!p||!(/^[a-f0-9]{64}$/).test(p.sha256)||![p.start,p.end].every(Number.isFinite)||p.start<0||p.end<=p.start||p.end>86400)throw Error('源视频映射需要明确SHA256和有效起止秒数，不能按动作名猜测。');return JSON.parse(JSON.stringify(p));}
 const API={roles,pending,assertScorable,reference};if(typeof module==='object'&&module.exports)module.exports=API;else root.CompositionReview=API;
})(typeof window==='object'?window:globalThis);
