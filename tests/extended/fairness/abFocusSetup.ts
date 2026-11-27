import { vi } from 'vitest';
import type { DicePhysics,DemoImpulse,ReleasePose } from '../../../src/physics/createPhysics';
const capture=vi.hoisted(()=>({renderers:[] as {loop:((time:number)=>void)|null}[],physics:undefined as DicePhysics|undefined,
 prototype:{a:false,b:false,c:false,noTarget:false,initial:[] as {position:{x:number;y:number;z:number};rotation:{x:number;y:number;z:number;w:number}}[],mixRandom:(()=>.5) as ()=>number,angularRandom:(()=>.5) as ()=>number},
 onLaunch:undefined as ((impulses:readonly [DemoImpulse,DemoImpulse],poses?:readonly [ReleasePose,ReleasePose])=>void)|undefined,
 onArea:undefined as ((area:Parameters<DicePhysics['setArea']>[0])=>void)|undefined,
 onAdvance:undefined as ((steps:number,states:ReturnType<DicePhysics['snapshot']>)=>void)|undefined,
 onRecover:undefined as ((index:number,states:ReturnType<DicePhysics['snapshot']>)=>void)|undefined,
 onPreserve:undefined as ((index:number)=>void)|undefined}));
vi.mock('../../../src/physics/createPhysics',async importOriginal=>{const actual=await importOriginal<typeof import('../../../src/physics/createPhysics')>();return {...actual,createPhysics:async(...args:Parameters<typeof actual.createPhysics>)=>{const made=await actual.createPhysics(...args);if(!made.ok)return made;const p=made.physics;capture.physics=p;
 const launch=p.launch.bind(p),area=p.setArea.bind(p),advance=p.advance.bind(p),recover=p.recover.bind(p),preserve=p.preserve.bind(p);
 p.launch=(impulses,poses)=>{capture.onLaunch?.(impulses,poses);launch(impulses,poses);};p.setArea=value=>{capture.onArea?.(value);area(value);};p.advance=seconds=>{const n=advance(seconds);capture.onAdvance?.(n,p.snapshot());return n;};p.recover=(index,impulse)=>{capture.onRecover?.(index,p.snapshot());recover(index,impulse);};p.preserve=index=>{capture.onPreserve?.(index);preserve(index);};return made;}};});
vi.mock('../../../src/rendering/createView',async importOriginal=>{const actual=await importOriginal<typeof import('../../../src/rendering/createView')>();return {...actual,createView:(container:HTMLElement)=>actual.createView(container,()=>{const record={loop:null as ((time:number)=>void)|null};capture.renderers.push(record);return {domElement:container.ownerDocument.createElement('canvas'),setSize(){},setPixelRatio(){},render(){},setAnimationLoop(loop:XRFrameRequestCallback|null){record.loop=loop?time=>loop(time,undefined as unknown as XRFrame):null;},dispose(){record.loop=null;}};})};});

export {capture};

vi.mock('../../../src/rendering/gestureMotion',async importOriginal=>{
 const actual=await importOriginal<typeof import('../../../src/rendering/gestureMotion')>();const {continuousMixing}=await import('./correctionPrototypes');const {Quaternion}=await import('three');
 return {...actual,createGestureMotion:(initial:Parameters<typeof actual.createGestureMotion>[0],size?:number)=>{
  if(!capture.prototype.b)return actual.createGestureMotion(initial,size);
  const start=capture.prototype.initial;
  // Restore before synchronous dragStart replication, not after the input task.
  initial.forEach((pose,i)=>{const q=start[i]!.rotation;Object.assign(pose.rotation,{x:q.x,y:q.y,z:q.z,w:q.w});});
  const smoothing=actual.createGestureMotion(start,size),mixing=continuousMixing(start.map(p=>p.rotation),capture.prototype.mixRandom);
  return {advance:(targets:Parameters<typeof smoothing.advance>[0],seconds:number)=>{const q=capture.prototype.noTarget?start.map((p,i)=>new Quaternion(p.rotation.x,p.rotation.y,p.rotation.z,p.rotation.w).multiply(new Quaternion(targets[i]!.rotation.x,targets[i]!.rotation.y,targets[i]!.rotation.z,targets[i]!.rotation.w))):mixing.advance(seconds,targets.map(p=>p.rotation));return smoothing.advance(targets.map((p,i)=>({...p,rotation:q[i]!})),seconds);},dispose:()=>smoothing.dispose()};
 }};
});
vi.mock('../../../src/input/throwImpulses',async importOriginal=>{
 const actual=await importOriginal<typeof import('../../../src/input/throwImpulses')>();const {isotropicPair}=await import('./correctionPrototypes');
 return {...actual,createThrowImpulses:(...args:Parameters<typeof actual.createThrowImpulses>)=>{const pair=actual.createThrowImpulses(...args);return capture.prototype.c?isotropicPair(pair,capture.prototype.angularRandom):pair;},createSlingshotImpulses:(...args:Parameters<typeof actual.createSlingshotImpulses>)=>{const pair=actual.createSlingshotImpulses(...args);return capture.prototype.c?isotropicPair(pair,capture.prototype.angularRandom):pair;}};
});
