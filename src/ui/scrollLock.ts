/** Instance-owned page lock with reversible inline styles and nonpassive touch guard. */
export function lockPageScroll(overlay: HTMLElement, scrollable?: HTMLElement | readonly HTMLElement[]): () => void {
  const x = window.scrollX, y = window.scrollY;
  const nodes = [document.documentElement, document.body];
  const saved = nodes.map(node => node.getAttribute('style'));
  const regions:readonly HTMLElement[]=scrollable ? (Array.isArray(scrollable)?scrollable:[scrollable as HTMLElement]) : [];
  const prevent = (event: Event) => {
    // Debug panel scroll is contained inside its own fixed dimensions.
    if (event.target instanceof Node && regions.some(region=>region.contains(event.target as Node))) return;
    event.preventDefault();
  };
  nodes.forEach(node => { node.style.overflow = 'hidden'; node.style.overscrollBehavior = 'none'; });
  document.body.style.position = 'fixed'; document.body.style.top = `${-y}px`;
  document.body.style.left = `${-x}px`; document.body.style.width = '100%';
  const touchAction = overlay.style.touchAction;
  overlay.style.touchAction = 'none';
  document.addEventListener('touchmove', prevent, { passive: false });
  document.addEventListener('wheel', prevent, { passive: false });
  let active = true;
  return () => {
    if (!active) return; active = false;
    nodes.forEach((node,i) => { const value=saved[i]; if (value == null) node.removeAttribute('style'); else node.setAttribute('style',value); });
    document.removeEventListener('touchmove',prevent); document.removeEventListener('wheel',prevent);
    overlay.style.touchAction = touchAction;
    window.scrollTo(x,y);
  };
}
