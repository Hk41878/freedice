import { insideArea } from '../types/playingArea';
import type { PlayingArea } from '../types/playingArea';
import { Euler, Quaternion } from 'three';
import { D6_SIZE, D6_RADIUS } from '../types/diceDimensions';
import type { Drag } from '../input/swipeGesture';

export const SLINGSHOT_MAX_PULL_METRES = .008;

type Position = { x: number; y: number; z: number };
/** Support height of the rounded cuboid in its current orientation. */
export function minimumDiceHeight(q: Pick<Quaternion, 'x' | 'y' | 'z' | 'w'>, size: number = D6_SIZE): number {
  const radius = D6_RADIUS * size / D6_SIZE;
  const core = size / 2 - radius;
  return core * (Math.abs(2 * (q.x * q.y + q.w * q.z))
    + Math.abs(1 - 2 * (q.x * q.x + q.z * q.z))
    + Math.abs(2 * (q.y * q.z - q.w * q.x))) + radius;
}
/** Temporary pre-release pose generation, independent of the physics world. */
export function dragPose(start: Position, value: Drag, index: number, area?: PlayingArea, size: number = D6_SIZE) {
  const charge = value.mode === 'slingshot' ? value.charge ?? 0 : 0;
  const strength = 1 + charge * 2;
  const maxPull = SLINGSHOT_MAX_PULL_METRES;
  const pullLength = Math.hypot(value.offset.x, value.offset.z);
  const pullScale = value.mode === 'slingshot' && pullLength > maxPull ? maxPull / pullLength : 1;
  const rotation = new Quaternion().setFromEuler(new Euler(
    Math.sin(value.time / 130 + index * 1.7) * 0.12 * strength,
    Math.sin(value.time / 170 + index * 2.1) * 0.08 * strength,
    Math.sin(value.time / 150 + index * 2.5) * 0.12 * strength,
  ));
  const pose = { position: {
    x: start.x + Math.max(-0.02, Math.min(0.02, value.offset.x * pullScale)),
    y: Math.max(start.y + value.progress * 0.03 + Math.sin(value.time / 95 + index * 2) * charge * .0006, minimumDiceHeight(rotation, size) + Math.max(0, start.y - size / 2)),
    z: start.z + Math.max(-0.05, Math.min(maxPull, value.offset.z * pullScale)),
  }, rotation };
  if (area && !insideArea(pose.position, area, Math.sqrt(3)*size/2)) {
    let low=0, high=1;
    for(let i=0;i<32;i++) {
      const t=(low+high)/2;
      const p={x:start.x+(pose.position.x-start.x)*t,z:start.z+(pose.position.z-start.z)*t};
      if(insideArea(p,area,Math.sqrt(3)*size/2)) low=t; else high=t;
    }
    pose.position.x=start.x+(pose.position.x-start.x)*low;
    pose.position.z=start.z+(pose.position.z-start.z)*low;
  }
  return pose;
}
