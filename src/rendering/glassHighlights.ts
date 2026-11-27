import { EdgesGeometry, Float32BufferAttribute } from 'three';
import type { BufferGeometry } from 'three';
/** Low-cost edge light tint. Geometry and collider perimeter stay identical. */
export function glassHighlights(geometry:BufferGeometry) {
  const edges=new EdgesGeometry(geometry),positions=edges.getAttribute('position');
  const colors:number[]=[];
  for(let i=0;i<positions.count;i++) {
    const t=.78+.18*Math.sin(positions.getX(i)*15-positions.getZ(i)*9);
    colors.push(t*.94,t*.98,t);
  }
  edges.setAttribute('color',new Float32BufferAttribute(colors,3));return edges;
}
