import type { RollResult } from '../src/results/rollSession';
export const COUNT_MS = 450;
export function createResultPresentation(panel: HTMLElement, onContinue: () => void,
  reducedMotion:()=>boolean=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false) {
  const total = panel.querySelector<HTMLElement>('[data-total]')!;
  const values = panel.querySelector<HTMLElement>('[data-values]')!;
  const announcement = panel.querySelector<HTMLElement>('[data-announcement]');
  const button = panel.querySelector<HTMLButtonElement>('button')!;
  let result: RollResult | undefined;
  let elapsed = 0, lastId='';
  let disposed = false, announced=false;
  let previousFocus:HTMLElement|undefined;
  const announce=()=>{if(!announced&&result){announced=true;if(announcement)announcement.textContent=`${result.values[0]} plus ${result.values[1]}. Total ${result.total}.`;}};
  const proceed = () => { if (result && !disposed) { result = undefined; onContinue(); } };
  button.addEventListener('click', proceed);
  const reset = () => {
    result = undefined; elapsed = 0; panel.hidden = true; delete panel.dataset['rollId']; total.textContent = ''; values.textContent = '';
    if(announcement)announcement.textContent='';
    if(panel.ownerDocument?.activeElement===button)previousFocus?.focus?.();previousFocus=undefined;
  };
  reset();
  return {
    show(value: RollResult) {
      if (disposed||lastId===value.id) return;
      lastId=value.id; result = value; elapsed = 0; announced=false; panel.hidden = false;
      values.textContent = `Die A: ${value.values[0]} · Die B: ${value.values[1]}`;
      total.textContent = '0'; total.setAttribute('aria-label', `Total ${value.total}`);
      panel.dataset['rollId'] = value.id;
      previousFocus=panel.ownerDocument?.activeElement as HTMLElement|undefined;button.focus?.();
      if(reducedMotion()){elapsed=COUNT_MS;total.textContent=String(value.total);announce();}
    },
    advance(milliseconds: number) {
      if (!result || disposed || !Number.isFinite(milliseconds) || milliseconds < 0) return;
      elapsed = Math.min(COUNT_MS, elapsed + milliseconds);
      total.textContent = String(Math.round(result.total * (1 - Math.pow(1 - elapsed / COUNT_MS, 3))));
      if(elapsed===COUNT_MS)announce();
    },
    reset,
    dispose() { if (!disposed) { disposed = true; button.removeEventListener('click', proceed); reset(); } },
  };
}
