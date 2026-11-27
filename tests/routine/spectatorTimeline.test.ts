import {expect,test,vi} from 'vitest';
import {createReplication} from '../../src/multiplayer/replication';
import {createSimulatedTransport} from '../../demo/multiplayer/transport';
import {authority,frame,packet} from '../helpers/replicationFixture';
import type {PlaybackFrame} from '../../src/multiplayer/protocol';

test('a periodic keyframe arriving behind an already buffered rolling packet must drain, not discard, that packet',()=>{
  let now=0;const result=vi.fn(),diagnostic=vi.fn();
  const peer=createReplication({packet(){},result,diagnostic},()=>now);peer.setAuthority(authority,'spectator');
  const ready=packet(1,'ready','keyframe'),refresh=packet(2,'ready','keyframe'),rolling=packet(3,'rolling');
  refresh.time=0;rolling.time=100;
  peer.receive(ready);expect(peer.receive(rolling)).toBe('buffered');
  peer.receive(refresh);
  expect(peer.buffered.pending).toBe(0);expect(peer.buffered.frames).toBe(3);
  now=200;expect(peer.sample()!.phase).toBe('rolling');
  expect(result).not.toHaveBeenCalled();expect(diagnostic).not.toHaveBeenCalled();peer.dispose();
});

test('an overtaking terminal keyframe cannot replace an existing spectator rolling/camera timeline',()=>{
  let now=0;const result=vi.fn();const peer=createReplication({packet(){},result,diagnostic(){}},()=>now);peer.setAuthority(authority,'spectator');
  const a=packet(1,'ready','keyframe'),b=packet(2,'rolling'),c=packet(3,'settling'),end=packet(4,'result','keyframe');
  b.time=100;c.time=300;end.time=1000;
  peer.receive(a);expect(peer.receive(end)).toBe('buffered');peer.receive(b);peer.receive(c);
  now=200;expect(peer.sample()!.phase).toBe('rolling');expect(result).not.toHaveBeenCalled();
  now=400;expect(peer.sample()!.phase).toBe('settling');expect(result).not.toHaveBeenCalled();
  now=1099;expect(peer.sample()!.phase).toBe('settling');expect(result).not.toHaveBeenCalled();
  now=1100;expect(peer.sample()!.phase).toBe('result');expect(result).toHaveBeenCalledTimes(1);peer.dispose();
});

test('lossless jitter preserves rolling and the 700ms camera timeline across repeated rolls, three spectators and controller changes',()=>{
  let now=0,seed=73;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const observed=Array.from({length:3},()=>new Map<string,{rolling:number[];camera:number[];angles:number[];resultAt:number}>());
  const diagnostics=vi.fn();
  const peers=observed.map((seen)=>createReplication({packet(){},diagnostic:diagnostics,result(value){
    const entry=seen.get(value.result.id);expect(entry?.rolling.length).toBeGreaterThan(5);expect(entry?.camera.length).toBeGreaterThan(20);
    const samplingTolerance=1000/30+1000/60;
    expect(entry!.rolling.at(-1)!-entry!.rolling[0]!).toBeGreaterThanOrEqual(700-samplingTolerance);
    expect(entry!.camera.at(-1)!-entry!.camera[0]!).toBeGreaterThanOrEqual(700-samplingTolerance);expect(entry!.angles[0]).toBeLessThan(50);expect(entry!.angles.at(-1)!).toBeGreaterThan(85);entry!.resultAt=now;
  }},()=>now));
  const transport=createSimulatedTransport((index,payload)=>peers[index]!.receive(payload),()=>now,random);
  transport.options.latencyMs=60;transport.options.jitterMs=30;transport.options.drop=0;transport.options.duplicate=.1;
  const source=createReplication({packet(value){for(let i=0;i<3;i++)transport.send(i,JSON.stringify(value));},result(){},diagnostic(){}},()=>now);
  try{
    for(let epoch=1;epoch<=3;epoch++){
      const auth={...authority,controllerId:`player-${epoch===3?4:epoch}`,epoch};
      source.setAuthority(auth,'controller');peers.forEach(peer=>peer.setAuthority(auth,'spectator'));transport.clear();
      const start=now;
      for(let tick=0;tick<3*180;tick++){
        now=start+tick*1000/60;
        const roll=Math.floor(tick/180),step=tick%180,id=`${epoch}-${roll}`;
        const phase:PlaybackFrame['phase']=step<12?'ready':step<18?'dragging':step<60?'rolling':step<102?'settling':step<162?'result':'closed';
        const value=frame(phase);if(value.rollId)value.rollId=id;if(value.result)value.result={...value.result,id};
        const progress=phase==='result'?1:phase==='settling'?(step-60)/42:0;
        const elevation=Math.PI/4+progress*Math.PI/4;
        value.camera.rotation={x:-Math.sin(elevation/2),y:0,z:0,w:Math.cos(elevation/2)};
        value.camera.position={x:0,y:.2-progress*.1,z:(.2-progress*.1)/Math.tan(elevation)};
        source.capture(value,1/60);if(tick%60===0)source.keyframe();
        transport.flush();
        peers.forEach((peer,index)=>{const sample=peer.sample();if(!sample?.rollId)return;
          const seen=observed[index]!;let record=seen.get(sample.rollId);if(!record){record={rolling:[],camera:[],angles:[],resultAt:-1};seen.set(sample.rollId,record);}
          if(sample.phase==='rolling')record.rolling.push(now);if(sample.phase==='settling'){record.camera.push(now);record.angles.push(2*Math.atan2(-sample.camera.rotation.x,sample.camera.rotation.w)*180/Math.PI);}
        });
      }
    }
    expect(diagnostics).not.toHaveBeenCalled();
    observed.forEach(seen=>{expect(seen.size).toBe(9);for(const value of seen.values())expect(value.resultAt).toBeGreaterThan(0);});
  }finally{source.dispose();peers.forEach(peer=>peer.dispose());transport.dispose();}
});


test('lossless startup reordering retains a frame received before the initial baseline keyframe',()=>{
  let now=0;const diagnostic=vi.fn();const peer=createReplication({packet(){},result(){},diagnostic},()=>now);peer.setAuthority(authority,'spectator');
  const baseline=packet(1,'ready','keyframe'),rolling=packet(2,'rolling');
  expect(peer.receive(rolling)).toBe('need-keyframe');peer.receive(baseline);
  now=200;expect(peer.sample()!.phase).toBe('rolling');expect(diagnostic).not.toHaveBeenCalled();peer.dispose();
});
