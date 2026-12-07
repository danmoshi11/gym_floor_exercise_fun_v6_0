/* Source inventory and work order, not a routine, score report or route plan. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,R=node?require("../../../src/motion/motion_rig"):root.MotionRig;
const studies=node?[require('./qin_motion_study.js'),require('./qin_motion_continuation.js'),require('./qin_motion_followthrough.js'),require('./qin_motion_turn_exit.js'),require('./qin_motion_corner_phrase.js'),require('./qin_motion_acro_entry.js'),require('./qin_materials_d25.js')]:[root.QinMotionStudy,root.QinMotionContinuation,root.QinMotionFollowthrough,root.QinMotionTurnExit,root.QinMotionCornerPhrase,root.QinMotionAcroEntry,root.QinMaterialsD25];
const experimentalAssets=[]; // D23 faulty drafts excluded from the active catalog.
const studyAssets=studies.flatMap(x=>x?.assets||[]),source={fileName:'feb9d8e701e02e7844d32c2fe2097068.mp4',sha256:'3c7bf26f56a8ebef1d4472181e3fa31c6dccdcae3d80a70a192335608c8c44df',duration:101.517642};
// Exact independent source intervals. Flight, turns and preparations never become dance by default.
const rows=[
['opening-movement',.9,5.7,'dance','开场行进、展臂环抱与侧点造型','旧参考是粗拆；下肢部分被字幕遮挡，须逐事件补建'],
['opening-hold',5.7,8.6,'dance','开场单臂前指的造型保持','镜头近景遮挡足部；不把静止保持补成摇晃舞步'],
['opening-release',8.6,9,'dance','出造型与转身展臂','近景下肢不全，需要与9秒现有素材核对'],
['turn-knee',9,10.8,'dance','转身、沉膝与提膝落步','既有D16局部试作'],
['turn-step',10.8,13.4,'dance','收臂转向与展臂侧步','既有D16局部试作'],
['pulse-point',13.4,16.4,'dance','摆臂脉冲与点脚','既有D17用户认可的局部试作'],
['first-run',16.4,18.3,'preparation','第一串踺子前助跑与趋步','D24为新作沿线模板，仍需按原片核对步数和摆臂'],
['first-acro',18.3,20.7,'known-technique','踺子、后手翻、后屈两周','按用户确认类型从原库匹配；不能改为舞句',['3.106','3.107','5.402-pike']],
['first-recovery',20.7,21.2,'transition','第一串落地缓冲与收脚','不要用定格收势占位当作已还原'],
['rebound-arch',21.2,24,'dance','轻弹、侧点、转身与后展回收','既有D17局部试作；轻弹不自动获难度'],
['side-kick',24,27.9,'dance','收放臂、宽站距与屈膝后摆腿','既有D17局部试作'],
['forward-phrase',27.9,31.55,'dance','行进、绕臂与收势','既有D18局部试作'],
['held-turn',31.55,33.65,'technique-candidate','高举腿单腿转体候选','圈数、腿形和承认范围未确认',['2.203','2.403','2.503']],
['turn-exit',33.65,36.4,'dance','退出立转后的轻步与后展','既有D19非计分素材'],
['point-overhead',36.4,39.4,'dance','点步展臂与头顶环臂','既有D20局部试作'],
['corner-pulse',39.4,43.8,'dance','转身小摆腿、环臂与沉起','既有D20局部试作'],
['front-run',43.8,46.1,'preparation','第二串前团前助跑准备','保留D21独立源试作，不用于替代踺子前摆臂'],
['front-tuck',46.1,46.9,'technique-candidate','前团跨步候选','空翻识别与跨步连接需单独核对',['4.101-tuck']],
['second-acro',46.9,49.65,'known-technique','踺子、后手翻、后直720','720由用户确认；旧900候选不自动迁移',['3.106','3.107','5.301-720']],
['post720-cross',49.65,52.3,'dance','单臂送出、交叉步与后展','D25按源事件新作'],
['post720-ring',52.3,55.4,'dance','点步沉起、转背环臂与侧点','D25按源事件新作'],
['jump-preparation',55.4,55.8,'preparation','直体跳转前的收脚抬臂','与跳跃本身分开'],
['straight-jump',55.8,56.55,'technique-candidate','直体腾空转向候选','需核对起跳脚、实际周数，不能看到腾空就指定1.110'],
['between-jumps',56.55,57.75,'transition','两次跳跃之间的步伐与摆臂','素材尚未按本阶段独立建模'],
['split-jump',57.75,59.25,'technique-candidate','分腿跳跃转向候选','需核对分腿形态、转体和起跳方式'],
['jump-recovery',59.25,60.2,'transition','跳跃落地后的收臂站位','不能在未识别跳跃时合并进普通舞句'],
['floor-entry',60.2,63.2,'dance','转向下沉、侧坐、收腿转跪','已重新观察，原7段地面模板不能替代此过程'],
['backbend',63.2,65.5,'dance','跪姿后弯手撑与转侧回收','需处理腰背曲线/手撑顺序；现有刚性躯干有形态限制'],
['kneeling-rise',65.5,67.5,'dance','跪坐起髋、转向收腰','D25新作，几何过渡帧与源观察分列'],
['hand-side-extension',67.5,69.7,'dance','单手撑、侧伸腿与低侧弓步','D25新作；68秒附近主要单手承重，另一臂侧展'],
['low-turn-preparation',69.7,71.7,'preparation','低位展臂与旋转前收臂','D25仅做到转体启动前，不包含后面的旋转'],
['low-turn',71.7,73.55,'technique-candidate','低位单腿旋转 / 蹲转类候选','需确认完整周数、自由腿与支撑腿形态；不再记作普通地面坐转',['2.207','2.407','2.507']],
['low-turn-exit',73.55,75.3,'transition','低位转体退出、侧坐与起身','与旋转难度分开；本轮尚未按源细建'],
['rise-crossing',75.3,78.5,'dance','高臂交叉步、转向与沉膝','D25新作'],
['corner-set',78.5,81.1,'dance','屈腿后摆、收脚与高位屈肘定势','D25新作，保持段不添加额外动作'],
['last-run',81.1,83.75,'preparation','末串踺子前助跑','待独立核对，不套用前团前模板'],
['last-roundoff',83.75,85.05,'known-technique','末串踺子与后手翻','从原技巧库匹配',['3.106','3.107']],
['last-salto',85.05,86.4,'technique-candidate','末串空翻候选','周数与团/屈体识别尚需复核，不沿用D23猜测编号'],
['last-recovery',86.4,88.9,'transition','末串落地后的站起、摆臂与小步','尚无独立源舞句'],
['late-jump',88.9,89.9,'technique-candidate','后段首次跳跃候选','需独立识别，不整段并入走步'],
['late-step',89.9,91.2,'transition','连续跳步前的连接步','仍需逐次观察与建模'],
['late-leaps',91.2,94.05,'technique-candidate','后段连续跳步 / 最后腾空落地','93.8秒仍在腾空；不能把93.8后的跳跃尾部当普通地面舞句'],
['closing-floor-entry',94.05,95.4,'dance','落地屈身、手撑与侧坐收腿','待独立细建，不使用旧跪坐预设代替'],
['final-pose',95.4,97.15,'dance','跪起伸臂与低弓步定势','D25独立素材；97.2秒后出姿另记']
];
const entries=rows.map(([materialId,start,end,role,name,notes,candidateSkillIds])=>{const matches=studyAssets.filter(a=>a.motionStudy?.role!=='technical-reference'&&Math.abs(a.provenance.start-start)<1e-6&&Math.abs(a.provenance.end-end)<1e-6),refs=matches.map(a=>({assetId:a.assetId,assetVersion:a.assetVersion}));return{materialId:'qin2025-'+materialId,sourceRange:[start,end],role,name,notes,assetRefs:refs,status:refs.length?'local-source-study':role==='known-technique'?'match-existing-skill-library':role==='technique-candidate'?'classification-unresolved':'observed-material-not-built',...(candidateSkillIds?{candidateSkillIds}:{}),metricRouteAssigned:false,fidelityReview:'pending',professionalReview:false};});
function validate(list=entries){let t=.9;const ids=new Set;for(const e of list){if(ids.has(e.materialId)||Math.abs(e.sourceRange[0]-t)>1e-6||e.sourceRange[1]<=t)throw Error('素材清单缺段、重叠或身份重复');ids.add(e.materialId);t=e.sourceRange[1];if(e.role==='technique-candidate'&&e.assetRefs.length)throw Error('待识别技巧不能直接进入非计分素材库');}if(Math.abs(t-97.15)>1e-6)throw Error('素材清单结束范围错误');return true;}
function phase(){const required=entries.filter(e=>!['known-technique','technique-candidate'].includes(e.role)),built=required.filter(e=>e.assetRefs.length),unbuilt=required.filter(e=>!e.assetRefs.length),candidate=entries.filter(e=>e.role==='technique-candidate');return{currentStage:'materials',sourceMaterialsReady:unbuilt.length===0&&candidate.length===0&&required.every(e=>e.fidelityReview==='approved'),materialIntervals:required.length,builtStudyIntervals:built.length,unbuiltMaterialIntervals:unbuilt.length,unresolvedTechniqueIntervals:candidate.length,routeCalibration:{status:'not-started',reason:'先补齐和核对独立素材及动作类别'},fullRoutineAssembly:{status:'not-started',reason:'等待素材与路线阶段完成'},oldD24FullDraft:'historical-diagnostic-example-not-restoration-result'};}
function quality(a){if(experimentalAssets.some(x=>x.assetId===a.assetId&&x.assetVersion===a.assetVersion))return'experimental';if(studyAssets.some(x=>x.assetId===a.assetId&&x.assetVersion===a.assetVersion))return'source-study';return'reference-template';}
validate();const API={source,entries,phase,validate,quality};if(node)module.exports=API;else root.QinMaterialCatalog=API;
})(typeof window==='object'?window:globalThis);
