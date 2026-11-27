import type { Point } from './swipeGesture';

type Vector = { x: number; y: number; z: number };
export type ThrowImpulse = { linear: Vector; angular: Vector };
export const THROW = { min: 0.0007, max: 0.0027, speedScale: 0.003, variation: 0.1, angle: Math.PI / 30 } as const;
export function clampVector(vector: Vector, maximum: number): Vector {
  if (!Number.isFinite(maximum) || maximum < 0) throw new Error('Invalid impulse limit');
  if (![vector.x, vector.y, vector.z].every(Number.isFinite) || maximum === 0) return { x: 0, y: 0, z: 0 };
  const length = Math.hypot(vector.x, vector.y, vector.z);
  if (length <= maximum) return { ...vector };
  // Normalize by the largest component first to avoid overflow for finite inputs.
  const largest = Math.max(Math.abs(vector.x), Math.abs(vector.y), Math.abs(vector.z));
  const x = vector.x / largest, y = vector.y / largest, z = vector.z / largest;
  const relativeLength = Math.hypot(x, y, z);
  // Scaling to the exact boundary can round a norm one ULP above it. Keep the
  // generated vector just inside the unchanged physics limit; no validator epsilon.
  const target = maximum * (1 - 16 * Number.EPSILON);
  return { x: x / relativeLength * target, y: y / relativeLength * target, z: z / relativeLength * target };
}

/** Produces independent impulses only; never chooses values or outcomes. */
export function createThrowImpulses(velocity: Point, limits: { linear: number; angular: number }, random: () => number = Math.random): [ThrowImpulse, ThrowImpulse] {
  const x = Number.isFinite(velocity.x) ? velocity.x : 0;
  const z = Math.min(-0.03, Number.isFinite(velocity.z) ? velocity.z : 0);
  const speed = Math.min(20, Math.hypot(x, z));
  const direction = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, Math.atan2(x, -z)));
  const base = Math.max(THROW.min, Math.min(THROW.max, speed * THROW.speedScale));
  const signed = () => Math.max(-1, Math.min(1, random() * 2 - 1));
  const one = (): ThrowImpulse => {
    const angle = direction + signed() * THROW.angle;
    const force = base * (1 + signed() * THROW.variation);
    return {
      linear: clampVector({ x: Math.sin(angle) * force, y: 0.0005 + Math.min(speed, 1) * 0.0008, z: -Math.cos(angle) * force }, limits.linear),
      angular: clampVector({ x: signed() * 0.0000022, y: signed() * 0.0000022, z: signed() * 0.0000022 }, limits.angular),
    };
  };
  return [one(), one()];
}

/** Distance-charged pull-back throw. Release speed has no role in this mode. */
export function createSlingshotImpulses(pull: Point, charge: number, limits: {linear:number;angular:number}, random:()=>number=Math.random): [ThrowImpulse,ThrowImpulse] {
  const amount=Number.isFinite(charge)?Math.max(0,Math.min(1,charge)):0;
  const direction=Math.atan2(-pull.x,Math.max(0.000001,pull.z));
  const signed=()=>Math.max(-1,Math.min(1,random()*2-1));
  const one=():ThrowImpulse=>{
    const angle=direction+signed()*THROW.angle;
    const force=(THROW.min+(THROW.max-THROW.min)*amount)*(1+signed()*THROW.variation);
    return {linear:clampVector({x:Math.sin(angle)*force,y:.0005+.0008*amount,z:-Math.cos(angle)*force},limits.linear),
      angular:clampVector({x:signed()*.0000022,y:signed()*.0000022,z:signed()*.0000022},limits.angular)};
  };
  return [one(),one()];
}
