import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { createD6Resources, D6_FACES, D6_SIZE } from '../src/rendering/d6';
import { createPhysics, PHYSICS } from '../src/physics/createPhysics';
import type { DicePhysics, ReleasePose } from '../src/physics/createPhysics';
import { syncDice } from '../src/rendering/syncDice';
import { PLAY_AREA_SIZE } from '../src/types/diceDimensions';
import { createView } from '../src/rendering/createView';
import { pointerOnPlane } from '../src/rendering/pointerPlane';
import { createSwipeGesture, SWIPE } from '../src/input/swipeGesture';
import { bindPointerSwipe } from '../src/input/bindPointerSwipe';
import { createThrowImpulses } from '../src/input/throwImpulses';
import { createRollSession } from '../src/results/rollSession';
import { createResultTransition } from '../src/camera/resultTransition';
import { createCamera, resizeCamera } from '../src/camera/createCamera';
import { createResultPresentation } from './resultPresentation';
import { attemptRollLaunch } from './launchRoll';
import { dragPose, minimumDiceHeight } from '../src/rendering/dragPose';

const container = document.querySelector<HTMLElement>('#scene')!;
const status = document.querySelector<HTMLElement>('#status')!;
const zone = document.querySelector<HTMLElement>('#gesture-zone')!;
const line = document.querySelector<HTMLElement>('#release-line')!;
const result = createView(container);
if (!result.ok) {
  status.textContent = `3D initialization failed: ${result.error.message}`;
  document.querySelectorAll('button, select').forEach(control => { (control as HTMLButtonElement).disabled = true; });
} else {
  const { view } = result;
  const floorGeometry = new PlaneGeometry(PLAY_AREA_SIZE, PLAY_AREA_SIZE);
  const floorMaterial = new MeshStandardMaterial({ color: 0xaaaaaa, roughness: 1 });
  const floor = new Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  const resources = createD6Resources();
  const dice = [resources.createDie(), resources.createDie()] as const;
  const stage = new Group(); stage.scale.setScalar(100);
  stage.add(floor, ...dice); view.scene.add(stage);
  const inspection = document.querySelector<HTMLSelectElement>('#face')!;
  const roll = document.querySelector<HTMLButtonElement>('#roll')!;
  const reset = document.querySelector<HTMLButtonElement>('#reset')!;
  let physics: DicePhysics | undefined;
  let simulating = false;
  let disposed = false;
  let closed = false;
  const playingPanel = document.querySelector<HTMLElement>('#playing-panel')!;
  const openButton = document.querySelector<HTMLButtonElement>('#open')!;
  const resultPanel = document.querySelector<HTMLElement>('#result-panel')!;
  const transition = createResultTransition(view.camera);
  const anchorCamera = createCamera();
  const presentation = createResultPresentation(resultPanel, () => {
    if (session.phase !== 'result') return;
    resetAll(); closed = true; playingPanel.hidden = true; openButton.hidden = false;
    view.stop(); controls(); status.textContent = 'Closed — open dice for another roll';
  });
  const requirePhysics = () => { if (!physics) throw new Error('Physics unavailable'); return physics; };
  const session = createRollSession({
    snapshot: () => requirePhysics().snapshot(),
    preserve: index => requirePhysics().preserve(index),
    recover(index) {
      const pair = createThrowImpulses({ x: (Math.random() - 0.5) * 0.25, z: -0.45 },
        { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse });
      requirePhysics().recover(index, pair[index]!);
      status.textContent = `Recovering die ${index + 1}`;
    },
  }, {
    settled(value) {
      simulating = false;
      if (!transition.start(value.id)) throw new Error('Camera transition already active');
      controls(); status.textContent = 'Valid settled dice — moving to top-down view';
    },
    result(value) {
      presentation.show(value); controls();
      status.textContent = `Roll ${value.id}: ${value.values.join(' + ')} = ${value.total}`;
    },
    error(error) {
      simulating = false; transition.reset(); presentation.reset(); controls();
      status.textContent = `Roll failed: ${error.message}. Use Reset to try again.`;
    },
  });
  let returning: { elapsed: number; poses: { position: Vector3; rotation: Quaternion }[] } | undefined;
  const startPosition = (index: number) => new Vector3(index === 0 ? -0.012 : 0.012, D6_SIZE / 2, 0.025);
  dice.forEach((die, i) => { die.name = `die-${i + 1}`; die.position.copy(startPosition(i)); });
  const controls = () => {
    const busy = session.phase !== 'idle' || simulating || gesture.state === 'dragging' || gesture.state === 'returning';
    inspection.disabled = disposed || closed || busy;
    roll.disabled = !physics || disposed || closed || busy || gesture.state !== 'ready';
    reset.disabled = !physics || disposed || closed || session.phase === 'transition' || session.phase === 'result';
    zone.style.pointerEvents = !disposed && !closed && physics && session.phase === 'idle' && !simulating && inspection.value === '0'
      && (gesture.state === 'ready' || gesture.state === 'dragging') ? 'auto' : 'none';
  };
  const beginSimulation = (velocity: { x: number; z: number }, poses?: readonly [ReleasePose, ReleasePose]) => {
    if (!physics || closed || disposed || session.phase !== 'idle') return;
    const launched = attemptRollLaunch({
      session, physics, dice, poses,
      impulses: createThrowImpulses(velocity, { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse }),
      stopInput() {
        simulating = false; returning = undefined; line.hidden = true;
        binding.cancel(); gesture.reset();
      },
    });
    if (!launched) { view.start(); return; }
    transition.reset(); presentation.reset();
    simulating = true; line.hidden = true;
    syncDice(dice, physics.snapshot()); controls(); view.start();
    status.textContent = 'Simulating — physics owns movement';
  };

  const gesture = createSwipeGesture({
    begin(_sample, boundaryY) {
      physics?.reset();
      dice.forEach((die, i) => { die.position.copy(startPosition(i)); die.quaternion.identity(); });
      line.hidden = false; line.style.top = `${boundaryY - container.getBoundingClientRect().top}px`;
      controls(); view.start(); status.textContent = 'Dragging — cross the dashed release line';
    },
    drag(value) {
      dice.forEach((die, i) => {
        const pose = dragPose(startPosition(i), value, i);
        die.position.copy(pose.position); die.quaternion.copy(pose.rotation);
      });
    },
    release(value) {
      const pose = (die: typeof dice[number]): ReleasePose => ({
        position: { x: die.position.x, y: die.position.y, z: die.position.z },
        rotation: { x: die.quaternion.x, y: die.quaternion.y, z: die.quaternion.z, w: die.quaternion.w },
      });
      beginSimulation(value.velocity, [pose(dice[0]), pose(dice[1])]);
    },
    cancel() {
      line.hidden = true;
      physics?.reset();
      returning = { elapsed: 0, poses: dice.map(die => ({ position: die.position.clone(), rotation: die.quaternion.clone() })) };
      if (!disposed) { controls(); view.start(); status.textContent = 'Cancelled — returning to start'; }
    },
  });
  const binding = bindPointerSwipe(zone, gesture, {
    bounds: () => container.getBoundingClientRect(),
    map: (x, y) => pointerOnPlane(x, y, container.getBoundingClientRect(), view.camera, stage, D6_SIZE / 2),
    enabled: () => !!physics && !closed && !disposed && session.phase === 'idle' && !simulating && inspection.value === '0',
  });
  const resetAll = () => {
    if (!physics || disposed) return;
    session.reset(); transition.reset(); presentation.reset();
    binding.cancel(); gesture.reset(); returning = undefined; simulating = false;
    physics.reset(); syncDice(dice, physics.snapshot());
    inspection.value = '0'; line.hidden = true; controls(); view.start(); status.textContent = 'Ready — swipe upward from the dice';
  };
  const resetDemo = () => {
    if (session.phase === 'transition' || session.phase === 'result') return;
    resetAll();
  };
  const inspect = () => {
    if (session.phase !== 'idle' || simulating || gesture.state === 'dragging' || gesture.state === 'returning' || disposed) return;
    physics?.reset();
    dice.forEach((die, i) => { die.position.copy(startPosition(i)); die.quaternion.identity(); });
    const face = D6_FACES.find(face => face.value === Number(inspection.value));
    for (const die of dice) if (face) {
      die.position.y = 0.016;
      const direction = view.camera.position.clone().sub(die.position.clone().multiplyScalar(100)).normalize();
      die.quaternion.setFromUnitVectors(new Vector3(...face.normal), direction);
    }
    controls(); view.start(); status.textContent = face ? `Inspecting face ${face.value}` : 'Reset to prepare another swipe';
  };
  const rollDemo = () => {
    if (!physics || session.phase !== 'idle' || simulating || gesture.state !== 'ready' || closed || disposed) return;
    gesture.reset();
    // Debug alternative, separate from the pointer interaction.
    beginSimulation({ x: (Math.random() - 0.5) * 0.2, z: -0.5 });
  };
  // Hit region follows the projected starting area, not the full canvas/page.
  const updateZone = () => {
    const b = container.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0) return;
    resizeCamera(anchorCamera, b.width, b.height); anchorCamera.updateMatrixWorld();
    stage.updateWorldMatrix(true, false); view.camera.updateMatrixWorld();
    const anchor = stage.localToWorld(new Vector3(0, D6_SIZE / 2, 0.025)).project(anchorCamera);
    resultPanel.style.left = `${(anchor.x + 1) / 2 * b.width}px`;
    resultPanel.style.top = `${(1 - anchor.y) / 2 * b.height}px`;
    const corners = [];
    for (const x of [-0.028, 0.028]) for (const y of [0, 0.016]) for (const z of [0.012, 0.038]) {
      const point = stage.localToWorld(new Vector3(x, y, z)).project(view.camera);
      corners.push({ x: (point.x + 1) / 2 * b.width, y: (1 - point.y) / 2 * b.height });
    }
    const left = Math.max(0, Math.min(...corners.map(p => p.x)) - 16);
    const top = Math.max(0, Math.min(...corners.map(p => p.y)) - 16);
    zone.style.left = `${left}px`; zone.style.top = `${top}px`;
    zone.style.width = `${Math.max(0, Math.min(b.width - left, Math.max(100, Math.max(...corners.map(p => p.x)) + 16 - left)))}px`;
    zone.style.height = `${Math.max(0, Math.min(b.height - top, Math.max(64, Math.max(...corners.map(p => p.y)) + 16 - top)))}px`;
  };
  view.setFrameHandler(seconds => {
    updateZone();
    presentation.advance(seconds * 1000);
    const finished = transition.advance(seconds * 1000);
    if (finished) session.completeTransition(finished);
    if (returning) {
      returning.elapsed += Math.min(seconds, 0.1);
      const progress = Math.min(1, returning.elapsed * 1000 / SWIPE.returnMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      dice.forEach((die, i) => {
        die.position.copy(returning!.poses[i]!.position).lerp(startPosition(i), eased);
        die.quaternion.copy(returning!.poses[i]!.rotation).slerp(new Quaternion(), eased);
        die.position.y = Math.max(die.position.y, minimumDiceHeight(die.quaternion));
      });
      if (progress === 1) { returning = undefined; gesture.finishReturn(); controls(); status.textContent = 'Ready — cancelled gesture produced no roll'; }
    }
    if (!physics || !simulating) return;
    try {
      const steps = physics.advance(seconds);
      session.update(steps * PHYSICS.timestep);
      syncDice(dice, physics.snapshot());
    } catch (cause) {
      session.fail(cause);
    }
  });
  void createPhysics().then(result => {
    if (!result.ok) { if (!disposed) status.textContent = `Physics initialization failed: ${result.error.message}`; return; }
    if (disposed) { result.physics.dispose(); return; }
    physics = result.physics; controls(); status.textContent = 'Ready — swipe upward from the dice';
  });
  const start = () => { view.start(); status.textContent = 'Rendering'; };
  const stop = () => { binding.cancel(); view.stop(); status.textContent = 'Stopped'; };
  const open = () => {
    if (!closed || disposed) return;
    closed = false; playingPanel.hidden = false; openButton.hidden = true; resetAll();
  };
  const cleanup = () => {
    if (disposed) return;
    disposed = true; binding.dispose(); returning = undefined; session.dispose(); transition.dispose(); presentation.dispose(); view.dispose(); physics?.dispose();
    openButton.removeEventListener('click', open);
    window.removeEventListener('pagehide', cleanup);
    for (const [selector, handler] of [['#start', start], ['#stop', stop], ['#destroy', cleanup], ['#roll', rollDemo], ['#reset', resetDemo]] as const) {
      document.querySelector(selector)!.removeEventListener('click', handler);
    }
    inspection.removeEventListener('change', inspect);
    stage.clear(); resources.dispose(); floorGeometry.dispose(); floorMaterial.dispose();
    document.querySelectorAll('button, select').forEach(control => { (control as HTMLButtonElement).disabled = true; });
    zone.style.pointerEvents = 'none'; line.hidden = true; status.textContent = 'Disposed. Reload to initialize again.';
  };
  for (const [selector, handler] of [['#start', start], ['#stop', stop], ['#destroy', cleanup], ['#roll', rollDemo], ['#reset', resetDemo]] as const) {
    document.querySelector(selector)!.addEventListener('click', handler);
  }
  openButton.addEventListener('click', open);
  inspection.addEventListener('change', inspect);
  window.addEventListener('pagehide', cleanup, { once: true }); import.meta.hot?.dispose(cleanup);
  controls(); view.start(); status.textContent = 'Initializing physics';
}
