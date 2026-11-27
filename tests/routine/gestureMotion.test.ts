import {expect,test} from 'vitest';
import {Quaternion,Vector3} from 'three';
import {createGestureMotion} from '../../src/rendering/gestureMotion';
const initial=[{position:{x:0,y:.035,z:.025},rotation:new Quaternion().setFromAxisAngle(new Vector3(0,1,0),.2)}];
const target=[{position:{x:.01,y:.05,z:0},rotation:new Quaternion()}];
test('gesture ownership starts at exact idle pose and converges smoothly independent of frame rate',()=>{
  const a=createGestureMotion(initial),b=createGestureMotion(initial);
  expect(a.advance(target,0)![0]!.rotation.equals(initial[0]!.rotation)).toBe(true);
  let pa, pb;
  for(let i=0;i<10;i++)pa=a.advance(target,.01);
  for(let i=0;i<5;i++)pb=b.advance(target,.02);
  expect(pa![0]!.position.distanceTo(pb![0]!.position)).toBeLessThan(1e-10);
  expect(pa![0]!.position.x).toBeGreaterThan(0);expect(pa![0]!.position.x).toBeLessThan(.01);
  expect(initial[0]!.position.x).toBe(0);a.dispose();expect(a.advance(target,.1)).toBeUndefined();b.dispose();
});
