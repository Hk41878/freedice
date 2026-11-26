import { expect, test, vi } from 'vitest';
import { Group } from 'three';
import { attemptRollLaunch } from '../../demo/launchRoll';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';
import { createRollSession } from '../../src/results/rollSession';
import { createThrowImpulses } from '../../src/input/throwImpulses';
import { createSwipeGesture } from '../../src/input/swipeGesture';

test('rejected launch restores actual dice transforms and input without delivering a result', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  const physics = result.physics; const dice = [new Group(), new Group()];
  dice.forEach(die => { die.position.set(0, 0.038, -0.02); die.rotation.x = 0.1; });
  const events = { settled: vi.fn(), result: vi.fn(), error: vi.fn() };
  const session = createRollSession({ snapshot: () => physics.snapshot(), preserve: i => physics.preserve(i), recover: vi.fn() }, events);
  const gesture = createSwipeGesture({ begin() {}, drag() {}, release() {}, cancel() {} });
  gesture.begin(1, { x: 0, y: 200, time: 0, world: { x: 0, z: 0.02 } }, 500);
  gesture.move(1, { x: 0, y: 100, time: 100, world: { x: 0, z: -0.02 } });
  const stopInput = vi.fn(() => { gesture.reset(); });
  const bad = { linear: { x: PHYSICS.maxLinearImpulse * 1.01, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };
  try {
    expect(attemptRollLaunch({ session, physics, dice, impulses: [bad, bad], poses: undefined, stopInput })).toBe(false);
    expect(session.phase).toBe('error'); expect(gesture.state).toBe('ready');
    expect(stopInput).toHaveBeenCalledTimes(1);
    expect(events.error).toHaveBeenCalledTimes(1);
    expect(events.error.mock.calls[0]![0].message).toBe('Impulse outside supported bounds');
    const states = physics.snapshot();
    dice.forEach((die, i) => {
      expect(die.position.y).toBeCloseTo(0.008);
      expect(die.position.toArray()).toEqual(Object.values(states[i]!.position));
      expect(die.quaternion.w).toBe(1);
      expect(states[i]!.sleeping).toBe(true);
    });
    expect(events.result).not.toHaveBeenCalled(); expect(events.settled).not.toHaveBeenCalled();
    expect(attemptRollLaunch({ session, physics, dice, impulses: [bad, bad], poses: undefined, stopInput })).toBe(false);
    expect(events.error).toHaveBeenCalledTimes(1); // error remains blocked until explicit Reset
    session.reset(); physics.reset();
    const impulses = createThrowImpulses({ x: 0.8, z: -1.2 }, { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse }, () => 1);
    expect(attemptRollLaunch({ session, physics, dice, impulses, poses: undefined, stopInput })).toBe(true);
    expect(session.phase).toBe('rolling'); expect(stopInput).toHaveBeenCalledTimes(1);
  } finally { session.dispose(); gesture.dispose(); physics.dispose(); }
});

test('a failed rollback is explicitly reported, not converted to a result or silent retry', () => {
  const failure = vi.fn(); const snapshot = vi.fn();
  const session = { start: () => 'roll', fail: failure };
  const physics = { launch: () => { throw new Error('rejected'); }, reset: () => { throw new Error('world unavailable'); }, snapshot };
  const zero = { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };
  const stopInput = vi.fn();
  expect(attemptRollLaunch({ session, physics, dice: [], impulses: [zero, zero], poses: undefined, stopInput })).toBe(false);
  expect(failure.mock.calls[0]![0].message).toMatch(/return-to-start failed.*world unavailable.*Reload/);
  expect(stopInput).toHaveBeenCalledTimes(1); expect(snapshot).not.toHaveBeenCalled();
});
