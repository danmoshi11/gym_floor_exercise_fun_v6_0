'use strict';
// Standalone D6 builder leaves all earlier example files intact.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),M=require("../src/motion/motion_plan.js"),P=require("../src/motion/choreography_plan.js"),C=require("../src/motion/choreography_assets.js");
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8')+';globalThis.catalog=skillsData;',ctx);vm.runInContext(fs.readFileSync(path.join(root,"src/editor/routine_document.js"),'utf8'),ctx);const D=ctx.window.RoutineDocument;
const added=Object.entries(M.assets).filter(([,a])=>a.addedIn==='D6'),transitions=['choreo.dance.03','choreo.dance.04','choreo.dance.05','choreo.dance.06','choreo.dance.25','choreo.bridge.kneel-prone','choreo.dance.23','choreo.bridge.prone-kneel','choreo.dance.26','choreo.travel.02','choreo.travel.03'];
const definitions=[{key:'salto-turn-catalog',name:'D6 · 45项空翻与转体逐项示意',skills:added.map(([id])=>id),clips:transitions},{key:'salto-forward',name:'D6 · 前空翻与侧空翻逐项示意',skills:added.filter(([id])=>id.startsWith('4.')).map(([id])=>id),clips:[]},{key:'salto-backward',name:'D6 · 后空翻逐项示意',skills:added.filter(([id])=>id.startsWith('5.')).map(([id])=>id),clips:[]},{key:'turn-postures',name:'D6 · 13项转体与支撑姿态',skills:added.filter(([id])=>id.startsWith('2.')).map(([id])=>id),clips:[]}];
for(const def of definitions){
 const tracks=[],clips=[];let cursor=0;
 if(def.clips.length){let duration=0;for(const [i,id]of def.clips.entries()){
  const asset=C.get(id),start=duration;duration+=asset.duration;
  clips.push({clipId:def.key+'-clip-'+i,trackId:def.key+'-transition',assetId:id,assetVersion:1,startOffset:start,endOffset:duration,pathStart:asset.mode==='沿线'?(i-def.clips.length+2)/2:0,pathEnd:asset.mode==='沿线'?(i-def.clips.length+3)/2:0,cycles:1,amplitude:1,mirror:false,headingOffset:0,radius:.45,evidence:'original-editorial-phrase-not-athlete-transcription'});
 }
 tracks.push({id:def.key+'-transition',type:'transit',points:[{x:240,y:400},{x:320,y:400}],skills:[],audioSync:{startTime:0,endTime:duration}});cursor=duration;
 }
 // A short zigzag keeps 45 separate demonstrations on the floor. Track joins are position-continuous.
 // Adjacent examples are not asserted to be a valid competition tumbling connection.
 let point={x:def.clips.length?320:240,y:400},xDirection=1;
 for(const [i,id]of def.skills.entries()){
  const a=M.preset(id),end=Number((cursor+Math.min(a.duration*2,Math.max(2.4,a.duration))).toFixed(3));let next={...point};
  if(a.kind!=='turn'){if(point.x>=560)xDirection=-1;if(point.x<=240)xDirection=1;next={x:point.x+40*xDirection,y:400};}
  const skill=ctx.catalog.find(s=>s.id===id);if(!skill)throw Error('Unknown catalog ID '+id);
  tracks.push({id:def.key+'-skill-'+i,type:a.kind==='turn'?'point':'line',points:a.kind==='turn'?[{...point}]:[{...point},next],skills:[{...skill,instanceId:def.key+'-instance-'+id}],audioSync:{startTime:cursor,endTime:end},referenceBlock:{name:'逐项资产样例 · '+a.name,evidence:'schematic-not-competition-routine'}});cursor=end;point=next;
 }
 let doc=D.normalize({format:'gymchoreo/routine',schemaVersion:2,id:'example_'+def.key,revision:0,metadata:{name:def.name,initialized:true,demoOnly:true,canvasSize:{width:800,height:800},choreographyNote:'原创逐项资产展示，不是比赛成套；朝向和动作接续需编排者确认，不含音乐、自动D/E或运动员原版舞句。'},tracks,reports:{d:null,e:null,result:null},playbackMode:'no_e'});
 const plan=P.upgrade(M.create(doc));plan.choreographyClips=clips;doc=M.apply(doc,plan);const compiled=M.compile(doc);if(!compiled.events.every(e=>e.asset))throw Error('Missing asset in example');
 fs.writeFileSync(path.join(root,'examples/choreography',def.key+'.json'),JSON.stringify(doc,null,2)+'\n');console.log(def.key+': '+cursor+'s / '+compiled.events.length+' instances');
}
