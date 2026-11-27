import {test,expect,vi,afterEach} from 'vitest';
import {createSwipeGesture} from '../../src/input/swipeGesture';
import {bindKeyboardSwipe} from '../../src/input/bindKeyboardSwipe';
afterEach(()=>vi.useRealTimers());
function setup(enabled=true){vi.useFakeTimers();const win=new EventTarget(),doc=Object.assign(new EventTarget(),{defaultView:win,hidden:false});
 const overlay=Object.assign(new EventTarget(),{ownerDocument:doc}) as unknown as HTMLElement;
 const cb={begin:vi.fn(),drag:vi.fn(),release:vi.fn(),cancel:vi.fn()},gesture=createSwipeGesture(cb),close=vi.fn();
 const binding=bindKeyboardSwipe(overlay,gesture,{bounds:()=>({x:0,y:0,width:388,height:842}) as DOMRect,map:(x,y)=>({x:x/100,z:y/100}),enabled:()=>enabled,close});
 const key=(type:string,name:string)=>overlay.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{key:name,shiftKey:false}));
 return {win,doc,overlay,cb,gesture,binding,key,close};}
test('forward, diagonal and automatic boundary release are exactly once',()=>{const f=setup();try{
 f.key('keydown','ArrowLeft');vi.advanceTimersByTime(64);expect(f.cb.release).not.toHaveBeenCalled();
 f.key('keydown','ArrowUp');vi.advanceTimersByTime(850);expect(f.cb.release).toHaveBeenCalledTimes(1);expect(f.cb.release.mock.calls[0]![0].mode).toBe('swipe');expect(f.cb.release.mock.calls[0]![0].offset.x).toBeLessThan(0);
 f.key('keyup','ArrowUp');f.key('keydown','ArrowUp');expect(f.cb.release).toHaveBeenCalledTimes(1);
}finally{f.binding.dispose();}});
test('held diagonal slingshot charges and launches on key release',()=>{const f=setup();try{f.key('keydown','ArrowDown');f.key('keydown','ArrowRight');vi.advanceTimersByTime(400);
 expect(f.cb.drag.mock.calls.some(([v])=>v.mode==='slingshot'&&v.charge>0)).toBe(true);f.key('keyup','ArrowDown');
 expect(f.cb.release).toHaveBeenCalledTimes(1);expect(f.cb.release.mock.calls[0]![0].offset.x).toBeGreaterThan(0);expect(f.cb.release.mock.calls[0]![0].mode).toBe('slingshot');
}finally{f.binding.dispose();}});
test('tap, blur, visibility, pointer conflict and disabled mode recover safely',()=>{const f=setup();try{f.key('keydown','ArrowDown');f.key('keyup','ArrowDown');expect(f.cb.release).not.toHaveBeenCalled();expect(f.cb.cancel).toHaveBeenCalledTimes(1);f.gesture.finishReturn();
 f.key('keydown','ArrowDown');f.win.dispatchEvent(new Event('blur'));expect(f.cb.cancel).toHaveBeenCalledTimes(2);f.gesture.finishReturn();
 f.gesture.begin(7,{x:0,y:0,time:0,world:{x:0,z:0}},842);f.key('keydown','ArrowUp');expect(f.cb.begin).toHaveBeenCalledTimes(3);f.gesture.cancel(7);f.gesture.finishReturn();
 f.doc.hidden=true;f.key('keydown','ArrowDown');f.doc.dispatchEvent(new Event('visibilitychange'));expect(f.cb.release).not.toHaveBeenCalled();
}finally{f.binding.dispose();}});
test('accessible roll action uses gesture and disposal removes listeners',()=>{const f=setup();try{f.binding.roll();vi.advanceTimersByTime(700);expect(f.cb.release).toHaveBeenCalledTimes(1);f.key('keydown','Escape');expect(f.close).toHaveBeenCalledTimes(1);}finally{f.binding.dispose();}f.key('keydown','Escape');expect(f.close).toHaveBeenCalledTimes(1);
 const disabled=setup(false);try{disabled.key('keydown','ArrowUp');disabled.binding.roll();vi.advanceTimersByTime(700);expect(disabled.cb.begin).not.toHaveBeenCalled();}finally{disabled.binding.dispose();}});
