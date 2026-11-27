import { expect,test,vi } from 'vitest';
import { createCollisionAudio } from '../../src/audio/collisionAudio';
import { createVibrationFeedback } from '../../src/input/vibrationFeedback';
import { createPhysics,PHYSICS } from '../../src/physics/createPhysics';
function audioFixture() {
  const param=()=>({value:0,setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()});
  const gains:{gain:ReturnType<typeof param>}[]=[];
  const oscillators:{frequency:ReturnType<typeof param>;onended:(()=>void)|null;stop:ReturnType<typeof vi.fn>}[]=[];
  const connect=()=>({connect:vi.fn(),disconnect:vi.fn()});
  const context={state:'suspended',currentTime:0,sampleRate:8000,destination:{},
    createGain(){const node={...connect(),gain:param()};gains.push(node);return node;},
    createBuffer:()=>({getChannelData:()=>new Float32Array(640)}),
    createOscillator(){const node={...connect(),frequency:param(),onended:null,type:'sine',start:vi.fn(),stop:vi.fn()};oscillators.push(node);return node;},
    createBufferSource:()=>({...connect(),buffer:null,start:vi.fn(),stop:vi.fn()}),
    createBiquadFilter:()=>({...connect(),frequency:param(),Q:param(),type:''}),
    resume:vi.fn(()=>{context.state='running';return Promise.resolve();}),close:vi.fn(()=>Promise.resolve()),
  };
  const factory=vi.fn(()=>context as unknown as AudioContext);
  return {context,gains,oscillators,factory,audio:createCollisionAudio(factory)};
}
const impact={kind:'table' as const,impulse:.002,pair:'floor'};

test('procedural audio is lazy, impact-scaled, differentiated and bounded',()=>{
  const f=audioFixture();f.audio.impact(impact);expect(f.factory).not.toHaveBeenCalled();
  f.audio.activate();f.audio.impact({...impact,impulse:.0002});
  expect(f.oscillators).toHaveLength(1);const quiet=f.gains[1]!.gain.setValueAtTime.mock.calls[0]![0];
  f.context.currentTime=.04;f.audio.impact({...impact,kind:'dice'});
  const loud=f.gains[2]!.gain.setValueAtTime.mock.calls[0]![0];expect(loud).toBeGreaterThan(quiet);
  expect(f.oscillators[1]!.frequency.setValueAtTime.mock.calls[0]![0]).toBeGreaterThan(f.oscillators[0]!.frequency.setValueAtTime.mock.calls[0]![0]);
  f.audio.impact(impact);expect(f.oscillators).toHaveLength(2);
  for(let i=2;i<7;i++){f.context.currentTime=i*.04;f.audio.impact(impact);}
  expect(f.oscillators).toHaveLength(4);
  f.audio.setEnabled(false);expect(f.oscillators[0]!.stop).toHaveBeenCalled();
  f.audio.dispose();f.audio.dispose();expect(f.context.close).toHaveBeenCalledTimes(1);
});

test('unsupported, blocked and muted audio is harmless',()=>{
  const unsupported=createCollisionAudio(()=>{throw new Error('Unavailable');});
  expect(()=>{unsupported.activate();unsupported.impact(impact);unsupported.dispose();}).not.toThrow();
  const f=audioFixture();f.audio.setEnabled(false);f.audio.activate();expect(f.factory).not.toHaveBeenCalled();
  f.audio.setEnabled(true);f.audio.activate();f.context.state='suspended';f.audio.impact(impact);expect(f.oscillators).toHaveLength(0);
  f.context.state='running';f.audio.setVolume(0);f.audio.impact(impact);expect(f.oscillators).toHaveLength(0);f.audio.dispose();
});

test('vibration is opt-in, throttled, charge-stepped and failure-isolated',()=>{
  let now=0;const vibrate=vi.fn((ms:number)=>ms>=0),h=createVibrationFeedback(vibrate,()=>now);
  h.charge(1);h.impact(.003);expect(vibrate).not.toHaveBeenCalled();
  h.cancel();h.setEnabled(true);h.charge(.3);h.charge(.3);expect(vibrate.mock.calls.filter(c=>c[0]>0)).toHaveLength(1);
  now=150;h.charge(.8);h.impact(.003);expect(vibrate.mock.calls.filter(c=>c[0]>0)).toHaveLength(2);
  now=300;h.impact(.003);expect(vibrate.mock.calls.at(-1)![0]).toBeLessThanOrEqual(20);
  h.dispose();now=600;h.impact(.003);expect(vibrate.mock.calls.at(-1)![0]).toBe(0);
  const absent=createVibrationFeedback(()=>{throw new Error('No vibration');});expect(()=>{absent.setEnabled(true);absent.charge(1);absent.impact(.003);absent.dispose();}).not.toThrow();
});

test('real Rapier reports classified fresh impacts and drains feedback without stale reset events',async()=>{
  const result=await createPhysics();if(!result.ok)throw result.error;
  const p=result.physics;const kinds=new Set<string>();
  try {
    p.launch([{linear:{x:.001,y:0,z:0},angular:{x:0,y:0,z:0}},{linear:{x:-.001,y:0,z:0},angular:{x:0,y:0,z:0}}]);
    for(let i=0;i<600;i++){p.advance(PHYSICS.timestep);const batch=p.drainImpacts();if(i>480)expect(batch).toHaveLength(0);for(const e of batch){expect(e.impulse).toBeGreaterThan(0);kinds.add(e.kind);}}
    expect(kinds.has('dice')).toBe(true);expect(kinds.has('table')).toBe(true);
    expect(p.drainImpacts()).toEqual([]);p.reset();expect(p.drainImpacts()).toEqual([]);
  } finally {p.dispose();}
});

test('blocked audio activation can retry on a later user gesture',async()=>{
  const f=audioFixture();f.context.resume.mockImplementationOnce(()=>Promise.reject(new Error('NotAllowed')));
  f.audio.activate();await Promise.resolve();f.audio.impact(impact);expect(f.oscillators).toHaveLength(0);
  f.audio.activate();f.audio.impact(impact);expect(f.factory).toHaveBeenCalledTimes(1);expect(f.oscillators).toHaveLength(1);f.audio.dispose();
});

test('sound and vibration controls are independent and remove all callbacks',async()=>{
  const {bindFeedbackControls}=await import('../../demo/feedbackControls');
  class Input extends EventTarget {checked=false;disabled=false;valueAsNumber=.45;}
  const sound=new Input(),vibration=new Input(),volume=new Input();sound.checked=true;
  const panel=Object.assign(new EventTarget(),{querySelector:(s:string)=>s==='[data-sound]'?sound:s==='[data-vibration]'?vibration:volume});
  const f=audioFixture(),vibrate=vi.fn((ms:number)=>ms>=0),h=createVibrationFeedback(vibrate);
  const hapticSetting=vi.spyOn(h,'setEnabled');
  const binding=bindFeedbackControls(panel as unknown as HTMLElement,f.audio,h);
  expect(hapticSetting).toHaveBeenCalledExactlyOnceWith(false);
  sound.checked=false;sound.dispatchEvent(new Event('change'));expect(hapticSetting).toHaveBeenCalledTimes(1);
  vibration.checked=true;vibration.dispatchEvent(new Event('change'));expect(hapticSetting).toHaveBeenLastCalledWith(true);
  binding.dispose();vibration.checked=false;vibration.dispatchEvent(new Event('change'));expect(hapticSetting).toHaveBeenCalledTimes(2);
  expect(sound.disabled).toBe(true);f.audio.dispose();h.dispose();
});
