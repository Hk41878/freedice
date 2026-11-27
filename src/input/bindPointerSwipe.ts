import type { Point, SwipeGesture } from './swipeGesture';

/** Capture and scroll suppression apply only to the dedicated gesture hit area. */
export function bindPointerSwipe(element: HTMLElement, gesture: SwipeGesture, options: {
  bounds(): DOMRect; map(x: number, y: number): Point | null; enabled(): boolean;
}) {
  const doc = element.ownerDocument;
  const win = doc.defaultView!;
  const oldTouch = element.style.touchAction;
  const oldSelect = element.style.userSelect;
  element.style.touchAction = 'pinch-zoom'; element.style.userSelect = 'none';
  let active: number | undefined;
  let rectKey = '';
  let disposed = false;
  const signature = () => { const b = options.bounds(); return `${b.x}/${b.y}/${b.width}/${b.height}`; };
  const releaseCapture = () => {
    const id = active; active = undefined;
    if (id !== undefined && element.hasPointerCapture(id)) element.releasePointerCapture(id);
  };
  const cancel = () => { gesture.cancel(); releaseCapture(); };
  const sample = (event: PointerEvent) => {
    const world = options.map(event.clientX, event.clientY);
    return world ? { x: event.clientX, y: event.clientY, time: event.timeStamp, world } : null;
  };
  const down = (event: PointerEvent) => {
    if (!disposed && active === event.pointerId && event.isPrimary && !element.hasPointerCapture(active)) cancel();
    if (disposed || active !== undefined || !options.enabled() || !event.isPrimary || event.button !== 0) return;
    const point = sample(event);
    if (!point || !gesture.begin(event.pointerId, point, options.bounds().height)) return;
    // A dragStart subscriber may destroy the instance synchronously.
    if (disposed) return;
    active = event.pointerId; rectKey = signature();
    try { element.setPointerCapture(active); } catch { cancel(); return; }
    event.preventDefault();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== active) return;
    if (rectKey !== signature() || (event.pointerType === 'mouse' && event.buttons === 0)) { cancel(); return; }
    const point = sample(event);
    if (!point) { cancel(); return; }
    gesture.move(event.pointerId, point);
    event.preventDefault();
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== active) return;
    if (rectKey !== signature()) { cancel(); return; }
    const point = sample(event);
    if (!point) { cancel(); return; }
    gesture.move(event.pointerId, point);
    gesture.end(event.pointerId); releaseCapture();
  };
  const interrupted = (event: PointerEvent) => { if (event.pointerId === active) cancel(); };
  const visibility = () => { if (doc.hidden) cancel(); };
  const resize = new ResizeObserver(() => { if (active !== undefined && rectKey !== signature()) cancel(); });
  resize.observe(element);
  element.addEventListener('pointerdown', down);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerup', up);
  element.addEventListener('pointercancel', interrupted);
  element.addEventListener('lostpointercapture', interrupted);
  win.addEventListener('resize', cancel); win.addEventListener('blur', cancel);
  doc.addEventListener('visibilitychange', visibility);
  return {
    cancel,
    dispose() {
      if (disposed) return;
      disposed = true; cancel(); gesture.dispose(); resize.disconnect();
      element.removeEventListener('pointerdown', down); element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up); element.removeEventListener('pointercancel', interrupted);
      element.removeEventListener('lostpointercapture', interrupted);
      win.removeEventListener('resize', cancel); win.removeEventListener('blur', cancel);
      doc.removeEventListener('visibilitychange', visibility);
      element.style.touchAction = oldTouch; element.style.userSelect = oldSelect;
    },
  };
}
