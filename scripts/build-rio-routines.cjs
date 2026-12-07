'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),context=vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8')+';globalThis.catalog=skillsData;',context);
vm.runInContext(fs.readFileSync(path.join(root,"src/editor/routine_document.js"),'utf8'),context);
const D=context.window.RoutineDocument,M=require(path.join(root,"src/motion/motion_plan.js")),copy=x=>JSON.parse(JSON.stringify(x));
const sources={results:{id:'results',name:'Rio 2016 官方女子自由操决赛成绩单',url:'https://static.usagym.org/PDFs/Results/w_16olympics_fx.pdf',kind:'official-results'},usag:{id:'usag',name:'美国体操协会当日决赛报道',url:'https://members.usagym.org/pages/post.html?PostID=19163',kind:'federation-report'},live:{id:'live',name:'The Gymternet 当日决赛现场实录',url:'https://thegymter.net/2016/08/16/olympic-event-finals-day-3-live-blog/',kind:'firsthand-live-report'},bbs:{id:'bbs',name:'Balance Beam Situation 当日实录',url:'https://balancebeamsituation.com/2016/08/16/event-finals-day-3-live-blog/',kind:'firsthand-live-report'},season:{id:'season',name:'2016赛季动作表对照（非同场逐帧记录）',url:'https://balancebeamsituation.com/2018/07/27/us-classic-podium-training/comment-page-1/?noamp=mobile',kind:'secondary-season-reference'},bilesVideo:{id:'bilesVideo',name:'奥运会官方拜尔斯里约夺冠视频参考',url:'https://www.youtube.com/watch?v=8CLG3TplO0Q',kind:'video-reference-not-frame-verified'}};
const notes=['主干技巧顺序取自当日比赛实录；舞蹈细节与手撑进入仍有复核项。','路线、动作位置和86秒时间轴为编辑示意，未与比赛录像逐帧同步。','官方成绩为2016历史记录，当前项目试算使用现有规则；二者独立。','未附比赛原曲；可自行选择音频并重新对齐。'];
const A=[125,675],B=[675,125],C=[675,675],E=[125,125];
const ids=(...a)=>a;
const ro=()=>({id:'3.106',status:'inferred-entry',note:'手撑进入按常见技巧结构补入，未逐帧核验。'}),bh=()=>({id:'3.107',status:'inferred-entry',note:'暂按双臂后手翻表示，实际做法待录像复核。'});
const verified=(id,extra={})=>({id,status:'live-report',...extra});
const gogean=()=>verified('1.402-tour',{name:'跨跳转体540°（split 1½，映射待复核）',mapping:'provisional',note:'当日实录记作 split 1½；当前动作表将 Gogean 项归于此内部ID，正式动作分类和编号仍待核验。'});
const corePass=(name,end,pts,main,extras=[])=>({kind:'pass',name,end,points:pts,skills:[ro(),bh(),verified(main),...extras]});
const choreo=(end,point,name='舞蹈／走步过渡（细节待复核）')=>({kind:'transit',name,end,points:point.length===2&&typeof point[0]==='number'?[point]:point,skills:[]});
const dance=(name,end,pts,skills,connections=[])=>({kind:'dance',name,end,points:pts,skills,connections});
const definitions=[
{key:'biles',athlete:'Simone Biles',zh:'西蒙·拜尔斯',country:'USA',rank:1,d:6.9,e:9.066,total:15.966,description:'四条后空翻技巧线，含 Biles I、团身两周转体720°；补齐非计分的进入和过渡。',issues:['最后一项转体跳：当日实录写 split 1/1，赛季对照写 switch 1/1；本示例暂按前者，保留替代项。','前挺来自2016赛季对照，当日实录未列出，单独标记为待复核。'],blocks:[
 choreo(4,A,'开场造型／舞蹈（示意）'),corePass('技巧线1：直体两周转体360°',10,[A,B],'5.803'),
 dance('分腿跳360° + 鹿跳',16,[B,[600,210],[560,230]],[verified('1.307'),verified('1.109')],['direct']),choreo(19,B),
 corePass('技巧线2：Biles I + 西松跳',26,[B,A],'5.703',[verified('1.109c')]),
 dance('前挺（赛季参考，待同场核验）',30,[A,[205,610]],[{id:'4.103',status:'season-reference',note:'赛季对照包含；未由本场文字实录证实。'}]),
 dance('蹲转720°',36,[[205,610]],[verified('2.407')]),
 dance('交换腿跳 → 跨跳540°',47,[[205,610],[400,480],[610,625]],[verified('1.301-switch'),gogean()],['indirect']),choreo(50,C),
 corePass('技巧线3：团身两周转体720°',57,[C,E],'5.802'),
 dance('转体跳360°（来源记述有分歧）',67,[E,[215,210]],[{id:'1.301',status:'conflicting-accounts',note:'本场实录写 split 1/1，赛季对照写 switch 1/1，暂不标记为最终确认。',alternatives:[{id:'1.402',name:'交换腿360'}]}]),choreo(71,E),
 corePass('技巧线4：团身两周转体360°',79,[E,C],'5.502-tuck360'),choreo(86,C,'收尾造型／舞蹈（示意）')
]},
{key:'raisman',athlete:'Aly Raisman',zh:'阿莉·莱斯曼',country:'USA',rank:2,d:6.6,e:8.9,total:15.5,description:'以“后直540°间接连接阿拉伯团身两周，再接前直”的长技巧串作示例。',issues:['首串的间接连接包含进入与步出，手撑和起落点未逐帧标定。','仅录入同场实录明确列出的舞蹈动作，其他舞蹈以过渡区保留。'],blocks:[
 choreo(3,A,'开场造型（示意）'),{kind:'pass',name:'技巧线1：后直540° → 阿团两周 + 前直',end:14,points:[A,B],skills:[ro(),verified('5.301-540'),ro(),bh(),verified('4.505'),verified('4.202')],connections:['direct','indirect','direct','direct','direct']},
 dance('跨跳540°、水平720°',24,[B,[620,205],[580,260]],[gogean(),verified('2.402')],['indirect']),choreo(28,B),
 corePass('技巧线2：阿拉伯屈体两周 + 鹿跳',36,[B,A],'4.605',[verified('1.109')]),choreo(44,[A,[230,560],E]),
 corePass('技巧线3：直体后空翻两周',52,[E,C],'5.603'),
 dance('交换腿360° + 劈叉跳',65,[C,[590,585],[440,610]],[verified('1.402'),verified('1.107')],['direct']),choreo(70,C),
 corePass('技巧线4：屈体后空翻两周',79,[C,E],'5.402-pike'),choreo(86,E,'收尾舞蹈／造型（示意）')
]},
{key:'tinkler',athlete:'Amy Tinkler',zh:'艾米·廷克勒',country:'GBR',rank:3,d:6.4,e:8.533,total:14.933,description:'保留开场立转、舞蹈连接，以及“后直540°间接连接后团两周”的第三串。',issues:['立转360°与分腿跳360°的实际连接方式待视频复核。','第三串的手撑进入为结构示意，未把步出和触地时刻当作已核实。'],blocks:[
 dance('开场立转360°、分腿跳360°',8,[A,[180,630]],[verified('2.101'),verified('1.307')],['indirect']),choreo(10,A),
 corePass('技巧线1：直体两周转体360°',17,[A,B],'5.803'),choreo(20,B),
 corePass('技巧线2：团身两周转体720°',27,[B,A],'5.802'),
 dance('交换腿跳 → 跨跳540°',43,[A,[250,520],[600,620]],[verified('1.301-switch'),gogean()],['indirect']),choreo(47,C),
 {kind:'pass',name:'技巧线3：后直540° → 后团两周',end:58,points:[C,E],skills:[ro(),verified('5.301-540'),ro(),bh(),verified('5.402-tuck')],connections:['direct','indirect','direct','direct']},
 dance('交换腿360°',69,[E,[220,210],[170,180]],[verified('1.402')]),choreo(73,E),
 corePass('技巧线4：屈体后空翻两周',80,[E,C],'5.402-pike'),choreo(86,C,'收尾造型（示意）')
]}
];
function build(def){
 let start=0,previous=null,seq=0;const actions=[],tracks=[];
 for(const [bi,b]of def.blocks.entries()){
  let points=b.points.map(p=>({x:p[0],y:p[1]}));if(b.kind==='transit'&&previous&&(points[0].x!==previous.x||points[0].y!==previous.y))points.unshift({...previous});
  const trackId=`rio2016_${def.key}_route_${bi+1}`;
  const skills=b.skills.map(raw=>{const base=context.catalog.find(s=>s.id===raw.id);if(!base)throw Error('Unknown catalog skill '+raw.id);const s=copy(base);s.instanceId=`rio2016_${def.key}_skill_${++seq}`;if(raw.name)s.nameZh=[raw.name,...s.nameZh];s.referenceEvidence={status:raw.status,sources:raw.status==='season-reference'?['season']:raw.status==='inferred-entry'?[]:['live'],note:raw.note||'同场文字实录列出该动作；不表示技术执行质量已核验。',mapping:raw.mapping||'catalog',alternatives:raw.alternatives||[]};return s;});
  const t={id:trackId,type:b.kind==='transit'?'transit':points.length===1?'point':b.kind==='pass'?'line':'curve',points,skills,connections:Array.from({length:Math.max(0,skills.length-1)},(_,i)=>b.connections?.[i]||'direct'),connectionType:'direct',nd:0,manualDeductions:[],color:['#547966','#8b7864','#728a96','#9c7b86'][bi%4],audioSync:{startTime:start,endTime:b.end},referenceBlock:{name:b.name,kind:b.kind,geometry:'illustrative',timing:'editorial-estimate',fullyTranscribed:false}};
  tracks.push(t);const duration=b.end-start,weights=skills.map(s=>M.preset(s.id)?.duration||1.1),sum=weights.reduce((a,b)=>a+b,0),total=Math.min(duration*.82,sum);
  let elapsed=b.kind==='pass'?duration-total-.15:Math.max(.15,(duration-total)/2),progress=b.kind==='pass'?.42:0;
  skills.forEach((s,i)=>{const seconds=total*weights[i]/sum,next=progress+(1-progress)/(skills.length-i),profile=M.preset(s.id);actions.push({instanceId:s.instanceId,skillId:s.id,timeStart:elapsed/duration,timeEnd:Math.min(1,(elapsed+seconds)/duration),pathStart:progress,pathEnd:points.length===1?progress:next,facing:'auto',variantId:profile?.variant||'unavailable',confirmed:false});elapsed+=seconds;progress=next;});
  start=b.end;previous=points.at(-1);
 }
 const reference={id:'rio2016-fx-final-'+def.key,event:'2016里约奥运会 · 女子自由操决赛',date:'2016-08-16',athlete:def.athlete,athleteZh:def.zh,country:def.country,rank:def.rank,ruleCycle:'2013–2016',officialScore:{d:def.d,e:def.e,neutralDeduction:0,total:def.total},sourceIds:['results','usag','live','bbs'],notes:[...notes,...def.issues],completeness:'main-elements-with-explicit-review-gaps',timing:'editorial-estimate-not-broadcast-synchronized',geometry:'illustrative-not-video-traced'};
 let doc=D.normalize({format:'gymchoreo/routine',schemaVersion:2,id:'reference_'+reference.id,revision:0,metadata:{name:`${def.zh} · 里约2016自由操决赛（重建示例）`,brand:'gymnova',gymnastMode:'none',gymnastName:def.athlete,initialized:true,referenceCompetition:reference,canvasSize:{width:800,height:800}},tracks,reports:{d:null,e:null,result:null},playbackMode:'no_e',needsRecalculation:false,isViewing:false});
 const plan={schemaVersion:1,dimensions:{width:800,height:800,margin:1/14},bindings:tracks.map(t=>({trackId:t.id,start:t.audioSync.startTime,end:t.audioSync.endTime})),actions};doc=M.apply(doc,plan);const compiled=M.compile(doc);
 return {id:def.key,athlete:def.athlete,name:def.zh,description:def.description,rank:def.rank,officialScore:reference.officialScore,duration:compiled.duration,document:doc};
}
const data={schemaVersion:1,title:'里约2016 · 女子自由操决赛参考成套',researchDate:'2026-11-28',sources:Object.values(sources),notes,routines:definitions.map(build)};
const dir=path.join(root,'examples/rio2016');fs.mkdirSync(dir,{recursive:true});for(const r of data.routines)fs.writeFileSync(path.join(dir,r.id+'.json'),JSON.stringify(r.document,null,2)+'\n');
fs.writeFileSync(path.join(root,"src/data/reference_routines_data.js"),'// Generated by scripts/build-rio-routines.cjs; illustrative timing, not frame-verified.\n(function(root){const data='+JSON.stringify(data)+';if(typeof module==="object"&&module.exports)module.exports=data;else root.Rio2016RoutineData=data;})(typeof window==="object"?window:globalThis);\n');
console.log(JSON.stringify(data.routines.map(r=>({id:r.id,tracks:r.document.tracks.length,skills:r.document.tracks.reduce((a,t)=>a+t.skills.length,0),duration:r.duration})),null,2));
