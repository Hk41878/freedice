import {capture} from './abFocusSetup';
import {environment} from './runtimeFixture';
import {prototypeGesture} from './prototypeGesture';
import {roundedSolid} from './correctionPrototypes';
import {seededWords} from './randomSource';
import {orientationPath} from './orientationDiagnostic';
import {contingency,chi} from './statistics';
import {FreeDice} from '../../../src/index';
import {internalRuntime} from '../../../src/core/controller';
import {insideArea} from '../../../src/types/playingArea';
import type {PlayingArea} from '../../../src/types/playingArea';
import {clampVector} from '../../../src/input/throwImpulses';
import {Vector3} from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {test,expect,vi} from 'vitest';
import {writeFileSync,appendFileSync,existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('preregistered post-release physical mixing screen',async()=>{
 const condition=process.env['FREEDICE_POSTRELEASE']??'control';if(!['control','eccentric','eccentric-loft'].includes(condition))throw Error('Unknown condition');
 const prefix=`docs/fairness-postrelease-${condition}`;if(existsSync(prefix+'.json')||existsSync(prefix+'.jsonl'))throw Error('Preserve evidence');
 const planHash=createHash('sha256').update(readFileSync('docs/fairness-postrelease-plan.md')).digest('hex');
 const old=RAPIER.World.prototype.createCollider,solid=roundedSolid();vi.spyOn(RAPIER.World.prototype,'createCollider').mockImplementation(function(this:RAPIER.World,...args:Parameters<typeof old>){const c=old.apply(this,args);if(args[1]&&c.shape.type===RAPIER.ShapeType.RoundCuboid){c.setMassProperties(.005,{x:0,y:0,z:0},{x:solid.inertia,y:solid.inertia,z:solid.inertia},{x:0,y:0,z:0,w:1});args[1].recomputeMassPropertiesFromColliders();}return c;});
 writeFileSync(prefix+'.jsonl','');const groups=[0,1].map(mode=>({mode,n:0,failed:0,recovered:0,escaped:0,maxMismatch:0,durations:[] as number[],paths:[] as number[],firstFloor:[] as number[],maxHeight:0,counts:Array.from({length:2},()=>Array.from({length:6},()=>Array<number>(6).fill(0))),totals:Array<number>(11).fill(0)}));
 try{for(const g of groups)for(let seed=0;seed<12;seed++)for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
 const key=`postrelease:${g.mode}:${seed}:${a}:${b}`,force=seededWords(key+':force'),mix=seededWords(key+':mix'),mechanism=seededWords(key+':mechanism');const random=()=>mechanism()/4294967296;
 vi.spyOn(Math,'random').mockImplementation(()=>force()/4294967296);Object.assign(capture.prototype,{a:true,b:true,c:false,noTarget:false,mixRandom:()=>mix()/4294967296});
 const {doc}=environment(388,842),dice=new FreeDice({sound:false,persistence:{key:'postrelease',storage:{getItem:()=>JSON.stringify({version:1,id:'postrelease',values:[a,b],total:a+b}),setItem:()=>{}}}});let time=0,error:string|undefined,results=0,steps=0,settledSteps:number|undefined,area:PlayingArea=[],launched=false,escaped=false;const retries=[0,0],paths=[0,0],firstFloor:(number|null)[]=[null,null];let last:{x:number;y:number;z:number;w:number}[]=[],launch:unknown;
 dice.on('error',e=>{error=e.message;});dice.on('result',()=>results++);capture.onArea=value=>{area=value;};capture.onRecover=i=>{retries[i]!++;};
 capture.onAdvance=(n,states)=>{if(!launched)return;steps+=n;states.forEach((s,i)=>{paths[i]!+=orientationPath(last[i]!,s.rotation);last[i]={...s.rotation};g.maxHeight=Math.max(g.maxHeight,s.position.y);if(firstFloor[i]===null&&s.position.y<=.014)firstFloor[i]=steps/120;if(!insideArea(s.position,area,-.0001)||s.position.y<0||s.position.y>.6)escaped=true;});};
 try{await dice.open();const runtime=internalRuntime.get(dice)!,tick=(t:number)=>{time=t;capture.renderers.at(-1)!.loop?.(t);if(launched&&dice.state==='settling'&&settledSteps===undefined)settledSteps=steps;};tick(0);for(let i=0;i<60;i++)tick(time+1000/120);
 capture.onLaunch=(impulses,poses)=>{g.maxMismatch=Math.max(g.maxMismatch,...poses!.map((p,i)=>orientationPath(p.rotation,runtime.debug.dice[i]!.quaternion)));if(condition!=='control')impulses.forEach(p=>{
  const j=new Vector3(p.linear.x,p.linear.y,p.linear.z),m=j.length();if(condition==='eccentric-loft'){const elevation=(35+30*random())*Math.PI/180,azimuth=Math.atan2(j.x,-j.z);j.set(Math.sin(azimuth)*Math.cos(elevation)*m,Math.sin(elevation)*m,-Math.cos(azimuth)*Math.cos(elevation)*m);p.linear=clampVector(j,.003);j.set(p.linear.x,p.linear.y,p.linear.z);}
  const axis=j.clone().normalize(),u=new Vector3(0,1,0).cross(axis).normalize(),v=axis.clone().cross(u),angle=2*Math.PI*random(),radius=Math.min(.008,.000004/j.length())*Math.sqrt(random());const r=u.multiplyScalar(Math.cos(angle)*radius).addScaledVector(v,Math.sin(angle)*radius),angular=r.cross(j);p.angular=clampVector(angular,.000004);
 });impulses.forEach(p=>{expect(Math.hypot(...Object.values(p.linear))).toBeLessThanOrEqual(.003);expect(Math.hypot(...Object.values(p.angular))).toBeLessThanOrEqual(.000004);});last=poses!.map(p=>({...p.rotation}));launched=true;launch=structuredClone({impulses,poses});};
 const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;prototypeGesture(dice,zone,{viewport:0,mode:g.mode,direction:1,strength:2,duration:50},time,tick,()=>{capture.prototype.initial=runtime.debug.dice.map(d=>({position:{x:d.position.x,y:d.position.y,z:d.position.z},rotation:{x:d.quaternion.x,y:d.quaternion.y,z:d.quaternion.z,w:d.quaternion.w}}));});for(let i=0;i<7500&&dice.state!=='result'&&!error;i++)tick(time+1000/120);if(dice.state!=='result')error??='timeout';if(results!==1)error??='result count';
 const values=dice.lastResult?.values;g.n++;g.failed+=Number(!!error);g.recovered+=Number(retries.some(n=>n>0));g.escaped+=Number(escaped);if(values){values.forEach((v,d)=>g.counts[d]![([a,b][d]!-1)]![v-1]!++);g.totals[values[0]+values[1]-2]!++;}g.durations.push((settledSteps??steps)/120);g.paths.push(...paths);g.firstFloor.push(...firstFloor.filter((v):v is number=>v!==null));appendFileSync(prefix+'.jsonl',JSON.stringify({condition,mode:g.mode,seed,initial:[a,b],values,retries,error:error??null,results,escaped,settlementSeconds:(settledSteps??steps)/120,paths,firstFloor,launch})+'\n');
 }finally{dice.destroy();capture.renderers.length=0;capture.physics=undefined;capture.prototype.initial=[];capture.onAdvance=undefined;capture.onRecover=undefined;capture.onLaunch=undefined;capture.onArea=undefined;vi.clearAllMocks();vi.unstubAllGlobals();}
 }}finally{vi.restoreAllMocks();vi.unstubAllGlobals();}
 const summarize=(v:number[])=>({mean:v.reduce((s,n)=>s+n,0)/v.length,p95:[...v].sort((a,b)=>a-b)[Math.floor(v.length*.95)]});
 writeFileSync(prefix+'.json',JSON.stringify({condition,planHash,groups:groups.map(g=>({...g,durations:summarize(g.durations),paths:summarize(g.paths),firstFloor:summarize(g.firstFloor),conditional:g.counts.map(contingency),faces:g.counts.map(m=>m[0]!.map((_,v)=>m.reduce((s,row)=>s+row[v]!,0))),totalTest:chi(g.totals,[1,2,3,4,5,6,5,4,3,2,1].map(w=>w*g.n/36),10)}))},null,2));
 expect(groups.every(g=>g.failed===0&&g.escaped===0&&g.maxMismatch<1e-7)).toBe(true);
});
