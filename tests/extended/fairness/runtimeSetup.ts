import { vi } from 'vitest';
import type { DicePhysics,DemoImpulse,ReleasePose } from '../../../src/physics/createPhysics';
const capture=vi.hoisted(()=>({renderers:[] as {loop:((time:number)=>void)|null}[],physics:undefined as DicePhysics|undefined,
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
