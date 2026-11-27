import {Quaternion,Vector3} from 'three';
/** Uniform SO(3), diagnostic only. Never selects a face or a result. */
export function uniformOrientation(random:()=>number){const u=random(),a=2*Math.PI*random(),b=2*Math.PI*random();return new Quaternion(Math.sqrt(1-u)*Math.sin(a),Math.sqrt(1-u)*Math.cos(a),Math.sqrt(u)*Math.sin(b),Math.sqrt(u)*Math.cos(b));}
export function isotropicVector(magnitude:number,random:()=>number){const z=2*random()-1,angle=2*Math.PI*random(),r=Math.sqrt(1-z*z);return {x:magnitude*r*Math.cos(angle),y:magnitude*r*Math.sin(angle),z:magnitude*z};}
export function orientationPath(a:{x:number;y:number;z:number;w:number},b:{x:number;y:number;z:number;w:number}){return 2*Math.acos(Math.min(1,Math.abs(a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w)/(Math.hypot(a.x,a.y,a.z,a.w)*Math.hypot(b.x,b.y,b.z,b.w))));}
export function transformedUpScore(q:Quaternion,normal:readonly [number,number,number]){return new Vector3(...normal).applyQuaternion(q).y;}
