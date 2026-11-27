import { createReplication } from '../src/multiplayer/replication';
import { replicaSettings } from '../src/multiplayer/protocol';
import type { PlaybackFrame, Pose } from '../src/multiplayer/protocol';
import { DEFAULTS } from '../src/core/configuration';
import { createPhysics, PHYSICS } from '../src/physics/createPhysics';
import { createRollSession } from '../src/results/rollSession';
import { createThrowImpulses } from '../src/input/throwImpulses';
import { createCamera, resizeCamera, setRollingDistance, setTopDownFrame } from '../src/camera/createCamera';
import { createResultTransition } from '../src/camera/resultTransition';
import { playingLayout, settledFrame } from '../src/rendering/playingLayout';
import type { RollResult } from '../src/results/rollSession';
import { Group } from 'three';
export async function measureReplication() {
  let bytes=0,count=0,min=Infinity,max=0,keyframes=0,frameBytes=0,frameCount=0;
  let physicalResult:RollResult|undefined,elapsed=0;
  const sender=createReplication({packet(packet){const size=new TextEncoder().encode(JSON.stringify(packet)).length;bytes+=size;count++;min=Math.min(min,size);max=Math.max(max,size);if(packet.kind==='keyframe')keyframes++;else{frameCount++;frameBytes+=size;}},result(){},diagnostic(){}});
  sender.setAuthority({sessionId:'measurement-session',controllerId:'measurement-controller',epoch:1},'controller');
  const created=await createPhysics(undefined,{floatingDice:true});if(!created.ok)throw created.error;
  const physics=created.physics,camera=createCamera(),stage=new Group();stage.scale.setScalar(100);setRollingDistance(camera,25);resizeCamera(camera,390,844);
  const area=playingLayout(camera,stage,390,844);physics.setArea(area);
  const transition=createResultTransition(camera);
  const session=createRollSession({area:()=>area,snapshot:()=>physics.snapshot(),preserve:i=>physics.preserve(i),recover(i){physics.recover(i,createThrowImpulses({x:0,z:-.45},{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse})[i]!);}},
    {settled(result){physicalResult=result;setTopDownFrame(camera,settledFrame(camera,stage,physics.snapshot().map(die=>die.position)));transition.start(result.id);},result(){},error(error){throw error;}});
  const snapshot=(phase:PlaybackFrame['phase']):PlaybackFrame=>({phase,rollId:session.id||null,dice:physics.snapshot().map(die=>({position:die.position,rotation:die.rotation})) as [Pose,Pose],
    camera:{position:{x:camera.position.x/100,y:camera.position.y/100,z:camera.position.z/100},rotation:{x:camera.quaternion.x,y:camera.quaternion.y,z:camera.quaternion.z,w:camera.quaternion.w},aspect:camera.aspect,fov:camera.fov,near:camera.near/100,far:camera.far/100},
    stage:{x:stage.position.x/100,y:stage.position.y/100,z:stage.position.z/100},area,settings:replicaSettings(DEFAULTS),result:['settling','result'].includes(phase)?physicalResult??null:null,resultElapsedMs:phase==='result'?450:0,impacts:physics.drainImpacts().map(impact=>({kind:impact.kind,impulse:impact.impulse}))});
  try{
    sender.capture(snapshot('ready'),0,true);
    for(let i=0;i<60;i++){sender.capture(snapshot('dragging'),1/120);elapsed+=1/120;}
    session.start();physics.launch(createThrowImpulses({x:.1,z:-.5},{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse}),physics.snapshot().map(die=>({position:die.position,rotation:die.rotation})) as [Pose,Pose]);sender.capture(snapshot('rolling'),0,true);
    let finished=false;
    for(let i=0;i<5760;i++){
      const id=transition.advance(1000/120);if(id)session.completeTransition(id);
      if(session.phase==='rolling'){physics.advance(1/120);session.update(1/120);}
      const phase=session.phase==='transition'?'settling':session.phase==='result'?'result':'rolling';sender.capture(snapshot(phase),1/120);elapsed+=1/120;
      if(i%120===0)sender.keyframe();
      if(session.phase==='result'){for(let j=0;j<120;j++){sender.capture(snapshot('result'),1/120);elapsed+=1/120;}finished=true;break;}
    }
    if(!finished)throw new Error('Measurement roll did not complete');
    return {method:'Terminal real Rapier two-D6 roll, 390x844 canonical viewport, 120Hz stepping /30Hz JSON stream plus 1Hz keyframes; no actual network/browser',packets:count,keyframes,seconds:elapsed,minBytes:min,maxBytes:max,meanBytes:bytes/count,meanFrameBytes:frameCount?frameBytes/frameCount:0,totalBytes:bytes,bytesPerSecondPerSpectator:bytes/elapsed,bytesPerSecondThreeSpectators:bytes/elapsed*3,result:physicalResult};
  }finally{session.dispose();transition.dispose();physics.dispose();sender.dispose();}
}
