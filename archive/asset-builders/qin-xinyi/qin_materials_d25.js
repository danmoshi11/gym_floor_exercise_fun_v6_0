/* D25 material work only. Local source-observed phrases, no full-floor placement,
   no retimed D23 sequence, no scoring or automatic replacement of older versions. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,F=node?require("../../../src/motion/floor_motion"):root.FloorMotion,R=node?require("../../../src/motion/motion_rig"):root.MotionRig,V=node?require("../../../src/motion/reference_motion_assets"):root.ReferenceMotionAssets;
const copy=R.copy,rad=d=>d*Math.PI/180,assets=[],observations=[];
// Small joint intents are shared; source sequences, steps, body angles and contacts are authored below.
const arms={low:[[-.08,.02,.38],[-.08,.02,-.38]],back:[[-.4,.25,.35],[-.4,.25,-.35]],wide:[[.02,.47,.88],[.02,.47,-.88]],up:[[.06,1.05,.28],[.06,1.05,-.28]],ring:[[.10,1.02,.32],[.10,1.02,-.32]],waist:[[.02,.13,.30],[.02,.13,-.30]],front:[[.55,.5,.28],[.55,.5,-.28]],gather:[[.37,.58,.26],[.37,.58,-.26]],raiseL:[[.04,1.03,.26],[.02,.15,-.3]],reachL:[[.56,.54,.26],[.01,.1,-.32]],faceL:[[.4,.81,.24],[.02,.12,-.34]],diagonal:[[.04,.94,.51],[.03,.17,-.67]],arc:[[.11,.89,.55],[-.3,.2,-.52]],openBent:[[.12,.65,.59],[.12,.65,-.59]],archOne:[[.05,.9,.30],[.02,.13,-.30]],archSweep:[[.40,.48,.52],[.02,.13,-.30]],crouchLine:[[.02,.50,.87],[.36,.83,-.18]],downOpen:[[.18,.02,.35],[.02,.60,-.82]],floorSupport:[[0,0,0],[0,0,0]]};
arms.lowReach=[[.45,.22,.28],[-.25,.1,-.30]];arms.highBent=[[.06,.98,.48],[.06,.98,-.48]];
const feet={close:[[.03,.05,.12],[.01,.05,-.12]],open:[[.24,.05,.18],[-.24,.05,-.18]],pointL:[[.42,.065,.13],[0,.05,-.13]],pointR:[[0,.05,.13],[.42,.065,-.13]],crossL:[[.26,.06,-.11],[0,.05,-.13]],liftL:[[.09,.34,.13],[0,.05,-.13]],liftR:[[0,.05,.13],[.09,.30,-.13]],backR:[[.13,.05,.13],[-.30,.07,-.13]]};
function world(v,yaw,x,z,height=0){return[x+v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),v[1]+height,z+v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)];}
function finish(id,name,start,end,frames,notes,extra={}){for(let i=0;i<frames.length;i++){const a=frames[i],b=frames[i+1];a.pose.contacts={};for(const k of a.candidates||[])if(a.pose.joints[k][1]<=.08&&(!b||R.math.norm(R.math.sub(a.pose.joints[k],b.pose.joints[k]))<.002))a.pose.contacts[k]=copy(a.pose.joints[k]);}
 const entries=frames.map(f=>({sourceTime:f.time,evidenceKind:/推断|几何过渡/.test(f.note)?'geometric-support-inference':'source-event-observation',observed:f.note,inferred:{root:copy(f.pose.joints.hip),orientation:copy(f.pose.orientation),supportCandidates:f.candidates||[],bodyFrameJoints:copy(f.pose.joints)},confidence:{timing:/推断|几何过渡/.test(f.note)?'interpolated-support-timing-not-new-video-observation':'manual-frame-review-about-0.1s',geometry:'local-15-joint-authored-not-metric-calibrated',anatomicalSides:'local-LR-labels-occlusion-not-professionally-identified',contacts:'point-contact-interpretation-no-toes-or-hand-surface'}}));
 const a={...F.create(),assetId:'ref_qin2025_'+id,assetVersion:1,name:'秦·素材细拆 '+name,duration:+(end-start).toFixed(4),frames:frames.map(f=>({time:+(f.time-start).toFixed(4),pose:copy(f.pose)})),source:'D25-source-event-local-material-study-not-complete-routine',provenance:{...V.source,start,end,reviewed:false,status:'source-observed-material-awaiting-human-fidelity-review',observed:notes,adaptation:'局部肢体与根轨迹的手工示意；无全场路线，无原版/专业审核声明。身体左右及遮挡支点仍可能推断。'},motionStudy:{schemaVersion:1,role:'decorative-reference',materialStage:'asset-first',rootSpace:'local-unplaced-material',metricDistanceMeasured:false,fullFloorPlacementAssigned:false,sourceFidelityApproved:false,intent:notes,observations:entries,...extra}};
 try{F.validate(a);}catch(e){for(let i=0;i<a.frames.length-1;i++)for(let j=1;j<32;j++)try{F.between(a.frames[i].pose,a.frames[i+1].pose,j/32);}catch(err){const aa=a.frames[i].pose,bb=a.frames[i+1].pose,t=j/32,sk=F.skeleton(R.math.mix(aa.joints.hip,bb.joints.hip,t),F.slerp(aa.orientation,bb.orientation,t));for(const [x,y,z,max] of F.limbs){const v=R.ik(sk.joints[x],sk.joints[y],sk.joints[z],aa.contacts[z]||R.math.mix(aa.joints[z],bb.joints[z],t),aa.contacts[y]||R.math.mix(aa.joints[y],bb.joints[y],t),max);sk.joints[y]=v.mid;sk.joints[z]=v.end;}throw Error(id+' '+(start+a.frames[i].time)+'→'+(start+a.frames[i+1].time)+' '+j+'/32: '+err.message+' '+JSON.stringify(Object.entries(sk.joints).filter(([k,v])=>v[1]<.02)));}throw Error(id+': '+e.message);}assets.push(a);observations.push(...entries);return a;}
function stand(id,name,start,end,rows,notes){let prior=[],anchors={};const frames=rows.map(([time,deg,x,z,h,lean,hands,foot,support,note])=>{const yaw=rad(deg),active=support.split('').map(s=>'foot'+s),ends={},poles={};for(const [i,s]of ['L','R'].entries()){const k='foot'+s,target=world(feet[foot][i],yaw,x,z);if(active.includes(k)){if(!prior.includes(k))anchors[k]=copy(target);ends[k]=copy(anchors[k]);}else ends[k]=target;ends['hand'+s]=R.math.add([x,h,z],F.rotate(arms[hands][i],F.rotation({twist:yaw,lean:rad(lean)})));poles['knee'+s]=world([.45,-.42,s==='L'?.15:-.15],yaw,x,z,h);poles['elbow'+s]=world([.22,.53,s==='L'?.47:-.47],yaw,x,z,h);}prior=active;let pose;try{pose=F.make({hip:[x,h,z],angles:{twist:yaw,lean:rad(lean)},ends,poles});}catch(e){throw Error(id+' at '+time+': '+e.message);}return{time,pose,candidates:active,note};});return finish(id,name,start,end,frames,notes);}
// 49.65–55.4: one-arm gestures, crossed steps and two distinct chest/arm accents.
stand('post720_arm-cross-material','单臂送出、交叉步与胸前后展',49.65,52.3,[
[49.65,180,0,0,.88,4,'low','close','LR','技巧落地后微屈膝，手臂仍在低位'],
[49.85,180,0,0,.94,0,'waist','close','LR','膝部伸直，双手回到腰附近'],
[50.05,178,0,0,.98,-2,'reachL','close','LR','画面朝外的一臂向前送出，另一臂屈肘靠腰'],
[50.25,178,0,0,.98,-4,'reachL','close','LR','单臂伸出保持，胸部轻微向上打开'],
[50.5,178,0,0,.98,-2,'reachL','close','LR','保持这一非对称手势，脚位基本不动'],
[50.75,180,0,0,.95,0,'low','close','R','伸出的手臂下落，准备迈步'],
[50.95,180,-.08,0,.95,2,'gather','pointL','R','前脚向左画面送出，手臂经身前收回'],
[51.1,180,-.18,0,.97,0,'faceL','crossL','R','交叉向前迈步，一手从面前上行'],
[51.25,180,-.25,0,.99,0,'raiseL','crossL','L','前脚承重，单臂越过头侧'],
[51.4,180,-.31,0,.97,-4,'raiseL','open','L','头侧抬臂，胸部开始上提'],
[51.55,180,-.38,0,.92,-13,'archOne','open','L','前膝柔屈，抬臂形成斜上方弧线'],
[51.7,180,-.43,0,.86,-21,'archOne','open','L','前后站距拉开，胸口向后上方打开'],
[51.85,180,-.44,0,.84,-25,'archSweep','open','L','后展接近峰值，一臂从头侧回落，另一手仍靠腰'],
[52.0,180,-.47,0,.88,-13,'low','liftR','L','后展回收，后脚轻收并向前经过'],
[52.15,175,-.52,0,.94,0,'gather','close','L','身体回正，手臂收近胸前'],
[52.3,165,-.56,0,.95,0,'gather','pointR','L','轻转向，迈出下一步，胸前收臂']
], '单臂送出及停顿→交叉迈步→抬臂后展→收腿回正。后展是胸身倾斜，不是全身后倒。');
stand('post720_point-ring-material','点步沉起、转背环臂与侧点',52.3,55.4,[
[52.3,165,-.56,0,.95,0,'gather','pointR','L','接续胸前收臂与前脚点送'],
[52.5,150,-.65,.03,.94,2,'front','crossL','R','交叉迈步，双手在胸前向下经过'],
[52.7,140,-.70,.05,.89,5,'waist','open','R','屈肘靠腰，前膝弯曲'],
[52.9,140,-.72,.05,.84,6,'waist','open','R','下沉附近，前后脚保持距离'],
[53.05,140,-.72,.05,.83,-7,'arc','open','R','单臂从头侧向斜前上方展开，胸口抬起'],
[53.2,150,-.73,.05,.86,-15,'diagonal','open','R','斜臂达到高点，身体带轻微后展'],
[53.35,165,-.75,.05,.92,-8,'diagonal','liftL','R','伸膝回升，后脚收起'],
[53.5,200,-.79,.05,.97,0,'up','close','R','迈步转向背面，两臂继续上举'],
[53.65,235,-.84,.05,.98,0,'up','open','L','双臂高V，转向背面并换承重'],
[53.85,255,-.87,.05,.98,0,'up','open','L','背向镜头的高臂造型，脚位略收'],
[54.0,270,-.87,.05,.98,0,'ring','close','L','双臂围至头顶，一脚准备向侧点送'],
[54.15,270,-.87,.05,.97,0,'ring','pointR','L','头顶环臂保持，侧向伸出游离脚'],
[54.3,270,-.87,.05,.96,0,'up','pointR','L','游离腿侧点达到外端，手臂重新拉长'],
[54.45,270,-.87,.05,.96,0,'wide','open','R','侧脚落地，双臂从高位向外下扫'],
[54.6,270,-.90,.05,.94,0,'low','open','R','双臂落至体侧，后脚开始回收'],
[54.8,260,-.92,.05,.94,1,'low','close','R','收脚转回侧身，准备前行'],
[55.0,235,-.94,.05,.94,2,'low','pointL','R','侧身向前点脚，手臂低位'],
[55.2,210,-1.03,.05,.96,0,'back','open','L','前脚承重，另一腿低位经过'],
[55.4,190,-1.10,.05,.97,0,'back','backR','L','一脚在后，双臂后侧，进入下一跳跃准备；本资产止于此']
], '屈肘点步下沉→一臂斜伸后展→转到背面双臂上举→头顶环臂侧点→收脚。后续跳转单独核对。');
function floorFrame(row){const {time,deg=90,x=0,z=0,h,lean=0,side=0,mode,hands='low',note}=row,yaw=rad(deg),orientation=F.rotation({twist:yaw,lean:rad(lean),side:rad(side)}),hip=world([x,h,z],yaw,0,0),baseHip=copy(hip),ends={},poles={};
 const body=(v,up=0)=>world([v[0]+x,v[1],v[2]+z],yaw,0,0,up);for(const [i,s]of ['L','R'].entries()){ends['hand'+s]=R.math.add(hip,F.rotate(row.handMix==null?arms[hands][i]:R.math.mix(arms[row.armFrom||'waist'][i],arms[row.armTo||'downOpen'][i],row.handMix),orientation));poles['elbow'+s]=body([.25,.5,s==='L'?.5:-.5],h);poles['knee'+s]=body([.4,-.35,s==='L'?.15:-.15],h);}
 let candidates=[];
 if(mode==='kneel'){const a=Math.sqrt(.5*.5-(h-.05)**2),hipX=.4-a;hip.splice(0,3,...body([hipX,h,0]));for(const [s,sign]of [['L',1],['R',-1]]){ends['foot'+s]=body([.4-Math.hypot(.05,.5),.05,.12*sign]);poles['knee'+s]=body([.4,.05,.12*sign]);}candidates=['kneeL','kneeR','footL','footR'];}
 else if(mode==='half'){const a=Math.sqrt(.25-(h-.05)**2),hipX=.4+a;hip.splice(0,3,...body([hipX,h,0]));ends.footL=body([hipX+.45,.05,.15]);ends.footR=body([.4-Math.hypot(.05,.5),.05,-.12]);poles.kneeL=body([hipX+.5,.65,.16]);poles.kneeR=body([.4,.05,-.12]);candidates=['kneeR','footL','footR'];}
 else if(mode==='knee-transfer'){const f=row.transfer,a=rad((row.transferStart??-19.948443)+((row.transferEnd??32.860117)-(row.transferStart??-19.948443))*f),hipX=.4+.5*Math.sin(a);hip.splice(0,3,...body([hipX,h,0]));ends.footR=body([.4-Math.hypot(.05,.5),.05,-.12]);ends.footL=body([(-.10249378)*(1-f)+(hipX+.45)*f,.05+.22*Math.sin(Math.PI*f),.12+.03*f]);poles.kneeR=body([.4,.05,-.12]);poles.kneeL=body([.4+(hipX+.1)*f,.05+.6*f,.12+.04*f]);candidates=['kneeR','footR'];}
 else if(mode==='bear'){ends.footL=world([1.12,.05,.15],yaw,0,z);ends.footR=world([-.10249,.05,-.12],yaw,0,z);ends.handL=world([1.25,.05,.25],yaw,0,z);poles.kneeL=world([1.25,.75,.15],yaw,0,z);poles.kneeR=world([.40,.75,-.12],yaw,0,z);candidates=['footL','footR','handL'];}
 else if(mode==='side'){ends.footL=body([0,.05,row.extension??1.085]);ends.footR=world(row.rightFoot||[.80,.05,-.25],yaw,0,z);poles.kneeL=body([.02,.20,.60]);poles.kneeR=R.math.add(ends.footR,[0,.6,0]);if(row.handDown)ends.handL=world([1.25,.05,.25],yaw,0,z);candidates=['footL','footR',...(row.handDown?['handL']:[])];}
 if(mode==='kneel'||mode==='half'||mode==='knee-transfer'){const delta=R.math.sub(hip,baseHip);for(const k of ['handL','handR'])ends[k]=R.math.add(ends[k],delta);for(const k of ['elbowL','elbowR'])poles[k]=R.math.add(poles[k],delta);}
 if(row.ends)for(const[k,v]of Object.entries(row.ends))ends[k]=body(v);
 let pose;try{pose=F.make({hip,orientation,ends,poles});}catch(e){throw Error('floor '+time+': '+e.message);}return{time,pose,candidates,note};}
// 65.5–71.7 ends BEFORE the low turning skill candidate, never labelled decorative turns.
const kneelRows=[
{time:65.5,deg:180,h:.34,mode:'kneel',hands:'back',note:'跪坐后跟附近，双臂从身后低位开始'},
{time:65.7,deg:180,h:.34,mode:'kneel',hands:'back',note:'跪坐保持，掌臂向后侧打开'},
{time:65.95,deg:180,h:.34,mode:'kneel',hands:'low',note:'两臂从后方落到体侧'},
{time:66.1,deg:180,h:.36,mode:'kneel',hands:'front',note:'从跪坐开始起髋，双臂向身前伸送'},
{time:66.25,deg:178,h:.43,mode:'kneel',hands:'wide',note:'膝部支撑，髋部抬高，双臂向两侧打开'},
{time:66.4,deg:170,h:.52,mode:'kneel',hands:'wide',note:'升为高跪姿，单臂平伸，另一臂向侧后方展开'},
{time:66.55,deg:150,h:.52,mode:'kneel',hands:'openBent',note:'高跪中转肩转髋，两臂开始屈肘'},
{time:66.7,deg:125,h:.52,mode:'kneel',hands:'waist',note:'向镜头转向，双手回到腰侧'},
{time:66.85,deg:100,h:.52,mode:'kneel',hands:'waist',note:'膝跪转向继续，身体逐渐朝向镜头'},
{time:67.0,deg:90,h:.52,mode:'kneel',hands:'waist',note:'正面高跪，双手靠腰停顿'},
{time:67.2,deg:90,h:.52,mode:'kneel',hands:'waist',note:'保持高跪与腰侧屈肘，不插入多余手势'},
...[1,2,3,4,5,6,7].map(i=>{const f=i/7,a=rad(-19.948443+52.80856*f);return{time:+(67.2+.3*f).toFixed(5),deg:90,h:.05+.5*Math.cos(a),mode:'knee-transfer',transfer:f,handMix:f,hands:'downOpen',note:i===7?'一脚向前踏出成为单膝跪，双臂分开；进入手撑侧伸':'单膝承重的前置几何过渡（推断支撑路径，非新增观察事件）'}})
];
finish('kneel-rise-waist-material','跪坐起髋、转向收腰',65.5,67.5,kneelRows.map(floorFrame),'跪坐→抬髋高跪→转向收腰→一脚前置。膝枢转时的实际接触面为推断。');
const sideRows=[
{time:67.5,deg:90,h:.47,mode:'half',hands:'downOpen',note:'单膝跪，一腿前置，一臂侧展'},
{time:67.65,deg:90,h:.44,lean:15,mode:'half',hands:'downOpen',note:'上身前倾，低侧手臂向地面下降'},
{time:67.8,deg:90,h:.39,lean:35,mode:'half',hands:'downOpen',note:'前倾加深，一手接近地板，另一臂侧展'},
{time:67.95,deg:90,h:.37,lean:50,mode:'half',hands:'downOpen',ends:{handL:[1.25,.05,.24]},note:'低侧手先触地，后膝准备离开地面'},
{time:68.1,deg:90,x:.78,h:.47,lean:67,mode:'bear',hands:'wide',note:'单手承重，另一臂保持侧展，膝部离地而臀髋升起'},
{time:68.25,deg:90,x:.65,h:.60,lean:75,mode:'bear',hands:'wide',note:'单手撑地折髋，另一臂侧展，游离腿准备从侧方伸出'},
{time:68.4,deg:90,x:.90,h:.52,lean:65,mode:'side',extension:.55,rightFoot:[.1,.20,-.18],handDown:true,hands:'wide',note:'一腿向侧方送出，另一腿屈曲承重，保留低侧手撑'},
{time:68.55,deg:90,x:.97,h:.42,lean:52,mode:'side',extension:.75,rightFoot:[.4,.15,-.20],handDown:true,hands:'wide',note:'侧腿继续伸长，髋部降低，远侧手臂向外展开'},
{time:68.7,deg:90,x:1.02,h:.34,lean:30,mode:'side',extension:.93,rightFoot:[.7,.07,-.23],handDown:true,hands:'wide',note:'重心下移到屈膝腿，侧腿逐渐贴近地面'},
{time:68.9,deg:90,x:1.05,h:.28,lean:8,mode:'side',extension:1.06,handDown:true,hands:'wide',note:'进入低侧弓步，伸展腿接近伸直，手仍在地面'},
{time:69.1,deg:90,x:1.05,h:.26,mode:'side',handDown:true,hands:'wide',note:'侧腿完全伸送，另一腿深屈，身体回到较直立'},
{time:69.3,deg:90,x:1.05,h:.26,mode:'side',handDown:true,hands:'wide',note:'低侧弓步稳定，侧展手臂保持'},
{time:69.5,deg:90,x:1.05,h:.26,mode:'side',handDown:true,hands:'wide',note:'同一低位姿态保持，不再替换为坐姿或桥形'},
{time:69.7,deg:90,x:1.05,h:.26,mode:'side',handDown:true,hands:'wide',note:'保留单手撑地与伸腿，准备双臂打开'}
];
finish('hand-support-side-extension-material','前置踏脚、手撑与低侧弓步',67.5,69.7,sideRows.map(floorFrame),'单膝前置→前倾单手撑→保持另一臂侧展的折髋承重→一腿侧伸、另一腿深屈→单手撑地稳定。');
const crouchRows=[
{time:69.7,deg:90,x:1.05,h:.26,mode:'side',handDown:true,hands:'wide',note:'低侧弓步，一手撑地，另一臂外展'},
{time:69.9,deg:90,x:1.05,h:.26,mode:'side',hands:'wide',note:'撑地手释放并抬向两侧，保持同一低位'},
{time:70.1,deg:90,x:1.05,h:.26,mode:'side',hands:'wide',note:'双臂打开，伸展腿仍在地面附近'},
{time:70.25,deg:90,x:1.05,h:.26,mode:'side',hands:'crouchLine',note:'一臂平伸，另一手屈肘靠近面前'},
{time:70.45,deg:90,x:1.05,h:.26,mode:'side',hands:'crouchLine',note:'维持低蹲定势与面前收手，重心不升为站立'},
{time:70.75,deg:90,x:1.05,h:.26,mode:'side',hands:'crouchLine',note:'低位保持，手腕细节未建模，不添加额外摆动'},
{time:71.05,deg:90,x:1.05,h:.26,mode:'side',hands:'crouchLine',note:'转体前的低位准备仍保持'},
{time:71.25,deg:90,x:1.05,h:.26,mode:'side',hands:'front',note:'面前手臂向外送出，为旋转准备调整臂位'},
{time:71.45,deg:90,x:1.05,h:.27,mode:'side',hands:'gather',note:'双臂经过身前收合，重心转向单腿'},
{time:71.7,deg:90,x:1.05,h:.29,mode:'side',hands:'front',note:'转体启动前，本资产结束；后续旋转属于单独技巧候选'}
];
finish('low-crouch-arm-preparation-material','低侧弓步展臂与转前收臂',69.7,71.7,crouchRows.map(floorFrame),'持续低蹲、伸腿与臂位变化；71.7秒后低位旋转必须单独辨认是否蹲转技巧，不作为非计分舞句。',{followingEvent:'unresolved-low-turn-technical-candidate'});
stand('rise-cross-step-material','高臂交叉步、展臂转向与沉膝',75.3,78.5,[
[75.3,90,0,0,.96,0,'up','crossL','R','起身后的第一步，双臂向头顶延长'],
[75.5,90,0,0,.99,0,'up','liftL','R','一腿向前抬起，手臂继续高举'],
[75.65,100,-.05,0,.95,-5,'up','pointL','R','游离脚向前点送，头胸上提'],
[75.8,120,-.12,0,.94,-9,'front','open','L','迈步后胸部打开，手臂开始从高位下扫'],
[75.95,140,-.22,0,.89,0,'low','liftR','L','屈膝接步，双臂回落到身后低位'],
[76.1,160,-.30,0,.92,1,'back','pointR','L','后脚经过并向前送出，身体逐渐转向'],
[76.3,180,-.40,0,.97,0,'wide','open','R','前脚承重，双臂打开成横向线条'],
[76.45,175,-.48,0,.96,0,'wide','pointL','R','另一脚继续低位迈出，双臂外展'],
[76.6,160,-.55,0,.98,0,'wide','crossL','L','交叉落步，肩髋向侧面转开'],
[76.8,160,-.61,0,.97,0,'gather','liftR','L','手臂从两侧收至胸前，游离腿屈起'],
[77.0,180,-.72,0,.96,0,'gather','pointR','L','向下一站位迈步，屈肘靠近胸前'],
[77.2,200,-.82,0,.97,0,'waist','open','R','转向背面，双手回到腰侧'],
[77.4,225,-.94,0,.94,2,'low','pointL','R','背向的低位步伐，准备屈膝停顿'],
[77.6,245,-1.03,0,.87,3,'front','close','L','收脚屈膝，两手从身前经过'],
[77.8,260,-1.08,0,.83,2,'gather','close','L','下沉中屈肘收臂，保持原站位'],
[78.0,270,-1.10,0,.80,0,'front','open','LR','角区低位沉膝，手臂在身前伸送'],
[78.2,270,-1.10,0,.78,0,'front','open','LR','低位停顿，不添加额外弹跳'],
[78.35,270,-1.10,0,.81,0,'gather','close','R','重心开始回升，游离脚收近'],
[78.5,270,-1.10,0,.86,0,'lowReach','liftL','R','一脚抬起，单臂向斜前低位送出后开始下落，接后屈腿回收']
], '起身后的高臂抬腿点步→交叉步→展臂转向→收臂与低位沉膝。全场角区未标定，这里只保存局部步伐。');
feet.backLiftL=[[-.28,.32,.12],[0,.05,-.12]];
stand('corner-back-leg-set-material','屈腿后摆、收脚与高臂定势',78.5,81.1,[
[78.5,270,-1.10,0,.86,0,'lowReach','liftL','R','接续收脚与单臂斜前下扫，不添加头顶抬臂'],
[78.65,270,-1.10,0,.90,0,'low','liftL','R','抬起的腿屈膝回收，双臂经低位向后扫'],
[78.73,270,-1.10,0,.92,0,'back','liftL','R','手臂沿体侧向下经过，游离腿向后回收'],
[78.8,270,-1.10,0,.94,0,'back','backLiftL','R','游离小腿向后摆，双臂向后下方伸出'],
[78.95,270,-1.10,0,.98,-3,'back','backLiftL','R','后屈腿达到峰值附近，身体拉高'],
[79.1,270,-1.10,0,.96,0,'low','pointL','R','游离腿回落，双臂从身后回到体侧'],
[79.25,270,-1.10,0,.98,0,'low','close','LR','双脚收近站定，手臂低位'],
[79.4,270,-1.10,0,.98,0,'gather','close','LR','双臂屈肘从身前向肩侧绕起'],
[79.55,270,-1.10,0,.98,0,'highBent','close','LR','两上臂抬起、肘弯曲，手指造型不建模'],
[79.7,270,-1.10,0,.98,0,'highBent','close','LR','高位屈肘定势形成，脚位保持'],
[80.0,270,-1.10,0,.98,0,'highBent','close','LR','定势保持，避免凭空增加晃臂或踏步'],
[80.3,270,-1.10,0,.98,0,'highBent','close','LR','相同造型继续保持，等待下一音乐句'],
[80.6,270,-1.10,0,.98,0,'highBent','close','LR','高位手臂最后保持阶段'],
[80.8,270,-1.10,0,.96,0,'front','close','R','手臂开始下扫，身体准备向前迈步'],
[80.95,270,-1.10,0,.94,1,'low','pointL','R','前脚迈出，进入助跑预备'],
[81.1,270,-1.13,0,.94,2,'low','pointL','R','第一步过渡开始；末串助跑另建素材，不复用前团准备']
], '单腿屈膝后摆→收腿站定→双臂高位屈肘定势→原位保持→放臂准备助跑。');
arms.final=[[.44,.64,.25],[.03,1.0,-.35]];
const finalRows=[
{time:95.4,deg:140,h:.34,mode:'kneel',hands:'low',note:'从侧坐整理腿位进入跪坐；前面坐转另行整理'},
{time:95.475,deg:140,h:.38,mode:'kneel',hands:'front',note:'跪坐起髋的支撑几何过渡（推断），双臂从身前经过'},
{time:95.55,deg:140,h:.42,mode:'kneel',hands:'wide',note:'起髋同时双臂由低位向斜上方打开'},
{time:95.6,deg:140,h:.46,mode:'kneel',hands:'wide',note:'保持膝支撑向高跪过渡（推断几何帧）'},
{time:95.65,deg:140,h:.495,mode:'kneel',hands:'up',note:'膝支撑继续起髋（推断几何帧），双臂向上延长'},
{time:95.7,deg:140,h:.52,mode:'kneel',hands:'up',note:'升为高跪，双臂高举，准备迈出前脚'},
{time:95.85,deg:140,h:.52,mode:'kneel',hands:'up',note:'高跪伸臂，前腿开始离开跪坐位置'},
...[1,2,3,4,5,6,7,8,9].map(i=>{const f=i/9,a=rad(-19.948443+(53.130102+19.948443)*f);return{time:+(95.85+.4*f).toFixed(5),deg:140,h:.05+.5*Math.cos(a),mode:'knee-transfer',transfer:f,transferStart:-19.948443,transferEnd:53.130102,handMix:f,armFrom:'up',armTo:'final',note:i===9?'前脚落定，后膝地面承重，双臂进入一高一前的最终造型':'跪起至低弓步的膝支撑几何过渡（推断，不计为新增观察事件）'}}),
{time:96.45,deg:140,h:.35,mode:'half',hands:'final',note:'前膝屈曲、后膝跪地，一臂高举一臂屈肘在身前'},
{time:96.75,deg:140,h:.35,mode:'half',hands:'final',note:'最终低位弓步手势保持，不附加多余摆动'},
{time:97.15,deg:140,h:.35,mode:'half',hands:'final',note:'最终造型保持末端；随后放臂离开造型不算收尾舞句'}
];
finish('final-kneeling-lunge-material','跪起伸臂与低弓步定势',95.4,97.15,finalRows.map(floorFrame),'低位跪坐起髋→双臂高举→一脚前置、后膝撑地→一高一前手臂定势并保持；97.2秒后出姿另记。');

const API={assets,observations,get(id,version=1){return copy(assets.find(a=>a.assetId===id&&a.assetVersion===version)||null);}};if(node)module.exports=API;else root.QinMaterialsD25=API;
})(typeof window==='object'?window:globalThis);
