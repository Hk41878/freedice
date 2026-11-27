import {Quaternion,Vector3} from 'three';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {D6_FACES} from '../src/types/d6Faces.ts';
import {seededWords} from '../tests/extended/fairness/randomSource.ts';
import {uniformOrientation,orientationPath} from '../tests/extended/fairness/orientationDiagnostic.ts';
const output='docs/fairness-short-mixing-screen.json';
if(existsSync(output))throw new Error('Preserve existing screen evidence');
const planHash=createHash('sha256').update(readFileSync('docs/fairness-short-mixing-plan.md')).digest('hex');
const rows=[];
for(const [blendMs,smoothingMs] of [[600,50],[35,50],[35,5]])for(const hz of [60,120])for(const releaseMs of [35,50]){
 let worstMemory=0,peakSpeed=0,trajectories=0;
 for(let seed=0;seed<32;seed++){
  const words=seededWords(`short mixing screen:${seed}`),target=uniformOrientation(()=>words()/4294967296),ends=[];
  for(const face of D6_FACES){const start=new Quaternion().setFromUnitVectors(new Vector3(...face.normal),new Vector3(0,1,0)),display=start.clone();let t=0;
   while(t<releaseMs-1e-9){const dt=Math.min(1000/hz,releaseMs-t);t+=dt;const u=Math.min(1,t/blendMs),weight=u*u*u*(u*(u*6-15)+10),next=start.clone().slerp(target,weight),before=display.clone();display.slerp(next,-Math.expm1(-dt/smoothingMs));peakSpeed=Math.max(peakSpeed,orientationPath(before,display)/(dt/1000));}
   ends.push(display);trajectories++;
  }
  for(let a=0;a<ends.length;a++)for(let b=a+1;b<ends.length;b++)worstMemory=Math.max(worstMemory,orientationPath(ends[a],ends[b]));
 }
 rows.push({blendMs,smoothingMs,hz,releaseMs,trajectories,worstMemoryRadians:worstMemory,peakRadiansPerSecond:peakSpeed,memoryPass:worstMemory<=.01,continuityPass:peakSpeed<=30});
}
writeFileSync(output,JSON.stringify({purpose:'paired kinematic screen only; no fairness certification',planHash,rows},null,2));
console.log(rows);
