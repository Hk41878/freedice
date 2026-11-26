import type { Rotation } from './upwardFace';
export type Vector = { x: number; y: number; z: number };
export type DieState = { position: Vector; rotation: Rotation; linearVelocity: Vector; angularVelocity: Vector; sleeping: boolean };
export const SETTLING = { linearSpeed: 0.002, angularSpeed: 0.05, awakeStableSeconds: 0.35,
  asleepStableSeconds: 0.2, positionDrift: 0.0001, angleDrift: Math.PI / 360,
  attemptSeconds: 12, maximumRecoveries: 3, floorTolerance: 0.001 } as const;
export function slow(state: DieState): boolean {
  return [state.position.x, state.position.y, state.position.z, ...Object.values(state.rotation)].every(Number.isFinite)
    && Math.hypot(...Object.values(state.linearVelocity)) <= SETTLING.linearSpeed
    && Math.hypot(...Object.values(state.angularVelocity)) <= SETTLING.angularSpeed;
}
export function samePose(a: Pick<DieState, 'position' | 'rotation'>, b: Pick<DieState, 'position' | 'rotation'>, distance: number, angle: number): boolean {
  const p = Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y, a.position.z - b.position.z);
  const qa = a.rotation, qb = b.rotation;
  const norm = Math.hypot(...Object.values(qa)) * Math.hypot(...Object.values(qb));
  const dot = norm > 0 ? Math.min(1, Math.abs(qa.x * qb.x + qa.y * qb.y + qa.z * qb.z + qa.w * qb.w) / norm) : 0;
  return p <= distance && 2 * Math.acos(dot) <= angle;
}
export function createSettlingTracker() {
  let anchor: Pick<DieState, 'position' | 'rotation'> | undefined;
  let stable = 0;
  return {
    reset() { anchor = undefined; stable = 0; },
    update(state: DieState, seconds: number) {
      if (!slow(state)) { anchor = undefined; stable = 0; return false; }
      if (!anchor || !samePose(anchor, state, SETTLING.positionDrift, SETTLING.angleDrift)) {
        anchor = { position: { ...state.position }, rotation: { ...state.rotation } }; stable = 0;
      } else stable += seconds;
      return stable >= (state.sleeping ? SETTLING.asleepStableSeconds : SETTLING.awakeStableSeconds);
    },
  };
}
