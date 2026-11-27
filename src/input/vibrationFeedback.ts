/** Optional, bounded haptics; absence or rejection is harmless. */
export function createVibrationFeedback(vibrate:(milliseconds:number)=>boolean=ms=>typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'?navigator.vibrate(ms):false,
  clock:()=>number=()=>performance.now()) {
  let enabled=false,disposed=false,last=-Infinity,chargeLevel=0;
  const pulse=(duration:number,spacing:number)=>{
    const now=clock();if(!enabled||disposed||now-last<spacing)return;
    try{vibrate(duration);last=now;}catch{/* Optional platform feature. */}
  };
  return {
    setEnabled(value:boolean){enabled=value;if(!value){try{vibrate(0);}catch{/* Optional. */}}},
    charge(value:number){if(!Number.isFinite(value))return;const level=Math.min(4,Math.floor(Math.max(0,value)*4));if(level>chargeLevel)pulse(5+level*2,100);chargeLevel=level;},
    impact(impulse:number){if(Number.isFinite(impulse)&&impulse>=.0005)pulse(Math.round(8+12*Math.min(1,impulse/.003)),100);},
    cancel(){chargeLevel=0;try{vibrate(0);}catch{/* Optional. */}},
    dispose(){if(disposed)return;disposed=true;try{vibrate(0);}catch{/* Optional. */}},
  };
}
