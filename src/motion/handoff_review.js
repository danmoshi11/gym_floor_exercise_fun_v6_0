/* Read-only endpoint inspection inside the workbench; shares its lifetime, no clock. */
(function(){
 'use strict';const esc=window.RoutineView.escape;
 const names={hip:'髋中心',neck:'颈部',head:'头部',hipL:'左髋',hipR:'右髋',shoulderL:'左肩',shoulderR:'右肩',elbowL:'左肘',elbowR:'右肘',handL:'左手',handR:'右手',kneeL:'左膝',kneeR:'右膝',footL:'左脚',footR:'右脚'};
 const contact=p=>p.explicitContact?'有显式地面支点':'无显式锁定（不代表腾空）';
 class Review{
  constructor(host,plan,fromId,toId){this.host=host;this.views=[];const q=window.MotionHandoffs.compare(plan,fromId,toId);this.value=q;
   host.innerHTML=`<section class="handoff-review"><header><h3>衔接首尾对照</h3><button data-motion="compare-close">收起对照</button></header><p class="handoff-metrics">最大关节差 <b>${q.max.toFixed(3)}m</b> · 平均 ${q.mean.toFixed(3)}m · 路线锚点差 ${q.anchorDistance.toFixed(3)}m · 时间间隔 ${q.gap.toFixed(3)}秒</p><div class="handoff-pair">${[['from',q.from,'前段尾帧'],['to',q.to,'后段首帧']].map(([key,end,title])=>`<article><b>${title} · ${esc(end.sample.event.name)}</b><small>${esc(end.sample.event.instanceId)}</small><canvas data-handoff-canvas="${key}" aria-label="${title}姿态对照"></canvas></article>`).join('')}</div><p>两个预览分别居中，可分别旋转/缩放；世界空间差以数值为准。几何接近不代表FIG连接成立；此窗口不修改资产或评分。</p><div class="handoff-table-wrap"><table><thead><tr><th>足部</th><th>前段尾帧</th><th>后段首帧</th></tr></thead><tbody>${Object.entries(q.feet).map(([foot,f])=>`<tr><th>${names[foot]}</th><td>${f.from.height.toFixed(3)}m · ${contact(f.from)}</td><td>${f.to.height.toFixed(3)}m · ${contact(f.to)}</td></tr>`).join('')}</tbody></table></div><details><summary>逐关节距离 · ${q.deltas.length}项（从大到小）</summary><div class="handoff-table-wrap"><table><thead><tr><th>关节</th><th>世界距离差</th></tr></thead><tbody>${q.deltas.map(d=>`<tr><td>${names[d.joint]||esc(d.joint)}</td><td>${d.distance.toFixed(3)}m</td></tr>`).join('')}</tbody></table></div></details></section>`;
   try{for(const key of ['from','to']){const end=q[key],canvas=host.querySelector('[data-handoff-canvas="'+key+'"]'),renderer=new window.MotionRenderer.Renderer(canvas);renderer.zoom=3.8;renderer.maxZoom=6;renderer.yaw=-.65;renderer.pitch=.4;renderer.target=[end.model.joints.hip[0],.8,end.model.joints.hip[2]];const sample={event:{asset:{kind:'custom-keyframes'},name:key==='from'?'前段尾帧':'后段首帧'},position:{x:end.model.joints.hip[0],z:end.model.joints.hip[2],heading:0},progress:key==='from'?1:0};this.views.push({renderer,sample,model:end.model});}this.draw();}
   catch(e){this.dispose();throw e;}
  }
  draw(){if(!this.host.isConnected)return;for(const v of this.views)v.renderer.draw({paths:[]},v.sample,{poseOverride:v.model});}
  dispose(){for(const v of this.views)v.renderer.dispose();this.views=[];this.host.replaceChildren();}
 }
 window.HandoffReview=Review;
})();
