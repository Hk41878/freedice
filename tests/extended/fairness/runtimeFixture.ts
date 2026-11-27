import { setMaxListeners } from 'node:events';
import { vi } from 'vitest';
class Element extends EventTarget {
  style = { setProperty: vi.fn(), touchAction: '', userSelect: '', overflow: '', overscrollBehavior: '', position: '', top: '', left: '', width: '' };
  dataset: Record<string, string> = {};
  hidden = false; textContent = ''; offsetWidth = 232; offsetHeight = 160;
  children: Element[] = []; parent: Element | undefined; root: Root | undefined;
  attributes = new Map<string, string>();
  constructor(readonly ownerDocument: Doc) { super(); }
  append(element: Element) { element.parent = this; this.children.push(element); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); }
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: this.ownerDocument.width, height: this.ownerDocument.height }; }
  getAttribute(key: string) { return this.attributes.get(key) ?? null; }
  setAttribute(key: string, value: string) { this.attributes.set(key, value); }
  removeAttribute(key: string) { this.attributes.delete(key); }
  getRootNode() { return this.root ?? this.ownerDocument; }
  focus() { if (this.root) this.root.activeElement = this; this.ownerDocument.activeElement = this; }
  querySelector(selector: string) { return this.root?.querySelector(selector) ?? null; }
  attachShadow() { const root = new Root(this.ownerDocument); this.root = root; return root; }
  setPointerCapture = vi.fn(); hasPointerCapture() { return false; } releasePointerCapture() {}
}
class Root {
  activeElement: Element | undefined;
  nodes = new Map<string, Element>();
  constructor(readonly doc: Doc) {}
  set innerHTML(html: string) {
    for (const match of html.matchAll(/<(section|div|button|output|p)\b([^>]*)>/g)) {
      const node = new Element(this.doc); node.root = this;
      const attrs = match[2]!;
      for (const attr of attrs.matchAll(/id="([^"]+)"/g)) this.nodes.set(`#${attr[1]}`, node);
      if (attrs.includes('class="fd-glass"')) this.nodes.set('.fd-glass', node);
      for (const name of ['values', 'total', 'announcement']) if (attrs.includes(`data-${name}`)) this.nodes.set(`[data-${name}]`, node);
      if (match[1] === 'button') this.nodes.set('button', node);
    }
  }
  querySelector(selector: string) { return this.nodes.get(selector) ?? null; }
}
class Doc extends EventTarget {
  constructor(readonly width=400,readonly height=800){super();}
  body = new Element(this); documentElement = new Element(this); activeElement: Element | undefined; hidden = false;
  frames = new Map<number, FrameRequestCallback>(); serial = 0;
  tick(time:number) { const pending=[...this.frames.values()];this.frames.clear();pending.forEach(callback=>callback(time)); }
  defaultView = Object.assign(new EventTarget(), { requestAnimationFrame:(callback:FrameRequestCallback)=>{this.frames.set(++this.serial,callback);return this.serial;}, cancelAnimationFrame:(id:number)=>{this.frames.delete(id);}, performance: globalThis.performance, devicePixelRatio: 1, scrollX: 0, scrollY: 50, scrollTo: vi.fn() });
  createElement() { return new Element(this); }
}
export function environment(width=400,height=800) {
  const doc = new Doc(width,height), observers: { disconnected: boolean }[] = [];
  setMaxListeners(64,doc,doc.defaultView); // Node-only doubles: two resize listeners per independent instance.
  vi.stubGlobal('document', doc); vi.stubGlobal('window', doc.defaultView);
  vi.stubGlobal('ResizeObserver', class { disconnected = false; constructor() { observers.push(this); } observe() {} disconnect() { this.disconnected = true; } });
  return { doc, observers };
}
