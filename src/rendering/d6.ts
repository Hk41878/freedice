import { CircleGeometry, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { D6_SIZE, D6_VISUAL_RADIUS } from '../types/diceDimensions';
export { D6_SIZE, D6_RADIUS } from '../types/diceDimensions';
import { D6_FACES } from '../types/d6Faces';
export { D6_FACES } from '../types/d6Faces';

/** Owns shared GPU resources. Remove all instances before disposing this owner. */
export function createD6Resources() {
  const bodyGeometry = new RoundedBoxGeometry(D6_SIZE, D6_SIZE, D6_SIZE, 4, D6_VISUAL_RADIUS);
  const pipGeometry = new CircleGeometry(0.0012, 24);
  const bodyMaterial = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 0.12, clearcoatRoughness: 0.45 });
  const pipMaterial = new MeshStandardMaterial({ color: 0x000000, roughness: 0.7 });
  let disposed = false;
  return {
    createDie() {
      if (disposed) throw new Error('D6 resources already disposed');
      const die = new Group();
      die.add(new Mesh(bodyGeometry, bodyMaterial));
      for (const face of D6_FACES) {
        const faceGroup = new Group();
        faceGroup.name = `face-${face.value}`;
        faceGroup.userData['value'] = face.value;
        const normal = new Vector3(...face.normal);
        faceGroup.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
        faceGroup.position.copy(normal).multiplyScalar(D6_SIZE / 2 + 0.00001);
        for (const [x, y] of face.pips) {
          const pip = new Mesh(pipGeometry, pipMaterial);
          pip.position.set(x, y, 0);
          faceGroup.add(pip);
        }
        die.add(faceGroup);
      }
      return die;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      bodyGeometry.dispose(); pipGeometry.dispose();
      bodyMaterial.dispose(); pipMaterial.dispose();
    },
  };
}
