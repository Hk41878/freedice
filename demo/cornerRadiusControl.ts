import type { BufferGeometry, Mesh } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { D6_SIZE, D6_VISUAL_RADIUS } from '../src/types/diceDimensions';

/** Temporary demo tool. Original shared geometry remains owned by D6 resources. */
export function bindCornerRadiusControl(elements: {
  panel: HTMLElement; slider: HTMLInputElement; output: HTMLOutputElement; reset: HTMLButtonElement;
}, bodies: readonly Mesh[], allowed: () => boolean, changed: () => void) {
  const original = bodies[0]!.geometry;
  let replacement: BufferGeometry | undefined;
  let selected = D6_VISUAL_RADIUS * 1000;
  let disposed = false;
  const display = () => { elements.slider.value = selected.toFixed(1); elements.output.value = `${selected.toFixed(1)} mm`; };
  const update = () => {
    const disabled = disposed || !allowed();
    elements.slider.disabled = disabled; elements.reset.disabled = disabled;
  };
  const select = (millimeters: number) => {
    if (disposed || !allowed() || !Number.isFinite(millimeters) || millimeters < .5 || millimeters > 4) { display(); return; }
    const next = Math.round(millimeters * 10) / 10;
    if (next === selected) { display(); return; }
    const geometry = next === D6_VISUAL_RADIUS * 1000 ? original : new RoundedBoxGeometry(D6_SIZE,D6_SIZE,D6_SIZE,4,next/1000);
    bodies.forEach(body => { body.geometry = geometry; });
    replacement?.dispose();
    replacement = geometry === original ? undefined : geometry;
    selected = next; display(); changed();
  };
  const input = () => select(elements.slider.valueAsNumber);
  const reset = () => select(D6_VISUAL_RADIUS * 1000);
  const stop = (event: Event) => event.stopPropagation();
  const events = ['pointerdown','pointermove','pointerup','click'] as const;
  events.forEach(event => elements.panel.addEventListener(event,stop));
  elements.slider.addEventListener('input',input); elements.reset.addEventListener('click',reset);
  display(); elements.slider.disabled = true; elements.reset.disabled = true;
  return {update,
    dispose() {
      if (disposed) return; disposed = true;
      elements.slider.removeEventListener('input',input); elements.reset.removeEventListener('click',reset);
      events.forEach(event => elements.panel.removeEventListener(event,stop));
      bodies.forEach(body => { body.geometry = original; }); replacement?.dispose(); replacement = undefined; update();
    },
  };
}
