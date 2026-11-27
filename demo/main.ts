import { bindPhysicsProfileControl } from './physicsProfileControl';
import { bindRollDurationControl } from './rollDurationControl';
import { createGestureMotion } from '../src/rendering/gestureMotion';
import { createCollisionAudio } from '../src/audio/collisionAudio';
import { createVibrationFeedback } from '../src/input/vibrationFeedback';
import { bindFeedbackControls } from './feedbackControls';
import { bindCornerRadiusControl } from './cornerRadiusControl';
import { createDiceShadows } from '../src/rendering/diceShadows';
import { glassHighlights } from '../src/rendering/glassHighlights';
import { FLOATING, floatingPose, createFloatingMotion } from '../src/rendering/floatingDice';
import { tableGeometry } from '../src/rendering/tableGeometry';
import { playingLayout, settledFrame } from './playingLayout';
import { setTopDownFrame, setRollingDistance } from '../src/camera/createCamera';
import { DEFAULT_AREA } from '../src/types/playingArea';
import { lockPageScroll } from '../src/ui/scrollLock';
import '../src/ui/glass.css';
import './demo.css';
import { createBlurPolicy } from '../src/ui/blurPolicy';
import { LineBasicMaterial, LineSegments, Group, Mesh, MeshPhysicalMaterial, Quaternion, Vector3 } from 'three';
import { createD6Resources, D6_FACES } from '../src/rendering/d6';
import { createPhysics, PHYSICS } from '../src/physics/createPhysics';
import type { Drag } from '../src/input/swipeGesture';
import type { DicePhysics, ReleasePose } from '../src/physics/createPhysics';
import { syncDice } from '../src/rendering/syncDice';
import { createView } from '../src/rendering/createView';
import { pointerOnPlane } from '../src/rendering/pointerPlane';
import { createSwipeGesture, SWIPE } from '../src/input/swipeGesture';
import { bindPointerSwipe } from '../src/input/bindPointerSwipe';
import { createThrowImpulses, createSlingshotImpulses } from '../src/input/throwImpulses';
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
const glass = document.querySelector<HTMLElement>('#playing-panel')!;
const blur = createBlurPolicy();
let unlockScroll = lockPageScroll(glass, [document.querySelector<HTMLElement>('.demo-debug')!, document.querySelector<HTMLElement>('.demo-feedback')!]);
const result = createView(container);
if (!result.ok) {
  unlockScroll();
  status.textContent = `3D initialization failed: ${result.error.message}`;
  document.querySelectorAll('button, select, input').forEach(control => { (control as HTMLButtonElement).disabled = true; });
} else {
  const { view } = result;
  const audio=createCollisionAudio(),haptics=createVibrationFeedback();
  const feedbackControls=bindFeedbackControls(document.querySelector<HTMLElement>('.demo-feedback')!,audio,haptics);
  setRollingDistance(view.camera, 25);
  let floorGeometry = tableGeometry(DEFAULT_AREA);
  const floorMaterial = new MeshPhysicalMaterial({ color: 0xffffff, roughness: .18, clearcoat: .3, clearcoatRoughness: .25, transparent: true, opacity: .06, depthWrite: false });
  const floor = new Mesh(floorGeometry, floorMaterial);
  let edgeGeometry = glassHighlights(floorGeometry);
  const edgeMaterial = new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.30, vertexColors: true });
  const floorEdge = new LineSegments(edgeGeometry, edgeMaterial);
  floorEdge.rotation.copy(floor.rotation);
  floorEdge.position.copy(floor.position);
  const resources = createD6Resources();
  const dice = [resources.createDie(), resources.createDie()] as const;
  const stage = new Group(); stage.scale.setScalar(100);
  const shadows = createDiceShadows();
  stage.add(floor, floorEdge, ...shadows.meshes, ...dice); view.scene.add(stage);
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
  setRollingDistance(anchorCamera, 25);
  const presentation = createResultPresentation(resultPanel, () => {
    if (session.phase !== 'result') return;
    resetAll(); closed = true; playingPanel.hidden = true; openButton.hidden = false; openButton.focus();
    audio.silence();haptics.cancel();unlockScroll(); view.stop(); controls(); status.textContent = 'Closed — open dice for another roll';
  });
  const requirePhysics = () => { if (!physics) throw new Error('Physics unavailable'); return physics; };
  let area = DEFAULT_AREA;
  const session = createRollSession({
    area: () => area,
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
      durationControl.finish();
      simulating = false;
      setTopDownFrame(view.camera, settledFrame(anchorCamera, stage, dice.map((die, i) => physics?.snapshot()[i]?.position ?? die.position)));
      if (!transition.start(value.id)) throw new Error('Camera transition already active');
      controls(); status.textContent = 'Valid settled dice — moving to top-down view';
    },
    result(value) {
      presentation.show(value); updateZone(); controls();
      status.textContent = `Roll ${value.id}: ${value.values.join(' + ')} = ${value.total}`;
    },
    error(error) {
      durationControl.cancel();
      simulating = false; transition.reset(); presentation.reset(); controls();
      status.textContent = `Roll failed: ${error.message}. Use Reset to try again.`;
    },
  });
  const floating = createFloatingMotion();
  let dragStarts: Vector3[] = [];
  let activeDrag: Drag | undefined;
  let gestureVisualTime=0;
  let gestureMotion: ReturnType<typeof createGestureMotion> | undefined;
  let returning: { elapsed: number; poses: { position: Vector3; rotation: Quaternion }[] } | undefined;
  const startPosition = (index: number) => new Vector3(index === 0 ? -0.012 : 0.012, FLOATING.centerHeight, 0.025);
  dice.forEach((die, i) => { die.name = `die-${i + 1}`; die.position.copy(startPosition(i)); });
  const cornerControl = bindCornerRadiusControl({
    panel:document.querySelector<HTMLElement>('#corner-control')!,
    slider:document.querySelector<HTMLInputElement>('#corner-radius')!,
    output:document.querySelector<HTMLOutputElement>('#corner-value')!,
    reset:document.querySelector<HTMLButtonElement>('#corner-default')!,
  }, dice.map(die=>die.children[0] as Mesh),
  () => !!physics && !disposed && !closed && !profileControl.busy && !simulating && !returning && session.phase === 'idle' && gesture.state === 'ready',
  () => view.start());
  const durationControl=bindRollDurationControl({
    panel:document.querySelector<HTMLElement>('#duration-control')!,slider:document.querySelector<HTMLInputElement>('#roll-duration')!,
    output:document.querySelector<HTMLOutputElement>('#duration-value')!,reset:document.querySelector<HTMLButtonElement>('#duration-default')!,
    report:document.querySelector<HTMLElement>('#duration-report')!,
  },()=>!!physics&&!disposed&&!closed&&!profileControl.busy&&!simulating&&!returning&&session.phase==='idle'&&gesture.state==='ready');
  const profileControl=bindPhysicsProfileControl({select:document.querySelector<HTMLSelectElement>('#physics-profile')!,report:document.querySelector<HTMLElement>('#physics-profile-status')!},
    ()=>!!physics&&!disposed&&!closed&&!profileControl.busy&&!simulating&&!returning&&session.phase==='idle'&&gesture.state==='ready',
    async selected=>{
      const created=await createPhysics(undefined,{floatingDice:true,...(selected==='production'?{}:{experimentalDemoProfile:selected})});
      if(!created.ok)return false;
      if(disposed){created.physics.dispose();return false;}
      try{created.physics.setArea(area);}catch{created.physics.dispose();return false;}
      const previous=physics;physics=created.physics;
      try{previous?.dispose();}catch{status.textContent='Profile applied; previous world cleanup failed. Reload recommended.';}
      return true;
    },()=>controls());
  const controls = () => {
    profileControl.update();
    durationControl.update();
    cornerControl.update();
    const busy = profileControl.busy || session.phase !== 'idle' || simulating || (gesture.state === 'dragging' || gesture.state === 'charging') || gesture.state === 'returning';
    inspection.disabled = disposed || closed || busy;
    roll.disabled = !physics || disposed || closed || busy || gesture.state !== 'ready';
    reset.disabled = !physics || disposed || closed || profileControl.busy || session.phase === 'transition' || session.phase === 'result';
    zone.style.pointerEvents = !disposed && !closed && physics && !profileControl.busy && session.phase === 'idle' && !simulating && inspection.value === '0'
      && (gesture.state === 'ready' || (gesture.state === 'dragging' || gesture.state === 'charging')) ? 'auto' : 'none';
  };
  const beginSimulation = (velocity: { x: number; z: number }, poses?: readonly [ReleasePose, ReleasePose], sling?: {pull:{x:number;z:number};charge:number}) => {
    if (!physics || closed || disposed || profileControl.busy || session.phase !== 'idle') return;
    const releasePose = (die: typeof dice[number]): ReleasePose => ({position:{x:die.position.x,y:die.position.y,z:die.position.z},rotation:{x:die.quaternion.x,y:die.quaternion.y,z:die.quaternion.z,w:die.quaternion.w}});
    const launched = attemptRollLaunch({
      session, physics, dice, poses: poses ?? [releasePose(dice[0]),releasePose(dice[1])],
      impulses: sling ? createSlingshotImpulses(sling.pull,sling.charge,{linear:PHYSICS.maxLinearImpulse,angular:PHYSICS.maxAngularImpulse}) : createThrowImpulses(velocity, { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse }),
      stopInput() {
        simulating = false; returning = undefined; line.hidden = true;
        binding.cancel(); gesture.reset();
      },
    });
    if (!launched) { view.start(); return; }
    durationControl.begin(profileControl.label);
    transition.reset(); presentation.reset();
    simulating = true; line.hidden = true;
    syncDice(dice, physics.snapshot()); controls(); view.start();
    status.textContent = 'Simulating — physics owns movement';
  };

  const gesture = createSwipeGesture({
    begin(_sample, boundaryY) {
      gestureVisualTime=_sample.time;
      audio.activate();haptics.cancel();
      gestureMotion?.dispose();gestureMotion=createGestureMotion(dice.map(die=>({position:die.position,rotation:die.quaternion})));
      physics?.reset();
      dragStarts = dice.map(die => die.position.clone());
      line.hidden = false; line.style.top = `${boundaryY - container.getBoundingClientRect().top}px`;
      controls(); view.start(); status.textContent = 'Dragging — cross the dashed release line';
    },
    drag(value) {
      activeDrag = value;
      if(value.mode==='slingshot')haptics.charge(value.charge??0);
    },
    release(value) {
      activeDrag = undefined;gestureMotion?.dispose();gestureMotion=undefined;haptics.cancel();
      const pose = (die: typeof dice[number]): ReleasePose => ({
        position: { x: die.position.x, y: die.position.y, z: die.position.z },
        rotation: { x: die.quaternion.x, y: die.quaternion.y, z: die.quaternion.z, w: die.quaternion.w },
      });
      beginSimulation(value.velocity, [pose(dice[0]), pose(dice[1])], value.mode === 'slingshot' ? {pull:value.offset,charge:value.charge??0} : undefined);
    },
    cancel() {
      activeDrag = undefined;gestureMotion?.dispose();gestureMotion=undefined;haptics.cancel();
      line.hidden = true;
      floating.reset();
      physics?.reset();
      returning = { elapsed: 0, poses: dice.map(die => ({ position: die.position.clone(), rotation: die.quaternion.clone() })) };
      if (!disposed) { controls(); view.start(); status.textContent = 'Cancelled — returning to start'; }
    },
  });
  const binding = bindPointerSwipe(zone, gesture, {
    bounds: () => container.getBoundingClientRect(),
    map: (x, y) => pointerOnPlane(x, y, container.getBoundingClientRect(), view.camera, stage, FLOATING.centerHeight),
    enabled: () => !!physics && !profileControl.busy && !closed && !disposed && session.phase === 'idle' && !simulating && inspection.value === '0',
  });
  const resetAll = () => {
    if (!physics || disposed || profileControl.busy) return;
    audio.silence();haptics.cancel();durationControl.cancel();
    session.reset(); transition.reset(); presentation.reset();
    binding.cancel(); gesture.reset(); returning = undefined; simulating = false;
    physics.reset(); floating.reset(); syncDice(dice, physics.snapshot());
    inspection.value = '0'; line.hidden = true; controls(); view.start(); status.textContent = 'Ready — swipe upward from the dice';
  };
  const resetDemo = () => {
    if (session.phase === 'transition' || session.phase === 'result') return;
    resetAll();
  };
  const inspect = () => {
    if (session.phase !== 'idle' || simulating || (gesture.state === 'dragging' || gesture.state === 'charging') || gesture.state === 'returning' || disposed) return;
    physics?.reset();
    dice.forEach((die, i) => { die.position.copy(startPosition(i)); die.quaternion.identity(); });
    const face = D6_FACES.find(face => face.value === Number(inspection.value));
    for (const die of dice) if (face) {
      die.position.y = FLOATING.centerHeight + .008;
      const direction = view.camera.position.clone().sub(stage.localToWorld(die.position.clone())).normalize();
      die.quaternion.setFromUnitVectors(new Vector3(...face.normal), direction);
    }
    controls(); view.start(); status.textContent = face ? `Inspecting face ${face.value}` : 'Reset to prepare another swipe';
  };
  const rollDemo = () => {
    if (!physics || session.phase !== 'idle' || simulating || gesture.state !== 'ready' || closed || disposed) return;
    audio.activate();gesture.reset();
    // Debug alternative, separate from the pointer interaction.
    beginSimulation({ x: (Math.random() - 0.5) * 0.2, z: -0.5 });
  };
  // Hit region follows the projected starting area, not the full canvas/page.
  let layoutSize = "";
  const updateZone = () => {
    const b = container.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0) return;
    resizeCamera(anchorCamera, b.width, b.height); anchorCamera.updateMatrixWorld();
    const size = `${b.width}/${b.height}`;
    if (size !== layoutSize) {
      area = playingLayout(anchorCamera, stage, b.width, b.height);
      physics?.setArea(area);
      shadows.setArea(area);
      floorGeometry.dispose(); edgeGeometry.dispose();
      floorGeometry = tableGeometry(area); floor.geometry = floorGeometry;
      edgeGeometry = glassHighlights(floorGeometry); floorEdge.geometry = edgeGeometry;
      if (session.phase === 'transition' || session.phase === 'result') setTopDownFrame(view.camera, settledFrame(anchorCamera, stage, dice.map(die => die.position)));
      layoutSize = size;
    }
    stage.updateWorldMatrix(true, false); view.camera.updateMatrixWorld();
    const anchor = stage.localToWorld(new Vector3(0, FLOATING.centerHeight, 0.025)).project(anchorCamera);
    const halfWidth=resultPanel.offsetWidth/2+12,halfHeight=resultPanel.offsetHeight/2+12;
    resultPanel.style.left = `${Math.max(halfWidth,Math.min(b.width-halfWidth,(anchor.x + 1) / 2 * b.width))}px`;
    resultPanel.style.top = `${Math.max(halfHeight,Math.min(b.height-halfHeight,(1 - anchor.y) / 2 * b.height))}px`;
    const corners = [];
    for (const x of [-0.028, 0.028]) for (const y of [FLOATING.centerHeight - .012, FLOATING.centerHeight + .012]) for (const z of [0.012, 0.038]) {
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
    if (activeDrag && gestureMotion && (gesture.state === 'charging' || gesture.state === 'dragging')) {
      gestureVisualTime+=Math.min(seconds,.1)*1000;
      const visualDrag={...activeDrag,time:gestureVisualTime};
      const targets=dice.map((_die,i)=>dragPose(dragStarts[i] ?? startPosition(i),visualDrag,i,area));
      gestureMotion.advance(targets,seconds)?.forEach((pose,i)=>{dice[i]!.position.copy(pose.position);dice[i]!.quaternion.copy(pose.rotation);});
    }
    glass.dataset.blur = blur.sample(seconds);
    const idlePoses = floating.sample(seconds, !closed && !disposed && !simulating && !returning && session.phase === 'idle' && gesture.state === 'ready' && inspection.value === '0');
    idlePoses?.forEach((pose,i)=>{dice[i]!.position.copy(new Vector3(pose.position.x,pose.position.y,pose.position.z));dice[i]!.quaternion.copy(pose.rotation);});
    updateZone();
    presentation.advance(seconds * 1000);
    const finished = transition.advance(seconds * 1000);
    if (finished) session.completeTransition(finished);
    if (returning) {
      returning.elapsed += Math.min(seconds, 0.1);
      const progress = Math.min(1, returning.elapsed * 1000 / SWIPE.returnMs);
      const eased = progress*progress*progress*(progress*(progress*6-15)+10);
      dice.forEach((die, i) => {
        die.position.copy(returning!.poses[i]!.position).lerp(new Vector3(floatingPose(0,i).position.x,floatingPose(0,i).position.y,floatingPose(0,i).position.z), eased);
        die.quaternion.copy(returning!.poses[i]!.rotation).slerp(floatingPose(0,i).rotation, eased);
        die.position.y = Math.max(die.position.y, minimumDiceHeight(die.quaternion));
      });
      if (progress === 1) { returning = undefined; gesture.finishReturn(); controls(); status.textContent = 'Ready — cancelled gesture produced no roll'; }
    }
    if (!physics || !simulating) { shadows.update(dice.map(die => die.position)); return; }
    try {
      const steps = physics.advance(seconds);
      for(const impact of physics.drainImpacts()) {
        try{audio.impact(impact);}catch{/* Feedback must never fail a roll. */}
        try{haptics.impact(impact.impulse);}catch{/* Feedback must never fail a roll. */}
      }
      durationControl.advance(steps * PHYSICS.timestep);
      session.update(steps * PHYSICS.timestep);
      syncDice(dice, physics.snapshot());
    } catch (cause) {
      session.fail(cause);
    }
    shadows.update(dice.map(die => die.position));
  });
  void createPhysics(undefined, { floatingDice: true }).then(result => {
    if (!result.ok) { if (!disposed) status.textContent = `Physics initialization failed: ${result.error.message}`; return; }
    if (disposed) { result.physics.dispose(); return; }
    physics = result.physics; physics.setArea(area); controls(); status.textContent = 'Ready — swipe upward from the dice';
  });
  const start = () => { view.start(); status.textContent = 'Rendering'; };
  const stop = () => { audio.silence();haptics.cancel();binding.cancel(); view.stop(); status.textContent = 'Stopped'; };
  const open = () => {
    if (!closed || disposed) return;
    closed = false; unlockScroll = lockPageScroll(glass, [document.querySelector<HTMLElement>('.demo-debug')!, document.querySelector<HTMLElement>('.demo-feedback')!]); playingPanel.hidden = false; openButton.hidden = true; resetAll();
  };
  const cleanup = () => {
    if (disposed) return;
    disposed = true; gestureMotion?.dispose();feedbackControls.dispose();audio.dispose();haptics.dispose();activeDrag = undefined; floating.dispose(); unlockScroll(); binding.dispose(); returning = undefined; session.dispose(); transition.dispose(); presentation.dispose(); view.dispose(); physics?.dispose();
    openButton.removeEventListener('click', open);
    window.removeEventListener('pagehide', cleanup);
    for (const [selector, handler] of [['#start', start], ['#stop', stop], ['#destroy', cleanup], ['#roll', rollDemo], ['#reset', resetDemo]] as const) {
      document.querySelector(selector)!.removeEventListener('click', handler);
    }
    inspection.removeEventListener('change', inspect);
    profileControl.dispose();durationControl.dispose();cornerControl.dispose(); shadows.dispose(); stage.clear(); resources.dispose(); floorGeometry.dispose(); floorMaterial.dispose(); edgeGeometry.dispose(); edgeMaterial.dispose();
    document.querySelectorAll('button, select, input').forEach(control => { (control as HTMLButtonElement).disabled = true; });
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
