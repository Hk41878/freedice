import { expect, test } from 'vitest';
import { Group, Vector3 } from 'three';
import { createCamera, resizeCamera, setRollingDistance } from '../../src/camera/createCamera';
import { playingLayout } from '../../demo/playingLayout';
import { insideArea } from '../../src/types/playingArea';
import type { ReleasePose } from '../../src/physics/createPhysics';
import { createRollSession } from '../../src/results/rollSession';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';

test('physical table projects to specified trapezoid and floating anchor is at 82 percent', () => {
  for (const [width,height] of [[320,800],[600,900],[600,300]]) {
    const camera=createCamera(); setRollingDistance(camera,100); resizeCamera(camera,width!,height!);
    const stage=new Group(); stage.scale.setScalar(100);
    const area=playingLayout(camera,stage,width!,height!);
    stage.updateMatrixWorld(); camera.updateMatrixWorld();
    area.forEach((p,i)=> {
      const v=stage.localToWorld(new Vector3(p.x,0,p.z)).project(camera);
      expect(v.x).toBeCloseTo((i===0||i===3?-1:1)*(i<2?.55:1));
      expect(v.y).toBeCloseTo(i<2?.38:-1);
    });
    expect(insideArea({x:0,z:.025},area,.016)).toBe(true);
    const start=stage.localToWorld(new Vector3(0,.035,.025)).project(camera);
    expect(start.x).toBeCloseTo(0); expect(start.y).toBeCloseTo(-.64);
    expect(Math.max(...area.map(p=>Math.abs(p.z)))).toBeGreaterThan(.1);
  }
});

test('actual physics supports landing beyond stand with unchanged coefficients', async () => {
  const result=await createPhysics(); if(!result.ok) throw result.error;
  const physics=result.physics;
  try {
    const area=[{x:-.3,z:-.5},{x:.3,z:-.5},{x:.15,z:.12},{x:-.15,z:.12}];
    physics.setArea(area);
    let settled = false;
    const session=createRollSession({snapshot:()=>physics.snapshot(),preserve:i=>physics.preserve(i),recover:()=>{throw new Error('Unexpected recovery');},area:()=>area},
      {settled:()=>{settled=true;},result:()=>{},error:error=>{throw error;}});
    session.start();
    const impulse={linear:{x:0,y:0,z:0},angular:{x:0,y:0,z:0}};
    physics.launch([impulse,impulse],[0,1].map(i=>({position:{x:.1+i*.04,y:.05,z:-.2},rotation:{x:0,y:0,z:0,w:1}})) as [ReleasePose,ReleasePose]);
    for(let i=0;i<600;i++) {physics.advance(PHYSICS.timestep);session.update(PHYSICS.timestep);}
    expect(settled).toBe(true);
    for(const die of physics.snapshot()) {
      expect(die.position.z).toBeLessThan(-.1);
      expect(die.position.y).toBeCloseTo(.008,3);
      expect(die.friction).toBeCloseTo(PHYSICS.friction);
    }
  } finally {physics.dispose();}
});

test('scroll lock restores host styles and scroll, and releases listeners once', async () => {
  const { vi } = await import('vitest');
  const { lockPageScroll } = await import('../../src/ui/scrollLock');
  const makeNode = () => {
    let value: string | null = 'color:red';
    return { style: {} as CSSStyleDeclaration, getAttribute: () => value,
      setAttribute: (_: string, next: string) => {value=next;}, removeAttribute: () => {value=null;} };
  };
  const root=makeNode(), body=makeNode(), overlay=makeNode();
  const addEventListener=vi.fn(), removeEventListener=vi.fn(), scrollTo=vi.fn();
  vi.stubGlobal('window',{scrollX:4,scrollY:80,scrollTo});
  vi.stubGlobal('document',{documentElement:root,body,addEventListener,removeEventListener});
  try {
    const unlock=lockPageScroll(overlay as unknown as HTMLElement);
    expect(body.style.position).toBe('fixed'); expect(body.style.top).toBe('-80px');
    expect(root.style.overflow).toBe('hidden');
    unlock(); unlock();
    expect(body.getAttribute()).toBe('color:red');
    expect(removeEventListener).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(4,80);
  } finally { vi.unstubAllGlobals(); }
});
