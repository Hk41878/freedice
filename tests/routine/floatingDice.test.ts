import { expect, test } from 'vitest';
import { Group, Vector3 } from 'three';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';
import { FLOATING } from '../../src/types/floating';
import { insideArea } from '../../src/types/playingArea';
import { createCamera, resizeCamera, setRollingDistance, setTopDownFrame } from '../../src/camera/createCamera';
import { createResultTransition } from '../../src/camera/resultTransition';
import { playingLayout, settledFrame } from '../../demo/playingLayout';

test('floating ready dice release into natural fall with bounded containment', async () => {
  const camera=createCamera(); setRollingDistance(camera,25); resizeCamera(camera,390,844);
  const stage=new Group(); stage.scale.setScalar(100);
  const area=playingLayout(camera,stage,390,844);
  const result=await createPhysics(undefined,{floatingDice:true}); if(!result.ok) throw result.error;
  const physics=result.physics;
  try {
    physics.setArea(area);
    physics.snapshot().forEach(s=>expect(s.position.y).toBeCloseTo(FLOATING.centerHeight));
    for(let i=0;i<120;i++) physics.advance(PHYSICS.timestep);
    physics.snapshot().forEach(s=>expect(s.position.y).toBeCloseTo(FLOATING.centerHeight,3));
    physics.launch([
      {linear:{x:.002,y:0,z:-.002},angular:{x:1e-6,y:1e-6,z:1e-6}},
      {linear:{x:-.002,y:0,z:-.002},angular:{x:-1e-6,y:1e-6,z:-1e-6}},
    ]);
    let visitedFloor=false;
    for(let i=0;i<1200;i++) {
      physics.advance(PHYSICS.timestep);
      for(const state of physics.snapshot()) {
        expect(insideArea(state.position,area,-.001)).toBe(true);
        expect(state.position.y).toBeGreaterThan(.004);
        if(state.position.y<.02) visitedFloor=true;
      }
    }
    expect(visitedFloor).toBe(true);
    physics.snapshot().forEach(s=>expect(s.position.y).toBeLessThan(.02));
    physics.reset(); physics.snapshot().forEach(s=>expect(s.position.y).toBeCloseTo(FLOATING.centerHeight));
  } finally {physics.dispose();}
});

test('camera physically descends and rotates over 700ms with both settled dice framed', () => {
  for(const [width,height] of [[390,844],[600,300]]) {
    const camera=createCamera(); setRollingDistance(camera,100); resizeCamera(camera,width!,height!);
    const stage=new Group(); stage.scale.setScalar(100);
    playingLayout(camera,stage,width!,height!);
    const positions=[{x:-.03,y:.008,z:-.1},{x:.06,y:.008,z:-.18}];
    const originals=JSON.stringify(positions);
    setTopDownFrame(camera,settledFrame(camera,stage,positions));
    const initial=camera.position.clone(), fov=camera.fov;
    const transition=createResultTransition(camera); transition.start('roll');
    let prior=initial.y;
    for(let i=0;i<7;i++) {
      transition.advance(100); expect(camera.position.y).toBeLessThan(prior); prior=camera.position.y;
    }
    expect(transition.phase).toBe('done');
    expect(camera.position.y).toBeLessThan(initial.y); expect(camera.fov).toBe(fov);
    expect(camera.getWorldDirection(new Vector3()).y).toBeCloseTo(-1);
    camera.updateMatrixWorld();
    for(const p of positions) for(const dx of [-.012,.012]) for(const dz of [-.012,.012]) {
      const v=stage.localToWorld(new Vector3(p.x+dx,p.y,p.z+dz)).project(camera);
      expect(Math.abs(v.x)).toBeLessThan(1); expect(Math.abs(v.y)).toBeLessThan(1);
    }
    expect(JSON.stringify(positions)).toBe(originals);
  }
});

test('independent levitation pauses for gestures/physics, resumes after cancellation and disposes', async () => {
  const { createFloatingMotion, floatingPose } = await import('../../src/rendering/floatingDice');
  const motion=createFloatingMotion();
  const a=motion.sample(0,true)!;
  const b=motion.sample(.1,true)!;
  expect(b[0].position.y).not.toBe(a[0].position.y);
  expect(b[0].position.y).not.toBe(b[1].position.y);
  expect(b[0].rotation.equals(b[1].rotation)).toBe(false);
  for(let i=0;i<100;i++) expect(motion.sample(.1,false)).toBeUndefined();
  expect(motion.sample(0,true)).toEqual(b);
  motion.reset();
  expect(motion.sample(0,true)![0]).toEqual(floatingPose(0,0));
  motion.dispose(); expect(motion.sample(.1,true)).toBeUndefined();
});

test('close rolling camera still descends and frames a widely separated pair', () => {
  const camera=createCamera(); setRollingDistance(camera,25); resizeCamera(camera,390,844);
  const stage=new Group();stage.scale.setScalar(100);playingLayout(camera,stage,390,844);
  const positions=[{x:-.038,y:.008,z:-.1},{x:.038,y:.008,z:-.17}];
  const initial=camera.position.y;
  setTopDownFrame(camera,settledFrame(camera,stage,positions));
  const transition=createResultTransition(camera);transition.start('spread');transition.advance(700);
  expect(camera.position.y).toBeLessThan(initial);
  camera.updateMatrixWorld();
  positions.forEach(p=>{
    const v=stage.localToWorld(new Vector3(p.x,p.y,p.z)).project(camera);
    expect(Math.abs(v.x)).toBeLessThan(.9);expect(Math.abs(v.y)).toBeLessThan(.9);
  });
});
