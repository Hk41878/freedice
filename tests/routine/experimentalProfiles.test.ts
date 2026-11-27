import {expect,test,vi} from 'vitest';
import {createPhysics,PHYSICS} from '../../src/physics/createPhysics';
import {DEMO_CALIBRATIONS} from '../../src/physics/demoCalibration';
import {bindPhysicsProfileControl} from '../../demo/physicsProfileControl';
import type {DemoPhysicsProfile} from '../../demo/physicsProfileControl';

class Control extends EventTarget {value='';disabled=false;textContent='';}
const flush=async()=>{await Promise.resolve();await Promise.resolve();};

test('selector defaults to production, accepts only approved experiments and rejects busy edits',async()=>{
  const select=new Control(),report=new Control();let allowed=true;
  let resolve:((ok:boolean)=>void)|undefined;
  const apply=vi.fn((profile:DemoPhysicsProfile)=>new Promise<boolean>(done=>{expect(profile).toBe('experimental-3');resolve=done;}));
  const changed=vi.fn();
  const c=bindPhysicsProfileControl({select:select as unknown as HTMLSelectElement,report:report as unknown as HTMLElement},()=>allowed,apply,changed);
  c.update();expect(c.selected).toBe('production');expect(select.value).toBe('production');
  select.value='experimental-8';select.dispatchEvent(new Event('change'));expect(apply).not.toHaveBeenCalled();expect(select.value).toBe('production');
  select.value='experimental-3';select.dispatchEvent(new Event('change'));expect(c.busy).toBe(true);expect(select.disabled).toBe(true);
  select.value='experimental-5';select.dispatchEvent(new Event('change'));expect(apply).toHaveBeenCalledTimes(1);
  resolve!(true);await flush();expect(c.selected).toBe('experimental-3');expect(report.textContent).toContain('EXPERIMENTAL');
  allowed=false;c.update();select.value='production';select.dispatchEvent(new Event('change'));expect(c.selected).toBe('experimental-3');
  c.dispose();expect(select.disabled).toBe(true);
});

test('failed or disposed pending profile changes do not report a successful selection',async()=>{
  for(const dispose of [false,true]) {
    const select=new Control(),report=new Control();let resolve:((ok:boolean)=>void)|undefined;
    const apply=vi.fn(()=>new Promise<boolean>(done=>{resolve=done;}));
    const c=bindPhysicsProfileControl({select:select as unknown as HTMLSelectElement,report:report as unknown as HTMLElement},()=>true,apply,()=>{});
    select.value='experimental-5';select.dispatchEvent(new Event('change'));if(dispose)c.dispose();
    resolve!(dispose);await flush();expect(c.selected).toBe('production');
    if(!dispose)expect(report.textContent).toContain('failed');c.dispose();
  }
});

test('real worlds apply per-instance demo coefficients while production, mass and limits remain unchanged',async()=>{
  const baseline={...PHYSICS};
  for(const profile of [undefined,'experimental-3','experimental-5'] as const) {
    const result=await createPhysics(undefined,{floatingDice:true,...(profile?{experimentalDemoProfile:profile}:{})});if(!result.ok)throw result.error;
    try {
      expect(result.physics.profile).toBe(profile??'production');
      const desired=profile?DEMO_CALIBRATIONS[profile]:PHYSICS;
      for(const die of result.physics.snapshot()) {
        expect(die.mass).toBeCloseTo(.005,6);expect(die.ccd).toBe(true);
        expect(die.friction).toBeCloseTo(desired.friction,6);expect(die.restitution).toBeCloseTo(desired.restitution,6);
        expect(die.linearDamping).toBeCloseTo(desired.linearDamping,6);expect(die.angularDamping).toBeCloseTo(desired.angularDamping,6);
      }
    } finally {result.physics.dispose();}
  }
  expect(PHYSICS).toEqual(baseline);
  const invalid=await createPhysics(undefined,{experimentalDemoProfile:'experimental-8' as 'experimental-3'});expect(invalid.ok).toBe(false);
});

test('live experimental factories retain real containment and orientation-based settlement',async()=>{
  const {Group}=await import('three');
  const {createCamera,resizeCamera,setRollingDistance}=await import('../../src/camera/createCamera');
  const {playingLayout}=await import('../../demo/playingLayout');
  const {createRollSession}=await import('../../src/results/rollSession');
  const {createThrowImpulses}=await import('../../src/input/throwImpulses');
  const {insideArea}=await import('../../src/types/playingArea');
  const times:number[]=[];
  for(const profile of [undefined,'experimental-3','experimental-5'] as const) {
    const camera=createCamera();setRollingDistance(camera,25);resizeCamera(camera,390,844);
    const stage=new Group();stage.scale.setScalar(100);const area=playingLayout(camera,stage,390,844);
    const created=await createPhysics(undefined,{floatingDice:true,...(profile?{experimentalDemoProfile:profile}:{})});if(!created.ok)throw created.error;
    const p=created.physics;let settled=false,time=0,rng=123;
    const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
    const session=createRollSession({area:()=>area,snapshot:()=>p.snapshot(),preserve:i=>p.preserve(i),recover:()=>{throw new Error('Unexpected recovery');}},
      {settled:r=>{settled=true;expect(r.total).toBe(r.values[0]+r.values[1]);},result:()=>{},error:e=>{throw e;}});
    try {
      p.setArea(area);session.start();p.launch(createThrowImpulses({x:.3,z:-.5},{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse},random));
      for(let step=0;step<1440&&!settled;step++) {
        p.advance(PHYSICS.timestep);time+=PHYSICS.timestep;session.update(PHYSICS.timestep);p.drainImpacts();
        p.snapshot().forEach(body=>expect(insideArea(body.position,area,-.001)).toBe(true));
      }
      expect(settled).toBe(true);expect(session.phase).toBe('transition');times.push(time);
    } finally {session.dispose();p.dispose();}
  }
  expect(times[1]!).toBeGreaterThan(times[0]!);expect(times[2]!).toBeGreaterThan(times[0]!);
});
