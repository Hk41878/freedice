import { DEFAULTS } from '../../src/core/configuration';
import { replicaSettings } from '../../src/multiplayer/protocol';
import type { PlaybackFrame, RollPacket } from '../../src/multiplayer/protocol';
export const authority={sessionId:'test-game',controllerId:'player-1',epoch:1};
export function frame(phase:PlaybackFrame['phase']='ready'):PlaybackFrame {
  const result=['settling','result'].includes(phase)?{id:'roll-1',values:[1,1] as const,total:2}:null;
  return {phase,rollId:['rolling','recovery','settling','result'].includes(phase)?'roll-1':null,
    dice:[{position:{x:-.012,y:result?.id?.length ? .008:.035,z:0},rotation:{x:0,y:0,z:0,w:1}},{position:{x:.012,y:result?.id?.length ? .008:.035,z:0},rotation:{x:0,y:0,z:0,w:1}}],
    camera:{position:{x:0,y:.2,z:.2},rotation:{x:0,y:0,z:0,w:1},aspect:.5,fov:45,near:.001,far:2},stage:{x:0,y:0,z:0},
    area:[{x:-.1,z:-.1},{x:.1,z:-.1},{x:.1,z:.1},{x:-.1,z:.1}],settings:replicaSettings(DEFAULTS),result,resultElapsedMs:0,impacts:[]};
}
export function packet(sequence=1,phase:PlaybackFrame['phase']='ready',kind:RollPacket['kind']='frame'):RollPacket {
  const active=['dragging','charging','returning','rolling','recovery','settling','result'].includes(phase);
  return {version:1,kind,...authority,sequence,time:(sequence-1)*100,ordinal:active?1:0,interactionId:active?'interaction-1':null,frame:frame(phase)};
}
