import { expect, test } from 'vitest';
import { createAdaptiveQuality } from '../../src/rendering/adaptiveQuality';
function sample(policy: ReturnType<typeof createAdaptiveQuality>, fps: number, duration: number) {
  for (let i = 0; i < fps * duration; i++) policy.sample(1 / fps);
  return policy.current;
}
test('capability hint selects bounded presentation settings, unknown capability retains approved quality', () => {
  expect(createAdaptiveQuality().current).toEqual({tier:'high',dpr:2,blur:'subtle'});
  expect(createAdaptiveQuality(4).current.tier).toBe('medium');
  expect(createAdaptiveQuality(NaN).current.tier).toBe('high');
});
test('sustained poor cadence degrades with cooldown and recovers only after sustained good cadence', () => {
  const quality = createAdaptiveQuality();
  expect(sample(quality, 30, 5).tier).toBe('medium');
  expect(sample(quality, 30, 4).tier).toBe('medium');
  expect(sample(quality, 30, 12).tier).toBe('low');
  expect(sample(quality, 60, 8).tier).toBe('low');
  expect(sample(quality, 60, 16).tier).toBe('medium');
});
test('hidden time, pauses and isolated stalls never force quality changes', () => {
  const quality = createAdaptiveQuality();
  for (let i=0;i<100;i++) { quality.sample(.05,false); quality.sample(1); quality.sample(NaN); }
  expect(quality.current.tier).toBe('high');
  expect(sample(quality,60,30).tier).toBe('high');
});
