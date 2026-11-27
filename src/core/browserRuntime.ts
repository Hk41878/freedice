import { RuntimeUnavailable } from '../fallback/unavailable';
import { replicaSettings } from '../multiplayer/protocol';
import type { Mode, PlaybackFrame } from '../multiplayer/protocol';
import type { FreeDiceSettings } from './runtimeTypes';
import type { RollResult } from '../results/rollSession';
import { createRuntimeDOM } from '../ui/runtimeDOM';
import type { BrowserRuntime, RuntimeOptions, RuntimeNotify } from './runtimeTypes';
import { createGestureMotion } from '../rendering/gestureMotion';
import { createCollisionAudio } from '../audio/collisionAudio';
import { createVibrationFeedback } from '../input/vibrationFeedback';
import { createDiceShadows } from '../rendering/diceShadows';
import { glassHighlights } from '../rendering/glassHighlights';
import { FLOATING, floatingPose, createFloatingMotion } from '../rendering/floatingDice';
import { tableGeometry } from '../rendering/tableGeometry';
import { playingLayout, settledFrame } from '../rendering/playingLayout';
import { setTopDownFrame, setRollingDistance } from '../camera/createCamera';
import { DEFAULT_AREA } from '../types/playingArea';
import { lockPageScroll } from '../ui/scrollLock';
import { createAdaptiveQuality } from '../rendering/adaptiveQuality';
import { LineBasicMaterial, LineSegments, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { createD6Resources, D6_FACES } from '../rendering/d6';
import { createPhysics, createPhysicsReady, PHYSICS } from '../physics/createPhysics';
import type { Drag } from '../input/swipeGesture';
import type { DicePhysics, ReleasePose } from '../physics/createPhysics';
import { syncDice } from '../rendering/syncDice';
import { createView } from '../rendering/createView';
import { pointerOnPlane } from '../rendering/pointerPlane';
import { createSwipeGesture, SWIPE } from '../input/swipeGesture';
import { bindPointerSwipe } from '../input/bindPointerSwipe';
import { bindKeyboardSwipe } from '../input/bindKeyboardSwipe';
import { createThrowImpulses, createSlingshotImpulses } from '../input/throwImpulses';
import { createRollSession } from '../results/rollSession';
import { createResultTransition } from '../camera/resultTransition';
import { createCamera, resizeCamera } from '../camera/createCamera';
import { createResultPresentation } from '../ui/resultPresentation';
import { attemptRollLaunch } from './launchRoll';
import { dragPose, minimumDiceHeight } from '../rendering/dragPose';

export async function createBrowserRuntime(options: RuntimeOptions, notify: RuntimeNotify): Promise<BrowserRuntime> {
  const releases: (() => void)[] = [];
  let cancelled = false;
  const unwind = () => { for (const release of releases.splice(0).reverse()) { try { release(); } catch { /* Continue unwinding partial initialization. */ } } };
  const abort = () => { cancelled = true; unwind(); };
  const own = <T extends { dispose(): void }>(resource: T): T => {
    if (cancelled) { resource.dispose(); throw new Error('Initialization cancelled'); }
    releases.push(() => resource.dispose()); return resource;
  };
  options.signal.addEventListener('abort', abort, {once: true});
  try {
    if (options.signal.aborted) throw new Error('Initialization cancelled');
    const runtime = await initializeRuntime(options, notify, own);
    releases.length = 0; return runtime;
  } catch (cause) { unwind(); throw cause; }
  finally { options.signal.removeEventListener('abort', abort); }

}
async function initializeRuntime(options: RuntimeOptions, notify: RuntimeNotify, own: <T extends { dispose(): void }>(resource: T) => T): Promise<BrowserRuntime> {
  let config: FreeDiceSettings = options;
  let mode: Mode = options.mode, authorized = mode === 'standalone', modeGeneration = 0;
  let recovering=false;
  let physicalResult: RollResult | undefined;
  let recentImpacts: PlaybackFrame['impacts'] = [];
  let remoteFrame: PlaybackFrame | undefined;
  const dom = own(createRuntimeDOM(options));
  const { container, zone, line, glass, resultPanel, rollButton } = dom;
  const status = { set textContent(value: string) { notify({ type: 'status', value }); } };
  const quality = createAdaptiveQuality(globalThis.navigator?.hardwareConcurrency);
  let unlockScroll = () => {};
  const result = createView(container);
  if (!result.ok) { dom.dispose(); throw new RuntimeUnavailable(result.error.message); }
  const view = own(result.view);
  const audio=own(createCollisionAudio()),haptics=own(createVibrationFeedback());
  audio.setEnabled(options.sound); audio.setVolume(options.volume); haptics.setEnabled(options.vibration);
  setRollingDistance(view.camera, 25);
  let floorGeometry = own(tableGeometry(DEFAULT_AREA));
  const floorMaterial = own(new MeshPhysicalMaterial({ color: 0xffffff, roughness: .18, clearcoat: .3, clearcoatRoughness: .25, transparent: true, opacity: .06, depthWrite: false }));
  const floor = new Mesh(floorGeometry, floorMaterial);
  let edgeGeometry = own(glassHighlights(floorGeometry));
  const edgeMaterial = own(new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.30, vertexColors: true }));
  const floorEdge = new LineSegments(edgeGeometry, edgeMaterial);
  floorEdge.rotation.copy(floor.rotation);
  floorEdge.position.copy(floor.position);
  const resources = own(createD6Resources());
  const dice = [resources.createDie(), resources.createDie()] as const;
  const stage = new Group(); stage.scale.setScalar(100);
  const shadows = own(createDiceShadows());
  stage.add(floor, floorEdge, ...shadows.meshes, ...dice); view.scene.add(stage);
  let savedFaces: readonly [number, number] | undefined;
  const faceRotation = (index: number) => {
    const normal = D6_FACES.find(face => face.value === savedFaces?.[index])?.normal;
    return normal ? new Quaternion().setFromUnitVectors(new Vector3(...normal), new Vector3(0, 1, 0)) : new Quaternion();
  };
  // Saved faces affect idle display only. Clear them from launch poses before input capture.
  const preparePhysicalOrientation = () => {
    if (!savedFaces) return;
    const poses = floating.sample(0, true);
    dice.forEach((die, index) => die.quaternion.copy(poses?.[index]?.rotation ?? new Quaternion()));
  };
  const inspection = { value: '0', disabled: false };
  let physics: DicePhysics | undefined;
  let simulating = false;
  let disposed = false, contextLost = false;
  let closed = false;
  const transition = own(createResultTransition(view.camera, () => config.transitionMs));
  const anchorCamera = createCamera();
  setRollingDistance(anchorCamera, 25);
  const presentation = own(createResultPresentation(resultPanel, () => {
    if (session.phase !== 'result') return;
    notify({ type: 'continue' });
  }, undefined, () => mode === 'spectator' && remoteFrame ? {...config,...remoteFrame.settings} : config));
  const requirePhysics = () => { if (!physics) throw new Error('Physics unavailable'); return physics; };
  let area = DEFAULT_AREA;
  const session = createRollSession({
    size: () => config.diceSizeMm / 1000,
    area: () => area,
    snapshot: () => requirePhysics().snapshot(),
    preserve: index => requirePhysics().preserve(index),
    recover(index) {
      const pair = createThrowImpulses({ x: (Math.random() - 0.5) * 0.25, z: -0.45 },
        { linear: PHYSICS.maxLinearImpulse, angular: PHYSICS.maxAngularImpulse });
      requirePhysics().recover(index, pair[index]!); recovering=true;
      notify({type: 'recovery'});
      status.textContent = `Recovering die ${index + 1}`;
    },
  }, {
    settled(value) {
      physicalResult = value;
      simulating = false;
      setTopDownFrame(view.camera, settledFrame(anchorCamera, stage, dice.map((die, i) => physics?.snapshot()[i]?.position ?? die.position), config.diceSizeMm / 16));
      if (!transition.start(value.id)) throw new Error('Camera transition already active');
      controls(); status.textContent = 'Valid settled dice — moving to top-down view';
      notify({type: 'settle', value});
    },
    result(value) {
      presentation.show(value); updateZone(); controls();
      status.textContent = `Roll ${value.id}: ${value.values.join(' + ')} = ${value.total}`;
      notify({type: 'result', value});
    },
    error(error) {

      simulating = false; transition.reset(); presentation.reset(); controls();
      status.textContent = `Roll failed: ${error.message}. Use Reset to try again.`;
      notify({type: 'error', error});
    },
  });
  const floating = own(createFloatingMotion());
  let dragStarts: Vector3[] = [];
  let activeDrag: Drag | undefined;
  let gestureVisualTime=0;
  let gestureMotion: ReturnType<typeof createGestureMotion> | undefined;
  let returning: { elapsed: number; poses: { position: Vector3; rotation: Quaternion }[] } | undefined;
  const startPosition = (index: number) => new Vector3(index === 0 ? -0.012 : 0.012, FLOATING.centerHeight, 0.025);
  dice.forEach((die, i) => { die.name = `die-${i + 1}`; die.position.copy(startPosition(i)); });
  let debugBusy = false;
  const idle = () => !!physics && !disposed && !closed && !debugBusy && !simulating && !returning && session.phase === 'idle' && gesture.state === 'ready';
  const controls = () => {
    zone.setAttribute('aria-label',mode === 'spectator' || !authorized ? 'Observing dice; rolling controls unavailable' : 'Dice: arrow keys to throw or charge a slingshot');
    zone.style.pointerEvents = authorized && mode !== 'spectator' && !disposed && !closed && physics && !debugBusy && session.phase === 'idle' && !simulating && inspection.value === '0'
      && (gesture.state === 'ready' || gesture.state === 'dragging' || gesture.state === 'charging') ? 'auto' : 'none';
    rollButton.hidden = mode === 'spectator' || !authorized;
    rollButton.disabled = !authorized || !idle();
    notify({type: 'controls'});
  };
  const beginSimulation = (velocity: { x: number; z: number }, poses?: readonly [ReleasePose, ReleasePose], sling?: {pull:{x:number;z:number};charge:number}) => {
    if (!authorized || mode === 'spectator' || !physics || closed || disposed || debugBusy || session.phase !== 'idle') return;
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
    recovering=false;transition.reset(); presentation.reset();
    simulating = true; line.hidden = true;
    syncDice(dice, physics.snapshot()); controls(); view.start();
    status.textContent = 'Simulating — physics owns movement';
    notify({type: 'rollStart'});
  };

  const gesture = createSwipeGesture({
    begin(_sample, boundaryY) {
      preparePhysicalOrientation();
      gestureVisualTime=_sample.time;
      audio.activate();haptics.cancel();
      gestureMotion?.dispose();gestureMotion=createGestureMotion(dice.map(die=>({position:die.position,rotation:die.quaternion})), config.diceSizeMm / 1000);
      physics?.reset();
      dragStarts = dice.map(die => die.position.clone());
      line.hidden = false; line.style.top = `${boundaryY - container.getBoundingClientRect().top}px`;
      controls(); view.start(); status.textContent = 'Dragging — cross the dashed release line';
      notify({type: 'dragStart'});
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
      if (!disposed) { controls(); view.start(); status.textContent = 'Cancelled — returning to start'; notify({type: 'dragCancel'}); }
    },
  });
  const binding = own(bindPointerSwipe(zone, gesture, {
    bounds: () => container.getBoundingClientRect(),
    map: (x, y) => { updateZone(); return pointerOnPlane(x, y, container.getBoundingClientRect(), view.camera, stage, FLOATING.centerHeight); },
    enabled: () => !contextLost && authorized && mode !== 'spectator' && !!physics && !debugBusy && !closed && !disposed && session.phase === 'idle' && !simulating && inspection.value === '0',
  }));
  const keyboard = own(bindKeyboardSwipe(glass,gesture,{
    bounds:()=>container.getBoundingClientRect(),
    map:(x,y)=>pointerOnPlane(x,y,container.getBoundingClientRect(),view.camera,stage,FLOATING.centerHeight),
    enabled:()=>!contextLost&&authorized&&mode!=='spectator'&&!!physics&&!debugBusy&&!closed&&!disposed&&session.phase==='idle'&&!simulating&&inspection.value==='0',
    close:()=>{if(session.phase==='idle'&&gesture.state==='ready'||session.phase==='result')close();},
  }));
  const rollClick=()=>keyboard.roll();rollButton.addEventListener('click',rollClick);
  const tabKey=(event:KeyboardEvent)=>{if(event.key!=='Tab')return;
    const focusable=[zone,rollButton,resultPanel.querySelector<HTMLButtonElement>('button')!].filter(el=>!el.hidden&&(!('disabled' in el)||!el.disabled)&&(!resultPanel.hidden||el!==resultPanel.querySelector('button')));
    if(!focusable.length)return;const current=dom.host.shadowRoot?.activeElement,index=focusable.indexOf(current as HTMLElement);
    if(event.shiftKey&&index<=0){event.preventDefault();focusable[focusable.length-1]!.focus();}
    else if(!event.shiftKey&&index===focusable.length-1){event.preventDefault();focusable[0]!.focus();}
  };glass.addEventListener('keydown',tabKey);
  let previousFocus:HTMLElement|undefined;
  const resetAll = () => {
    if (disposed || debugBusy) return;
    audio.silence();haptics.cancel();
    session.reset(); transition.reset(); presentation.reset();
    binding.cancel();keyboard.cancel();gesture.reset(); returning = undefined; simulating = false;
    physics?.reset(); physicalResult = undefined; recovering=false; floating.reset(); if (physics) syncDice(dice, physics.snapshot());
    dice.forEach((die, index) => die.quaternion.copy(faceRotation(index)));
    inspection.value = '0'; line.hidden = true; controls(); view.start(); status.textContent = 'Ready — swipe upward from the dice';
  };
  view.setContextHandlers(() => {
    if (disposed) return;
    contextLost = true;
    audio.silence(); haptics.cancel();
    if (session.phase === 'result') { status.textContent = 'WebGL context lost — completed result retained; Continue remains available'; return; }
    binding.cancel(); gesture.reset();
    activeDrag = undefined; returning = undefined; gestureMotion?.dispose(); gestureMotion = undefined;
    simulating = false; session.reset(); transition.reset(); presentation.reset(); physicalResult = undefined;
    if (!closed) notify({type:'error', error:new Error('WebGL context lost: roll cancelled without result. Restore context, then Reset or recreate the instance.')});
    status.textContent = 'WebGL context lost — interrupted roll cancelled';
  }, () => {
    if (disposed) return;
    contextLost = false;
    status.textContent = 'WebGL context restored — use Reset before rolling again';
  });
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
    if (!authorized || mode === 'spectator' || !physics || session.phase !== 'idle' || simulating || gesture.state !== 'ready' || closed || disposed) return;
    preparePhysicalOrientation();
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
    const size = `${b.width}/${b.height}/${config.diceSizeMm}`;
    if (size !== layoutSize) {
      setRollingDistance(anchorCamera, 25);
      area = playingLayout(anchorCamera, stage, b.width, b.height, config.diceSizeMm / 1000);
      resizeCamera(view.camera,b.width,b.height);
      setRollingDistance(view.camera,anchorCamera.position.length(),true);
      physics?.setArea(area);
      shadows.setArea(area);
      floorGeometry.dispose(); edgeGeometry.dispose();
      floorGeometry = tableGeometry(area); floor.geometry = floorGeometry;
      edgeGeometry = glassHighlights(floorGeometry); floorEdge.geometry = edgeGeometry;
      if (session.phase === 'transition' || session.phase === 'result') setTopDownFrame(view.camera, settledFrame(anchorCamera, stage, dice.map(die => die.position), config.diceSizeMm / 16));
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
    const presentationQuality = quality.sample(seconds, !closed && !disposed && container.ownerDocument.visibilityState !== 'hidden');
    view.setPixelRatioCap(Math.min(config.maxPixelRatio, presentationQuality.dpr));
    glass.dataset.blur = config.blur === 'adaptive' ? presentationQuality.blur : config.blur;
    if (mode === 'spectator') { if(remoteFrame)applyRemote({...remoteFrame,impacts:[]}); notify({type:'tick',seconds}); return; }
    if (activeDrag && gestureMotion && (gesture.state === 'charging' || gesture.state === 'dragging')) {
      gestureVisualTime+=Math.min(seconds,.1)*1000;
      const visualDrag={...activeDrag,time:gestureVisualTime};
      const targets=dice.map((_die,i)=>dragPose(dragStarts[i] ?? startPosition(i),visualDrag,i,area,config.diceSizeMm / 1000));
      gestureMotion.advance(targets,seconds)?.forEach((pose,i)=>{dice[i]!.position.copy(pose.position);dice[i]!.quaternion.copy(pose.rotation);});
    }
    const idlePoses = floating.sample(seconds, !closed && !disposed && !simulating && !returning && session.phase === 'idle' && gesture.state === 'ready' && inspection.value === '0');
    idlePoses?.forEach((pose,i)=>{dice[i]!.position.copy(new Vector3(pose.position.x,pose.position.y,pose.position.z));dice[i]!.quaternion.copy(pose.rotation).multiply(faceRotation(i));});
    updateZone();
    presentation.advance(seconds * 1000);
    const finished = transition.advance(seconds * 1000);
    if (finished) session.completeTransition(finished);
    if (disposed) return;
    if (returning) {
      returning.elapsed += Math.min(seconds, 0.1);
      const progress = Math.min(1, returning.elapsed * 1000 / SWIPE.returnMs);
      const eased = progress*progress*progress*(progress*(progress*6-15)+10);
      dice.forEach((die, i) => {
        die.position.copy(returning!.poses[i]!.position).lerp(new Vector3(floatingPose(0,i).position.x,floatingPose(0,i).position.y,floatingPose(0,i).position.z), eased);
        die.quaternion.copy(returning!.poses[i]!.rotation).slerp(floatingPose(0,i).rotation.multiply(faceRotation(i)), eased);
        die.position.y = Math.max(die.position.y, minimumDiceHeight(die.quaternion, config.diceSizeMm / 1000));
      });
      if (progress === 1) { returning = undefined; gesture.finishReturn(); controls(); status.textContent = 'Ready — cancelled gesture produced no roll'; }
    }
    if (!physics || !simulating) { shadows.update(dice.map(die => die.position), config.diceSizeMm / 16); if(mode==='controller'&&authorized)notify({type:'frame',seconds,frame:snapshot()}); return; }
    try {
      const steps = physics.advance(seconds);
      const impacts = physics.drainImpacts(); recentImpacts = impacts;
      for(const impact of impacts) {
        try{audio.impact(impact);}catch{/* Feedback must never fail a roll. */}
        try{haptics.impact(impact.impulse);}catch{/* Feedback must never fail a roll. */}
      }
      notify({type: 'step', seconds: steps * PHYSICS.timestep});
      session.update(steps * PHYSICS.timestep);
      if (disposed) return;
      syncDice(dice, physics.snapshot());
    } catch (cause) {
      session.fail(cause);
    }
    shadows.update(dice.map(die => die.position), config.diceSizeMm / 16);
    if(mode==='controller'&&authorized)notify({type:'frame',seconds,frame:snapshot()}); recentImpacts = [];
  });
  const start = () => { view.start(); status.textContent = 'Rendering'; };
  const stop = () => { audio.silence();haptics.cancel();binding.cancel();keyboard.cancel(); view.stop(); status.textContent = 'Stopped'; };
  const open = () => {
    if (!closed || disposed) return;
    previousFocus=container.ownerDocument.activeElement as HTMLElement|undefined;
    closed = false; glass.hidden = false; unlockScroll = lockPageScroll(glass, dom.scrollable); resetAll(); view.start(); zone.focus();
  };
  const close = () => {
    if (disposed || closed) return;
    resetAll(); closed = true; glass.hidden = true; unlockScroll(); audio.silence(); haptics.cancel(); view.stop();previousFocus?.focus?.();previousFocus=undefined;
  };
  const cleanup = () => {
    if (disposed) return;
    disposed = true; activeDrag = undefined; returning = undefined;
    const releases = [() => gestureMotion?.dispose(), () => audio.dispose(), () => haptics.dispose(),
      () => floating.dispose(), unlockScroll, () => {rollButton.removeEventListener('click',rollClick);glass.removeEventListener('keydown',tabKey);}, () => keyboard.dispose(), () => binding.dispose(), () => session.dispose(),
      () => transition.dispose(), () => presentation.dispose(), () => view.dispose(), () => physics?.dispose(),
      () => shadows.dispose(), () => stage.clear(), () => resources.dispose(), () => floorGeometry.dispose(),
      () => floorMaterial.dispose(), () => edgeGeometry.dispose(), () => edgeMaterial.dispose(), () => dom.dispose()];
    let failure: unknown;
    for (const release of releases) { try { release(); } catch (cause) { failure ??= cause; } }
    previousFocus?.focus?.();previousFocus=undefined;
    if (failure) throw failure;
  };
  const applyVisual = (next: FreeDiceSettings) => {
    for (const die of dice) {
      die.scale.setScalar(next.diceSizeMm / 16);
      ((die.children[0] as Mesh).material as MeshPhysicalMaterial).color.set(next.diceColor);
      for (const group of die.children.slice(1)) for (const pip of group.children) ((pip as Mesh).material as MeshStandardMaterial).color.set(next.pipColor);
    }
    floorMaterial.opacity = next.glassOpacity; edgeMaterial.opacity = next.edgeOpacity;
    glass.style.setProperty('--fd-max-width', `${next.maxWidth}px`);
    glass.style.maxHeight = next.maxHeight ? `${next.maxHeight}px` : 'none'; glass.style.marginBlock = 'auto';
    resultPanel.querySelector('button')!.textContent = next.continueLabel;
    audio.setEnabled(next.sound); audio.setVolume(next.volume); haptics.setEnabled(next.vibration);
    view.setPixelRatioCap(Math.min(next.maxPixelRatio, quality.current.dpr));
  };
  const snapshot = (): PlaybackFrame => {
    const p = view.camera.position, q = view.camera.quaternion;
    const capturedImpacts=recentImpacts;recentImpacts=[];
    const phase = closed ? 'closed' : contextLost && session.phase !== 'result' ? 'error' : session.phase === 'transition' ? 'settling' : session.phase === 'idle'
      ? gesture.state === 'dragging' || gesture.state === 'charging' || gesture.state === 'returning' ? gesture.state : 'ready'
      : session.phase === 'disposed' ? 'closed' : session.phase === 'rolling' && recovering ? 'recovery' : session.phase;
    const poses = dice.map(die => ({position:{x:die.position.x,y:die.position.y,z:die.position.z},rotation:{x:die.quaternion.x,y:die.quaternion.y,z:die.quaternion.z,w:die.quaternion.w}})) as [ReleasePose,ReleasePose];
    return {phase,rollId:session.id || null,dice:poses,camera:{position:{x:p.x/100,y:p.y/100,z:p.z/100},rotation:{x:q.x,y:q.y,z:q.z,w:q.w},aspect:view.camera.aspect,fov:view.camera.fov,near:view.camera.near/100,far:view.camera.far/100},
      stage:{x:stage.position.x/100,y:stage.position.y/100,z:stage.position.z/100},area:area.map(p=>({...p})),settings:replicaSettings(config),
      result:['transition','result'].includes(session.phase)?physicalResult??null:null,resultElapsedMs:presentation.elapsedMs,impacts:capturedImpacts.map(p=>({kind:p.kind,impulse:p.impulse}))};
  };
  let remoteLayout = '';
  const applyRemote = (frame: PlaybackFrame) => {
    if (mode !== 'spectator' || disposed) return;
    remoteFrame = frame;
    const fallbackBadge = dom.host.shadowRoot?.querySelector<HTMLElement>('#runtime-mode');
    if (fallbackBadge) { fallbackBadge.hidden = !frame.rollId?.startsWith('fallback-'); fallbackBadge.textContent = 'Fallback sampled result — no physical simulation'; }
    const next = {...config,...frame.settings}; applyVisual(next);
    glass.dataset.blur = frame.settings.blur === 'adaptive' ? quality.current.blur : frame.settings.blur;
    const outer = glass.getBoundingClientRect(), aspect = frame.camera.aspect;
    const style = glass.ownerDocument.defaultView?.getComputedStyle?.(glass);
    const b = {width:Math.max(0,outer.width-(parseFloat(style?.paddingLeft??'0')||0)-(parseFloat(style?.paddingRight??'0')||0)),height:Math.max(0,outer.height-(parseFloat(style?.paddingTop??'0')||0)-(parseFloat(style?.paddingBottom??'0')||0))};
    const width = Math.min(b.width, b.height * aspect), height = width / aspect;
    container.style.width = `${width}px`; container.style.height = `${height}px`;
    container.style.left = `${(b.width-width)/2}px`; container.style.top = `${(b.height-height)/2}px`;
    const layout = JSON.stringify(frame.area);
    if(layout !== remoteLayout) {
      floorGeometry.dispose(); edgeGeometry.dispose(); area=frame.area.map(p=>({...p}));
      floorGeometry=tableGeometry(area);floor.geometry=floorGeometry;edgeGeometry=glassHighlights(floorGeometry);floorEdge.geometry=edgeGeometry;shadows.setArea(area);remoteLayout=layout;
    }
    stage.position.set(frame.stage.x*100,frame.stage.y*100,frame.stage.z*100);
    syncDice(dice,frame.dice);
    view.camera.position.set(frame.camera.position.x*100,frame.camera.position.y*100,frame.camera.position.z*100);
    view.camera.quaternion.set(frame.camera.rotation.x,frame.camera.rotation.y,frame.camera.rotation.z,frame.camera.rotation.w).normalize();
    view.camera.aspect=aspect;view.camera.fov=frame.camera.fov;view.camera.near=frame.camera.near*100;view.camera.far=frame.camera.far*100;view.camera.updateProjectionMatrix();
    zone.style.pointerEvents='none';line.hidden=true;
    if(frame.phase==='result'&&frame.result) {presentation.show(frame.result);presentation.seek(frame.resultElapsedMs);resultPanel.style.left='50%';resultPanel.style.top='82%';}
    else presentation.reset();
    for(const impact of frame.impacts) { audio.impact({...impact,pair:'remote'});haptics.impact(impact.impulse); }
    shadows.update(dice.map(die=>die.position), frame.settings.diceSizeMm / 16);
    const hidden=frame.phase==='closed';
    if(hidden&&!closed){closed=true;unlockScroll();audio.silence();haptics.cancel();}
    else if(!hidden&&closed){closed=false;unlockScroll=lockPageScroll(glass,dom.scrollable);}
    glass.hidden=hidden;
  };
  applyVisual(config);
  try {
    const created = mode === 'spectator' ? undefined : await createPhysics(undefined, { floatingDice: true, diceSizeMm: config.diceSizeMm, physics: config.physics });
    if (created && !created.ok) throw new RuntimeUnavailable(created.error.message);
    if (created?.ok) physics = own(created.physics);
    updateZone();
  } catch (error) { cleanup(); throw error; }
  closed = true; glass.hidden = true;
  return { open, close, reset: resetAll, dispose: cleanup, snapshot, applyRemote,
    activateAudio: () => audio.activate(),
    async changeMode(next, canControl) {
      const generation=++modeGeneration;
      authorized=false;binding.cancel();gesture.reset();session.reset();transition.reset();presentation.reset();
      simulating=false;returning=undefined;activeDrag=undefined;gestureMotion?.dispose();gestureMotion=undefined;physicalResult=undefined;
      audio.silence();haptics.cancel();remoteFrame=undefined;recentImpacts=[];
      mode=next; config={...config,mode};
      if(next==='spectator') {physics?.dispose();physics=undefined;}
      else if(!physics) {
        const created=await createPhysics(undefined,{floatingDice:true,diceSizeMm:config.diceSizeMm,physics:config.physics});
        if(!created.ok)throw created.error;
        if(disposed||generation!==modeGeneration){created.physics.dispose();return;}
        try{created.physics.setArea(area);}catch(cause){created.physics.dispose();throw cause;} physics=created.physics;
      }
      if(disposed||generation!==modeGeneration)return;
      authorized=next==='standalone'||canControl;
      container.style.width='100%';container.style.height='100%';container.style.left='0';container.style.top='0';layoutSize='';
      resetAll();if(closed)view.stop();else view.start();
    },
    canConfigure: () => !contextLost && !debugBusy && !returning && (closed || session.phase === 'error' || (session.phase === 'idle' && gesture.state === 'ready')),
    restoreFaces(values) {
      savedFaces = values ? Object.freeze([...values] as [number, number]) : undefined;
      if (!simulating && session.phase === 'idle' && gesture.state === 'ready' && !returning) {
        const poses = floating.sample(0, true);
        dice.forEach((die, index) => die.quaternion.copy(poses?.[index]?.rotation ?? new Quaternion()).multiply(faceRotation(index)));
      }
    },
    configure(next) {
      let candidate: DicePhysics | undefined;
      if(physics && (next.diceSizeMm!==config.diceSizeMm || JSON.stringify(next.physics)!==JSON.stringify(config.physics))) {
        candidate=createPhysicsReady(next.diceSizeMm,next.physics);
        try {candidate.setArea(area);} catch(cause) {candidate.dispose();throw cause;}
      }
      const previous=physics,previousConfig=config;
      try {
        applyVisual(next);config=next;updateZone();candidate?.setArea(area);
      } catch(cause) {
        candidate?.dispose();config=previousConfig;applyVisual(previousConfig);layoutSize='';updateZone();throw cause;
      }
      if(candidate){physics=candidate;previous?.dispose();resetAll();if(closed)view.stop();}
    },
    debug: { audio, haptics, dice, idle, inspect(value: string) { inspection.value=value; inspect(); }, roll: rollDemo, start, stop,
      allowScroll(regions: HTMLElement[]) { dom.scrollable.splice(0, dom.scrollable.length, ...regions); },
      setBusy(value: boolean) { debugBusy=value; controls(); },
      async replacePhysics(next: DicePhysics) {
        if (disposed || closed || simulating || returning || session.phase !== 'idle' || gesture.state !== 'ready') { next.dispose(); return false; }
        try { next.setArea(area); } catch { next.dispose(); return false; }
        const previous=physics; physics=next; previous?.dispose(); return true;
      },
    },
  };
}
