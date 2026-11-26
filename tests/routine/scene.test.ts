import { expect, test, vi } from 'vitest';
import { createCamera, resizeCamera } from '../../src/camera/createCamera';
import { createView } from '../../src/rendering/createView';

test('camera retains 45 degree elevation and adjusts portrait framing', () => {
  const camera = createCamera();
  resizeCamera(camera, 900, 450);
  expect(camera.aspect).toBe(2);
  expect(camera.position.y).toBeCloseTo(camera.position.z);
  const distance = camera.position.length();
  resizeCamera(camera, 300, 900);
  expect(camera.aspect).toBeCloseTo(1 / 3);
  expect(camera.position.length()).toBeGreaterThan(distance);
});

test('renderer initialization failure returns an explicit error', () => {
  const result = createView({} as HTMLElement, () => { throw new Error('No WebGL'); });
  expect(result).toEqual({ ok: false, error: new Error('No WebGL') });
});

test('view lifecycle is idempotent and releases renderer and observer', () => {
  const disconnect = vi.fn();
  const removeEventListener = vi.fn();
  vi.stubGlobal('window', { devicePixelRatio: 3, addEventListener: vi.fn(), removeEventListener });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect = disconnect; });
  try {
    const renderer = { domElement: { style: {}, remove: vi.fn() } as unknown as HTMLCanvasElement,
      setSize: vi.fn(), setPixelRatio: vi.fn(), render: vi.fn(), setAnimationLoop: vi.fn(), dispose: vi.fn() };
    const host = { append: vi.fn(), getBoundingClientRect: () => ({ width: 800, height: 400 }) } as unknown as HTMLElement;
    const result = createView(host, () => renderer);
    expect(result.ok).toBe(true);
    if (!result.ok) throw result.error;
    expect(renderer.setPixelRatio).toHaveBeenCalledWith(2);
    expect(result.view.camera.aspect).toBe(2);
    result.view.start(); result.view.start();
    expect(renderer.setAnimationLoop).toHaveBeenCalledTimes(1);
    result.view.stop(); result.view.dispose(); result.view.dispose(); result.view.start();
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(removeEventListener).toHaveBeenCalledTimes(1);
  } finally { vi.unstubAllGlobals(); }
});
