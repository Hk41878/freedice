import { expect, test } from 'vitest';
import { Vector3 } from 'three';
import { createCamera, resizeCamera } from '../../src/camera/createCamera';
import { createResultTransition } from '../../src/camera/resultTransition';

test('camera transitions over 700 ms, retains angle on resize and finishes exactly top-down', () => {
  const camera = createCamera(); const transition = createResultTransition(camera);
  expect(transition.start('roll')).toBe(true); expect(transition.start('duplicate')).toBe(false);
  expect(camera.position.y).toBeCloseTo(camera.position.z);
  expect(transition.advance(350)).toBeUndefined();
  const angle = Math.atan2(camera.position.y, camera.position.z);
  expect(angle).toBeCloseTo(3 * Math.PI / 8);
  resizeCamera(camera, 300, 800);
  expect(Math.atan2(camera.position.y, camera.position.z)).toBeCloseTo(angle);
  expect(transition.advance(349)).toBeUndefined();
  expect(transition.advance(1)).toBe('roll'); expect(transition.advance(1)).toBeUndefined();
  expect(camera.position.z).toBe(0);
  expect(camera.getWorldDirection(new Vector3()).distanceTo(new Vector3(0, -1, 0))).toBeLessThan(1e-10);
  for (const [w, h] of [[300, 800], [1000, 400]]) {
    resizeCamera(camera, w!, h!); camera.updateMatrixWorld();
    for (const x of [-5, 5]) for (const z of [-5, 5]) {
      const point = new Vector3(x, 0, z).project(camera);
      expect(Math.abs(point.x)).toBeLessThan(1); expect(Math.abs(point.y)).toBeLessThan(1);
    }
  }
});

test('reset and disposal cancel transitions without stale completion', () => {
  const camera = createCamera(); const transition = createResultTransition(camera);
  transition.start('old'); transition.advance(300); transition.reset();
  expect(camera.position.y).toBeCloseTo(camera.position.z);
  expect(transition.advance(1000)).toBeUndefined();
  transition.start('new'); transition.dispose(); const before = camera.quaternion.clone();
  expect(transition.advance(1000)).toBeUndefined(); expect(transition.start('late')).toBe(false);
  expect(camera.quaternion.equals(before)).toBe(true);
});
