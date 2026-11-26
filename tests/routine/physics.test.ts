import { expect, test } from 'vitest';
import { Group } from 'three';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';
import { syncDice } from '../../src/rendering/syncDice';
import type { DicePhysics, DemoImpulse } from '../../src/physics/createPhysics';

const zero: DemoImpulse = { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };
async function simulation(run: (physics: DicePhysics) => void) {
  const result = await createPhysics();
  if (!result.ok) throw result.error;
  try { run(result.physics); } finally { result.physics.dispose(); }
}

test('initialization errors are explicit', async () => {
  const result = await createPhysics(() => Promise.reject(new Error('WASM unavailable')));
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error.message).toBe('WASM unavailable');
});

test('two independent bodies have equal physical properties and CCD', async () => {
  await simulation(physics => {
    const [a, b] = physics.snapshot();
    expect(a!.handle).not.toBe(b!.handle);
    expect(a!.position.x).not.toBe(b!.position.x);
    for (const body of [a!, b!]) {
      expect(body.mass).toBeCloseTo(PHYSICS.mass, 6);
      expect(body.friction).toBeCloseTo(PHYSICS.friction);
      expect(body.restitution).toBeCloseTo(PHYSICS.restitution);
      expect(body.ccd).toBe(true);
    }
    physics.launch([{ ...zero, linear: { x: 0.001, y: 0, z: 0 } }, zero]);
    expect(physics.snapshot()[0]!.linearVelocity.x).toBeGreaterThan(0);
    expect(physics.snapshot()[1]!.linearVelocity.x).toBe(0);
  });
});

test('gravity, floor collisions and natural sleep', async () => {
  await simulation(physics => {
    physics.launch([zero, zero]);
    const initial = physics.snapshot()[0]!.position.y;
    physics.advance(1 / 60);
    expect(physics.snapshot()[0]!.position.y).toBeLessThan(initial);
    expect(physics.snapshot()[0]!.linearVelocity.y).toBeLessThan(0);
    for (let i = 0; i < 1200; i++) physics.advance(PHYSICS.timestep);
    for (const state of physics.snapshot()) {
      expect(state.position.y).toBeGreaterThan(0.0075);
      expect(state.position.y).toBeLessThan(0.009);
      expect(state.sleeping).toBe(true);
    }
  });
});

test('supported impulses remain inside all four walls and above floor', async () => {
  await simulation(physics => {
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const impulse = { linear: { x: x! * 0.003, y: 0, z: z! * 0.003 }, angular: { x: 0.000002, y: 0.000001, z: 0 } };
      physics.launch([impulse, impulse]);
      for (let i = 0; i < 360; i++) {
        physics.advance(PHYSICS.timestep);
        for (const state of physics.snapshot()) {
          expect(Math.abs(state.position.x)).toBeLessThan(0.044);
          expect(Math.abs(state.position.z)).toBeLessThan(0.044);
          expect(state.position.y).toBeGreaterThan(0.006);
        }
      }
    }
  });
});

test('transforms synchronize and reset clears motion and timing; disposal guards use', async () => {
  await simulation(physics => {
    physics.launch([{ ...zero, angular: { x: 0.000002, y: 0, z: 0 } }, zero]); physics.advance(0.02);
    const dice = [new Group(), new Group()]; const states = physics.snapshot();
    expect(Math.abs(states[0]!.rotation.x)).toBeGreaterThan(0);
    syncDice(dice, states);
    expect(dice[0]!.position.toArray()).toEqual(Object.values(states[0]!.position));
    expect(dice[0]!.quaternion.toArray()).toEqual(Object.values(states[0]!.rotation));
    physics.reset();
    expect(physics.advance(PHYSICS.timestep / 2)).toBe(0);
    for (const state of physics.snapshot()) {
      expect(state.position.y).toBeCloseTo(0.008);
      expect(state.sleeping).toBe(true);
      expect(state.linearVelocity).toEqual({ x: 0, y: 0, z: 0 });
    }
    physics.dispose(); physics.dispose();
    expect(() => physics.advance(0.1)).toThrow('disposed');
  });
});

test('fixed step partitions agree and stalled frames have bounded catch-up', async () => {
  const a = await createPhysics(); const b = await createPhysics();
  if (!a.ok || !b.ok) throw new Error('Initialization failed');
  try {
    a.physics.launch([zero, zero]); b.physics.launch([zero, zero]);
    for (let i = 0; i < 6; i++) a.physics.advance(1 / 120);
    for (let i = 0; i < 3; i++) b.physics.advance(1 / 60);
    expect(a.physics.snapshot()).toEqual(b.physics.snapshot());
    expect(a.physics.advance(10)).toBe(PHYSICS.maxSteps);
    expect(a.physics.advance(Number.NaN)).toBe(0);
    expect(a.physics.advance(-1)).toBe(0);
    expect(() => a.physics.launch([{ ...zero, linear: { x: 1, y: 0, z: 0 } }, zero])).toThrow('bounds');
  } finally { a.physics.dispose(); b.physics.dispose(); }
});


test('opposing dice collide and exchange motion before hitting the floor', async () => {
  await simulation(physics => {
    physics.launch([
      { ...zero, linear: { x: 0.001, y: 0, z: 0 } },
      { ...zero, linear: { x: -0.001, y: 0, z: 0 } },
    ]);
    for (let i = 0; i < 5; i++) physics.advance(PHYSICS.timestep);
    const [a, b] = physics.snapshot();
    expect(a!.position.y).toBeGreaterThan(0.02);
    expect(b!.position.y).toBeGreaterThan(0.02);
    expect(a!.linearVelocity.x).toBeLessThan(0.15);
    expect(b!.linearVelocity.x).toBeGreaterThan(-0.15);
    expect(a!.position.x).toBeLessThan(b!.position.x);
  });
});
