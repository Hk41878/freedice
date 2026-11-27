/** Optional DevTools measurements; import only when diagnosing a named browser/device. */
export async function measureOpen(instance: {open(): Promise<boolean>}) {
  const started = performance.now();
  await instance.open();
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  return {openToTwoFramesMs:performance.now()-started,scope:'open request to two rAF callbacks; includes lazy loading when not cached; not proof of GPU presentation'};
}
export function measureFrames(seconds=10, active:()=>boolean=()=>true, progress:(seconds:number)=>void=()=>{}) {
  if (!Number.isFinite(seconds)||seconds<1||seconds>60) throw new Error('Measure 1–60 seconds');
  return new Promise<object>((resolve,reject)=>{
    const intervals:number[]=[];let duration=0,last=0,id=0;
    const timeout=setTimeout(()=>{cleanup();reject(new Error('Active sample timed out after120s'));},120000);
    const cleanup=()=>{clearTimeout(timeout);cancelAnimationFrame(id);document.removeEventListener('visibilitychange',visibility);};
    const visibility=()=>{if(document.hidden){cleanup();reject(new Error('Hidden sample discarded; rerun in foreground'));}};
    if(document.hidden){cleanup();reject(new Error('Keep the page visible'));return;}
    document.addEventListener('visibilitychange',visibility);
    const sample=(time:number)=>{
      if(!active()){last=0;id=requestAnimationFrame(sample);return;}
      if(last){intervals.push(time-last);duration+=time-last;}last=time;
      progress(duration/1000);
      if(duration<seconds*1000){id=requestAnimationFrame(sample);return;}
      cleanup();const sorted=[...intervals].sort((a,b)=>a-b);
      const heap=(performance as Performance & {memory?:{usedJSHeapSize:number}}).memory?.usedJSHeapSize;
      resolve({userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,
        averageCadenceFps:1000*intervals.length/intervals.reduce((a,b)=>a+b,0),p95IntervalMs:sorted[Math.ceil(sorted.length*.95)-1],
        frames:intervals.length,heapBytesWhenAvailable:heap??null,resources:performance.getEntriesByType('resource').map(entry=>({name:entry.name,durationMs:entry.duration})),
        scope:'foreground rAF cadence, not GPU FPS; heap is browser-specific and not a leak proof; network resources may be cached'});
    };id=requestAnimationFrame(sample);
  });
}
