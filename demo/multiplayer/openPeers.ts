import type { FreeDiceAPI } from '../../src/core/runtimeTypes';
/** Explicit user recovery: no automatic roll or fabricated result after an error. */
export async function openPeers(peers: readonly Pick<FreeDiceAPI, 'state' | 'reset' | 'open'>[]) {
  for(const peer of peers)if(peer.state==='error')peer.reset();
  await Promise.all(peers.map(peer=>peer.open()));
}
