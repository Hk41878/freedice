import { setMaxListeners } from 'node:events';
import { afterEach, expect, test, vi } from 'vitest';
import { FreeDice } from '../../src/index';
import { upwardFace } from '../../src/results/upwardFace';
import { internalRuntime, internalEvents } from '../../src/core/controller';

const faults = vi.hoisted(() => ({ view: false, physics: false, physicsCalls: 0, invalidSnapshots: false, gate: undefined as Promise<void> | undefined }));
vi.mock('../../src/physics/createPhysics', async importOriginal => {
  const actual = await importOriginal<typeof import('../../src/physics/createPhysics')>();
  return { ...actual, createPhysics: async (...args: Parameters<typeof actual.createPhysics>) => {
    faults.physicsCalls++; await faults.gate;
    if (faults.physics) return { ok: false as const, error: new Error('WASM initialization failed') };
    const created=await actual.createPhysics(...args);
    if(created.ok){const snapshot=created.physics.snapshot.bind(created.physics),recover=created.physics.recover.bind(created.physics);
      vi.spyOn(created.physics,'snapshot').mockImplementation(()=>faults.invalidSnapshots?snapshot().map(state=>({...state,position:{x:0,y:.008,z:0},rotation:{x:Math.sin(Math.PI/8),y:0,z:0,w:Math.cos(Math.PI/8)},linearVelocity:{x:0,y:0,z:0},angularVelocity:{x:0,y:0,z:0},sleeping:true})):snapshot());
      vi.spyOn(created.physics,'recover').mockImplementation((...values)=>{faults.invalidSnapshots=false;return recover(...values);});
    }
    return created;
  } };
});
const renderers = vi.hoisted(() => [] as { loop: ((time: number) => void) | null; disposed: boolean; node: HTMLElement }[]);
vi.mock('../../src/rendering/createView', async importOriginal => {
  const actual = await importOriginal<typeof import('../../src/rendering/createView')>();
  return { ...actual, createView: (container: HTMLElement) => actual.createView(container, () => {
    if (faults.view) throw new Error('WebGL unavailable');
    const renderer = { loop: null as ((time: number) => void) | null, disposed: false, node: container.ownerDocument.createElement('canvas') };
    renderers.push(renderer);
    return { domElement: renderer.node, setSize() {}, setPixelRatio() {}, render() {},
      setAnimationLoop(loop: XRFrameRequestCallback | null) { renderer.loop = loop ? time => loop(time, undefined as unknown as XRFrame) : null; }, dispose() { renderer.disposed = true; } };
  }) };
});

/** Small DOM/renderer doubles, not a browser-layout or WebGL verification. Real runtime,
 * Rapier, input binding, lifecycle, camera, resource ownership and scoped DOM factory run. */
class Element extends EventTarget {
  style = { setProperty: vi.fn(), touchAction: '', userSelect: '', overflow: '', overscrollBehavior: '', position: '', top: '', left: '', width: '' };
  dataset: Record<string, string> = {};
  hidden = false; textContent = ''; offsetWidth = 232; offsetHeight = 160;
  children: Element[] = []; parent: Element | undefined; root: Root | undefined;
  attributes = new Map<string, string>();
  constructor(readonly ownerDocument: Doc) { super(); }
  append(element: Element) { element.parent = this; this.children.push(element); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); }
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: this.ownerDocument.width, height: this.ownerDocument.height }; }
  getAttribute(key: string) { return this.attributes.get(key) ?? null; }
  setAttribute(key: string, value: string) { this.attributes.set(key, value); }
  removeAttribute(key: string) { this.attributes.delete(key); }
  getRootNode() { return this.root ?? this.ownerDocument; }
  focus() { if (this.root) this.root.activeElement = this; this.ownerDocument.activeElement = this; }
  querySelector(selector: string) { return this.root?.querySelector(selector) ?? null; }
  attachShadow() { const root = new Root(this.ownerDocument); this.root = root; return root; }
  setPointerCapture = vi.fn(); hasPointerCapture() { return false; } releasePointerCapture() {}
}
class Root {
  activeElement: Element | undefined;
  nodes = new Map<string, Element>();
  constructor(readonly doc: Doc) {}
  set innerHTML(html: string) {
    for (const match of html.matchAll(/<(section|div|button|output|p)\b([^>]*)>/g)) {
      const node = new Element(this.doc); node.root = this;
      const attrs = match[2]!;
      for (const attr of attrs.matchAll(/id="([^"]+)"/g)) this.nodes.set(`#${attr[1]}`, node);
      if (attrs.includes('class="fd-glass"')) this.nodes.set('.fd-glass', node);
      for (const name of ['values', 'total', 'announcement']) if (attrs.includes(`data-${name}`)) this.nodes.set(`[data-${name}]`, node);
      if (match[1] === 'button') this.nodes.set('button', node);
    }
  }
  querySelector(selector: string) { return this.nodes.get(selector) ?? null; }
}
class Doc extends EventTarget {
  constructor(readonly width=400,readonly height=800){super();}
  body = new Element(this); documentElement = new Element(this); activeElement: Element | undefined; hidden = false;
  frames = new Map<number, FrameRequestCallback>(); serial = 0;
  tick(time:number) { const pending=[...this.frames.values()];this.frames.clear();pending.forEach(callback=>callback(time)); }
  defaultView = Object.assign(new EventTarget(), { requestAnimationFrame:(callback:FrameRequestCallback)=>{this.frames.set(++this.serial,callback);return this.serial;}, cancelAnimationFrame:(id:number)=>{this.frames.delete(id);}, performance: globalThis.performance, devicePixelRatio: 1, scrollX: 0, scrollY: 50, scrollTo: vi.fn() });
  createElement() { return new Element(this); }
}
function environment(width=400,height=800) {
  const doc = new Doc(width,height), observers: { disconnected: boolean }[] = [];
  setMaxListeners(64,doc,doc.defaultView); // Node-only doubles: two resize listeners per independent instance.
  vi.stubGlobal('document', doc); vi.stubGlobal('window', doc.defaultView);
  vi.stubGlobal('ResizeObserver', class { disconnected = false; constructor() { observers.push(this); } observe() {} disconnect() { this.disconnected = true; } });
  return { doc, observers };
}
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); renderers.length = 0; faults.view = faults.physics = false; faults.gate = undefined; faults.physicsCalls = 0; });

test('real runtime instances have separate scoped DOM, physics and feedback; last close restores host scroll', async () => {
  const { doc, observers } = environment();
  doc.body.setAttribute('style', 'color:red');
  const a = new FreeDice({ sound: false }), b = new FreeDice({ sound: false, maxWidth: 500 });
  try {
    await Promise.all([a.open(), b.open()]);
    const ar = internalRuntime.get(a)!, br = internalRuntime.get(b)!;
    expect(doc.body.children).toHaveLength(2);
    expect(ar.debug.dice[0]).not.toBe(br.debug.dice[0]); expect(ar.debug.audio).not.toBe(br.debug.audio);
    ar.debug.dice[0].position.x = .001; expect(br.debug.dice[0].position.x).toBeCloseTo(-.012);
    expect(a.close()).toBe(true); expect(doc.defaultView.scrollTo).not.toHaveBeenCalled();
    a.destroy(); expect(doc.body.children).toHaveLength(1); expect(renderers[0]!.disposed).toBe(true);
    expect(b.state).toBe('ready'); b.close(); expect(doc.defaultView.scrollTo).toHaveBeenCalledWith(0, 50);
    expect(doc.body.getAttribute('style')).toBe('color:red');
  } finally { a.destroy(); b.destroy(); }
  expect(doc.body.children).toHaveLength(0); expect(observers.every(observer => observer.disconnected)).toBe(true);
  expect(renderers.every(renderer => renderer.disposed && renderer.loop === null)).toBe(true);
});

test('real physical roll delivers settle/result once, Continue closes, and reentrant destruction stops frames', async () => {
  const { doc } = environment();
  const dice = new FreeDice({ sound: false }), events: string[] = [];
  dice.on('rollStart', () => events.push('rollStart')); dice.on('settle', () => events.push('settle'));
  dice.on('result', value => { expect(value.total).toBe(value.values[0] + value.values[1]); events.push('result'); });
  try {
    await dice.open(); const runtime = internalRuntime.get(dice)!;
    runtime.debug.roll(); runtime.debug.roll(); expect(dice.close()).toBe(false);
    for (let frame = 0; frame < 1800 && dice.state !== 'result' && dice.state !== 'error'; frame++) renderers[0]!.loop?.(frame * 1000 / 120);
    expect(dice.state).toBe('result'); expect(events).toEqual(['rollStart', 'settle', 'result']);
    const first = dice.lastResult!; expect(Object.isFrozen(first.values)).toBe(true);
    const root = doc.body.children[0]!.root!;
    root.querySelector('button')!.dispatchEvent(new Event('click')); expect(dice.state).toBe('closed');
    await dice.open(); expect(runtime.debug.dice.map(die => upwardFace(die.quaternion))).toEqual(first.values); dice.on('result', () => dice.destroy()); runtime.debug.roll();
    for (let frame = 0; frame < 1800 && dice.state !== 'destroyed'; frame++) renderers[0]!.loop?.(frame * 1000 / 120);
    expect(dice.state).toBe('destroyed'); expect(dice.lastResult!.id).not.toBe(first.id); expect(doc.body.children).toHaveLength(0);
  } finally { dice.destroy(); }
});

test('destroy from dragStart removes input capture/listeners without launching', async () => {
  const { doc } = environment(); const dice = new FreeDice({ sound: false }), roll = vi.fn();
  try {
    await dice.open(); renderers[0]!.loop?.(0);
    dice.on('dragStart', () => dice.destroy()); dice.on('rollStart', roll);
    const zone = doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
    const event = Object.assign(new Event('pointerdown', { cancelable: true }), { isPrimary: true, button: 0, pointerId: 1, clientX: 200, clientY: 656 });
    zone.dispatchEvent(event);
    expect(zone.setPointerCapture).not.toHaveBeenCalled();
    expect(dice.state).toBe('destroyed'); expect(roll).not.toHaveBeenCalled(); expect(doc.body.children).toHaveLength(0);
    zone.dispatchEvent(event); expect(roll).not.toHaveBeenCalled();
  } finally { dice.destroy(); }
});


for (const failure of ['view','physics'] as const)test(`capability ${failure} failure unwinds physical resources and selects labelled fallback`, async()=>{
  const {doc,observers}=environment();const dice=new FreeDice({sound:false}),modes=vi.fn(),results=vi.fn();
  dice.on('runtimeMode',modes);dice.on('result',results);faults[failure]=true;
  try {
    await dice.open();expect(dice.state).toBe('ready');expect(doc.body.children).toHaveLength(1);
    expect(modes).toHaveBeenCalledWith(expect.objectContaining({mode:'fallback'}));
    internalRuntime.get(dice)!.debug.roll();internalRuntime.get(dice)!.debug.roll();
    for(let i=0;i<160;i++)doc.tick(i*16);
    expect(dice.state).toBe('result');expect(results).toHaveBeenCalledTimes(1);
    expect(results.mock.calls[0]![0].id).toMatch(/^fallback-/);
    dice.close();await dice.open();expect(dice.state).toBe('ready');
  }finally{dice.destroy();}
  expect(doc.frames.size).toBe(0);expect(doc.body.children).toHaveLength(0);
  expect(observers.every(observer=>observer.disconnected)).toBe(true);
  expect(renderers.every(renderer=>renderer.disposed)).toBe(true);
});

test('destroy while real runtime awaits WASM removes partial resources immediately and frees the late world', async () => {
  const { doc, observers } = environment(); let finish!: () => void;
  faults.gate = new Promise<void>(resolve => { finish = resolve; });
  const dice = new FreeDice({ sound: false }), ready = vi.fn(); dice.on('ready', ready);
  const opening = dice.open();
  await vi.waitFor(() => expect(doc.body.children).toHaveLength(1));
  dice.destroy();
  expect(doc.body.children).toHaveLength(0); expect(observers.every(observer => observer.disconnected)).toBe(true);
  finish(); expect(await opening).toBe(false); expect(ready).not.toHaveBeenCalled();
  expect(renderers.every(renderer => renderer.disposed && renderer.loop === null)).toBe(true);
});


test('saved faces restore in real idle rendering and cancellation but never enter subsequent physical launch orientations', async () => {
  const { doc } = environment();
  const records = new Map<string, string>([
    ['freedice:v1:a', JSON.stringify({ version: 1, id: 'previous-a', values: [2, 5], total: 7 })],
    ['freedice:v1:b', JSON.stringify({ version: 1, id: 'previous-b', values: [6, 3], total: 9 })],
  ]);
  const storage = { getItem: (key: string) => records.get(key) ?? null, setItem: vi.fn() };
  const a = new FreeDice({ sound: false, persistence: { key: 'a', storage } });
  const b = new FreeDice({ sound: false, persistence: { key: 'b', storage } });
  try {
    await Promise.all([a.open(), b.open()]);
    const ar = internalRuntime.get(a)!, br = internalRuntime.get(b)!;
    renderers.forEach(renderer => renderer.loop?.(0));
    expect(ar.debug.dice.map(die => upwardFace(die.quaternion))).toEqual([2, 5]);
    expect(br.debug.dice.map(die => upwardFace(die.quaternion))).toEqual([6, 3]);
    const zone = doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
    zone.dispatchEvent(Object.assign(new Event('pointerdown', { cancelable: true }), { isPrimary: true, button: 0, pointerId: 1, clientX: 200, clientY: 656 }));
    zone.dispatchEvent(Object.assign(new Event('pointercancel'), { pointerId: 1 }));
    expect(a.updateConfig({ persistence: false })).toBe(false);
    for (let frame = 1; frame < 25; frame++) renderers[0]!.loop?.(frame * 16);
    expect(ar.debug.dice.map(die => upwardFace(die.quaternion))).toEqual([2, 5]); expect(storage.setItem).not.toHaveBeenCalled();
    a.reset(); b.reset();
    ar.debug.roll(); br.debug.roll();
    ar.debug.dice.forEach((die, index) => expect(die.quaternion.toArray()).toEqual(br.debug.dice[index]!.quaternion.toArray()));
    expect(storage.setItem).not.toHaveBeenCalled();
  } finally { a.destroy(); b.destroy(); }
});


test('public controller and three read-only spectators play one authoritative physical roll without spectator physics or persistence writes',async()=>{
  environment();let now=0;vi.spyOn(performance,'now').mockImplementation(()=>now);
  const errors=vi.fn(),spectatorResult=vi.fn(),unauthorized=vi.fn(),packets:unknown[]=[];
  const storage={getItem:()=>null,setItem:vi.fn()};
  const source=new FreeDice({mode:'controller',sound:false});
  const spectators=Array.from({length:3},()=>new FreeDice({mode:'spectator',sound:false,persistence:{key:'spectator',storage}}));
  const auth={sessionId:'four-player-test',controllerId:'one',epoch:1};
  try{
    for(const peer of [source,...spectators])peer.on('error',errors);
    source.on('replication',packet=>{packets.push(packet);for(const peer of spectators)expect(['accepted','duplicate'].includes(peer.receive(packet))).toBe(true);});
    spectators.forEach(peer=>{peer.on('spectatorResult',spectatorResult);peer.on('result',unauthorized);});
    await Promise.all([source.setAuthority(auth),...spectators.map(peer=>peer.setAuthority(auth))]);
    await Promise.all([source.open(),...spectators.map(peer=>peer.open())]);
    expect(faults.physicsCalls).toBe(1);
    for(let i=1;i<4;i++)internalRuntime.get(spectators[i-1]!)!.debug.roll();
    expect(spectators.every(peer=>peer.state==='ready')).toBe(true);
    internalRuntime.get(source)!.debug.roll();
    for(let i=0;i<1800&&spectatorResult.mock.calls.length<3;i++){
      now=i*1000/120;renderers.forEach(renderer=>renderer.loop?.(now));
    }
    expect(errors).not.toHaveBeenCalled();expect(packets.length).toBeGreaterThan(10);
    expect(spectatorResult).toHaveBeenCalledTimes(3);expect(unauthorized).not.toHaveBeenCalled();expect(storage.setItem).not.toHaveBeenCalled();
    const result=source.lastResult!;expect(result).toBeDefined();
    for(const call of spectatorResult.mock.calls)expect(call[0].result).toEqual(result);
    expect(spectators.every(peer=>peer.lastResult===undefined)).toBe(true);
    const old=packets[packets.length-1];
    await spectators[0]!.setAuthority({...auth,controllerId:'two',epoch:2},'controller');
    expect(spectators[0]!.receive(old)).toBe('wrong-mode');
    await source.setAuthority({...auth,controllerId:'two',epoch:2},'spectator');
    expect(source.receive(old)).toBe('stale');
  }finally{source.destroy();spectators.forEach(peer=>peer.destroy());}
  expect(renderers.every(renderer=>renderer.disposed&&renderer.loop===null)).toBe(true);
});

test('public custom visuals/dimensions and synchronous physics replacement preserve valid actual results and reject active updates',async()=>{
  environment();const dice=new FreeDice({diceSizeMm:20,diceColor:'#123456',pipColor:'#eeeeee',sound:false,transitionMs:0,physics:{friction:.6}});
  try{
    await dice.open();const runtime=internalRuntime.get(dice)!;
    expect(runtime.debug.dice[0].scale.x).toBe(1.25);
    expect(dice.updateConfig({diceSizeMm:12,physics:{massGrams:6},showIndividualResults:false,animateResult:false})).toBe(true);
    expect(runtime.debug.dice[0].scale.x).toBe(.75);expect(dice.config.physics.massGrams).toBe(6);
    const previous=dice.config;expect(()=>dice.updateConfig({physics:{massGrams:1,gravity:1}})).toThrow();expect(dice.config).toBe(previous);
    runtime.debug.roll();expect(dice.updateConfig({diceColor:'#ffffff'})).toBe(false);
    for(let frame=0;frame<1800&&dice.state!=='result'&&dice.state!=='error';frame++)renderers[0]!.loop?.(frame*1000/120);
    expect(dice.state).toBe('result');expect(dice.lastResult!.values).toHaveLength(2);
  }finally{faults.invalidSnapshots=false;dice.destroy();}
});

for (const mode of ['standalone','controller'] as const) for(const [width,height] of [[400,800],[294.5,341.5]] as const) test(`slingshot pointer release completes in ${mode} mode at ${width}x${height}`,async()=>{
  const {doc}=environment(width,height),dice=new FreeDice({mode,sound:false}),errors=vi.fn(),rolls=vi.fn();
  dice.on('error',errors);dice.on('rollStart',rolls);
  const pointer=(zone:Element,type:string,y:number,time:number)=>{
    const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:'touch',pointerId:1,clientX:width/2,clientY:y});
    Object.defineProperty(event,'timeStamp',{value:time});zone.dispatchEvent(event);
  };
  try{
    if(mode==='controller')await dice.setAuthority({sessionId:'slingshot-regression',controllerId:'local',epoch:1});
    await dice.open();renderers[0]!.loop?.(0);
    const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
    pointer(zone,'pointerdown',height*.82,0);pointer(zone,'pointermove',height*.82+40,100);
    for(let i=1;i<=12;i++)renderers[0]!.loop?.(i*1000/120);
    pointer(zone,'pointerup',height*.82+40,150);
    expect(errors.mock.calls.map(call=>call[0].message)).toEqual([]);
    expect(rolls).toHaveBeenCalledTimes(1);expect(dice.state).toBe('rolling');
    for(let i=13;i<1813&&dice.state!=='result'&&dice.state!=='error';i++)renderers[0]!.loop?.(i*1000/120);
    expect(dice.state).toBe('result');expect(errors).not.toHaveBeenCalled();
  }finally{faults.invalidSnapshots=false;dice.destroy();}
});


for(const mode of ['standalone','controller'] as const)test(`slingshot repeated diagonal launches, cancelled charges and saved-face reopening at phone size in ${mode}`,async()=>{
  const {doc}=environment(390,844),dice=new FreeDice({mode,sound:false}),errors=vi.fn();dice.on('error',errors);
  let time=0;
  const tick=()=>{time+=1000/120;renderers[0]!.loop?.(time);};
  const pointer=(zone:Element,type:string,x:number,y:number)=>{
    const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:'touch',pointerId:1,clientX:x,clientY:y});Object.defineProperty(event,'timeStamp',{value:time});zone.dispatchEvent(event);
  };
  try{
    if(mode==='controller')await dice.setAuthority({sessionId:'repeat-slingshot',controllerId:'local',epoch:1});
    await dice.open();tick();const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
    for(let roll=0;roll<10;roll++){
      pointer(zone,'pointerdown',195,844*.82);for(let frame=0;frame<20;frame++){pointer(zone,'pointermove',195+frame,844*.82+frame*3);tick();}
      pointer(zone,'pointercancel',214,844*.82+57);for(let frame=0;frame<30;frame++)tick();expect(dice.state).toBe('ready');
      pointer(zone,'pointerdown',195,844*.82);for(let frame=0;frame<30;frame++){pointer(zone,'pointermove',195-frame*.7,844*.82+frame*2.5);tick();}
      pointer(zone,'pointerup',175,844*.82+75);expect(dice.state).toBe('rolling');
      for(let frame=0;frame<7200&&dice.state!=='result'&&dice.state!=='error';frame++)tick();
      expect(dice.state).toBe('result');expect(errors).not.toHaveBeenCalled();dice.close();await dice.open();tick();
    }
  }finally{faults.invalidSnapshots=false;dice.destroy();}
});

for(const mode of ['standalone','controller'] as const)test(`rejected slingshot pose recovers through the harness action without reload in ${mode}`,async()=>{
  const {openPeers}=await import('../../demo/multiplayer/openPeers');
  const {doc}=environment(294.5,341.5),dice=new FreeDice({mode,sound:false}),errors=vi.fn(),results=vi.fn(),rolls=vi.fn();
  dice.on('error',errors);dice.on('result',results);dice.on('rollStart',rolls);
  let time=0;const tick=()=>{time+=1000/120;renderers[0]!.loop?.(time);};
  const pointer=(zone:Element,type:string,y:number)=>{const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:'touch',pointerId:1,clientX:147.25,clientY:y});Object.defineProperty(event,'timeStamp',{value:time});zone.dispatchEvent(event);};
  try{
    if(mode==='controller')await dice.setAuthority({sessionId:'recovery-regression',controllerId:'local',epoch:1});
    await dice.open();tick();const runtime=internalRuntime.get(dice)!,zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
    const charge=()=>{pointer(zone,'pointerdown',341.5*.82);for(let i=0;i<24;i++){pointer(zone,'pointermove',341.5*.82+i*2);tick();}};
    charge();runtime.debug.dice[0].position.z=100; // Deliberately rejected; validator must remain strict.
    pointer(zone,'pointerup',341.5*.82+48);
    expect(dice.state).toBe('error');expect(errors.mock.calls[0]![0].message).toBe('Release pose outside supported bounds');
    expect(results).not.toHaveBeenCalled();expect(rolls).not.toHaveBeenCalled();
    await openPeers([dice]);expect(dice.state).toBe('ready');tick();charge();pointer(zone,'pointerup',341.5*.82+48);
    expect(dice.state).toBe('rolling');expect(rolls).toHaveBeenCalledTimes(1);
    for(let i=0;i<7200&&dice.state!=='result'&&dice.state!=='error';i++)tick();
    expect(dice.state).toBe('result');expect(results).toHaveBeenCalledTimes(1);expect(errors).toHaveBeenCalledTimes(1);
    dice.close();await dice.open();expect(dice.state).toBe('ready');
  }finally{faults.invalidSnapshots=false;dice.destroy();}
});

test('short-cell slingshot charges, releases once and synchronizes to five read-only spectators',async()=>{
  const {doc}=environment(294.5,341.5);let time=0;vi.spyOn(performance,'now').mockImplementation(()=>time);
  const source=new FreeDice({mode:'controller',sound:false}),spectators=Array.from({length:5},()=>new FreeDice({mode:'spectator',sound:false}));
  const errors=vi.fn(),results=vi.fn(),rolls=vi.fn(),phases=new Set<string>(),statuses:string[]=[];
  const auth={sessionId:'charged-five-observers',controllerId:'local',epoch:1};
  source.on('error',errors);source.on('rollStart',rolls);
  source.on('replication',packet=>{phases.add(packet.frame.phase);spectators.forEach(peer=>statuses.push(peer.receive(packet)));});
  spectators.forEach(peer=>{peer.on('error',errors);peer.on('spectatorResult',results);});
  const tick=()=>{time+=1000/120;renderers.forEach(renderer=>renderer.loop?.(time));};
  const pointer=(zone:Element,type:string,y:number)=>{const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:'touch',pointerId:1,clientX:147.25,clientY:y});Object.defineProperty(event,'timeStamp',{value:time});zone.dispatchEvent(event);};
  try{
    await Promise.all([source,...spectators].map(peer=>peer.setAuthority(auth)));await Promise.all([source,...spectators].map(peer=>peer.open()));tick();
    const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
    pointer(zone,'pointerdown',341.5*.82);
    for(let i=0;i<24;i++){pointer(zone,'pointermove',341.5*.82+i*2);tick();}
    expect(phases.has('charging')).toBe(true);expect(errors).not.toHaveBeenCalled();expect(rolls).not.toHaveBeenCalled();
    expect(internalRuntime.get(source)!.debug.dice[0].position.z).toBeGreaterThan(.0251);
    pointer(zone,'pointerup',341.5*.82+48);pointer(zone,'pointerup',341.5*.82+48);
    expect(rolls).toHaveBeenCalledTimes(1);
    for(let i=0;i<7200&&results.mock.calls.length<5&&source.state!=='error';i++)tick();
    expect(errors).not.toHaveBeenCalled();expect(results).toHaveBeenCalledTimes(5);
    expect(statuses.every(status=>status==='accepted'||status==='duplicate')).toBe(true);
    for(const call of results.mock.calls)expect(call[0].result).toEqual(source.lastResult);
    source.close();for(let i=0;i<20;i++)tick();expect(spectators.every(peer=>peer.state==='closed')).toBe(true);
    await source.open();for(let i=0;i<20;i++)tick();expect(spectators.every(peer=>peer.state==='ready')).toBe(true);
  }finally{source.destroy();spectators.forEach(peer=>peer.destroy());}
  expect(renderers.every(renderer=>renderer.disposed&&renderer.loop===null)).toBe(true);
});

test('fallback controller uses unchanged packets and read-only 2D spectator never samples or emits a local result',async()=>{
  const {doc}=environment();faults.view=true;let now=0;vi.spyOn(performance,'now').mockImplementation(()=>now);
  const source=new FreeDice({mode:'controller',sound:false}),peer=new FreeDice({mode:'spectator',sound:false});
  const result=vi.fn(),local=vi.fn(),errors=vi.fn(),auth={sessionId:'fallback-network',controllerId:'one',epoch:1};
  peer.on('spectatorResult',result);peer.on('result',local);source.on('error',errors);peer.on('error',errors);
  source.on('replication',packet=>expect(['accepted','duplicate']).toContain(peer.receive(packet)));
  try{
    await source.setAuthority(auth);await peer.setAuthority(auth);await source.open();await peer.open();
    internalRuntime.get(peer)!.debug.roll();expect(peer.state).toBe('ready');
    internalRuntime.get(source)!.debug.roll();
    for(let i=0;i<250;i++){now=i*16;doc.tick(now);}
    expect(errors).not.toHaveBeenCalled();expect(result).toHaveBeenCalledTimes(1);expect(local).not.toHaveBeenCalled();
    expect(result.mock.calls[0]![0].result).toEqual(source.lastResult);expect(source.lastResult!.id).toMatch(/^fallback-/);
    const old=source.getPlaybackSnapshot()!;
    await peer.setAuthority({...auth,controllerId:'two',epoch:2});expect(peer.receive(old)).toBe('stale');
  }finally{source.destroy();peer.destroy();}
  expect(doc.frames.size).toBe(0);expect(doc.body.children).toHaveLength(0);
});

test('fallback interrupted roll is destroyed without result or saved-result overwrite',async()=>{
  const {doc}=environment();faults.view=true;
  const storage={getItem:()=>null,setItem:vi.fn()},dice=new FreeDice({persistence:{key:'fallback-cancel',storage}}),result=vi.fn();dice.on('result',result);
  await dice.open();internalRuntime.get(dice)!.debug.roll();dice.destroy();
  for(let i=0;i<200;i++)doc.tick(i*16);
  expect(result).not.toHaveBeenCalled();expect(storage.setItem).not.toHaveBeenCalled();expect(doc.frames.size).toBe(0);
});

test('fallback random failure emits error without result and reset permits secure retry',async()=>{
  const {doc}=environment();faults.view=true;const dice=new FreeDice(),errors=vi.fn(),results=vi.fn();dice.on('error',errors);dice.on('result',results);
  try{
    await dice.open();const random=vi.spyOn(globalThis.crypto,'getRandomValues').mockImplementation(()=>{throw new Error('random unavailable');});
    internalRuntime.get(dice)!.debug.roll();expect(dice.state).toBe('error');expect(results).not.toHaveBeenCalled();expect(errors).toHaveBeenCalledTimes(1);
    random.mockRestore();expect(dice.reset()).toBe(true);internalRuntime.get(dice)!.debug.roll();
    for(let i=0;i<160;i++)doc.tick(i*16);expect(results).toHaveBeenCalledTimes(1);
  }finally{faults.invalidSnapshots=false;dice.destroy();}
});

for(const stage of ['rolling','settling'] as const)test(`WebGL loss during ${stage} cancels without result and restored Reset permits a fresh roll`,async()=>{
  const {doc}=environment();const dice=new FreeDice({sound:false}),results=vi.fn(),errors=vi.fn();dice.on('result',results);dice.on('error',errors);
  let time=0;const tick=()=>{time+=1000/120;renderers[0]!.loop?.(time);};
  try{
    await dice.open();internalRuntime.get(dice)!.debug.roll();
    if(stage==='settling')for(let i=0;i<7200&&dice.state==='rolling';i++)tick();
    expect(dice.state).toBe(stage);const canvas=renderers[0]!.node;
    const lost=new Event('webglcontextlost',{cancelable:true});canvas.dispatchEvent(lost);canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
    expect(lost.defaultPrevented).toBe(true);expect(dice.state).toBe('error');expect(errors).toHaveBeenCalledTimes(1);expect(renderers[0]!.loop).toBeNull();
    expect(dice.reset()).toBe(false);for(let i=0;i<500;i++)tick();expect(results).not.toHaveBeenCalled();
    canvas.dispatchEvent(new Event('webglcontextrestored'));expect(dice.reset()).toBe(true);expect(dice.state).toBe('ready');
    internalRuntime.get(dice)!.debug.roll();for(let i=0;i<7200&&dice.state!=='result';i++)tick();
    expect(results).toHaveBeenCalledTimes(1);expect(doc.body.children).toHaveLength(1);
    dice.destroy();canvas.dispatchEvent(new Event('webglcontextrestored'));expect(renderers[0]!.loop).toBeNull();expect(doc.body.children).toHaveLength(0);
  }finally{faults.invalidSnapshots=false;dice.destroy();}
});

test('controller context loss sends valid cancellation to spectator without a result',async()=>{
  environment();let now=0;vi.spyOn(performance,'now').mockImplementation(()=>now);
  const source=new FreeDice({mode:'controller',sound:false}),peer=new FreeDice({mode:'spectator',sound:false});
  const results=vi.fn(),auth={sessionId:'context-loss',controllerId:'one',epoch:1},phases:string[]=[];
  peer.on('spectatorResult',results);
  source.on('replication',packet=>{phases.push(packet.frame.phase);expect(['accepted','duplicate']).toContain(peer.receive(packet));});
  try{
    await source.setAuthority(auth);await peer.setAuthority(auth);await source.open();await peer.open();
    internalRuntime.get(source)!.debug.roll();now=16;renderers.forEach(renderer=>renderer.loop?.(now));
    renderers[0]!.node.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
    expect(phases.at(-1)).toBe('error');
    for(let i=1;i<100;i++){now+=16;renderers.forEach(renderer=>renderer.loop?.(now));}
    expect(results).not.toHaveBeenCalled();
  }finally{source.destroy();peer.destroy();}
});

test.each([1,7,42,2026])('twelve touch slingshot rolls survive recovery and reopen (seed %i)',async(seed)=>{
 let randomState=seed;vi.spyOn(Math,'random').mockImplementation(()=>{randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;return randomState/4294967296;});
 const {doc}=environment(),dice=new FreeDice({sound:false}),errors=vi.fn(),results=vi.fn();dice.on('error',errors);dice.on('result',results);
 let time=0;const tick=()=>{time+=1000/120;renderers[0]!.loop?.(time);};
 const pointer=(zone:Element,type:string,y:number)=>{const event=Object.assign(new Event(type,{cancelable:true}),{isPrimary:true,button:0,buttons:type==='pointerup'?0:1,pointerType:'touch',pointerId:1,clientX:200,clientY:y});Object.defineProperty(event,'timeStamp',{value:time});zone.dispatchEvent(event);};
 try{
  await dice.open();let recoveries=0;const off=internalEvents.get(dice)!(event=>{if(event.type==='recovery')recoveries++;});
  for(let roll=0;roll<12;roll++){
   tick();const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
   pointer(zone,'pointerdown',656);pointer(zone,'pointercancel',656);for(let i=0;i<40;i++)tick();
   pointer(zone,'pointerdown',656);for(let i=0;i<14;i++){pointer(zone,'pointermove',656+i*3);tick();}pointer(zone,'pointerup',695);
   expect(dice.state).toBe('rolling');if(roll===0)faults.invalidSnapshots=true;for(let i=0;i<7200&&(['rolling','recovery','settling'] as string[]).includes(dice.state);i++)tick();
   expect(dice.state).toBe('result');expect(results).toHaveBeenCalledTimes(roll+1);expect(dice.close()).toBe(true);await dice.open();
  }
  expect(recoveries, `seed ${seed} must exercise recovery`).toBeGreaterThan(0);off();expect(errors).not.toHaveBeenCalled();
 }finally{faults.invalidSnapshots=false;dice.destroy();}
});
