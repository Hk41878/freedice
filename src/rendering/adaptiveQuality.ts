export type QualityTier = 'high' | 'medium' | 'low';
const profiles = {
  high: { dpr: 2, blur: 'subtle' },
  medium: { dpr: 1.5, blur: 'reduced' },
  low: { dpr: 1, blur: 'off' },
} as const;
/** Presentation only: no physics time scaling, RNG, or simulation inputs. */
export function createAdaptiveQuality(cores?: number) {
  let level = Number.isFinite(cores) && cores! > 0 && cores! <= 4 ? 1 : 0;
  let elapsed = 0, frames = 0, sinceSwitch = 10, fastSeconds = 0;
  const tiers: readonly QualityTier[] = ['high', 'medium', 'low'];
  return {
    get current() { return { tier: tiers[level]!, ...profiles[tiers[level]!] }; },
    sample(seconds: number, visible = true) {
      if (!visible || !Number.isFinite(seconds) || seconds <= 0 || seconds >= .25) {
        elapsed = 0; frames = 0; fastSeconds = 0;
        return this.current;
      }
      sinceSwitch += seconds; elapsed += seconds; frames++;
      if (elapsed >= 4) {
        const fps = frames / elapsed;
        fastSeconds = fps >= 58 ? fastSeconds + elapsed : 0;
        if (sinceSwitch >= 10 && fps < 45 && level < 2) {
          level++; sinceSwitch = 0; fastSeconds = 0;
        } else if (sinceSwitch >= 15 && fastSeconds >= 16 && level > 0) {
          level--; sinceSwitch = 0; fastSeconds = 0;
        }
        elapsed = 0; frames = 0;
      }
      return this.current;
    },
  };
}
