import RAPIER from '@dimforge/rapier3d-compat';
import { D6_RADIUS, D6_SIZE, PLAY_AREA_SIZE } from '../types/diceDimensions';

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

export async function createPhysics(initialize: () => Promise<void> = initializeRapier) {
  let world: RAPIER.World | undefined;
  try {
    await initialize();
    world = new RAPIER.World({ x: 0, y: PHYSICS.gravity, z: 0 });
    return { ok: true as const, physics: configure(world) };
  } catch (cause) {
    world?.free();
    return { ok: false as const, error: cause instanceof Error ? cause : new Error(String(cause)) };
  }
}

function configure(world: RAPIER.World) {
  world.timestep = PHYSICS.timestep;
  // Small objects need appropriately scaled contact tolerances/sleep thresholds.
  world.lengthUnit = D6_SIZE;
  world.maxCcdSubsteps = 4;
  const half = PLAY_AREA_SIZE / 2;
  const wall = 0.01;
  const height = 0.2;
  const surface = (hx: number, hy: number, hz: number, x: number, y: number, z: number) => {
    world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z)
      .setFriction(PHYSICS.friction).setRestitution(PHYSICS.restitution));
  };
  surface(half + wall, wall, half + wall, 0, -wall, 0);
  surface(wall, height / 2, half + wall, -half - wall, height / 2, 0);
  surface(wall, height / 2, half + wall, half + wall, height / 2, 0);
  surface(half + wall, height / 2, wall, 0, height / 2, -half - wall);
  surface(half + wall, height / 2, wall, 0, height / 2, half + wall);
  const bodies = [0, 1].map(() => {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setCcdEnabled(true).setCanSleep(true)
      .setLinearDamping(PHYSICS.linearDamping).setAngularDamping(PHYSICS.angularDamping));
    // Rapier's border radius expands a cuboid; subtract it from core half-extents.
    const core = D6_SIZE / 2 - D6_RADIUS;
    world.createCollider(RAPIER.ColliderDesc.roundCuboid(core, core, core, D6_RADIUS)
      .setMass(PHYSICS.mass).setFriction(PHYSICS.friction).setRestitution(PHYSICS.restitution), body);
    return body;
  });
  const preserved = new Set<number>();
  let disposed = false;
  let accumulator = 0;
  const assertLive = () => { if (disposed) throw new Error('Physics already disposed'); };
  const resetBodies = (released: boolean) => {
    accumulator = 0;
    preserved.clear();
    bodies.forEach((body, i) => {
      body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
      body.setTranslation({ x: i === 0 ? -0.012 : 0.012, y: released ? 0.045 + i * 0.01 : D6_SIZE / 2, z: 0.025 }, true);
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
    reset() { assertLive(); resetBodies(false); },
    launch(impulses: readonly [DemoImpulse, DemoImpulse], poses?: readonly [ReleasePose, ReleasePose]) {
      assertLive();
      for (const impulse of impulses) {
        validate(impulse.linear, PHYSICS.maxLinearImpulse);
        validate(impulse.angular, PHYSICS.maxAngularImpulse);
      }
      if (poses) for (const pose of poses) {
        const p = pose.position; const q = pose.rotation;
        const margin = PLAY_AREA_SIZE / 2 - Math.sqrt(3) * D6_SIZE / 2;
        if (![p.x, p.y, p.z, q.x, q.y, q.z, q.w].every(Number.isFinite)
          || Math.abs(p.x) > margin || Math.abs(p.z) > margin || p.y < 0.016 || p.y > 0.08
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
        world.step(); accumulator -= PHYSICS.timestep; steps++;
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
        sleeping: body.isSleeping(), mass: body.mass(), ccd: body.isCcdEnabled(),
        friction: body.collider(0).friction(), restitution: body.collider(0).restitution(),
      }));
    },
    dispose() { if (!disposed) { disposed = true; world.free(); } },
  };
}
export type DicePhysics = Extract<Awaited<ReturnType<typeof createPhysics>>, { ok: true }>['physics'];
