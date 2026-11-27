import { expect,test,vi } from 'vitest';
import { createReplication } from '../../src/multiplayer/replication';
import { validatePacket,REPLICATION_LIMITS } from '../../src/multiplayer/protocol';
import { authority,frame,packet } from '../helpers/replicationFixture';
function fixture(){let now=0;const result=vi.fn(),diagnostic=vi.fn(),out=vi.fn();
  const peer=createReplication({packet:out,result,diagnostic},()=>now);peer.setAuthority(authority,'spectator');
  return {peer,result,diagnostic,out,clock:(time:number)=>{now=time;}};
}
test('strict protocol validates JSON/immutable snapshots and rejects malformed fields before mutation',()=>{
  const good=packet(1,'ready','keyframe');expect(validatePacket(JSON.stringify(good))).toEqual(good);expect(Object.isFrozen(validatePacket(good)!.frame.dice)).toBe(true);
  for(const bad of [null,'{bad','x'.repeat(32769),{...good,version:2},{...good,sequence:NaN},{...good,sequence:0},{...good,extra:'x'},
    {...good,frame:{...good.frame,dice:[good.frame.dice[0]]}}, {...good,frame:{...good.frame,area:[]}},
    {...good,frame:{...good.frame,camera:{...good.frame.camera,fov:180}}},
    {...good,frame:{...good.frame,settings:{...good.frame.settings,diceSizeMm:100}}},
    {...good,frame:{...good.frame,dice:[{...good.frame.dice[0],position:{x:0,y:10,z:0}},good.frame.dice[1]]}},
    {...good,frame:{...good.frame,impacts:Array.from({length:9},()=>({kind:'table',impulse:1}))}},
    {...good,frame:{...good.frame,dice:[{...good.frame.dice[0],rotation:{x:0,y:0,z:0,w:0}},good.frame.dice[1]]}}])expect(validatePacket(bad)).toBeUndefined();
  const f=fixture();expect(f.peer.receive(good)).toBe('accepted');const before=f.peer.buffered;
  expect(f.peer.receive({...good,sequence:Infinity})).toBe('malformed');expect(f.peer.buffered).toEqual(before);
});
test('rejects invalid results, totals, and physical face mismatches',()=>{
  const good=packet(1,'result','keyframe');expect(validatePacket(good)).toBeDefined();
  for(const value of [{...good.frame.result,total:12},{id:'other',values:[1,1],total:2},{id:'roll-1',values:[6,6],total:12}])expect(validatePacket({...good,frame:{...good.frame,result:value}})).toBeUndefined();
});
test('buffers and reorders a bounded window, rejects duplicates/stale/missing starts',()=>{
  const f=fixture();expect(f.peer.receive(packet(2))).toBe('need-keyframe');
  expect(f.peer.receive(packet(1,'ready','keyframe'))).toBe('accepted');expect(f.peer.receive(packet(4))).toBe('buffered');
  expect(f.peer.receive(packet(4))).toBe('duplicate');expect(f.peer.receive(packet(3))).toBe('accepted');expect(f.peer.receive(packet(2))).toBe('duplicate');
  expect(f.peer.buffered.pending).toBe(0);expect(f.peer.receive({...packet(4),epoch:0})).toBe('stale');
  expect(f.peer.receive(packet(40))).toBe('overflow');expect(f.peer.buffered.pending).toBe(0);
});
test('linear position and quaternion interpolation use delayed timeline without independent simulation',()=>{
  const f=fixture(),a=packet(1,'rolling','keyframe'),b=packet(2,'rolling');
  b.frame.dice[0].position.x=.028;b.frame.dice[0].rotation={x:0,y:Math.SQRT1_2,z:0,w:Math.SQRT1_2};
  f.peer.receive(a);f.peer.receive(b);f.clock(50);expect(f.peer.sample(100)).toBeUndefined();
  f.clock(150);const value=f.peer.sample(100)!;expect(value.dice[0].position.x).toBeCloseTo(.008);
  expect(value.dice[0].rotation.y).toBeCloseTo(Math.sin(Math.PI/8));expect(f.result).not.toHaveBeenCalled();
});
test('state and identity transitions are checked transactionally, including malicious keyframe regressions',()=>{
  const f=fixture();f.peer.receive(packet(1,'rolling','keyframe'));const before=f.peer.buffered;
  expect(f.peer.receive(packet(2,'result'))).toBe('invalid-transition');expect(f.peer.buffered).toEqual(before);
  expect(f.peer.receive(packet(2,'dragging','keyframe'))).toBe('invalid-transition');expect(f.peer.buffered).toEqual(before);
  expect(f.peer.receive(packet(2,'settling'))).toBe('accepted');expect(f.peer.receive(packet(3,'result'))).toBe('accepted');
});
test('delivers spectator-only result exactly once at timeline time, including terminal late join',()=>{
  const f=fixture();f.peer.receive(packet(1,'rolling','keyframe'));f.peer.receive(packet(2,'settling'));f.peer.receive(packet(3,'result'));
  f.clock(250);expect(f.peer.sample()!.phase).toBe('settling');expect(f.result).not.toHaveBeenCalled();
  f.clock(300);expect(f.peer.sample()!.phase).toBe('result');f.peer.sample();expect(f.result).toHaveBeenCalledTimes(1);
  expect(f.result.mock.calls[0]![0].authority).toEqual(authority);
  f.peer.receive(packet(4,'result','keyframe'));f.clock(400);f.peer.sample();expect(f.result).toHaveBeenCalledTimes(1);
  const late=fixture();late.peer.receive(packet(9,'result','keyframe'));late.clock(100);late.peer.sample();expect(late.result).toHaveBeenCalledTimes(1);
});
test('authority changes invalidate queued results, reject stale epochs and disallow packet-granted authority',()=>{
  const f=fixture();f.peer.receive(packet(1,'result','keyframe'));
  f.peer.setAuthority({...authority,controllerId:'player-2',epoch:2},'spectator');f.clock(100);expect(f.peer.sample()).toBeUndefined();expect(f.result).not.toHaveBeenCalled();
  expect(f.peer.receive(packet(2,'result','keyframe'))).toBe('stale');
  expect(()=>f.peer.setAuthority(authority,'spectator')).toThrow();
  expect(()=>f.peer.setAuthority({...authority,controllerId:'imposter',epoch:2},'spectator')).toThrow();
});
test('gaps and timeout clear queued delivery, retain high water and require a fresh keyframe to resume',()=>{
  const f=fixture();f.peer.receive(packet(1,'rolling','keyframe'));f.peer.receive(packet(3,'result'));f.clock(501);f.peer.sample();expect(f.diagnostic).toHaveBeenCalledWith({reason:'gap'});
  expect(f.peer.receive(packet(2,'settling'))).toBe('need-keyframe');expect(f.result).not.toHaveBeenCalled();
  expect(f.peer.receive(packet(4,'result','keyframe'))).toBe('accepted');f.clock(601);f.peer.sample();expect(f.result).toHaveBeenCalledTimes(1);
  f.clock(3000);f.peer.sample();expect(f.diagnostic).toHaveBeenLastCalledWith({reason:'timeout'});expect(f.peer.buffered).toEqual({frames:0,pending:0});
  expect(f.peer.receive(packet(4,'result','keyframe'))).toBe('duplicate');expect(f.result).toHaveBeenCalledTimes(1);
});
test('queues, overflow and cleanup are bounded; disposal prevents further reception and delivery',()=>{
  const f=fixture();f.peer.receive(packet(1,'ready','keyframe'));
  for(let i=2;i<150;i++)f.peer.receive(packet(i));
  expect(f.peer.buffered.frames).toBeLessThanOrEqual(REPLICATION_LIMITS.frames);expect(f.peer.buffered.pending).toBeLessThanOrEqual(REPLICATION_LIMITS.reorder);
  expect(f.diagnostic).toHaveBeenCalledWith({reason:'overflow'});f.peer.dispose();expect(f.peer.buffered).toEqual({frames:0,pending:0});expect(f.peer.receive(packet())).toBe('wrong-mode');expect(f.peer.sample()).toBeUndefined();
});
test('controller output is throttled, JSON-serializable, keyframes broadcast and spectators cannot publish',()=>{
  const f=fixture();f.peer.capture(frame(),1);expect(f.out).not.toHaveBeenCalled();
  f.peer.setAuthority({...authority,epoch:2},'controller');
  for(let i=0;i<120;i++)f.peer.capture(frame(),1/120);
  expect(f.out.mock.calls.length).toBe(30);expect(validatePacket(f.out.mock.calls[0]![0])).toBeDefined();
  const key=f.peer.keyframe()!;expect(key.kind).toBe('keyframe');expect(f.out).toHaveBeenLastCalledWith(key);
  expect(new TextEncoder().encode(JSON.stringify(key)).length).toBeLessThan(32768);
});


test('fresh keyframes never replay old impacts and authority identity length does not break interaction packets',()=>{
  const out=vi.fn(),sender=createReplication({packet:out,result(){},diagnostic(){}});
  sender.setAuthority({...authority,controllerId:'c'.repeat(200)},'controller');
  const rolling=frame('rolling');rolling.impacts=[{kind:'table',impulse:.001}];sender.capture(rolling,1/30,true);
  expect(out).toHaveBeenCalledTimes(1);expect(validatePacket(out.mock.calls[0]![0])).toBeDefined();
  expect(sender.keyframe()!.frame.impacts).toEqual([]);sender.dispose();
});


test('healthy contiguous periodic keyframes preserve the interpolation clock instead of pausing every refresh',()=>{
  const f=fixture(),a=packet(1,'rolling','keyframe'),b=packet(2,'rolling'),c=packet(3,'rolling','keyframe');
  b.frame.dice[0].position.x=.028;c.frame.dice[0].position.x=.04;
  f.peer.receive(a);f.clock(50);f.peer.receive(b);f.clock(90);f.peer.receive(c);f.clock(150);
  expect(f.peer.sample()!.dice[0].position.x).toBeCloseTo(.008);
});


test('clearing or changing roles cannot reactivate a retired epoch and replay its results',()=>{
  const f=fixture();f.peer.receive(packet(1,'result','keyframe'));f.clock(100);f.peer.sample();
  f.peer.setAuthority(null,'spectator');expect(()=>f.peer.setAuthority(authority,'spectator')).toThrow('epoch');
  expect(()=>f.peer.setAuthority({...authority,epoch:0},'spectator')).toThrow('epoch');
  f.peer.setAuthority({...authority,epoch:2},'spectator');expect(()=>f.peer.setAuthority({...authority,epoch:2},'controller')).toThrow('epoch');
  expect(f.peer.receive(packet(2,'result','keyframe'))).toBe('stale');expect(f.result).toHaveBeenCalledTimes(1);
});

for(const count of [0,1,3,8,16])test(`transport-independent replication supports ${count} spectators without a four-player limit`,()=>{
  let now=0;const results=Array.from({length:count},()=>vi.fn());
  const peers=results.map(result=>{const peer=createReplication({packet(){},result,diagnostic(){}},()=>now);peer.setAuthority(authority,'spectator');return peer;});
  const sender=createReplication({packet(packet){peers.forEach(peer=>expect(peer.receive(packet)).toBe('accepted'));},result(){},diagnostic(){}},()=>now);
  try{
    sender.setAuthority(authority,'controller');sender.capture(frame('ready'),0,true);sender.capture(frame('dragging'),.05,true);sender.capture(frame('charging'),.05,true);sender.capture(frame('rolling'),.05,true);sender.capture(frame('settling'),.05,true);sender.capture(frame('result'),.7,true);
    now=1000;peers.forEach(peer=>{peer.sample();peer.sample();});results.forEach(result=>expect(result).toHaveBeenCalledTimes(1));
    sender.keyframe();now=1100;peers.forEach(peer=>peer.sample());results.forEach(result=>expect(result).toHaveBeenCalledTimes(1));
  }finally{sender.dispose();peers.forEach(peer=>peer.dispose());}
});
