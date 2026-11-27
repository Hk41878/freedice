import type { PerspectiveCamera } from 'three';
import { setCameraElevation } from './createCamera';
export const CAMERA_TRANSITION_MS = 700;
export function createResultTransition(camera: PerspectiveCamera, duration: () => number = () => CAMERA_TRANSITION_MS) {
  let phase: 'idle' | 'running' | 'done' | 'disposed' = 'idle';
  let elapsed = 0;
  let id = '';
  return {
    get phase() { return phase; },
    start(rollId: string) {
      if (phase !== 'idle') return false;
      phase = 'running'; elapsed = 0; id = rollId; setCameraElevation(camera, Math.PI / 4); return true;
    },
    advance(milliseconds: number) {
      if (phase !== 'running' || !Number.isFinite(milliseconds) || milliseconds < 0) return undefined;
      const limit = duration();
      elapsed = Math.min(limit, elapsed + milliseconds);
      const t = limit === 0 ? 1 : elapsed / limit, eased = t * t * t * (t * (t * 6 - 15) + 10);
      setCameraElevation(camera, Math.PI / 4 + eased * Math.PI / 4);
      if (elapsed < limit) return undefined;
      phase = 'done'; return id;
    },
    reset() { if (phase !== 'disposed') { phase = 'idle'; elapsed = 0; id = ''; setCameraElevation(camera, Math.PI / 4); } },
    dispose() { phase = 'disposed'; id = ''; },
  };
}
