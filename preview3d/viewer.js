(function(){
  'use strict';
  const $=id=>document.getElementById(id), C=Preview3D, canvas=$('stage'), ctx=canvas.getContext('2d');
  let plan,input,time=0,playing=false,last=0,rate=1,audio=null,audioURL=null;
  let yaw=-0.7,pitch=0.62,zoom=1,drag=null,rows=[],active=-2,loadVersion=0,musicVersion=0,playVersion=0;
  function error(message){$('error').textContent=message||'';}
  function pause(){playVersion++;playing=false;if(audio)audio.pause();$('play').textContent='播放';}
  function seek(t){time=C.clamp(t,0,plan.duration);if(audio)audio.currentTime=time;update();}
  function adopt(source){
    const next=C.compile(source,{width:Number($('width').value),height:Number($('height').value)});
    pause();plan=next;input=source;time=0;active=-2;
    if(audio&&audio.duration<plan.duration){clearMusic();error('音乐短于新成套，已移除，请重新选择。');}else{if(audio)audio.currentTime=0;error('');}
    $('name').textContent=plan.name;$('seek').max=String(plan.duration);
    $('events').replaceChildren();rows=plan.events.map((e,i)=>{
      const b=document.createElement('button');b.className='event';b.type='button';
      const name=document.createElement('span');name.textContent=e.name;
      const status=document.createElement('small');status.textContent=e.start.toFixed(1)+'s · '+(e.preset?'姿态样片':e.movement?'路线移动':'缺少动画');
      b.append(name,status);b.addEventListener('click',()=>seek(e.start));$('events').append(b);return b;
    });
    $('warnings').replaceChildren();for(const message of plan.warnings){const li=document.createElement('li');li.textContent=message;$('warnings').append(li);}
    update();
  }
  function clearMusic(){musicVersion++;pause();if(audio){audio.removeAttribute('src');audio.load();audio=null;}if(audioURL)URL.revokeObjectURL(audioURL);audioURL=null;$('music').value='';}
  $('clearMusic').onclick=()=>{clearMusic();error('音乐已移除，使用预览时钟。');};
  $('music').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;clearMusic();const version=musicVersion;
    const candidate=new Audio(),url=URL.createObjectURL(file);candidate.src=url;candidate.preload='metadata';
    try{
      await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('音乐读取超时。')),10000);candidate.onloadedmetadata=()=>{clearTimeout(timer);resolve();};candidate.onerror=()=>{clearTimeout(timer);reject(Error('浏览器不能读取这份音乐。'));};});
      if(version!==musicVersion){candidate.removeAttribute('src');candidate.load();URL.revokeObjectURL(url);return;}
      if(!Number.isFinite(candidate.duration)||candidate.duration<plan.duration)throw Error('音乐时长短于成套；请检查路线时间或更换音乐。');
      audio=candidate;audioURL=url;audio.playbackRate=rate;audio.currentTime=time;
      audio.onended=()=>{time=Math.min(audio.duration,plan.duration);pause();update();};
      audio.onerror=()=>{clearMusic();error('音乐播放失败，已停止。');};error('本地音乐已载入，请确认与成套的时间标记对应。');
    }catch(ex){candidate.removeAttribute('src');candidate.load();URL.revokeObjectURL(url);if(version===musicVersion)error(ex.message);}
  };
  $('routine').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;const version=++loadVersion;
    try{if(file.size>4*1024*1024)throw Error('JSON 超过4MiB。');const text=await file.text();if(version===loadVersion)adopt(JSON.parse(text));}catch(ex){error('导入失败：'+ex.message);}
  };
  for(const id of ['width','height'])$(id).onchange=()=>{try{adopt(input);}catch(ex){error(ex.message);}};
  $('play').onclick=async()=>{
    if(playing){pause();return;}if(time>=plan.duration)seek(0);
    const version=++playVersion;
    if(audio){try{await audio.play();}catch(ex){if(version===playVersion)error('音乐未能播放：'+ex.message);return;}}
    if(version!==playVersion)return;
    playing=true;last=performance.now();$('play').textContent='暂停';
  };
  $('seek').oninput=e=>seek(Number(e.target.value));
  $('rate').onchange=e=>{rate=Number(e.target.value);if(audio)audio.playbackRate=rate;};
  $('top').onclick=()=>{pitch=1.49;yaw=0;setView(true);};
  $('oblique').onclick=()=>{pitch=.62;yaw=-.7;setView(false);};
  function setView(top){$('top').setAttribute('aria-pressed',String(top));$('oblique').setAttribute('aria-pressed',String(!top));}
  canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.007;pitch=C.clamp(pitch+(e.clientY-drag.y)*.005,.15,1.49);drag={x:e.clientX,y:e.clientY};setView(false);};
  canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=C.clamp(zoom-e.deltaY*.001,.55,1.8);},{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>clearMusic());
  function project(p){
    const x=p[0]*Math.cos(yaw)-p[2]*Math.sin(yaw),z=p[0]*Math.sin(yaw)+p[2]*Math.cos(yaw);
    const y=p[1]*Math.cos(pitch)-z*Math.sin(pitch),depth=24-p[1]*Math.sin(pitch)-z*Math.cos(pitch);
    const scale=Math.min(canvas.clientWidth,canvas.clientHeight)*1.4*zoom/Math.max(5,depth);
    return [canvas.clientWidth/2+x*scale,canvas.clientHeight*.52-y*scale];
  }
  function stroke(points,color,width=1,close=false){
    ctx.beginPath();points.forEach((p,i)=>{const v=project(p);if(i)ctx.lineTo(...v);else ctx.moveTo(...v);});if(close)ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(p,color,r){const v=project(p);ctx.beginPath();ctx.arc(v[0],v[1],r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
  function label(p,text){const v=project(p);ctx.fillStyle='#64766b';ctx.font='11px system-ui';ctx.fillText(text,v[0]+9,v[1]-9);}
  function skeleton(sample){
    const {event:e,position:p,progress:u}=sample;
    if(e&&!e.preset){dot([p.x,.08,p.z],e.movement?'#57778a':'#b7813e',6);label([p.x,.15,p.z],e.movement?'移动':e.name+' · 缺少动画');return;}
    // Concept-only poses: no IK, contact solving, physical simulation or judged technique.
    const moving=!!e?.preset, preset=e?.preset, flight=moving?C.clamp((u-.15)/.7,0,1):0;
    const envelope=Math.sin(Math.PI*flight),fold=moving?Math.pow(Math.max(0,envelope),.5):0;
    const angle=moving?preset.direction*flight*Math.PI*2:0;
    const heading=p.heading+(preset?.direction===-1?Math.PI:0);
    const hip=.98+envelope*.95;
    const thigh=preset?.shape==='tuck'?[.40*fold,-.44+.19*fold]:preset?.shape==='pike'?[.44*fold,-.44+.31*fold]:[0,-.44];
    const shin=preset?.shape==='tuck'?[-.34*fold,-.43+.27*fold]:[thigh[0]*.96,thigh[1]*.96];
    const transform=v=>{const rx=v[0]*Math.cos(angle)+v[1]*Math.sin(angle),ry=-v[0]*Math.sin(angle)+v[1]*Math.cos(angle);return [p.x+rx*Math.cos(heading)-v[2]*Math.sin(heading),hip+ry,p.z+rx*Math.sin(heading)+v[2]*Math.cos(heading)];};
    const shoulder=[0,.47,0],head=[0,.79,0],pelvis=[0,0,0];
    const segments=[[pelvis,shoulder],[shoulder,head]];
    for(const side of [-1,1]){
      const h=[0,0,.13*side],k=[thigh[0],thigh[1],.13*side],foot=[thigh[0]+shin[0],thigh[1]+shin[1],.13*side];
      const sh=[0,.43,.20*side],el=[.12+.18*fold,.17,.25*side],hand=[.22+.24*fold,-.08+.13*fold,.20*side];
      segments.push([h,k],[k,foot],[sh,el],[el,hand]);
    }
    dot([p.x,.015,p.z],'#cad5c9',7);
    for(const [a,b]of segments)stroke([transform(a),transform(b)],'#315d54',5);
    dot(transform(head),'#c69a77',7);
    if(moving)label([p.x,2.9,p.z],e.name+' · 姿态样片');
  }
  function update(){
    if(!plan)return;const sample=C.sample(plan,time),index=plan.events.indexOf(sample.event);
    if(index!==active){rows.forEach((r,i)=>{r.classList.toggle('active',i===index);if(i===index)r.setAttribute('aria-current','true');else r.removeAttribute('aria-current');});active=index;}
    $('seek').value=String(time);$('time').textContent=time.toFixed(1)+' / '+plan.duration.toFixed(1);
    $('current').textContent=sample.event?(sample.event.name+' · '+(sample.event.preset?'简化姿态，时间／位置待确认':sample.event.movement?'移动路线':'该动作动画尚未制作')):'等待下一路线';
  }
  function render(now){
    if(playing){time=audio?audio.currentTime:time+Math.max(0,now-last)/1000*rate;if(time>=plan.duration){time=plan.duration;pause();}update();}last=now;
    const ratio=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    const floor=[[-6,0,-6],[6,0,-6],[6,0,6],[-6,0,6]];
    ctx.beginPath();floor.forEach((p,i)=>{const q=project(p);if(i)ctx.lineTo(...q);else ctx.moveTo(...q);});ctx.closePath();ctx.fillStyle='#e2e9df';ctx.fill();
    for(let n=-6;n<=6;n+=2){stroke([[-6,0,n],[6,0,n]],'#cbd6c6');stroke([[n,0,-6],[n,0,6]],'#cbd6c6');}
    stroke(floor,'#6d8c72',2,true);label([-6,0,-6],'12 m');
    if(plan){for(const path of plan.paths)stroke(path.points.map(p=>[p.x,.02,p.z]),'#9bafa3',2);skeleton(C.sample(plan,time));}
    requestAnimationFrame(render);
  }
  function demo(){
    loadVersion++;$('width').value='800';$('height').value='800';
    const skill=(id,i)=>({id,instanceId:'demo:'+i,nameZh:[C.presets[id].name]});
    adopt({format:'gymchoreo/routine',schemaVersion:2,metadata:{name:'六个基础空翻 · 独立样片'},tracks:Object.keys(C.presets).map((id,i)=>({id:'demo:'+i,type:'line',points:[{x:(150+i*65)*8/7,y:(200+i*40)*8/7},{x:(150+(i+1)*65)*8/7,y:(200+(i+1)*40)*8/7}],skills:[skill(id,i)],audioSync:{startTime:i*2.5,endTime:(i+1)*2.5}}))});
  }
  $('demo').onclick=demo;demo();requestAnimationFrame(render);
})();
