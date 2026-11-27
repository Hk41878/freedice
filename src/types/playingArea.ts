export type FloorPoint = { x: number; z: number };
export type PlayingArea = readonly FloorPoint[];
export const DEFAULT_AREA: PlayingArea = [
  { x: -.05, z: -.05 }, { x: .05, z: -.05 }, { x: .05, z: .05 }, { x: -.05, z: .05 },
];
/** Convex perimeter, clockwise viewed from above; positive inward clearance. */
export function insideArea(point: FloorPoint, area: PlayingArea, clearance = 0): boolean {
  return area.every((a, i) => {
    const b = area[(i + 1) % area.length]!;
    return ((b.x - a.x) * (point.z - a.z) - (b.z - a.z) * (point.x - a.x)) / Math.hypot(b.x - a.x, b.z - a.z) >= clearance;
  });
}
