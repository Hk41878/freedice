// CPU preparation only: no WebGL/GPU or browser frame-rate claim.
import { build } from 'vite';
import process from 'node:process';
import { performance } from 'node:perf_hooks';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const directory = await mkdtemp(join(tmpdir(), 'freedice-render-cpu-'));
try {
  await build({ configFile:false, logLevel:'silent', build:{outDir:directory,emptyOutDir:false,
    lib:{entry:resolve('src/rendering/gestureMotion.ts'),formats:['es'],fileName:()=> 'motion.mjs'}}});
  const {createGestureMotion}=await import(pathToFileURL(join(directory,'motion.mjs')).href);
  const poses=[-.012,.012].map(x=>({position:{x,y:.04,z:.025},rotation:{x:0,y:0,z:0,w:1}}));
  const motion=createGestureMotion(poses);
  for(let i=0;i<1000;i++)motion.advance(poses,1/60);
  const batches=[];
  for(let batch=0;batch<10;batch++){
    const start=performance.now();
    for(let i=0;i<10000;i++)motion.advance(poses,1/60);
    batches.push(performance.now()-start);
  }
  motion.dispose();
  console.log(JSON.stringify({scope:'two-die gesture smoothing CPU only, warmed 1000 calls; ten batches of 10000; excludes WebGL, DOM, physics and render submission',node:process.version,batchMs:batches,meanMsPerCall:batches.reduce((a,b)=>a+b,0)/100000},null,2));
} finally {await rm(directory,{recursive:true,force:true});}
