import { DEFAULT_AREA, insideArea } from '../types/playingArea';
import type { PlayingArea } from '../types/playingArea';
import { D6_SIZE } from '../types/diceDimensions';
import { createSettlingTracker, samePose, slow, SETTLING } from './settling';
import type { DieState } from './settling';
import { upwardFace } from './upwardFace';

export type RollResult = Readonly<{ id: string; values: readonly [number, number]; total: number }>;
type Phase = 'idle' | 'rolling' | 'transition' | 'result' | 'error' | 'disposed';

/** Internal lifecycle coordinator; adapter keeps it independent of Rapier and UI. */
export function createRollSession(adapter: {
  size?(): number; area?(): PlayingArea; snapshot(): readonly DieState[]; preserve(index: number): void; recover(index: number): void;
}, events: { settled(result: RollResult): void; result(result: RollResult): void; error(error: Error): void }) {
  let sequence = 0;
  const prefix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  let phase: Phase = 'idle';
  let id = '';
  let result: RollResult | undefined;
  const trackers = [createSettlingTracker(), createSettlingTracker()];
  let accepted: ({ value: number; state: DieState } | undefined)[] = [];
  let ages = [0, 0], retries = [0, 0];
  const fail = (cause: unknown) => {
    if (phase === 'disposed' || phase === 'error') return;
    phase = 'error'; result = undefined;
    events.error(cause instanceof Error ? cause : new Error(String(cause)));
  };
  const clear = () => { accepted = []; ages = [0, 0]; retries = [0, 0]; result = undefined; trackers.forEach(t => t.reset()); };
  return {
    get phase() { return phase; },
    get id() { return id; },
    start() {
      if (phase !== 'idle') return undefined;
      clear(); phase = 'rolling'; id = `${globalThis.crypto?.randomUUID?.() ?? prefix}-${++sequence}`;
      return id;
    },
    update(seconds: number) {
      if (phase !== 'rolling' || !Number.isFinite(seconds) || seconds <= 0) return;
      try {
        const states = adapter.snapshot();
        if (states.length !== 2) throw new Error('Expected two physical dice');
        const stable = states.map((state, i) => {
          const saved = accepted[i];
          if (saved) {
            if (!slow(state) || !samePose(saved.state, state, 1e-10, 1e-7)) throw new Error('Accepted die changed during recovery');
            return true;
          }
          ages[i]! += seconds;
          return trackers[i]!.update(state, seconds);
        });
        const allStable = stable.every(Boolean);
        if (!allStable && !ages.some(age => age >= SETTLING.attemptSeconds)) return;
        const invalid: number[] = [];
        for (let i = 0; i < 2; i++) {
          if (accepted[i]) continue;
          const state = states[i]!;
          const value = stable[i] ? upwardFace(state.rotation) : undefined;
          const onFloor = Math.abs(state.position.y - (adapter.size?.() ?? D6_SIZE) / 2) <= SETTLING.floorTolerance
            && insideArea(state.position, adapter.area?.() ?? DEFAULT_AREA, (adapter.size?.() ?? D6_SIZE) / 2 - SETTLING.floorTolerance);
          if (value !== undefined && onFloor) {
            adapter.preserve(i);
            accepted[i] = { value, state: { ...state, position: { ...state.position }, rotation: { ...state.rotation } } };
          } else if (stable[i] || ages[i]! >= SETTLING.attemptSeconds) {
            invalid.push(i);
          }
        }
        // Lock every valid die before any invalid die is relaunched.
        for (const i of invalid) {
          if (retries[i]! >= SETTLING.maximumRecoveries) throw new Error(`Die ${i + 1} recovery exhausted; no result available`);
          adapter.recover(i); retries[i]!++; ages[i] = 0; trackers[i]!.reset();
        }
        if (accepted[0] && accepted[1]) {
          const values = Object.freeze([accepted[0].value, accepted[1].value] as const);
          result = Object.freeze({ id, values, total: values[0] + values[1] });
          phase = 'transition'; events.settled(result);
        }
      } catch (cause) { fail(cause); }
    },
    completeTransition(rollId: string) {
      if (phase !== 'transition' || rollId !== id || !result) return false;
      phase = 'result'; events.result(result); return true;
    },
    reset() { if (phase !== 'disposed') { phase = 'idle'; id = ''; clear(); } },
    fail,
    dispose() { phase = 'disposed'; id = ''; clear(); },
  };
}
