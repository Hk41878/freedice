import type { createCollisionAudio } from '../src/audio/collisionAudio';
import type { createVibrationFeedback } from '../src/input/vibrationFeedback';
export function bindFeedbackControls(panel:HTMLElement,audio:ReturnType<typeof createCollisionAudio>,haptics:ReturnType<typeof createVibrationFeedback>) {
  const sound=panel.querySelector<HTMLInputElement>('[data-sound]')!,vibration=panel.querySelector<HTMLInputElement>('[data-vibration]')!,volume=panel.querySelector<HTMLInputElement>('[data-volume]')!;
  const soundChange=()=>{audio.setEnabled(sound.checked);if(sound.checked)audio.activate();};
  const vibrationChange=()=>haptics.setEnabled(vibration.checked);
  const volumeChange=()=>audio.setVolume(volume.valueAsNumber);
  const stop=(e:Event)=>e.stopPropagation();
  sound.addEventListener('change',soundChange);vibration.addEventListener('change',vibrationChange);volume.addEventListener('input',volumeChange);
  panel.addEventListener('pointerdown',stop);
  audio.setEnabled(sound.checked);haptics.setEnabled(vibration.checked);volumeChange();
  return {dispose(){sound.removeEventListener('change',soundChange);vibration.removeEventListener('change',vibrationChange);volume.removeEventListener('input',volumeChange);panel.removeEventListener('pointerdown',stop);sound.disabled=true;vibration.disabled=true;volume.disabled=true;}};
}
