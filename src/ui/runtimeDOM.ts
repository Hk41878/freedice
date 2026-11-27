import glassCSS from './glass.css?inline';
import runtimeCSS from './runtime.css?inline';
import type { RuntimeOptions } from '../core/runtimeTypes';
export function createRuntimeDOM(options: RuntimeOptions) {
  const doc = options.container.ownerDocument;
  const host = doc.createElement('div');
  host.dataset['freedice'] = '';
  const root = host.attachShadow({mode: 'open'});
  root.innerHTML = `<style>${glassCSS}\n${runtimeCSS}</style><section class="fd-glass" aria-label="Dice rolling overlay" hidden><p id="runtime-mode" role="status" hidden></p><div id="scene" aria-label="Two white D6 dice"><div id="gesture-zone" aria-label="Swipe upward from here"></div><div id="release-line" hidden></div><section id="result-panel" aria-label="Roll result" hidden><div class="result-heading">Roll complete</div><div data-values></div><div class="result-total-label">Total</div><output data-total aria-live="off"></output><p data-announcement role="status" aria-live="polite" class="sr-only"></p><button type="button">Continue</button></section></div></section>`;
  const glass = root.querySelector<HTMLElement>('.fd-glass')!;
  glass.style.setProperty('--fd-max-width', `${options.maxWidth}px`);
  const resultPanel = root.querySelector<HTMLElement>('#result-panel')!;
  resultPanel.querySelector('button')!.textContent = options.continueLabel;
  options.container.append(host);
  return { host, glass, resultPanel, container: root.querySelector<HTMLElement>('#scene')!,
    zone: root.querySelector<HTMLElement>('#gesture-zone')!, line: root.querySelector<HTMLElement>('#release-line')!,
    scrollable: [] as HTMLElement[], dispose() { host.remove(); },
  };
}
