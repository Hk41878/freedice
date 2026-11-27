import { expect, test } from 'vitest';
import { Vector3 } from 'three';
import { createCamera, resizeCamera, setCameraElevation } from '../../src/camera/createCamera';
import { createBlurPolicy } from '../../src/ui/blurPolicy';

test('responsive framing contains actual floor and flight envelope through transition', () => {
  for (const [width, height] of [[320, 800], [600, 900], [600, 300]]) {
    const camera = createCamera();
    resizeCamera(camera, width!, height!);
    for (const elevation of [Math.PI / 4, Math.PI * 3 / 8, Math.PI / 2]) {
      setCameraElevation(camera, elevation); camera.updateMatrixWorld();
      for (const x of [-5, 5]) for (const y of [0, 8]) for (const z of [-5, 5]) {
        const p = new Vector3(x, y, z).project(camera);
        expect(Math.abs(p.x)).toBeLessThanOrEqual(0.921);
        expect(Math.abs(p.y)).toBeLessThanOrEqual(0.921);
      }
    }
  }
});

test('blur reduces on sustained low cadence without oscillation or reacting to stalls', () => {
  const policy = createBlurPolicy();
  expect(policy.sample(10)).toBe('subtle');
  for (let i = 0; i < 90; i++) policy.sample(1 / 40);
  expect(policy.sample(0)).toBe('reduced');
  for (let i = 0; i < 50; i++) policy.sample(1 / 20);
  expect(policy.sample(0)).toBe('off');
  for (let i = 0; i < 180; i++) policy.sample(1 / 60);
  expect(policy.sample(Number.NaN)).toBe('off');
});
