import { PerspectiveCamera } from 'three';
const elevations = new WeakMap<PerspectiveCamera, number>();

export function createCamera(): PerspectiveCamera {
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  resizeCamera(camera, 1, 1);
  return camera;
}
export function setCameraElevation(camera: PerspectiveCamera, elevation: number): void {
  elevations.set(camera, elevation);
  const vertical = camera.fov * Math.PI / 360;
  const limiting = Math.min(vertical, Math.atan(Math.tan(vertical) * camera.aspect));
  const distance = 8 / Math.sin(limiting);
  camera.far = Math.max(100, distance + 30);
  camera.position.set(0, distance * Math.sin(elevation), elevation === Math.PI / 2 ? 0 : distance * Math.cos(elevation));
  camera.up.set(0, Math.cos(elevation), -Math.sin(elevation));
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}
export function resizeCamera(camera: PerspectiveCamera, width: number, height: number): void {
  camera.aspect = width / height;
  setCameraElevation(camera, elevations.get(camera) ?? Math.PI / 4);
}
