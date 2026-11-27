const KEY='freedice-startup-20-v1';
type Sample={initializeMs:number;openToTwoFramesMs:number;navigationToReadyRafMs:number;firstContentfulPaintMs:number|null;navigationType:string;transferBytes:number|null};
type Run={version:1;samples:Sample[];userAgent:string;startedAt:string};
export function startupSummary(samples:readonly Sample[]){
  const p95=(key:keyof Pick<Sample,'initializeMs'|'openToTwoFramesMs'|'navigationToReadyRafMs'>)=>[...samples.map(s=>s[key])].sort((a,b)=>a-b)[Math.ceil(samples.length*.95)-1]??null;
  return {count:samples.length,initializeP95Ms:p95('initializeMs'),openToTwoFramesP95Ms:p95('openToTwoFramesMs'),navigationToReadyRafP95Ms:p95('navigationToReadyRafMs'),raw:samples,
    scope:'20 navigation reloads with server no-store; two-rAF readiness is a proxy. Cache state, GPU presentation and network shaping require browser inspection.'};
}
export function startStartupRun(){const run:Run={version:1,samples:[],userAgent:navigator.userAgent,startedAt:new Date().toISOString()};sessionStorage.setItem(KEY,JSON.stringify(run));location.reload();}
export function recordStartupSample(sample:Sample):{progress:number;result?:ReturnType<typeof startupSummary>}|null{
  const saved=sessionStorage.getItem(KEY);if(!saved)return null;
  let run:Run;try{run=JSON.parse(saved) as Run;}catch{sessionStorage.removeItem(KEY);return null;}
  if(run.version!==1||!Array.isArray(run.samples)||run.samples.length>=20){sessionStorage.removeItem(KEY);return null;}
  run.samples.push(sample);
  if(run.samples.length===20){sessionStorage.removeItem(KEY);return {progress:20,result:startupSummary(run.samples)};}
  sessionStorage.setItem(KEY,JSON.stringify(run));setTimeout(()=>location.reload(),150);return {progress:run.samples.length};
}
export function cancelStartupRun(){sessionStorage.removeItem(KEY);}
