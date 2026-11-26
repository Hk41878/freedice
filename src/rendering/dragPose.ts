import { Euler, Quaternion } from 'three';
import { D6_SIZE, D6_RADIUS } from '../types/diceDimensions';
import type { Drag } from '../input/swipeGesture';

type Position = { x: number; y: number; z: number };
/** Support height of the rounded cuboid in its current orientation. */
export function minimumDiceHeight(q: Pick<Quaternion, 'x' | 'y' | 'z' | 'w'>): number {
  const core = D6_SIZE / 2 - D6_RADIUS;
  return core * (Math.abs(2 * (q.x * q.y + q.w * q.z))
    + Math.abs(1 - 2 * (q.x * q.x + q.z * q.z))
    + Math.abs(2 * (q.y * q.z - q.w * q.x))) + D6_RADIUS;
}
/** Temporary pre-release pose generation, independent of the physics world. */
export function dragPose(start: Position, value: Drag, index: number) {
  const rotation = new Quaternion().setFromEuler(new Euler(
    Math.sin(value.time / 130 + index * 1.7) * 0.12,
    Math.sin(value.time / 170 + index * 2.1) * 0.08,
    Math.sin(value.time / 150 + index * 2.5) * 0.12,
  ));
  return { position: {
    x: start.x + Math.max(-0.02, Math.min(0.02, value.offset.x)),
    y: Math.max(start.y + value.progress * 0.03, minimumDiceHeight(rotation)),
    z: start.z + Math.max(-0.05, Math.min(0.01, value.offset.z)),
  }, rotation };
}
