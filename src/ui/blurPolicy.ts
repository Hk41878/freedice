/** Conservative, one-way per-instance degradation; provisional until device benchmarks. */
export function createBlurPolicy() {
  let elapsed = 0;
  let frames = 0;
  let mode: 'subtle' | 'reduced' | 'off' = 'subtle';
  return {
    sample(seconds: number) {
      // Ignore pause/resume and tab stalls. Never oscillate blur during a roll.
      if (Number.isFinite(seconds) && seconds > 0 && seconds < 0.1) {
        elapsed += seconds; frames++;
        if (elapsed >= 2) {
          const fps = frames / elapsed;
          if (fps < 30) mode = 'off';
          else if (fps < 50 && mode === 'subtle') mode = 'reduced';
          elapsed = 0; frames = 0;
        }
      }
      return mode;
    },
  };
}
