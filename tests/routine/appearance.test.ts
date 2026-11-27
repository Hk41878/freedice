import { expect, test, vi } from 'vitest';
import { Group, Vector3 } from 'three';
import { shadowPose, createDiceShadows } from '../../src/rendering/diceShadows';
import { DEFAULT_AREA } from '../../src/types/playingArea';
import { createCamera,resizeCamera,setRollingDistance,setTopDownFrame } from '../../src/camera/createCamera';
import { createResultTransition } from '../../src/camera/resultTransition';
import { playingLayout,settledFrame } from '../../demo/playingLayout';
import { floatingPose } from '../../src/rendering/floatingDice';
import { createD6Resources } from '../../src/rendering/d6';
import type { Mesh, MeshPhysicalMaterial } from 'three';

test('shadows broaden/fade and shift away from light with height, with bounded cost',()=>{
  const low=shadowPose({x:0,y:.008,z:0}), high=shadowPose({x:0,y:.08,z:0});
  expect(high.radius).toBeGreaterThan(low.radius);expect(high.opacity).toBeLessThan(low.opacity);
  expect(high.x).toBeLessThan(0);expect(high.z).toBeLessThan(0);
  expect(shadowPose({x:0,y:100,z:0}).radius).toBeLessThanOrEqual(.045);
});

test('shadow resources update independently, clip to table edges and dispose once',()=>{
  const owner=createDiceShadows();owner.setArea(DEFAULT_AREA);
  const disposed=vi.fn();owner.meshes[0]!.geometry.addEventListener('dispose',disposed);
  owner.update([{x:.01,y:.04,z:.02},{x:-.01,y:.008,z:0}]);
  expect(owner.meshes).toHaveLength(2);
  expect(owner.meshes[0]!.geometry).toBe(owner.meshes[1]!.geometry);
  expect(owner.meshes[0]!.position.x).not.toBe(owner.meshes[1]!.position.x);
  expect(owner.meshes[0]!.material.depthWrite).toBe(false);
  const edges=owner.meshes[0]!.material.uniforms['edges']!.value as Vector3[];
  expect(edges.every(e=>e.z>0)).toBe(true);
  const group=new Group();group.add(...owner.meshes);owner.dispose();owner.dispose();
  expect(disposed).toHaveBeenCalledTimes(1);expect(group.children).toHaveLength(0);
  owner.update([]);
});

test('white body retains size/material sharing while idle rotations stay restrained',()=>{
  const resources=createD6Resources();
  try {
    const die=resources.createDie(), mesh=die.children[0] as Mesh;
    const material=mesh.material as MeshPhysicalMaterial;
    expect(material.color.getHex()).toBe(0xffffff);expect(material.clearcoat).toBeLessThan(.2);
    for(let time=0;time<20;time+=.1) {
      const pose=floatingPose(time,0);
      expect(pose.position.x).toBe(-.012);expect(pose.position.z).toBe(.025);
      expect(2*Math.acos(Math.abs(pose.rotation.w))).toBeLessThan(.11);
    }
  } finally {resources.dispose();}
});

test('settled camera height descends continuously with low endpoint movement and both dice visible throughout',()=>{
  for(const [w,h] of [[390,844],[600,300]]) for (const positions of [
    [{x:-.027,y:.008,z:-.035},{x:.027,y:.008,z:-.065}],
    [{x:-.038,y:.008,z:-.13},{x:.038,y:.008,z:.02}],
  ]) {
    const camera=createCamera();setRollingDistance(camera,25);resizeCamera(camera,w!,h!);
    const stage=new Group();stage.scale.setScalar(100);playingLayout(camera,stage,w!,h!);
    const initial=camera.position.clone();setTopDownFrame(camera,settledFrame(camera,stage,positions));
    const transition=createResultTransition(camera);transition.start('smooth');
    expect(camera.position.distanceTo(initial)).toBeLessThan(1e-9);
    let previous=initial, height=initial.y;const deltas:number[]=[];
    for(let i=0;i<140;i++) {
      transition.advance(5);camera.updateMatrixWorld();
      expect(camera.position.y).toBeLessThanOrEqual(height+1e-10);height=camera.position.y;
      deltas.push(previous.distanceTo(camera.position));previous=camera.position.clone();
      for(const p of positions) for(const x of [-.012,.012]) for(const z of [-.012,.012]) {
        const v=stage.localToWorld(new Vector3(p.x+x,p.y,p.z+z)).project(camera);
        expect(Math.abs(v.x)).toBeLessThan(1);expect(Math.abs(v.y)).toBeLessThan(1);
      }
    }
    expect(deltas[0]!).toBeLessThan(.001);expect(deltas.at(-1)!).toBeLessThan(.001);
    expect(transition.phase).toBe('done');
  }
});

test('contact shadow has a visible external penumbra rather than only a hidden center',async()=>{
  const {shadowAlpha}=await import('../../src/rendering/diceShadows');
  const p=shadowPose({x:0,y:.008,z:0});
  // At the edge of a 16mm die the old Gaussian gave ~4%; retain 10%+ here.
  expect(shadowAlpha(.008,0,p.core,p.softness,p.opacity)).toBeGreaterThan(.10);
  expect(shadowAlpha(.009,0,p.core,p.softness,p.opacity)).toBeGreaterThan(.05);
  expect(shadowAlpha(p.radius,0,p.core,p.softness,p.opacity)).toBe(0);
  const high=shadowPose({x:0,y:.06,z:0});
  expect(high.softness).toBeGreaterThan(p.softness);expect(high.opacity).toBeLessThan(p.opacity);
});

test('approved 2.5mm visual matches 16mm collider; pips retain flat-face clearance',async()=>{
  const {D6_SIZE,D6_RADIUS,D6_VISUAL_RADIUS}=await import('../../src/types/diceDimensions');
  const {D6_FACES}=await import('../../src/types/d6Faces');
  expect(D6_RADIUS).toBe(.0025);expect(D6_VISUAL_RADIUS).toBe(D6_RADIUS);
  const resources=createD6Resources();
  try {
    const mesh=resources.createDie().children[0] as Mesh;
    const positions=mesh.geometry.getAttribute('position');
    const core=D6_SIZE/2-D6_RADIUS;
    for(let i=0;i<positions.count;i++) {
      const p=new Vector3().fromBufferAttribute(positions,i);
      expect(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))).toBeLessThanOrEqual(D6_SIZE/2+1e-8);
      const sdf=Math.hypot(Math.max(0,Math.abs(p.x)-core),Math.max(0,Math.abs(p.y)-core),Math.max(0,Math.abs(p.z)-core))-D6_RADIUS;
      expect(Math.abs(sdf)).toBeLessThanOrEqual(1e-8);
    }
    for(const face of D6_FACES) for(const pip of face.pips) for(const c of pip) expect(Math.abs(c)+.0012).toBeLessThan(D6_SIZE/2-D6_VISUAL_RADIUS);
  } finally {resources.dispose();}
});
