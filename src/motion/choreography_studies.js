/* D7 original phrases: each pattern has its own articulated sequence. */
(function(root){
 'use strict';const TAU=2*Math.PI,smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const rows=[
 ['ribbon-eight','八字绕带','stand','原地','手臂在胸前分上下穿绕，画出八字轨迹。'],
 ['wrist-fan','掌心翻花','stand','原地','前臂交替翻转、手部向两侧开扇。'],
 ['elbow-accents','肘点切拍','stand','原地','左右屈肘轮流向外切出，再收回胸侧。'],
 ['spiral-torso','螺旋回望','stand','原地','肩胸扭转与头部回望，双脚保持锚点。'],
 ['hip-sway','胯摆踏拍','stand','原地','髋部左右转移，配合一侧膝部内收。'],
 ['toe-fan','足尖开合','stand','原地','足尖向外打开再收回，两臂做反向小弧。'],
 ['knee-pulse','屈膝弹拍','stand','原地','屈膝下沉与立起交替，胸前短促收放。'],
 ['cross-reach','交臂送远','stand','原地','交臂收向胸前，再向前方伸展，重心不前移。'],
 ['back-sweep','背弧展翼','stand','原地','手臂由身后向两侧展开，胸躯轻抬。'],
 ['kneel-prayer','低位合掌','kneel','地面','单膝姿态中合掌抬臂，再打开回收。'],
 ['kneel-reach','跪姿斜探','kneel','地面','保持低位支撑，躯干斜探并伸出一臂。'],
 ['kneel-bow','低位俯礼','kneel','地面','单膝俯身、双手下探，再回到基准低位。'],
 ['seated-fan','坐姿开扇','sit','地面','坐姿中双腿向侧方展开，再合拢。'],
 ['seated-moon','坐姿托月','sit','地面','坐姿抬双臂过头画弧，躯干轻转。'],
 ['supine-bicycle','仰卧踏轮','lie','地面','仰卧交替屈伸双腿，形成踏轮节奏。'],
 ['supine-star','仰卧星展','lie','地面','双手双腿向四个方向打开，再收回基准仰卧。'],
 ['side-scissors','侧卧剪影','side','地面','上侧腿前后摆动，下侧腿稳定，配合上臂伸展。'],
 ['side-tuck','侧卧收卷','side','地面','侧卧双膝收向胸部，再伸展回原位。'],
 ['prone-wings','俯卧振翼','prone','地面','俯卧双臂向侧后展开，胸部保持低位。'],
 ['prone-knees','伏地屈膝','prone','地面','俯卧双膝依次弯曲抬足，胸躯保持低位。'],
 ['march','提膝行进','stand','沿线','左右高抬膝交替迈步，配合对侧摆臂。'],
 ['skip','单足轻跃','stand','沿线','一脚先踏、同脚轻弹，再换另一侧，非计分跳跃。'],
 ['polka','三拍碎步','stand','沿线','两次短步加一次轻弹，形成三拍步序。'],
 ['curtsey-step','交膝礼步','stand','沿线','交膝低位步与回正交替，保持连续行进。'],
 ['glide-drag','贴地滑引','stand','沿线','前脚贴地引出、后脚延迟收拢；有意采用滑步。'],
 ['pivot-quarter','点转侧行','stand','沿线','先在锚点分步转90°，再以侧向步法走完路线。']
 ];
 const definitions=rows.map(([pattern,name,posture,mode,description])=>['choreo.study.'+pattern,name,mode==='沿线'?'走步':'舞蹈',mode,pattern,posture,posture,pattern!=='pivot-quarter',4,mode==='沿线'?'步序变化':posture==='stand'?'身体层次':'地面变化',description,[]]);
 const patterns=new Set(rows.map(r=>r[0])),ids=new Set(definitions.map(r=>r[0]));
 function apply(j,state,ground){const {pattern:p,phase:u,cycles=1,amplitude:amp=1}=state;if(!patterns.has(p))return null;const row=rows.find(r=>r[0]===p),posture=row[2],angle=u*cycles*TAU,s=Math.sin(angle),c=Math.cos(angle),w=(1-c)/2,beat=Math.sin(angle*2),a=amp;let facingOffset=0;
  if(posture!=='stand'||row[3]!=='沿线')Object.assign(j,ground(posture));
  const hands=(side,point,f=w*a)=>{f=Math.min(1,f);const k=side<0?'L':'R';for(const [part,gain]of [['elbow',.5],['hand',1]])for(let i=0;i<3;i++)j[part+k][i]+=(point[i]-j[part+k][i])*f*gain;};
  if(p==='ribbon-eight')for(const side of [-1,1]){const k=side<0?'L':'R';hands(side,[.22,1.2+.28*Math.sin(angle+side),side*.38*c]);j['elbow'+k][2]+=.08*side*s*w*a;}
  if(p==='wrist-fan')for(const side of [-1,1]){const k=side<0?'L':'R';hands(side,[.32,1.12+.12*side*s,side*(.16+.35*w)]);j['hand'+k][0]+=.09*beat*w*a;}
  if(p==='elbow-accents')for(const side of [-1,1]){const k=side<0?'L':'R',f=w*(.5+.5*side*s)*a;j['elbow'+k][2]+=.42*side*f;j['elbow'+k][1]+=.45*f;j['hand'+k][1]+=.50*f;j['hand'+k][0]-=.15*f;}
  if(p==='spiral-torso'){for(const key of ['neck','head','shoulderL','shoulderR','elbowL','elbowR','handL','handR']){const v=j[key],t=.65*s*w*a,x=v[0],z=v[2];v[0]=x*Math.cos(t)-z*Math.sin(t);v[2]=x*Math.sin(t)+z*Math.cos(t);}j.head[2]+=.12*s*w*a;}
  if(p==='hip-sway'){for(const key of ['hip','hipL','hipR','neck','head'])j[key][2]+=.13*s*w*a;for(const side of [-1,1]){const k=side<0?'L':'R';j['knee'+k][2]-=.09*side*w*a;hands(side,[.08,1.0,side*.5]);}}
  if(p==='toe-fan'){for(const side of [-1,1]){const k=side<0?'L':'R';j['foot'+k][2]+=.27*side*w*a;j['knee'+k][2]+=.12*side*w*a;hands(side,[.12,1.3,side*.65]);}}
  if(p==='knee-pulse'){const down=.18*w*a;for(const [key,v]of Object.entries(j))if(!key.startsWith('foot'))v[1]-=down*(key.startsWith('knee')?.5:1);for(const side of [-1,1])hands(side,[.18,1.0,side*.08]);}
  if(p==='cross-reach')for(const side of [-1,1])hands(side,[.60*w,1.15,-side*.10*(1-w)]);
  if(p==='back-sweep'){j.neck[0]-=.07*w*a;j.head[0]-=.1*w*a;for(const side of [-1,1])hands(side,[-.20,1.38,side*.73]);}
  if(p==='kneel-prayer')for(const side of [-1,1])hands(side,[.12,1.15,side*.02]);
  if(p==='kneel-reach'){j.neck[2]+=.16*s*w*a;j.head[2]+=.21*s*w*a;for(const side of [-1,1])hands(side,[.28,1.14,side*.46],w*(.5+.5*side*s)*a);}
  if(p==='kneel-bow'){j.neck[0]+=.24*w*a;j.neck[1]-=.15*w*a;j.head[0]+=.36*w*a;j.head[1]-=.22*w*a;for(const side of [-1,1])hands(side,[.55,.06,side*.23]);}
  if(p==='seated-fan')for(const side of [-1,1]){const k=side<0?'L':'R';j['knee'+k][2]+=.20*side*w*a;j['foot'+k][2]+=.50*side*w*a;j['foot'+k][0]-=.20*w*a;hands(side,[.05,.17,side*.52]);}
  if(p==='seated-moon'){j.neck[2]+=.06*s*w*a;j.head[2]+=.09*s*w*a;for(const side of [-1,1])hands(side,[.16,1.22,side*.16]);}
  if(p==='supine-bicycle')for(const side of [-1,1]){const k=side<0?'L':'R',f=w*(.5+.5*side*s)*a;j['knee'+k][0]-=.30*f;j['knee'+k][1]+=.43*f;j['foot'+k][0]-=.62*f;j['foot'+k][1]+=.21*f;}
  if(p==='supine-star')for(const side of [-1,1]){const k=side<0?'L':'R';j['foot'+k][2]+=.46*side*w*a;j['knee'+k][2]+=.22*side*w*a;hands(side,[-.42,.08,side*.85]);}
  if(p==='side-scissors'){j.kneeR[0]+=.20*s*w*a;j.footR[0]+=.40*s*w*a;j.kneeR[1]+=.08*w*a;j.footR[1]+=.15*w*a;hands(1,[-.45,.63,.15]);}
  if(p==='side-tuck')for(const k of ['L','R']){j['knee'+k][0]-=.42*w*a;j['knee'+k][1]+=.12*w*a;j['foot'+k][0]-=.45*w*a;}
  if(p==='prone-wings')for(const side of [-1,1])hands(side,[-.15,.15,side*.78]);
  if(p==='prone-knees')for(const side of [-1,1]){const k=side<0?'L':'R',f=w*(.5+.5*side*s)*a;j['foot'+k][0]-=.34*f;j['foot'+k][1]+=.40*f;}
  if(row[3]==='沿线'){
   const t=u*cycles,within=t-Math.floor(t),pulse=p==='skip'?Math.sin(angle*2):p==='polka'?Math.sin(angle*3):s;
   for(const side of [-1,1]){const k=side<0?'L':'R',phase=angle+(side>0?Math.PI:0),legS=Math.sin(phase),legC=Math.cos(phase);j['foot'+k]=[.26*legC,.025+.10*Math.max(0,legS),side*.11];j['knee'+k]=[.12*legC,.46,side*.11];hands(side,[.15*legC,1.0,side*.28],1);}
   if(p==='march')for(const side of [-1,1]){const k=side<0?'L':'R',f=Math.max(0,Math.sin(angle+(side>0?Math.PI:0)));j['knee'+k]=[.30*f,.46+.48*f,side*.11];j['foot'+k]=[.20*f,.025+.37*f,side*.11];}
   if(p==='skip'){const lift=.13*Math.max(0,pulse);for(const v of Object.values(j))v[1]+=lift;j.kneeR[0]+=.14*Math.max(0,-s);j.footR[0]-=.12*Math.max(0,-s);}
   if(p==='polka'){const f=within<2/3?within*1.5:1;for(const k of ['L','R'])j['foot'+k][0]*=.5+.5*f;const lift=.10*Math.max(0,pulse);for(const v of Object.values(j))v[1]+=lift;}
   if(p==='curtsey-step'){const down=.14*w;for(const [key,v]of Object.entries(j))if(!key.startsWith('foot'))v[1]-=down*(key.startsWith('knee')?.5:1);j.footL[2]+=.22*w;j.kneeL[2]+=.16*w;j.footR[0]-=.18*w;}
   if(p==='glide-drag'){for(const [side,k]of [[-1,'L'],[1,'R']]){const lag=side>0?.6:0;j['foot'+k]=[.30*Math.sin(angle-lag),.025,side*.11];j['knee'+k]=[.12*Math.sin(angle-lag),.46,side*.11];}j.hip[0]+=.05*s;}
   if(p==='pivot-quarter'){facingOffset=Math.PI/2*smooth(u/.4);if(u<.4)for(const k of ['L','R']){j['foot'+k][0]*=.25;j['knee'+k][0]*=.25;}}
  }
  return {facingOffset};
 }
 function travelProgress(a,u,opts={}){if(a.pattern!=='pivot-quarter')return null;return smooth((u-.4)/.6);}
 const API={definitions,ids,apply,travelProgress};if(typeof module==='object'&&module.exports)module.exports=API;else root.ChoreographyStudies=API;
})(typeof window==='object'?window:globalThis);
