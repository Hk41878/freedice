export type Point = { x: number; z: number };
export type Sample = { x: number; y: number; time: number; world: Point };
export type Drag = { offset: Point; progress: number; time: number };
export type Release = Drag & { velocity: Point };
export const SWIPE = { travelFraction: 0.18, minimumTravel: 40, velocityWindowMs: 80, returnMs: 220 } as const;
type State = 'ready' | 'dragging' | 'returning' | 'released' | 'disposed';

/** Pointer-independent gesture state. No DOM, rendering or physics dependencies. */
export function createSwipeGesture(callbacks: {
  begin(sample: Sample, boundaryY: number): void; drag(value: Drag): void; release(value: Release): void; cancel(): void;
}) {
  let state: State = 'ready';
  let pointer: number | undefined;
  let origin: Sample;
  let travel = 0;
  let samples: Sample[] = [];
  const cancel = (id?: number) => {
    if (state !== 'dragging' || (id !== undefined && id !== pointer)) return;
    state = 'returning'; pointer = undefined; samples = [];
    callbacks.cancel();
  };
  return {
    get state() { return state; },
    begin(id: number, sample: Sample, height: number) {
      if (state !== 'ready' || !Number.isFinite(height) || height <= 0) return false;
      origin = sample; pointer = id; samples = [sample];
      travel = Math.max(SWIPE.minimumTravel, height * SWIPE.travelFraction);
      state = 'dragging'; callbacks.begin(sample, sample.y - travel);
      return true;
    },
    move(id: number, sample: Sample) {
      if (state !== 'dragging' || id !== pointer || sample.time < samples[samples.length - 1]!.time) return;
      samples.push(sample);
      while (samples.length > 2 && samples[1]!.time <= sample.time - SWIPE.velocityWindowMs) samples.shift();
      const value: Drag = {
        offset: { x: sample.world.x - origin.world.x, z: sample.world.z - origin.world.z },
        progress: Math.max(0, Math.min(1, (origin.y - sample.y) / travel)), time: sample.time,
      };
      callbacks.drag(value);
      if (origin.y - sample.y >= travel && value.offset.z < 0) {
        const first = samples[0]!;
        // If the oldest interval straddles the window, interpolate its start.
        const next = samples[1] ?? first;
        const startTime = Math.max(first.time, sample.time - SWIPE.velocityWindowMs);
        const fraction = next.time > first.time ? Math.min(1, (startTime - first.time) / (next.time - first.time)) : 0;
        const elapsed = (sample.time - startTime) / 1000;
        const velocity = elapsed > 0 ? {
          x: (sample.world.x - first.world.x - fraction * (next.world.x - first.world.x)) / elapsed,
          z: (sample.world.z - first.world.z - fraction * (next.world.z - first.world.z)) / elapsed,
        } : { x: 0, z: 0 };
        state = 'released'; pointer = undefined; samples = [];
        callbacks.release({ ...value, velocity });
      }
    },
    end(id: number) { cancel(id); },
    cancel,
    finishReturn() { if (state === 'returning') state = 'ready'; },
    reset() { if (state !== 'disposed') { cancel(); state = 'ready'; pointer = undefined; samples = []; } },
    dispose() { cancel(); state = 'disposed'; pointer = undefined; samples = []; },
  };
}
export type SwipeGesture = ReturnType<typeof createSwipeGesture>;
