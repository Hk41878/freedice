/** Use the browser's standard API when present and keep its Navigator receiver. */
function nativeVibration() {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
    ? navigator.vibrate.bind(navigator)
    : undefined;
}

/** Optional, bounded haptics. Missing or rejected vibration is harmless. */
export function createVibrationFeedback(vibrate: ((milliseconds: number) => boolean) | undefined = nativeVibration(),
  clock: () => number = () => performance.now()) {
  let enabled = false, disposed = false, last = -Infinity, chargeLevel = 0;
  const cancelPulse = () => {
    try { vibrate?.(0); } catch { /* Optional platform feature. */ }
  };
  const pulse = (duration: number) => {
    if (!vibrate || !enabled || disposed) return;
    const now = clock();
    if (now - last < 100) return;
    try { vibrate(duration); last = now; } catch { /* Optional platform feature. */ }
  };
  return {
    supported: vibrate !== undefined,
    setEnabled(value: boolean) {
      if (disposed) return;
      enabled = value && vibrate !== undefined;
      if (!enabled) cancelPulse();
    },
    charge(value: number) {
      if (!Number.isFinite(value)) return;
      const level = Math.min(4, Math.floor(Math.max(0, value) * 4));
      if (level > chargeLevel) pulse(5 + level * 2);
      chargeLevel = level;
    },
    impact(impulse: number) {
      if (Number.isFinite(impulse) && impulse >= .0005) pulse(Math.round(8 + 12 * Math.min(1, impulse / .003)));
    },
    cancel() { chargeLevel = 0; cancelPulse(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelPulse();
    },
  };
}
