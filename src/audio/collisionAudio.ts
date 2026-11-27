export type Impact = {kind:'dice'|'table';impulse:number;pair:string};
/** Procedural, per-instance audio; never owns physics state or outcomes. */
export function createCollisionAudio(makeContext:()=>AudioContext = ()=>new AudioContext()) {
  let context:AudioContext|undefined, master:GainNode|undefined, noise:AudioBuffer|undefined;
  let enabled=true, disposed=false, volume=.45, last=-Infinity;
  const voices=new Set<{stop():void}>();
  const silence=()=>{for(const voice of [...voices]){try{voice.stop();}catch{/* Always continue silencing other voices. */}}voices.clear();};
  const activate=()=>{
    if(disposed||!enabled)return;
    try {
      context??=makeContext();
      if(!master){master=context.createGain();master.gain.value=volume;master.connect(context.destination);}
      if(!noise){noise=context.createBuffer(1,Math.ceil(context.sampleRate*.08),context.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
      void context.resume().catch(()=>{});
    }catch{ /* Unsupported or blocked feedback never affects rolling. */ }
  };
  return {
    activate,
    setEnabled(value:boolean){enabled=value;if(!value)silence();},
    setVolume(value:number){if(Number.isFinite(value)){volume=Math.max(0,Math.min(1,value));if(master)master.gain.value=volume;}},
    impact(impact:Impact){
      if(disposed||!enabled||volume===0||!context||!master||context.state!=='running'||!Number.isFinite(impact.impulse)||impact.impulse<.00008)return;
      const now=context.currentTime;if(now-last<.035||voices.size>=4)return;
      let cleanup:(()=>void)|undefined;
      try {
        const strength=Math.min(1,impact.impulse/.003), duration=impact.kind==='dice'?.045:.075;
        const oscillator=context.createOscillator(), gain=context.createGain(), source=context.createBufferSource(), filter=context.createBiquadFilter();
        source.buffer=noise!;filter.type='bandpass';filter.frequency.value=impact.kind==='dice'?3200:1800;filter.Q.value=.7;source.connect(filter);filter.connect(gain);
        oscillator.type=impact.kind==='dice'?'triangle':'sine';
        oscillator.frequency.setValueAtTime((impact.kind==='dice'?1500:520)*(1+(Math.random()-.5)*.12),now);
        oscillator.frequency.exponentialRampToValueAtTime(impact.kind==='dice'?620:140,now+duration);
        gain.gain.setValueAtTime(.015+.20*Math.sqrt(strength),now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
        oscillator.connect(gain);gain.connect(master);
        let ended=false;
        const voice={stop(){if(ended)return;ended=true;try{oscillator.stop();}catch{/* Already ended. */}try{source.stop();}catch{/* Already ended. */}oscillator.disconnect();source.disconnect();filter.disconnect();gain.disconnect();voices.delete(voice);}};
        cleanup=()=>voice.stop();voices.add(voice);oscillator.onended=()=>voice.stop();oscillator.start(now);source.start(now);oscillator.stop(now+duration);source.stop(now+duration);last=now;
      }catch{cleanup?.();/* Audio errors are isolated from the roll. */}
    },
    silence,
    dispose(){if(disposed)return;disposed=true;silence();try{master?.disconnect();void context?.close().catch(()=>{});}catch{/* Unsupported close. */}},
  };
}
