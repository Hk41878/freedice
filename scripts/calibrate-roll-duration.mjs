// Isolated temporary builds only: never rewrites production PHYSICS or changes outcomes after launch.
import process from 'node:process';
import { mkdtempSync,writeFileSync,readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve,join,dirname } from 'node:path';
import { fileURLToPath,pathToFileURL } from 'node:url';
import { build } from 'vite';
const project=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const directory=mkdtempSync(join(tmpdir(),'freedice-calibration-'));
const physicsPath=join(project,'src/physics/createPhysics.ts');
const original=readFileSync(physicsPath,'utf8');
const file=p=>JSON.stringify(join(project,p));
const profileIndex=process.argv.indexOf('--profiles');
const recorded=profileIndex>=0?JSON.parse(readFileSync(resolve(project,process.argv[profileIndex+1]),'utf8')).report.map(item=>item.profile):undefined;
const profiles=process.argv.includes('--screen')?[
 {name:'baseline',target:null,friction:.5,restitution:.3,linearDamping:.1,angularDamping:.15},
 {name:'candidate-3',target:3,friction:.15,restitution:.5,linearDamping:.06,angularDamping:.08},
 {name:'candidate-5',target:5,friction:.06,restitution:.65,linearDamping:.04,angularDamping:.05},
 {name:'candidate-8',target:8,friction:.02,restitution:.75,linearDamping:.02,angularDamping:.025},
 {name:'candidate-low-friction',target:8,friction:.01,restitution:.85,linearDamping:.015,angularDamping:.02},
]:(recorded??JSON.parse(process.env.FREEDICE_CALIBRATION_PROFILES??'[]'));
if(!profiles.length)throw new Error('Provide --screen, --profiles report.json, or FREEDICE_CALIBRATION_PROFILES JSON');
const seeds=process.argv.includes('--screen')?[123,987]:[123,987,314159,271828];
const directions=process.argv.includes('--screen')?[.2]:[-.6,0,.6];
const source=join(directory,'measure.ts');
writeFileSync(source,`
import {createPhysics,PHYSICS} from ${file('src/physics/createPhysics.ts')};
import {createRollSession} from ${file('src/results/rollSession.ts')};
import {createThrowImpulses,createSlingshotImpulses} from ${file('src/input/throwImpulses.ts')};
import {createCamera,resizeCamera,setRollingDistance} from ${file('src/camera/createCamera.ts')};
import {playingLayout} from ${file('demo/playingLayout.ts')};
import {floatingPose} from ${file('src/rendering/floatingDice.ts')};
import {insideArea} from ${file('src/types/playingArea.ts')};
import {Group} from ${file('node_modules/three/build/three.module.js')};
export async function measure(){
 const samples=[];
 for(const mode of ['swipe','slingshot']) for(const strength of [.2,.5,1]) for(const direction of ${JSON.stringify(directions)}) for(const seed of ${JSON.stringify(seeds)}) {
  let rng=seed;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
  const camera=createCamera();setRollingDistance(camera,25);resizeCamera(camera,390,844);
  const stage=new Group();stage.scale.setScalar(100);const area=playingLayout(camera,stage,390,844);
  const result=await createPhysics(undefined,{floatingDice:true});if(!result.ok)throw result.error;
  const physics=result.physics;let elapsed=0,recoveries=0,error='',faces,escaped=false,belowFloor=false,maxHeight=0;
  const limits={linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse};
  const session=createRollSession({area:()=>area,snapshot:()=>physics.snapshot(),preserve:i=>physics.preserve(i),recover:i=>{
   recoveries++;physics.recover(i,createThrowImpulses({x:(random()-.5)*.25,z:-.45},limits,random)[i]);}},
   {settled:r=>{faces=r.values;},result:()=>{},error:e=>{error=e.message;}});
  try {
   physics.setArea(area);session.start();
   const impulses=mode==='swipe'?createThrowImpulses({x:direction*strength,z:-strength},limits,random):createSlingshotImpulses({x:direction*.02,z:.02},strength,limits,random);
   const poses=[0,1].map(i=>{const p=floatingPose(seed*.001,i);return {position:{x:i===0?-.012:.012,y:mode==='swipe'?.065:.035,z:mode==='swipe'?-.005:.025},rotation:{x:p.rotation.x,y:p.rotation.y,z:p.rotation.z,w:p.rotation.w}};});
   physics.launch(impulses,poses);
   for(let step=0;step<6000&&session.phase==='rolling';step++){elapsed+=PHYSICS.timestep;physics.advance(PHYSICS.timestep);session.update(PHYSICS.timestep);physics.drainImpacts();for(const body of physics.snapshot()){maxHeight=Math.max(maxHeight,body.position.y);if(!insideArea(body.position,area,-.001))escaped=true;if(body.position.y<.003)belowFloor=true;}}
   samples.push({mode,strength,direction,seed,settled:session.phase==='transition',seconds:Number(elapsed.toFixed(4)),recoveries,error,faces,escaped,belowFloor,maxHeight:Number(maxHeight.toFixed(4))});
  } finally {session.dispose();physics.dispose();}
 }
 return samples;
}`);
const report=[];
for(const [i,profile] of profiles.entries()) {
 const overrides=Object.entries(profile).filter(([key])=>['friction','restitution','linearDamping','angularDamping'].includes(key));
 const patched=original.replace(/export const PHYSICS = \{[\s\S]*?\} as const;/,block=>overrides.reduce((text,[key,value])=>{
  if(!Number.isFinite(value)||value<0||value>1)throw new Error('Invalid calibration coefficient');
  return text.replace(new RegExp(key+': [0-9.]+'),key+': '+value);
 },block));
 const output=join(directory,String(i));
 await build({configFile:false,root:project,logLevel:'silent',plugins:[{name:'isolated-physics-profile',enforce:'pre',transform(code,id){if(id===physicsPath)return {code:patched,map:null};}}],
  build:{outDir:output,emptyOutDir:false,minify:false,lib:{entry:source,formats:['es'],fileName:()=> 'measure.mjs'}}});
 const {measure}=await import(pathToFileURL(join(output,'measure.mjs')).href);
 const samples=await measure(),completed=samples.filter(s=>s.settled),times=completed.map(s=>s.seconds).sort((a,b)=>a-b);
 const percentile=p=>times[Math.max(0,Math.ceil(times.length*p)-1)]??null;
 const recoveryRolls=samples.filter(s=>s.recoveries>0).length;
 const summary={completed:completed.length,total:samples.length,min:times[0]??null,p10:percentile(.1),median:percentile(.5),p90:percentile(.9),max:times.at(-1)??null,recoveryRolls,
  recoveries:samples.reduce((n,s)=>n+s.recoveries,0),escapedRolls:samples.filter(s=>s.escaped).length,belowFloorRolls:samples.filter(s=>s.belowFloor).length,
  faces:Object.fromEntries([1,2,3,4,5,6].map(face=>[face,completed.reduce((n,s)=>n+s.faces.filter(f=>f===face).length,0)])),
  withinOneSecond:profile.target==null?null:completed.filter(s=>Math.abs(s.seconds-profile.target)<=1).length,
  modes:Object.fromEntries(['swipe','slingshot'].map(mode=>{const t=completed.filter(s=>s.mode===mode).map(s=>s.seconds).sort((a,b)=>a-b);return [mode,{min:t[0],median:t[Math.floor(t.length/2)],max:t.at(-1)}];}))};
 report.push({profile,summary,samples});process.stderr.write(JSON.stringify({profile,summary})+'\n');
}
if(readFileSync(physicsPath,'utf8')!==original)throw new Error('Production physics changed unexpectedly');
process.stdout.write(JSON.stringify({node:process.version,method:'Isolated Vite transform of four coefficients only. Same seeded gestures per profile; real fixed-step physics/settling/recovery. Simulation seconds, no duration enforcement. Small calibration sample, not fairness proof.',report},null,2)+'\n');
