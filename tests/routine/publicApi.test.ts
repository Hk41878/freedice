import { expect, test, vi } from 'vitest';
import { createFreeDiceClass, internalRuntime } from '../../src/core/controller';
import type { BrowserRuntime, FreeDiceOptions, RuntimeNotify } from '../../src/core/runtimeTypes';
import { FreeDice } from '../../src/index';

const container = { append() {} } as unknown as HTMLElement;
const value = Object.freeze({ id: 'roll-1', values: Object.freeze([2, 5] as const), total: 7 });
function fixture() {
  let notify: RuntimeNotify = () => {};
  const runtime = { changeMode: vi.fn(async () => {}), canConfigure: () => true, restoreFaces: vi.fn(), open: vi.fn(), close: vi.fn(), reset: vi.fn(), dispose: vi.fn(), configure: vi.fn() } as unknown as BrowserRuntime;
  const factory = vi.fn(async (_options, listener: RuntimeNotify) => { notify = listener; return runtime; });
  const Dice = createFreeDiceClass(factory);
  const dice = new Dice({ container });
  return { dice, runtime, factory, emit: (event: Parameters<RuntimeNotify>[0]) => notify(event) };
}

test('public ESM import and construction do not require DOM, and validate unsafe settings', () => {
  const dice = new FreeDice(); expect(dice.state).toBe('closed'); dice.destroy();
  for (const options of [{ diceCount: 3 }, { maxWidth: NaN }, { maxWidth: 0 }, { volume: 2 }, { sound: 1 }, { continueLabel: '' }, { experimentalDemoProfile: 'experimental-3' }]) {
    expect(() => new FreeDice(options as FreeDiceOptions)).toThrow(TypeError);
  }
});

test('initialization and opening are coalesced, emit ready then open, and close/reopen reuse runtime', async () => {
  const f = fixture(), events: string[] = [];
  f.dice.on('ready', () => events.push('ready')); f.dice.on('open', () => events.push('open'));
  const first = f.dice.open(); expect(f.dice.open()).toBe(first);
  expect(await first).toBe(true); expect(f.factory).toHaveBeenCalledTimes(1);
  expect(events).toEqual(['ready', 'open']); expect(await f.dice.open()).toBe(false);
  expect(f.dice.close()).toBe(true); expect(f.dice.close()).toBe(false);
  expect(await f.dice.open()).toBe(true); expect(f.factory).toHaveBeenCalledTimes(1);
  expect(f.dice.state).toBe('ready'); f.dice.destroy();
});

test('event ordering, active-operation guards, result association and exactly-once delivery', async () => {
  const f = fixture(), events: string[] = [];
  for (const name of ['dragStart', 'rollStart', 'settle', 'result', 'close'] as const) f.dice.on(name, () => events.push(name));
  await f.dice.open(); f.emit({ type: 'result', value }); expect(f.dice.lastResult).toBeUndefined();
  f.emit({ type: 'dragStart' }); expect(f.dice.state).toBe('dragging'); expect(f.dice.close()).toBe(false);
  f.emit({ type: 'rollStart' }); expect(f.dice.reset()).toBe(false); expect(f.dice.updateConfig({ volume: .2 })).toBe(false);
  f.emit({ type: 'recovery' }); expect(f.dice.state).toBe('recovery');
  f.emit({ type: 'settle', value }); expect(f.dice.state).toBe('settling'); expect(f.dice.close()).toBe(false);
  f.emit({ type: 'result', value: { ...value, id: 'wrong' } }); expect(f.dice.state).toBe('settling');
  f.emit({ type: 'result', value }); f.emit({ type: 'result', value });
  expect(f.dice.lastResult).toBe(value); expect(await f.dice.open()).toBe(false);
  f.emit({ type: 'continue' }); expect(f.dice.state).toBe('closed');
  expect(events).toEqual(['dragStart', 'rollStart', 'settle', 'result', 'close']); f.dice.destroy();
});

test('cancelled and failed rolls do not deliver results; error reset permits next gesture', async () => {
  const f = fixture(), result = vi.fn(), cancel = vi.fn(); f.dice.on('result', result); f.dice.on('dragCancel', cancel);
  await f.dice.open(); f.emit({ type: 'dragStart' }); f.emit({ type: 'dragCancel' });
  expect(f.dice.state).toBe('ready'); expect(cancel).toHaveBeenCalledTimes(1);
  f.emit({ type: 'rollStart' }); f.emit({ type: 'error', error: new Error('Launch rejected') });
  expect(f.dice.state).toBe('error'); expect(result).not.toHaveBeenCalled();
  expect(f.dice.reset()).toBe(true); expect(f.dice.state).toBe('ready'); f.dice.destroy();
});

test('independent instances, frozen settings, unsubscribe, config validation and listener failure isolation', async () => {
  const a = fixture(), b = fixture(), result = vi.fn(), error = vi.fn(), ready = vi.fn();
  const off = a.dice.on('ready', ready); off();
  a.dice.on('open', () => { throw new Error('Subscriber failed'); }); a.dice.on('error', error);
  b.dice.on('result', result); await Promise.all([a.dice.open(), b.dice.open()]);
  expect(ready).not.toHaveBeenCalled(); expect(error).toHaveBeenCalledTimes(1); expect(a.dice.state).toBe('ready');
  expect(a.dice.updateConfig({ volume: .1, maxWidth: 520 })).toBe(true);
  expect(b.dice.config.volume).toBe(.45); expect(Object.isFrozen(a.dice.config)).toBe(true);
  expect(() => a.dice.updateConfig({ volume: Infinity })).toThrow();
  a.emit({ type: 'rollStart' }); a.emit({ type: 'settle', value }); a.emit({ type: 'result', value });
  expect(result).not.toHaveBeenCalled(); a.dice.destroy(); expect(b.dice.state).toBe('ready'); b.dice.destroy();
});

test('initialization failure reports error, rejects caller and supports explicit retry', async () => {
  const f = fixture(); let attempt = 0;
  const Dice = createFreeDiceClass(async () => { if (++attempt === 1) throw new Error('No WebGL'); return f.runtime; });
  const dice = new Dice({ container }), error = vi.fn(); dice.on('error', error);
  await expect(dice.open()).rejects.toThrow('No WebGL'); expect(dice.state).toBe('error');
  expect(error).toHaveBeenCalledTimes(1); await dice.open(); expect(dice.state).toBe('ready'); dice.destroy();
});

test('destroy during pending initialization aborts and disposes late runtime without ready/open events', async () => {
  const f = fixture(); let finish!: (runtime: BrowserRuntime) => void; let signal: AbortSignal | undefined;
  const Dice = createFreeDiceClass(options => { signal = options.signal; return new Promise(resolve => { finish = resolve; }); });
  const dice = new Dice({ container }), ready = vi.fn(), destroyed = vi.fn();
  dice.on('ready', ready); dice.on('destroy', destroyed);
  const opening = dice.open(); await Promise.resolve(); dice.destroy(); dice.destroy();
  expect(signal?.aborted).toBe(true); finish(f.runtime); expect(await opening).toBe(false);
  expect(f.runtime.dispose).toHaveBeenCalledTimes(1); expect(ready).not.toHaveBeenCalled(); expect(destroyed).toHaveBeenCalledTimes(1);
  expect(() => dice.open()).toThrow('destroyed'); expect(internalRuntime.has(dice)).toBe(false);
});

test('destroy from ready/result subscribers cannot reopen or deliver stale events', async () => {
  const f = fixture(); f.dice.on('ready', () => f.dice.destroy());
  expect(await f.dice.open()).toBe(false); expect(f.runtime.open).not.toHaveBeenCalled();
  const g = fixture(), late = vi.fn(); await g.dice.open();
  g.dice.on('result', () => g.dice.destroy()); g.dice.on('result', late);
  g.emit({ type: 'rollStart' }); g.emit({ type: 'settle', value }); g.emit({ type: 'result', value });
  expect(late).not.toHaveBeenCalled(); expect(g.runtime.dispose).toHaveBeenCalledTimes(1);
  g.emit({ type: 'error', error: new Error('Late callback') }); expect(g.dice.state).toBe('destroyed');
});
