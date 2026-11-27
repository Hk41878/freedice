import {createReadStream,writeFileSync,appendFileSync,existsSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {createPhysics,PHYSICS} from '../../../src/physics/createPhysics';
import type {DemoImpulse,ReleasePose} from '../../../src/physics/createPhysics';
import {DEFAULT_PHYSICS} from '../../../src/core/configuration';
import {createRollSession} from '../../../src/results/rollSession';
import {createThrowImpulses,clampVector} from '../../../src/input/throwImpulses';
import {upwardFace} from '../../../src/results/upwardFace';
import {D6_FACES} from '../../../src/types/d6Faces';
import {insideArea} from '../../../src/types/playingArea';
import type {PlayingArea} from '../../../src/types/playingArea';
import {seededWords} from './randomSource';
import {chi,intervals} from './statistics';
import {uniformOrientation,isotropicVector,orientationPath,transformedUpScore} from './orientationDiagnostic';
import {Quaternion,Vector3} from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
type Input={attempt:number;stratum:number;values:number[];retries:number[];area:PlayingArea;launch:{impulses:[DemoImpulse,DemoImpulse];poses:[ReleasePose,ReleasePose]}};
const prefix='docs/fairness-physical-',output=prefix+'diagnostic.json',trace=prefix+'experiments.jsonl';if(existsSync(output)||existsSync(trace))throw new Error('Preserve existing diagnostic evidence');
const files=['docs/fairness-M07-results.json','docs/fairness-M07-rolls.jsonl','docs/fairness-M07-protocol.md','docs/fairness-M07-report.md','docs/fairness-M07-diagnostic.json','docs/fairness-M07-investigation.md','docs/fairness-M07-v2-results.json','docs/fairness-M07-v2-rolls.jsonl','docs/fairness-M07-v2-protocol.md','docs/fairness-M07-v2-parity.json','docs/fairness-M07-v2-report.md','docs/fairness-M07-v2-recovery-summary.json'];
async function hashFile(path:string){const hash=createHash('sha256');for await(const chunk of createReadStream(path))hash.update(chunk);return hash.digest('hex');}
async function hashes(){return Object.fromEntries(await Promise.all(files.map(async path=>[path,await hashFile(path)])));}
const before=await hashes(),selected:Input[]=[],counts=Array<number>(54).fill(0);
for await(const line of createInterface({input:createReadStream('docs/fairness-M07-v2-rolls.jsonl'),crlfDelay:Infinity})){const row=JSON.parse(line) as Input;if(counts[row.stratum]!<40){selected.push(row);counts[row.stratum]!++;}}
if(selected.length!==2160)throw new Error('Incomplete selected sample');
writeFileSync(prefix+'inputs.json',JSON.stringify(selected));
const conditions=['baseline','cube-flip','uniform-so3','isotropic-angular','angular-2x-capped','damping-10pct','friction-02','wide-table-4x'] as const;
let observer:((world:RAPIER.World)=>void)|undefined;
const originalStep=RAPIER.World.prototype.step;
RAPIER.World.prototype.step=function(...args:Parameters<typeof originalStep>){const value=originalStep.apply(this,args);observer?.(this);return value;};
const auditWords=seededWords('physical mapping audit');let mismatches=0;
for(let i=0;i<10000;i++){const q=uniformOrientation(()=>auditWords()/4294967296),scores=D6_FACES.map(f=>({value:f.value,score:transformedUpScore(q,f.normal)})).sort((a,b)=>b.score-a.score);const independent=scores[0]!.score>=Math.cos(8*Math.PI/180)&&scores[0]!.score-scores[1]!.score>=.2?scores[0]!.value:undefined;if(independent!==upwardFace(q))mismatches++;}
const mapping=D6_FACES.map(face=>{const q=new Quaternion().setFromUnitVectors(new Vector3(...face.normal),new Vector3(0,1,0));return {expected:face.value,detected:upwardFace(q)};});
writeFileSync(trace,'');const results=[];
try{for(const condition of conditions){
 const faces=[Array<number>(6).fill(0),Array<number>(6).fill(0)],initialFaces=[Array<number>(7).fill(0),Array<number>(7).fill(0)],paired6=[Array<number>(4).fill(0),Array<number>(4).fill(0)];let failed=0,recovered=0,events=0,originalMatches=0;const paths:number[]=[],flightPaths:number[]=[],floorTimes:number[]=[],contactSteps={floor:0,wall:0,dice:0};let inertia:unknown;
 for(const input of selected){
 const made=await createPhysics(undefined,{floatingDice:true,...(condition==='damping-10pct'?{physics:{...DEFAULT_PHYSICS,linearDamping:.01,angularDamping:.015}}:condition==='friction-02'?{physics:{...DEFAULT_PHYSICS,friction:.2}}:{})});if(!made.ok)throw made.error;
 const physics=made.physics,area=input.area.map(p=>({x:p.x*(condition==='wide-table-4x'?4:1),z:p.z*(condition==='wide-table-4x'?4:1)}));physics.setArea(area);
 const words=seededWords(`physical intervention ${input.attempt}`),random=()=>words()/4294967296,forceWords=seededWords(`physical recovery ${input.attempt}`),force=()=>forceWords()/4294967296;
 const poses=structuredClone(input.launch.poses),impulses=structuredClone(input.launch.impulses);
 poses.forEach(pose=>{const q=new Quaternion(pose.rotation.x,pose.rotation.y,pose.rotation.z,pose.rotation.w);if(condition==='cube-flip')q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI));if(condition==='uniform-so3')q.copy(uniformOrientation(random));pose.rotation={x:q.x,y:q.y,z:q.z,w:q.w};});
 impulses.forEach(impulse=>{if(condition==='isotropic-angular')impulse.angular=isotropicVector(Math.hypot(...Object.values(impulse.angular)),random);if(condition==='angular-2x-capped')impulse.angular=clampVector({x:impulse.angular.x*2,y:impulse.angular.y*2,z:impulse.angular.z*2},PHYSICS.maxAngularImpulse);});
 const path=[0,0],firstFloor:(number|null)[]=[null,null],firstFloorPath:(number|null)[]=[null,null],last=poses.map(p=>p.rotation),retries=[0,0],recoveries:unknown[]=[],first:unknown[]=[];let step=0,values:number[]|undefined,error:string|undefined;
 observer=world=>{const bodies:RAPIER.RigidBody[]=[];world.forEachRigidBody(body=>bodies.push(body));bodies.sort((a,b)=>a.handle-b.handle);if(inertia===undefined)inertia=bodies.map(body=>({mass:body.mass(),localCOM:body.localCom(),inertia:body.principalInertia(),principalFrame:body.principalInertiaLocalFrame(),shape:body.collider(0).shape}));
 bodies.forEach((body,i)=>{const q=body.rotation();path[i]!+=orientationPath(last[i]!,q);last[i]={...q};const seen=new Set<string>();world.contactPairsWith(body.collider(0),other=>{let contact=false;world.contactPair(body.collider(0),other,manifold=>{for(let j=0;j<manifold.numContacts();j++)if(manifold.contactDist(j)<=.0001)contact=true;});if(!contact)return;const kind=other.parent()?'dice':other.shape.type===RAPIER.ShapeType.ConvexPolyhedron?'floor':'wall';seen.add(kind);});for(const kind of seen)contactSteps[kind as keyof typeof contactSteps]++;if(seen.has('floor')&&firstFloor[i]===null){firstFloor[i]=step/120;firstFloorPath[i]=path[i]!;}});
 };
 const session=createRollSession({area:()=>area,snapshot:()=>physics.snapshot(),preserve:i=>{if(retries[i]===0)first.push({die:i,value:upwardFace(physics.snapshot()[i]!.rotation)});physics.preserve(i);},recover:i=>{retries[i]!++;const state=physics.snapshot()[i]!;recoveries.push({die:i,step,state,face:upwardFace(state.rotation)??null,onFloor:Math.abs(state.position.y-.008)<=.001&&insideArea(state.position,area,.007)});const pair=createThrowImpulses({x:(force()-.5)*.25,z:-.45},{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse},force);physics.recover(i,pair[i]!);}}, {settled:r=>{values=[...r.values];},result:()=>{},error:e=>{error=e.message;}});
 try{physics.launch(impulses,poses);session.start();for(step=1;step<=7200&&!values&&!error;step++){physics.advance(1/120);physics.drainImpacts();session.update(1/120);}if(!values&&!error)error='timeout';}
 catch(cause){error=String(cause);}finally{observer=undefined;session.dispose();physics.dispose();}
 if(error)failed++;else{if(retries.some(Boolean))recovered++;events+=retries.reduce((a,b)=>a+b,0);values!.forEach((v,d)=>{faces[d]![v-1]!++;paired6[d]![(input.values[d]===6?2:0)+(v===6?1:0)]!++;});if(JSON.stringify(values)===JSON.stringify(input.values))originalMatches++;}
 for(const item of first as {die:number;value:number}[])initialFaces[item.die]![item.value-1]!++;
 for(let d=0;d<2;d++){if(!first.some(p=>(p as {die:number}).die===d))initialFaces[d]![6]!++;paths.push(path[d]!);if(firstFloorPath[d]!==null)flightPaths.push(firstFloorPath[d]!);if(firstFloor[d]!==null)floorTimes.push(firstFloor[d]!);}
 appendFileSync(trace,JSON.stringify({condition,input:input.attempt,stratum:input.stratum,values:values??null,retries,error:error??null,path,firstFloor,firstFloorPath,first,recoveries})+'\n');
 }
 const summary=(xs:number[])=>({n:xs.length,mean:xs.reduce((a,b)=>a+b,0)/xs.length,p10:[...xs].sort((a,b)=>a-b)[Math.floor(xs.length*.1)],median:[...xs].sort((a,b)=>a-b)[Math.floor(xs.length*.5)],p90:[...xs].sort((a,b)=>a-b)[Math.floor(xs.length*.9)]});
 results.push({condition,attempted:selected.length,completed:selected.length-failed,failed,recovered,recoveryEvents:events,faces:faces.map(intervals),faceTests:faces.map(f=>chi(f,Array<number>(6).fill((selected.length-failed)/6),5)),initialFaces,originalMatches,paired6WithOriginal:paired6,orientationPath:summary(paths),pathToFirstFloor:summary(flightPaths),timeToFirstFloor:summary(floorTimes),contactSteps,inertia});console.log(`diagnostic ${condition} completed, failures ${failed}`);
 }}finally{observer=undefined;RAPIER.World.prototype.step=originalStep;}
writeFileSync(output,JSON.stringify({purpose:'fixed exploratory contrasts, not certification',originalHashesBefore:before,originalHashesAfter:await hashes(),selectedPerStratum:counts,mappingAudit:{uniformRotations:10000,mismatches,axisOrientations:mapping},results,environment:{node:process.version,platform:process.platform,arch:process.arch},recoveryVsOriginal:'Direct/fresh-world matched-input comparison, not an exact replay of reused browser worlds. All errors retained.'},null,2));
