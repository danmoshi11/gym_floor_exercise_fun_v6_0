// Compatibility bridge: all local save/load/share/workspace paths use RoutineDocument.
(function () {
    'use strict';
    const D=window.RoutineDocument, A=window.AppController, W=window.WorkspaceManager, F=window.FlowStateManager;
    const V=window.RoutineVersions;
    const copy=D.clone, key='gymChoreoWorkspacesV2';
    let applying=false, timer=null, initialized=false, persistenceBlocked=false, transactionDepth=0, pendingPersist=false;
    const journals=new Map();
    const journalKey=id=>(W.workspaces[W.currentIndex]?.id||'default')+':'+id;
    const notify=(type,title,message)=>{if(typeof ToastManager!=='undefined') ToastManager.show(type,title,message);};
    const guard=()=>{if(window.ScoringSession?.current?.status==='judging') throw new Error('请先完成或取消本次执裁。');};
    const safely=fn=>function(...args){try{return fn.apply(this,args);}catch(e){notify('error','操作未完成',e.message);return false;}};
    const S={
        // Failed storage writes must leave the same document, workspace and journal visible.
        atomic:function(operation){
            if(transactionDepth)return operation();
            const before=this.capture(),workspaces=copy(W.workspaces),index=W.currentIndex;
            const history=new Map([...journals].map(([k,v])=>[k,copy(v)])),session=window.ScoringSession.current;
            transactionDepth=1;pendingPersist=false;
            try{const result=operation();transactionDepth=0;if(pendingPersist)this.persist();pendingPersist=false;return result;}
            catch(error){
                transactionDepth=0;pendingPersist=false;W.workspaces=workspaces;W.currentIndex=index;F?.setCurrentWorkspace(workspaces[index]?.id);
                this.apply(before);window.ScoringSession.current=session;
                journals.clear();for(const [k,v]of history)journals.set(k,v);W.renderSidebar();throw error;
            }
        },
        fork:function(source){const doc=D.normalize(source);doc.metadata.forkedFrom=doc.id;doc.id=D.id('routine');doc.metadata.documentId=doc.id;doc.revision=0;doc.isViewing=false;return doc;},
        capture:function(){
            window.currentRoutineData=window.currentRoutineData||{};
            if(!window.currentRoutineData.documentId) window.currentRoutineData.documentId=D.id('routine');
            const doc=D.normalize({format:'gymchoreo/routine',schemaVersion:2,id:window.currentRoutineData.documentId,
                revision:window.currentRoutineData.documentRevision||0,metadata:window.currentRoutineData,
                tracks:canvasManager.tracks,reports:{d:window.currentScoreReport||null,e:window.currentEScoreReport||null,result:window.currentPerformanceResult||null},
                playbackMode:window.currentPlaybackMode,needsRecalculation:window.routineNeedsRecalculation,isViewing:A.isViewingMode});
            // Install only generated identities; never replace live objects while a modal owns them.
            doc.tracks.forEach((t,i)=>{canvasManager.tracks[i].id=t.id;t.skills.forEach((s,j)=>{
                const live=canvasManager.tracks[i].skills[j],changed=live.id!==s.id;
                live.instanceId=s.instanceId;live.id=s.id;
                if(s.legacyId)live.legacyId=s.legacyId;if(s.catalogNumber)live.catalogNumber=s.catalogNumber;
                if(changed&&doc.metadata.catalogIdentityMigration){
                    window.currentRoutineData.catalogIdentityMigration=copy(doc.metadata.catalogIdentityMigration);window.routineNeedsRecalculation=true;
                    const settings=window.currentRoutineData.motionPlan?.actions;if(Array.isArray(settings))for(const action of settings)if(action.instanceId===s.instanceId)action.skillId=s.id;
                }
            });});
            return doc;
        },
        apply:function(source){
            guard(); const doc=D.normalize(source); // Validate before changing live state.
            if(!window.ScoringSession.detachForLoad()) return false;
            applying=true;
            // The DOM canvas exists before its delayed input/paint initialization.
            // Bind its real dimensions before any load-triggered scoring callback.
            if(!canvasManager.canvas)canvasManager.canvas=document.getElementById('floorCanvas');
            try{
                if(window.AudioEngine){window.AudioEngine.stop();if(window.AudioEngine.wavesurfer){window.AudioEngine.wavesurfer.destroy();window.AudioEngine.wavesurfer=null;}window.AudioEngine.isReady=false;if(window.AudioEngine._localAudioURL){URL.revokeObjectURL(window.AudioEngine._localAudioURL);window.AudioEngine._localAudioURL=null;}}
                canvasManager.clearMusicShowcaseListeners?.();
                if(F){const flow=F.getCurrentFlow();if(flow&&flow!=='idle')F.exitFlow(flow,true);}
                for(const id of ['finalScoreModal','artistryScoreModal','showcaseOverlay','flowStateUnsavedModal','flowStateInterceptionModal','newRoutineOptions','emptyCanvasPrompt'])document.getElementById(id)?.remove();
                for(const id of ['setupModal','skillModal','oobSettingsModal','customScoreModal','playbackOptionsModal']){const el=document.getElementById(id);if(el){el.classList.add('hidden');el.style.display='';}}
                // Transient editor references belong to the departed document, not its track IDs.
                A.modal={currentTrackId:null,skills:[],connections:[],connectionType:'direct',oobStatus:[],oobFoot:[]};
                window.pendingOOBTrack=null;window.auditionMusicData={id:null,url:null};window._musicSelectionToken=(window._musicSelectionToken||0)+1;
                if(window.AudioEngine){window.AudioEngine.currentTrackIndex=0;window.AudioEngine.pendingStartTime=null;window.AudioEngine.wsRegions=null;}
                for(const id of ['gymnastModal','oobModal','saveConfirmModal'])document.getElementById(id)?.classList.add('hidden');
                for(const id of ['musicArrangementPanel','musicActionButtons','musicConfirmBtn'])document.getElementById(id)?.classList.add('hidden');
                for(const id of ['musicSelectionPanel','musicLibraryList'])document.getElementById(id)?.classList.remove('hidden');
                for(const id of ['musicShowcaseControlPanel','routineEditorBox','musicRoutineContent'])document.getElementById(id)?.classList.add('hidden');
                for(const id of ['normalRoutineHeader','routineList'])document.getElementById(id)?.classList.remove('hidden');
                window.currentRoutineData=copy(doc.metadata);window.currentRoutineData.documentRevision=doc.revision;
                canvasManager.tracks=copy(doc.tracks);canvasManager.tempPath=[];canvasManager.showcaseMarks=[];canvasManager.isDrawing=false;canvasManager.draggingTrack=null;canvasManager.lastDragPos=null;canvasManager._pendingNewDraft=false;window.setTool?.('line');
                window.currentScoreReport=copy(doc.reports.d)||null;window.currentEScoreReport=copy(doc.reports.e)||null;
                window.currentPerformanceResult=copy(doc.reports.result)||null;
                window.currentPlaybackMode=doc.playbackMode;window.routineNeedsRecalculation=doc.needsRecalculation;
                window.musicMarkers=copy(doc.metadata.musicMarkers)||[];
                window.isInPhase3=!!(doc.metadata.hasMusicSync && doc.metadata.placedActions?.length);
                if(typeof isRoutineInitialized!=='undefined')isRoutineInitialized=doc.metadata.initialized!==false && doc.tracks.length>0;
                for(const [id,value]of [['routineNameInput',doc.metadata.name],['displayRoutineName',doc.metadata.name]]){const el=document.getElementById(id);if(el){if(id==='routineNameInput')el.value=value;else el.textContent=value;}}
                if(typeof selectBrand==='function')selectBrand(doc.metadata.brand);
                A.updateGymnastDisplay?.();A.applyViewingMode(doc.isViewing&&!doc.needsRecalculation);
                const musicToggle=document.getElementById('musicModeToggle');if(musicToggle)musicToggle.checked=false;
                window.closeMusicDrawer?.();
                canvasManager.redraw();A.updateUIRoutineList();
                if(doc.needsRecalculation){window.currentPerformanceResult=null;if(window.currentEScoreReport)window.currentEScoreReport.isFrozen=false;}
                const jk=journalKey(doc.id),journal=journals.get(jk)||{undo:[],redo:[]};journal.previous=this.capture();journals.set(jk,journal);
                if(doc.metadata.musicId)notify('info','音乐编排已恢复','时间标记已保留；请在音乐面板重新确认音频。跨设备导入的本地音乐需要重新选择。');
                return true;
            }finally{applying=false;}
        },
        observe:function(){
            if(applying||window.ScoringSession?.current?.status==='judging')return;
            const doc=this.capture(),jk=journalKey(doc.id);const journal=journals.get(jk)||{undo:[],redo:[]};
            if(journal.previous && D.semantic(journal.previous)!==D.semantic(doc)){
                journal.undo.push(journal.previous);if(journal.undo.length>50)journal.undo.shift();journal.redo=[];
                doc.revision=journal.previous.revision+1;window.currentRoutineData.documentRevision=doc.revision;
                doc.metadata.documentRevision=doc.revision;
            }
            journal.previous=copy(doc);journals.set(jk,journal);
            if(initialized){if(timer)clearTimeout(timer);timer=setTimeout(()=>{timer=null;try{W.saveCurrentState();}catch(e){notify('error','自动保存未完成',e.message);}},300);}
        },
        undo:function(redo=false){
            guard();const current=this.capture(),journal=journals.get(journalKey(current.id));if(!journal)return false;
            const from=redo?journal.redo:journal.undo,to=redo?journal.undo:journal.redo;
            if(!from.length)return false;const target=from[from.length-1];
            return this.atomic(()=>{this.apply(target);W.saveCurrentState();from.pop();to.push(current);return true;});
        },
        persist:function(){
            if(transactionDepth){pendingPersist=true;return;}
            if(persistenceBlocked)throw new Error('工作区存档损坏，已停止覆盖；请先备份并恢复存档。');
            D.write(key,{schemaVersion:2,currentIndex:W.currentIndex,workspaces:W.workspaces.map(ws=>({id:ws.id,name:ws.name,document:D.normalize(ws.document||ws),...(ws.versionHistory?{versionHistory:ws.versionHistory}:{})}))});
        },
        saveHistory:function(kind='draft'){
            guard();const doc=this.capture();
            if(A.isViewingMode)throw new Error('历史表演只读，请先复制为新成套再保存改编。');
            if(W.workspaces.some((ws,i)=>i!==W.currentIndex&&ws.document?.id===doc.id&&!ws.document.isViewing))throw new Error('另一张草稿正在编辑同一成套，请复制为独立成套后再保存，避免覆盖。');
            const history=D.readArray('gymChoreoHistory');
            const index=history.findIndex(r=>(r.document?.id||r.id)===doc.id),old=index>=0?history[index]:null;
            const entries=copy(old?.eScoreHistory||[]),e=doc.reports.e;
            if(e && !doc.needsRecalculation && e.performanceId && !entries.some(r=>r.performanceId===e.performanceId)){
                entries.push({id:D.id('escore'),name:A._generateDefaultEScoreName(),date:new Date().toLocaleString(),timestamp:Date.now(),performanceId:e.performanceId,
                    eScoreReport:copy(e),scoreReport:copy(doc.reports.d),playbackMode:doc.playbackMode,document:copy(doc)});
            }
            const record={...D.legacy(doc),id:doc.id,name:doc.metadata.name,date:new Date().toLocaleString(),
                score:doc.needsRecalculation?'待重新评分':(doc.reports.d?'D分 '+doc.reports.d.totalD.toFixed(3)+(doc.reports.result?' | 总分 '+doc.reports.result.total.toFixed(3):''):'暂存'),
                hasMusicSync:kind==='music'||!!doc.metadata.hasMusicSync,eScoreHistory:entries};
            if(index>=0)history.splice(index,1);history.unshift(record);
            D.write('gymChoreoHistory',history); // No success toast or dirty reset until storage succeeds.
            try{W.saveCurrentState();}catch(e){notify('warning','历史已保存，工作区未保存',e.message);}
            A.renderHistory();return record;
        },
        exportJSON:function(){const doc=this.capture();const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='GymChoreo_'+doc.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},
        importJSON:safely(function(text){guard();if(text.length>4*1024*1024)throw new Error('成套文件过大。');let doc=D.normalize(JSON.parse(text));
            const same=doc.id===window.currentRoutineData?.documentId;
            if(W.workspaces.some((ws,i)=>i!==W.currentIndex&&ws.document?.id===doc.id)||(!same&&D.readArray('gymChoreoHistory').some(r=>(r.document?.id||r.id)===doc.id)))doc=S.fork(doc);
            if(canvasManager.tracks.length&&!confirm('导入将替换当前画板；请先保存历史或导出文件保留旧版本。是否继续？'))return false;
            W.saveCurrentState();return S.atomic(()=>{S.apply(doc);W.saveCurrentState();if(typeof switchTab==='function')switchTab('builder');return true;});})
    };
    window.RoutineState=S;
    const begin=window.ScoringSession.begin, cancel=window.ScoringSession.cancel;
    window.ScoringSession.begin=function(...args){guard();const previous=S.capture();const result=begin.apply(this,args);if(this.current)this.current.previousDocument=previous;return result;};
    window.ScoringSession.cancel=function(){const previous=this.current?.status==='judging'?this.current.previousDocument:null;cancel.call(this);if(previous)S.apply(previous);};
    W.init=safely(function(){
        if(initialized)return;let stored=null;
        try{const raw=localStorage.getItem(key);if(raw){stored=JSON.parse(raw);if(stored.schemaVersion!==2||!Array.isArray(stored.workspaces)||!stored.workspaces.length||stored.workspaces.length>5)throw new Error('工作区存档结构无效');stored.workspaces=stored.workspaces.map(ws=>({...ws,document:D.normalize(ws.document),...(ws.versionHistory?{versionHistory:V.validate(ws.versionHistory,D.normalize.bind(D))}:{})}));}}
        catch(e){stored=null;persistenceBlocked=true;notify('error','工作区存档未加载',e.message+'。原始存档仍保留，未覆盖。');}
        if(stored){this.workspaces=stored.workspaces;this.currentIndex=Number.isInteger(stored.currentIndex)&&stored.currentIndex>=0&&stored.currentIndex<this.workspaces.length?stored.currentIndex:0;}
        else{this.workspaces=[{id:D.id('ws'),document:S.capture(),name:window.currentRoutineData.name||'草稿 1'}];this.currentIndex=0;}
        initialized=true;F?.setCurrentWorkspace(this.workspaces[this.currentIndex].id);
        if(stored)S.apply(this.workspaces[this.currentIndex].document);else{S.observe();window.RoutineView.render(canvasManager.tracks,window.currentScoreReport,A.isViewingMode);}this.renderSidebar();
    });
    W.saveCurrentState=function(versionOptions={}){
        guard();if(!this.workspaces[this.currentIndex])return;
        const doc=S.capture(),current=this.workspaces[this.currentIndex],versionHistory=V.capture(current.versionHistory,current.document,doc,versionOptions);
        const candidate=this.workspaces.map((ws,i)=>i===this.currentIndex?{...ws,document:doc,tracks:copy(doc.tracks),routineData:copy(doc.metadata),name:doc.metadata.name,versionHistory}:ws);
        if(persistenceBlocked)throw new Error('工作区存档损坏，已停止覆盖；请先备份并恢复存档。');
        if(transactionDepth)pendingPersist=true;else D.write(key,{schemaVersion:2,currentIndex:this.currentIndex,workspaces:candidate.map(ws=>({id:ws.id,name:ws.name,document:D.normalize(ws.document||ws),...(ws.versionHistory?{versionHistory:ws.versionHistory}:{})}))});
        this.workspaces=candidate;
    };
    W.executeSwitch=safely(function(index){
        guard();if(!Number.isInteger(index)||index<0||index>=this.workspaces.length)throw new Error('目标草稿不存在。');
        if(index===this.currentIndex)return true;
        this.saveCurrentState();
        return S.atomic(()=>{const ws=this.workspaces[index],doc=D.normalize(ws.document||ws);
            // Exit the departed flow before changing its workspace context.
            const old=F?.getCurrentFlow();if(old&&old!=='idle')F.exitFlow(old,true);
            this.currentIndex=index;F?.setCurrentWorkspace(ws.id);S.apply(doc);this.renderSidebar();S.persist();return true;
        });
    });
    W.startNewBlankRoutine=safely(function(){
        guard();if(this.workspaces.length>=this.MAX_WORKSPACES)throw new Error('草稿纸数量已达上限。');this.saveCurrentState();
        return S.atomic(()=>{this.closeNewRoutineOptions();const doc=D.normalize({tracks:[],name:'未命名成套',brand:'gymnova',gymnastMode:'none',initialized:false});
            const old=F?.getCurrentFlow();if(old&&old!=='idle')F.exitFlow(old,true);
            this.workspaces.push({id:D.id('ws'),name:doc.metadata.name,document:doc});this.currentIndex=this.workspaces.length-1;
            F?.setCurrentWorkspace(this.workspaces[this.currentIndex].id);S.apply(doc);S.persist();this.renderSidebar();return true;
        });
    });
    W.attemptSwitch=safely(function(index){return this.executeSwitch(index);});
    W.attemptCreateNew=safely(function(){guard();window._pendingHistoryImport=false;return this.startNewBlankRoutine();});
    W.deleteWorkspace=safely(function(index){
        guard();if(!Number.isInteger(index)||index<0||index>=this.workspaces.length)throw new Error('目标草稿不存在。');
        if(index===this.currentIndex)throw new Error('请先切换到另一张草稿。');
        if(!confirm('删除此工作草稿？已另存的历史记录和导出文件会保留。'))return false;
        return S.atomic(()=>{const removed=this.workspaces[index].id;this.workspaces.splice(index,1);if(this.currentIndex>index)this.currentIndex--;S.persist();
            if(F)delete F._workspacesFlows[removed];for(const k of journals.keys())if(k.startsWith(removed+':'))journals.delete(k);this.renderSidebar();return true;
        });
    });
    A.renderHistory=safely(function(){return window.RoutineView.renderHistory(D.readArray('gymChoreoHistory'));});
    A.showEScoreHistoryModal=safely(function(id){const record=D.readArray('gymChoreoHistory').find(r=>r.id===id);if(!record)throw new Error('成套不存在。');return window.RoutineView.renderPerformances(record);});
    A.loadPerformance=safely(function(routineId,entryId){
        guard();const record=D.readArray('gymChoreoHistory').find(r=>r.id===routineId),entry=record?.eScoreHistory?.find(r=>r.id===entryId);
        if(!entry?.document)throw new Error('旧记录未保存完整表演快照，只能查看扣分明细。');
        const existing=W.workspaces.findIndex(ws=>ws.document?.id===routineId&&ws.document?.isViewing&&ws.document?.reports.e?.performanceId===entry.performanceId);
        if(existing>=0)return W.executeSwitch(existing);
        if(W.workspaces.length>=W.MAX_WORKSPACES)throw new Error('请先关闭一张工作草稿，再打开独立历史快照。');
        const doc=D.normalize(entry.document);doc.isViewing=true;W.saveCurrentState();
        return S.atomic(()=>{if(W.startNewBlankRoutine()===false)throw new Error('历史快照未打开。');S.apply(doc);W.saveCurrentState();if(typeof switchTab==='function')switchTab('builder');return true;});
    });
    A.viewEScoreDetails=safely(function(entryId,routineId){const record=D.readArray('gymChoreoHistory').find(r=>r.id===routineId),entry=record?.eScoreHistory?.find(r=>r.id===entryId);if(!entry)throw new Error('表演记录不存在。');return window.RoutineView.renderPerformanceDetails(entry);});
    A.saveDraft=safely(function(){const record=S.saveHistory();F?.markClean();notify('success','草稿已保存','已保存完整路线、判罚、音乐信息和成绩记录。');return record;});
    A.saveRoutineToHistory=function(){return S.saveHistory('performance');};
    A.saveMusicRoutineVersion=safely(function(){window.currentRoutineData.hasMusicSync=true;return S.saveHistory('music');});
    A.loadRoutine=safely(function(id,toNewWorkspace=false){
        guard();const record=D.readArray('gymChoreoHistory').find(r=>r.id===id);if(!record)throw new Error('成套记录不存在。');
        let doc=D.normalize(record);if(toNewWorkspace)return this.loadRoutineToNewWorkspace(doc);
        if(canvasManager.tracks.length&&!confirm('恢复已存成套将替换当前画板；请先另存历史或导出以保留当前修改。是否继续？'))return false;
        doc.isViewing=true;W.saveCurrentState();return S.atomic(()=>{S.apply(doc);W.saveCurrentState();if(typeof switchTab==='function')switchTab('builder');return true;});
    });
    A.restoreRoutineData=safely(function(record){return S.apply(record);});
    A.restoreGlobalState=A.restoreRoutineData;
    A.loadRoutineToNewWorkspace=safely(function(record){
        guard();const doc=S.fork(record);if(W.workspaces.length>=W.MAX_WORKSPACES)throw new Error('草稿纸数量已达上限，请先关闭一张工作草稿。');
        W.saveCurrentState();return S.atomic(()=>{if(W.startNewBlankRoutine()===false)throw new Error('新草稿未创建。');S.apply(doc);W.saveCurrentState();if(typeof switchTab==='function')switchTab('builder');return true;});
    });
    A.copyCurrentRoutine=safely(function(){return this.loadRoutineToNewWorkspace(S.capture());});
    window.startNewRoutine=safely(function(){return W.startNewBlankRoutine();});
    const originalParse=window.ShareEngine.parseShareCode.bind(window.ShareEngine);
    window.ShareEngine.generateShareCode=function(source){const doc=source?D.normalize(source):S.capture();const bytes=encodeURIComponent(JSON.stringify({version:2,document:doc})).replace(/%([0-9A-F]{2})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16)));return '#GYM-'+btoa(bytes)+'#';};
    window.ShareEngine.parseShareCode=function(code){try{if(typeof code!=='string'||code.length>6*1024*1024||!code.startsWith('#GYM-')||!code.endsWith('#'))return null;const json=decodeURIComponent(Array.from(atob(code.slice(5,-1)),c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0')).join(''));const value=JSON.parse(json);if(value.version!=null&&value.version!==2)return null;const parsed=value.version===2?D.normalize(value.document):D.normalize(originalParse(code));return D.legacy(parsed);}catch{return null;}};
    const importCode=safely(function(){guard();const text=prompt('粘贴完整 #GYM-…# 口令，或输入6位云端提取码：');if(!text)return;const value=text.trim();if(value.startsWith('#GYM-')){const parsed=window.ShareEngine.parseShareCode(value);if(!parsed)throw new Error('口令损坏或版本不受支持。');return S.importJSON(JSON.stringify(parsed.document));}if(!/^[A-Za-z0-9]{6}$/.test(value))throw new Error('请输入完整口令或6位提取码。');if(typeof SupabaseEngine!=='undefined')return SupabaseEngine.importByShortCode(value);throw new Error('云端服务不可用。');});
    window.ShareEngine.importRoutineWorkflow=importCode;
    A.shareFromHistory=safely(function(id){const r=D.readArray('gymChoreoHistory').find(r=>r.id===id);if(!r)throw new Error('成套不存在。');const code=window.ShareEngine.generateShareCode(r);return navigator.clipboard.writeText(code).then(()=>notify('success','完整口令已复制','包含动作、连接、判罚和音乐编排信息；本地音频文件需另行提供。')).catch(()=>prompt('请复制完整口令：',code));});
    if(typeof SupabaseEngine!=='undefined')SupabaseEngine.loadRoutine=safely(function(code){guard();const parsed=window.ShareEngine.parseShareCode(atob(code));if(!parsed)throw new Error('分享内容无法解析。');return S.importJSON(JSON.stringify(parsed.document));});
    const originalUpdate=A.updateUIRoutineList.bind(A);A.updateUIRoutineList=function(){if(window.ScoringSession?.current?.status==='judging')return originalUpdate();if(!(applying&&window.currentEScoreReport?.isFrozen&&!window.routineNeedsRecalculation&&window.currentScoreReport)){window.ScoringSession.observe();this.runScoringEngine();}window.RoutineView.render(canvasManager.tracks,window.currentScoreReport,this.isViewingMode);try{S.observe();}catch(e){notify('error','成套暂未保存',e.message);}};
    if(F){
        const enter=F.enterFlow;F.enterFlow=function(name,options={}){const already=this.getCurrentFlow()===name,result=enter.call(this,name,options);if(result&&!already){try{this._getCurrentWorkspaceState().snapshots[name]=S.capture();}catch{}}return result;};
        F.save=safely(function(name){guard();W.saveCurrentState();const state=this._getCurrentWorkspaceState();state.snapshots[name||state.currentFlow]=S.capture();this.markClean(name);return true;});
        F.cancel=safely(function(name){if(window.ScoringSession?.current?.status==='judging'){window.ManualJurySystem.abortJury();return true;}const state=this._getCurrentWorkspaceState(),target=name||state.currentFlow,snapshot=state.snapshots[target];if(!snapshot)return false;return S.atomic(()=>{this.exitFlow(target,true);S.apply(snapshot);W.saveCurrentState();return true;});});
        F.undo=safely(()=>S.undo(false));F.redo=safely(()=>S.undo(true));
    }
    const clearAll=canvasManager.clearAll;
    if(clearAll)canvasManager.clearAll=safely(function(){guard();const before=S.capture(),wasApplying=applying;applying=true;try{clearAll.call(this);window.currentRoutineData={name:'未命名成套',brand:before.metadata.brand,gymnastMode:'none',initialized:false,documentId:before.id,documentRevision:before.revision};window.currentScoreReport=null;window.currentPerformanceResult=null;window.musicMarkers=[];window.isInPhase3=false;A.applyViewingMode(false);}finally{applying=wasApplying;}A.updateUIRoutineList();});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&initialized&&window.ScoringSession?.current?.status!=='judging')try{W.saveCurrentState();}catch{}});
    window.addEventListener('pagehide',()=>{if(initialized&&window.ScoringSession?.current?.status!=='judging')try{W.saveCurrentState();}catch{}});
})();
