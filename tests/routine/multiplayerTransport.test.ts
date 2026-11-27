import {expect,test,vi} from 'vitest';
import {createSimulatedTransport} from '../../demo/multiplayer/transport';
test('demo transport simulates delay/jitter/duplicates/loss and caps queued messages and disposal',()=>{
  let now=0;const receive=vi.fn(),transport=createSimulatedTransport(receive,()=>now,()=>.5);
  transport.options.latencyMs=100;transport.options.jitterMs=0;transport.options.duplicate=1;
  transport.send(1,'packet');expect(transport.queued).toBe(2);transport.flush();expect(receive).not.toHaveBeenCalled();
  now=100;transport.flush();expect(receive).toHaveBeenCalledTimes(2);expect(transport.queued).toBe(0);
  transport.options.paused=true;transport.send(1,'packet');expect(transport.stats.dropped).toBe(1);
  transport.options.paused=false;transport.options.drop=1;transport.send(1,'packet');expect(transport.queued).toBe(0);
  transport.options.drop=0;for(let i=0;i<1000;i++)transport.send(1,'packet');expect(transport.queued).toBe(256);
  transport.dispose();expect(transport.queued).toBe(0);now=500;transport.flush();transport.send(1,'packet');expect(receive).toHaveBeenCalledTimes(2);
});

test('one controller and three spectators tolerate deterministic jitter/loss/duplication and reject queued stale authority after handoff',async()=>{
  const {createReplication}=await import('../../src/multiplayer/replication');
  const {authority,frame}=await import('../helpers/replicationFixture');
  let now=0,seed=42;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const results=[vi.fn(),vi.fn(),vi.fn()],diagnostics=vi.fn();
  const peers=results.map(result=>createReplication({packet(){},result,diagnostic:diagnostics},()=>now));
  peers.forEach(peer=>peer.setAuthority(authority,'spectator'));
  const transport=createSimulatedTransport((index,payload)=>peers[index]!.receive(payload),()=>now,random);
  transport.options.latencyMs=60;transport.options.jitterMs=90;transport.options.drop=.1;transport.options.duplicate=.2;
  const sender=createReplication({packet(packet){for(let i=0;i<3;i++)transport.send(i,JSON.stringify(packet));},result(){},diagnostic(){}},()=>now);
  sender.setAuthority(authority,'controller');
  try{
    for(now=0;now<=2800;now+=20){const phase=now<200?'ready':now<400?'dragging':now<1000?'rolling':now<1700?'settling':now<2400?'result':'closed';sender.capture(frame(phase),.02);if(now%500===0)sender.keyframe();transport.flush();peers.forEach(peer=>peer.sample());}
    results.forEach(result=>expect(result).toHaveBeenCalledTimes(1));
    const old=sender.keyframe()!;peers.forEach(peer=>peer.setAuthority({...authority,controllerId:'two',epoch:2},'spectator'));
    peers.forEach(peer=>{expect(peer.receive(old)).toBe('stale');expect(peer.buffered.frames).toBe(0);});
    for(now=2820;now<3500;now+=20){transport.flush();peers.forEach(peer=>peer.sample());}
    results.forEach(result=>expect(result).toHaveBeenCalledTimes(1));expect(transport.queued).toBeLessThanOrEqual(256);
  }finally{sender.dispose();peers.forEach(peer=>peer.dispose());transport.dispose();}
});
