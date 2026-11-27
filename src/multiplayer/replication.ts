import { Quaternion } from 'three';
import { REPLICATION_LIMITS, freezeData, validatePacket, validAuthority } from './protocol';
import type { Authority, Mode, PlaybackDiagnostic, PlaybackFrame, ReceiveStatus, RollPacket, SpectatorResult, Pose } from './protocol';
const active = (phase: string) => ['dragging','charging','returning','rolling','recovery','settling','result'].includes(phase);
function follows(previous: RollPacket, next: RollPacket): boolean {
  if(previous.frame.result && next.frame.result && JSON.stringify(previous.frame.result)!==JSON.stringify(next.frame.result))return false;
  if (next.time < previous.time || next.ordinal < previous.ordinal) return false;
  if (next.ordinal > previous.ordinal) return next.ordinal === previous.ordinal + 1 && ['ready','closed','error'].includes(previous.frame.phase) && ['dragging','charging','rolling'].includes(next.frame.phase);
  if (active(previous.frame.phase) && active(next.frame.phase) && previous.interactionId !== next.interactionId) return false;
  if (previous.frame.rollId && next.frame.rollId && previous.frame.rollId!==next.frame.rollId) return false;
  const states: Record<string, readonly string[]> = {
    closed:['closed','ready'],ready:['ready','closed','error'],dragging:['dragging','charging','rolling','returning','error'],
    charging:['charging','rolling','returning','error'],returning:['returning','ready','closed','error'],
    rolling:['rolling','recovery','settling','error'],recovery:['recovery','settling','error'],settling:['settling','result','error'],
    result:['result','closed'],error:['error','closed','ready'],
  };
  return states[previous.frame.phase]!.includes(next.frame.phase);
}
function blendPose(a: Pose,b: Pose,t: number): Pose {
  const q=new Quaternion(a.rotation.x,a.rotation.y,a.rotation.z,a.rotation.w).normalize().slerp(new Quaternion(b.rotation.x,b.rotation.y,b.rotation.z,b.rotation.w).normalize(),t);
  return {position:{x:a.position.x+(b.position.x-a.position.x)*t,y:a.position.y+(b.position.y-a.position.y)*t,z:a.position.z+(b.position.z-a.position.z)*t},rotation:{x:q.x,y:q.y,z:q.z,w:q.w}};
}
export function createReplication(events: { packet(packet: RollPacket):void; result(result: SpectatorResult):void; diagnostic(value: PlaybackDiagnostic):void }, clock:()=>number=()=>performance.now()) {
  let mode: Mode='standalone',authority: Readonly<Authority>|undefined,highest: Readonly<Authority>|undefined,disposed=false;
  let sequence=0,time=0,ordinal=0,interactionId:string|null=null,source:RollPacket|undefined,lastSource:PlaybackFrame|undefined,lastSent=-Infinity;
  let frames:RollPacket[]=[],head:RollPacket|undefined;
  const pending=new Map<number,{packet:RollPacket;at:number}>();
  let anchorLocal=0,anchorRemote=0,lastArrival=0,interrupted=false,delivered=0,lastImpact=0;
  let impacts: PlaybackFrame['impacts'][number][]=[];
  const clear=()=>{frames=[];pending.clear();head=undefined;interrupted=false;lastImpact=0;};
  const interrupt=(reason:PlaybackDiagnostic['reason'])=>{frames=[];pending.clear();interrupted=true;events.diagnostic({reason});};
  const drainPending=(now:number)=>{
      while(head && pending.has(head.sequence+1)) {
        const item: {packet:RollPacket;at:number}=pending.get(head.sequence+1)!;pending.delete(head.sequence+1);
        if(!follows(head,item.packet)){interrupt('gap');break;}
        if(frames.length>=REPLICATION_LIMITS.frames){interrupt('overflow');break;}
        frames.push(item.packet);head=item.packet;lastArrival=now;
      }
  };
  return {
    get authority(){return authority;},get mode(){return mode;},
    get buffered(){return {frames:frames.length,pending:pending.size};},
    setAuthority(next: Authority|null, nextMode: Mode) {
      if(disposed || !['standalone','controller','spectator'].includes(nextMode) || (next!==null&&!validAuthority(next))) throw new TypeError('Invalid authority');
      if(highest&&next&&next.sessionId===highest.sessionId && (next.epoch<highest.epoch || (next.epoch===highest.epoch && (next.controllerId!==highest.controllerId || !authority || mode!==nextMode)))) throw new Error('Authority epoch must advance');
      if(!next&&!authority&&mode===nextMode)return false;
      if(next && authority && next.sessionId===authority.sessionId && next.controllerId===authority.controllerId && next.epoch===authority.epoch && mode===nextMode) return false;
      mode=nextMode;authority=next?Object.freeze({...next}):undefined;if(authority)highest=authority;
      sequence=0;time=0;ordinal=0;interactionId=null;source=undefined;lastSource=undefined;lastSent=-Infinity;delivered=0;impacts=[];clear();return true;
    },
    capture(frame: PlaybackFrame, seconds=0, force=false) {
      if(disposed||mode!=='controller'||!authority)return;
      time+=Number.isFinite(seconds)?Math.max(0,Math.min(seconds,60))*1000:0;
      if(active(frame.phase)&&(!lastSource||!active(lastSource.phase))) {ordinal++;interactionId=`${authority.epoch}:${ordinal}`;}
      if(!active(frame.phase))interactionId=null;
      impacts.push(...frame.impacts); if(impacts.length>8)impacts=impacts.slice(-8);
      const changed=frame.phase!==lastSource?.phase||frame.rollId!==lastSource?.rollId;
      lastSource=frame;
      if(!force&&!changed&&time-lastSent<1000/REPLICATION_LIMITS.hz-1e-6)return;
      const packet:RollPacket={version:1,kind:sequence===0||JSON.stringify(frame.area)!==JSON.stringify(source?.frame.area)||frame.camera.aspect!==source?.frame.camera.aspect?'keyframe':'frame',...authority,sequence:++sequence,time,ordinal,interactionId,frame:{...frame,impacts:[...impacts]}};
      const checked=validatePacket(packet); if(!checked) { sequence--; return; }
      impacts=[];lastSent=time;source=checked;events.packet(checked);
    },
    keyframe():RollPacket|undefined { if(!source||disposed||mode!=='controller')return; source=freezeData({...source,kind:'keyframe' as const,sequence:++sequence,frame:{...source.frame,impacts:[]}}); events.packet(source); return source; },
    receive(input:unknown):ReceiveStatus {
      if(disposed||mode!=='spectator'||!authority)return 'wrong-mode';
      const packet=validatePacket(input);if(!packet)return 'malformed';
      if(packet.sessionId!==authority.sessionId||packet.controllerId!==authority.controllerId||packet.epoch!==authority.epoch)return 'stale';
      if(head&&packet.sequence<=head.sequence)return 'duplicate';
      if(pending.has(packet.sequence))return 'duplicate';
      if(head && (packet.ordinal<head.ordinal||packet.time<head.time))return 'stale';
      const now=clock();
      // A refresh is an ordered packet, not permission to seek an established timeline.
      // Only a new spectator or a diagnosed interruption may bootstrap from a snapshot.
      if(packet.kind==='keyframe'&&(!head||interrupted)) {
        if(head && packet.ordinal===head.ordinal && head.frame.rollId && packet.frame.rollId && head.frame.rollId!==packet.frame.rollId)return 'invalid-transition';
        if(head && packet.ordinal===head.ordinal) {
          if(head.frame.result && packet.frame.result && JSON.stringify(head.frame.result)!==JSON.stringify(packet.frame.result))return 'invalid-transition';
          const ranks:Record<string,number>={dragging:0,charging:0,returning:1,rolling:1,recovery:2,settling:3,result:4};
          if(active(packet.frame.phase)) {
            if(!active(head.frame.phase)||packet.interactionId!==head.interactionId || ranks[packet.frame.phase]!<ranks[head.frame.phase]!
              || (head.frame.phase==='returning'&&packet.frame.phase!=='returning'))return 'invalid-transition';
          }
        }
        frames=[packet];head=packet;anchorLocal=now;anchorRemote=packet.time;lastArrival=now;interrupted=false;
        for(const [sequence,item] of pending)if(sequence<=packet.sequence||item.packet.time<packet.time)pending.delete(sequence);
        drainPending(now);return 'accepted';
      }
      if(!head||interrupted){
        // Retain a bounded startup reorder window, but still require an explicit baseline.
        // Interrupted streams intentionally do not accumulate pre-recovery history.
        if(!head&&!interrupted){
          if(pending.size>=REPLICATION_LIMITS.reorder)return 'overflow';
          pending.set(packet.sequence,{packet,at:now});
        }
        return 'need-keyframe';
      }
      if(packet.sequence>head.sequence+1) {
        if(packet.sequence-head.sequence>REPLICATION_LIMITS.reorder || pending.size>=REPLICATION_LIMITS.reorder)return 'overflow';
        pending.set(packet.sequence,{packet,at:now});return 'buffered';
      }
      if(!follows(head,packet))return 'invalid-transition';
      if(frames.length>=REPLICATION_LIMITS.frames) {interrupt('overflow');return 'overflow';}
      frames.push(packet);head=packet;lastArrival=now;
      drainPending(now);
      return 'accepted';
    },
    sample(bufferMs=100): PlaybackFrame|undefined {
      if(disposed||mode!=='spectator'||!head||interrupted)return;
      const now=clock();
      if(head.frame.phase!=='closed'&&now-lastArrival>REPLICATION_LIMITS.timeoutMs){interrupt('timeout');return;}
      if([...pending.values()].some(item=>now-item.at>REPLICATION_LIMITS.reorderMs)){interrupt('gap');return;}
      const target=anchorRemote+Math.max(0,now-anchorLocal)-bufferMs;
      if(target<frames[0]!.time)return;
      while(frames.length>1&&frames[1]!.time<=target)frames.shift();
      const a=frames[0]!,b=frames[1];
      let frame=a.frame;
      if(b&&b.time>a.time&&b.ordinal===a.ordinal&&b.interactionId===a.interactionId) {
        const t=Math.max(0,Math.min(1,(target-a.time)/(b.time-a.time)));
        // Layout changes use a keyframe boundary, never blend incompatible coordinate systems.
        if(JSON.stringify(a.frame.area)===JSON.stringify(b.frame.area)&&a.frame.camera.aspect===b.frame.camera.aspect) {
          const camera=blendPose(a.frame.camera,b.frame.camera,t);
          frame={...a.frame,dice:[blendPose(a.frame.dice[0],b.frame.dice[0],t),blendPose(a.frame.dice[1],b.frame.dice[1],t)],camera:{...a.frame.camera,...camera,fov:a.frame.camera.fov+(b.frame.camera.fov-a.frame.camera.fov)*t},
            resultElapsedMs:a.frame.resultElapsedMs+(b.frame.resultElapsedMs-a.frame.resultElapsedMs)*t};
        }
      }
      if(a.sequence<=lastImpact)frame={...frame,impacts:[]};else lastImpact=a.sequence;
      if(frame.phase==='result'&&frame.result&&a.ordinal>delivered) {
        const sampledAuthority=authority;
        delivered=a.ordinal;events.result({authority:Object.freeze({...authority!}),result:frame.result,ordinal:a.ordinal});
        if(disposed||!head||authority!==sampledAuthority)return;
      }
      return frame;
    },
    dispose(){disposed=true;clear();source=undefined;lastSource=undefined;authority=undefined;highest=undefined;impacts=[];},
  };
}
