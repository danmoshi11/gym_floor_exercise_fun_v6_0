'use strict';
// UI lifecycle smoke checks with a mock DOM. This is not browser visual QA.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element{
  constructor(){this.value='';this.textContent='';this.children=[];this.attrs={};this.classes=new Set();this.clientWidth=900;this.clientHeight=490;this.classList={toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};}
  append(...nodes){this.children.push(...nodes);} replaceChildren(...nodes){this.children=[...nodes];}
  setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}addEventListener(k,fn){this['on'+k]=fn;}
  setPointerCapture(){}getContext(){return new Proxy({},{get:()=>()=>{}});}
}
const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
let now=0,frame,revoked=0,audios=[];
class AudioMock{constructor(){this.duration=30;this.currentTime=0;this.paused=true;audios.push(this);}set src(v){queueMicrotask(()=>this.onloadedmetadata?.());}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}removeAttribute(){}load(){}}
const context=vm.createContext({window:{addEventListener(){}},document:{getElementById:get,createElement:()=>new Element(),addEventListener(){}},Audio:AudioMock,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL:()=>revoked++},requestAnimationFrame:fn=>{frame=fn;},performance:{now:()=>now},devicePixelRatio:1,setTimeout,clearTimeout,console});
vm.runInContext(fs.readFileSync(__dirname+'/../preview3d/core.js','utf8'),context);context.Preview3D=context.window.Preview3D;
vm.runInContext(fs.readFileSync(__dirname+'/../preview3d/viewer.js','utf8'),context);
let count=0;function check(name,fn){fn();count++;console.log('PASS '+name);}
(async()=>{
check('example creates six rows without external services',()=>assert.equal(get('events').children.length,6));
await get('play').onclick();now=1000;frame(now);
check('play advances one shared preview clock',()=>assert.match(get('time').textContent,/1.0 \/ 15.0/));
await get('play').onclick();now=2000;frame(now);
check('pause holds time',()=>assert.match(get('time').textContent,/1.0 \/ 15.0/));
get('seek').value='7';get('seek').oninput({target:get('seek')});
check('seek synchronizes active row and time',()=>{assert.match(get('time').textContent,/7.0/);assert.equal(get('events').children[2].attrs['aria-current'],'true');});
get('top').onclick();get('oblique').onclick();
check('view change does not reset timeline',()=>assert.match(get('time').textContent,/7.0/));
await get('routine').onchange({target:{files:[{size:20,text:async()=>'{bad'}]}});
check('invalid import retains prior plan',()=>{assert.equal(get('events').children.length,6);assert.match(get('error').textContent,/导入失败/);});
await get('music').onchange({target:{files:[{name:'local.mp3'}]}});
await get('play').onclick();audios[0].currentTime=9;now=3000;frame(now);
check('audio currentTime becomes playback authority',()=>assert.match(get('time').textContent,/9.0/));
get('clearMusic').onclick();
check('removing audio stops and releases source',()=>{assert.equal(audios[0].paused,true);assert.equal(revoked,1);assert.equal(get('play').textContent,'播放');});
get('seek').value='15';get('seek').oninput({target:get('seek')});await get('play').onclick();now=3500;frame(now);
check('replay restarts without an additional renderer loop',()=>assert.match(get('time').textContent,/0.5 \/ 15.0/));
console.log(`${count} UI smoke checks passed (mock DOM)`);
})().catch(e=>{console.error(e);process.exitCode=1;});
