import type {FreeDiceAPI} from '../../../src/core/runtimeTypes';
import {VIEWPORTS} from './runtimeHarness';
export function prototypeGesture(dice:FreeDiceAPI,zone:EventTarget,s:{viewport:number;mode:number;direction:number;strength:number;duration:number;hz?:number},start:number,tick:(time:number)=>void,beforeDown:()=>void=()=>{},afterDown:()=>void=()=>{}){
 const dt=1000/(s.hz??120),dims=VIEWPORTS[s.viewport]!,frames=Math.round(s.duration/dt),travel=s.mode?[24,40,60][s.strength]!:Math.max(40,dims.height*.15)*[.35,.7,1.08][s.strength]!;
 const dispatch=(type:string,i:number)=>{const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:s.viewport===2?'mouse':'touch',pointerId:1,clientX:dims.width/2+s.direction*travel*.3*i/frames,clientY:dims.height*.82+(s.mode?1:-1)*travel*i/frames});Object.defineProperty(event,'timeStamp',{value:start+i*dt});zone.dispatchEvent(event);};
 beforeDown();dispatch('pointerdown',0);afterDown();
 let i=1;for(;i<=frames&&dice.state!=='rolling';i++){dispatch('pointermove',i);tick(start+i*dt);}dispatch('pointerup',Math.min(frames,i));return Math.min(frames,i)*dt;
}
