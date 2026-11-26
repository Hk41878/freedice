import type { Object3D } from 'three';
import type { DicePhysics, DemoImpulse, ReleasePose } from '../src/physics/createPhysics';
import type { createRollSession } from '../src/results/rollSession';
import { syncDice } from '../src/rendering/syncDice';

type Session = Pick<ReturnType<typeof createRollSession>, 'start' | 'fail'>;
/** Demo launch transaction: an unsuccessful release must not leave visual drag poses. */
export function attemptRollLaunch(options: {
  session: Session; physics: Pick<DicePhysics, 'launch' | 'reset' | 'snapshot'>;
  dice: readonly Object3D[]; impulses: readonly [DemoImpulse, DemoImpulse];
  poses: readonly [ReleasePose, ReleasePose] | undefined; stopInput(): void;
}): boolean {
  if (!options.session.start()) return false;
  try {
    options.physics.launch(options.impulses, options.poses);
    return true;
  } catch (cause) {
    let error = cause instanceof Error ? cause : new Error(String(cause));
    const failures: string[] = [];
    try { options.stopInput(); } catch (reason) { failures.push(String(reason)); }
    try {
      options.physics.reset();
      syncDice(options.dice, options.physics.snapshot());
    } catch (reason) { failures.push(String(reason)); }
    if (failures.length) error = new Error(`${error.message}; return-to-start failed: ${failures.join('; ')}. Reload the demo.`);
    options.session.fail(error);
    return false;
  }
}
