import { expect, test, vi } from 'vitest';
import { createSwipeGesture } from '../../src/input/swipeGesture';
import { createSlingshotImpulses } from '../../src/input/throwImpulses';
import { PHYSICS, createPhysics } from '../../src/physics/createPhysics';
import { dragPose } from '../../src/rendering/dragPose';
import { DEFAULT_AREA, insideArea } from '../../src/types/playingArea';
const sample=(x:number,y:number,time:number)=>({x,y,time,world:{x:x/1000,z:y/1000}});
const fixture=()=>{const cb={begin:vi.fn(),drag:vi.fn(),release:vi.fn(),cancel:vi.fn()};return {cb,g:createSwipeGesture(cb)};};
const limits={linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse};

test('deliberate upward pointer release before boundary launches once; taps/jitter cancel',()=>{
  const {g,cb}=fixture();g.begin(1,sample(0,300,0),800);g.move(1,sample(8,270,70));
  expect(cb.release).not.toHaveBeenCalled();g.end(1);g.end(1);g.move(1,sample(0,0,90));
  expect(cb.release).toHaveBeenCalledTimes(1);expect(cb.release.mock.calls[0]![0].mode).toBe('swipe');
  for(const [dy,time] of [[0,100],[-8,100],[-30,10],[30,10]]) {
    const f=fixture();f.g.begin(1,sample(0,300,0),800);f.g.move(1,sample(0,300+dy!,time!));f.g.end(1);
    expect(f.cb.release).not.toHaveBeenCalled();expect(f.g.state).toBe('returning');
  }
});

test('backward diagonal pull locks charging mode, clamps charge and never auto launches',()=>{
  const {g,cb}=fixture();g.begin(1,sample(0,300,0),800);g.move(1,sample(20,330,60));
  expect(g.state).toBe('charging');expect(cb.drag.mock.calls.at(-1)![0].charge).toBeGreaterThan(0);
  g.move(1,sample(200,600,100));expect(cb.drag.mock.calls.at(-1)![0].charge).toBe(1);
  expect(cb.release).not.toHaveBeenCalled();g.end(1);g.end(1);
  expect(cb.release).toHaveBeenCalledTimes(1);expect(cb.release.mock.calls[0]![0].mode).toBe('slingshot');
  const reversed=fixture();reversed.g.begin(1,sample(0,300,0),800);reversed.g.move(1,sample(0,330,60));reversed.g.move(1,sample(0,100,100));
  expect(reversed.cb.release).not.toHaveBeenCalled();reversed.g.end(1);expect(reversed.cb.cancel).toHaveBeenCalledTimes(1);
});

test('slingshot strength depends on distance not release velocity, with opposite diagonal force',()=>{
  const releases=[];
  for(const time of [100,1000]) {
    const f=fixture();f.g.begin(1,sample(0,300,0),800);f.g.move(1,sample(20,340,time));f.g.end(1);releases.push(f.cb.release.mock.calls[0]![0]);
  }
  const a=createSlingshotImpulses(releases[0].offset,releases[0].charge,limits,()=>.5);
  expect(createSlingshotImpulses(releases[1].offset,releases[1].charge,limits,()=>.5)).toEqual(a);
  expect(a[0].linear.x).toBeLessThan(0);expect(a[0].linear.z).toBeLessThan(0);
  expect(a[0].linear.x/a[0].linear.z).toBeCloseTo(.5);
  const low=createSlingshotImpulses({x:.02,z:.04},.3,limits,()=>.5)[0];
  expect(Math.hypot(a[0].linear.x,a[0].linear.z)).toBeGreaterThan(Math.hypot(low.linear.x,low.linear.z));
  for(const random of [()=>0,()=>1,()=>.5]) for(const charge of [0,.3,1,100]) {
    for(const p of createSlingshotImpulses({x:.4,z:.1},charge,limits,random)) {
      expect(Math.hypot(...Object.values(p.linear))).toBeLessThanOrEqual(limits.linear);
      expect(Math.hypot(...Object.values(p.angular))).toBeLessThanOrEqual(limits.angular);
    }
  }
});

test('charging cancellation/reset/disposal never releases; visual pull stays supported',()=>{
  for(const action of ['cancel','reset','dispose'] as const) {
    const {g,cb}=fixture();g.begin(1,sample(0,300,0),800);g.move(1,sample(20,340,60));g[action]();g.end(1);
    expect(cb.release).not.toHaveBeenCalled();expect(cb.cancel).toHaveBeenCalledTimes(1);
  }
  const start={x:.012,y:.035,z:.025};
  const pose=dragPose(start,{offset:{x:1,z:1},progress:0,time:100,mode:'slingshot',charge:1},0,DEFAULT_AREA);
  expect(insideArea(pose.position,DEFAULT_AREA,Math.sqrt(3)*.008)).toBe(true);
  expect(Math.hypot(pose.position.x-start.x,pose.position.z-start.z)).toBeLessThanOrEqual(.008 + 1e-15);
});

test('slingshot hands bounded independent impulses to real Rapier',async()=>{
  const result=await createPhysics();if(!result.ok)throw result.error;
  try {
    result.physics.launch(createSlingshotImpulses({x:.01,z:.04},1,limits));
    expect(result.physics.snapshot()[0]!.linearVelocity.z).toBeLessThan(0);
    result.physics.advance(PHYSICS.timestep);
    expect(result.physics.snapshot()[0]!.position.y).toBeGreaterThan(0);
  } finally {result.physics.dispose();}
});

test('charged shaking grows, stays bounded and remains independent',()=>{
  const start={x:0,y:.035,z:.025};
  const drag={offset:{x:0,z:.01},progress:0,time:100,mode:'slingshot' as const};
  const low=dragPose(start,{...drag,charge:0},0), high=dragPose(start,{...drag,charge:1},0);
  expect(high.rotation.angleTo(low.rotation)).toBeGreaterThan(.1);
  expect(high.rotation.w).toBeGreaterThan(.9);
  expect(high.rotation.equals(dragPose(start,{...drag,charge:1},1).rotation)).toBe(false);
});

test('charged poses at the lower responsive anchor remain accepted by physics',async()=>{
  const { Group }=await import('three');
  const { createCamera,resizeCamera,setRollingDistance }=await import('../../src/camera/createCamera');
  const { playingLayout }=await import('../../demo/playingLayout');
  const camera=createCamera();setRollingDistance(camera,25);resizeCamera(camera,390,844);
  const stage=new Group();stage.scale.setScalar(100);const area=playingLayout(camera,stage,390,844);
  const result=await createPhysics(undefined,{floatingDice:true});if(!result.ok)throw result.error;
  try {
    result.physics.setArea(area);
    const poses=[0,1].map(i=>{
      const p=dragPose({x:i===0?-.012:.012,y:.035,z:.025},{offset:{x:.1,z:.1},progress:0,time:100,mode:'slingshot',charge:1},i,area);
      return {position:p.position,rotation:{x:p.rotation.x,y:p.rotation.y,z:p.rotation.z,w:p.rotation.w}};
    });
    result.physics.launch(createSlingshotImpulses({x:.1,z:.1},1,limits),[poses[0]!,poses[1]!]);
    expect(result.physics.snapshot()[0]!.linearVelocity.z).toBeLessThan(0);
  } finally {result.physics.dispose();}
});
