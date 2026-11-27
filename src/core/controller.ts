import { VISUAL_KEYS } from '../multiplayer/protocol';
import { createReplication } from '../multiplayer/replication';
import type { Authority, Mode, RollPacket, ReceiveStatus, SpectatorResult } from '../multiplayer/protocol';
import { validateSettings } from './configuration';
import { createResultStore } from './persistence';
import type { BrowserRuntime, FreeDiceAPI, FreeDiceEvents, FreeDiceOptions, FreeDiceSettings, FreeDiceState, FreeDiceUpdate, RuntimeEvent, RuntimeFactory } from './runtimeTypes';
import type { RollResult } from '../results/rollSession';

// Internal demo/test capability lookup; entries own no cross-instance gameplay state.
export const internalRuntime = new WeakMap<object, BrowserRuntime>();
export const internalEvents = new WeakMap<object, (listener: (event: RuntimeEvent) => void) => () => void>();
/** Factory injection is internal; the public constructor only accepts options. */
export function createFreeDiceClass(factory: RuntimeFactory): new (options?: FreeDiceOptions) => FreeDiceAPI {
  return class FreeDiceController {
    #state: FreeDiceState = 'closed';
    #settings: FreeDiceSettings;
    #container: HTMLElement | undefined;
    #runtime: BrowserRuntime | undefined;
    #initializing: Promise<void> | undefined;
    #opening: Promise<boolean> | undefined;
    #epoch = 0;
    #abort: AbortController | undefined;
    #result: RollResult | undefined;
    #networkGeneration = 0;
    #pendingRemote: SpectatorResult | undefined;
    #replication = createReplication({
      packet: packet => this.#emit('replication',packet),
      result: result => { this.#pendingRemote=result; },
      diagnostic: value => { this.#pendingRemote=undefined; this.#emit('playbackError',value); },
    });
    #store: ReturnType<typeof createResultStore> | undefined;
    #storeLoaded = false;
    #loadStore(): RollResult | undefined {
      if (this.#storeLoaded) return this.#result;
      this.#storeLoaded = true;
      this.#store = createResultStore(this.#settings.persistence,
        () => (this.#container?.ownerDocument ?? globalThis.document)?.defaultView?.localStorage,
        error => this.#emit('persistenceError', error));
      const saved = this.#store.read();
      if (saved && this.#state !== 'destroyed') this.#result = saved;
      return this.#result;
    }
    #settledId = '';
    #deliveredId = '';
    #listeners = new Map<keyof FreeDiceEvents, Set<(value: never) => void>>();
    #observers = new Set<(event: RuntimeEvent) => void>();
    constructor(options: FreeDiceOptions = {}) {
      this.#settings = validateSettings(options); this.#container = options.container;
      this.#replication.setAuthority(null,this.#settings.mode);
      internalEvents.set(this, listener => { this.#observers.add(listener); return () => { this.#observers.delete(listener); }; });
    }
    get state(): FreeDiceState { return this.#state; }
    get config(): Readonly<FreeDiceSettings> { return this.#settings; }
    get lastResult(): RollResult | undefined { return this.#result; }
    on<K extends keyof FreeDiceEvents>(event: K, listener: (value: FreeDiceEvents[K]) => void): () => void {
      this.#alive();
      let listeners = this.#listeners.get(event);
      if (!listeners) { listeners = new Set(); this.#listeners.set(event, listeners); }
      listeners.add(listener as (value: never) => void);
      return () => { this.off(event, listener); };
    }
    off<K extends keyof FreeDiceEvents>(event: K, listener: (value: FreeDiceEvents[K]) => void): void {
      this.#listeners.get(event)?.delete(listener as (value: never) => void);
    }
    #emit<K extends keyof FreeDiceEvents>(event: K, value: FreeDiceEvents[K]): void {
      for (const listener of [...(this.#listeners.get(event) ?? [])]) {
        if (event !== 'destroy' && this.#state === 'destroyed') break;
        try { listener(value as never); } catch (cause) {
          // Subscriber exceptions cannot corrupt physical lifecycle or prevent other subscribers.
          if (event !== 'error') this.#emit('error', cause instanceof Error ? cause : new Error(String(cause)));
        }
      }
    }
    #alive() { if (this.#state === 'destroyed') throw new Error('FreeDice has been destroyed'); }
    initialize(): Promise<void> {
      this.#alive();
      if (this.#runtime) return Promise.resolve();
      if (this.#initializing) return this.#initializing;
      this.#state = 'initializing';
      const epoch = this.#epoch;
      this.#abort = new AbortController();
      const signal = this.#abort.signal;
      this.#initializing = Promise.resolve().then(async () => {
        if (signal.aborted) return;
        const container = this.#container ?? globalThis.document?.body;
        if (!container || typeof container.append !== 'function') throw new Error('FreeDice requires a browser DOM container');
        if(this.#settings.mode!=='spectator')this.#loadStore();
        if (signal.aborted) return;
        const runtime = await factory({ ...this.#settings, container, signal }, event => this.#receive(event));
        if (this.#state === 'destroyed' || epoch !== this.#epoch) { runtime.dispose(); return; }
        try { runtime.restoreFaces(this.#result?.values); } catch (cause) { runtime.dispose(); throw cause; }
        try { await runtime.changeMode(this.#settings.mode,!!this.#replication.authority); } catch(cause) { runtime.dispose();throw cause; }
        if(this.state==='destroyed'||epoch!==this.#epoch){runtime.dispose();return;}
        this.#runtime = runtime; internalRuntime.set(this, runtime);
        this.#state = 'closed'; this.#emit('ready', undefined);
      }).catch(cause => {
        if (this.#state === 'destroyed') return;
        this.#state = 'error'; const error = cause instanceof Error ? cause : new Error(String(cause));
        this.#emit('error', error); throw error;
      }).finally(() => { this.#initializing = undefined; });
      return this.#initializing;
    }
    open(): Promise<boolean> {
      this.#alive();
      if (this.#opening) return this.#opening;
      if (this.#runtime && this.#state !== 'closed') return Promise.resolve(false);
      const epoch = this.#epoch;
      this.#opening = this.initialize().then(() => {
        if (this.#state === 'destroyed' || epoch !== this.#epoch || !this.#runtime) return false;
        this.#runtime.open(); this.#state = 'ready'; this.#emit('open', undefined); this.#capture(); return true;
      }).catch(cause => {
        if (this.#state !== 'destroyed' && this.#state !== 'error') { this.#state = 'error'; this.#emit('error', cause instanceof Error ? cause : new Error(String(cause))); }
        throw cause;
      }).finally(() => { this.#opening = undefined; });
      return this.#opening;
    }
    close(): boolean {
      this.#alive();
      if (!this.#runtime || !['ready', 'result', 'error'].includes(this.#state)) return false;
      this.#state = 'closed'; this.#epoch++; this.#runtime.close(); this.#emit('close', undefined); this.#capture(); return true;
    }
    reset(): boolean {
      this.#alive();
      if (!this.#runtime || !['ready', 'error'].includes(this.#state) || !this.#runtime.canConfigure()) return false;
      this.#runtime.reset(); this.#state = 'ready'; this.#capture(); return true;
    }
    updateConfig(options: FreeDiceUpdate): boolean {
      this.#alive();
      if (!['closed', 'ready', 'error'].includes(this.#state) || (this.#runtime && !this.#runtime.canConfigure())) return false;
      if(this.#settings.mode==='spectator' && Object.keys(options).some(key=>(VISUAL_KEYS as readonly string[]).includes(key)||key==='physics'||key==='transitionMs'||key==='rollingAngle'||key==='resultAngle'))throw new TypeError('Spectator visuals and physics are authoritative; configure the controller');
      if(options.mode!==undefined && options.mode!==this.#settings.mode)throw new TypeError('Use setAuthority to change multiplayer mode');
      const next = validateSettings(options, this.#settings);
      this.#runtime?.configure(next);
      const changed = this.#settings.persistence !== next.persistence
        && (this.#settings.persistence === false || next.persistence === false
          || this.#settings.persistence.key !== next.persistence.key || this.#settings.persistence.storage !== next.persistence.storage);
      this.#settings = next;
      if (changed) {
        this.#result = undefined; this.#store = undefined; this.#storeLoaded = false;
        if (this.#runtime && this.#settings.mode!=='spectator') { const saved = this.#loadStore(); this.#runtime?.restoreFaces(saved?.values); }
      }
      this.#capture(); return true;
    }
    #capture() {
      if(this.#runtime && this.state!=='destroyed' && this.#settings.mode==='controller')this.#replication.capture(this.#runtime.snapshot(),0,true);
    }
    get authority(): Readonly<Authority> | undefined { return this.#replication.authority; }
    async setAuthority(authority: Authority | null, mode: Mode = this.#settings.mode): Promise<boolean> {
      this.#alive();
      if(this.#initializing)return false;
      const next=validateSettings({mode},this.#settings);
      if(mode==='standalone'&&authority!==null)throw new TypeError('Standalone mode has no authority');
      if(!this.#replication.setAuthority(authority,mode)&&this.#state!=='error')return false;
      const generation=++this.#networkGeneration;
      this.#pendingRemote=undefined;this.#settledId='';this.#deliveredId='';this.#settings=next;
      if(!this.#runtime)return true;
      const closed=this.#state==='closed';
      this.#state=closed?'closed':'initializing';
      try {await this.#runtime.changeMode(mode,!!authority);}
      catch(cause){if(this.state!=='destroyed'&&generation===this.#networkGeneration){this.#state='error';this.#emit('error',cause instanceof Error?cause:new Error(String(cause)));}throw cause;}
      if(this.state==='destroyed'||generation!==this.#networkGeneration)return false;
      if(mode!=='spectator'){this.#loadStore();this.#runtime?.restoreFaces(this.#result?.values);}
      this.#state=closed?'closed':'ready';this.#capture();return true;
    }
    receive(packet: unknown): ReceiveStatus { this.#alive(); return this.#replication.receive(packet); }
    getPlaybackSnapshot(): RollPacket | undefined { this.#alive(); return this.#replication.keyframe(); }
    activateAudio(): Promise<boolean> { this.#alive();return this.#runtime?.activateAudio()??Promise.resolve(false); }
    destroy(): void {
      if (this.#state === 'destroyed') return;
      this.#state = 'destroyed'; this.#epoch++; this.#networkGeneration++; this.#replication.dispose(); this.#pendingRemote=undefined; this.#abort?.abort();
      const runtime = this.#runtime; this.#runtime = undefined; internalRuntime.delete(this); internalEvents.delete(this);
      try { runtime?.dispose(); } finally { this.#emit('destroy', undefined); this.#listeners.clear(); this.#observers.clear(); this.#store = undefined; this.#settledId = ''; this.#deliveredId = ''; }
    }
    #receive(event: RuntimeEvent): void {
      if (this.#state === 'destroyed') return;
      if(event.type==='frame'){this.#replication.capture(event.frame,event.seconds);return;}
      if(event.type==='tick'){
        const frame=this.#replication.sample(this.#settings.bufferMs);
        if(frame&&this.#runtime&&this.state!=='destroyed'){
          const previous=this.#state;
          this.#runtime.applyRemote(frame);
          this.#state=frame.phase==='charging'||frame.phase==='returning'?'dragging':frame.phase;
          if(previous!=='closed'&&this.#state==='closed')this.#emit('close',undefined);
          else if(previous==='closed'&&this.#state!=='closed')this.#emit('open',undefined);
          const result=this.#pendingRemote;this.#pendingRemote=undefined;
          if(result)this.#emit('spectatorResult',result);
        }
        return;
      }
      switch (event.type) {
        case 'runtimeMode': this.#emit('runtimeMode', event.value); break;
        case 'dragStart': if (this.#state !== 'ready') return; this.#state = 'dragging'; this.#emit('dragStart', undefined); break;
        case 'dragCancel': if (this.#state !== 'dragging') return; this.#state = 'ready'; this.#emit('dragCancel', undefined); break;
        case 'rollStart': if (!['ready', 'dragging'].includes(this.#state)) return; this.#state = 'rolling'; this.#emit('rollStart', undefined); break;
        case 'recovery': if (!['rolling', 'recovery'].includes(this.#state)) return; this.#state = 'recovery'; break;
        case 'settle': if (!['rolling', 'recovery'].includes(this.#state)) return; this.#settledId = event.value.id; this.#state = 'settling'; this.#emit('settle', event.value); break;
        case 'result':
          if (this.#state !== 'settling' || this.#deliveredId === event.value.id || this.#settledId !== event.value.id) return;
          this.#deliveredId = event.value.id; this.#result = event.value; this.#state = 'result';
          this.#runtime?.restoreFaces(event.value.values); this.#store?.write(event.value);
          this.#emit('result', event.value); break;
        case 'error': this.#state = 'error'; this.#emit('error', event.error); break;
        case 'continue': this.close(); break;
      }
      if(['dragStart','dragCancel','rollStart','settle','result','error'].includes(event.type))this.#capture();
      for (const listener of this.#observers) { try { listener(event); } catch { /* Internal diagnostic observers cannot fail gameplay. */ } }
    }
  };
}
