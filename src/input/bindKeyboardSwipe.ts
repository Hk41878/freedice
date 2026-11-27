import type {SwipeGesture,Point} from './swipeGesture';

/** Keyboard adapter for the same gesture state machine used by pointers. */
export function bindKeyboardSwipe(overlay:HTMLElement, gesture:SwipeGesture, options:{
  bounds():DOMRect; map(x:number,y:number):Point|null; enabled():boolean; close():void;
}) {
  const win=overlay.ownerDocument.defaultView!;
  const keys=new Set<string>();let active=false,mode:'swipe'|'slingshot'|undefined;
  let start=0,steps=0,x=0,y=0,distance=0,lateral=0,timer:ReturnType<typeof setInterval>|undefined;
  const id=-712;
  const stopTimer=()=>{if(timer!==undefined)clearInterval(timer);timer=undefined;};
  const sample=(time:number)=>{const world=options.map(x+lateral,y+(mode==='slingshot'?distance:-distance));return world?{x:x+lateral,y:y+(mode==='slingshot'?distance:-distance),time,world}:null;};
  const cancel=()=>{stopTimer();keys.clear();if(active)gesture.cancel(id);active=false;mode=undefined;distance=0;lateral=0;};
  const begin=(next:'swipe'|'slingshot'|undefined)=>{
    if(active||!options.enabled()||gesture.state!=='ready')return false;
    const b=options.bounds();x=b.x+b.width/2;y=b.y+b.height*.82;start=performance.now();steps=0;mode=next;
    const point=options.map(x,y);if(!point||!gesture.begin(id,{x,y,time:start,world:point},b.height))return false;
    active=true;timer=setInterval(step,16);return true;
  };
  const step=()=>{
    if(!active)return;
    if(!options.enabled()||!['dragging','charging'].includes(gesture.state)){cancel();return;}
    if(keys.has('ArrowLeft')!==keys.has('ArrowRight'))lateral=Math.max(-64,Math.min(64,lateral+(keys.has('ArrowLeft')?-3:3)));
    if(mode==='swipe')distance=Math.min(Math.max(40,options.bounds().height*.15)+8,distance+3);
    if(mode==='slingshot')distance=Math.min(64,distance+2);
    steps++;const point=sample(start+steps*16);if(!point){cancel();return;}
    gesture.move(id,point);
    if(gesture.state==='released'){stopTimer();active=false;keys.clear();}
  };
  const keydown=(event:KeyboardEvent)=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape'].includes(event.key))return;
    if(event.key==='Escape'){if(active)cancel();else options.close();event.preventDefault();return;}
    if(!options.enabled())return;
    event.preventDefault();if(keys.has(event.key))return;keys.add(event.key);
    if(!active)begin(event.key==='ArrowUp'?'swipe':event.key==='ArrowDown'?'slingshot':undefined);
    else if(event.key==='ArrowUp'&&mode===undefined)mode='swipe';
    else if(event.key==='ArrowDown'&&mode===undefined)mode='slingshot';
    step();
  };
  const keyup=(event:KeyboardEvent)=>{
    if(!keys.delete(event.key))return;event.preventDefault();
    if((event.key==='ArrowDown'&&mode==='slingshot')||(event.key==='ArrowUp'&&mode==='swipe')){
      // A brief key press remains a tap; a held key uses the existing distance/time gate.
      step();gesture.end(id);stopTimer();active=false;keys.clear();mode=undefined;
    }else if(!keys.size&&mode===undefined)cancel();
  };
  const visibility=()=>{if(overlay.ownerDocument.hidden)cancel();};
  overlay.addEventListener('keydown',keydown);overlay.addEventListener('keyup',keyup);
  win.addEventListener('blur',cancel);win.addEventListener('resize',cancel);
  overlay.ownerDocument.addEventListener('visibilitychange',visibility);
  return {cancel,roll(){if(begin('swipe'))keys.add('ArrowUp');},dispose(){cancel();overlay.removeEventListener('keydown',keydown);overlay.removeEventListener('keyup',keyup);win.removeEventListener('blur',cancel);win.removeEventListener('resize',cancel);overlay.ownerDocument.removeEventListener('visibilitychange',visibility);}};
}
