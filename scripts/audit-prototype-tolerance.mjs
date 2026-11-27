import {createReadStream,writeFileSync,existsSync} from 'node:fs';
import {createInterface} from 'node:readline';
const target='docs/fairness-prototype-impulse-tolerance.json';if(existsSync(target))throw new Error('Preserve existing audit');
const controls=new Map(),groups={};let compared=0,linearMismatches=0,maxMagnitudeDifference=0,maxAngular=0,maxLinear=0,maxLinearDifference=0,materialLinearDifferences=0;
for await(const line of createInterface({input:createReadStream('docs/fairness-prototype-rolls.jsonl'),crlfDelay:Infinity})){const row=JSON.parse(line);if(!row.launch)continue;const key=row.phase+':'+row.index,pair=row.launch.impulses;
 if(row.condition==='control'){controls.set(key,pair);continue;}const base=controls.get(key);if(!base)throw new Error('Missing control');compared++;
 if(JSON.stringify(pair.map(p=>p.linear))!==JSON.stringify(base.map(p=>p.linear)))linearMismatches++;const difference=Math.max(...pair.map((p,d)=>Math.hypot(...['x','y','z'].map(axis=>p.linear[axis]-base[d].linear[axis]))));maxLinearDifference=Math.max(maxLinearDifference,difference);if(difference>1e-12)materialLinearDifferences++;
 pair.forEach((p,d)=>{const magnitude=Math.hypot(...Object.values(p.angular));maxMagnitudeDifference=Math.max(maxMagnitudeDifference,Math.abs(magnitude-Math.hypot(...Object.values(base[d].angular))));maxAngular=Math.max(maxAngular,magnitude);maxLinear=Math.max(maxLinear,Math.hypot(...Object.values(p.linear)));});
 if(row.condition==='C'&&row.phase==='validation'){const group=row.mode+':'+row.direction+':'+row.strength;if(!groups[group])groups[group]={n:0,x:0,y:0,z:0,magnitude:0};pair.forEach(p=>{const g=groups[group];g.n++;g.x+=p.linear.x;g.y+=p.linear.y;g.z+=p.linear.z;g.magnitude+=Math.hypot(...Object.values(p.linear));});}
}
writeFileSync(target,JSON.stringify({compared,linearMismatches,maxLinearDifference,materialLinearDifferences,tolerance:1e-12,maxMagnitudeDifference,maxAngular,maxLinear,validationLinearMeans:Object.fromEntries(Object.entries(groups).map(([k,g])=>[k,{n:g.n,x:g.x/g.n,y:g.y/g.n,z:g.z/g.n,magnitude:g.magnitude/g.n}]))},null,2));
