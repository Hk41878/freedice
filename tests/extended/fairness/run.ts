import { writeFileSync,appendFileSync,existsSync } from 'node:fs';
import process from 'node:process';
import { createPhysics,PHYSICS } from '../../../src/physics/createPhysics';
import { createThrowImpulses,createSlingshotImpulses } from '../../../src/input/throwImpulses';
import { createRollSession } from '../../../src/results/rollSession';
import { floatingPose } from '../../../src/rendering/floatingDice';
import { createSettlingTracker } from '../../../src/results/settling';
import { upwardFace } from '../../../src/results/upwardFace';
import { sampleD6 } from '../../../src/fallback/random';
import { chi,contingency,intervals } from './statistics';
const prefix='docs/fairness-M07-',trace=prefix+'rolls.jsonl';
if(existsSync(trace))throw new Error('Preserve existing fairness evidence before another run');
let seed=20261127;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const zero=(n:number)=>Array<number>(n).fill(0),matrix=(n:number,m:number)=>Array.from({length:n},()=>zero(m));
const rows:{values:number[];recoveries:number[];initial:(number|null)[];stratum:number}[]=[];
function analyze(data:typeof rows){const faces=[zero(6),zero(6)],totals=zero(11),pairs=matrix(6,6),lags=[matrix(6,6),matrix(6,6)],strata=[matrix(18,6),matrix(18,6)],recovery=[matrix(2,6),matrix(2,6)],initial=[zero(6),zero(6)];
 data.forEach((row,i)=>{const [a,b]=row.values as [number,number];totals[a+b-2]!++;pairs[a-1]![b-1]!++;for(let d=0;d<2;d++){const v=row.values[d]!-1;faces[d]![v]!++;strata[d]![row.stratum]![v]!++;recovery[d]![row.recoveries[d]!>0?1:0]![v]!++;const first=row.initial[d];if(first)initial[d]![first-1]!++;if(i>0)lags[d]![data[i-1]!.values[d]!-1]![v]!++;}});
 const tests:Record<string,ReturnType<typeof chi>>={};faces.forEach((f,d)=>{tests[`face${d}`]=chi(f,zero(6).map(()=>data.length/6),5);tests[`lag${d}`]=contingency(lags[d]!);tests[`strata${d}`]=contingency(strata[d]!);if(recovery[d]!.every(r=>r.reduce((a,b)=>a+b,0)>0))tests[`recovery${d}`]=contingency(recovery[d]!);strata[d]!.forEach((f,s)=>{tests[`stratum${s}die${d}`]=chi(f,zero(6).map(()=>f.reduce((a,b)=>a+b,0)/6),5);});
 for(const [name,levels,group]of [['mode',2,(s:number)=>Math.floor(s/9)],['direction',3,(s:number)=>Math.floor(s%9/3)],['strength',3,(s:number)=>s%3]] as const){const table=matrix(levels,6);strata[d]!.forEach((f,s)=>f.forEach((n,v)=>table[group(s)]![v]!+=n));tests[`${name}${d}`]=contingency(table);}});
 tests.pairs=contingency(pairs);tests.totals=chi(totals,[1,2,3,4,5,6,5,4,3,2,1].map(n=>n*data.length/36),10);
 const failures=Object.entries(tests).filter(([,t])=>t.adequate&&t.p<=.000002).map(([name])=>name);
 if(faces.some(f=>f.some(n=>Math.abs(n/data.length-1/6)>.02)))failures.push('face-effect');
 if(totals.some((n,i)=>Math.abs(n/data.length-[1,2,3,4,5,6,5,4,3,2,1][i]!/36)>.02))failures.push('total-effect');
 return {n:data.length,faces:faces.map(intervals),initialValidFaces:initial.map(intervals),totals:intervals(totals),pairs,lags,strata,recovery,tests,failures};}
const fallback=[] as typeof rows;
for(let i=0;i<100000;i++)fallback.push({values:[sampleD6(words=>{random();words[0]=seed;}),sampleD6(words=>{random();words[0]=seed;})],stratum:i%18,recoveries:[0,0],initial:[null,null]});
const fallbackResult=analyze(fallback);
const rejectedTail=[4294967292,4294967293,4294967294,4294967295].map(tail=>{let draws=0;const value=sampleD6(words=>{words[0]=draws++===0?tail:0;});return {tail,draws,value};});
seed=20261127;
const created=await createPhysics(undefined,{floatingDice:true});if(!created.ok)throw created.error;
const physics=created.physics;let failure:string|undefined;const started=Date.now();
writeFileSync(trace,'');
try{for(let attempt=0;attempt<101000&&rows.length<100000;attempt++){
 const stratum=attempt%18,mode=Math.floor(stratum/9),direction=Math.floor(stratum%9/3)-1,strength=stratum%3;
 const speed=[.18,.5,.95][strength]!*(.95+.1*random()),velocity={x:direction*speed*.5,z:-speed};
 const impulses=mode?createSlingshotImpulses({x:-direction*.004,z:.008},[.15,.5,.95][strength]!,{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse},random):createThrowImpulses(velocity,{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse},random);
 const time=random()*3.6,poses=[floatingPose(time,0),floatingPose(time,1)] as const;
 const recoveries=[0,0],initial:(number|null)[]=[null,null],trackers=[createSettlingTracker(),createSettlingTracker()];let settled=false,error:string|undefined;
 const session=createRollSession({snapshot:()=>physics.snapshot(),preserve:i=>physics.preserve(i),recover:i=>{recoveries[i]!++;const pair=createThrowImpulses({x:(random()-.5)*.25,z:-.45},{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse},random);physics.recover(i,pair[i]!);}}, {settled:()=>{settled=true;},result:()=>{},error:e=>{error=e.message;}});
 let values:number[]=[]; // settle event supplies the physically detected values.
 session.dispose();
 const actual=createRollSession({snapshot:()=>physics.snapshot(),preserve:i=>physics.preserve(i),recover:i=>{recoveries[i]!++;const pair=createThrowImpulses({x:(random()-.5)*.25,z:-.45},{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse},random);physics.recover(i,pair[i]!);}}, {settled:r=>{values=[...r.values];settled=true;},result:()=>{},error:e=>{error=e.message;}});
 try{physics.launch(impulses,poses);actual.start();for(let step=0;step<7200&&!settled&&!error;step++){physics.advance(PHYSICS.timestep);const states=physics.snapshot();states.forEach((state,i)=>{if(initial[i]===null&&trackers[i]!.update(state,PHYSICS.timestep))initial[i]=upwardFace(state.rotation)??0;});actual.update(PHYSICS.timestep);}}
 catch(cause){error=String(cause);}
 actual.dispose();
 const record={attempt,stratum,mode,direction,strength,seed,values,recoveries,initial,error:error??(!settled?'timeout':null)};appendFileSync(trace,JSON.stringify(record)+'\n');
 if(record.error){failure=`attempt ${attempt}: ${record.error}`;break;}
 rows.push({values,recoveries,initial,stratum});
 if(rows.length===1000){const look=analyze(rows);if(look.failures.length||rows.filter(r=>r.recoveries.some(Boolean)).length/rows.length>.05){failure='preregistered safety look failed: '+look.failures.join(',');break;}}
 if(rows.length%1000===0)console.log(`${rows.length} completed`);
 }}finally{physics.dispose();}
const production=analyze(rows),recovered=rows.filter(r=>r.recoveries.some(Boolean)).length;
if(production.failures.length)failure??='final statistical gate failed';
const report={seed:20261127,target:100000,attempted:rows.length+(failure?.startsWith('attempt ')?1:0),completed:rows.length,recovered,failed:failure?.startsWith('attempt ')?1:0,stoppedReason:failure??null,elapsedMs:Date.now()-started,environment:{node:process.version,platform:process.platform,arch:process.arch},production,fallback:{...fallbackResult,rejectedTail},status:failure||rows.length<100000?'FAIL':'PASS'};
writeFileSync(prefix+'results.json',JSON.stringify(report,null,2));writeFileSync(prefix+'report.md',`# M07-B01 fairness results\n\nOutcome: **${report.status}**. Attempted ${report.attempted}, completed ${rows.length}, recovered ${recovered}, failed ${report.failed}.\n\nStop reason: ${report.stoppedReason??'none'}. Target100,000 completed ${rows.length>=100000?'met':'NOT met; stopped under safety policy'}.\n\nProduction faces: ${JSON.stringify(production.faces)}\n\nStatistical failures: ${production.failures.join(', ')}. Detailed p values, effects, intervals, strata, lag/pair/recovery tables and initial observations in fairness-M07-results.json; every attempt in fairness-M07-rolls.jsonl.\n\nControlled canonical100mm square floating launch cohort only; no browser-runtime gesture equivalence or global fairness claim. Nondefault and experimental profiles remain unverified separately. Fallback100,000 pairs and rejected-tail boundary results are separate. See preregistered protocol. No physics/RNG changes.\n`);
if(report.status==='FAIL')process.exitCode=1;
