import { readFileSync,writeFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createPhysics,PHYSICS } from '../../../src/physics/createPhysics';
import { createThrowImpulses,createSlingshotImpulses } from '../../../src/input/throwImpulses';
import { createRollSession } from '../../../src/results/rollSession';
import { floatingPose } from '../../../src/rendering/floatingDice';
import { createSettlingTracker,SETTLING } from '../../../src/results/settling';
import { upwardFace } from '../../../src/results/upwardFace';
import { DEFAULT_AREA,insideArea } from '../../../src/types/playingArea';
import { sampleD6 } from '../../../src/fallback/random';
import { chi,contingency,intervals } from './statistics';
import { seededWords } from './randomSource';
const output='docs/fairness-M07-diagnostic.json';if(existsSync(output))throw new Error('Preserve previous diagnostic before rerun');
const originalFiles=['results.json','rolls.jsonl','protocol.md','report.md'].map(name=>'docs/fairness-M07-'+name);
const hashes=()=>Object.fromEntries(originalFiles.map(path=>[path,createHash('sha256').update(readFileSync(path)).digest('hex')]));const before=hashes();
const originals=readFileSync(originalFiles[1]!,'utf8').trim().split('\n').map(line=>JSON.parse(line) as {values:number[];recoveries:number[];seed:number});
let seed=20261127;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const created=await createPhysics(undefined,{floatingDice:true});if(!created.ok)throw created.error;const physics=created.physics;
const replay=[];
try{for(let attempt=0;attempt<originals.length;attempt++){
 const stratum=attempt%18,mode=Math.floor(stratum/9),direction=Math.floor(stratum%9/3)-1,strength=stratum%3,speed=[.18,.5,.95][strength]!*(.95+.1*random());
 const limits={linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse};
 const impulses=mode?createSlingshotImpulses({x:-direction*.004,z:.008},[.15,.5,.95][strength]!,limits,random):createThrowImpulses({x:direction*speed*.5,z:-speed},limits,random);
 const time=random()*3.6,poses=[floatingPose(time,0),floatingPose(time,1)] as const;
 const trackers=[createSettlingTracker(),createSettlingTracker()],ages=[0,0],stable=[false,false],accepted=[false,false],initial:unknown[]=[null,null],events:unknown[]=[],retries=[0,0];
 let seconds=0,error:string|undefined,values:number[]|undefined;const collisions={dice:0,table:0};
 const session=createRollSession({snapshot:()=>{const states=physics.snapshot();states.forEach((state,i)=>{if(!accepted[i]){ages[i]!+=PHYSICS.timestep;stable[i]=trackers[i]!.update(state,PHYSICS.timestep);if(initial[i]===null&&stable[i])initial[i]={seconds,state,value:upwardFace(state.rotation)??null,onFloor:Math.abs(state.position.y-.008)<=SETTLING.floorTolerance&&insideArea(state.position,DEFAULT_AREA,.007)};}});return states;},preserve:i=>{accepted[i]=true;physics.preserve(i);},recover:i=>{
 const states=physics.snapshot(),state=states[i]!,value=upwardFace(state.rotation),onFloor=Math.abs(state.position.y-.008)<=SETTLING.floorTolerance&&insideArea(state.position,DEFAULT_AREA,.007);
 const edgeClearance=Math.min(...DEFAULT_AREA.map((a,j)=>{const b=DEFAULT_AREA[(j+1)%4]!;return ((b.x-a.x)*(state.position.z-a.z)-(b.z-a.z)*(state.position.x-a.x))/Math.hypot(b.x-a.x,b.z-a.z);}));
 events.push({die:i,attempt:++retries[i]!,seconds,age:ages[i],stable:stable[i],value:value??null,onFloor,causes:[...(!stable[i]?['timeout-moving']:[]),...(stable[i]&&value===undefined?['stable-ambiguous-tilted']:[]),...(stable[i]&&!onFloor?['stable-off-floor-or-edge']:[])],edgeClearance,otherDistance:Math.hypot(state.position.x-states[1-i]!.position.x,state.position.y-states[1-i]!.position.y,state.position.z-states[1-i]!.position.z),state});
 const pair=createThrowImpulses({x:(random()-.5)*.25,z:-.45},limits,random);physics.recover(i,pair[i]!);ages[i]=0;trackers[i]!.reset();
 }},{settled:r=>{values=[...r.values];},result:()=>{},error:e=>{error=e.message;}});
 physics.launch(impulses,poses);session.start();for(let step=0;step<7200&&!values&&!error;step++){physics.advance(PHYSICS.timestep);seconds+=PHYSICS.timestep;for(const impact of physics.drainImpacts())collisions[impact.kind]++;session.update(PHYSICS.timestep);}
 session.dispose();replay.push({attempt,stratum,mode,direction,strength,seconds,values,error:error??null,retries,events,initial,collisions,poses,impulses,matches:JSON.stringify(values)===JSON.stringify(originals[attempt]!.values)&&JSON.stringify(retries)===JSON.stringify(originals[attempt]!.recoveries)&&seed===originals[attempt]!.seed});
 }}finally{physics.dispose();}
function fallback(source?: (words:Uint32Array<ArrayBuffer>)=>void){const faces=[Array<number>(6).fill(0),Array<number>(6).fill(0)],pairs=Array.from({length:6},()=>Array<number>(6).fill(0));for(let i=0;i<10000;i++){const a=sampleD6(source)-1,b=sampleD6(source)-1;faces[0]![a]!++;faces[1]![b]!++;pairs[a]![b]!++;}return {pairs,faces:faces.map(intervals),uniformity:faces.map(f=>chi(f,Array<number>(6).fill(10000/6),5)),independence:contingency(pairs)};}
const words=seededWords('FreeDice M07 diagnostic v1');
const seeded=fallback(array=>{array[0]=words();});
// Passing undefined invokes the exact production default crypto.getRandomValues path.
const cryptoResult=fallback();
const sim=seededWords('M07 power diagnostic v1');let fairEffect=0,alternativeEffect=0,alternativeSignificant=0;
for(let replicate=0;replicate<10000;replicate++){const fair=Array<number>(6).fill(0),alternative=Array<number>(6).fill(0);for(let i=0;i<1000;i++){const u=sim()/4294967296;fair[Math.floor(u*6)]!++;const alt=u<1/6+.02?0:1+Math.min(4,Math.floor((u-(1/6+.02))/(1-(1/6+.02))*5));alternative[alt]!++;}if(fair.some(n=>Math.abs(n/1000-1/6)>.02))fairEffect++;if(alternative.some(n=>Math.abs(n/1000-1/6)>.02))alternativeEffect++;if(chi(alternative,Array<number>(6).fill(1000/6),5).p<=.000002)alternativeSignificant++;}
writeFileSync(output,JSON.stringify({purpose:'diagnostic only, not certification',originalHashes:before,originalHashesAfter:hashes(),exactReplayMatches:replay.filter(r=>r.matches).length,replay,source:'SHA256 seed:counter UTF8, uint32 little-endian, no LCG low-bit stream',fallback:{seeded,crypto:cryptoResult},power:{replicates:10000,n:1000,oneFaceDelta:.02,fairEffectRate:fairEffect/10000,alternativeEffectRate:alternativeEffect/10000,alternativeSignificantRate:alternativeSignificant/10000}},null,2));
