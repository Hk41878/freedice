import type { PhysicsSettings } from '../core/configuration';
import { DEMO_CALIBRATIONS } from './demoCalibration';
import type { DemoCalibration } from './demoCalibration';
import { FLOATING } from '../types/floating';
import { DEFAULT_AREA, insideArea } from '../types/playingArea';
import type { PlayingArea } from '../types/playingArea';
import RAPIER from '@dimforge/rapier3d-compat';
import { D6_RADIUS, D6_SIZE } from '../types/diceDimensions';

type Vector = { x: number; y: number; z: number };
export type ReleasePose = { position: Vector; rotation: { x: number; y: number; z: number; w: number } };
export type DemoImpulse = { linear: Vector; angular: Vector };
// Provisional calibration values, not a finalized physics configuration API.
export const PHYSICS = {
  timestep: 1 / 120, maxSteps: 8, maxFrameDelta: 0.1,
  gravity: -9.81, mass: 0.005, friction: 0.5, restitution: 0.3,
  linearDamping: 0.1, angularDamping: 0.15,
  maxLinearImpulse: 0.003, maxAngularImpulse: 0.000004,
} as const;
let initialization: Promise<void> | undefined;
async function initializeRapier() {
  initialization ??= RAPIER.init().catch(cause => { initialization = undefined; throw cause; });
  await initialization;
}

export async function createPhysics(initialize: () => Promise<void> = initializeRapier, options: { floatingDice?: boolean; experimentalDemoProfile?: DemoCalibration; diceSizeMm?: number; physics?: Readonly<PhysicsSettings> } = {}) {
  let world: RAPIER.World | undefined;
  try {
    if(options.experimentalDemoProfile !== undefined && !Object.hasOwn(DEMO_CALIBRATIONS,options.experimentalDemoProfile)) throw new Error('Unknown experimental demo physics profile');
    await initialize();
    world = new RAPIER.World({ x: 0, y: -(options.physics?.gravity ?? -PHYSICS.gravity), z: 0 });
    return { ok: true as const, physics: configure(world, options.floatingDice ?? false, options.experimentalDemoProfile, options.diceSizeMm, options.physics) };
  } catch (cause) {
    world?.free();
    return { ok: false as const, error: cause instanceof Error ? cause : new Error(String(cause)) };
  }
}

function configure(world: RAPIER.World, floatingDice: boolean, experimentalDemoProfile?: DemoCalibration, diceSizeMm = 16, custom?: Readonly<PhysicsSettings>) {
  // Per-world fixed coefficients. Production defaults are never mutated.
  const size = diceSizeMm / 1000, radius = D6_RADIUS * size / D6_SIZE;
  const material = Object.freeze({ ...PHYSICS, ...custom, ...(experimentalDemoProfile ? DEMO_CALIBRATIONS[experimentalDemoProfile] : {}) });
  world.timestep = PHYSICS.timestep;
  // Small objects need appropriately scaled contact tolerances/sleep thresholds.
  world.lengthUnit = size;
  world.maxCcdSubsteps = 4;
  let area: PlayingArea = DEFAULT_AREA;
  const wall = 0.01;
  const height = floatingDice ? 0.6 : 0.2;
  const boundaries: RAPIER.Collider[] = [];
  const rebuildArea = (next: PlayingArea) => {
    if (next.length < 3 || !next.every(p => Number.isFinite(p.x) && Number.isFinite(p.z))) throw new Error('Invalid playing area');
    boundaries.forEach(c => world.removeCollider(c, false)); boundaries.length = 0;
    area = next.map(p => ({ ...p }));
    const add = (desc: RAPIER.ColliderDesc) => boundaries.push(world.createCollider(desc.setFriction(material.friction).setRestitution(material.restitution)));
    const floor = RAPIER.ColliderDesc.convexHull(new Float32Array(area.flatMap(p=>[p.x,0,p.z,p.x,-wall*2,p.z])));
    if (!floor) throw new Error('Invalid table hull');
    add(floor);
    area.forEach((a, i) => {
      const b = area[(i+1)%area.length]!;
      const dx = b.x-a.x, dz = b.z-a.z, length = Math.hypot(dx,dz);
      const angle = -Math.atan2(dz,dx);
      add(RAPIER.ColliderDesc.cuboid(length/2+wall, height/2, wall)
        .setTranslation((a.x+b.x)/2+dz/length*wall, height/2, (a.z+b.z)/2-dx/length*wall)
        .setRotation({x:0,y:Math.sin(angle/2),z:0,w:Math.cos(angle/2)}));
    });
  };
  rebuildArea(area);
  const bodies = [0, 1].map(() => {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setCcdEnabled(true).setCanSleep(true)
      .setLinearDamping(material.linearDamping).setAngularDamping(material.angularDamping));
    // Rapier's border radius expands a cuboid; subtract it from core half-extents.
    const core = size / 2 - radius;
    world.createCollider(RAPIER.ColliderDesc.roundCuboid(core, core, core, radius)
      .setMass(custom ? custom.massGrams / 1000 : PHYSICS.mass).setFriction(material.friction).setRestitution(material.restitution), body);
    return body;
  });
  const events = new RAPIER.EventQueue(true);
  const impacts: {kind:'dice'|'table';impulse:number;pair:string}[] = [];
  let tick=0;
  const pendingContacts=new Map<string,number>();
  bodies.forEach(body=>body.collider(0).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS | RAPIER.ActiveEvents.COLLISION_EVENTS));
  const collectImpacts = (speeds: number[]) => {
    tick++;
    for(const [pair,expiry] of pendingContacts) if(expiry<tick)pendingContacts.delete(pair);
    events.drainCollisionEvents((a,b,started)=>{const pair=[a,b].sort((x,y)=>x-y).join(':');if(started)pendingContacts.set(pair,tick+3);else pendingContacts.delete(pair);});
    events.drainContactForceEvents(event=>{
      const a=bodies.findIndex(body=>body.collider(0).handle===event.collider1());
      const b=bodies.findIndex(body=>body.collider(0).handle===event.collider2());
      if(a<0&&b<0)return;
      if(Math.max(a<0?0:speeds[a]!,b<0?0:speeds[b]!)<.03)return;
      const impulse=event.totalForceMagnitude()*PHYSICS.timestep;
      if(!Number.isFinite(impulse)||impulse<.00008)return;
      const pair=[event.collider1(),event.collider2()].sort((x,y)=>x-y).join(':');
      if(!pendingContacts.has(pair))return;
      pendingContacts.delete(pair);
      const old=impacts.find(p=>p.pair===pair);
      if(old) old.impulse=Math.max(old.impulse,impulse);
      else if(impacts.length<16) impacts.push({kind:a>=0&&b>=0?'dice':'table',impulse,pair});
    });
  };
  const launchHeight = floatingDice ? FLOATING.centerHeight - size/2 : 0;
  const preserved = new Set<number>();
  let disposed = false;
  let accumulator = 0;
  const assertLive = () => { if (disposed) throw new Error('Physics already disposed'); };
  const resetBodies = (released: boolean) => {
    accumulator = 0;
    impacts.length = 0; pendingContacts.clear(); events.clear();
    preserved.clear();
    bodies.forEach((body, i) => {
      body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
      body.setTranslation({ x: i === 0 ? -0.012 : 0.012, y: launchHeight + (released ? 0.045 + i * 0.01 : size / 2), z: 0.025 }, true);
      body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      body.resetForces(true); body.resetTorques(true);
      if (!released) body.sleep();
    });
  };
  const validate = (vector: Vector, max: number) => {
    if (![vector.x, vector.y, vector.z].every(Number.isFinite) || Math.hypot(vector.x, vector.y, vector.z) > max) {
      throw new Error('Impulse outside supported bounds');
    }
  };
  resetBodies(false);
  return {
    profile: experimentalDemoProfile ?? 'production',
    drainImpacts() { assertLive(); return impacts.splice(0); },
    setArea(next: PlayingArea) { assertLive(); rebuildArea(next); },
    reset() { assertLive(); resetBodies(false); },
    launch(impulses: readonly [DemoImpulse, DemoImpulse], poses?: readonly [ReleasePose, ReleasePose]) {
      assertLive();
      for (const impulse of impulses) {
        validate(impulse.linear, PHYSICS.maxLinearImpulse);
        validate(impulse.angular, PHYSICS.maxAngularImpulse);
      }
      if (poses) for (const pose of poses) {
        const p = pose.position; const q = pose.rotation;
        const margin = Math.sqrt(3) * size / 2;
        if (![p.x, p.y, p.z, q.x, q.y, q.z, q.w].every(Number.isFinite)
          || !insideArea(p, area, margin) || p.y < (floatingDice ? FLOATING.centerHeight - FLOATING.amplitude : 0.016) || p.y > launchHeight + 0.08
          || Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) > 0.001) throw new Error('Release pose outside supported bounds');
      }
      resetBodies(true);
      bodies.forEach((body, i) => {
        const impulse = impulses[i]!;
        const pose = poses?.[i];
        if (pose) { body.setTranslation(pose.position, true); body.setRotation(pose.rotation, true); }
        body.applyImpulse(impulse.linear, true);
        body.applyTorqueImpulse(impulse.angular, true);
      });
    },
    preserve(index: number) {
      assertLive();
      const body = bodies[index];
      if (!body) throw new Error('Invalid die index');
      body.setLinvel({ x: 0, y: 0, z: 0 }, false); body.setAngvel({ x: 0, y: 0, z: 0 }, false);
      body.setBodyType(RAPIER.RigidBodyType.Fixed, false);
      preserved.add(index);
    },
    recover(index: number, impulse: DemoImpulse) {
      assertLive();
      const body = bodies[index];
      if (!body || preserved.has(index)) throw new Error('Cannot recover a preserved or missing die');
      validate(impulse.linear, PHYSICS.maxLinearImpulse); validate(impulse.angular, PHYSICS.maxAngularImpulse);
      // Keep its current orientation; only real angular impulses determine the next resting face.
      body.setTranslation({ x: index === 0 ? -0.012 : 0.012, y: 0.06, z: 0.025 }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true); body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      body.resetForces(true); body.resetTorques(true);
      body.applyImpulse(impulse.linear, true); body.applyTorqueImpulse(impulse.angular, true);
    },
    advance(seconds: number) {
      assertLive();
      if (!Number.isFinite(seconds) || seconds < 0) return 0;
      accumulator += Math.min(seconds, PHYSICS.maxFrameDelta);
      let steps = 0;
      while (accumulator + 1e-12 >= PHYSICS.timestep && steps < PHYSICS.maxSteps) {
        const speeds=bodies.map(body=>{const v=body.linvel();return Math.hypot(v.x,v.y,v.z);});
        world.step(events); collectImpacts(speeds); accumulator -= PHYSICS.timestep; steps++;
      }
      // Discard excess full steps after a stall, retaining only substep remainder.
      if (steps === PHYSICS.maxSteps) accumulator %= PHYSICS.timestep;
      accumulator = Math.max(0, accumulator);
      return steps;
    },
    snapshot() {
      assertLive();
      return bodies.map((body, index) => ({
        preserved: preserved.has(index),
        handle: body.handle, position: { ...body.translation() }, rotation: { ...body.rotation() },
        linearVelocity: { ...body.linvel() }, angularVelocity: { ...body.angvel() },
        linearDamping:body.linearDamping(), angularDamping:body.angularDamping(),
        sleeping: body.isSleeping(), mass: body.mass(), ccd: body.isCcdEnabled(),
        friction: body.collider(0).friction(), restitution: body.collider(0).restitution(),
      }));
    },
    dispose() { if (!disposed) { disposed = true; impacts.length=0; events.free(); world.free(); } },
  };
}
export type DicePhysics = Extract<Awaited<ReturnType<typeof createPhysics>>, { ok: true }>['physics'];

/** Already-initialized internal synchronous constructor for transactional idle updates. */
export function createPhysicsReady(diceSizeMm: number, physics: Readonly<PhysicsSettings>) {
  const world = new RAPIER.World({x:0,y:-physics.gravity,z:0});
  try { return configure(world, true, undefined, diceSizeMm, physics); } catch (cause) { world.free(); throw cause; }
}
