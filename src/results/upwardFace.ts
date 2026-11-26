import { D6_FACES } from '../types/d6Faces';
export type Rotation = { x: number; y: number; z: number; w: number };
export const FACE_LIMITS = { maxTiltRadians: 8 * Math.PI / 180, minimumGap: 0.2 } as const;

/** Physical quaternion -> world-up dot products. No result is chosen at random. */
export function upwardFace(rotation: Rotation): number | undefined {
  const { x, y, z, w } = rotation;
  const length = Math.hypot(x, y, z, w);
  if (!Number.isFinite(length) || Math.abs(length - 1) > 0.001) return undefined;
  const qx = x / length, qy = y / length, qz = z / length, qw = w / length;
  const row = [2 * (qx * qy + qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qw * qx)];
  const scores = D6_FACES.map(face => ({ value: face.value,
    score: face.normal.reduce<number>((sum, component, axis) => sum + component * row[axis]!, 0) })).sort((a, b) => b.score - a.score);
  const top = scores[0]!;
  return top.score >= Math.cos(FACE_LIMITS.maxTiltRadians) && top.score - scores[1]!.score >= FACE_LIMITS.minimumGap ? top.value : undefined;
}
