/* Original procedural choreography studies. Style references are not motion capture. */
(function(root){
 'use strict';
 const D7=typeof module==='object'&&module.exports?require('./choreography_studies.js'):root.ChoreographyStudies;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},TAU=Math.PI*2;
 const references=Object.freeze([
  {id:'chiles2024',title:'Jordan Chiles · Paris 2024：流行编舞与肩部节奏的资料参考',url:'https://www.nbcolympics.com/news/songs-you-might-recognize-while-watching-gymnastics-2024-paris-olympics',scope:'音乐与风格报道，未逐帧提取动作'},
  {id:'chilesShoulders',title:'Jordan Chiles · 肩部与造型编舞报道',url:'https://time.com/7004772/jordan-chiles-beyonce-olympics-floor-routine/',scope:'肩部节奏作为设计启发；非原舞句复刻'},
  {id:'hernandez2016',title:'Laurie Hernandez · 2016 Pacific Rim 官方比赛视频参考',url:'https://www.youtube.com/watch?v=khvYcQvLS48',scope:'比赛资料入口，未逐帧提取动作'},
  {id:'carey2024',title:'Jade Carey · Paris 2024：摇滚风格与收尾造型报道',url:'https://www.nbcolympics.com/news/songs-you-might-recognize-while-watching-gymnastics-2024-paris-olympics',scope:'收尾造型与风格启发，非原姿态复刻'}
 ]);
 const definitions=[
  ['choreo.dance.01','流光展臂','舞蹈','原地','arm-circle','stand','stand',true,4,'舒展','手臂绕环、侧展与收回，位置保持不变。',[]],
  ['choreo.dance.02','肩胸律动','舞蹈','原地','shoulder-pulse','stand','stand',true,4,'节奏','肩部交替和胸躯起伏；自制风格练习。',['chiles2024','chilesShoulders']],
  ['choreo.dance.11','环步花径','舞蹈','局部','circle','stand','stand',true,4,'流动','在锚点附近绕一小圈，再回到起点。',[]],
  ['choreo.dance.17','低处花开','舞蹈','地面','kneel-arms','kneel','kneel',true,4,'舒展','跪姿向两侧展开手臂，保持地面接触。',[]],
  ['choreo.dance.25','落羽单膝','舞蹈','原地','kneel-down','stand','kneel',false,2,'高低变化','由站姿缓降至单膝，结束时保持低位。',[]],
  ['choreo.dance.26','迎光起身','舞蹈','原地','kneel-up','kneel','stand',false,2,'高低变化','由单膝抬起重心，以站姿收势。',[]],
  ['choreo.travel.01','自然行步','走步','沿线','walk','stand','stand',true,2,'自然','沿路线交替迈步与摆臂。',[]],
  ['choreo.travel.05','足尖轻行','走步','沿线','ballet','stand','stand',true,3,'轻盈','小步提踵行进，手臂保持圆弧。',[]],
  ['choreo.travel.08','旋身续步','走步','沿线','walk-turn','stand','stand',false,4,'旋转','先行进，触地分步转一圈，再继续行进。',[]],
  ['choreo.travel.12','鹿感轻步','走步','沿线','deer','stand','stand',true,3,'轻盈','带轻弹和屈膝的步伐；不是计分鹿跳。',['hernandez2016']],
  ['choreo.travel.14','交织侧步','走步','沿线','cross','stand','stand',true,3,'节奏','侧对路线交叉换步，配合手臂展开。',[]],
  ['choreo.dance.19','坐姿涟漪','舞蹈','地面','seated-wave','sit','sit',true,4,'地面流动','保持坐姿，用胸躯与手臂画出柔和波纹。',[]],
  ['choreo.dance.24','仰卧舒展','舞蹈','地面','supine-wave','lie','lie',true,4,'地面舒展','仰卧展开双臂，交替屈伸膝部。',[]],
  ['choreo.dance.27','落膝入坐','舞蹈','地面','kneel-sit','kneel','sit',false,3,'姿态连接','由单膝低位收腿进入坐姿。',[]],
  ['choreo.dance.28','收坐回膝','舞蹈','地面','sit-kneel','sit','kneel',false,3,'姿态连接','收坐回到单膝低位，可接迎光起身。',[]],
  ['choreo.bridge.sit-lie','倚坐后卧','舞蹈','地面','sit-lie','sit','lie',false,3,'姿态连接','由坐姿向后舒展，落至仰卧。',[]],
  ['choreo.bridge.lie-sit','收卧起坐','舞蹈','地面','lie-sit','lie','sit',false,3,'姿态连接','由仰卧收身回坐，可继续接回膝舞句。',[]],
  ['choreo.travel.04','回望退步','走步','沿线','backward','stand','stand',true,3,'后退','背向行进方向，交替后退并回望。',[]],
  ['choreo.travel.13','横移并步','走步','沿线','side-close','stand','stand',true,3,'侧向','侧对路线，交替开步、并拢，再开步。',[]],
  ['choreo.travel.18','双点停拍','走步','沿线','step-pause','stand','stand',true,4,'节奏','连续两次换步后停住，形成清楚的停拍。',[]],
  ['choreo.travel.21','低位弓行','走步','沿线','low-walk','stand','stand',true,4,'高低变化','下沉重心后屈膝行进，结束时回到站立高度。',[]],
  ['choreo.travel.26','交步半转','走步','沿线','half-turn','stand','stand',false,4,'转向','交叉换步的同时转半圈，出口背向起始朝向。',[]],
  ['choreo.travel.32','侧行回身','走步','沿线','side-finish','stand','stand',false,4,'收尾','先侧行，再转回行进方向，展开手臂收势。',[]],
  ['choreo.dance.22','侧卧延伸','舞蹈','地面','side-wave','side','side',true,4,'地面舒展','侧卧支撑，舒展上侧手臂与腿部。',[]],
  ['choreo.dance.23','俯卧展胸','舞蹈','地面','prone-wave','prone','prone',true,4,'地面舒展','俯卧低位，胸躯轻起伏并交替伸腿。',[]],
  ['choreo.bridge.lie-side','仰侧轻转','舞蹈','地面','lie-side','lie','side',false,3,'姿态连接','从仰卧转接到侧卧基准姿态。',[]],
  ['choreo.bridge.side-lie','侧仰回接','舞蹈','地面','side-lie','side','lie',false,3,'姿态连接','由侧卧回接仰卧，可接收卧起坐。',[]],
  ['choreo.bridge.side-prone','侧伏转接','舞蹈','地面','side-prone','side','prone',false,3,'姿态连接','由侧卧转接俯卧低位。',[]],
  ['choreo.bridge.prone-side','伏侧回接','舞蹈','地面','prone-side','prone','side',false,3,'姿态连接','由俯卧回接侧卧低位。',[]],
  ['choreo.dance.03','对角摘星','舞蹈','原地','diagonal-reach','stand','stand',true,4,'交替伸展','左右手轮流沿对角线向上伸展，配合轻微侧移重心。',[]],
  ['choreo.dance.04','胸前合拍','舞蹈','原地','clap-open','stand','stand',true,4,'节奏','胸前合掌、打开双臂，再回到自然站姿；非计分技巧。',[]],
  ['choreo.dance.05','侧弧听风','舞蹈','原地','side-arc','stand','stand',true,4,'侧屈','左右交替侧屈，外侧手臂画弧，双脚保持锚点。',[]],
  ['choreo.dance.06','卷躯舒展','舞蹈','原地','torso-unroll','stand','stand',true,4,'躯干波浪','屈膝收胸后逐步抬胸展臂，以站姿收回。',[]],
  ['choreo.bridge.kneel-prone','扶膝伏地','舞蹈','地面','kneel-prone','kneel','prone',false,3,'姿态连接','单膝低位经手部下撑，进入俯卧；接触过程为简化示意。',[]],
  ['choreo.bridge.prone-kneel','撑地回膝','舞蹈','地面','prone-kneel','prone','kneel',false,3,'姿态连接','从俯卧收膝撑起，回到单膝基准姿态。',[]],
  ['choreo.travel.02','并步轻逐','走步','沿线','gallop','stand','stand',true,3,'追步','领脚前伸、后脚跟并，以两次不对称步相交替的追步示意。',[]],
  ['choreo.travel.03','踵尖点行','走步','沿线','heel-toe','stand','stand',true,4,'脚步节奏','交替前伸脚跟、收回足尖点地，配合手臂摆动。',[]],
  ['choreo.travel.30','定格收势','走步','沿线','settle','stand','stand',false,2,'造型','渐慢停住，以侧展手臂结束。',['carey2024']]
 ];
 definitions.push(...D7.definitions);
 const assets=Object.freeze(Object.fromEntries(definitions.map(([id,name,family,mode,pattern,entry,exit,loop,duration,style,description,sourceIds])=>[id,Object.freeze({id,...(D7.ids.has(id)?{addedIn:'D7'}:{}),version:1,name,family,mode,pattern,entry,exit,loop,duration,style,description,sourceIds:Object.freeze(sourceIds),kind:'choreography',status:'procedural-study',credit:'本项目原创参数化示意；非运动员原版动作',radius:mode==='局部'?.45:0})])));
 const get=(id,version=1)=>version===1&&Object.hasOwn(assets,id)?assets[id]:null;
 function body(state){
  const {pattern,phase:u,cycles=1,amplitude=1,mirror=false}=state,cycle=u*cycles,angle=cycle*TAU,swing=Math.sin(angle),envelope=Math.sin(Math.PI*u),j={hip:[0,.89,0],neck:[0,1.37,0],head:[0,1.62,0]};
  const leg=(side,hip,knee,ankle)=>{const k=side<0?'L':'R';j['hip'+k]=hip;j['knee'+k]=knee;j['foot'+k]=ankle;};
  const limb=(side,raise,forward=0)=>{const k=side<0?'L':'R',shoulder=[0,1.30,side*.2],a=raise*amplitude;j['shoulder'+k]=shoulder;j['elbow'+k]=[forward,1.30-Math.cos(a)*.29,side*(.2+Math.sin(a)*.29)];j['hand'+k]=[forward*1.6,1.30-Math.cos(a)*.56,side*(.2+Math.sin(a)*.56)];};
  const travelling=['walk','ballet','walk-turn','deer','cross','settle','circle','backward','side-close','step-pause','low-walk','half-turn','side-finish'].includes(pattern);
  let facingOffset=pattern==='cross'?Math.PI/2:0;
  if(pattern==='walk-turn')facingOffset=TAU*smooth((u-.28)/.44);
  const stride=pattern==='ballet'?.16:pattern==='deer'?.3:pattern==='cross'?.23:.28;
  for(const side of [-1,1]){
   const a=angle+(side>0?Math.PI:0),s=Math.sin(a),lift=travelling?Math.max(0,s)*.12*(pattern==='deer'?1.8:1):0,x=travelling?Math.cos(a)*stride:0;
   leg(side,[0,.89,side*.11],[x*.45,.46+lift*.4,side*.11],[x,.025+lift,side*.11]);
   limb(side,travelling?(pattern==='ballet'?1.35:pattern==='cross'?1.5:.35):.25,travelling?-.18*Math.cos(a):0);
  }
  if(pattern==='arm-circle')for(const side of [-1,1])limb(side,1.55-1.3*Math.cos(angle),.12*swing);
  if(pattern==='shoulder-pulse'){
   const lean=.08*swing*amplitude;j.neck[2]+=lean;j.head[2]+=lean*1.4;j.neck[0]+=.06*Math.sin(angle*2)*amplitude;
   for(const side of [-1,1]){limb(side,1.15+.45*Math.sin(angle+side*.8),.16);for(const joint of ['shoulder','elbow','hand'])j[joint+(side<0?'L':'R')][1]+=.045*Math.sin(angle*2+side)*amplitude;}
  }
  if(pattern==='deer'){const h=.07*(1-Math.cos(angle*2));for(const p of Object.values(j))p[1]+=h;}
  if(pattern==='ballet')for(const side of [-1,1])j['foot'+(side<0?'L':'R')][1]+=.045;
  if(pattern==='cross')for(const side of [-1,1])j['foot'+(side<0?'L':'R')][2]+=.16*Math.sin(angle+side*Math.PI/2);
  if(['kneel-arms','kneel-down','kneel-up'].includes(pattern)){
   const f=pattern==='kneel-arms'?1:pattern==='kneel-down'?smooth(u):1-smooth(u);
   j.hip[1]-=.38*f;j.neck[1]-=.38*f;j.head[1]-=.38*f;
   for(const side of [-1,1]){const k=side<0?'L':'R';j['hip'+k][1]-=.38*f;
    const lowKnee=side<0?[.25,.30,-.11]:[-.22,.055,.11],lowFoot=side<0?[.53,.025,-.11]:[-.57,.025,.11];
    for(let i=0;i<3;i++){j['knee'+k][i]+=(lowKnee[i]-j['knee'+k][i])*f;j['foot'+k][i]+=(lowFoot[i]-j['foot'+k][i])*f;}
    limb(side,pattern==='kneel-arms'?1.6+.9*Math.sin(angle):.4+1.4*envelope);
    for(const a of ['shoulder','elbow','hand'])j[a+k][1]-=.38*f;
   }
  }
  if(pattern==='settle'){
   const f=smooth(u);for(const side of [-1,1]){const k=side<0?'L':'R';j['foot'+k][0]*=1-f;j['knee'+k][0]*=1-f;limb(side,.4+1.3*f,.12*(1-f));}
  }
  if(['seated-wave','supine-wave','kneel-sit','sit-kneel','sit-lie','lie-sit'].includes(pattern)){
   const transitions={'kneel-sit':['kneel','sit'],'sit-kneel':['sit','kneel'],'sit-lie':['sit','lie'],'lie-sit':['lie','sit']};
   if(transitions[pattern]){const [from,to]=transitions[pattern],a=groundPose(from),b=groundPose(to),f=smooth(u);for(const k of Object.keys(j))j[k]=a[k].map((v,i)=>v+(b[k][i]-v)*f);}
   else {Object.assign(j,groundPose(pattern==='seated-wave'?'sit':'lie'));
    if(pattern==='seated-wave'){for(const k of ['neck','head']){j[k][0]+=.06*swing*amplitude;j[k][2]+=.05*Math.sin(angle*2)*amplitude;}
     for(const side of [-1,1]){const k=side<0?'L':'R';j['hand'+k][1]+=.22*(1-Math.cos(angle))*amplitude;j['hand'+k][2]+=.12*swing*side*amplitude;j['elbow'+k][1]+=.10*(1-Math.cos(angle))*amplitude;}}
    else {for(const side of [-1,1]){const k=side<0?'L':'R',f=Math.max(0,side<0?swing:-swing)**2;j['knee'+k][1]+=.17*f*amplitude;j['hand'+k][1]+=.18*(1-Math.cos(angle))*amplitude;j['elbow'+k][1]+=.08*(1-Math.cos(angle))*amplitude;}}
   }
  }
  if(pattern==='backward'){facingOffset=Math.PI;for(const k of ['L','R']){j['foot'+k][0]*=-1;j['knee'+k][0]*=-1;}j.head[2]+=.05*Math.sin(angle);}
  if(pattern==='side-close'){
   facingOffset=Math.PI/2;const step=(1-Math.cos(angle))/2;
   for(const side of [-1,1]){const k=side<0?'L':'R';j['foot'+k]=[0,.025+.045*Math.max(0,Math.sin(angle+side*Math.PI/2)),side*(.11+.25*step)];j['knee'+k]=[.03,.46,side*(.11+.10*step)];limb(side,1.25,.06);}
  }
  if(pattern==='step-pause'){
   const f=cycle-Math.floor(cycle),a=f<.55?f/.55*TAU:TAU;
   for(const side of [-1,1]){const k=side<0?'L':'R',phase=a+(side>0?Math.PI:0);j['foot'+k]=[.22*Math.cos(phase),.025+.10*Math.max(0,Math.sin(phase)),side*.11];j['knee'+k]=[.10*Math.cos(phase),.46,side*.11];limb(side,.55,-.15*Math.cos(phase));}
  }
  if(pattern==='low-walk'){
   const down=.19*Math.sin(Math.PI*u)**2;for(const [k,v]of Object.entries(j))if(!k.startsWith('foot'))v[1]-=down*(k.startsWith('knee')?.5:1);
   for(const side of [-1,1])limb(side,.9,.10);for(const k of ['L','R'])for(const part of ['shoulder','elbow','hand'])j[part+k][1]-=down;
  }
  if(pattern==='half-turn'){facingOffset=Math.PI*smooth((u-.15)/.7);for(const side of [-1,1]){const k=side<0?'L':'R';j['foot'+k][2]+=.11*Math.sin(angle+side);limb(side,1.3,.08);}}
  if(pattern==='side-finish'){const f=smooth((u-.45)/.55);facingOffset=Math.PI/2*(1-f);for(const side of [-1,1]){const k=side<0?'L':'R';j['foot'+k][0]*=1-f;j['knee'+k][0]*=1-f;limb(side,1.1+.8*f,.05);}}
  if(['side-wave','prone-wave','lie-side','side-lie','side-prone','prone-side'].includes(pattern)){
   const transitions={'lie-side':['lie','side'],'side-lie':['side','lie'],'side-prone':['side','prone'],'prone-side':['prone','side']};
   if(transitions[pattern]){const [from,to]=transitions[pattern],a=groundPose(from),b=groundPose(to),f=smooth(u);for(const k of Object.keys(j))j[k]=a[k].map((v,i)=>v+(b[k][i]-v)*f);}
   else {Object.assign(j,groundPose(pattern==='side-wave'?'side':'prone'));const wave=(1-Math.cos(angle))/2;
    if(pattern==='side-wave'){j.handR[1]+=.18*wave*amplitude;j.handR[0]-=.12*swing*amplitude;j.elbowR[1]+=.08*wave*amplitude;j.footR[1]+=.10*wave*amplitude;j.kneeR[1]+=.06*wave*amplitude;}
    else {j.neck[1]+=.09*wave*amplitude;j.head[1]+=.12*wave*amplitude;for(const side of [-1,1]){const k=side<0?'L':'R',f=Math.max(0,side<0?swing:-swing)**2;j['foot'+k][1]+=.13*f*amplitude;j['knee'+k][1]+=.06*f*amplitude;}}
   }
  }
  // D6 phrases use their own movement patterns. Existing v1 patterns are unchanged.
  if(['diagonal-reach','clap-open','side-arc','torso-unroll'].includes(pattern)){
   const neutral=body({pattern:'neutral',phase:0,cycles:1,amplitude:1}).joints;
   Object.assign(j,neutral);
   const wave=(1-Math.cos(angle))/2,beat=Math.sin(angle),amp=amplitude;
   if(pattern==='diagonal-reach'){
    const lean=.06*beat*amp;for(const part of ['neck','head'])j[part][2]+=lean;
    for(const side of [-1,1]){const k=side<0?'L':'R',f=wave*(.5+side*beat*.5);j['elbow'+k][1]+=.52*f*amp;j['hand'+k][1]+=.98*f*amp;j['hand'+k][2]+=.20*side*f*amp;}
   }
   if(pattern==='clap-open'){
    for(const side of [-1,1]){const k=side<0?'L':'R',f=wave;j['elbow'+k]=neutral['elbow'+k].map((v,i)=>v+([.28,1.10,side*.10][i]-v)*f*amp);j['hand'+k]=neutral['hand'+k].map((v,i)=>v+([.40,1.23,side*.015][i]-v)*f*amp);}
   }
   if(pattern==='side-arc'){
    const lean=.30*beat*wave*amp;for(const part of ['neck','head'])j[part][2]+=lean*(part==='head'?1.5:1);
    for(const side of [-1,1]){const k=side<0?'L':'R',f=wave*(.6+.4*side*beat);limb(side,.25/amp+2.5*f,.04*f);j['hand'+k][2]+=lean;j['elbow'+k][2]+=lean*.6;}
   }
   if(pattern==='torso-unroll'){
    const f=wave*amp;for(const [key,v]of Object.entries(j))if(!key.startsWith('foot'))v[1]-=.16*f*(key.startsWith('knee')?.5:1);
    j.neck[0]+=.16*f;j.head[0]+=.25*f;
    for(const side of [-1,1]){const k=side<0?'L':'R';j['elbow'+k][0]+=.12*f;j['hand'+k][0]+=.15*f;j['hand'+k][1]+=.48*f*(1+beat*.5);}
   }
  }
  if(['kneel-prone','prone-kneel'].includes(pattern)){
   const a=groundPose(pattern==='kneel-prone'?'kneel':'prone'),b=groundPose(pattern==='kneel-prone'?'prone':'kneel'),f=smooth(u);
   for(const key of Object.keys(j))j[key]=a[key].map((v,i)=>v+(b[key][i]-v)*f);
   // Mid-phrase palms descend toward the mat; endpoints exactly match canonical poses.
   const contact=Math.sin(Math.PI*u)**2;
   for(const k of ['L','R'])j['hand'+k][1]+=(.035-j['hand'+k][1])*contact;
  }
  if(['gallop','heel-toe'].includes(pattern)){
   for(const side of [-1,1]){const k=side<0?'L':'R',t=angle+(side>0?Math.PI:0),s=Math.sin(t),c=Math.cos(t);
    const x=pattern==='gallop'?(side<0?.31:.14)*c:.25*s;
    j['knee'+k]=[x*.48,.46+.035*Math.max(0,s),side*.11];
    j['foot'+k]=[x,.025+(pattern==='gallop'?.13:.055)*Math.max(0,s),side*.11];limb(side,pattern==='gallop'?.72:.38,-.15*c);
   }
   if(pattern==='gallop'){const lift=.045*(1-Math.cos(angle*2));for(const v of Object.values(j))v[1]+=lift;}
   if(pattern==='heel-toe'){
    j.neck[0]+=.035*Math.sin(angle*2);j.head[0]+=.035*Math.sin(angle*2);
    // Heel and toe landmarks make the foot rocker observable, rather than a renamed walk.
    for(const side of [-1,1]){const k=side<0?'L':'R',pitch=.45*Math.sin(angle+(side>0?Math.PI:0)),foot=j['foot'+k];foot[1]+=.05;
     j['heel'+k]=[foot[0]-.09*Math.cos(pitch),foot[1]-.09*Math.sin(pitch),foot[2]];
     j['toe'+k]=[foot[0]+.16*Math.cos(pitch),foot[1]+.16*Math.sin(pitch),foot[2]];
    }
   }
  }
  const study=D7.apply(j,{pattern,phase:u,cycles,amplitude},posture=>posture==='stand'?body({pattern:'kneel-down',phase:0,cycles:1,amplitude:1}).joints:groundPose(posture));if(study)facingOffset=study.facingOffset;
  if(mirror){for(const p of Object.values(j))p[2]*=-1;for(const part of ['hip','knee','foot','shoulder','elbow','hand',...(j.heelL?['heel','toe']:[])]){const a=j[part+'L'];j[part+'L']=j[part+'R'];j[part+'R']=a;}facingOffset*=-1;}
  const edges=[['hip','neck'],['neck','head']];for(const k of ['L','R'])edges.push(['hip','hip'+k],['hip'+k,'knee'+k],['knee'+k,'foot'+k],['neck','shoulder'+k],['shoulder'+k,'elbow'+k],['elbow'+k,'hand'+k]);
  if(j.heelL)for(const k of ['L','R'])edges.push(['foot'+k,'heel'+k],['heel'+k,'toe'+k],['toe'+k,'foot'+k]);
  return {joints:j,edges,facingOffset};
 }
 function groundPose(posture){
  if(posture==='side'||posture==='prone'){
   const sidePose=posture==='side',j=sidePose?{hip:[0,.18,0],neck:[-.47,.20,0],head:[-.71,.23,0]}:{hip:[0,.13,0],neck:[-.47,.17,0],head:[-.71,.22,0]};
   for(const side of [-1,1]){const k=side<0?'L':'R';
    j['hip'+k]=sidePose?[0,side<0?.08:.28,0]:[0,.13,side*.11];
    j['knee'+k]=sidePose?[side<0?.43:.40,side<0?.07:.25,side<0?0:.05]:[.43,.08,side*.12];
    j['foot'+k]=sidePose?[side<0?.86:.80,side<0?.06:.23,side<0?0:.06]:[.86,.06,side*.12];
    j['shoulder'+k]=sidePose?[-.42,side<0?.07:.35,0]:[-.42,.15,side*.20];
    j['elbow'+k]=sidePose?[-.28,side<0?.035:.45,side<0?.25:.13]:[-.23,.05,side*.30];
    j['hand'+k]=sidePose?[-.05,side<0?.035:.50,side<0?.45:.15]:[-.56,.05,side*.30];
   }return j;
  }
  if(posture==='kneel')return body({pattern:'kneel-down',phase:1,cycles:1,amplitude:1,mirror:false}).joints;
  const lie=posture==='lie',j=lie?{hip:[0,.10,0],neck:[-.47,.13,0],head:[-.71,.16,0]}:{hip:[0,.13,0],neck:[.10,.60,0],head:[.15,.84,0]};
  for(const side of [-1,1]){const k=side<0?'L':'R';j['hip'+k]=[0,lie?.10:.13,side*.11];j['knee'+k]=lie?[.43,.08,side*.12]:[.40,.18,side*.18];j['foot'+k]=lie?[.86,.06,side*.12]:[.65,.04,side*.18];j['shoulder'+k]=lie?[-.42,.13,side*.20]:[.11,.53,side*.20];j['elbow'+k]=lie?[-.28,.05,side*.44]:[.31,.30,side*.25];j['hand'+k]=lie?[-.08,.05,side*.59]:[.46,.08,side*.26];}
  return j;
 }
 const postureName=p=>({stand:'站姿',kneel:'单膝低位',sit:'坐姿',lie:'仰卧',side:'侧卧',prone:'俯卧'})[p]||'未选择';
 function orientation(a,u,mirror=false){const value=body({pattern:a.pattern,phase:u,cycles:1,amplitude:1,mirror}).facingOffset;return value;}
 function travelProgress(a,u,opts={}){const study=D7.travelProgress(a,u,opts);if(study!==null)return study;if(a.pattern!=='step-pause')return u;const cycles=opts.cycles||1,phase=clamp(u)*cycles,index=Math.min(cycles-1,Math.floor(phase)),within=phase-index;return (index+smooth(Math.min(1,within/.55)))/cycles;}
 function pose(sample){const e=sample.event||{},a=e.asset||get('choreo.travel.01'),opts=e.choreo||{},u=clamp(sample.progress),b=body({pattern:a.pattern,phase:u,cycles:opts.cycles||1,amplitude:opts.amplitude??1,mirror:opts.mirror===true});
  const heading=sample.position.heading+(opts.headingOffset||0)+b.facingOffset;for(const p of Object.values(b.joints)){const x=p[0],z=p[2];p[0]=sample.position.x+x*Math.cos(heading)-z*Math.sin(heading);p[2]=sample.position.z+x*Math.sin(heading)+z*Math.cos(heading);}
  return {...b,kind:'choreography',rotation:{roll:0,twist:0,yaw:heading},support:false};
 }
 function localOffset(a,u,opts){if(a.pattern!=='circle')return {x:0,z:0};const r=opts.radius??a.radius,phase=u*(opts.cycles||1)*TAU,sign=opts.mirror?-1:1;return {x:r*Math.sin(phase)*sign,z:r*(1-Math.cos(phase))};}
 const API={assets,get,references,pose,localOffset,postureName,orientation,travelProgress};if(typeof module==='object'&&module.exports)module.exports=API;else root.ChoreographyAssets=API;
})(typeof window==='object'?window:globalThis);
