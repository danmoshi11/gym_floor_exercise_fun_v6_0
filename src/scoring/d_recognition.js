/* D41 targeted D recognition. Immutable profile once released; partial CoP coverage.
 * Original choreography stays untouched. No inferred athlete execution. */
(function(root){
 'use strict';
 const id='user-cop-d-v1',copy=x=>JSON.parse(JSON.stringify(x));
 const stable=x=>JSON.stringify(x&&typeof x==='object'?Array.isArray(x)?x.map(v=>JSON.parse(stable(v))):Object.fromEntries(Object.keys(x).sort().map(k=>[k,JSON.parse(stable(x[k]))])):x);
 const source={copSHA256:'12a2365b45e980c3a9b4215da59cab39ef7bb177deaec6aaf10b5dcd2ad3544a',helpDeskSHA256:'01c9a03cd8faf9cb0e200b0c60f4704702c2fdc8c2d228d6775357b71cc4d42c'};
 const turns={'2.202':1,'2.402':2,'2.502':3,'2.203':1,'2.403':2,'2.503':3,'2.204':1,'2.404':2,'2.404b':2,'2.205':1};
 const basic={1:'2.101',2:'2.201',3:'2.301'};
 const shape={'4.202':'4.101-pike','5.101-layout':'5.101-pike','5.603':'5.402-pike','4.101-pike':'4.101-tuck','5.101-pike':'5.101-tuck','4.601-pike':'4.501','5.402-pike':'5.402-tuck'};
 const boxes={'1.108b':'1.108','1.208b':'1.208','1.313b':'1.313','1.214b':'1.214','2.404b':'2.404'};
 const shorten={'2.201':['2.101'],'2.301':['2.101','2.201'],'2.501':['2.101','2.201','2.301'],'2.402':['2.202'],'2.502':['2.202','2.402'],'2.403':['2.203'],'2.503':['2.203','2.403'],'2.404':['2.204']};
 function catalog(){return typeof skillsData!=='undefined'?skillsData:[];}
 function key(skill){return boxes[skill.id]||skill.id;}
 function cards(skill,items=catalog()){
  const result=[],find=target=>items.find(s=>s.id===target);
  function add(code,label,group,effects={},target=null,pages=[38]){
   const targetSkill=target?find(target):null;if(target&&!targetSkill)return;
   const rid='D41:'+code+':'+skill.id+(target?':'+target:'');
   const name=label+(targetSkill?' → '+targetSkill.nameZh[0]+'〔'+targetSkill.difficulty+'〕':'');
   result.push({id:rid,fault_condition:name,description:name,element_category:group==='assistance'?'帮助 / ND':'动作承认',target_ids:[skill.id],d_jury_actions:{},isDScore:true,decisionSpec:{profileId:id,ruleId:rid,originalSkillId:skill.id,group,status:effects.no_dv?'not-recognized':target?'recognized-other':'modifier',targetSkillId:target,effects:{...effects},sources:{cop:pages,helpdesk:code==='leg-position'?[21]:[]}}});
  }
  add('landing-invalid','未先落脚或未按规定姿势落地（确认）','landing-effect',{no_dv:true,no_cv:true,no_cr:true,no_dismount_bonus:true});
  add('fall-after-completion','已按规定完成动作后跌倒；DV保留，CV/下法奖励不认','landing-effect',{no_cv:true,no_dismount_bonus:true});
  add('coach-during','教练帮助完成动作；ND -1.0','assistance',{no_dv:true,no_cv:true,no_cr:true,no_dismount_bonus:true,neutral:1});
  add('coach-after','完成后教练帮助；ND -1.0','assistance',{no_cv:true,no_dismount_bonus:true,neutral:1});
  if(turns[skill.id])add('leg-position','转体期间自由腿降到水平以下，已完成原编排整周数','recognition',{},basic[turns[skill.id]],[29,160,161]);
  if(shape[skill.id])add('body-position','按实际展示的身体姿态改认（确认）','recognition',{},shape[skill.id],[28]);
  for(const target of shorten[skill.id]||[])add('underturn','规定腿位保持，但整周转体未完成，认可','recognition',{},target,[29,160,161]);
  return result;
 }
 function decision(ruleId,skill,items=catalog()){
  if(!skill?.instanceId)throw Error('D裁判定缺少动作实例。');
  const card=cards(skill,items).find(r=>r.id===ruleId);if(!card)throw Error('此D改认规则不适用于当前动作，或目标动作未核实。');
  const spec=copy(card.decisionSpec),target=spec.targetSkillId?items.find(s=>s.id===spec.targetSkillId):null;
  return {...spec,skillInstanceId:skill.instanceId,originalDifficulty:skill.difficulty,reason:card.fault_condition,source:copy(source),...(target?{targetSnapshot:copy(target)}:{})};
 }
 function hasLegacy(tracks){return tracks.some(t=>(t.manualDeductions||[]).some(f=>f.isDScore&&!f.dDecision));}
 function prepare(tracks,items=catalog()){
  if(!Array.isArray(tracks))throw Error('D评分路线必须为数组。');
  if(new Set(tracks.map(t=>t.id)).size!==tracks.length)throw Error('D评分路线身份重复。');
  const instances=tracks.flatMap(t=>(t.skills||[]).map(s=>s.instanceId).filter(Boolean));if(new Set(instances).size!==instances.length)throw Error('D评分动作实例重复。');
  const result=copy(tracks),decisions=[];let neutral=0;
  for(const t of result){
   if(!Array.isArray(t.skills))throw Error('D评分路线缺少动作。');
   if(t.type!=='transit')for(const s of t.skills){const known=items.find(v=>v.id===s.id);if(!known||known.difficulty!==s.difficulty)throw Error('原动作编号或难度与本版动作表不符，请核实后再使用新D规则。');}
   const groups=new Set();
   for(const f of t.manualDeductions||[]){
    if(!f.isDScore)continue;
    if(f.deduction!==0)throw Error('D改认不使用E扣分金额。');
    if(!f.dDecision)throw Error('旧版固定D判罚不能自动迁移，请重新开始手动执裁，或保留原版成绩。');
    const s=t.skills[f.skillIdx];
    if(!Number.isInteger(f.skillIdx)||!s||f.skillInstanceId!==s.instanceId||f.dDecision.skillInstanceId!==s.instanceId)throw Error('D判罚与当前动作实例不一致。');
    const canonical=decision(f.ruleId,s,items);
    if(stable(canonical)!==stable(f.dDecision))throw Error('D改认目标、来源或规则记录已改变，请重新确认。');
    const group=s.instanceId+':'+canonical.group;if(groups.has(group))throw Error('同一动作的D判定存在互相冲突的重复选择。');groups.add(group);
    decisions.push({trackId:t.id,skillIndex:f.skillIdx,...canonical});neutral+=canonical.effects.neutral||0;
   }
   t._dPolicy=id;t._dEffects=t.skills.map((s,index)=>{
    const selected=decisions.filter(d=>d.trackId===t.id&&d.skillIndex===index),effects={};
    for(const d of selected)for(const k of ['no_dv','no_cv','no_cr','no_dismount_bonus'])effects[k]=effects[k]||!!d.effects[k];
    const original=copy(s),recognition=selected.find(d=>d.group==='recognition'&&d.targetSnapshot);
    if(recognition)t.skills[index]={...copy(recognition.targetSnapshot),instanceId:s.instanceId,ghost:s.ghost,figInvalid:s.figInvalid,oobStatus:s.oobStatus};
    t.skills[index]._dOriginal={id:original.id,difficulty:original.difficulty,name:original.nameZh[0]};
    t.skills[index]._dDecisions=selected;
    // E observations stay separate until a shared incident model is implemented.
    // In particular, an old manual E fall must not alter a new simulation branch.
    return effects;
   });
   // Decisions were applied to the cloned skill data; never also subtract old penalties.
   t.manualDeductions=(t.manualDeductions||[]).filter(f=>!f.isDScore);
  }
  return {tracks:result,decisions,neutralDeduction:Math.round(neutral*1000)/1000};
 }
 const api={id,source,catalog,key,cards,decision,prepare,hasLegacy};if(typeof module==='object'&&module.exports)module.exports=api;else root.DRecognition=api;
})(typeof window==='object'?window:globalThis);
