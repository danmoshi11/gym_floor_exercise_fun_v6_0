/* Shared window hooks; CSS owns appearance, original controllers still own show/hide and actions. */
(function(){
 'use strict';
 const ids=['setupModal','skillModal','oobSettingsModal','gymnastModal','customScoreModal','coinCodeModal','uploadPasswordModal','playbackOptionsModal','saveConfirmModal','oobModal','changelogModal','uploadModal','musicTutorialModal','emptyCanvasPrompt','skillDetailModal','finalScoreModal','artistryScoreModal','escoreHistoryModal','escoreDetailsModal','flowStateUnsavedModal','flowStateInterceptionModal','newRoutineOptions','uploadMusicModal','customPromptModal'];
 const selector=ids.map(id=>'#'+id).join(',');
 function decorate(root){
  const nodes=[...(root.matches?.(selector)?[root]:[]),...(root.querySelectorAll?.(selector)||[])];
  for(const node of nodes){
   if(node.dataset.studioWindow)continue;
   node.dataset.studioWindow='true';
   if(!node.hasAttribute('role'))node.setAttribute('role','dialog');
   node.setAttribute('aria-modal','true');
   const heading=node.querySelector('h2,h3');if(heading){if(!heading.id)heading.id=node.id+'Heading';node.setAttribute('aria-labelledby',heading.id);}
   // New-routine legacy wrappers have a second backdrop layer.
   const first=node.firstElementChild,body=node.classList.contains('routine-modal')?node.querySelector('.routine-modal-body'):first?.classList.contains('fixed')?first.firstElementChild:first;
   if(body){body.classList.add('studio-window-body');body.dataset.studioBody=node.id;}
  }
 }
 // Keep the existing light appearance. The withdrawn global dark skin is not enabled.
 // Dialog roles, labels and lifecycle decoration remain active.
 decorate(document);
 new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)decorate(node);}).observe(document.body,{childList:true,subtree:true});
 window.StudioUI={windowIds:ids,decorate:()=>decorate(document)};
})();
