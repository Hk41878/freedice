import { Group, Vector3 } from 'three';
import type { BrowserRuntime, RuntimeOptions, RuntimeNotify, FreeDiceSettings } from '../core/runtimeTypes';
import type { Mode, PlaybackFrame } from '../multiplayer/protocol';
import { replicaSettings } from '../multiplayer/protocol';
import type { RollResult } from '../results/rollSession';
import { D6_FACES } from '../types/d6Faces';
import { DEFAULT_AREA } from '../types/playingArea';
import { createRuntimeDOM } from '../ui/runtimeDOM';
import { lockPageScroll } from '../ui/scrollLock';
import { createResultPresentation } from '../ui/resultPresentation';
import { createSwipeGesture } from '../input/swipeGesture';
import { bindPointerSwipe } from '../input/bindPointerSwipe';
import { createCollisionAudio } from '../audio/collisionAudio';
import { createVibrationFeedback } from '../input/vibrationFeedback';
import { upwardFace } from '../results/upwardFace';
import { sampleD6 } from './random';

export function createFallbackRuntime(options: RuntimeOptions, notify: RuntimeNotify, reason: string): BrowserRuntime {
  const dom = createRuntimeDOM(options), {glass,zone,resultPanel}=dom;
  const doc=glass.ownerDocument, win=doc.defaultView!;
  const label=doc.createElement('p'); label.setAttribute('role','status');
  label.textContent='2D fallback — sampled dice, no physical simulation';
  glass.append(label);
  const button=doc.createElement('button');button.type='button';button.textContent='Roll dice (2D fallback)';zone.append(button);
  zone.style.cssText='position:absolute;left:10%;top:65%;width:80%;height:25%;touch-action:none';
  const display=doc.createElement('p');display.style.cssText='font-size:48px;text-align:center;color:white';glass.append(display);
  const dice=[new Group(),new Group()] as const;
  let config:FreeDiceSettings=options, mode:Mode=options.mode, authorized=mode==='standalone';
  let disposed=false,closed=true,phase:PlaybackFrame['phase']='closed',result:RollResult|null=null;
  let sequence=0,elapsed=0,frameId=0,last:number|undefined,unlock=()=>{};
  const prefix=`fallback-${globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)}`;
  const setFaces=(values:readonly number[])=>dice.forEach((die,i)=>{
    const normal=D6_FACES.find(face=>face.value===values[i])!.normal;
    die.position.set(i===0?-.012:.012,config.diceSizeMm/2000,0);
    die.quaternion.setFromUnitVectors(new Vector3(...normal),new Vector3(0,1,0));
  });
  const paint=()=>{display.textContent=dice.map(die=>String.fromCodePoint(0x267f+(upwardFace(die.quaternion)??1))).join('  ');button.disabled=closed||mode==='spectator'||!authorized||phase!=='ready';};
  const presentation=createResultPresentation(resultPanel,()=>notify({type:'continue'}),undefined,()=>config);
  const audio=createCollisionAudio(),haptics=createVibrationFeedback();
  const snapshot=():PlaybackFrame=>({phase,rollId:result?.id??null,dice:dice.map(die=>({position:{x:die.position.x,y:die.position.y,z:die.position.z},rotation:{x:die.quaternion.x,y:die.quaternion.y,z:die.quaternion.z,w:die.quaternion.w}})) as unknown as PlaybackFrame['dice'],
    camera:{position:{x:0,y:.3,z:0},rotation:{x:-Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2},aspect:1,fov:45,near:.001,far:10},stage:{x:0,y:0,z:0},area:DEFAULT_AREA,settings:replicaSettings(config),result:['settling','result'].includes(phase)?result:null,resultElapsedMs:presentation.elapsedMs,impacts:[]});
  const roll=()=>{
    if(disposed||closed||mode==='spectator'||!authorized||!['ready','dragging','charging'].includes(phase))return;
    try {
      const values=Object.freeze([sampleD6(),sampleD6()] as [number,number]);
      result=Object.freeze({id:`${prefix}-${++sequence}`,values,total:values[0]+values[1]});
      phase='rolling';elapsed=0;notify({type:'rollStart'});paint();
    } catch(cause){phase='error';notify({type:'error',error:cause instanceof Error?cause:new Error(String(cause))});paint();}
  };
  const gesture=createSwipeGesture({begin(){phase='dragging';notify({type:'dragStart'});},drag(value){phase=value.mode==='slingshot'?'charging':'dragging';},release:roll,cancel(){phase='ready';gesture.finishReturn();notify({type:'dragCancel'});paint();}});
  const binding=bindPointerSwipe(zone,gesture,{bounds:()=>zone.getBoundingClientRect(),map:(x,y)=>({x:x/1000,z:y/1000}),enabled:()=>!disposed&&!closed&&mode!=='spectator'&&authorized&&phase==='ready'});
  button.addEventListener('click',roll);
  const tick=(now:number)=>{
    if(disposed||closed)return;
    const seconds=last===undefined?0:Math.max(0,Math.min(.1,(now-last)/1000));last=now;
    if(mode==='spectator')notify({type:'tick',seconds});
    else {
      elapsed+=seconds*1000;
      if(phase==='rolling'&&elapsed>=300&&result){setFaces(result.values);phase='settling';elapsed=0;notify({type:'settle',value:result});}
      else if(phase==='settling'&&elapsed>=config.transitionMs&&result){phase='result';presentation.show(result);notify({type:'result',value:result});}
      presentation.advance(seconds*1000);paint();
      if(mode==='controller'&&authorized)notify({type:'frame',seconds,frame:snapshot()});
    }
    if(!disposed&&!closed)frameId=win.requestAnimationFrame(tick);
  };
  const stop=()=>{win.cancelAnimationFrame(frameId);last=undefined;};
  const reset=()=>{binding.cancel();gesture.reset();phase=closed?'closed':'ready';result=null;elapsed=0;presentation.reset();paint();};
  setFaces([1,1]);paint();
  notify({type:'runtimeMode',value:{mode:'fallback',reason}});
  return {
    snapshot,applyRemote(frame){
      if(disposed||mode!=='spectator')return;
      phase=frame.phase;result=frame.result;
      frame.dice.forEach((pose,i)=>{dice[i]!.position.copy(pose.position);dice[i]!.quaternion.copy(pose.rotation);});
      label.textContent=frame.rollId?.startsWith('fallback-')?'2D fallback — authoritative sampled result':'2D viewer — authoritative physical roll';
      if(frame.phase==='result'&&frame.result){presentation.show(frame.result);presentation.seek(frame.resultElapsedMs);}
      else presentation.reset();paint();
    },
    async changeMode(next,canControl){mode=next;authorized=next==='standalone'||canControl;reset();},
    activateAudio:()=>Promise.resolve(false),canConfigure:()=>closed||['ready','error'].includes(phase),
    restoreFaces(values){if(values&&!['rolling','settling'].includes(phase)){setFaces(values);paint();}},
    open(){if(disposed||!closed)return;closed=false;phase='ready';glass.hidden=false;unlock=lockPageScroll(glass,[]);last=undefined;frameId=win.requestAnimationFrame(tick);paint();},
    close(){if(disposed||closed)return;binding.cancel();closed=true;reset();glass.hidden=true;unlock();stop();},
    reset,configure(next){config=next;button.textContent='Roll dice (2D fallback)';reset();},
    dispose(){if(disposed)return;disposed=true;stop();unlock();binding.dispose();gesture.dispose();presentation.dispose();button.removeEventListener('click',roll);audio.dispose();haptics.dispose();dom.dispose();},
    debug:{audio,haptics,dice,idle:()=>!disposed&&!closed&&phase==='ready',inspect(){},roll,start(){},stop,allowScroll(){},setBusy(){},async replacePhysics(next){next.dispose();return false;}},
  };
}
