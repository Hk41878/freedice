import {chi,contingency,intervals} from './statistics';
export const zero=(n:number)=>Array<number>(n).fill(0);
const matrix=(rows:number,cols:number)=>Array.from({length:rows},()=>zero(cols));
export function monitorRadius(n:number){return Math.sqrt(Math.log(2*120/.0005)/(2*n));}
export function earlyFailure(faces:number[][],totals:number[],recovered:number,n:number){const radius=monitorRadius(n);const weights=[1,2,3,4,5,6,5,4,3,2,1];const reasons:string[]=[];faces.forEach((f,d)=>f.forEach((count,v)=>{if(Math.abs(count/n-1/6)-radius>.02)reasons.push(`die${d+1}face${v+1}`);}));totals.forEach((count,i)=>{if(Math.abs(count/n-weights[i]!/36)-radius>.02)reasons.push(`total${i+2}`);});if(recovered/n-radius>.05)reasons.push('recovery');return {radius,reasons};}
export function accumulator(stratumCount=54){
 const faces=[zero(6),zero(6)],totals=zero(11),pairs=matrix(6,6),lags=[matrix(6,6),matrix(6,6)],within=Array.from({length:stratumCount},()=>[matrix(6,6),matrix(6,6)]),lastWithin:(number[]|undefined)[]=Array(stratumCount),strata=Array.from({length:stratumCount},()=>({faces:[zero(6),zero(6)],totals:zero(11),n:0,recovered:0})),recovery=[matrix(2,6),matrix(2,6)];let n=0,recovered=0,last:number[]|undefined;
 return {faces,totals,strata,get n(){return n;},get recovered(){return recovered;},add(values:number[],s=0,retries=[0,0]){
 const row=strata[s]!;n++;row.n++;if(retries.some(Boolean)){recovered++;row.recovered++;}totals[values[0]!+values[1]!-2]!++;row.totals[values[0]!+values[1]!-2]!++;pairs[values[0]!-1]![values[1]!-1]!++;
 values.forEach((v,d)=>{faces[d]![v-1]!++;row.faces[d]![v-1]!++;recovery[d]![retries[d]!>0?1:0]![v-1]!++;if(last)lags[d]![last[d]!-1]![v-1]!++;const prior=lastWithin[s];if(prior)within[s]![d]![prior[d]!-1]![v-1]!++;});last=[...values];lastWithin[s]=[...values];
 },report(production=true){
 const tests:Record<string,ReturnType<typeof chi>>={};const uniform=(counts:number[])=>chi(counts,zero(6).map(()=>counts.reduce((a,b)=>a+b,0)/6),5);
 const totalTest=(counts:number[])=>chi(counts,[1,2,3,4,5,6,5,4,3,2,1].map(w=>w*counts.reduce((a,b)=>a+b,0)/36),10);
 faces.forEach((counts,d)=>{tests[`die${d+1}`]=uniform(counts);tests[`lag${d+1}`]=contingency(lags[d]!);if(production)tests[`recovery${d+1}`]=contingency(recovery[d]!);});tests.totals=totalTest(totals);tests.pairs=contingency(pairs);
 if(production){strata.forEach((row,s)=>{row.faces.forEach((f,d)=>{tests[`s${s}die${d}`]=uniform(f);tests[`s${s}lag${d}`]=contingency(within[s]![d]!);});tests[`s${s}totals`]=totalTest(row.totals);});
 for(const [name,levels,group]of [['viewport',3,(s:number)=>Math.floor(s/18)],['mode',2,(s:number)=>Math.floor(s%18/9)],['direction',3,(s:number)=>Math.floor(s%9/3)],['strength',3,(s:number)=>s%3]] as const){for(let d=0;d<2;d++){const table=matrix(levels,6);strata.forEach((row,s)=>row.faces[d]!.forEach((count,v)=>table[group(s)]![v]!+=count));tests[`${name}${d}`]=contingency(table);}}}
 const effectFailures:string[]=[],effectInconclusive:string[]=[],radius=monitorRadius(n);faces.forEach((f,d)=>f.forEach((count,v)=>{const difference=Math.abs(count/n-1/6);if(difference>.02)effectFailures.push(`die${d}face${v+1}`);if(difference+radius>.02)effectInconclusive.push(`die${d}face${v+1}`);}));totals.forEach((count,i)=>{const difference=Math.abs(count/n-[1,2,3,4,5,6,5,4,3,2,1][i]!/36);if(difference>.02)effectFailures.push(`total${i+2}`);if(difference+radius>.02)effectInconclusive.push(`total${i+2}`);});
 return {n,recovered,recoveryFraction:recovered/n,faces:faces.map(intervals),totals:intervals(totals),pairs,lags,within,strata,recovery,tests,significant:Object.entries(tests).filter(([,t])=>t.adequate&&Number.isFinite(t.statistic)&&t.p<=.000002).map(([name])=>name),insufficient:Object.entries(tests).filter(([,t])=>!t.adequate||!Number.isFinite(t.statistic)).map(([name])=>name),effectFailures,effectInconclusive,radius};
 }};
}
