export type Point = { x: number; z: number };
export type Sample = { x: number; y: number; time: number; world: Point };
export type Drag = { offset: Point; progress: number; time: number; mode?: 'swipe' | 'slingshot'; charge?: number };
export type Release = Drag & { velocity: Point };
export const SWIPE = { travelFraction: 0.15, minimumTravel: 40, velocityWindowMs: 80, returnMs: 220,
  directionLockPx: 12, deliberatePx: 18, minimumMs: 35, pullMaxPx: 64, pullFraction: .10 } as const;
type State = 'ready' | 'dragging' | 'charging' | 'returning' | 'released' | 'disposed';

/** Pointer-independent state; first deliberate vertical direction locks the mode. */
export function createSwipeGesture(callbacks: {
  begin(sample: Sample, boundaryY: number): void; drag(value: Drag): void; release(value: Release): void; cancel(): void;
}) {
  let state: State = 'ready';
  let pointer: number | undefined;
  let origin: Sample;
  let travel = 0, maxPull = 0;
  let mode: Drag['mode'];
  let samples: Sample[] = [];
  const active = () => state === 'dragging' || state === 'charging';
  const cancel = (id?: number) => {
    if (!active() || (id !== undefined && id !== pointer)) return;
    state = 'returning'; pointer = undefined; samples = []; callbacks.cancel();
  };
  const value = (): Drag => {
    const sample=samples[samples.length-1]!;
    const dx=sample.x-origin.x, dy=sample.y-origin.y;
    return { offset:{x:sample.world.x-origin.world.x,z:sample.world.z-origin.world.z},
      progress:Math.max(0,Math.min(1,-dy/travel)),time:sample.time,...(mode ? {mode} : {}),
      charge:mode==='slingshot'?Math.min(1,Math.hypot(dx,Math.max(0,dy))/maxPull):0 };
  };
  const release = () => {
    const drag=value(), last=samples[samples.length-1]!;
    const first=samples[0]!, next=samples[1]??first;
    const startTime=Math.max(first.time,last.time-SWIPE.velocityWindowMs);
    const fraction=next.time>first.time?Math.min(1,(startTime-first.time)/(next.time-first.time)):0;
    const elapsed=(last.time-startTime)/1000;
    const velocity=elapsed>0?{x:(last.world.x-first.world.x-fraction*(next.world.x-first.world.x))/elapsed,
      z:(last.world.z-first.world.z-fraction*(next.world.z-first.world.z))/elapsed}:{x:0,z:0};
    state='released';pointer=undefined;samples=[];
    callbacks.release({...drag,velocity});
  };
  return {
    get state() {return state;},
    begin(id:number,sample:Sample,height:number) {
      if(state!=='ready'||!Number.isFinite(height)||height<=0) return false;
      origin=sample;pointer=id;samples=[sample];mode=undefined;
      travel=Math.max(SWIPE.minimumTravel,height*SWIPE.travelFraction);
      maxPull=Math.min(SWIPE.pullMaxPx,Math.max(24,height*SWIPE.pullFraction));
      state='dragging';callbacks.begin(sample,sample.y-travel);return true;
    },
    move(id:number,sample:Sample) {
      if(!active()||id!==pointer||sample.time<samples[samples.length-1]!.time) return;
      if(![sample.x,sample.y,sample.time,sample.world.x,sample.world.z].every(Number.isFinite)) {cancel(id);return;}
      samples.push(sample);
      while(samples.length>2&&samples[1]!.time<=sample.time-SWIPE.velocityWindowMs) samples.shift();
      const dy=sample.y-origin.y, dx=sample.x-origin.x;
      if(!mode&&Math.abs(dy)>=SWIPE.directionLockPx&&Math.abs(dy)>=Math.abs(dx)*.35) {
        if(dy>0 && sample.world.z>origin.world.z) {mode='slingshot';state='charging';}
        else if(dy<0 && sample.world.z<origin.world.z) mode='swipe';
      }
      const drag=value();callbacks.drag(drag);
      if(mode==='swipe'&&-dy>=travel&&drag.offset.z<0&&sample.time-origin.time>=SWIPE.minimumMs) release();
    },
    end(id:number) {
      if(!active()||id!==pointer) return;
      const last=samples[samples.length-1]!, dy=last.y-origin.y;
      const deliberate=last.time-origin.time>=SWIPE.minimumMs;
      if(deliberate&&((mode==='swipe'&&-dy>=SWIPE.deliberatePx&&last.world.z<origin.world.z)
        ||(mode==='slingshot'&&dy>=SWIPE.deliberatePx&&last.world.z>origin.world.z))) release();
      else cancel(id);
    },
    cancel,
    finishReturn(){if(state==='returning') state='ready';},
    reset(){if(state!=='disposed'){cancel();state='ready';pointer=undefined;samples=[];mode=undefined;}},
    dispose(){cancel();state='disposed';pointer=undefined;samples=[];mode=undefined;},
  };
}
export type SwipeGesture = ReturnType<typeof createSwipeGesture>;
