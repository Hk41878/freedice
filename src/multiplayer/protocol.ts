import type { FreeDiceSettings } from '../core/runtimeTypes';
import { validateSettings } from '../core/configuration';
import type { RollResult } from '../results/rollSession';
import { upwardFace } from '../results/upwardFace';
import { insideArea } from '../types/playingArea';
export const REPLICATION_LIMITS = Object.freeze({ hz: 30, packetBytes: 32768, frames: 120, reorder: 32, reorderMs: 500, timeoutMs: 2000 });
export type Mode = 'standalone' | 'controller' | 'spectator';
export interface Authority { sessionId: string; controllerId: string; epoch: number }
export interface Vector { x: number; y: number; z: number }
export interface Pose { position: Vector; rotation: Vector & { w: number } }
export const VISUAL_KEYS = ['diceSizeMm','diceColor','pipColor','glassOpacity','edgeOpacity','blur','showIndividualResults','animateResult','resultCountMs','showContinue','continueLabel'] as const;
export type ReplicaSettings = Pick<FreeDiceSettings, typeof VISUAL_KEYS[number]>;
export type PlaybackPhase = 'closed' | 'ready' | 'dragging' | 'charging' | 'returning' | 'rolling' | 'recovery' | 'settling' | 'result' | 'error';
export interface PlaybackFrame {
  phase: PlaybackPhase;
  rollId: string | null;
  dice: readonly [Pose, Pose];
  camera: Pose & { aspect: number; fov: number; near: number; far: number };
  stage: Vector;
  area: readonly {x:number;z:number}[];
  settings: ReplicaSettings;
  result: RollResult | null;
  resultElapsedMs: number;
  impacts: readonly { kind: 'dice' | 'table'; impulse: number }[];
}
export interface RollPacket extends Authority {
  version: 1; kind: 'keyframe' | 'frame'; sequence: number; time: number;
  ordinal: number; interactionId: string | null; frame: PlaybackFrame;
}
export type ReceiveStatus = 'accepted' | 'buffered' | 'duplicate' | 'stale' | 'malformed' | 'wrong-mode' | 'need-keyframe' | 'invalid-transition' | 'overflow';
export interface SpectatorResult { authority: Readonly<Authority>; result: RollResult; ordinal: number }
export interface PlaybackDiagnostic { reason: 'timeout' | 'gap' | 'overflow'; }
const number = (n: unknown, min: number, max: number): n is number => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
const integer = (n: unknown, min = 0): n is number => Number.isSafeInteger(n) && (n as number) >= min;
const text = (s: unknown, max = 200): s is string => typeof s === 'string' && s.length > 0 && s.length <= max;
const object = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o);
const keys = (o: Record<string, unknown>, allowed: readonly string[]) => Object.keys(o).length === allowed.length && Object.keys(o).every(key => allowed.includes(key));
export function validAuthority(value: unknown): value is Authority {
  return object(value) && text(value['sessionId']) && text(value['controllerId']) && integer(value['epoch'])
    && keys(value, ['sessionId','controllerId','epoch']);
}
function vector(v: unknown): v is Vector { return object(v) && keys(v,['x','y','z']) && ['x','y','z'].every(k => number(v[k], -100, 100)); }
function rotation(v: unknown): v is Pose['rotation'] {
  return object(v) && keys(v,['x','y','z','w']) && ['x','y','z','w'].every(k => number(v[k], -1.001, 1.001))
    && Math.abs(Math.hypot(v['x'] as number,v['y'] as number,v['z'] as number,v['w'] as number)-1) < .001;
}
function pose(v: unknown): v is Pose { return object(v) && keys(v,['position','rotation']) && vector(v['position']) && rotation(v['rotation']); }
export function replicaSettings(config: FreeDiceSettings): ReplicaSettings {
  return Object.fromEntries(VISUAL_KEYS.map(key => [key, config[key]])) as ReplicaSettings;
}
export function freezeData<T>(value: T): T {
  if (value && typeof value === 'object') { Object.values(value).forEach(freezeData); Object.freeze(value); } return value;
}
export function validatePacket(input: unknown): RollPacket | undefined {
  try {
    let parsed = false;
    if (typeof input === 'string') {
      if (input.length > REPLICATION_LIMITS.packetBytes || new TextEncoder().encode(input).length > REPLICATION_LIMITS.packetBytes) return;
      input = JSON.parse(input) as unknown; parsed = true;
    }
    if (!object(input) || !keys(input,['version','kind','sessionId','controllerId','epoch','sequence','time','ordinal','interactionId','frame'])
      || input['version'] !== 1 || !['keyframe','frame'].includes(input['kind'] as string)
      || !text(input['sessionId']) || !text(input['controllerId']) || !integer(input['epoch']) || !integer(input['sequence'],1)
      || !number(input['time'],0,Number.MAX_SAFE_INTEGER) || !integer(input['ordinal'])
      || !(input['interactionId'] === null || text(input['interactionId']))) return;
    const f = input['frame'];
    if (!object(f) || !keys(f,['phase','rollId','dice','camera','stage','area','settings','result','resultElapsedMs','impacts'])
      || !['closed','ready','dragging','charging','returning','rolling','recovery','settling','result','error'].includes(f['phase'] as string)
      || !(f['rollId'] === null || text(f['rollId'])) || !Array.isArray(f['dice']) || f['dice'].length !== 2 || !f['dice'].every(pose)
      || !vector(f['stage']) || !number(f['resultElapsedMs'],0,2000)) return;
    const c = f['camera'];
    if (!object(c) || !keys(c,['position','rotation','aspect','fov','near','far']) || !vector(c['position']) || !rotation(c['rotation'])
      || !number(c['aspect'],.1,10) || !number(c['fov'],10,170) || !number(c['near'],.00001,1) || !number(c['far'],1,1000) || c['far'] <= c['near']) return;
    const area = f['area'];
    if (!Array.isArray(area) || area.length !== 4 || !area.every(p => object(p) && keys(p,['x','z']) && number(p['x'],-10,10) && number(p['z'],-10,10))) return;
    for (let i=0;i<4;i++) { const a=area[i] as {x:number;z:number}, b=area[(i+1)%4] as typeof a, d=area[(i+2)%4] as typeof a;
      if ((b.x-a.x)*(d.z-b.z)-(b.z-a.z)*(d.x-b.x) <= 1e-10) return; }
    if(!(f['dice'] as Pose[]).every(die=>number(die.position.y,0,.6)&&number(die.position.x,-10,10)&&number(die.position.z,-10,10)&&insideArea(die.position,area,-.001)))return;
    const settings=f['settings'];
    if (!object(settings) || !keys(settings,VISUAL_KEYS)) return;
    validateSettings(settings);
    const impacts=f['impacts'];
    if (!Array.isArray(impacts) || impacts.length>8 || !impacts.every(p=>object(p) && keys(p,['kind','impulse']) && ['dice','table'].includes(p['kind'] as string) && number(p['impulse'],0,1))) return;
    const value=f['result'];
    if (value !== null) {
      if (!object(value) || !keys(value,['id','values','total']) || !text(value['id']) || value['id']!==f['rollId']
        || !Array.isArray(value['values']) || value['values'].length!==2 || !value['values'].every(n=>integer(n,1)&&n<=6)
        || value['total']!==value['values'][0]+value['values'][1] || !['settling','result'].includes(f['phase'] as string)) return;
      for(let i=0;i<2;i++) { const die=f['dice'][i] as Pose;
        if(upwardFace(die.rotation)!==value['values'][i] || Math.abs(die.position.y-(settings['diceSizeMm'] as number)/2000)>.0011
          || !insideArea(die.position,area,(settings['diceSizeMm'] as number)/2000-.001)) return; }
    } else if (['settling','result'].includes(f['phase'] as string)) return;
    if (['rolling','recovery','settling','result'].includes(f['phase'] as string) && (!f['rollId'] || !input['interactionId'] || input['ordinal']===0)) return;
    if (['dragging','charging','returning'].includes(f['phase'] as string) && (!input['interactionId'] || input['ordinal']===0 || f['rollId']!==null)) return;
    if (['ready','closed'].includes(f['phase'] as string) && (f['rollId']!==null || input['interactionId']!==null)) return;
    const encoded=JSON.stringify(input);
    if(new TextEncoder().encode(encoded).length>REPLICATION_LIMITS.packetBytes) return;
    return parsed ? freezeData(input as unknown as RollPacket) : validatePacket(encoded);
  } catch { return undefined; }
}
