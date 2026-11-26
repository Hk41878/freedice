import { AmbientLight, Color, DirectionalLight, Scene, WebGLRenderer } from 'three';
import { createCamera, resizeCamera } from '../camera/createCamera';

// Internal foundation interface, not a finalized library API.
type Renderer = Pick<WebGLRenderer, 'domElement' | 'setSize' | 'setPixelRatio' | 'render' | 'setAnimationLoop' | 'dispose'>;
export type ViewResult = { ok: true; view: ReturnType<typeof initialize> } | { ok: false; error: Error };

export function createView(container: HTMLElement, makeRenderer: () => Renderer = () => new WebGLRenderer({ antialias: true })): ViewResult {
  try {
    return { ok: true, view: initialize(container, makeRenderer()) };
  } catch (cause) {
    return { ok: false, error: cause instanceof Error ? cause : new Error(String(cause)) };
  }
}

function initialize(container: HTMLElement, renderer: Renderer) {
  const scene = new Scene();
  scene.background = new Color(0xe5e7eb);
  const camera = createCamera();
  scene.add(new AmbientLight(0xffffff, 2));
  const light = new DirectionalLight(0xffffff, 3);
  light.position.set(3, 8, 4);
  scene.add(light);
  let disposed = false;
  let running = false;
  let observer: ResizeObserver | undefined;
  let onFrame: ((seconds: number) => void) | undefined;
  let lastTime: number | undefined;
  let lastSize = "";
  const resize = () => {
    if (disposed) return;
    const { width, height } = container.getBoundingClientRect();
    const visible = width > 0 && height > 0;
    const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const key = `${width}/${height}/${ratio}`;
    if (key === lastSize) return visible;
    lastSize = key;
    renderer.setPixelRatio(ratio);
    renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    if (visible) resizeCamera(camera, width, height);
    return visible;
  };
  const stop = () => { running = false; lastTime = undefined; renderer.setAnimationLoop(null); };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stop();
    onFrame = undefined;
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
    setFrameHandler(handler: ((seconds: number) => void) | undefined) { onFrame = handler; lastTime = undefined; },
    start() {
      if (disposed || running) return;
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
