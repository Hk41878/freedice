import { createFreeDiceClass } from './core/controller';
import type { RuntimeFactory } from './core/runtimeTypes';
const createBrowserRuntime: RuntimeFactory = async (options, notify) => {
  const runtime = await import('./core/browserRuntime');
  if (options.signal.aborted) throw new Error('Initialization cancelled');
  try { const created = await runtime.createBrowserRuntime(options, notify); notify({type:'runtimeMode',value:{mode:'physical'}}); return created; }
  catch (cause) {
    const { RuntimeUnavailable } = await import('./fallback/unavailable');
    if (!(cause instanceof RuntimeUnavailable) || options.signal.aborted) throw cause;
    const fallback = await import('./fallback/runtime');
    return fallback.createFallbackRuntime(options, notify, cause.message);
  }
};
/** Framework-independent, instance-owned FreeDice overlay. No DOM work occurs at import/construction. */
export class FreeDice extends createFreeDiceClass(createBrowserRuntime) {}
export type { FreeDiceOptions, FreeDiceSettings, FreeDiceUpdate, FreeDiceState, FreeDiceEvents } from './core/runtimeTypes';
export type { RollResult } from './results/rollSession';
/** @deprecated Foundation smoke marker; use FreeDice for runtime integration. */
export const foundationBuild = true;
export type { PersistenceConfig, PersistenceOptions, StorageAdapter } from './core/persistence';
export type { PhysicsSettings } from './core/configuration';
export type { Authority, Mode, RollPacket, PlaybackFrame, ReceiveStatus, SpectatorResult, PlaybackDiagnostic } from './multiplayer/protocol';
