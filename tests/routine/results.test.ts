import { expect, test, vi } from 'vitest';
import { Quaternion, Vector3 } from 'three';
import { D6_FACES } from '../../src/types/d6Faces';
import { upwardFace } from '../../src/results/upwardFace';
import type { Rotation } from '../../src/results/upwardFace';
import { createSettlingTracker, SETTLING } from '../../src/results/settling';
import type { DieState } from '../../src/results/settling';
import { createRollSession } from '../../src/results/rollSession';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';
import { createCamera } from '../../src/camera/createCamera';
import { createResultTransition } from '../../src/camera/resultTransition';

const plain = (q: Quaternion): Rotation => ({ x: q.x, y: q.y, z: q.z, w: q.w });
const orientation = (value: number) => plain(new Quaternion().setFromUnitVectors(new Vector3(...D6_FACES.find(f => f.value === value)!.normal), new Vector3(0, 1, 0)));
const die = (value = 1): DieState => ({ position: { x: -0.012, y: 0.008, z: 0.025 }, rotation: orientation(value), linearVelocity: { x: 0, y: 0, z: 0 }, angularVelocity: { x: 0, y: 0, z: 0 }, sleeping: true });
const cocked = () => ({ ...die(), rotation: plain(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 4)) });
const fixture = (states = [die(2), die(5)]) => {
  const adapter = { snapshot: () => states, preserve: vi.fn(), recover: vi.fn() };
  const events = { settled: vi.fn(), result: vi.fn(), error: vi.fn() };
  const session = createRollSession(adapter, events);
  const ticks = (count: number) => { for (let i = 0; i < count; i++) session.update(0.1); };
  return { states, adapter, events, session, ticks };
};

test('all six actual upward normals map to the correct value, including quaternion sign', () => {
  for (const face of D6_FACES) {
    const rotation = orientation(face.value);
    expect(upwardFace(rotation)).toBe(face.value);
    for (const yaw of [0.3, 1.7, 4.2]) {
      const spun = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw).multiply(new Quaternion(rotation.x, rotation.y, rotation.z, rotation.w));
      expect(upwardFace(plain(spun))).toBe(face.value);
    }
    expect(upwardFace({ x: -rotation.x, y: -rotation.y, z: -rotation.z, w: -rotation.w })).toBe(face.value);
  }
});

test('ambiguous edge/corner, excessive tilt and invalid quaternions produce no value', () => {
  expect(upwardFace(cocked().rotation)).toBeUndefined();
  const corner = new Quaternion().setFromUnitVectors(new Vector3(1, 1, 1).normalize(), new Vector3(0, 1, 0));
  expect(upwardFace(plain(corner))).toBeUndefined();
  expect(upwardFace(plain(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 12)))).toBeUndefined();
  expect(upwardFace({ x: 0, y: 0, z: 0, w: 0 })).toBeUndefined();
  expect(upwardFace({ x: NaN, y: 0, z: 0, w: 1 })).toBeUndefined();
  expect(upwardFace({ x: 0.5, y: 0.5, z: 0.5, w: 0.1 })).toBeUndefined();
});

test('settling requires low velocities and continuous pose stability, not sleeping alone', () => {
  const tracker = createSettlingTracker(); const state = die();
  expect(tracker.update(state, 0.1)).toBe(false);
  expect(tracker.update(state, 0.1)).toBe(false);
  expect(tracker.update(state, 0.1)).toBe(true);
  state.linearVelocity.x = 0.02;
  expect(tracker.update(state, 1)).toBe(false);
  state.linearVelocity.x = 0; state.angularVelocity.y = 0.1;
  expect(tracker.update(state, 1)).toBe(false);
  state.angularVelocity.y = 0; state.sleeping = false;
  tracker.reset(); tracker.update(state, 0.1);
  expect(tracker.update(state, 0.2)).toBe(false);
  state.position.x += 0.0002;
  expect(tracker.update(state, 0.2)).toBe(false);
  expect(tracker.update(state, 0.36)).toBe(true);
  state.rotation = plain(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.02));
  expect(tracker.update(state, 0.5)).toBe(false);
});

test('no premature results; actual values/total deliver once after matching transition', () => {
  const f = fixture(); const id = f.session.start()!;
  f.states[1]!.linearVelocity.x = 0.1; f.ticks(10);
  expect(f.session.phase).toBe('rolling'); expect(f.events.settled).not.toHaveBeenCalled();
  f.states[1]!.linearVelocity.x = 0; f.ticks(4);
  expect(f.session.phase).toBe('transition'); expect(f.events.result).not.toHaveBeenCalled();
  expect(f.session.start()).toBeUndefined();
  expect(f.session.completeTransition('stale')).toBe(false);
  expect(f.session.completeTransition(id)).toBe(true);
  expect(f.session.completeTransition(id)).toBe(false); f.ticks(10);
  expect(f.events.result).toHaveBeenCalledTimes(1);
  expect(f.events.result.mock.calls[0]![0]).toEqual({ id, values: [2, 5], total: 7 });
  expect(f.session.start()).toBeUndefined();
});

test('only invalid dice recover, every accepted valid die is preserved first', () => {
  const f = fixture([cocked(), die(6)]); const saved = structuredClone(f.states[1]);
  f.session.start(); f.ticks(3);
  expect(f.adapter.preserve).toHaveBeenCalledWith(1);
  expect(f.adapter.recover).toHaveBeenCalledTimes(1);
  expect(f.adapter.recover).toHaveBeenCalledWith(0);
  expect(f.adapter.preserve.mock.invocationCallOrder[0]).toBeLessThan(f.adapter.recover.mock.invocationCallOrder[0]!);
  f.states[0] = die(3); f.ticks(4);
  expect(f.states[1]).toEqual(saved);
  expect(f.events.settled.mock.calls[0]![0].values).toEqual([3, 6]);
  expect(f.adapter.preserve.mock.calls.filter(call => call[0] === 1)).toHaveLength(1);
});

test('accepted pose changes explicitly fail instead of changing an accepted result', () => {
  const f = fixture([cocked(), die(4)]); f.session.start(); f.ticks(3);
  f.states[1]!.position.x += 0.00001; f.ticks(1);
  expect(f.session.phase).toBe('error');
  expect(f.events.error.mock.calls[0]![0].message).toMatch(/Accepted die changed/);
  expect(f.events.result).not.toHaveBeenCalled();
});

test('recovery exhaustion emits one explicit error with no fabricated result', () => {
  const f = fixture([cocked(), die(1)]); f.session.start(); f.ticks(30);
  expect(f.adapter.recover).toHaveBeenCalledTimes(SETTLING.maximumRecoveries);
  expect(f.session.phase).toBe('error'); expect(f.events.error).toHaveBeenCalledTimes(1);
  expect(f.events.error.mock.calls[0]![0].message).toMatch(/exhausted/);
  expect(f.events.settled).not.toHaveBeenCalled(); expect(f.events.result).not.toHaveBeenCalled();
});

test('stacked or floating horizontal dice are invalid; stuck motion has bounded recovery', () => {
  const stacked = die(); stacked.position.y = 0.024;
  const f = fixture([stacked, die(2)]); f.session.start(); f.ticks(3);
  expect(f.adapter.recover).toHaveBeenCalledWith(0);
  const stuck = fixture(); stuck.states[0]!.linearVelocity.x = 0.02;
  stuck.session.start(); stuck.ticks(121);
  expect(stuck.adapter.recover).toHaveBeenCalledWith(0);
  expect(stuck.events.result).not.toHaveBeenCalled();
  stuck.ticks(500); expect(stuck.session.phase).toBe('error');
});

test('reset invalidates old transitions; roll IDs are unique; disposal prevents delivery', () => {
  const f = fixture(); const first = f.session.start()!; f.ticks(4);
  f.session.reset(); expect(f.session.completeTransition(first)).toBe(false);
  const second = f.session.start()!; expect(second).not.toBe(first); f.ticks(4);
  f.session.dispose(); f.session.reset(); f.ticks(10);
  expect(f.session.start()).toBeUndefined(); expect(f.session.completeTransition(second)).toBe(false);
  expect(f.events.result).not.toHaveBeenCalled();
  const another = fixture(); expect(another.session.start()).not.toBe(first);
});

test('real Rapier recovery never moves an accepted die and reset restores dynamic bodies', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  const p = result.physics;
  const zero = { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };
  try {
    p.launch([zero, zero]); for (let i = 0; i < 600; i++) p.advance(PHYSICS.timestep);
    const before = p.snapshot()[1]!; p.preserve(1);
    for (let retry = 0; retry < 3; retry++) {
      p.recover(0, { linear: { x: 0.001, y: 0.0005, z: -0.001 }, angular: { x: 0.000002, y: 0, z: 0 } });
      for (let i = 0; i < 300; i++) p.advance(PHYSICS.timestep);
      expect(p.snapshot()[1]!.position).toEqual(before.position);
      expect(p.snapshot()[1]!.rotation).toEqual(before.rotation);
    }
    expect(() => p.recover(1, zero)).toThrow(/preserved/);
    p.reset(); expect(p.snapshot().every(body => !body.preserved)).toBe(true);
    p.launch([zero, zero]); p.advance(1 / 60);
    expect(p.snapshot()[1]!.linearVelocity.y).toBeLessThan(0);
  } finally { p.dispose(); }
});

test('end-to-end physical settling uses measured orientations and leaves final transforms intact', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  const p = result.physics;
  const tosses = [
    { linear: { x: 0.0004, y: 0.0008, z: -0.0012 }, angular: { x: 0.0000015, y: 0.000001, z: -0.000001 } },
    { linear: { x: -0.0005, y: 0.0009, z: -0.0014 }, angular: { x: -0.000001, y: 0.0000015, z: 0.000001 } },
  ] as const;
  const events = { settled: vi.fn(), result: vi.fn(), error: vi.fn() };
  const session = createRollSession({ snapshot: () => p.snapshot(), preserve: i => p.preserve(i), recover: i => p.recover(i, tosses[i]!) }, events);
  try {
    p.launch(tosses); const id = session.start()!;
    for (let i = 0; i < 1200 && session.phase === 'rolling'; i++) {
      p.advance(PHYSICS.timestep); session.update(PHYSICS.timestep);
    }
    expect(session.phase).toBe('transition'); expect(events.error).not.toHaveBeenCalled();
    const final = p.snapshot(); const values = final.map(body => upwardFace(body.rotation));
    expect(events.settled.mock.calls[0]![0].values).toEqual(values);
    const transition = createResultTransition(createCamera());
    transition.start(id); expect(transition.advance(350)).toBeUndefined();
    expect(p.snapshot()).toEqual(final);
    expect(transition.advance(350)).toBe(id);
    expect(session.completeTransition(id)).toBe(true);
    expect(events.result.mock.calls[0]![0].total).toBe(values[0]! + values[1]!);
    expect(p.snapshot()).toEqual(final);
  } finally { session.dispose(); p.dispose(); }
});
