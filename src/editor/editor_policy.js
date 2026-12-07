/* One capability policy for the main editor. Reports and animation drafts keep their own lifetimes. */
(function(){
 'use strict';
 const A=window.AppController,W=window.WorkspaceManager;
 const policy={
  capabilities(){
   const judging=window.ScoringSession?.current?.status==='judging',scoring=!!window.ScoringSession?.isActive(),playing=!!canvasManager.isAnimating;
   const workbench=window.MotionWorkbench?.status(),readonly=!!A.isViewingMode;
   const audition=window.FlowStateManager?.getCurrentFlow()==='music_selecting';
   const stage=!!window.PerformanceStage?.status(),poseStudio=!!window.PoseStudio?.status();
   const versions=!!window.VersionTimeline?.status()&&!window.VersionTimeline.status().restoring;
   const indirect=!!window.IndirectEditor?.status()&&!window.IndirectEditor.status().committing;
   const busy=indirect||versions||scoring||playing||!!workbench||stage||poseStudio;
   return {judging,scoring,playing,readonly,workbench:!!workbench,stage,poseStudio,versions,indirect,audition,canEdit:!busy&&!readonly&&!audition,canMusicEdit:!busy&&!readonly,canSwitch:!scoring&&!playing&&!workbench&&!stage&&!poseStudio&&!versions&&!indirect,
    canSave:!scoring&&!playing&&!workbench&&!stage&&!poseStudio&&!versions&&!indirect&&!readonly,canReview:!scoring&&!playing&&!workbench&&!stage&&!poseStudio&&!versions&&!indirect,
    reason:indirect?'请先确认或关闭间接连接预览。':versions?'请先关闭编辑版本窗口。':poseStudio?'请先保存或关闭动作创作。':scoring?'请先完成或取消本次评分。':playing?'请先停止当前播放。':workbench?'请先保存或关闭编排窗口。':stage?'请先退出完整成套放映。':readonly?'这是只读记录；请复制为新成套后编辑。':audition?'请先确认音乐导入，或收起音乐面板结束试听。':''};
  },
  allow(capability){const c=this.capabilities();if(c[capability])return true;window.ToastManager?.show('info','当前操作暂不可用',c.reason);return false;},
  refresh(){
   const c=this.capabilities(),current=W.workspaces[W.currentIndex],status=document.getElementById('editorContextStatus');
   if(status){const text=(current?.name||window.currentRoutineData?.name||'未命名成套')+' · '+(c.judging?'执裁中':c.scoring?'评分进行中':c.playing?'播放中':c.workbench?'编排窗口已打开':c.stage?'完整放映中':c.poseStudio?'动作创作中':c.versions?'浏览编辑版本':c.indirect?'预览间接连接':c.readonly?'只读记录':c.audition?'音乐试听中':'可编辑草稿');if(status.textContent!==text)status.textContent=text;}
   for(const [selector,capability]of [['#routineList [data-action="calculate-d"],#routineList [data-action="score-e"]','canEdit'],['#routineList [data-action="routine-play"]','canReview'],['#routineList [data-action="save"]','canSave'],['#routineList [data-action="undo"],#routineList [data-action="redo"]','canEdit']]){
    document.querySelectorAll(selector).forEach(el=>{el.disabled=!c[capability];el.title=c[capability]?'':c.reason;});
   }
  }
 };
 function wrap(object,key,capability){const original=object?.[key];if(typeof original!=='function')return;object[key]=function(...args){if(!policy.allow(capability))return false;return original.apply(this,args);};}
 for(const method of ['openModal','confirmModal','saveTrackWithoutOOB','confirmOOBModal','removeSkillFromTrack','clearSkillOOB'])wrap(A,method,'canEdit');
 for(const method of ['startDraw','clearAll'])wrap(canvasManager,method,'canEdit');
 for(const method of ['deleteTrack','dropTrack'])wrap(window.SidebarInteraction,method,'canEdit');
 for(const method of ['executeSwitch','attemptCreateNew','startNewBlankRoutine','deleteWorkspace'])wrap(W,method,'canSwitch');
 for(const method of ['reselectMusic','confirmMusicBinding','handleMusicMarking','returnToPhase2','clearAllArrangementAndExit'])wrap(window,method,'canMusicEdit');
 wrap(window,'startPlayback','canEdit');
 wrap(window,'selectMusic','canReview');
 // The original direct inline setup button must follow the same rule as canvas editing.
 document.addEventListener('click',e=>{const el=e.target.closest?.('[onclick]');if(el?.getAttribute('onclick')?.includes("getElementById('setupModal').classList.remove")&&!policy.allow('canEdit')){e.preventDefault();e.stopImmediatePropagation();}},true);
 const render=A.updateUIRoutineList;A.updateUIRoutineList=function(...args){const result=render.apply(this,args);policy.refresh();return result;};
 window.EditorPolicy=policy;
 let scheduled=false;
 new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;policy.refresh();});}}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',()=>{const anchor=document.getElementById('normalRoutineHeader');if(anchor&&!document.getElementById('editorContextStatus')){const line=document.createElement('p');line.id='editorContextStatus';line.className='editor-context';line.setAttribute('role','status');anchor.prepend(line);}policy.refresh();});
})();
