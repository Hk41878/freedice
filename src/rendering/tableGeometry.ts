import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { PlayingArea } from '../types/playingArea';
/** Flat physical-table perimeter, triangulated above Y=0 with upward normals. */
export function tableGeometry(area: PlayingArea) {
  const vertices:number[]=[];
  for(let i=1;i<area.length-1;i++) for(const p of [area[0]!,area[i+1]!,area[i]!]) vertices.push(p.x,0,p.z);
  const geometry=new BufferGeometry(); geometry.setAttribute('position',new Float32BufferAttribute(vertices,3)); geometry.computeVertexNormals();
  return geometry;
}
