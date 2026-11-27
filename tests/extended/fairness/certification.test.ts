import {capture} from './runtimeSetup';
import {environment} from './runtimeFixture';
import {performGesture,VIEWPORTS} from './runtimeHarness';
import {seededWords} from './randomSource';
import {accumulator,earlyFailure,monitorRadius} from './v2Analysis';
import {fingerprint} from './fingerprint';
import {FreeDice} from '../../../src/index';
import {internalRuntime} from '../../../src/core/controller';
import {sampleD6} from '../../../src/fallback/random';
import {createSettlingTracker,SETTLING} from '../../../src/results/settling';
import {upwardFace} from '../../../src/results/upwardFace';
import {insideArea,DEFAULT_AREA} from '../../../src/types/playingArea';
import type {PlayingArea} from '../../../src/types/playingArea';
import {test,vi} from 'vitest';
import {existsSync,readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const prefix='docs/fairness-M07-v2-';
test('one preregistered production and separate fallback certification attempt',async()=>{
 if(existsSync(prefix+'results.json')||existsSync(prefix+'rolls.jsonl'))throw new Error('Refusing to overwrite certification evidence');
 const parity=JSON.parse(readFileSync(prefix+'parity.json','utf8')) as {fingerprint:string;passed:boolean};if(!parity.passed||parity.fingerprint!==fingerprint())throw new Error('Current parity evidence required');
 const protectedPaths=['docs/fairness-M07-results.json','docs/fairness-M07-rolls.jsonl','docs/fairness-M07-protocol.md','docs/fairness-M07-report.md','docs/fairness-M07-diagnostic.json','docs/fairness-M07-investigation.md'];
 const hashes=()=>Object.fromEntries(protectedPaths.map(p=>[p,createHash('sha256').update(readFileSync(p)).digest('hex')]));const before=hashes();
 const protocolHash=createHash('sha256').update(readFileSync('docs/fairness-M07-v2-protocol.md')).digest('hex');
 const started=Date.now();const production=accumulator();const checks:unknown[]=[],fallback:unknown[]=[];
 const scheduleWords=seededWords('FreeDice v2 schedule 20261127'),idleWords=seededWords('FreeDice v2 dwell 20261127');let randomWords=seededWords('unallocated');vi.spyOn(Math,'random').mockImplementation(()=>randomWords()/4294967296);
 writeFileSync(prefix+'rolls.jsonl','');
 let attempted=0,failed=0,stop:string|undefined;
 let cycle:number[]=[];
 const runtimes=[];
 try{
 for(const dims of VIEWPORTS){const fixture=environment(dims.width,dims.height);const dice=new FreeDice({sound:false});await dice.open();const renderer=capture.renderers.at(-1)!;let time=0;const tick=(next:number)=>{time=next;renderer.loop?.(time);};tick(0);tick(1000/120);runtimes.push({dice,fixture,tick,get time(){return time;}});}
 for(let i=0;i<101000&&production.n<100000;i++){
 if(!cycle.length){cycle=Array.from({length:54},(_,s)=>s);for(let k=53;k>0;k--){ // Unbiased index for reproducible scenario shuffle.
 const limit=Math.floor(4294967296/(k+1))*(k+1);let word:number;do{word=scheduleWords();}while(word>=limit);const j=word%(k+1);[cycle[k],cycle[j]]=[cycle[j]!,cycle[k]!];}}
 const stratum=cycle.pop()!,viewport=Math.floor(stratum/18),mode=Math.floor(stratum%18/9),direction=Math.floor(stratum%9/3)-1,strength=stratum%3;
 const runtime=runtimes[viewport]!,{dice,fixture,tick}=runtime;
 randomWords=seededWords(`FreeDice v2 roll ${i} forces`);
 let activeArea:PlayingArea=DEFAULT_AREA;
 const frame=internalRuntime.get(dice)!.snapshot();activeArea=frame.area;
 let rollError:string|undefined,values:readonly [number,number]|undefined,resultCount=0,launch:unknown,steps=0;
 const retries=[0,0],ages=[0,0],trackers=[createSettlingTracker(),createSettlingTracker()],stable=[false,false],accepted=[false,false],first:(unknown|null)[]=[null,null],initialAttempts:unknown[]=[],recoveries:unknown[]=[];
 const offError=dice.on('error',e=>{rollError=e.message;}),offResult=dice.on('result',r=>{values=r.values;resultCount++;});
 const offSettle=dice.on('settle',()=>{});
 capture.onLaunch=(impulses,poses)=>{launch=JSON.parse(JSON.stringify({impulses,poses}));};
 capture.onAdvance=(count,states)=>{steps+=count;states.forEach((state,d)=>{if(accepted[d])return;ages[d]!+=count/120;stable[d]=trackers[d]!.update(state,count/120);if(first[d]===null&&stable[d]){const observation={die:d,attempt:retries[d],steps,face:upwardFace(state.rotation)??null,onFloor:Math.abs(state.position.y-.008)<=.001&&insideArea(state.position,activeArea,.007),state};first[d]=observation;initialAttempts.push(observation);}});};
 capture.onPreserve=d=>{accepted[d]=true;};
 capture.onRecover=(d,states)=>{const state=states[d]!;recoveries.push({die:d,attempt:retries[d]!+1,steps,age:ages[d],stable:stable[d],face:upwardFace(state.rotation)??null,onFloor:Math.abs(state.position.y-.008)<=SETTLING.floorTolerance&&insideArea(state.position,activeArea,.007),state});retries[d]!++;ages[d]=0;trackers[d]!.reset();first[d]=null;};
 attempted++;
 try{
 const dwell=12+Math.floor(idleWords()/4294967296*109);for(let t=0;t<dwell;t++)tick(runtime.time+1000/120);
 const zone=fixture.doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
 performGesture(dice,zone,{viewport,mode,direction,strength},runtime.time,tick);
 if(dice.state!=='rolling')rollError??=`Gesture did not launch: ${dice.state}`;
 for(let t=0;t<7320&&!values&&!rollError;t++)tick(runtime.time+1000/120);
 if(!values&&!rollError)rollError='timeout';if(resultCount!==1&&!rollError)rollError=`result count ${resultCount}`;
 }catch(cause){rollError=String(cause);}
 appendFileSync(prefix+'rolls.jsonl',JSON.stringify({attempt:i,stratum,viewport,mode,direction,strength,area:activeArea,launch,steps,values:values??null,retries,initialAttempts,recoveries,error:rollError??null})+'\n');
 offError();offResult();offSettle();capture.onLaunch=undefined;capture.onAdvance=undefined;capture.onPreserve=undefined;capture.onRecover=undefined;
 if(rollError){failed++;stop=rollError;break;}production.add([...values!],stratum,retries);
 if([2000,10000,25000,50000,100000].includes(production.n)){const look=earlyFailure(production.faces,production.totals,production.recovered,production.n);checks.push({n:production.n,...look});console.log(`physical ${production.n}, recovery ${production.recovered}, early reasons ${look.reasons.join(',')}`);if(look.reasons.length){stop='confidence-bound acceptance failure: '+look.reasons.join(',');break;}}
 if(!dice.close()){failed++;stop='close rejected after result';break;}await dice.open();
 }
 }catch(cause){failed++;stop='runtime initialization or harness exception: '+String(cause);}finally{for(const r of runtimes)r.dice.destroy();vi.restoreAllMocks();vi.unstubAllGlobals();}
 // Separate fallback verification is required even if physical path stopped; it cannot repair a physical failure.
 for(const source of ['sha256','native-crypto'] as const){const stats=accumulator(1),words=seededWords('FreeDice v2 fallback 20261127'),digest=createHash('sha256');let errors=0;
 for(let i=0;i<100000;i++){try{const pair=source==='sha256'?[sampleD6(array=>{array[0]=words();}),sampleD6(array=>{array[0]=words();})]:[sampleD6(),sampleD6()];stats.add(pair);digest.update(Buffer.from(pair));}catch{errors++;break;}}
 const report=stats.report(false);fallback.push({source,errors,digest:digest.digest('hex'),...report,status:errors||report.significant.length||report.effectFailures.length?'FAIL':report.effectInconclusive.length||report.insufficient.length?'INCONCLUSIVE':'PASS'});}
 const report=production.report();const finalFailure=production.n===100000&&(report.significant.length>0||report.effectFailures.length>0||report.recoveryFraction>.05);
 const status=stop||finalFailure?'FAIL':production.n!==100000||report.insufficient.length||report.effectInconclusive.length||report.recoveryFraction+monitorRadius(production.n)>.05?'INCONCLUSIVE':'PASS';
 const output={status,stopReason:stop??null,target:100000,attempted,completed:production.n,failed,recovered:production.recovered,checks,production:report,fallback,protocolHash,sourceFingerprint:fingerprint(),parity,originalHashesBefore:before,originalHashesAfter:hashes(),environment:{node:process.version,platform:process.platform,arch:process.arch},elapsedMs:Date.now()-started};
 writeFileSync(prefix+'results.json',JSON.stringify(output,null,2));
 writeFileSync(prefix+'report.md',`# M07-B01 v2 certification\n\nStatus **${status}**. Attempted${attempted}, completed${production.n}, recovered${production.recovered}, failed${failed}. Target100000 ${production.n===100000?'met':'NOT met due to stop policy'}.\n\nStop: ${stop??'none'}.\n\nExact counts, statistics, intervals, confidence-bound looks, source/protocol fingerprints, fallback results and preserved-evidence hashes: fairness-M07-v2-results.json. Every physical attempt including failure: fairness-M07-v2-rolls.jsonl.\n\nProduction public API/runtime executed with DOM/GPU doubles and representative modeled scene rectangles. Native fallback is Node crypto, not a browser RNG guarantee. Nondefault/experimental cohorts not included. Original final limits unchanged.\n`);
 if(status!=='PASS'||fallback.some(r=>(r as {status:string}).status!=='PASS'))throw new Error(`Certification ${status}: ${stop??'final criteria'}; inspect saved evidence`);
});
