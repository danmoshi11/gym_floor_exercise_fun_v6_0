/* Explicit D calculation and source-bound composition confirmations. No E prerequisite. */
(function(){
 'use strict';
 const A={
  calculateD(){
   if(!window.EditorPolicy.allow('canEdit'))return false;
   try{return window.RoutineState.atomic(()=>{
    const before=window.RoutineState.capture();window.CompositionReview?.assertScorable(before.tracks);
    if(!before.tracks.some(t=>t.type!=='transit'&&t.skills.length))throw Error('请先在画板编排计分动作。');
    if(window.DRecognition){
     if(window.DRecognition.hasLegacy(before.tracks))throw Error('存在旧版固定D判罚，请重新手动执裁，或保留原版成绩。');
     if(window.currentRoutineData.dScoreProfile!==window.DRecognition.id&&(window.currentEScoreReport||window.currentPerformanceResult))window.ScoringSession.invalidate();
     window.currentRoutineData.dScoreProfile=window.DRecognition.id;
    }
    this.refresh();window.ToastManager?.show('success','D分已计算',window.currentScoreReport.totalD.toFixed(3)+'；可继续音乐编排，不需要先给E分。');return true;
   });}catch(e){window.ToastManager?.show('error','D分未保存',e.message);return false;}
  },
  editOOB(trackId,skillIndex,choice,repeat=false){
   if(!window.EditorPolicy.allow('canEdit'))return false;
   try{return window.RoutineState.atomic(()=>{
    if(window.currentRoutineData.dScoreProfile!=='user-cop-d-v2')throw Error('请先按当前版本计算D分，再逐次记录出界。');
    const index=canvasManager.tracks.findIndex(t=>t.id===trackId);if(index<0)throw Error('路线已改变。');
    const I=window.ScoringIncidents,t=canvasManager.tracks[index];
    canvasManager.tracks[index]=choice==='clear'?I.clearOOB(t,skillIndex):choice==='clear-legacy'?I.clearLegacyOOB(t):I.setOOB(t,skillIndex,choice,repeat);
    window.currentRoutineData.incidentProfile=I.id;this.refresh();return true;
   });}catch(e){window.ToastManager?.show('error','出界未更新',e.message);return false;}
  },
  refresh(){window.ScoringSession.observe();window.AppController.runScoringEngine();window.RoutineState.observe();window.WorkspaceManager.saveCurrentState();window.RoutineView.render(canvasManager.tracks,window.currentScoreReport,false);},
  confirmCondition(kind,details){
   if(!window.EditorPolicy.allow('canEdit'))return false;
   try{return window.RoutineState.atomic(()=>{
    const current=window.DRecognition,profile=window.currentRoutineData?.dScoreProfile,policy=current?.forProfile?current.forProfile(profile):null;
    if(!policy?.confirm)throw Error('请先按当前版本计算D分。');
    const before=window.RoutineState.capture();canvasManager.tracks=policy.confirm(before.tracks,details,kind);this.refresh();return true;
   });}catch(e){window.ToastManager?.show('error','条件未确认',e.message);return false;}
  },
  clearConditions(trackId){
   if(!window.EditorPolicy.allow('canEdit'))return false;
   try{return window.RoutineState.atomic(()=>{const track=canvasManager.tracks.find(t=>t.id===trackId);if(!track)throw Error('路线已改变。');delete track.dScoringFacts;this.refresh();return true;});}
   catch(e){window.ToastManager?.show('error','确认未撤销',e.message);return false;}
  }
 };
 window.RoutineActions=A;
})();
