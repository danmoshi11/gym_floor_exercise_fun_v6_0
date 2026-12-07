/* Independent read-only preview. No scoring, storage or network side effects. */
(function (root) {
  'use strict';
  const presets = Object.freeze({
    '4.101-tuck': {shape:'tuck', direction:1, name:'团身前空翻'},
    '4.101-pike': {shape:'pike', direction:1, name:'屈体前空翻'},
    '4.202': {shape:'layout', direction:1, name:'直体前空翻'},
    '5.101-tuck': {shape:'tuck', direction:-1, name:'团身后空翻'},
    '5.101-pike': {shape:'pike', direction:-1, name:'屈体后空翻'},
    '5.101-layout': {shape:'layout', direction:-1, name:'直体后空翻'}
  });
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  function compile(input, dimensions) {
    const doc = input && (input.document || input);
    if (!doc || doc.format !== 'gymchoreo/routine' || doc.schemaVersion !== 2 || !Array.isArray(doc.tracks)) throw Error('请导入 C 版导出的 v2 成套 JSON。');
    if (doc.tracks.length > 100) throw Error('路线超过100条。');
    const {width, height} = dimensions;
    if (![width,height].every(n => finite(n) && n>0 && n<=20000)) throw Error('请填写原画布宽高。');
    const warnings=[], events=[], paths=[], ids=new Set(), instanceIds=new Set();
    let cursor=0, previousEnd=-Infinity, estimated=false;
    for (const [ti,t] of doc.tracks.entries()) {
      if (!t || !['line','curve','point','support','transit'].includes(t.type) || !Array.isArray(t.points) || !Array.isArray(t.skills) || t.skills.length>100 || t.points.length>20000) throw Error('路线结构无效。');
      if (typeof t.id !== 'string' || !t.id || ids.has(t.id)) throw Error('路线需要唯一 ID。');
      ids.add(t.id);
      const points=t.points.map(p=>{
        if (!p || !finite(p.x)||!finite(p.y)) throw Error('路线坐标无效。');
        // Existing floor boundary: canvas width/14 and height/14 margins.
        return {x:(p.x-width/14)/(width*12/14)*12-6,z:(p.y-height/14)/(height*12/14)*12-6};
      });
      if (!points.length) throw Error('路线 '+(ti+1)+' 没有坐标，无法演示。');
      const sync=t.audioSync;
      let start,end;
      if (sync != null) {
        if (!finite(sync.startTime)||!finite(sync.endTime)||sync.startTime<0||sync.endTime<=sync.startTime) throw Error('路线 '+(ti+1)+' 的音乐起止时间无效。');
        start=sync.startTime;end=sync.endTime;
      } else {start=cursor;end=start+Math.max(2,t.skills.length*2);estimated=true;}
      if (start<previousEnd-1e-7) throw Error('路线时间重叠或顺序冲突，请先在音乐编排中修正。');
      previousEnd=end;cursor=end;
      const path={id:t.id,points,start,end};paths.push(path);
      if (points.some(p=>Math.abs(p.x)>6||Math.abs(p.z)>6)) warnings.push('路线 '+(ti+1)+' 含场外坐标，预览保留原位置。');
      const skills=t.type==='transit'?[]:t.skills;
      if (!skills.length) events.push({trackId:t.id,instanceId:t.id+':movement',skillId:null,name:'移动／未编动作',start,end,u0:0,u1:1,preset:null,movement:true});
      skills.forEach((s,i)=>{
        if (!s || typeof s.id!=='string') throw Error('动作缺少 skillId。');
        const iid=s.instanceId||t.id+':preview:'+i;
        if (instanceIds.has(iid)) throw Error('动作实例 ID 重复。');instanceIds.add(iid);
        const name=Array.isArray(s.nameZh)?String(s.nameZh[0]||s.id):s.id;
        events.push({trackId:t.id,instanceId:iid,skillId:s.id,name,start:start+(end-start)*i/skills.length,end:start+(end-start)*(i+1)/skills.length,u0:i/skills.length,u1:(i+1)/skills.length,preset:Object.hasOwn(presets,s.id)?presets[s.id]:null,movement:false});
      });
    }
    if (!paths.length) throw Error('成套还没有路线。');
    if (estimated) warnings.push('部分路线没有音乐时间：使用估算时长，不能视为音乐编排结果。');
    if (events.some(e=>!e.movement)) warnings.push('路线内动作暂按等时、等路程分配，起跳／落地位置和时间待人工确认。');
    const missing=[...new Set(events.filter(e=>!e.movement&&!e.preset).map(e=>e.name+' ['+e.skillId+']'))];
    if (missing.length) warnings.push('缺少动画：'+missing.join('、'));
    return {name:String(doc.metadata?.name||'未命名成套'),events,paths,duration:cursor,warnings,estimated};
  }
  function pointAt(points,u) {
    if (points.length===1) return {...points[0],heading:0};
    const lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.z-points[i].z));
    const total=lengths.reduce((a,b)=>a+b,0);let remaining=clamp(u,0,1)*total;
    if (total===0) return {...points[0],heading:0};
    for(let i=0;i<lengths.length;i++) {
      const len=lengths[i];if(!len)continue;
      if(remaining<=len||i===lengths.length-1){const a=points[i],b=points[i+1],f=clamp(remaining/len,0,1);return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,heading:Math.atan2(b.z-a.z,b.x-a.x)};}
      remaining-=len;
    }
    return {...points[points.length-1],heading:0};
  }
  function sample(plan,time) {
    const t=clamp(time,0,plan.duration);
    const path=plan.paths.find(p=>t>=p.start&&t<p.end)||(t===plan.duration?plan.paths[plan.paths.length-1]:null);
    if (!path) {
      const before=plan.paths.filter(p=>p.end<=t).pop();const p=before||plan.paths[0];
      return {event:null,position:pointAt(p.points,before?1:0),progress:0};
    }
    const event=plan.events.find(e=>e.trackId===path.id&&t>=e.start&&t<e.end)||(t===plan.duration?plan.events[plan.events.length-1]:null);
    return {event,position:pointAt(path.points,(t-path.start)/(path.end-path.start)),progress:event?clamp((t-event.start)/(event.end-event.start),0,1):0};
  }
  const api={presets,compile,pointAt,sample,clamp};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.Preview3D=api;
})(typeof window==='object'?window:globalThis);
