/* Researched reference routines. Official historical scores never enter live reports. */
(function(){
  'use strict';
  const data=window.Rio2016RoutineData,copy=x=>JSON.parse(JSON.stringify(x)),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const score=n=>typeof n==='number'&&Number.isFinite(n)?n.toFixed(3):'—';
  let dialog=null;
  function safeLink(value){try{const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}}
  function close(){if(dialog){dialog.close();dialog.remove();dialog=null;}}
  function download(r){const url=URL.createObjectURL(new Blob([JSON.stringify(r.document,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Rio2016_FX_'+r.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function load(key){
    if(window.ScoringSession?.current?.status==='judging'||canvasManager.isAnimating)throw Error('请先结束当前评分或播放。');
    const r=data.routines.find(r=>r.id===key);if(!r)throw Error('示例不存在。');
    const W=window.WorkspaceManager;if(W.workspaces.length>=W.MAX_WORKSPACES)throw Error('草稿已满，请先关闭一张草稿，再载入参考成套。');
    const d=window.RoutineDocument.normalize(copy(r.document));window.MotionPlan.compile(d);
    d.id=window.RoutineDocument.id('routine');d.metadata.documentId=d.id;d.metadata.referenceTemplateId=r.document.id;d.revision=0;
    window.RoutineState.atomic(()=>{
      if(W.startNewBlankRoutine()===false)throw Error('未能创建草稿；原成套仍保留。');
      window.RoutineState.apply(d);W.saveCurrentState();
    });
    close();if(typeof switchTab==='function')switchTab('builder');return d.id;
  }
  function referenceHTML(ref,compact=false){
    if(!ref?.officialScore)return '';
    const s=ref.officialScore;
    return `<aside class="reference-note"><strong>${esc(ref.athleteZh||ref.athlete)} · ${esc(ref.event)}</strong><div>历史官方成绩：D ${score(s.d)} / E ${score(s.e)} / 总分 ${score(s.total)}</div><p>${compact?'路线与86秒时间轴为示意；动作细节含待复核项。':'历史成绩仅供对照。下方为当前项目规则的独立试算；路线与时间为示意，手撑进入和部分舞蹈细节待复核。'}</p></aside>`;
  }
  window.ReferenceRoutines={
    list:()=>data.routines.map(r=>({id:r.id,name:r.name,athlete:r.athlete})),
    getDocument:key=>{const r=data.routines.find(r=>r.id===key);return r?copy(r.document):null;},
    load,referenceHTML,evidenceLabel:s=>({'live-report':'实录记载','inferred-entry':'进入方式待复核','season-reference':'赛季参考待核','conflicting-accounts':'来源有分歧'}[s?.referenceEvidence?.status]||''),
    open:function(){
      if(dialog)return;
      dialog=document.createElement('dialog');dialog.id='referenceRoutineCatalog';
      dialog.innerHTML=`<header><div><small>比赛参考 / RIO 2016</small><h2>女子自由操决赛 · 三套参考成套</h2></div><button data-reference-close>关闭</button></header><p class="reference-intro">主干技巧与官方成绩已对照当日资料。时间轴、路线和过渡为编辑示意，未做逐帧复刻；复核项随成套保存。</p><div class="reference-cards">${data.routines.map(r=>`<article><div><small>第 ${r.rank} 名 · ${esc(r.athlete)}</small><h3>${esc(r.name)}</h3><p>${esc(r.description)}</p><p>历史 D ${score(r.officialScore.d)} · E ${score(r.officialScore.e)} · 总分 ${score(r.officialScore.total)}</p></div><div><button data-reference-load="${r.id}">在新草稿打开</button><button data-reference-export="${r.id}">导出 JSON</button></div></article>`).join('')}</div><details><summary>资料来源与复核说明</summary><ul>${data.sources.map(s=>{const url=safeLink(s.url);return `<li>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`:esc(s.name)}</li>`;}).join('')}</ul><p>模板不是正式FIG评分复算，也未附比赛原曲。各成套的 referenceCompetition 与 referenceEvidence 保存具体出处和复核项。</p></details><p id="referenceLoadMessage" role="alert"></p>`;
      document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;try{if(b.hasAttribute('data-reference-close'))close();else if(b.dataset.referenceLoad)load(b.dataset.referenceLoad);else if(b.dataset.referenceExport)download(data.routines.find(r=>r.id===b.dataset.referenceExport));}catch(ex){dialog?.querySelector('#referenceLoadMessage').replaceChildren(document.createTextNode(ex.message));}});dialog.showModal();
    }
  };
})();
