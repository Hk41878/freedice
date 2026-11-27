import {createReadStream,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {chi,contingency,intervals} from '../tests/extended/fairness/statistics.ts';
const target='docs/fairness-physical-cohort-analysis.json';if(existsSync(target))throw new Error('Preserve previous analysis');
const matrix=(n,m)=>Array.from({length:n},()=>Array(m).fill(0));const groups=Array.from({length:54},()=>({n:0,faces:matrix(2,6),recoveredFaces:matrix(2,6),plainFaces:matrix(2,6),releaseUp:[[],[]]}));
const torque=Array.from({length:2},()=>matrix(4,6)),linear=Array.from({length:2},()=>matrix(3,6)),previous=Array.from({length:3},()=>Array.from({length:2},()=>matrix(6,6))),last=Array(3),angles=[[],[]],magnitudes=[[],[]],angularAxisY4=[[],[]];
let n=0;const recovered=matrix(2,6),notRecovered=matrix(2,6),initialValid=matrix(2,6),changedInitial=matrix(2,6);
for await(const line of createInterface({input:createReadStream('docs/fairness-M07-v2-rolls.jsonl'),crlfDelay:Infinity})){const row=JSON.parse(line),g=groups[row.stratum];n++;g.n++;
 for(let d=0;d<2;d++){const v=row.values[d]-1;g.faces[d][v]++;const rec=row.retries[d]>0;(rec?recovered:notRecovered)[d][v]++;(rec?g.recoveredFaces:g.plainFaces)[d][v]++;
 const impulse=row.launch.impulses[d],pose=row.launch.poses[d];const a=Math.hypot(...Object.values(impulse.angular)),l=Math.hypot(...Object.values(impulse.linear));torque[d][Math.min(3,Math.floor(a/1e-6))][v]++;linear[d][l<.00125?0:l<.002?1:2][v]++;const q=pose.rotation,up=1-2*(q.x*q.x+q.z*q.z);g.releaseUp[d].push(up);angles[d].push(Math.acos(Math.max(-1,Math.min(1,up))));magnitudes[d].push(a);angularAxisY4[d].push((impulse.angular.y/a)**4);
 const prior=last[row.viewport];if(prior)previous[row.viewport][d][prior[d]-1][v]++;
 const first=row.initialAttempts.find(p=>p.die===d&&p.attempt===0);if(first?.face&&first.onFloor){initialValid[d][first.face-1]++;if(first.face!==row.values[d])changedInitial[d][first.face-1]++;}}
 last[row.viewport]=row.values;
}
const summary=values=>{values.sort((a,b)=>a-b);return {n:values.length,minimum:values[0],mean:values.reduce((a,b)=>a+b,0)/values.length,median:values[Math.floor(values.length*.5)],p10:values[Math.floor(values.length*.1)],p90:values[Math.floor(values.length*.9)],maximum:values.at(-1)};};
const original=JSON.parse(readFileSync('docs/fairness-M07-v2-results.json','utf8'));
writeFileSync(target,JSON.stringify({n,groups:groups.map((g,stratum)=>({...g,stratum,releaseUp:g.releaseUp.map(summary),faces:g.faces.map(intervals),faceTests:g.faces.map(f=>chi(f,Array(6).fill(g.n/6),5))})),recoveryComparison:[0,1].map(d=>({recovered:intervals(recovered[d]),notRecovered:intervals(notRecovered[d]),test:contingency([recovered[d],notRecovered[d]])})),initialValid,changedInitial,angularMagnitude:magnitudes.map(summary),releaseTiltRadians:angles.map(summary),axisYFourthMoment:angularAxisY4.map(summary),torqueBins:torque.map(counts=>({counts,test:contingency(counts)})),linearBins:linear.map(counts=>({counts,test:contingency(counts)})),previousResultByViewport:previous.map((table,viewport)=>({viewport,tests:table.map(contingency),counts:table})),originalStats:original.production.tests},null,2));
