import { expect, test } from 'vitest';
import { createThrowImpulses, clampVector } from '../../src/input/throwImpulses';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';

const limits = { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse };
function randomSource() {
  let seed = 0x12345678;
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
function strictBounds(pair: ReturnType<typeof createThrowImpulses>) {
  for (const impulse of pair) for (const key of ['linear', 'angular'] as const) {
    const vector = impulse[key];
    expect(Object.values(vector).every(Number.isFinite)).toBe(true);
    // Deliberately no epsilon allowance: this is the physics launch contract.
    expect(Math.hypot(vector.x, vector.y, vector.z)).toBeLessThanOrEqual(limits[key]);
  }
}

test('seeded fast diagonal impulses never exceed the strict final limit after randomization', () => {
  const random = randomSource();
  for (let sample = 0; sample < 64; sample++) strictBounds(createThrowImpulses({ x: 0.8, z: -1.2 }, limits, random));
});

test('the previously rejected seeded sample launches in actual Rapier', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  const random = randomSource(); let pair = createThrowImpulses({ x: 0.8, z: -1.2 }, limits, random);
  for (let i = 1; i <= 11; i++) pair = createThrowImpulses({ x: 0.8, z: -1.2 }, limits, random);
  try { expect(() => result.physics.launch(pair)).not.toThrow(); }
  finally { result.physics.dispose(); }
});

test('linear and angular clamping stays finite and strictly bounded at numerical edges', () => {
  for (const maximum of [limits.linear, limits.angular]) {
    for (const value of [0, maximum, maximum * (1 + Number.EPSILON), maximum * 2, 1e300]) {
      for (const source of [{ x: value, y: 0, z: 0 }, { x: value, y: -value, z: value }]) {
        const clamped = clampVector(source, maximum);
        expect(Object.values(clamped).every(Number.isFinite)).toBe(true);
        expect(Math.hypot(clamped.x, clamped.y, clamped.z)).toBeLessThanOrEqual(maximum);
      }
    }
    const nearly = clampVector({ x: maximum * 2, y: 0, z: 0 }, maximum);
    expect(nearly.x / maximum).toBeCloseTo(1, 12);
  }
});

test('boundary random values and extreme velocities all produce supported impulses', () => {
  const random = randomSource();
  const velocities = [{ x: 0, z: 0 }, { x: 0.01, z: -0.03 }, { x: -2, z: -0.5 },
    { x: 2, z: -0.5 }, { x: 0.8, z: -1.2 }, { x: 1e300, z: -1e300 },
    { x: Number.MAX_VALUE, z: -Number.MAX_VALUE }, { x: NaN, z: -1 }, { x: Infinity, z: -Infinity }];
  for (const velocity of velocities) {
    for (const boundary of [0, 0.5, 1 - Number.EPSILON, 1]) strictBounds(createThrowImpulses(velocity, limits, () => boundary));
    for (let i = 0; i < 64; i++) strictBounds(createThrowImpulses(velocity, limits, random));
  }
});

test('physics still rejects genuinely oversized/nonfinite impulses and accepts exact axis limits', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  const p = result.physics;
  const exact = { linear: { x: limits.linear, y: 0, z: 0 }, angular: { x: limits.angular, y: 0, z: 0 } };
  try {
    expect(() => p.launch([exact, exact])).not.toThrow();
    const saved = p.snapshot();
    for (const vector of [{ x: 0.0030000000000000005, y: 0, z: 0 }, { x: limits.linear * (1 + 1e-10), y: 0, z: 0 }, { x: NaN, y: 0, z: 0 }]) {
      expect(() => p.launch([{ ...exact, linear: vector }, exact])).toThrow('Impulse outside supported bounds');
      expect(p.snapshot()).toEqual(saved);
    }
    expect(() => p.launch([{ ...exact, angular: { x: limits.angular * (1 + 1e-10), y: 0, z: 0 } }, exact])).toThrow('Impulse outside supported bounds');
  } finally { p.dispose(); }
});
