import { bindPersistenceControl } from './persistenceControl';
import { FreeDice } from '../src/index';
import { internalRuntime, internalEvents } from '../src/core/controller';
import { createPhysics } from '../src/physics/createPhysics';
import { bindPhysicsProfileControl } from './physicsProfileControl';
import { bindRollDurationControl } from './rollDurationControl';
import { bindCornerRadiusControl } from './cornerRadiusControl';
import { bindFeedbackControls } from './feedbackControls';
import type { Mesh } from 'three';
import './demo.css';

// The host, external background and all experimental/debug controls remain demo-owned.
const dice = new FreeDice({ persistence: { key: 'development-demo:default' } });
const status = document.querySelector<HTMLElement>('#status')!;
const openButton = document.querySelector<HTMLButtonElement>('#open')!;
let cleanupDebug = () => {};
const open = () => { void dice.open().catch(() => {}); };
dice.on('error', error => { status.textContent = error.message; });
dice.on('open', () => { openButton.hidden = true; });
dice.on('close', () => { openButton.hidden = false; openButton.focus(); });
dice.on('destroy', () => { cleanupDebug(); status.textContent = 'Disposed. Reload to initialize again.'; });
openButton.addEventListener('click', open);

async function initialize() {
  await dice.initialize();
  const runtime = internalRuntime.get(dice)!;
  const debug = runtime.debug;
  const element = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  debug.allowScroll([element('.demo-debug'), element('.demo-feedback')]);
  const feedback = bindFeedbackControls(element('.demo-feedback'), debug.audio, debug.haptics);
  const corner = bindCornerRadiusControl({ panel: element('#corner-control'), slider: element('#corner-radius'), output: element('#corner-value'), reset: element('#corner-default') },
    debug.dice.map(die => die.children[0] as Mesh), () => debug.idle() && !profile.busy, debug.start);
  const duration = bindRollDurationControl({ panel: element('#duration-control'), slider: element('#roll-duration'), output: element('#duration-value'), reset: element('#duration-default'), report: element('#duration-report') }, () => debug.idle() && !profile.busy);
  const profile = bindPhysicsProfileControl({ select: element('#physics-profile'), report: element('#physics-profile-status') }, () => debug.idle(), async selected => {
    // Experimental coefficients are selected only here, never through public config.
    const created = await createPhysics(undefined, { floatingDice: true, ...(selected === 'production' ? {} : { experimentalDemoProfile: selected }) });
    return created.ok ? debug.replacePhysics(created.physics) : false;
  }, () => { debug.setBusy(profile.busy); update(); });
  const persistence=bindPersistenceControl(element('#persistence-control'),dice,()=>debug.idle()||['closed','error'].includes(dice.state));
  const update = () => {
    persistence.update();
    corner.update(); duration.update(); profile.update();
    element<HTMLSelectElement>('#face').disabled = !debug.idle();
    element<HTMLButtonElement>('#roll').disabled = !debug.idle();
    element<HTMLButtonElement>('#reset').disabled = !['ready', 'error'].includes(dice.state) || profile.busy;
  };
  const offOpen = dice.on('open', update), offClose = dice.on('close', update);
  const off = internalEvents.get(dice)!(event => {
    if (event.type === 'status') status.textContent = event.value;
    if (event.type === 'rollStart') duration.begin(profile.label);
    if (event.type === 'step') duration.advance(event.seconds);
    if (event.type === 'settle') duration.finish();
    if (event.type === 'error') duration.cancel();
    update();
  });
  const handlers: [string, string, () => void][] = [
    ['#face', 'change', () => debug.inspect(element<HTMLSelectElement>('#face').value)],
    ['#roll', 'click', debug.roll], ['#reset', 'click', () => { duration.cancel(); dice.reset(); element<HTMLSelectElement>('#face').value = '0'; update(); }],
    ['#start', 'click', debug.start], ['#stop', 'click', debug.stop], ['#destroy', 'click', () => dice.destroy()],
  ];
  handlers.forEach(([selector, event, handler]) => element(selector).addEventListener(event, handler));
  cleanupDebug = () => {
    off(); offOpen(); offClose(); feedback.dispose(); persistence.dispose(); corner.dispose(); duration.dispose(); profile.dispose();
    handlers.forEach(([selector, event, handler]) => element(selector).removeEventListener(event, handler));
    openButton.removeEventListener('click', open);
    document.querySelectorAll('button, select, input').forEach(control => { (control as HTMLInputElement).disabled = true; });
  };
  await dice.open(); update();
}
void initialize().catch(error => { status.textContent = String(error); });
const cleanup = () => { dice.destroy(); window.removeEventListener('pagehide', cleanup); };
window.addEventListener('pagehide', cleanup, { once: true });
import.meta.hot?.dispose(cleanup);
