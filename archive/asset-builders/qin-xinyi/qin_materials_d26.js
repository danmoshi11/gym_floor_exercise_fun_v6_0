/* D26 material work only. Local source-observed phrases, no full-floor placement,
   no retimed D23 sequence, no scoring or automatic replacement of older versions. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,V=node?require("../../../src/motion/reference_motion_assets"):root.ReferenceMotionAssets;
const copy=R.copy,rad=d=>d*Math.PI/180,assets=[],observations=[];
// Small joint intents are shared; source sequences, steps, body angles and contacts are authored below.
const arms={low:[[-.08,.02,.38],[-.08,.02,-.38]],back:[[-.4,.25,.35],[-.4,.25,-.35]],wide:[[.02,.47,.88],[.02,.47,-.88]],up:[[.06,1.05,.28],[.06,1.05,-.28]],ring:[[.10,1.02,.32],[.10,1.02,-.32]],waist:[[.02,.13,.30],[.02,.13,-.30]],front:[[.55,.5,.28],[.55,.5,-.28]],gather:[[.37,.58,.26],[.37,.58,-.26]],raiseL:[[.04,1.03,.26],[.02,.15,-.3]],reachL:[[.56,.54,.26],[.01,.1,-.32]],faceL:[[.4,.81,.24],[.02,.12,-.34]],diagonal:[[.04,.94,.51],[.03,.17,-.67]],arc:[[.11,.89,.55],[-.3,.2,-.52]],openBent:[[.12,.65,.59],[.12,.65,-.59]],archOne:[[.05,.9,.30],[.02,.13,-.30]],archSweep:[[.40,.48,.52],[.02,.13,-.30]],crouchLine:[[.02,.50,.87],[.36,.83,-.18]],downOpen:[[.18,.02,.35],[.02,.60,-.82]],floorSupport:[[0,0,0],[0,0,0]]};
arms.lowReach=[[.45,.22,.28],[-.25,.1,-.30]];arms.highBent=[[.06,.98,.48],[.06,.98,-.48]];
const feet={close:[[.03,.05,.12],[.01,.05,-.12]],open:[[.24,.05,.18],[-.24,.05,-.18]],pointL:[[.30,.065,.13],[0,.05,-.13]],pointR:[[0,.05,.13],[.30,.065,-.13]],crossL:[[.26,.06,-.11],[0,.05,-.13]],liftL:[[.09,.34,.13],[0,.05,-.13]],liftR:[[0,.05,.13],[.09,.30,-.13]],backR:[[.13,.05,.13],[-.30,.07,-.13]]};
function world(v,yaw,x,z,height=0){return[x+v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),v[1]+height,z+v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)];}
function finish(id,name,start,end,frames,notes,extra={}){const endpointRefs={'opening-release-material':['qin_motion_study','QinMotionStudy',0],'first-landing-recovery-material':['qin_motion_continuation','QinMotionContinuation',1],'kneeling-backbend-events-material':['qin_materials_d25','QinMaterialsD25',2],'low-turn-exit-events-material':['qin_materials_d25','QinMaterialsD25',5],'closing-floor-entry-events-material':['qin_materials_d25','QinMaterialsD25',7]};let endContacts=null;const ref=endpointRefs[id];if(ref){const bank=node?require('./'+ref[0]):root[ref[1]],p=copy(bank.assets[ref[2]].frames[0].pose),last=frames.at(-1),dx=last.pose.joints.hip[0]-p.joints.hip[0],dz=last.pose.joints.hip[2]-p.joints.hip[2];for(const v of [...Object.values(p.joints),...Object.values(p.contacts)]){v[0]+=dx;v[2]+=dz;}last.pose=p;endContacts=copy(p.contacts);last.note+='；末端以既有同源时刻的独立姿态副本对齐';}for(let i=0;i<frames.length;i++){const a=frames[i],b=frames[i+1];a.pose.contacts={};for(const k of a.candidates||[])if(a.pose.joints[k][1]<=.08&&(!b||R.math.norm(R.math.sub(a.pose.joints[k],b.pose.joints[k]))<.002))a.pose.contacts[k]=copy(a.pose.joints[k]);}
 if(endContacts)frames.at(-1).pose.contacts=endContacts;
 const entries=frames.map(f=>({sourceTime:f.time,evidenceKind:/推断|几何过渡/.test(f.note)?'geometric-support-inference':'source-event-observation',observed:f.note,inferred:{root:copy(f.pose.joints.hip),orientation:copy(f.pose.orientation),supportCandidates:f.candidates||[],bodyFrameJoints:copy(f.pose.joints)},confidence:{timing:/推断|几何过渡/.test(f.note)?'interpolated-support-timing-not-new-video-observation':'manual-frame-review-about-0.1s',geometry:'local-15-joint-authored-not-metric-calibrated',anatomicalSides:'local-LR-labels-occlusion-not-professionally-identified',contacts:'point-contact-interpretation-no-toes-or-hand-surface'}}));
 const a={...F.create(),assetId:'ref_qin2025_'+id,assetVersion:1,name:'秦·续补 '+name,duration:+(end-start).toFixed(4),frames:frames.map(f=>({time:+(f.time-start).toFixed(4),pose:copy(f.pose)})),source:'D26-source-event-local-material-study-not-complete-routine',provenance:{...V.source,start,end,reviewed:false,status:'source-observed-material-awaiting-human-fidelity-review',observed:notes,adaptation:'局部肢体与根轨迹的手工示意；无全场路线，无原版/专业审核声明。身体左右及遮挡支点仍可能推断。'},motionStudy:{schemaVersion:1,role:'decorative-reference',materialStage:'asset-first',rootSpace:'local-unplaced-material',metricDistanceMeasured:false,fullFloorPlacementAssigned:false,sourceFidelityApproved:false,intent:notes,observations:entries,...extra}};
 try{F.validate(a);}catch(e){for(let i=0;i<a.frames.length-1;i++)for(let j=1;j<32;j++)try{F.between(a.frames[i].pose,a.frames[i+1].pose,j/32);}catch(err){const aa=a.frames[i].pose,bb=a.frames[i+1].pose,t=j/32,sk=F.skeleton(R.math.mix(aa.joints.hip,bb.joints.hip,t),F.slerp(aa.orientation,bb.orientation,t));for(const [x,y,z,max] of F.limbs){const v=R.ik(sk.joints[x],sk.joints[y],sk.joints[z],aa.contacts[z]||R.math.mix(aa.joints[z],bb.joints[z],t),aa.contacts[y]||R.math.mix(aa.joints[y],bb.joints[y],t),max);sk.joints[y]=v.mid;sk.joints[z]=v.end;}throw Error(id+' '+(start+a.frames[i].time)+'→'+(start+a.frames[i+1].time)+' '+j+'/32: '+err.message+' '+JSON.stringify(Object.entries(sk.joints).filter(([k,v])=>v[1]<.02)));}throw Error(id+': '+e.message);}assets.push(a);observations.push(...entries);return a;}
function stand(id,name,start,end,rows,notes){let prior=[],anchors={};const frames=rows.map(([time,deg,x,z,h,lean,hands,foot,support,note])=>{if(id==='first-source-run-material'||id==='last-source-run-material')x=x*3-2.7;const yaw=rad(deg),active=support.split('').map(s=>'foot'+s),ends={},poles={};for(const [i,s]of ['L','R'].entries()){const k='foot'+s,target=world(feet[foot][i],yaw,x,z);if(active.includes(k)){if(!prior.includes(k))anchors[k]=copy(target);ends[k]=copy(anchors[k]);}else ends[k]=target;ends['hand'+s]=R.math.add([x,h,z],F.rotate(arms[hands][i],F.rotation({twist:yaw,lean:rad(lean)})));poles['knee'+s]=world([.45,-.42,s==='L'?.15:-.15],yaw,x,z,h);poles['elbow'+s]=world([.22,.53,s==='L'?.47:-.47],yaw,x,z,h);}prior=active;let pose;try{pose=F.make({hip:[x,h,z],angles:{twist:yaw,lean:rad(lean)},ends,poles});}catch(e){throw Error(id+' at '+time+': '+e.message);}return{time,pose,candidates:active,note};});return finish(id,name,start,end,frames,notes);}
// Source event rows. Hidden feet remain authored inference; no per-frame pixel-to-metre conversion.
arms.point=[[.60,.60,.23],[-.15,.08,-.48]];arms.runL=[[.46,.28,.26],[-.28,.12,-.27]];arms.runR=[[-.28,.12,.27],[.46,.28,-.26]];
feet.highL=[[.48,.52,.13],[0,.05,-.13]];feet.strideL=[[.35,.05,.13],[-.35,.20,-.13]];feet.strideR=[[-.35,.20,.13],[.35,.05,-.13]];
stand('opening-events-material','开场交叉行进、展臂环绕与前指',.9,5.7,[
[.9,115,0,0,.98,0,'low','close','R','开场侧身收脚，低位手势；字幕遮挡脚部'],
[1.15,110,.03,0,.98,0,'gather','crossL','L','向侧前方交叉落步，屈肘收近胸口'],
[1.4,100,.10,0,.96,0,'wide','pointR','L','单臂向外打开，另一臂从腰侧经过'],
[1.65,90,.16,0,.93,0,'raiseL','open','R','一臂向斜上举起，膝部柔屈'],
[1.9,95,.16,0,.92,0,'reachL','open','R','前臂向镜头方向送出，另一手保持腰侧'],
[2.15,100,.17,0,.96,0,'gather','close','R','手势向胸前回收；脚位部分不可见'],
[2.4,110,.20,0,.98,0,'waist','pointL','R','收臂迈步，胸口转向行进方向'],
[2.65,105,.27,0,.98,0,'back','open','L','另一脚落地，手臂向低侧后送'],
[2.9,95,.34,0,.96,0,'wide','crossL','R','双臂侧展开，交叉步换重心'],
[3.15,90,.36,0,.96,0,'diagonal','pointL','R','一臂侧平伸、一臂斜上举'],
[3.4,90,.38,0,.98,0,'up','close','L','双臂延长到高位，收脚'],
[3.65,90,.38,0,.99,0,'ring','close','L','双臂绕到头顶形成环抱'],
[3.9,90,.38,0,.99,0,'ring','close','L','头顶环抱经过顶点'],
[4.15,90,.38,0,.98,0,'wide','pointR','L','展开手臂，游离腿向侧方点出'],
[4.4,90,.38,0,.96,0,'diagonal','pointR','L','侧点保持，双臂保留高低差'],
[4.65,90,.38,0,.92,0,'low','open','R','手臂下落，收侧腿并屈膝'],
[4.9,90,.38,0,.88,0,'gather','open','LR','低位收臂后重新打开手势'],
[5.15,90,.38,0,.90,0,'point','open','LR','前臂伸出，另一臂向后下方，进入开场定势'],
[5.4,90,.38,0,.90,0,'point','open','LR','前指造型保持；足部从字幕边缘可见'],
[5.7,90,.38,0,.90,0,'point','open','LR','固定前指与侧后臂，不凭空增加摇动']
], '开场先交叉步和单臂手势，再展臂绕顶、侧点收腿，进入前指造型。字幕遮挡时的足位为推断。');
stand('opening-hold-material','前指与侧后臂造型保持',5.7,8.6,[
[5.7,90,.38,0,.90,0,'point','open','LR','延续前指造型，原片近景只显示上体'],
[7.0,90,.38,0,.90,0,'point','open','LR','前指保持；下肢沿用前一可见姿态，属遮挡推断'],
[8.35,90,.38,0,.90,0,'point','open','LR','保持到乐句结束，无连续踏步'],
[8.6,90,.38,0,.90,0,'point','open','LR','末端开始释放手势，下一素材负责转身']
], '原片长保持；只保留已有造型，近景下肢不可见，不做假舞步。');
stand('opening-release-material','出前指造型、侧展与收臂转身',8.6,9,[
[8.6,90,.38,0,.90,0,'point','open','LR','前指手臂开始收回'],
[8.72,70,.38,0,.91,0,'wide','close','R','双臂向两侧放开，近景足部不可见'],
[8.84,30,.38,0,.93,0,'up','crossL','R','转肩转髋，手臂重新上绕'],
[9,-20,.38,0,.92,0,'ring','open','R','接9秒已观察的转身环臂；全身脚位仍有推断']
], '从保持姿态释放，展臂后转身进入既有9秒舞句。');
stand('first-source-run-material','首串低摆臂交替助跑与趋步',16.4,18.3,[
[16.4,0,0,0,.95,4,'low','liftL','R','从角区迈出第一步，双臂低位'],
[16.6,0,.15,0,.91,7,'runR','strideL','L','前脚着地，异侧臂屈肘前送'],
[16.8,0,.35,0,.94,6,'runL','strideR','R','第二步换腿，前送臂下降'],
[17.0,0,.55,0,.91,8,'runR','strideL','L','第三步加速，低幅异侧摆臂'],
[17.2,0,.75,0,.94,6,'runL','strideR','R','第四步换支撑，手未举过头顶'],
[17.4,0,.95,0,.91,8,'runR','strideL','L','第五步前送，另一臂向后'],
[17.6,0,1.15,0,.94,6,'low','strideR','R','第六步落地，双手经过体侧'],
[17.8,0,1.35,0,.94,5,'front','strideL','L','开始双臂向前趋步预摆'],
[17.98,0,1.50,0,.99,3,'front','liftR','','趋步离地，双臂前伸；不是计分跳跃'],
[18.14,0,1.65,0,.91,10,'front','close','R','趋步落地，双臂仍在前方'],
[18.3,0,1.78,0,.84,20,'front','open','L','跨出踺子前的前腿，开始俯身；手撑技巧由原库接续']
], '逐次低位异侧摆臂跑入，最后才双臂前送趋步。局部步长为几何示意，不把源镜头平移当全场距离。');
stand('first-landing-recovery-material','首串落地屈膝回升与展臂',20.7,21.2,[
[20.7,180,0,0,.75,25,'low','open','LR','双脚接地后前倾屈膝，手臂低位'],
[20.82,180,0,0,.79,18,'low','open','LR','稳定落地，胸部逐渐抬起'],
[20.95,170,0,0,.89,5,'wide','close','R','身体回升，双臂展开，收近后脚'],
[21.08,160,-.05,0,.95,0,'wide','pointL','R','向下一舞句迈出轻步'],
[21.2,150,-.08,0,.96,0,'wide','pointL','R','展臂轻步接后续素材；不使用定格收势占位']
], '缓冲、起身、展臂和第一小步依次发生；后续旧舞句仍独立保留。');
stand('held-turn-preparation-material','高举腿转体前的交叉步与提腿',31.55,32.48,[
[31.55,0,0,0,.93,0,'wide','open','L','向前迈步，两臂打开；尚未开始高举腿旋转'],
[31.8,0,.12,0,.91,0,'wide','crossL','R','交叉落步与低位预摆'],
[32.0,0,.22,0,.95,0,'wide','highL','R','游离腿向前踢起，双臂保持展开'],
[32.2,30,.27,0,.94,0,'wide','highL','R','调整支撑脚，游离腿继续升高'],
[32.35,65,.29,0,.96,0,'front','highL','R','双臂收近高举腿，准备扶足'],
[32.48,90,.29,0,.97,0,'up','highL','R','提腿完成附近；32.48秒后独立调用高举腿720技巧']
], '该0.93秒为准备步和提腿，不摊进两周旋转时长；精确扶足从技巧库显示。');
stand('arm-step-preparation-material','提膝落步与高臂胸前绕手',55.4,55.8,[
[55.4,190,0,0,.96,0,'up','liftR','L','抬臂提膝，支撑脚不离地'],
[55.55,190,.03,0,.98,-3,'up','liftR','L','高臂上提，游离脚准备前置'],
[55.8,190,.10,0,.95,-5,'ring','open','R','前脚落地，头上环臂；没有完整转体跳']
], '重新观察的普通抬臂提膝准备，不是直体360度跳跃。');
stand('overhead-portdebras-material','环臂后展、收脚提踵与向前落步',55.8,56.55,[
[55.8,190,.1,0,.95,-5,'ring','open','R','环臂经过头顶，前后站距保持'],
[55.95,190,.1,0,.94,-12,'arc','open','R','胸部上提后展，屈肘手势经过头侧'],
[56.1,190,.12,0,.98,-8,'wide','close','R','手臂由高位展开，后脚收近'],
[56.28,190,.12,0,1.01,0,'wide','close','LR','收脚提踵附近；不虚构腾空周数'],
[56.4,190,.15,0,.98,0,'low','pointL','R','双臂落至低位，游离脚前送'],
[56.55,190,.23,0,.96,0,'back','open','L','向前落步，进入连接步']
], '可见的是环臂后展、收脚与低幅提踵，身体未完成整圈腾空；按非计分舞句处理。');
stand('between-jumps-walk-material','低臂交替行进与前踢开臂',56.55,57.75,[
[56.55,190,0,0,.96,0,'back','open','L','前脚落步，双臂向低侧后方'],
[56.8,190,-.15,0,.97,0,'low','pointR','L','后脚经过，下一脚向前点送'],
[57.0,190,-.30,0,.97,0,'low','open','R','继续小步前行，不作转体跳'],
[57.2,190,-.40,0,.93,0,'low','liftL','R','收腿略沉膝，准备低位前踢'],
[57.4,190,-.42,0,.95,0,'front','highL','R','前腿踢起，手臂开始外展'],
[57.55,190,-.42,0,.98,0,'wide','highL','R','前踢达到高处，双臂打开'],
[57.75,190,-.46,0,.97,0,'up','open','LR','游离腿落回，双臂上举；后面才是转体跳准备']
], '小步行进后单腿前踢，属于Popa跳之前的连接。');
stand('popa-preparation-material','分腿跳360前的下蹲转向与摆臂',57.75,58.38,[
[57.75,190,0,0,.97,0,'up','close','LR','并脚前后微错，双臂高位'],
[57.95,210,0,0,.85,0,'wide','close','LR','屈膝下蹲，手臂由高位下摆'],
[58.12,240,0,0,.77,2,'back','close','LR','下蹲最低附近，转肩朝背面'],
[58.2,255,0,0,.79,0,'wide','close','LR','双臂经侧面向前摆起；遮挡侧的路径为推断'],
[58.28,270,0,0,.82,0,'front','close','LR','脚掌推地前的摆臂，背向镜头'],
[58.38,270,0,0,.98,0,'up','close','LR','上摆起跳准备完成，腾空本体独立使用1.307']
], '先在地面屈膝转向，再起跳；不把地面预转角度重复加到空中周数。');
stand('popa-recovery-material','分腿跳落地后的展臂上举与屈肘',59.25,60.2,[
[59.25,270,0,0,.88,2,'wide','open','LR','跳跃落地后屈膝，手臂侧展'],
[59.4,270,0,0,.95,0,'wide','pointR','L','回升并向侧方点脚'],
[59.6,270,0,0,.98,0,'up','pointR','L','两臂举过头顶，游离脚回近'],
[59.8,270,0,0,.98,0,'up','open','LR','高臂站姿保持到乐句重音'],
[60.0,270,0,0,.98,0,'ring','open','LR','肘部弯曲，两手从头顶向下绕'],
[60.2,270,0,0,.98,0,'gather','open','LR','两手落到面前/肩旁，后续独立下地舞句']
], '跳后回升、侧点、高举与屈肘收回，源时间独立于技巧腾空。');
stand('last-source-run-material','末串收脚起跑、加速与趋步前送',81.1,83.75,[
[81.1,0,0,0,.95,0,'low','close','LR','高臂造型释放后，脚位仍基本原地'],
[81.45,0,.02,0,.95,2,'back','pointL','R','第一脚向前送，手臂低位'],
[81.7,0,.12,0,.90,6,'runR','strideL','L','开始加速，异侧屈肘摆臂'],
[81.95,0,.32,0,.94,5,'runL','strideR','R','换腿推进，身体轻前倾'],
[82.2,0,.54,0,.91,7,'runR','strideL','L','前脚落地，另一腿向后折起'],
[82.45,0,.76,0,.94,5,'runL','strideR','R','继续加速；摆臂仍在胸部以下'],
[82.7,0,.98,0,.91,7,'runR','strideL','L','换脚前送，低幅异侧摆臂'],
[82.95,0,1.20,0,.94,5,'runL','strideR','R','最后加速步，双臂准备前摆'],
[83.18,0,1.40,0,.94,4,'front','strideL','L','双臂开始前送，准备趋步'],
[83.4,0,1.60,0,1.00,3,'front','liftR','','趋步离地，前臂从胸前继续向前'],
[83.6,0,1.75,0,.91,10,'front','close','R','趋步落脚，准备前腿跨出'],
[83.75,0,1.84,0,.83,23,'front','open','L','跨出前腿准备踺子；技巧由原库接手']
], '末串有明显的原位释放再起跑，时序独立编写，不复用前团预备。');
stand('last-landing-armline-material','末串落地伸膝、单臂上举与行进',86.4,88.9,[
[86.4,180,0,0,.76,24,'low','open','LR','空翻后前倾缓冲，手臂低侧后方'],
[86.65,180,0,0,.85,14,'back','open','LR','稳住落地，伸膝抬胸'],
[86.9,180,0,0,.94,0,'wide','close','R','胸部回正，双臂展开'],
[87.15,175,-.03,0,.97,-2,'raiseL','pointL','R','一臂从头侧高举，另一臂保持低位'],
[87.28,165,-.08,0,.97,0,'diagonal','pointL','R','另一臂从侧方外绕上举，前脚送出'],
[87.4,160,-.12,0,.98,0,'up','open','L','前脚落地，双臂向上延长'],
[87.65,140,-.24,0,.95,0,'wide','pointR','L','转向下一条行进路线，手臂外放'],
[87.9,115,-.37,0,.96,0,'low','open','R','低臂行进，另一脚开始回收'],
[88.2,90,-.52,0,.96,0,'low','pointL','R','小步前送，身体转向镜头方向'],
[88.5,90,-.69,0,.94,1,'runR','open','L','进入跳跃前连接步，不并入空翻'],
[88.9,90,-.88,0,.95,2,'runL','pointR','L','继续前行，为后续双屈腿后弓跳准备']
], '落地缓冲后逐渐回升，再经高臂造型走向末段跳跃；本素材不包含后弓跳。');
stand('late-link-steps-material','后弓跳后轻步、屈膝与高臂小弹跳',89.9,91.2,[
[89.9,180,0,0,.91,3,'wide','open','LR','前一跳落地后回收手臂，膝柔屈'],
[90.12,180,-.08,0,.95,0,'low','pointL','R','低臂向前走一步'],
[90.35,180,-.20,0,.97,0,'back','open','L','另一脚前置，手臂后扫'],
[90.55,180,-.28,0,.95,0,'back','close','LR','收脚准备轻弹，并非分腿难度'],
[90.65,180,-.29,0,.93,0,'low','close','LR','双手经体侧低位向前回收'],
[90.78,180,-.30,0,.91,0,'gather','open','R','交叉步屈膝，双臂胸前绕起'],
[91.0,180,-.32,0,.98,0,'up','close','LR','抬臂上提，腿部收近'],
[91.2,180,-.32,0,1.03,0,'low','close','','轻弹空中，双腿并近；无完整转体、无难度认定']
], '后弓跳退出后走步、收脚和轻弹；91秒小弹跳不按交换腿结环计分。');
stand('switch-ring-approach-material','轻弹落步与交换腿结环前连接跑步',91.2,92.55,[
[91.2,180,0,0,1.03,0,'low','close','','轻弹末端，双腿并近'],
[91.4,180,0,0,.96,0,'low','close','LR','双脚落地，手臂低位'],
[91.6,180,-.12,0,.94,2,'back','open','L','前脚落步，准备加快行进'],
[91.82,180,-.28,0,.92,3,'wide','strideR','R','交叉小跑，双臂向侧前送'],
[92.04,180,-.43,0,.94,2,'gather','strideL','L','下一步落地，手臂收近再打开'],
[92.22,180,-.55,0,.92,3,'low','open','R','游离腿向前经过，预备踢起'],
[92.4,180,-.58,0,.96,0,'front','highL','R','前摆腿与上摆手臂，准备交换腿起跳'],
[92.55,180,-.60,0,1.01,-5,'up','highL','R','单足推地附近，之后才进入交换腿结环腾空']
], '与92.6秒后真正的换腿结环分开，保留准备跑步与前摆腿。');
// New source-specific floor path. IK support intent is geometry, not measured force.
function floorAt(time,kind,h,lean,deg,hands,note,extra={}){
 let hip=[0,h,0],ends={},poles={},candidates=[];
 if(kind==='kneel'){
  const a=Math.sqrt(.25-(h-.05)**2);hip=[.4-a,h,0];for(const [s,z]of [['L',.12],['R',-.12]]){ends['foot'+s]=[-.102493781,.05,z];poles['knee'+s]=[.4,.05,z];}candidates=['kneeL','kneeR','footL','footR'];
 }else if(kind==='bridge'){
  ends={footL:[-.45,.05,.18],footR:[-.45,.05,-.18],handL:[.60,.05,.25],handR:[.60,.05,-.25]};poles={kneeL:[-.3,.5,.18],kneeR:[-.3,.5,-.18],elbowL:[.7,.3,.3],elbowR:[.7,.3,-.3]};candidates=['footL','footR','handL','handR'];
 }else if(kind==='side'){
  ends={footL:[.06,.05,1.06],footR:[.15,.05,-.34]};poles={kneeL:[.03,.20,.55],kneeR:[.15,.65,-.34]};candidates=['footL','footR'];
 }else if(kind==='sit'){
  ends={footL:[.68,.05,.24],footR:[.35,.05,-.40]};poles={kneeL:[.38,.46,.24],kneeR:[.20,.45,-.4]};candidates=['footL','footR'];
 }else{ends={footL:[.24,.05,.15],footR:[-.24,.05,-.15]};poles={kneeL:[.4,.5,.15],kneeR:[.1,.5,-.15]};candidates=['footL','footR'];}
 const rotation=F.rotation({lean:rad(lean)});for(const [i,s]of ['L','R'].entries()){if(!ends['hand'+s])ends['hand'+s]=R.math.add(hip,F.rotate(arms[hands][i],rotation));if(!poles['elbow'+s])poles['elbow'+s]=R.math.add(hip,[.3,.5,s==='L'?.55:-.55]);}
 for(const [k,v]of Object.entries(extra.ends||{}))ends[k]=v;for(const[k,v]of Object.entries(extra.poles||{}))poles[k]=v;if(extra.candidates)candidates=extra.candidates;
 const yaw=rad(deg),transform=v=>world(v,yaw,0,0);let pose;try{pose=F.make({hip:transform(hip),angles:{twist:yaw,lean:rad(lean)},ends:Object.fromEntries(Object.entries(ends).map(([k,v])=>[k,transform(v)])),poles:Object.fromEntries(Object.entries(poles).map(([k,v])=>[k,transform(v)]))});}catch(e){throw Error('D26 floor '+time+': '+e.message);}return{time,pose,candidates,note};
}
const fe=(...args)=>floorAt(...args);
finish('floor-entry-events-material','收臂转向、单手下地与侧坐转跪',60.2,63.2,[
fe(60.2,'stand',.98,0,270,'gather','双手在肩前屈肘，背向镜头'),
fe(60.5,'stand',.97,0,270,'waist','手臂向腰侧下放，脚位保持'),
fe(60.85,'stand',.95,0,270,'low','一手靠腰，另一臂低位经过'),
fe(60.95,'stand',.95,0,260,'diagonal','单臂经侧前方上绕，另一臂低位'),
fe(61.05,'stand',.96,0,250,'raiseL','身体开始转向，单臂向头侧上举'),
fe(61.3,'stand',.94,0,200,'diagonal','迈向侧前，单臂高举，另一臂低位'),
fe(61.55,'stand',.79,15,150,'back','前腿屈膝下沉，双臂向低侧后扫'),
fe(61.75,'stand',.36,40,110,'downOpen','低侧手开始接地，另一臂侧后展开',{ends:{handL:[.48,.05,.25]},candidates:['handL','footL','footR']}),
fe(61.95,'sit',.16,5,130,'wide','髋部降低转向侧坐，单手地面支撑',{ends:{handL:[-.24,.05,.4]},candidates:['handL','footL','footR']}),
fe(62.2,'sit',.10,-8,180,'low','侧坐后两腿屈收，一手在身后撑地',{ends:{handL:[-.24,.05,.4],footL:[.6,.15,.24]},candidates:['handL','footR']}),
fe(62.4,'sit',.10,-5,210,'low','双腿进一步收近，双手在髋侧后支撑',{ends:{handL:[-.23,.05,.4],handR:[-.23,.05,-.4],footL:[.48,.05,.24]},candidates:['handL','handR','footL','footR']}),
fe(62.6,'sit',.13,4,220,'low','双脚向身体一侧回收，为转跪让位',{ends:{handL:[-.15,.05,.4],handR:[-.12,.05,-.4],footL:[.35,.05,.24]},candidates:['handL','handR','footL','footR']}),
fe(62.8,'kneel',.30,8,200,'wide','转成跪坐，单手仍接近地面'),
fe(63.0,'kneel',.43,0,180,'wide','从跪坐起髋，两臂侧展'),
fe(63.05,'kneel',.46,0,180,'wide','起髋膝支点几何过渡（推断）'),
fe(63.1,'kneel',.49,0,180,'wide','继续起髋膝支点几何过渡（推断）'),
fe(63.15,'kneel',.51,0,180,'wide','高跪前膝支点几何过渡（推断）'),
fe(63.2,'kneel',.52,0,180,'wide','高跪抬胸，两臂展开；下一段处理后弯手撑')
], '从肩前手势到单臂高举，随后前膝下沉、单手落地、侧坐收腿转跪；按支撑事件细拆。');
finish('kneeling-backbend-events-material','跪姿后弯、双手支撑转侧与回跪',63.2,65.5,[
fe(63.2,'kneel',.52,0,180,'wide','高跪展开双臂'),
fe(63.5,'kneel',.53,0,180,'wide','跪姿高位向两侧延长手臂'),
fe(63.7,'kneel',.51,0,180,'low','双臂落向体侧，准备胸口后展'),
fe(63.9,'kneel',.50,20,180,'raiseL','一臂向上后方送出，开始后弯；刚性躯干仅作整体角度示意'),
fe(63.98,'kneel',.51,42,180,'wide','后弯落手弧线的几何过渡（推断）',{ends:{handL:[.85,.80,.25]},candidates:['kneeL','kneeR','footL','footR']}),
fe(64.05,'kneel',.52,65,180,'wide','单臂向地面伸落，另一臂仍展开',{ends:{handL:[.55,.05,.28]},candidates:['handL','footL','footR']}),
fe(64.2,'bridge',.70,120,180,'wide','两手地面承重，髋升高；腰背真实曲线本骨架不能表示'),
fe(64.38,'bridge',.81,155,180,'wide','双手双脚支撑的后弯高点，头胸向下'),
fe(64.53,'bridge',.81,155,180,'wide','保持双手支撑，准备把重心转到单手'),
fe(64.7,'bridge',.72,120,150,'wide','从桥形向侧面回转，单臂释放',{ends:{handR:[.55,1.05,-.32]},candidates:['handL','footL','footR']}),
fe(64.9,'stand',.48,58,160,'wide','单手支撑转身，髋下降，膝部向地面回收',{ends:{handL:[.52,.05,.3]},candidates:['handL','footL','footR']}),
fe(65.07,'kneel',.35,22,175,'downOpen','转回低跪，支撑手从地面离开'),
fe(65.25,'kneel',.32,0,180,'back','两腿整理为跪坐，双臂向后侧'),
fe(65.5,'kneel',.32,0,180,'back','跪坐保持，接既有65.5秒起髋素材')
], '明确单手→双手承重→转侧单手→回跪。整个后弯独立编写支撑与角度；刚性躯干不能复刻脊柱曲率，形态精度仍待提升。',{rigLimitations:['rigid-spine-backbend-shape-is-approximate']});
finish('low-turn-exit-events-material','蹲转后的高臂、侧坐收腿与起身',73.55,75.3,[
fe(73.55,'side',.28,0,90,'up','蹲转结束后仍在低侧弓步，双臂举起'),
fe(73.78,'side',.28,0,110,'wide','双臂下降，身体从前向侧转'),
fe(73.95,'side',.16,5,150,'wide','一手接近地面，髋部向侧坐降低',{ends:{handL:[-.18,.05,.42]},candidates:['handL','footL','footR']}),
fe(74.15,'sit',.10,-8,180,'low','侧坐单手支撑，一腿仍较伸展',{ends:{handL:[-.24,.05,.4]},candidates:['handL','footL','footR']}),
fe(74.4,'sit',.10,-5,140,'low','屈腿收脚并转回前方',{ends:{handL:[-.24,.05,.4],handR:[-.20,.05,-.4],footL:[.40,.05,.24]},candidates:['handL','handR','footL','footR']}),
fe(74.62,'kneel',.30,6,100,'low','低跪中把前脚放到身前，准备起身'),
fe(74.82,'stand',.54,8,90,'low','前脚承重起髋，后膝开始离地'),
fe(75.02,'stand',.78,5,90,'wide','伸膝站起，两臂从侧面上行'),
fe(75.3,'stand',.96,0,90,'up','恢复高臂行进，接既有75.3秒交叉步素材')
], '蹲转本体不在此素材里。退出仍保持低位，随后侧坐、收腿、前脚承重起身，不凭空由蹲转直接站起。');
finish('closing-hop-events-material','交换腿结环落地后的轻跳落跪',93.1,94.05,[
fe(93.1,'stand',.90,0,180,'low','前一难度跳跃落地，双膝柔屈'),
fe(93.32,'stand',.80,0,180,'front','继续下蹲，双臂从低位向前上摆'),
fe(93.5,'stand',1.00,0,180,'up','双脚推地的小跳，手臂高举；无完整转体或分腿难度'),
fe(93.68,'stand',1.08,0,180,'up','小跳顶点附近，身体保持伸长',{ends:{footL:[.18,.16,.15],footR:[-.18,.16,-.15]},candidates:[]}),
fe(93.84,'stand',.83,5,180,'up','屈膝下降，准备直接落跪'),
fe(94.05,'kneel',.48,20,180,'front','双膝到地，双臂前送，转入最后地面舞句')
], '与交换腿结环本体分开。落地后再次小跳并落跪，属于非计分地面衔接；中间髋高度和腿的收起为局部几何推断。');
finish('closing-floor-entry-events-material','跪地前俯、单手侧撑与侧坐回跪',94.05,95.4,[
fe(94.05,'kneel',.48,20,180,'front','双膝落地后身体前俯，手臂向前'),
fe(94.10,'kneel',.45,45,180,'front','前俯下降膝支点几何过渡（推断）'),
fe(94.15,'kneel',.40,70,180,'front','手臂接近地面的几何过渡（推断）',{ends:{handL:[.65,.15,.3],handR:[.65,.15,-.3]},candidates:['footL','footR']}),
fe(94.2,'kneel',.36,85,180,'front','双前臂/手接近地面，躯干前俯',{ends:{handL:[.65,.05,.3],handR:[.65,.05,-.3]},candidates:['footL','footR','handL','handR']}),
fe(94.38,'kneel',.32,80,170,'front','低跪前俯保持，随后转向侧面',{ends:{handL:[.60,.05,.3],handR:[.60,.05,-.3]},candidates:['footL','footR','handL','handR']}),
fe(94.58,'sit',.16,15,150,'wide','单手承重转为侧坐，另一臂侧后打开',{ends:{handL:[-.18,.05,.4]},candidates:['handL','footL','footR']}),
fe(94.78,'sit',.10,-5,180,'low','侧坐中一腿外伸，另一膝折起',{ends:{handL:[-.24,.05,.4]},candidates:['handL','footL','footR']}),
fe(95.0,'sit',.10,-5,190,'low','两腿收近，双手在髋侧后支持',{ends:{handL:[-.24,.05,.4],handR:[-.24,.05,-.4],footL:[.40,.05,.24]},candidates:['handL','handR','footL','footR']}),
fe(95.2,'kneel',.30,5,160,'low','收脚转为低跪，准备最终起髋'),
fe(95.4,'kneel',.34,0,140,'low','低跪整理完成，接既有95.4秒最终弓步素材')
], '先跪地前俯，再单手侧撑转侧坐收腿，最后回跪；与最后高臂弓步分开制作。');
const API={assets,observations,get(id,version=1){return copy(assets.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMaterialsD26=API;
})(typeof window==='object'?window:globalThis);
