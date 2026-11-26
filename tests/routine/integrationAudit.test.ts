import { expect, test, vi } from 'vitest';
import { Mesh, Quaternion, Vector3 } from 'three';
import { dragPose, minimumDiceHeight } from '../../src/rendering/dragPose';
import { createD6Resources } from '../../src/rendering/d6';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';
import { createView } from '../../src/rendering/createView';

test('wobbling a low/incomplete drag cannot push the rounded body through the floor', () => {
  const owner = createD6Resources();
  try {
    const body = owner.createDie().children[0] as Mesh;
    const vertices = body.geometry.getAttribute('position');
    for (const index of [0, 1]) for (const time of [100, 250, 500]) {
      const pose = dragPose({ x: 0, y: 0.008, z: 0.025 }, { offset: { x: 0.01, z: 0 }, progress: 0, time }, index);
      let minimum = Infinity;
      for (let i = 0; i < vertices.count; i++) {
        minimum = Math.min(minimum, new Vector3().fromBufferAttribute(vertices, i).applyQuaternion(pose.rotation).y + pose.position.y);
      }
      expect(minimum).toBeGreaterThanOrEqual(-1e-9);
      for (const t of [0.2, 0.5, 0.8, 1]) {
        const q = pose.rotation.clone().slerp(new Quaternion(), t);
        const interpolatedHeight = pose.position.y * (1 - t) + 0.008 * t;
        const height = Math.max(interpolatedHeight, minimumDiceHeight(q));
        for (let i = 0; i < vertices.count; i++) {
          expect(new Vector3().fromBufferAttribute(vertices, i).applyQuaternion(q).y + height).toBeGreaterThanOrEqual(-1e-9);
        }
      }
    }
  } finally { owner.dispose(); }
});

test('bounded catch-up does not leave an extra whole step for a zero-time frame', async () => {
  const result = await createPhysics(); if (!result.ok) throw result.error;
  try {
    for (const delta of [9 / 120, 10 / 120, 11 / 120, 12 / 120, 10]) {
      result.physics.reset();
      expect(result.physics.advance(delta)).toBe(PHYSICS.maxSteps);
      expect(result.physics.advance(0)).toBe(0);
    }
  } finally { result.physics.dispose(); }
});

test('frame callbacks see resized camera and renderer dimensions before projection work', () => {
  vi.stubGlobal('window', { devicePixelRatio: 1, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  let frame: ((time: number) => void) | undefined;
  let size = { width: 800, height: 400 };
  const renderer = { domElement: { style: {}, remove: vi.fn() } as unknown as HTMLCanvasElement,
    setSize: vi.fn(), setPixelRatio: vi.fn(), render: vi.fn(), dispose: vi.fn(),
    setAnimationLoop: vi.fn((cb: ((time: number) => void) | null) => { frame = cb ?? undefined; }) };
  const host = { append: vi.fn(), getBoundingClientRect: () => size } as unknown as HTMLElement;
  const result = createView(host, () => renderer);
  try {
    if (!result.ok) throw result.error;
    let observed = 0; const deltas: number[] = [];
    result.view.setFrameHandler(seconds => { observed = result.view.camera.aspect; deltas.push(seconds); });
    result.view.start(); size = { width: 300, height: 800 };
    frame!(100);
    expect(observed).toBe(300 / 800);
    expect(renderer.setSize).toHaveBeenLastCalledWith(300, 800, false);
    result.view.stop(); result.view.start(); frame!(5000); frame!(5016);
    expect(deltas).toEqual([0, 0, 0.016]);
    const renders = renderer.render.mock.calls.length;
    result.view.setFrameHandler(() => result.view.dispose());
    frame!(5032);
    expect(renderer.render).toHaveBeenCalledTimes(renders);
  } finally { if (result.ok) result.view.dispose(); vi.unstubAllGlobals(); }
});
