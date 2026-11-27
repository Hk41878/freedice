// Small opt-in diagnostic, never part of routine tests or fairness acceptance.
import process from 'node:process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
const project=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const directory=mkdtempSync(join(tmpdir(),'freedice-roll-duration-'));
const source=join(directory,'measure.ts');
const file=p=>JSON.stringify(join(project,p));
writeFileSync(source,`
import {createPhysics,PHYSICS} from ${file('src/physics/createPhysics.ts')};
import {createRollSession} from ${file('src/results/rollSession.ts')};
import {createThrowImpulses,createSlingshotImpulses} from ${file('src/input/throwImpulses.ts')};
import {createCamera,resizeCamera,setRollingDistance} from ${file('src/camera/createCamera.ts')};
import {playingLayout} from ${file('demo/playingLayout.ts')};
import {Group} from ${file('node_modules/three/build/three.module.js')};
export async function measure(){
 const samples=[];
 for(const mode of ['swipe','slingshot']) for(const strength of [.2,.5,1]) for(const seed of [123,987]) {
  let rng=seed;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
  const camera=createCamera();setRollingDistance(camera,25);resizeCamera(camera,390,844);
  const stage=new Group();stage.scale.setScalar(100);const area=playingLayout(camera,stage,390,844);
  const result=await createPhysics(undefined,{floatingDice:true});if(!result.ok)throw result.error;
  const physics=result.physics;let elapsed=0,recoveries=0,error='';
  const limits={linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse};
  const session=createRollSession({area:()=>area,snapshot:()=>physics.snapshot(),preserve:i=>physics.preserve(i),
   recover:i=>{recoveries++;physics.recover(i,createThrowImpulses({x:(random()-.5)*.25,z:-.45},limits,random)[i]);}},
   {settled:()=>{},result:()=>{},error:e=>{error=e.message;}});
  try {
   physics.setArea(area);session.start();
   const impulses=mode==='swipe'?createThrowImpulses({x:.1*strength,z:-strength},limits,random):createSlingshotImpulses({x:.005,z:.02},strength,limits,random);
   const poses=[0,1].map(i=>({position:{x:i===0?-.012:.012,y:mode==='swipe'?.065:.035,z:mode==='swipe'?-.005:.025},rotation:{x:0,y:0,z:0,w:1}}));
   physics.launch(impulses,poses);
   for(let step=0;step<6000&&session.phase==='rolling';step++){elapsed+=PHYSICS.timestep;physics.advance(PHYSICS.timestep);session.update(PHYSICS.timestep);physics.drainImpacts();}
   samples.push({mode,strength,seed,settled:session.phase==='transition',simulationSeconds:Number(elapsed.toFixed(4)),recoveries,error});
  } finally {session.dispose();physics.dispose();}
 }
 const settled=samples.filter(s=>s.settled);
 return {method:'12 seeded representative throws; fixed simulation time from launch through validated stable settlement; excludes camera/result; no coefficient changes',viewport:[390,844],samples,
 summary:{completed:settled.length,total:samples.length,min:Math.min(...settled.map(s=>s.simulationSeconds)),max:Math.max(...settled.map(s=>s.simulationSeconds))}};
}`);
await build({configFile:false,root:project,logLevel:'silent',build:{outDir:join(directory,'output'),emptyOutDir:false,minify:false,
 lib:{entry:source,formats:['es'],fileName:()=> 'measure.mjs'}}});
const { measure }=await import(pathToFileURL(join(directory,'output/measure.mjs')).href);
process.stdout.write(JSON.stringify({node:process.version,...await measure()},null,2)+'\n');
