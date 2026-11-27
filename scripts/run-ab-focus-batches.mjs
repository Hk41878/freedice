import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream,existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {resolve,join} from 'node:path';
import process from 'node:process';
import {performance} from 'node:perf_hooks';
import {setTimeout as sleep} from 'node:timers/promises';
import {contingency} from '../tests/extended/fairness/statistics.ts';

const args=process.argv.slice(2);
function option(name,defaultValue){const i=args.indexOf(name);return i<0?defaultValue:args[i+1];}
const seeds=Number(option('--seeds','128'));
const cooldown=Number(option('--cooldown-ms','0'));
const stopAfter=Number(option('--stop-after','10'));
if(!Number.isInteger(seeds)||seeds<1||seeds>512||!Number.isInteger(cooldown)||cooldown<0||!Number.isInteger(stopAfter)||stopAfter<1||stopAfter>10)throw new Error('Invalid options');
const total=seeds*288,batches=10;
const directory=resolve(option('--output-dir',`docs/fairness-ab-batches-${seeds}`));
mkdirSync(directory,{recursive:true});
const plan={schemaVersion:1,purpose:'A+B focused diagnostic only; no certification',seeds,full:true,independent:true,total,batches,
 ranges:Array.from({length:batches},(_,i)=>{const start=Math.floor(total*i/batches),end=Math.floor(total*(i+1)/batches);return {batch:i+1,start,end,count:end-start};})};
const planFile=join(directory,'plan.json');
if(existsSync(planFile)&&JSON.stringify(JSON.parse(readFileSync(planFile,'utf8')))!==JSON.stringify(plan))throw new Error('Existing batch plan differs; use its original options');
if(!existsSync(planFile))writeFileSync(planFile,JSON.stringify(plan,null,2));
const digest=async(path)=>{const h=createHash('sha256');for await(const chunk of createReadStream(path))h.update(chunk);return h.digest('hex');};
const started=performance.now();
const elapsed=()=>((performance.now()-started)/1000).toFixed(1);
function runBatch(range,prefix){return new Promise((done,reject)=>{const env={...process.env,FREEDICE_AB_FOCUS_SEEDS:String(seeds),FREEDICE_AB_FULL_PAIRS:'1',FREEDICE_AB_INDEPENDENT_SEEDS:'1',FREEDICE_AB_BATCH_START:String(range.start),FREEDICE_AB_BATCH_END:String(range.end),FREEDICE_AB_BATCH_PREFIX:prefix};
 const child=spawn(process.execPath,[resolve('node_modules/vitest/vitest.mjs'),'run','--config','vitest.ab-focus.config.ts'],{cwd:resolve('.'),env,stdio:'inherit'});
 child.on('error',reject);child.on('exit',(code,signal)=>code===0?done():reject(new Error(`Batch ${range.batch} exited ${code??signal}; partial trace retained`)));});}
async function inspect(range,prefix){const file=prefix+'.checkpoint.json';if(!existsSync(file))return null;
 const value=JSON.parse(readFileSync(file,'utf8'));
 if(value.start!==range.start||value.end!==range.end||value.count!==seeds||value.attempted!==range.count||value.completed!==range.count||value.errors!==0||value.maxJump>=1e-7||value.maxLaunchMismatch>=1e-7||value.trace!==prefix+'.partial.jsonl'||value.traceHash!==await digest(value.trace)||JSON.stringify(value.originalHashesBefore)!==JSON.stringify(value.originalHashesAfter))throw new Error(`Invalid checkpoint for batch ${range.batch}`);
 return value;}
async function verifyTrace(range,checkpoint){let index=range.start,count=0;const lines=createInterface({input:createReadStream(checkpoint.trace),crlfDelay:Infinity});
 for await(const line of lines){if(!line)throw new Error(`Blank trace line in batch ${range.batch}`);const row=JSON.parse(line);if(row.index!==index++)throw new Error(`Missing or duplicate sample in batch ${range.batch}`);count++;}
 if(count!==range.count||index!==range.end)throw new Error(`Incomplete trace in batch ${range.batch}`);}
const checkpoints=[];let launchedThisInvocation=0;
for(const range of plan.ranges){const prefix=join(directory,`batch-${String(range.batch).padStart(2,'0')}`);let checkpoint=await inspect(range,prefix);
 if(checkpoint){process.stdout.write(`Batch ${range.batch}/10 checkpoint verified; ${range.count} samples\n`);}else{
  process.stdout.write(`Batch ${range.batch}/10 samples ${range.start}-${range.end-1}; elapsed ${elapsed()}s heap ${(process.memoryUsage().heapUsed/1048576).toFixed(0)}MiB rss ${(process.memoryUsage().rss/1048576).toFixed(0)}MiB\n`);
  await runBatch(range,prefix);launchedThisInvocation++;checkpoint=await inspect(range,prefix);if(!checkpoint)throw new Error(`Batch ${range.batch} did not checkpoint`);
 }
 await verifyTrace(range,checkpoint);checkpoints.push(checkpoint);
 const done=range.end,seconds=(performance.now()-started)/1000,eta=seconds/done*(total-done);
 process.stdout.write(`Progress ${done}/${total}; elapsed ${elapsed()}s; ETA ${eta.toFixed(1)}s; parent heap ${(process.memoryUsage().heapUsed/1048576).toFixed(0)}MiB\n`);
 if(launchedThisInvocation>=stopAfter){if(stopAfter<10)process.stdout.write('Paused at requested completed-batch boundary; rerun the same command to resume.\n');break;}
 if(cooldown>0&&range.batch<10){process.stdout.write(`Cooling down ${cooldown}ms; Ctrl-C pauses safely at this checkpoint.\n`);await sleep(cooldown);}
}
if(checkpoints.length===10){
 const final=join(directory,'combined.json');if(existsSync(final)){const existing=JSON.parse(readFileSync(final,'utf8'));if(existing.attempted!==total||existing.checkpoints?.some((c,i)=>c.hash!==checkpoints[i].traceHash))throw new Error('Existing final report conflicts with verified checkpoints');process.stdout.write(`Already complete: ${final}\n`);process.exit(0);}
 const groups=checkpoints[0].groups.map(g=>({noTarget:g.noTarget,duration:g.duration,mode:g.mode,n:0,conditionalCounts:g.conditionalCounts.map(m=>m.map(row=>row.map(()=>0)))}));
 for(const checkpoint of checkpoints)for(let i=0;i<groups.length;i++){const source=checkpoint.groups[i],target=groups[i];if(source.noTarget!==target.noTarget||source.duration!==target.duration||source.mode!==target.mode)throw new Error('Group mismatch');target.n+=source.n;for(let d=0;d<2;d++)for(let a=0;a<6;a++)for(let v=0;v<6;v++)target.conditionalCounts[d][a][v]+=source.conditionalCounts[d][a][v];}
 const report={purpose:plan.purpose,plan,attempted:checkpoints.reduce((n,c)=>n+c.attempted,0),completed:checkpoints.reduce((n,c)=>n+c.completed,0),errors:checkpoints.reduce((n,c)=>n+c.errors,0),maxJump:Math.max(...checkpoints.map(c=>c.maxJump)),maxLaunchMismatch:Math.max(...checkpoints.map(c=>c.maxLaunchMismatch)),groups:groups.map(g=>({...g,tests:g.conditionalCounts.map(contingency)})),checkpoints:checkpoints.map((c,i)=>({batch:i+1,trace:c.trace,hash:c.traceHash,attempted:c.attempted,completed:c.completed,errors:c.errors}))};
 if(report.attempted!==total||groups.reduce((n,g)=>n+g.n,0)!==total)throw new Error('Aggregation count mismatch');
 const temporary=final+'.tmp';writeFileSync(temporary,JSON.stringify(report,null,2));renameSync(temporary,final);process.stdout.write(`Combined ${total} unique observations in ${final}; elapsed ${elapsed()}s. Conditional tables are diagnostics, not fairness certification.\n`);
}
