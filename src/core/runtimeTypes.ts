import type { Authority, Mode, PlaybackDiagnostic, PlaybackFrame, RollPacket, ReceiveStatus, SpectatorResult } from '../multiplayer/protocol';
import type { PhysicsSettings } from './configuration';
import type { PersistenceConfig } from './persistence';
import type { createCollisionAudio } from '../audio/collisionAudio';
import type { createVibrationFeedback } from '../input/vibrationFeedback';
import type { Group } from 'three';
import type { DicePhysics } from '../physics/createPhysics';
import type { RollResult } from '../results/rollSession';

export type FreeDiceState = 'closed' | 'initializing' | 'ready' | 'dragging' | 'rolling' | 'settling' | 'result' | 'error' | 'recovery' | 'destroyed';
export interface FreeDiceOptions {
  /** Parent for the instance-owned overlay host; defaults to document.body. */
  container?: HTMLElement;
  diceCount?: 2;
  diceType?: 'D6';
  diceSizeMm?: number;
  diceColor?: string;
  pipColor?: string;
  glassOpacity?: number;
  edgeOpacity?: number;
  blur?: 'adaptive' | 'subtle' | 'reduced' | 'off';
  maxHeight?: number;
  maxPixelRatio?: number;
  rollingAngle?: 45;
  resultAngle?: 90;
  transitionMs?: number;
  showIndividualResults?: boolean;
  animateResult?: boolean;
  resultCountMs?: number;
  showContinue?: boolean;
  physics?: Partial<PhysicsSettings>;
  mode?: 'standalone' | 'controller' | 'spectator';
  bufferMs?: number;
  maxWidth?: number;
  sound?: boolean;
  vibration?: boolean;
  volume?: number;
  continueLabel?: string;
  /** Opt-in local display cache; use an account/game/instance-scoped stable key. */
  persistence?: PersistenceConfig;
}
export type FreeDiceSettings = Required<Omit<FreeDiceOptions, 'container' | 'physics'>> & { physics: Readonly<PhysicsSettings> };
export type FreeDiceUpdate = Partial<Omit<FreeDiceSettings, 'physics'>> & { physics?: Partial<PhysicsSettings> };
export type RuntimeOptions = FreeDiceSettings & { container: HTMLElement; signal: AbortSignal };
export interface FreeDiceEvents {
  runtimeMode: { mode: 'physical' | 'fallback'; reason?: string };
  replication: RollPacket;
  spectatorResult: SpectatorResult;
  playbackError: PlaybackDiagnostic;
  ready: undefined;
  open: undefined;
  dragStart: undefined;
  dragCancel: undefined;
  rollStart: undefined;
  settle: RollResult;
  result: RollResult;
  close: undefined;
  error: Error;
  destroy: undefined;
  /** Nonfatal storage diagnostic; does not change the rolling state. */
  persistenceError: Error;
}
export type RuntimeEvent =
  | { type: 'runtimeMode'; value: FreeDiceEvents['runtimeMode'] }
  | { type: 'frame'; seconds: number; frame: PlaybackFrame }
  | { type: 'tick'; seconds: number }
  | { type: 'settle' | 'result'; value: RollResult }
  | { type: 'error'; error: Error }
  | { type: 'status'; value: string }
  | { type: 'step'; seconds: number }
  | { type: 'continue' | 'controls' | 'rollStart' | 'dragStart' | 'dragCancel' | 'recovery' | 'idle' };
export type RuntimeNotify = (event: RuntimeEvent) => void;
/** Internal capabilities used by the demo adapter, never exported from the package entry. */
export interface BrowserRuntime {
  snapshot(): PlaybackFrame;
  applyRemote(frame: PlaybackFrame): void;
  changeMode(mode: Mode, authorized: boolean): Promise<void>;
  activateAudio(): Promise<boolean>;
  canConfigure(): boolean;
  restoreFaces(values: readonly [number, number] | undefined): void;
  open(): void; close(): void; reset(): void; dispose(): void; configure(config: FreeDiceSettings): void;
  debug: {
    audio: ReturnType<typeof createCollisionAudio>;
    haptics: ReturnType<typeof createVibrationFeedback>;
    dice: readonly [Group, Group];
    idle(): boolean; inspect(value: string): void; roll(): void; start(): void; stop(): void;
    allowScroll(regions: HTMLElement[]): void; setBusy(value: boolean): void; replacePhysics(next: DicePhysics): Promise<boolean>;
  };
}
export type RuntimeFactory = (options: RuntimeOptions, notify: RuntimeNotify) => Promise<BrowserRuntime>;

export interface FreeDiceAPI {
  readonly state: FreeDiceState;
  readonly config: Readonly<FreeDiceSettings>;
  readonly lastResult: RollResult | undefined;
  readonly authority: Readonly<Authority> | undefined;
  initialize(): Promise<void>;
  open(): Promise<boolean>;
  close(): boolean;
  reset(): boolean;
  updateConfig(options: FreeDiceUpdate): boolean;
  on<K extends keyof FreeDiceEvents>(event: K, listener: (value: FreeDiceEvents[K]) => void): () => void;
  off<K extends keyof FreeDiceEvents>(event: K, listener: (value: FreeDiceEvents[K]) => void): void;
  setAuthority(authority: Authority | null, mode?: Mode): Promise<boolean>;
  receive(packet: unknown): ReceiveStatus;
  getPlaybackSnapshot(): RollPacket | undefined;
  activateAudio(): Promise<boolean>;
  destroy(): void;
}
