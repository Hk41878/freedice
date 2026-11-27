import { setRollingDistance } from '../camera/createCamera';
import { insideArea } from '../types/playingArea';
import { D6_SIZE } from '../types/diceDimensions';
import { SLINGSHOT_MAX_PULL_METRES } from './dragPose';
import { FLOATING } from '../types/floating';
import { Group, Vector3 } from 'three';
import type { PerspectiveCamera } from 'three';
import { pointerOnPlane } from '../rendering/pointerPlane';
import type { PlayingArea } from '../types/playingArea';

/** Project the approved screen-space table into the physical floor. */
function projectLayout(camera: PerspectiveCamera, stage: Group, width: number, height: number): PlayingArea {
  const bounds = { left: 0, top: 0, width, height };
  stage.position.set(0, 0, 0);
  const anchor = pointerOnPlane(width/2, height*.82, bounds, camera, stage, FLOATING.centerHeight);
  if (!anchor) throw new Error('Playing plane unavailable');
  stage.position.z = (anchor.z - .025) * 100;
  const points = [[width*.225,height*.31],[width*.775,height*.31],[width,height],[0,height]].map(([x,y]) => {
    const p = pointerOnPlane(x!, y!, bounds, camera, stage, 0);
    if (!p) throw new Error('Playing boundary unavailable');
    return p;
  });
  // Screen clockwise order is floor clockwise (positive X/Z cross product).
  return points;
}

/** Reserve the existing spherical release clearance plus the full bounded backward pull.
 * Short cells otherwise put levitating starts outside the floor's launch inset.
 * Only responsive camera distance changes; screen-space table/anchor and 45° remain fixed.
 */
export function playingLayout(camera: PerspectiveCamera, stage: Group, width: number, height: number, size = D6_SIZE): PlayingArea {
  const clearance = Math.sqrt(3) * size / 2 + .000001;
  const fits = (area: PlayingArea) => [-.012,.012].every(x =>
    [-SLINGSHOT_MAX_PULL_METRES,SLINGSHOT_MAX_PULL_METRES].every(dx =>
      [0,SLINGSHOT_MAX_PULL_METRES].every(dz => insideArea({x:x+dx,z:FLOATING.z+dz},area,clearance))));
  let area = projectLayout(camera,stage,width,height);
  if(fits(area))return area;
  let low=camera.position.length(), high=low;
  for(let i=0;i<16;i++) {
    high*=1.25;setRollingDistance(camera,high);area=projectLayout(camera,stage,width,height);
    if(fits(area))break;
  }
  if(!fits(area))throw new Error('Playing viewport cannot fit a safe dice release');
  for(let i=0;i<24;i++) {
    const middle=(low+high)/2;setRollingDistance(camera,middle);
    if(fits(projectLayout(camera,stage,width,height)))high=middle;else low=middle;
  }
  setRollingDistance(camera,high);
  return projectLayout(camera,stage,width,height);
}

export function topDownFrame(camera: PerspectiveCamera, stage: Group, area: PlayingArea) {
  const points = area.map(p => stage.localToWorld(new Vector3(p.x,0,p.z)));
  const xs = points.map(p=>p.x), zs = points.map(p=>p.z);
  const minX=Math.min(...xs), maxX=Math.max(...xs), minZ=Math.min(...zs), maxZ=Math.max(...zs);
  const tan = Math.tan(camera.fov*Math.PI/360)*.92;
  return { x:(minX+maxX)/2, z:(minZ+maxZ)/2, distance:Math.max((maxX-minX)/2/(tan*camera.aspect),(maxZ-minZ)/2/tan) };
}

/** Fit actual settled bodies; secondary FOV widening preserves transition visibility. */
export function settledFrame(camera: PerspectiveCamera, stage: Group, positions: readonly {x:number;y:number;z:number}[], scale = 1) {
  const points = positions.map(p=>stage.localToWorld(new Vector3(p.x,p.y,p.z)));
  const margin=1.6*scale; // scene units: one full die around each center, including rounded corners.
  const minX=Math.min(...points.map(p=>p.x))-margin, maxX=Math.max(...points.map(p=>p.x))+margin;
  const minZ=Math.min(...points.map(p=>p.z))-margin, maxZ=Math.max(...points.map(p=>p.z))+margin;
  const tan=Math.tan(camera.fov*Math.PI/360)*.85;
  const fittedHeight = Math.max((maxX-minX)/2/(tan*camera.aspect),(maxZ-minZ)/2/tan)+2;
  const distance = Math.min(fittedHeight, camera.position.y*.85);
  // For widely separated dice, widen secondarily so descent never clips either die.
  const requiredTan = Math.max((maxX-minX)/(2*camera.aspect),(maxZ-minZ)/2) / Math.max(.1,distance-2) / .85;
  const corners=points.flatMap(p=>[-1.4*scale,1.4*scale].flatMap(x=>[-1.4*scale,1.4*scale].flatMap(y=>[-1.4*scale,1.4*scale].map(z=>({x:p.x+x,y:p.y+y,z:p.z+z})))));
  return {x:(minX+maxX)/2,z:(minZ+maxZ)/2,distance,points:corners,fov:fittedHeight <= camera.position.y*.85 ? 45 : Math.max(45,2*Math.atan(requiredTan)*180/Math.PI)};
}
