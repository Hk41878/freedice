import {capture} from './prototypeStudySetup';
import {environment} from './runtimeFixture';
import {prototypeGesture} from './prototypeGesture';
import {VIEWPORTS} from './runtimeHarness';
import {seededWords} from './randomSource';
import {roundedSolid} from './correctionPrototypes';
import {accumulator} from './v2Analysis';
import {contingency} from './statistics';
import {orientationPath} from './orientationDiagnostic';
import {FreeDice} from '../../../src/index';
import {internalRuntime} from '../../../src/core/controller';
import {test,vi} from 'vitest';
import {createReadStream,readFileSync,writeFileSync,appendFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import RAPIER from '@dimforge/rapier3d-compat';
const prefix='docs/fairness-prototype-';
const conditions=['control','A','B','C','AB','AC','BC','ABC'] as const;
async function hash(path:string){const h=createHash('sha256');for await(const chunk of createReadStream(path))h.update(chunk);return h.digest('hex');}
test('fixed isolated prototype development and held-out cohorts, never certification',async()=>{
 if(existsSync(prefix+'results.json')||existsSync(prefix+'rolls.jsonl'))throw new Error('Preserve existing prototype evidence');
 const continuity=JSON.parse(readFileSync(prefix+'continuity-60-120.json','utf8')) as {records:{jump:number;maxFrameAngle:number;hz:number}[]};if(continuity.records.length!==12||continuity.records.some(r=>r.jump>1e-7||r.maxFrameAngle>30/r.hz))throw new Error('Passing prototype continuity evidence required');
 const manifest=JSON.parse(readFileSync('docs/fairness-physical-evidence-manifest.json','utf8')) as {originals:Record<string,string>;diagnosticHashes:Record<string,string>};const originalPaths=Object.keys({...manifest.originals,...manifest.diagnosticHashes});
 const before=Object.fromEntries(await Promise.all(originalPaths.map(async p=>[p,await hash(p)])));
 const planHash=await hash('docs/fairness-prototype-plan.md');
 const solid=roundedSolid(),results:unknown[]=[];let inertiaObservations:unknown[]=[];const originalCollider=RAPIER.World.prototype.createCollider;
 vi.spyOn(RAPIER.World.prototype,'createCollider').mockImplementation(function(this:RAPIER.World,...args:Parameters<typeof originalCollider>){const collider=originalCollider.apply(this,args);if(capture.prototype.a&&args[1]&&collider.shape.type===RAPIER.ShapeType.RoundCuboid){collider.setMassProperties(.005,{x:0,y:0,z:0},{x:solid.inertia,y:solid.inertia,z:solid.inertia},{x:0,y:0,z:0,w:1});args[1].recomputeMassPropertiesFromColliders();}if(args[1]&&collider.shape.type===RAPIER.ShapeType.RoundCuboid)inertiaObservations.push({mass:args[1].mass(),localCOM:args[1].localCom(),inertia:args[1].principalInertia(),shape:collider.shape});return collider;});
 let forceWords=seededWords('unallocated');vi.spyOn(Math,'random').mockImplementation(()=>forceWords()/4294967296);
 writeFileSync(prefix+'rolls.jsonl','');
 const started=performance.now();
 try{for(const phase of ['development','validation'] as const){
 const size=phase==='development'?1620:3240,order:number[]=[],schedule=seededWords(`prototype ${phase} schedule`);
 for(let block=0;block<size/162;block++){const cycle=Array.from({length:162},(_,s)=>s);for(let j=161;j>0;j--){const limit=Math.floor(4294967296/(j+1))*(j+1);let word:number;do{word=schedule();}while(word>=limit);const k=word%(j+1);[cycle[j],cycle[k]]=[cycle[k]!,cycle[j]!];}order.push(...cycle);}
 for(const condition of conditions){inertiaObservations=[];
 Object.assign(capture.prototype,{a:condition.includes('A'),b:condition.includes('B'),c:condition.includes('C')});
 const all=accumulator(162),durations=[accumulator(1),accumulator(1),accumulator(1)];
 const matrix=(r:number,c:number)=>Array.from({length:r},()=>Array<number>(c).fill(0));
 const groupTables=Array.from({length:2},()=>({viewport:matrix(3,6),mode:matrix(2,6),direction:matrix(3,6),strength:matrix(3,6),duration:matrix(3,6)}));
 const previous:(number[]|undefined)[]=Array(3);const lagByViewport=Array.from({length:3},()=>[matrix(6,6),matrix(6,6)]),lagByDuration=Array.from({length:3},()=>[matrix(6,6),matrix(6,6)]);
 const settledTimes:number[]=[],wallTimes:number[]=[],prePaths:number[]=[],perDurationPaths=Array.from({length:3},()=>[] as number[]);let errors=0,maxDownJump=0,maxLaunchMismatch=0,maxGestureFrame=0,recoveryEvents=0;
 const phaseStart=performance.now(),runtimes=[];
 try{for(const dims of VIEWPORTS){const fixture=environment(dims.width,dims.height),dice=new FreeDice({sound:false});await dice.open();const renderer=capture.renderers.at(-1)!;let time=0;const tick=(next:number)=>{time=next;renderer.loop?.(time);};tick(0);tick(1000/120);runtimes.push({fixture,dice,tick,get time(){return time;}});}
 for(let index=0;index<size;index++){
 const stratum=order[index]!,base=Math.floor(stratum/3),durationIndex=stratum%3,viewport=Math.floor(base/18),mode=Math.floor(base%18/9),direction=Math.floor(base%9/3)-1,strength=base%3,duration=[50,200,900][durationIndex]!;
 const r=runtimes[viewport]!,runtime=internalRuntime.get(r.dice)!,words=seededWords(`prototype ${phase} ${index} mix`),angular=seededWords(`prototype ${phase} ${index} angular`),dwellWords=seededWords(`prototype ${phase} ${index} dwell`);
 forceWords=seededWords(`prototype ${phase} ${index} forces`);capture.prototype.mixRandom=()=>words()/4294967296;capture.prototype.angularRandom=()=>angular()/4294967296;
 let values:readonly [number,number]|undefined,error:string|undefined,resultCount=0,steps=0,settleSteps:number|undefined,launch:unknown,gesturePath=0;const retries=[0,0];
 const offError=r.dice.on('error',e=>{error=e.message;}),offResult=r.dice.on('result',value=>{values=value.values;resultCount++;}),offSettle=r.dice.on('settle',()=>{settleSteps=steps;});
 capture.onAdvance=count=>{steps+=count;};capture.onRecover=d=>{retries[d]!++;};
 capture.onLaunch=(impulses,poses)=>{maxLaunchMismatch=Math.max(maxLaunchMismatch,...poses!.map((p,d)=>orientationPath(p.rotation,runtime.debug.dice[d]!.quaternion)));launch=JSON.parse(JSON.stringify({impulses,poses}));};
 const runStart=performance.now();
 try{
 const dwell=30+Math.floor(dwellWords()/4294967296*91);for(let t=0;t<dwell;t++)r.tick(r.time+1000/120);
 const zone=r.fixture.doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
 const tick=(time:number)=>{const prior=runtime.debug.dice.map(d=>d.quaternion.clone()),active=r.dice.state==='dragging';r.tick(time);if(active&&r.dice.state==='dragging'){const increments=runtime.debug.dice.map((d,i)=>orientationPath(prior[i]!,d.quaternion));maxGestureFrame=Math.max(maxGestureFrame,...increments);gesturePath+=increments.reduce((a,b)=>a+b,0)/2;}};
 prototypeGesture(r.dice,zone,{viewport,mode,direction,strength,duration},r.time,tick,()=>{capture.prototype.initial=runtime.debug.dice.map(d=>({position:{x:d.position.x,y:d.position.y,z:d.position.z},rotation:{x:d.quaternion.x,y:d.quaternion.y,z:d.quaternion.z,w:d.quaternion.w}}));},()=>{if(capture.prototype.b){runtime.debug.dice.forEach((die,d)=>{const q=capture.prototype.initial[d]!.rotation;die.quaternion.set(q.x,q.y,q.z,q.w);});maxDownJump=Math.max(maxDownJump,...runtime.debug.dice.map((die,d)=>orientationPath(die.quaternion,capture.prototype.initial[d]!.rotation)));}});
 if(r.dice.state!=='rolling')error??=`Gesture did not launch (${r.dice.state})`;
 for(let frame=0;frame<7500&&!values&&!error;frame++)r.tick(r.time+1000/120);
 if(!values&&!error)error='timeout';if(resultCount!==1&&!error)error=`result count ${resultCount}`;
 }catch(cause){error=String(cause);}
 offError();offResult();offSettle();capture.onLaunch=undefined;capture.onAdvance=undefined;capture.onRecover=undefined;
 appendFileSync(prefix+'rolls.jsonl',JSON.stringify({phase,condition,index,stratum,viewport,mode,direction,strength,duration,values:values??null,retries,error:error??null,settleSeconds:settleSteps===undefined?null:settleSteps/120,gesturePath,launch})+'\n');
 if(error){errors++;continue;}
 const pair=[...values!];all.add(pair,stratum,retries);durations[durationIndex]!.add(pair,0,retries);recoveryEvents+=retries.reduce((a,b)=>a+b,0);if(settleSteps!==undefined)settledTimes.push(settleSteps/120);wallTimes.push(performance.now()-runStart);prePaths.push(gesturePath);perDurationPaths[durationIndex]!.push(gesturePath);
 pair.forEach((v,d)=>{const tables=groupTables[d]!;tables.viewport[viewport]![v-1]!++;tables.mode[mode]![v-1]!++;tables.direction[direction+1]![v-1]!++;tables.strength[strength]![v-1]!++;tables.duration[durationIndex]![v-1]!++;const prev=previous[viewport];if(prev){lagByViewport[viewport]![d]![prev[d]!-1]![v-1]!++;lagByDuration[durationIndex]![d]![prev[d]!-1]![v-1]!++;}});previous[viewport]=pair;
 if(!r.dice.close()){errors++;break;}await r.dice.open();
 }
 }finally{for(const r of runtimes)r.dice.destroy();capture.renderers.length=0;}
 const summary=(xs:number[])=>{const sorted=[...xs].sort((a,b)=>a-b);return {n:xs.length,mean:xs.reduce((a,b)=>a+b,0)/xs.length,p50:sorted[Math.floor(xs.length*.5)],p95:sorted[Math.min(xs.length-1,Math.ceil(xs.length*.95)-1)]};};
 const report=all.report(false),gestureTests=groupTables.map(t=>Object.fromEntries(Object.entries(t).map(([key,counts])=>[key,contingency(counts)])));
 const item={phase,condition,attempted:size,completed:all.n,errors,recoveryEvents,report,byDuration:durations.map(d=>d.report(false)),gestureTests,lagByViewport:lagByViewport.map(t=>t.map(contingency)),lagByDuration:lagByDuration.map(t=>t.map(contingency)),settlement:summary(settledTimes),terminalCPUms:summary(wallTimes),gesturePath:summary(prePaths),gesturePathByDuration:perDurationPaths.map(summary),maxDownJump,maxLaunchMismatch,maxGestureFrame,elapsedMs:performance.now()-phaseStart,actualMassInertia:inertiaObservations};results.push(item);
 console.log(`${phase} ${condition}: ${all.n}/${size}, errors ${errors}, faces6 ${report.faces.map(f=>f[5]!.count).join('/')}`);
 }
 }}finally{vi.restoreAllMocks();vi.unstubAllGlobals();Object.assign(capture.prototype,{a:false,b:false,c:false,initial:[]});}
 const after=Object.fromEntries(await Promise.all(originalPaths.map(async p=>[p,await hash(p)])));
 writeFileSync(prefix+'results.json',JSON.stringify({purpose:'isolated diagnostics only; no certification or promotion',planHash,referenceSolid:solid,originalHashesBefore:before,originalHashesAfter:after,environment:{node:process.version,platform:process.platform,arch:process.arch},elapsedMs:performance.now()-started,results},null,2));
});
