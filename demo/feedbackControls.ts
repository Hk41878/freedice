import type { createCollisionAudio } from '../src/audio/collisionAudio';
import type { createVibrationFeedback } from '../src/input/vibrationFeedback';

export function bindFeedbackControls(panel: HTMLElement, audio: ReturnType<typeof createCollisionAudio>,
  haptics: ReturnType<typeof createVibrationFeedback>) {
  const sound = panel.querySelector<HTMLInputElement>('[data-sound]')!;
  const vibration = panel.querySelector<HTMLInputElement>('[data-vibration]')!;
  const volume = panel.querySelector<HTMLInputElement>('[data-volume]')!;
  const limitation = panel.querySelector<HTMLElement>('[data-vibration-limitation]')!;
  const previewDice = panel.querySelector<HTMLButtonElement>('[data-preview-dice]')!;
  const previewGlass = panel.querySelector<HTMLButtonElement>('[data-preview-glass]')!;

  const updatePreview = () => {
    previewDice.disabled = previewGlass.disabled = !sound.checked || !(volume.valueAsNumber > 0);
  };
  const soundChange = () => {
    audio.setEnabled(sound.checked);
    if (sound.checked) void audio.activate();
    updatePreview();
  };
  const vibrationChange = () => {
    if (!haptics.supported) vibration.checked = false;
    haptics.setEnabled(vibration.checked);
  };
  const volumeChange = () => {
    audio.setVolume(volume.valueAsNumber);
    updatePreview();
  };
  const playDice = () => { void audio.preview('dice'); };
  const playGlass = () => { void audio.preview('table'); };
  const stop = (event: Event) => event.stopPropagation();

  vibration.disabled = !haptics.supported;
  limitation.hidden = haptics.supported;
  vibrationChange();
  audio.setEnabled(sound.checked);
  volumeChange();
  sound.addEventListener('change', soundChange);
  vibration.addEventListener('change', vibrationChange);
  volume.addEventListener('input', volumeChange);
  previewDice.addEventListener('click', playDice);
  previewGlass.addEventListener('click', playGlass);
  panel.addEventListener('pointerdown', stop);

  return {
    dispose() {
      sound.removeEventListener('change', soundChange);
      vibration.removeEventListener('change', vibrationChange);
      volume.removeEventListener('input', volumeChange);
      previewDice.removeEventListener('click', playDice);
      previewGlass.removeEventListener('click', playGlass);
      panel.removeEventListener('pointerdown', stop);
      sound.disabled = vibration.disabled = volume.disabled = previewDice.disabled = previewGlass.disabled = true;
    },
  };
}
