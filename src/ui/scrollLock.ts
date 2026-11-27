/** Shared host-page lock ownership only; gameplay and instance DOM stay independent. */
type Lock = { overlay: HTMLElement; regions: readonly HTMLElement[] };
const locks = new WeakMap<Document, { owners: Set<Lock>; release(): void }>();
export function lockPageScroll(overlay: HTMLElement, scrollable?: HTMLElement | readonly HTMLElement[]): () => void {
  const doc = overlay.ownerDocument ?? document;
  const win = doc.defaultView ?? window;
  const regions: readonly HTMLElement[] = scrollable ? (Array.isArray(scrollable) ? scrollable : [scrollable as HTMLElement]) : [];
  let shared = locks.get(doc);
  if (!shared) {
    const x = win.scrollX, y = win.scrollY;
    const nodes = [doc.documentElement, doc.body];
    const saved = nodes.map(node => node.getAttribute('style'));
    const owners = new Set<Lock>();
    const prevent = (event: Event) => {
      if (('touches' in event && (event as TouchEvent).touches.length > 1) || ('ctrlKey' in event && (event as WheelEvent).ctrlKey)) return;
      const path = event.composedPath();
      if ([...owners].some(owner => owner.regions.some(region => path.includes(region)))) return;
      event.preventDefault();
    };
    nodes.forEach(node => { node.style.overflow = 'hidden'; node.style.overscrollBehavior = 'none'; });
    doc.body.style.position = 'fixed'; doc.body.style.top = `${-y}px`;
    doc.body.style.left = `${-x}px`; doc.body.style.width = '100%';
    doc.addEventListener('touchmove', prevent, { passive: false });
    doc.addEventListener('wheel', prevent, { passive: false });
    shared = { owners, release() {
      nodes.forEach((node, i) => { const value = saved[i]; if (value == null) node.removeAttribute('style'); else node.setAttribute('style', value); });
      doc.removeEventListener('touchmove', prevent); doc.removeEventListener('wheel', prevent);
      win.scrollTo(x, y);
    } };
    locks.set(doc, shared);
  }
  const owner = { overlay, regions }; shared.owners.add(owner);
  const touchAction = overlay.style.touchAction; overlay.style.touchAction = 'pinch-zoom';
  let active = true;
  return () => {
    if (!active) return; active = false;
    overlay.style.touchAction = touchAction;
    shared.owners.delete(owner);
    if (!shared.owners.size) { locks.delete(doc); shared.release(); }
  };
}
