import { expect, test, vi } from 'vitest';
import { createResultStore, validatePersistence } from '../../src/core/persistence';
import type { StorageAdapter } from '../../src/core/persistence';
import { createFreeDiceClass } from '../../src/core/controller';
import type { BrowserRuntime, RuntimeNotify } from '../../src/core/runtimeTypes';

const value = Object.freeze({ id: 'saved-roll', values: Object.freeze([2, 5] as const), total: 7 });
function memory() {
  const data = new Map<string, string>();
  return { data, getItem: vi.fn((key: string) => data.get(key) ?? null), setItem: vi.fn((key: string, value: string) => { data.set(key, value); }) };
}
function fixture(storage?: StorageAdapter) {
  let notify: RuntimeNotify = () => {};
  const runtime = { changeMode: vi.fn(async () => {}), canConfigure: () => true, restoreFaces: vi.fn(), open: vi.fn(), close: vi.fn(), reset: vi.fn(), configure: vi.fn(), dispose: vi.fn() } as unknown as BrowserRuntime;
  const Dice = createFreeDiceClass(async (_options, listener) => { notify = listener; return runtime; });
  const container = { append() {}, ownerDocument: { defaultView: { get localStorage() { if (!storage) throw new Error('Storage denied'); return storage; } } } } as unknown as HTMLElement;
  return { Dice, runtime, container, emit: (event: Parameters<RuntimeNotify>[0]) => notify(event) };
}

test('persistence validates explicit stable scopes and adapters without accessing storage', () => {
  const storage = memory();
  expect(validatePersistence(false)).toBe(false);
  const config = validatePersistence({ key: 'game:player:instance', storage }); expect(Object.isFrozen(config)).toBe(true);
  expect(storage.getItem).not.toHaveBeenCalled();
  for (const value of [true, null, {}, [], { key: ' ' }, { key: ' key' }, { key: 'x'.repeat(161) }, { key: 'x', extra: true }, { key: 'x', storage: {} }]) expect(() => validatePersistence(value)).toThrow(TypeError);
});

test('versioned successful record round-trips immutable values; separate keys remain isolated', () => {
  const storage = memory();
  const a = createResultStore({ key: 'a', storage }, () => undefined), b = createResultStore({ key: 'b', storage }, () => undefined);
  a.write(value); expect(storage.data.has('freedice:v1:a')).toBe(true); expect(b.read()).toBeUndefined();
  const restored = a.read()!; expect(restored).toEqual(value); expect(Object.isFrozen(restored)).toBe(true); expect(Object.isFrozen(restored.values)).toBe(true);
  expect(createResultStore({ key: 'a', storage }, () => undefined).read()).toEqual(value);
});

test('corrupt, oversized, wrong-version and invalid face/total records fail safely without overwriting data', () => {
  const storage = memory(), report = vi.fn(), store = createResultStore({ key: 'x', storage }, () => undefined, report);
  for (const raw of ['{bad', 'x'.repeat(1025), 'null', '[]', JSON.stringify({ ...value, version: 2 }), JSON.stringify({ ...value, version: 1, values: [0, 7] }), JSON.stringify({ ...value, version: 1, values: [2.5, 4.5] }), JSON.stringify({ ...value, version: 1, total: 8 }), JSON.stringify({ ...value, version: 1, id: '' })]) {
    storage.data.set('freedice:v1:x', raw); expect(store.read()).toBeUndefined(); expect(storage.data.get('freedice:v1:x')).toBe(raw);
  }
  expect(report).toHaveBeenCalledTimes(9); expect(storage.setItem).not.toHaveBeenCalled();
});

test('disabled and denied/quota-limited storage never throw or perform hidden fallback writes', () => {
  const fallback = vi.fn(() => { throw new Error('Denied'); }), report = vi.fn();
  const disabled = createResultStore(false, fallback, report); disabled.read(); disabled.write(value); expect(fallback).not.toHaveBeenCalled();
  const denied = createResultStore({ key: 'x' }, fallback, report); expect(denied.read()).toBeUndefined(); expect(() => denied.write(value)).not.toThrow();
  const broken = createResultStore({ key: 'x', storage: { getItem() { throw new Error('Denied'); }, setItem() { throw new Error('Quota'); } } }, () => undefined, report);
  broken.read(); broken.write(value); expect(report).toHaveBeenCalledTimes(4);
});

test('only exactly-once completed results persist; cancelled, incomplete and failed rolls preserve success', async () => {
  const storage = memory(), f = fixture(storage), dice = new f.Dice({ container: f.container, persistence: { key: 'player' } });
  try {
    expect(storage.getItem).not.toHaveBeenCalled(); await dice.open();
    f.emit({ type: 'dragStart' }); f.emit({ type: 'dragCancel' });
    f.emit({ type: 'rollStart' }); f.emit({ type: 'settle', value });
    expect(storage.setItem).not.toHaveBeenCalled();
    f.emit({ type: 'result', value }); f.emit({ type: 'result', value }); expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(f.runtime.restoreFaces).toHaveBeenLastCalledWith([2, 5]);
    dice.close(); await dice.open(); f.emit({ type: 'rollStart' }); f.emit({ type: 'error', error: new Error('Roll failed') });
    expect(storage.setItem).toHaveBeenCalledTimes(1); expect(dice.lastResult).toEqual(value);
  } finally { dice.destroy(); }
});

test('new instance restores saved faces without result delivery or a new storage write', async () => {
  const storage = memory(); createResultStore({ key: 'player', storage }, () => undefined).write(value);
  const f = fixture(storage), dice = new f.Dice({ container: f.container, persistence: { key: 'player' } }), result = vi.fn(); dice.on('result', result);
  try {
    await dice.open(); expect(dice.lastResult).toEqual(value); expect(f.runtime.restoreFaces).toHaveBeenCalledWith([2, 5]);
    expect(result).not.toHaveBeenCalled(); expect(storage.setItem).toHaveBeenCalledTimes(1);
    dice.close(); await dice.open(); expect(storage.setItem).toHaveBeenCalledTimes(1);
  } finally { dice.destroy(); }
});

test('scope updates discard prior display cache, reject while rolling, and do not leak between scopes', async () => {
  const storage = memory(); createResultStore({ key: 'a', storage }, () => undefined).write(value);
  const f = fixture(storage), dice = new f.Dice({ container: f.container, persistence: { key: 'a' } });
  try {
    await dice.open(); expect(dice.lastResult).toEqual(value);
    dice.updateConfig({ volume: .3 }); expect(dice.lastResult).toEqual(value);
    dice.updateConfig({ persistence: { key: 'b' } }); expect(dice.lastResult).toBeUndefined(); expect(f.runtime.restoreFaces).toHaveBeenLastCalledWith(undefined);
    f.emit({ type: 'rollStart' }); expect(dice.updateConfig({ persistence: { key: 'a' } })).toBe(false);
    expect(dice.config.persistence).toEqual({ key: 'b' }); expect(storage.setItem).toHaveBeenCalledTimes(1);
  } finally { dice.destroy(); }
});

test('nonfatal persistence errors leave initialization/rolling usable and allow safe destruction from diagnostics', async () => {
  const f = fixture(), dice = new f.Dice({ container: f.container, persistence: { key: 'x' } }), report = vi.fn();
  dice.on('persistenceError', report); await dice.open(); expect(dice.state).toBe('ready'); expect(report).toHaveBeenCalledTimes(1);
  f.emit({ type: 'rollStart' }); f.emit({ type: 'settle', value }); f.emit({ type: 'result', value });
  expect(dice.state).toBe('result'); expect(dice.lastResult).toEqual(value); expect(report).toHaveBeenCalledTimes(2); dice.destroy();
  const g = fixture(), second = new g.Dice({ container: g.container, persistence: { key: 'x' } });
  second.on('persistenceError', () => second.destroy()); expect(await second.open()).toBe(false); expect(second.state).toBe('destroyed');
});
