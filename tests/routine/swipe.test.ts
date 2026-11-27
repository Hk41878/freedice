import { afterEach, expect, test, vi } from 'vitest';
import { Group, Vector3 } from 'three';
import { createSwipeGesture } from '../../src/input/swipeGesture';
import type { Sample } from '../../src/input/swipeGesture';
import { createThrowImpulses, clampVector } from '../../src/input/throwImpulses';
import { bindPointerSwipe } from '../../src/input/bindPointerSwipe';
import { pointerOnPlane } from '../../src/rendering/pointerPlane';
import { createCamera, resizeCamera } from '../../src/camera/createCamera';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';

const sample = (y: number, time: number, x = 0): Sample => ({ x, y, time, world: { x: x / 1000, z: y / 1000 } });
const fixture = () => {
  const callbacks = { begin: vi.fn(), drag: vi.fn(), release: vi.fn(), cancel: vi.fn() };
  return { callbacks, gesture: createSwipeGesture(callbacks) };
};
afterEach(() => vi.unstubAllGlobals());

test('crossing boundary releases automatically while pointer remains pressed, exactly once', () => {
  const { gesture, callbacks } = fixture();
  expect(gesture.begin(1, sample(300, 0), 500)).toBe(true);
  expect(gesture.state).toBe('dragging');
  gesture.move(1, sample(226, 50));
  expect(callbacks.release).not.toHaveBeenCalled();
  gesture.move(1, sample(225, 80, 20)); // 15% of 500px
  expect(gesture.state).toBe('released');
  expect(callbacks.release).toHaveBeenCalledTimes(1);
  expect(callbacks.release.mock.calls[0]![0].velocity.x).toBeCloseTo(0.25);
  expect(callbacks.release.mock.calls[0]![0].velocity.z).toBeCloseTo(-0.9375);
  gesture.move(1, sample(100, 100)); gesture.end(1);
  expect(callbacks.release).toHaveBeenCalledTimes(1);
  expect(callbacks.cancel).not.toHaveBeenCalled();
  expect(gesture.begin(1, sample(300, 120), 500)).toBe(false);
});

test('tiny release/cancel returns without a roll and blocks overlapping gestures', () => {
  const { gesture, callbacks } = fixture();
  gesture.begin(4, sample(200, 0), 200);
  gesture.move(4, sample(194, 30)); // accidental movement below 18px
  gesture.end(4);
  expect(gesture.state).toBe('returning');
  expect(callbacks.cancel).toHaveBeenCalledTimes(1);
  expect(callbacks.release).not.toHaveBeenCalled();
  expect(gesture.begin(4, sample(200, 40), 200)).toBe(false);
  gesture.finishReturn(); expect(gesture.state).toBe('ready');
  expect(gesture.begin(4, sample(200, 50), 200)).toBe(true);
  gesture.cancel(); gesture.cancel();
  expect(callbacks.cancel).toHaveBeenCalledTimes(2);
});

test('horizontal/retracted pull cannot release and non-owner pointers cannot interfere', () => {
  const { gesture, callbacks } = fixture();
  gesture.begin(1, sample(200, 0), 200);
  expect(gesture.begin(2, sample(200, 0), 200)).toBe(false);
  gesture.move(2, sample(0, 100)); gesture.end(2); gesture.cancel(2);
  expect(gesture.state).toBe('dragging');
  gesture.move(1, sample(230, 120, 100));
  gesture.move(1, sample(200, 140, 120));
  expect(callbacks.release).not.toHaveBeenCalled();
  gesture.dispose(); gesture.dispose();
  expect(gesture.state).toBe('disposed');
  expect(gesture.begin(1, sample(100, 160), 500)).toBe(false);
});

test('velocity uses the recent 80ms interval and ignores backwards timestamps', () => {
  const { gesture, callbacks } = fixture();
  gesture.begin(1, sample(300, 0), 1000);
  gesture.move(1, sample(250, 200));
  gesture.move(1, sample(0, 190)); // ignored, not an automatic release
  expect(callbacks.release).not.toHaveBeenCalled();
  gesture.move(1, sample(100, 250));
  const release = callbacks.release.mock.calls[0]![0];
  // Interpolated first 30ms of the window precedes the last 50ms fast segment.
  expect(release.velocity.z).toBeCloseTo(-1.96875);
  expect(release.velocity.x).toBe(0);
});

test('impulses preserve forward/diagonal direction, vary independently and clamp extremes', () => {
  let i = 0;
  const random = () => (++i % 10) / 10;
  const limits = { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse };
  const pair = createThrowImpulses({ x: 1000, z: -1000 }, limits, random);
  expect(pair[0]).not.toEqual(pair[1]);
  for (const impulse of pair) {
    expect(impulse.linear.x).toBeGreaterThan(0);
    expect(impulse.linear.z).toBeLessThan(0);
    expect(Math.hypot(...Object.values(impulse.linear))).toBeLessThanOrEqual(limits.linear);
    expect(Math.hypot(...Object.values(impulse.angular))).toBeLessThanOrEqual(limits.angular);
  }
  const slow = createThrowImpulses({ x: 0, z: 0 }, limits, () => 0.5)[0];
  const fast = createThrowImpulses({ x: 0, z: -1 }, limits, () => 0.5)[0];
  expect(Math.abs(fast.linear.z)).toBeGreaterThan(Math.abs(slow.linear.z));
  expect(Math.abs(slow.linear.z)).toBeGreaterThan(0);
  expect(clampVector({ x: 10, y: 0, z: 0 }, 2).x).toBeCloseTo(2, 12);
  expect(Math.hypot(...Object.values(clampVector({ x: 10, y: 0, z: 0 }, 2)))).toBeLessThanOrEqual(2);
  expect(clampVector({ x: NaN, y: 0, z: 0 }, 2)).toEqual({ x: 0, y: 0, z: 0 });
});

test('screen mapping inverts perspective at responsive sizes and stage scale', () => {
  const stage = new Group(); stage.scale.setScalar(100);
  const camera = createCamera();
  for (const [width, height] of [[800, 400], [300, 800]]) {
    resizeCamera(camera, width!, height!); camera.updateMatrixWorld(); stage.updateMatrixWorld();
    const local = new Vector3(0.013, 0.008, 0.025);
    const projected = stage.localToWorld(local.clone()).project(camera);
    const point = pointerOnPlane(30 + (projected.x + 1) / 2 * width!, 20 + (1 - projected.y) / 2 * height!,
      { left: 30, top: 20, width: width!, height: height! }, camera, stage, 0.008)!;
    expect(point.x).toBeCloseTo(local.x, 9); expect(point.z).toBeCloseTo(local.z, 9);
  }
});

class Surface extends EventTarget {
  style = { touchAction: 'pan-y', userSelect: 'text' };
  captured: number | undefined;
  ownerDocument = Object.assign(new EventTarget(), { defaultView: new EventTarget(), hidden: false });
  setPointerCapture(id: number) { this.captured = id; }
  hasPointerCapture(id: number) { return this.captured === id; }
  releasePointerCapture() { this.captured = undefined; }
}
function pointer(surface: Surface, type: string, id = 1, y = 200, extra = {}) {
  const event = new Event(type, { cancelable: true });
  Object.assign(event, { pointerId: id, clientX: 0, clientY: y, isPrimary: true, button: 0, buttons: 1, pointerType: 'touch', ...extra });
  surface.dispatchEvent(event); return event;
}
function boundFixture() {
  const f = fixture(); const surface = new Surface(); const disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect = disconnect; });
  let height = 500;
  const binding = bindPointerSwipe(surface as unknown as HTMLElement, f.gesture, {
    bounds: () => ({ x: 0, y: 0, height, width: 800 }) as DOMRect,
    map: (x, y) => ({ x: x / 1000, z: y / 1000 }), enabled: () => true,
  });
  return { ...f, surface, binding, disconnect, resize: () => { height = 600; } };
}

test('DOM binding captures owner, ignores secondary pointers and cleans cancellation/listeners/styles', () => {
  const { surface, binding, gesture, callbacks, disconnect } = boundFixture();
  pointer(surface, 'pointerdown', 2, 200, { isPrimary: false });
  pointer(surface, 'pointerdown', 1, 200, { button: 2 });
  expect(gesture.state).toBe('ready');
  expect(pointer(surface, 'pointerdown').defaultPrevented).toBe(true);
  expect(surface.captured).toBe(1);
  pointer(surface, 'pointerdown', 2); pointer(surface, 'pointercancel', 2);
  expect(gesture.state).toBe('dragging');
  pointer(surface, 'pointercancel');
  expect(surface.captured).toBeUndefined();
  expect(callbacks.cancel).toHaveBeenCalledTimes(1);
  expect(callbacks.release).not.toHaveBeenCalled();
  binding.dispose(); binding.dispose();
  expect(surface.style).toEqual({ touchAction: 'pan-y', userSelect: 'text' });
  expect(disconnect).toHaveBeenCalledTimes(1);
  pointer(surface, 'pointerdown'); expect(callbacks.begin).toHaveBeenCalledTimes(1);
});

test('lost capture, layout changes and window interruption cancel unreleased gestures', () => {
  for (const reason of ['lost', 'layout', 'blur']) {
    const f = boundFixture(); pointer(f.surface, 'pointerdown');
    if (reason === 'lost') pointer(f.surface, 'lostpointercapture');
    if (reason === 'layout') { f.resize(); pointer(f.surface, 'pointermove'); }
    if (reason === 'blur') f.surface.ownerDocument.defaultView.dispatchEvent(new Event('blur'));
    expect(f.gesture.state).toBe('returning');
    expect(f.callbacks.cancel).toHaveBeenCalledTimes(1); f.binding.dispose();
  }
});

test('automatic swipe release transfers pose and bounded impulses into real physics exactly once', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  const physics = result.physics; let releases = 0;
  const gesture = createSwipeGesture({ begin() {}, drag() {}, cancel() {}, release(value) {
    releases++;
    physics.launch(createThrowImpulses(value.velocity, { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse }, () => 0.5), [
      { position: { x: -0.01, y: 0.038, z: 0 }, rotation: { x: 0.1, y: 0, z: 0, w: Math.sqrt(0.99) } },
      { position: { x: 0.014, y: 0.038, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } },
    ]);
  } });
  try {
    gesture.begin(1, sample(300, 0), 500); gesture.move(1, sample(200, 100));
    expect(physics.snapshot()[0]!.position.y).toBeCloseTo(0.038);
    expect(physics.snapshot()[0]!.rotation.x).toBeCloseTo(0.1);
    expect(physics.snapshot()[0]!.linearVelocity.z).toBeLessThan(0);
    physics.advance(1 / 60); const before = physics.snapshot();
    gesture.move(1, sample(0, 200)); gesture.end(1);
    expect(releases).toBe(1); expect(physics.snapshot()).toEqual(before);
  } finally { gesture.dispose(); physics.dispose(); }
});

test('a new primary sequence recovers stale pointer ownership when capture disappeared without a notification',()=>{
 const {surface,binding,gesture,callbacks}=boundFixture();
 pointer(surface,'pointerdown');surface.captured=undefined;
 pointer(surface,'pointerdown');expect(callbacks.cancel).toHaveBeenCalledTimes(1);
 gesture.finishReturn();pointer(surface,'pointerdown');expect(surface.captured).toBe(1);
 pointer(surface,'pointercancel');gesture.finishReturn();pointer(surface,'pointerdown');
 expect(gesture.state).toBe('dragging');expect(surface.style.touchAction).toBe('pinch-zoom');binding.dispose();
});
