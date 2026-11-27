import type { Object3D } from 'three';
import type { Pose } from '../multiplayer/protocol';

/** Rendering adapter; physics snapshots are plain metre-based transforms. */
export function syncDice(dice: readonly Object3D[], snapshots: readonly Pose[]): void {
  if (dice.length !== snapshots.length) throw new Error('Dice/physics count mismatch');
  dice.forEach((die, i) => {
    const state = snapshots[i]!;
    die.position.copy(state.position);
    die.quaternion.copy(state.rotation);
  });
}
