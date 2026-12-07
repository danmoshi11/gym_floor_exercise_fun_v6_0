const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = process.env.GYMCHOREO_TEST_ROOT || path.resolve(__dirname, '../..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const all = d => fs.readdirSync(d, {withFileTypes:true}).filter(x=>!["node_modules",".git","demo-results"].includes(x.name)).flatMap(x => x.isDirectory()?all(path.join(d,x.name)):[path.join(d,x.name)]);
const results=[];
function element(){return {style:{},dataset:{},innerHTML:'',textContent:'',innerText:'',value:'',disabled:false,classList:{add(){},remove(){},toggle(){},contains(){return false;}},remove(){},appendChild(){},querySelector(){return element();},querySelectorAll(){return [];},addEventListener(){},removeEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:600,height:400};}};}
function context(){
 const elements=new Map(), saved=new Map(), logs=[], timers=[];
 const c={console:{log(){},warn(){},error(){}},document:{readyState:'loading',getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelector(){return element();},querySelectorAll(){return [];},createElement:element,addEventListener(){},removeEventListener(){},body:element(),head:element()},localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v)),removeItem:k=>saved.delete(k)},ToastManager:{show(...a){logs.push(a);}},setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout(){},setInterval(){return 1;},clearInterval(){},requestAnimationFrame(){return 1;},cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},confirm:()=>true,prompt:()=>null,navigator:{clipboard:{writeText:async()=>{}}},btoa:s=>Buffer.from(s,'latin1').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('latin1'),URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},getComputedStyle:()=>({borderColor:'black'}),fetch:async()=>{throw new Error('network disabled for audit');},_elements:elements,_saved:saved,_logs:logs,_timers:timers};
 c.window=c;c.canvasManager={tracks:[],redraw(){},morandiColors:Array(8).fill('red'),canvas:{width:600,height:400}};const ctx=vm.createContext(c);vm.runInContext(read("src/scoring/scoring_session.js"),ctx,{filename:"src/scoring/scoring_session.js"});return ctx;
}
function run(c,p){vm.runInContext(read(p),c,{filename:p});}
function app(c){const s=read("src/app/app.js"),start=s.indexOf('const AppController = {'),end=s.indexOf('\n};',start);vm.runInContext(s.slice(start,end+3)+'\nwindow.AppController=AppController;',c);return c.AppController;}
function object(c,p,name){run(c,p);return vm.runInContext(name,c);}
const clone=x=>JSON.parse(JSON.stringify(x));
const skill=(id,difficulty='D',tags=[])=>({id,difficulty,nameZh:[id],tags});
const track=(id,skills,type='line')=>({id,type,skills,connections:skills.slice(1).map(()=> 'direct'),points:[{x:100,y:100},{x:200,y:200}]});
function check(id,fn){try{const detail=fn();results.push({id,status:'observed',...detail});}catch(e){results.push({id,status:'harness_error',error:String(e),stack:e.stack});}}
async function checkAsync(id,fn){try{results.push({id,status:'observed',...await fn()});}catch(e){results.push({id,status:'harness_error',error:String(e),stack:e.stack});}}

const assert = require('node:assert/strict');
let passed=0,failed=0;
function test(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(error){failed++;console.error('FAIL '+name+'\n'+error.stack);}}
function fixture(){
 const c=context();c.currentRoutineData={name:'test',brand:'gymnova',gymnastMode:'none'};
 run(c,"src/scoring/rules_engine.js");run(c,"src/scoring/d_score.js");run(c,"src/scoring/e_score_data.js");run(c,"src/scoring/e_score.js");
 const a=app(c);a.updateUIRoutineList=function(){c.ScoringSession.observe();this.runScoringEngine();};
 a.playShowcase=()=>{};a.renderHistory=()=>{};a.exportToImage=()=>{};
 c.canvasManager.tracks=[track('t',[skill('1.101','B',['cr1']),skill('1.102','C')],'curve')];
 c._d=vm.runInContext('ChoreographyEngine',c);c._e=vm.runInContext('ExecutionEngine',c);
 return c;
}
function completeJudging(c){c.ScoringSession.current.judgedTrackIds=c.canvasManager.tracks.filter(t=>t.type!=='transit').map(t=>t.id);c.ScoringSession.current.artistryConfirmed=true;}


function upgraded(stored){
 const c=fixture();if(stored)for(const [k,v]of stored)c._saved.set(k,v);
 run(c,"src/editor/flow_state_manager.js");run(c,'controllers/workspace_controller.js');run(c,"src/services/share_engine.js");
 const canvas=read("src/editor/canvas.js"),start=canvas.indexOf('clearAll: function() {'),end=canvas.indexOf('\n    },',start);
 vm.runInContext('canvasManager.clearAll='+canvas.slice(start+'clearAll: '.length,end+6),c);
 run(c,"src/editor/routine_document.js");run(c,"src/editor/routine_versions.js");run(c,"src/editor/routine_view.js");run(c,"src/editor/routine_controller.js");
 c.WorkspaceManager.init();return c;
}
function score(c){c.ScoringSession.begin('auto_e');c.AppController.runScoringEngine();c.ScoringSession.prepare(c.currentScoreReport);c.ScoringSession.finalize(c.currentScoreReport);return c.RoutineState.saveHistory('performance');}
function same(a,b){assert.equal(JSON.stringify(a),JSON.stringify(b));}

module.exports={fixture,upgraded,run,read,skill,track,clone,score,completeJudging,element};
