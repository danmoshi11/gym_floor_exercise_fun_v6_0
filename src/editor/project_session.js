/* Ephemeral, workspace-scoped attachments. The downloaded .gymproject is the durable project. */
(function(){
 'use strict';const A=window.ProjectArchive,M=window.MotionPlan,entries=new Map();
 const scope=doc=>(window.WorkspaceManager.workspaces[window.WorkspaceManager.currentIndex]?.id||'default')+':'+doc.id;
 const signature=doc=>JSON.stringify({tracks:doc.tracks.map(t=>({id:t.id,points:t.points,skills:t.skills.map(s=>({id:s.id,instanceId:s.instanceId}))})),plan:doc.metadata.motionPlan,music:doc.metadata.motionMusic});
 function get(doc){const e=entries.get(scope(doc));return e?.signature===signature(doc)?e:null;}
 function remember(doc,value){const old=get(doc),entry={signature:signature(doc),file:Object.hasOwn(value,'file')?value.file:old?.file||null,presentation:Object.hasOwn(value,'presentation')?M.clone(value.presentation):old?.presentation||null};entries.set(scope(doc),entry);while(entries.size>10)entries.delete(entries.keys().next().value);return entry;}
 async function probe(file,duration){const audio=new Audio(),url=URL.createObjectURL(file);let timer;try{await new Promise((resolve,reject)=>{audio.onloadedmetadata=resolve;audio.onerror=()=>reject(Error('工程音乐无法解码，原草稿未修改。'));timer=setTimeout(()=>reject(Error('工程音乐读取超时，原草稿未修改。')),15000);audio.preload='metadata';audio.src=url;});if(!Number.isFinite(audio.duration)||audio.duration+.01<duration)throw Error('工程音乐短于成套，原草稿未修改。');}finally{clearTimeout(timer);audio.onloadedmetadata=audio.onerror=null;audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);}}
 async function importText(text,isCurrent=()=>true){if(!window.EditorPolicy.allow('canEdit'))return false;const parsed=await A.parse(text),file=parsed.audio?new File([parsed.audio.bytes],parsed.audio.name,{type:parsed.audio.type,lastModified:parsed.audio.lastModified}):null;if(file)await probe(file,parsed.duration);if(!isCurrent())return false;if(!window.EditorPolicy.allow('canEdit'))return false;
  // Only after every asynchronous preflight succeeds do we enter the existing document transaction.
  const result=window.RoutineState.importJSON(JSON.stringify(parsed.document));if(!result)return false;remember(window.RoutineState.capture(),{file,presentation:parsed.presentation});window.ToastManager?.show('success','工程已导入','成套、音乐和镜头已恢复。刷新页面后，请重新打开工程文件恢复音频与镜头。');return true;
 }
 async function exportFile(doc,file,presentation){const capture=M.clone(doc),entry=get(capture);const value=await A.create(capture,file===undefined?entry?.file:file,presentation===undefined?entry?.presentation:presentation),text=JSON.stringify(value);if(text.length>A.LIMITS.package)throw Error('工程超过38MB。');const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='GymChoreo_'+capture.id+'.gymproject';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return value;}
 window.ProjectSession={get,remember,importText,exportFile,probe};
 // Fork attachments explicitly into the new workspace. File objects are immutable;
 // remember() clones presentation settings so edits cannot affect the source copy.
 const controller=window.AppController,loadCopy=controller?.loadRoutineToNewWorkspace;
 if(loadCopy)controller.loadRoutineToNewWorkspace=function(record){
  let source=null,attachment=null;try{source=window.RoutineDocument.normalize(record);attachment=get(source);}catch{} // existing loader reports invalid input
  const result=loadCopy.apply(this,arguments);
  if(result===true&&attachment){const target=window.RoutineState.capture();if(target.id!==source.id&&target.metadata.forkedFrom===source.id)remember(target,{file:attachment.file,presentation:attachment.presentation});}
  return result;
 };

})();
