import { ACESFilmicToneMapping, HemisphereLight, DirectionalLight, Scene, WebGLRenderer } from 'three';
import { createCamera, resizeCamera } from '../camera/createCamera';

// Internal foundation interface, not a finalized library API.
type Renderer = Pick<WebGLRenderer, 'domElement' | 'setSize' | 'setPixelRatio' | 'render' | 'setAnimationLoop' | 'dispose'>;
export type ViewResult = { ok: true; view: ReturnType<typeof initialize> } | { ok: false; error: Error };

export function createView(container: HTMLElement, makeRenderer: () => Renderer = () => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  return renderer;
}): ViewResult {
  try {
    return { ok: true, view: initialize(container, makeRenderer()) };
  } catch (cause) {
    return { ok: false, error: cause instanceof Error ? cause : new Error(String(cause)) };
  }
}

function initialize(container: HTMLElement, renderer: Renderer) {
  const scene = new Scene();
  scene.background = null;
  const camera = createCamera();
  scene.add(new HemisphereLight(0xf4f7ff, 0x8c939a, .55));
  const light = new DirectionalLight(0xfff6ea, 2.4);
  light.position.set(3, 8, 4);
  scene.add(light);
  const fill = new DirectionalLight(0xe8f0ff, .25); fill.position.set(-5, 3, -2); scene.add(fill);
  const rim = new DirectionalLight(0xffffff, .35); rim.position.set(1, 4, -6); scene.add(rim);
  let disposed = false;
  let running = false, contextLost = false;
  let onContextLost: (() => void) | undefined;
  let onContextRestored: (() => void) | undefined;
  let observer: ResizeObserver | undefined;
  let onFrame: ((seconds: number) => void) | undefined;
  let lastTime: number | undefined;
  let lastSize = "";
  let pixelRatioCap = 2;
  const resize = () => {
    if (disposed) return;
    const { width, height } = container.getBoundingClientRect();
    const visible = width > 0 && height > 0;
    const ratio = Math.min(pixelRatioCap, Math.max(1, window.devicePixelRatio || 1));
    const key = `${width}/${height}/${ratio}`;
    if (key === lastSize) return visible;
    lastSize = key;
    renderer.setPixelRatio(ratio);
    renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    if (visible) resizeCamera(camera, width, height);
    return visible;
  };
  const stop = () => { running = false; lastTime = undefined; renderer.setAnimationLoop(null); };
  const loseContext = (event: Event) => {
    event.preventDefault();
    if (disposed || contextLost) return;
    contextLost = true; stop(); onContextLost?.();
  };
  const restoreContext = () => {
    if (disposed || !contextLost) return;
    contextLost = false; lastSize = ''; onContextRestored?.();
  };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stop();
    onFrame = undefined; onContextLost = undefined; onContextRestored = undefined;
    renderer.domElement.removeEventListener?.('webglcontextlost', loseContext);
    renderer.domElement.removeEventListener?.('webglcontextrestored', restoreContext);
    observer?.disconnect();
    window.removeEventListener('resize', resize);
    renderer.domElement.remove();
    scene.clear();
    renderer.dispose();
  };
  try {
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.addEventListener?.('webglcontextlost', loseContext);
    renderer.domElement.addEventListener?.('webglcontextrestored', restoreContext);
    container.append(renderer.domElement);
    resize();
    observer = new ResizeObserver(resize);
    observer.observe(container);
    window.addEventListener('resize', resize);
  } catch (cause) {
    dispose();
    throw cause;
  }
  return {
    scene, camera,
    setContextHandlers(lost: () => void, restored: () => void) { onContextLost = lost; onContextRestored = restored; },
    setPixelRatioCap(value: number) { if(value === pixelRatioCap)return; pixelRatioCap = value; lastSize = ""; resize(); },
    setFrameHandler(handler: ((seconds: number) => void) | undefined) { onFrame = handler; lastTime = undefined; },
    start() {
      if (disposed || running || contextLost) return;
      running = true;
      renderer.setAnimationLoop((time: number) => {
        if (!running) return;
        const seconds = lastTime === undefined ? 0 : Math.max(0, (time - lastTime) / 1000);
        lastTime = time;
        const visible = resize();
        onFrame?.(seconds);
        if (visible && running && !disposed) renderer.render(scene, camera);
      });
    },
    stop, dispose,
  };
}
