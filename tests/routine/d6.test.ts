import { expect, test, vi } from 'vitest';
import { Mesh, Vector3 } from 'three';
import { D6_FACES, D6_SIZE, createD6Resources } from '../../src/rendering/d6';

test('D6 values and opposite local normals form three correct pairs', () => {
  expect(D6_FACES.map(face => face.value)).toEqual([1, 2, 3, 4, 5, 6]);
  for (const face of D6_FACES) {
    expect(face.pips).toHaveLength(face.value);
    const normal = new Vector3(...face.normal);
    expect(normal.length()).toBe(1);
    const opposite = D6_FACES.find(other => new Vector3(...other.normal).dot(normal) === -1);
    expect(opposite?.value).toBe(7 - face.value);
    expect(new Set(face.pips.map(p => p.join(','))).size).toBe(face.value);
    for (const pip of face.pips) for (const coordinate of pip) expect(Math.abs(coordinate) + 0.0012).toBeLessThan(0.0065);
  }
});

test('rounded body is 16 mm, finite and has curved unit normals', () => {
  const owner = createD6Resources();
  try {
    const body = owner.createDie().children[0] as Mesh;
    body.geometry.computeBoundingBox();
    const size = body.geometry.boundingBox!.getSize(new Vector3());
    for (const component of size.toArray()) expect(component).toBeCloseTo(D6_SIZE, 7);
    const positions = body.geometry.getAttribute('position');
    const normals = body.geometry.getAttribute('normal');
    let curved = false;
    for (let i = 0; i < positions.count; i++) {
      expect(new Vector3().fromBufferAttribute(positions, i).toArray().every(Number.isFinite)).toBe(true);
      const normal = new Vector3().fromBufferAttribute(normals, i);
      expect(normal.length()).toBeCloseTo(1, 5);
      if (Math.abs(normal.x) > 0.1 && Math.abs(normal.y) > 0.1) curved = true;
    }
    expect(curved).toBe(true);
  } finally { owner.dispose(); }
});

test('instances share resources, retain independent transforms and map pip normals correctly', () => {
  const owner = createD6Resources();
  const a = owner.createDie(); const b = owner.createDie();
  const bodyA = a.children[0] as Mesh; const bodyB = b.children[0] as Mesh;
  expect(bodyA.geometry).toBe(bodyB.geometry);
  expect(bodyA.material).toBe(bodyB.material);
  a.position.set(1, 2, 3); a.rotation.x = 1;
  expect(b.position.length()).toBe(0); expect(b.quaternion.w).toBe(1);
  for (const face of D6_FACES) {
    const group = b.getObjectByName(`face-${face.value}`)!;
    expect(group.children).toHaveLength(face.value);
    expect(new Vector3(0, 0, 1).applyQuaternion(group.quaternion).distanceTo(new Vector3(...face.normal))).toBeLessThan(1e-12);
    expect(group.position.length()).toBeGreaterThan(D6_SIZE / 2);
  }
  const disposed = vi.fn(); bodyA.geometry.addEventListener('dispose', disposed);
  owner.dispose(); owner.dispose();
  expect(disposed).toHaveBeenCalledTimes(1);
  expect(() => owner.createDie()).toThrow('disposed');
});
