import { reopenDiagnostic, acceptFrameMeasurement } from './recovery';
import { FreeDice } from '../../src/index';
import { measureFrames, measureOpen } from '../performanceProbe';
import {cancelStartupRun,recordStartupSample,startStartupRun} from './startup';
const output=document.querySelector<HTMLPreElement>('#report')!;
const instance=new FreeDice({container:document.querySelector<HTMLElement>('#dice')!,sound:false});
const report:Record<string,unknown>={userAgent:navigator.userAgent};
const show=()=>{output.textContent=JSON.stringify(report,null,2);};
const state=document.querySelector<HTMLElement>('#state')!;
const progress=document.querySelector<HTMLElement>('#progress')!;
for(const event of ['open','close','rollStart','settle','result','dragStart','dragCancel','error'] as const)instance.on(event,()=>{state.textContent=`State: ${instance.state}`;});
instance.on('error',error=>{report['runtimeError']=error.message;show();});
let measuring=false;
const initial=performance.now();
try {
  await instance.initialize(); report['initializeMs']=performance.now()-initial;
  report['open']=await measureOpen(instance);
  report['navigationToReadyRafMs']=performance.now();
  const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  const paint=performance.getEntriesByName('first-contentful-paint')[0];
  try{const run=recordStartupSample({initializeMs:report['initializeMs'] as number,openToTwoFramesMs:(report['open'] as {openToTwoFramesMs:number}).openToTwoFramesMs,
    navigationToReadyRafMs:report['navigationToReadyRafMs'] as number,firstContentfulPaintMs:paint?.startTime??null,navigationType:navigation?.type??'unknown',transferBytes:navigation?.transferSize??null});
    if(run){progress.textContent=`Startup navigation samples: ${run.progress}/20`;if(run.result)report['startup20']=run.result;}
  }catch(cause){report['startupError']=String(cause);cancelStartupRun();}
} catch(cause){report['error']=String(cause);}
show();
document.querySelector('#startup')!.addEventListener('click',()=>{try{startStartupRun();}catch(cause){report['startupError']=String(cause);show();}});
document.querySelector('#cancel-startup')!.addEventListener('click',()=>{cancelStartupRun();progress.textContent='Startup measurement cancelled';});
document.querySelector('#frames')!.addEventListener('click',()=>{
  if(measuring)return;measuring=true;delete report['frameError'];
  output.textContent='Recording: complete repeated rolls until ten active rolling seconds are accumulated (120s timeout).';
  void measureFrames(10,()=>instance.state==='rolling',seconds=>{progress.textContent=`Active rolling: ${seconds.toFixed(1)} / 10.0 s — reopen and roll again as needed`;}).then(value=>{acceptFrameMeasurement(report,value);progress.textContent='Measurement complete';show();},cause=>{report['frameError']=String(cause);progress.textContent='Measurement stopped; retry when ready';show();}).finally(()=>{measuring=false;});
});
const reopen=()=>{void reopenDiagnostic(instance).then(()=>{delete report['runtimeError'];report['rollInstruction']='Ready: swipe the dice. Reopen after Continue; errors use Reset recovery.';show();},cause=>{report['runtimeError']=String(cause);show();});};
document.querySelector('#reopen')!.addEventListener('click',reopen);
document.querySelector('#newroll')!.addEventListener('click',reopen);
document.querySelector('#dispose')!.addEventListener('click',()=>instance.destroy());
window.addEventListener('pagehide',()=>instance.destroy(),{once:true});
