import { createFreeDiceClass } from './core/controller';
import { createBrowserRuntime } from './core/browserRuntime';
/** Framework-independent, instance-owned FreeDice overlay. No DOM work occurs at import/construction. */
export class FreeDice extends createFreeDiceClass(createBrowserRuntime) {}
export type { FreeDiceOptions, FreeDiceSettings, FreeDiceUpdate, FreeDiceState, FreeDiceEvents } from './core/runtimeTypes';
export type { RollResult } from './results/rollSession';
/** @deprecated Foundation smoke marker; use FreeDice for runtime integration. */
export const foundationBuild = true;
export type { PersistenceConfig, PersistenceOptions, StorageAdapter } from './core/persistence';
export type { PhysicsSettings } from './core/configuration';
export type { Authority, Mode, RollPacket, PlaybackFrame, ReceiveStatus, SpectatorResult, PlaybackDiagnostic } from './multiplayer/protocol';
