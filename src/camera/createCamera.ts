import { PerspectiveCamera, Vector3 } from 'three';
const rollingDistances = new WeakMap<PerspectiveCamera, number>();
export function setRollingDistance(camera: PerspectiveCamera, distance: number, preserveElevation = false) { rollingDistances.set(camera, distance); setCameraElevation(camera, preserveElevation ? elevations.get(camera) ?? Math.PI / 4 : Math.PI / 4); }
const topFrames = new WeakMap<PerspectiveCamera, { x: number; z: number; distance: number; fov?: number; points?: readonly {x:number;y:number;z:number}[] }>();
export function setTopDownFrame(camera: PerspectiveCamera, frame: { x: number; z: number; distance: number; fov?: number; points?: readonly {x:number;y:number;z:number}[] }) { topFrames.set(camera, frame); setCameraElevation(camera, elevations.get(camera) ?? Math.PI / 4); }
const elevations = new WeakMap<PerspectiveCamera, number>();

export function createCamera(): PerspectiveCamera {
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  resizeCamera(camera, 1, 1);
  return camera;
}
export function setCameraElevation(camera: PerspectiveCamera, elevation: number): void {
  elevations.set(camera, elevation);
  const vertical = 45 * Math.PI / 360;
  const fittingElevation = topFrames.has(camera) ? Math.PI / 4 : elevation;
  // Fit the actual 10-unit stage floor plus an 8-unit flight envelope.
  // Project all corners into the camera basis, preserving perspective depth.
  const tanY = Math.tan(vertical) * 0.92;
  const tanX = tanY * camera.aspect;
  let distance = 0;
  for (const x of [-5, 5]) for (const y of [0, 8]) for (const z of [-5, 5]) {
    const depth = y * Math.sin(fittingElevation) + z * Math.cos(fittingElevation);
    const up = y * Math.cos(fittingElevation) - z * Math.sin(fittingElevation);
    distance = Math.max(distance, depth + Math.abs(x) / tanX, depth + Math.abs(up) / tanY);
  }
  distance = Math.max(distance, rollingDistances.get(camera) ?? 0);
  camera.far = Math.max(100, distance + 30);
  const frame = topFrames.get(camera);
  const blend = Math.max(0, Math.min(1, (elevation - Math.PI / 4) / (Math.PI / 4)));
  camera.fov = 45 + ((frame?.fov ?? 45) - 45) * blend;
  // Blend height and floor target, then derive horizontal distance from elevation.
  // This guarantees actual 45→90 degree rotation and monotonic physical descent.
  const rollingY = distance * Math.SQRT1_2;
  const y = frame ? rollingY + (frame.distance - rollingY) * blend : distance * Math.sin(elevation);
  const x = frame ? frame.x * blend : 0;
  const targetZ = frame ? frame.z * blend : 0;
  camera.position.set(x, y, targetZ + (elevation === Math.PI/2 ? 0 : y / Math.tan(elevation)));
  camera.up.set(0, Math.cos(elevation), -Math.sin(elevation));
  if (frame) camera.far = Math.max(camera.far, frame.distance + 100);
  camera.lookAt(x, 0, targetZ);
  camera.updateProjectionMatrix();
  if (frame?.points && blend > 0) {
    camera.updateMatrixWorld();
    let required = 0;
    const point = new Vector3();
    for (const p of frame.points) {
      point.set(p.x,p.y,p.z).applyMatrix4(camera.matrixWorldInverse);
      if (point.z < -.01) required = Math.max(required, Math.abs(point.y)/-point.z, Math.abs(point.x)/(-point.z*camera.aspect));
    }
    const fov = 2*Math.atan(required/(1-.04*blend))*180/Math.PI;
    if (fov > camera.fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }
}
export function resizeCamera(camera: PerspectiveCamera, width: number, height: number): void {
  camera.aspect = width / height;
  setCameraElevation(camera, elevations.get(camera) ?? Math.PI / 4);
}
