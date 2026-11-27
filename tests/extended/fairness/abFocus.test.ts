import {capture} from './abFocusSetup';
import {environment} from './runtimeFixture';
import {prototypeGesture} from './prototypeGesture';
import {roundedSolid} from './correctionPrototypes';
import {seededWords} from './randomSource';
import {orientationPath} from './orientationDiagnostic';
import {contingency} from './statistics';
import {FreeDice} from '../../../src/index';
import {internalRuntime} from '../../../src/core/controller';
import {upwardFace} from '../../../src/results/upwardFace';
import RAPIER from '@dimforge/rapier3d-compat';
import {test,expect,vi} from 'vitest';
import {readFileSync,writeFileSync,appendFileSync,existsSync,createReadStream,renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createInterface} from 'node:readline';
test('focused short-gesture A+B conditional diagnostic',async()=>{
 const count=Number(process.env['FREEDICE_AB_FOCUS_SEEDS']??16),full=process.env['FREEDICE_AB_FULL_PAIRS']==='1',independent=process.env['FREEDICE_AB_INDEPENDENT_SEEDS']==='1';if(!Number.isInteger(count)||count<1||count>512)throw new Error('Invalid diagnostic count');
 const batchStart=process.env['FREEDICE_AB_BATCH_START'],batchEnd=process.env['FREEDICE_AB_BATCH_END'],batchPrefix=process.env['FREEDICE_AB_BATCH_PREFIX'];
 const batched=batchStart!==undefined||batchEnd!==undefined||batchPrefix!==undefined;
 if(batched&&(!batchPrefix||batchStart===undefined||batchEnd===undefined))throw new Error('Incomplete batch configuration');
 const all=count*8*(full?36:6),start=batched?Number(batchStart):0,end=batched?Number(batchEnd):all;
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>all||start>=end)throw new Error('Invalid batch range');
 const prefix=batchPrefix??`docs/fairness-ab-focus-${full?'full':'equal'}${independent?'-independent':''}-${count}`;
 if(existsSync(prefix+'.json')||existsSync(prefix+'.checkpoint.json'))throw new Error('Preserve existing completed output');
 if(!batched&&existsSync(prefix+'.jsonl'))throw new Error('Preserve existing output');
 const manifest=JSON.parse(readFileSync('docs/fairness-prototype-evidence-manifest.json','utf8')) as {hashes:Record<string,string>};
 const hash=async(path:string)=>{const h=createHash('sha256');for await(const chunk of createReadStream(path))h.update(chunk);return h.digest('hex');};
 const before=Object.fromEntries(await Promise.all(Object.keys(manifest.hashes).map(async p=>[p,await hash(p)])));
 const old=RAPIER.World.prototype.createCollider,solid=roundedSolid();vi.spyOn(RAPIER.World.prototype,'createCollider').mockImplementation(function(this:RAPIER.World,...args:Parameters<typeof old>){const c=old.apply(this,args);if(args[1]&&c.shape.type===RAPIER.ShapeType.RoundCuboid){c.setMassProperties(.005,{x:0,y:0,z:0},{x:solid.inertia,y:solid.inertia,z:solid.inertia},{x:0,y:0,z:0,w:1});args[1].recomputeMassPropertiesFromColliders();}return c;});
 const trace=prefix+(batched?'.partial.jsonl':'.jsonl');if(!existsSync(trace))writeFileSync(trace,'');let attempted=0,completed=0,errorCount=0,maxJump=0,maxLaunchMismatch=0,prior=0;
 const groups=[false,true].flatMap(noTarget=>[50,900].flatMap(duration=>[0,1].map(mode=>({noTarget,duration,mode,n:0,conditionalCounts:Array.from({length:2},()=>Array.from({length:6},()=>Array<number>(6).fill(0)))}))));
 const started=performance.now(),total=end-start;
 type Row={index?:number;[key:string]:unknown;noTarget:boolean;duration:number;mode:number;seed:number;initial:number[];values:readonly number[]|null;error:string|null;jump?:number;mismatch?:number};
 const interruptAt=Number(process.env['FREEDICE_AB_TEST_INTERRUPT_AFTER']??0);
 const record=(row:Row,replay=false)=>{attempted++;if(row.error)errorCount++;else completed++;if(!replay)appendFileSync(trace,JSON.stringify(row)+'\n');maxJump=Math.max(maxJump,row.jump??0);maxLaunchMismatch=Math.max(maxLaunchMismatch,row.mismatch??0);const group=groups.find(g=>g.noTarget===row.noTarget&&g.duration===row.duration&&g.mode===row.mode)!;group.n++;row.values?.forEach((v,d)=>group.conditionalCounts[d]![row.initial[d]!-1]![v-1]!++);if(!replay&&(attempted%100===0||attempted===total)){const elapsed=(performance.now()-started)/1000;const remaining=total-attempted;process.stdout.write(`${attempted}/${total} elapsed ${elapsed.toFixed(1)}s ETA ${(elapsed/Math.max(1,attempted-prior)*remaining).toFixed(1)}s heap ${(process.memoryUsage().heapUsed/1048576).toFixed(0)}MiB rss ${(process.memoryUsage().rss/1048576).toFixed(0)}MiB\n`);}if(!replay&&batched&&attempted===interruptAt)throw new Error('Deliberate diagnostic interruption after durable observation');};
 const priorKeys:string[]=[];
 if(batched&&existsSync(trace)){
  const lines=createInterface({input:createReadStream(trace),crlfDelay:Infinity});
  for await(const line of lines){if(!line)throw new Error('Blank partial trace line');const row=JSON.parse(line) as Row;if(row.index!==start+prior||prior>=total)throw new Error('Partial batch has duplicate, missing or out-of-range sample');priorKeys.push(JSON.stringify([row.noTarget,row.duration,row.mode,row.seed,...row.initial]));record(row,true);prior++;}
  if(prior)process.stdout.write(`Resuming batch ${start}-${end}: ${prior}/${total} recorded samples\n`);
 }
 let index=0;
 try{for(const noTarget of [false,true])for(const duration of [50,900])for(const mode of [0,1])for(let seed=0;seed<count;seed++)for(let a=1;a<=6;a++)for(const b of full?[1,2,3,4,5,6]:[a]){
 const sample=index++;if(sample<start||sample>=end)continue;
 if(sample<start+prior){if(priorKeys[sample-start]!==JSON.stringify([noTarget,duration,mode,seed,a,b]))throw new Error('Partial trace sample allocation mismatch');continue;}
 // Optional independent preallocated streams per assigned initial-pair cell for manual distribution tests.
 const cell=independent?`:${a}:${b}`:'';const words=seededWords(`AB focus force ${duration}:${mode}:${seed}${cell}`),mix=seededWords(`AB focus target ${duration}:${mode}:${seed}${cell}`);vi.spyOn(Math,'random').mockImplementation(()=>words()/4294967296);Object.assign(capture.prototype,{a:true,b:true,c:false,noTarget,mixRandom:()=>mix()/4294967296});
 const {doc}=environment(388,842),storage={getItem:()=>JSON.stringify({version:1,id:'focus',values:[a,b],total:a+b}),setItem:()=>{}},dice=new FreeDice({sound:false,persistence:{key:'focus',storage}});let time=0,launch:unknown,error:string|undefined,results=0,steps=0;const retries=[0,0];
 dice.on('error',e=>{error=e.message;});dice.on('result',()=>results++);capture.onAdvance=n=>{steps+=n;};capture.onRecover=i=>{retries[i]!++;};
 try{await dice.open();const runtime=internalRuntime.get(dice)!,tick=(t:number)=>{time=t;capture.renderers.at(-1)!.loop?.(t);};tick(0);for(let i=0;i<60;i++)tick(time+1000/120);expect(runtime.debug.dice.map(d=>upwardFace(d.quaternion))).toEqual([a,b]);const start=runtime.debug.dice.map(d=>d.quaternion.clone());dice.on('dragStart',()=>{maxJump=Math.max(maxJump,...runtime.debug.dice.map((d,i)=>orientationPath(d.quaternion,start[i]!)));});
 capture.onLaunch=(impulses,poses)=>{maxLaunchMismatch=Math.max(maxLaunchMismatch,...poses!.map((p,i)=>orientationPath(p.rotation,runtime.debug.dice[i]!.quaternion)));launch=JSON.parse(JSON.stringify({impulses,poses}));};
 const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;prototypeGesture(dice,zone,{viewport:0,mode,direction:1,strength:2,duration},time,tick,()=>{capture.prototype.initial=runtime.debug.dice.map(d=>({position:{x:d.position.x,y:d.position.y,z:d.position.z},rotation:{x:d.quaternion.x,y:d.quaternion.y,z:d.quaternion.z,w:d.quaternion.w}}));});for(let i=0;i<7500&&dice.state!=='result'&&!error;i++)tick(time+1000/120);if(dice.state!=='result')error??='timeout';record({index:sample,noTarget,duration,mode,seed,initial:[a,b],values:dice.lastResult?.values??null,retries,steps,results,error:error??null,launch,jump:maxJump,mismatch:maxLaunchMismatch});
 }finally{dice.destroy();capture.renderers.length=0;capture.onLaunch=undefined;capture.onAdvance=undefined;capture.onRecover=undefined;capture.physics=undefined;capture.prototype.initial=[];vi.clearAllMocks();vi.unstubAllGlobals();}
 }}finally{vi.restoreAllMocks();vi.unstubAllGlobals();}
 const after=Object.fromEntries(await Promise.all(Object.keys(before).map(async p=>[p,await hash(p)])));
 const summary={purpose:'focused diagnostic only, no certification',count,full,independent,schemaVersion:batched?3:2,trace,start,end,attempted,completed,errors:errorCount,maxJump,maxLaunchMismatch,groups:groups.map(g=>({...g,tests:g.conditionalCounts.map(contingency)})),originalHashesBefore:before,originalHashesAfter:after};
 if(batched){const checkpoint=prefix+'.checkpoint.json',temporary=checkpoint+'.tmp';writeFileSync(temporary,JSON.stringify({...summary,traceHash:await hash(trace)},null,2));renameSync(temporary,checkpoint);}else writeFileSync(prefix+'.json',JSON.stringify(summary,null,2));
 expect(after).toEqual(before);expect(maxJump).toBeLessThan(1e-7);expect(maxLaunchMismatch).toBeLessThan(1e-7);expect(errorCount).toBe(0);
});
