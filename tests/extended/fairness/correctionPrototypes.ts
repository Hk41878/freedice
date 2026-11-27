import {Quaternion} from 'three';
import {uniformOrientation,isotropicVector} from './orientationDiagnostic';
import type {DemoImpulse} from '../../../src/physics/createPhysics';
/** Homogeneous Minkowski-rounded cube: core side a, border r. Inertia about COM. */
export function roundedSolid(size=.016,r=.0025,mass=.005){
 const a=size-2*r,c=a/2;
 if(a<0||r<0||mass<=0)throw new Error('Invalid rounded solid');
 const volume=a**3+6*a*a*r+3*Math.PI*a*r*r+4*Math.PI*r**3/3;
 const core=a**5/12;
 const faces=2*a*a*((c+r)**3-c**3)/3+a**4*r/3;
 const edges=Math.PI*a**3*r*r/12+8*a*(c*c*Math.PI*r*r/4+2*c*r**3/3+Math.PI*r**4/16);
 const corners=8*(c*c*Math.PI*r**3/6+2*c*Math.PI*r**4/16+Math.PI*r**5/30);
 return {volume,inertia:2*mass*(core+faces+edges+corners)/volume};
}
export function isotropicPair(pair:readonly [DemoImpulse,DemoImpulse],random:()=>number):[DemoImpulse,DemoImpulse]{return pair.map(p=>({linear:{...p.linear},angular:isotropicVector(Math.hypot(...Object.values(p.angular)),random)})) as [DemoImpulse,DemoImpulse];}
export function continuousMixing(initial:readonly {x:number;y:number;z:number;w:number}[],random:()=>number){
 const starts=initial.map(q=>new Quaternion(q.x,q.y,q.z,q.w)),targets=starts.map(()=>uniformOrientation(random));let elapsed=0;
 return {advance(seconds:number,wobble:readonly {x:number;y:number;z:number;w:number}[]){elapsed+=Math.min(.1,Math.max(0,seconds));const u=Math.min(1,elapsed/.6),s=u*u*u*(u*(u*6-15)+10);return starts.map((q,i)=>q.clone().slerp(targets[i]!,s).multiply(new Quaternion(wobble[i]!.x,wobble[i]!.y,wobble[i]!.z,wobble[i]!.w)));},get elapsed(){return elapsed;},targets};
}
