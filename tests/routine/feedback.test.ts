import { expect,test,vi } from 'vitest';
import { createCollisionAudio } from '../../src/audio/collisionAudio';
import { createVibrationFeedback } from '../../src/input/vibrationFeedback';
import { createPhysics,PHYSICS } from '../../src/physics/createPhysics';
function audioFixture() {
  const param=()=>({value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()});
  const gains:{gain:ReturnType<typeof param>}[]=[];
  const oscillators:{frequency:ReturnType<typeof param>;onended:(()=>void)|null;stop:ReturnType<typeof vi.fn>}[]=[];
  const filters:{frequency:ReturnType<typeof param>;type:string}[]=[];
  const connect=()=>({connect:vi.fn(),disconnect:vi.fn()});
  const context={state:'suspended',currentTime:0,sampleRate:8000,destination:{},
    createGain(){const node={...connect(),gain:param()};gains.push(node);return node;},
    createBuffer:()=>({getChannelData:()=>new Float32Array(640)}),
    createOscillator(){const node={...connect(),frequency:param(),onended:null,type:'sine',start:vi.fn(),stop:vi.fn()};oscillators.push(node);return node;},
    createBufferSource:()=>({...connect(),buffer:null,start:vi.fn(),stop:vi.fn()}),
    createBiquadFilter(){const node={...connect(),frequency:param(),Q:param(),type:''};filters.push(node);return node;},
    resume:vi.fn(()=>{context.state='running';return Promise.resolve();}),close:vi.fn(()=>Promise.resolve()),
  };
  const factory=vi.fn(()=>context as unknown as AudioContext);
  return {context,gains,oscillators,filters,factory,audio:createCollisionAudio(factory)};
}
const impact={kind:'table' as const,impulse:.002,pair:'floor'};

test('procedural audio is lazy, impact-scaled, differentiated and bounded',()=>{
  const f=audioFixture();f.audio.impact(impact);expect(f.factory).not.toHaveBeenCalled();
  f.audio.activate();f.audio.impact({...impact,impulse:.0002});
  expect(f.oscillators).toHaveLength(1);const quiet=f.gains[1]!.gain.linearRampToValueAtTime.mock.calls[0]![0];
  f.context.currentTime=.04;f.audio.impact({...impact,kind:'dice'});
  const loud=f.gains[2]!.gain.linearRampToValueAtTime.mock.calls[0]![0];expect(loud).toBeGreaterThan(quiet);
  expect(f.gains[2]!.gain.setValueAtTime).toHaveBeenCalledWith(0,.04);
  expect(loud).toBeLessThan(.1);
  expect(f.filters.map(filter=>[filter.type,filter.frequency.value])).toEqual([['lowpass',1150],['lowpass',1550]]);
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
  const {panel,sound,vibration,volume,dice,glass}=feedbackPanel();
  const f=audioFixture(),vibrate=vi.fn((ms:number)=>ms>=0),h=createVibrationFeedback(vibrate);
  const hapticSetting=vi.spyOn(h,'setEnabled');
  const binding=bindFeedbackControls(panel as unknown as HTMLElement,f.audio,h);
  expect(hapticSetting).toHaveBeenCalledExactlyOnceWith(false);
  sound.checked=false;sound.dispatchEvent(new Event('change'));expect(hapticSetting).toHaveBeenCalledTimes(1);
  vibration.checked=true;vibration.dispatchEvent(new Event('change'));expect(hapticSetting).toHaveBeenLastCalledWith(true);
  binding.dispose();vibration.checked=false;vibration.dispatchEvent(new Event('change'));expect(hapticSetting).toHaveBeenCalledTimes(2);
  expect(sound.disabled).toBe(true);expect(dice.disabled).toBe(true);expect(glass.disabled).toBe(true);
  volume.valueAsNumber=1;volume.dispatchEvent(new Event('input'));
  expect(dice.disabled).toBe(true);f.audio.dispose();h.dispose();
});


function feedbackPanel() {
  class Control extends EventTarget { checked=false; disabled=false; hidden=true; valueAsNumber=.45; }
  const sound=new Control(),vibration=new Control(),volume=new Control();
  const limitation=new Control(),dice=new Control(),glass=new Control();
  sound.checked=true;
  const controls = new Map([
    ['[data-sound]',sound],['[data-vibration]',vibration],['[data-volume]',volume],
    ['[data-vibration-limitation]',limitation],['[data-preview-dice]',dice],['[data-preview-glass]',glass],
  ]);
  const panel=Object.assign(new EventTarget(),{querySelector:(selector:string)=>controls.get(selector)}) as unknown as HTMLElement;
  return {panel,sound,vibration,volume,limitation,dice,glass};
}

test('demo preview buttons select the matching voice and respect sound, volume and disposal', async () => {
  const {bindFeedbackControls}=await import('../../demo/feedbackControls');
  const {panel,sound,volume,dice,glass}=feedbackPanel();
  const f=audioFixture(), h=createVibrationFeedback(()=>true);
  const preview=vi.spyOn(f.audio,'preview');
  const binding=bindFeedbackControls(panel,f.audio,h);
  try {
    expect(dice.disabled).toBe(false);
    dice.dispatchEvent(new Event('click'));
    expect(f.context.resume).toHaveBeenCalledOnce();
    await Promise.resolve();
    await Promise.resolve();
    glass.dispatchEvent(new Event('click'));
    expect(preview.mock.calls).toEqual([['dice'],['table']]);
    volume.valueAsNumber=0;
    volume.dispatchEvent(new Event('input'));
    expect(dice.disabled).toBe(true);
    expect(glass.disabled).toBe(true);
    volume.valueAsNumber=.45;
    volume.dispatchEvent(new Event('input'));
    sound.checked=false;
    sound.dispatchEvent(new Event('change'));
    expect(dice.disabled).toBe(true);
    binding.dispose();
    glass.dispatchEvent(new Event('click'));
    expect(preview).toHaveBeenCalledTimes(2);
  } finally { binding.dispose(); f.audio.dispose(); h.dispose(); }
});

test('preview uses the impact synth after resume and cannot play after a pending request is cancelled', async () => {
  const f=audioFixture();
  let finish!: () => void;
  f.context.resume.mockImplementationOnce(()=>new Promise<void>(resolve=>{
    finish=()=>{f.context.state='running';resolve();};
  }));
  const pending=f.audio.preview('dice');
  expect(f.context.resume).toHaveBeenCalledOnce();
  f.audio.silence();
  finish();
  await pending;
  expect(f.oscillators).toHaveLength(0);
  await f.audio.preview('table');
  expect(f.oscillators).toHaveLength(1);
  expect(f.filters[0]!.frequency.value).toBe(1150);
  f.audio.dispose();
});

test('missing vibration API disables the demo control and leaves sound usable', async () => {
  const {bindFeedbackControls}=await import('../../demo/feedbackControls');
  vi.stubGlobal('navigator',{});
  try {
    const h=createVibrationFeedback();
    const {panel,vibration,limitation,dice}=feedbackPanel();
    const f=audioFixture();
    vibration.checked=true;
    const binding=bindFeedbackControls(panel,f.audio,h);
    try {
      expect(h.supported).toBe(false);
      expect(vibration.disabled).toBe(true);
      expect(vibration.checked).toBe(false);
      expect(limitation.hidden).toBe(false);
      expect(dice.disabled).toBe(false);
      vibration.checked=true;
      vibration.dispatchEvent(new Event('change'));
      expect(vibration.checked).toBe(false);
      expect(()=>{h.charge(1);h.impact(.003);h.cancel();}).not.toThrow();
    } finally { binding.dispose(); f.audio.dispose(); h.dispose(); }
  } finally {vi.unstubAllGlobals();}
});

test('native vibration capability detection keeps the browser receiver', () => {
  const vibrate=vi.fn(function (this: object, ms: number) {return this===platform && ms>0;});
  const platform={vibrate};
  vi.stubGlobal('navigator',platform);
  try {
    const h=createVibrationFeedback();
    expect(h.supported).toBe(true);
    expect(vibrate).not.toHaveBeenCalled();
    h.setEnabled(true); h.impact(.003);
    expect(vibrate).toHaveBeenCalledExactlyOnceWith(20);
    expect(vibrate.mock.contexts[0]).toBe(platform);
    h.dispose();
  } finally {vi.unstubAllGlobals();}
});
