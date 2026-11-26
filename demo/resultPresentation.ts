import type { RollResult } from '../src/results/rollSession';
export const COUNT_MS = 450;
export function createResultPresentation(panel: HTMLElement, onContinue: () => void) {
  const total = panel.querySelector<HTMLElement>('[data-total]')!;
  const values = panel.querySelector<HTMLElement>('[data-values]')!;
  const button = panel.querySelector<HTMLButtonElement>('button')!;
  let result: RollResult | undefined;
  let elapsed = 0;
  let disposed = false;
  const proceed = () => { if (result && !disposed) { result = undefined; onContinue(); } };
  button.addEventListener('click', proceed);
  const reset = () => { result = undefined; elapsed = 0; panel.hidden = true; delete panel.dataset['rollId']; total.textContent = ''; values.textContent = ''; };
  reset();
  return {
    show(value: RollResult) {
      if (disposed) return;
      result = value; elapsed = 0; panel.hidden = false;
      values.textContent = `Die A: ${value.values[0]} · Die B: ${value.values[1]}`;
      total.textContent = '0'; total.setAttribute('aria-label', `Total ${value.total}`);
      panel.dataset['rollId'] = value.id;
    },
    advance(milliseconds: number) {
      if (!result || disposed || !Number.isFinite(milliseconds) || milliseconds < 0) return;
      elapsed = Math.min(COUNT_MS, elapsed + milliseconds);
      total.textContent = String(Math.round(result.total * (1 - Math.pow(1 - elapsed / COUNT_MS, 3))));
    },
    reset,
    dispose() { if (!disposed) { disposed = true; button.removeEventListener('click', proceed); reset(); } },
  };
}
