import { validatePersistence } from './persistence';
import type { FreeDiceOptions, FreeDiceSettings, FreeDiceUpdate } from './runtimeTypes';
export interface PhysicsSettings {
  gravity: number; massGrams: number; friction: number; restitution: number;
  linearDamping: number; angularDamping: number;
}
export const DEFAULT_PHYSICS: Readonly<PhysicsSettings> = Object.freeze({ gravity: 9.81, massGrams: 5, friction: .5, restitution: .3, linearDamping: .1, angularDamping: .15 });
export const DEFAULTS: FreeDiceSettings = Object.freeze({ diceCount: 2, diceType: 'D6', maxWidth: 600, maxHeight: 0,
  sound: true, vibration: false, volume: .45, continueLabel: 'Continue', persistence: false,
  diceSizeMm: 16, diceColor: '#ffffff', pipColor: '#000000', glassOpacity: .06, edgeOpacity: .30,
  blur: 'adaptive', maxPixelRatio: 2, rollingAngle: 45, resultAngle: 90, transitionMs: 700,
  showIndividualResults: true, animateResult: true, resultCountMs: 450, showContinue: true,
  physics: DEFAULT_PHYSICS, mode: 'standalone', bufferMs: 100,
});
const range = (value: unknown, min: number, max: number) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
export function validateSettings(input: FreeDiceOptions | FreeDiceUpdate, current = DEFAULTS): FreeDiceSettings {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Invalid FreeDice configuration');
  const allowed = [...Object.keys(DEFAULTS), 'container'];
  if (Object.keys(input).some(key => !allowed.includes(key))) throw new TypeError('Unknown FreeDice option');
  if (input.physics !== undefined && (!input.physics || typeof input.physics !== 'object' || Array.isArray(input.physics)
    || Object.keys(input.physics).some(key => !Object.hasOwn(DEFAULT_PHYSICS, key)))) throw new TypeError('Invalid physics options');
  const { container: _container, ...fields } = input as FreeDiceOptions;
  void _container;
  const result = { ...current, ...fields, physics: Object.freeze({ ...current.physics, ...input.physics }) };
  if (result.diceCount !== 2 || result.diceType !== 'D6' || result.rollingAngle !== 45 || result.resultAngle !== 90
    || !range(result.maxWidth, 1, 10000) || !range(result.maxHeight, 0, 10000) || (result.maxHeight > 0 && result.maxHeight < 240)
    || !range(result.volume, 0, 1) || !range(result.diceSizeMm, 12, 20) || !range(result.glassOpacity, 0, .25)
    || !range(result.edgeOpacity, 0, 1) || !range(result.maxPixelRatio, 1, 2) || !range(result.transitionMs, 0, 2000)
    || !range(result.resultCountMs, 0, 2000) || !range(result.bufferMs, 50, 500)
    || !['adaptive', 'subtle', 'reduced', 'off'].includes(result.blur)
    || !['standalone', 'controller', 'spectator'].includes(result.mode)
    || ![result.diceColor, result.pipColor].every(color => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color))
    || ![result.sound, result.vibration, result.showIndividualResults, result.animateResult, result.showContinue].every(value => typeof value === 'boolean')
    || typeof result.continueLabel !== 'string' || !result.continueLabel.trim() || result.continueLabel.length > 200) throw new TypeError('Invalid FreeDice options');
  const p = result.physics;
  if (!range(p.gravity, 1, 20) || !range(p.massGrams, 1, 20) || !range(p.friction, 0, 1) || !range(p.restitution, 0, .8)
    || !range(p.linearDamping, 0, 2) || !range(p.angularDamping, 0, 2)) throw new TypeError('Physics option outside supported range');
  // Conservative energy/containment and dissipation envelope, not a fairness certification.
  const speed = .003 / (p.massGrams / 1000);
  if (speed * speed / (2 * p.gravity) > .35 || (p.restitution > .6 && p.friction < .02)
    || (p.friction === 0 && p.linearDamping === 0) || (p.friction === 0 && p.angularDamping === 0)) throw new TypeError('Unsafe physics combination: launch energy or insufficient dissipation');
  result.persistence = validatePersistence(result.persistence);
  return Object.freeze(result);
}
