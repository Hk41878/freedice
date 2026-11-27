import type { FreeDiceAPI } from '../../../src/core/runtimeTypes';
export const VIEWPORTS=[{name:'mobile-portrait',width:388,height:842},{name:'mobile-landscape',width:598,height:388},{name:'desktop-overlay',width:598,height:798}] as const;
export type Scenario={viewport:number;mode:number;direction:number;strength:number};
/** Real Pointer Events are delivered to the real binding. Renderer and DOM layout only are doubles. */
export function performGesture(dice:FreeDiceAPI,zone:EventTarget,scenario:Scenario,startTime:number,tick:(time:number)=>void) {
 const viewport=VIEWPORTS[scenario.viewport]!;
 const frames=scenario.mode===0?[40,20,10][scenario.strength]!:[32,24,16][scenario.strength]!;
 const travel=scenario.mode===0?Math.max(40,viewport.height*.15)*1.08:[24,40,60][scenario.strength]!;
 const x=viewport.width/2,y=viewport.height*.82;
 const dispatch=(type:string,px:number,py:number,time:number)=>{
  const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:scenario.viewport===2?'mouse':'touch',pointerId:1,clientX:px,clientY:py});Object.defineProperty(event,'timeStamp',{value:time});zone.dispatchEvent(event);
 };
 dispatch('pointerdown',x,y,startTime);
 for(let i=1;i<=frames&&dice.state!=='rolling';i++){
  const t=i/frames,time=startTime+i*1000/120;
  dispatch('pointermove',x+scenario.direction*travel*.3*t,y+(scenario.mode?1:-1)*travel*t,time);
  tick(time);
 }
 const endTime=startTime+frames*1000/120;
 dispatch('pointerup',x+scenario.direction*travel*.3,y+(scenario.mode?1:-1)*travel,endTime);
 return endTime;
}
