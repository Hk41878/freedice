import { Matrix4, Plane, Raycaster, Vector2, Vector3 } from 'three';
import type { Camera, Object3D } from 'three';

/** Invert perspective and stage transforms to map CSS pixels into local metres. */
export function pointerOnPlane(x: number, y: number, bounds: { left: number; top: number; width: number; height: number }, camera: Camera, stage: Object3D, planeHeight: number): { x: number; z: number } | null {
  if (bounds.width <= 0 || bounds.height <= 0) return null;
  camera.updateMatrixWorld(); stage.updateWorldMatrix(true, false);
  const raycaster = new Raycaster();
  raycaster.setFromCamera(new Vector2((x - bounds.left) / bounds.width * 2 - 1, 1 - (y - bounds.top) / bounds.height * 2), camera);
  const ray = raycaster.ray.applyMatrix4(new Matrix4().copy(stage.matrixWorld).invert());
  const hit = ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -planeHeight), new Vector3());
  return hit && [hit.x, hit.z].every(Number.isFinite) ? { x: hit.x, z: hit.z } : null;
}
