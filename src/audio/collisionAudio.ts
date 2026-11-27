export type Impact = { kind: 'dice' | 'table'; impulse: number; pair: string };

const MIN_IMPULSE = .00008;
const FULL_IMPULSE = .003;
const IMPACT_VOICES = {
  dice: { pitch: 760, tailPitch: 530, cutoff: 1550, attack: .003, duration: .052 },
  table: { pitch: 440, tailPitch: 330, cutoff: 1150, attack: .005, duration: .078 },
} as const;

/** Procedural, per-instance audio. The audio random sequence is independent of rolling. */
export function createCollisionAudio(makeContext: () => AudioContext = () => new AudioContext()) {
  let context: AudioContext | undefined;
  let master: GainNode | undefined;
  let noise: AudioBuffer | undefined;
  let enabled = true, disposed = false, volume = .45, last = -Infinity;
  let previewRequest = 0;
  let seed = 0x6d2b79f5;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const voices = new Set<{ stop(): void }>();
  const silence = () => {
    previewRequest++;
    for (const voice of voices) voice.stop();
  };

  const activate = async (): Promise<boolean> => {
    if (disposed || !enabled) return false;
    try {
      context ??= makeContext();
      if (!master) {
        const gain = context.createGain();
        gain.gain.value = volume;
        gain.connect(context.destination);
        master = gain;
      }
      if (!noise) {
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * .08), context.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = .22 * (random() * 2 - 1);
      }
      if (context.state === 'running') return true;
      // Call resume from the original user interaction, before yielding.
      return await context.resume().then(() => !disposed && enabled && context?.state === 'running');
    } catch {
      return false;
    }
  };

  const playImpact = (kind: Impact['kind'], impulse: number) => {
    if (disposed || !enabled || volume === 0 || !context || !master || !noise ||
      context.state !== 'running' || !Number.isFinite(impulse) || impulse < MIN_IMPULSE) return;
    const now = context.currentTime;
    if (now - last < .035 || voices.size >= 4) return;

    const nodes: AudioNode[] = [];
    let oscillator: OscillatorNode | undefined;
    let source: AudioBufferSourceNode | undefined;
    let ended = false;
    const voice = {
      stop() {
        if (ended) return;
        ended = true;
        if (oscillator) oscillator.onended = null;
        for (const input of [oscillator, source]) {
          try { input?.stop(); } catch { /* Unstarted or already ended. */ }
        }
        for (const node of nodes) {
          try { node.disconnect(); } catch { /* Continue releasing the other nodes. */ }
        }
        voices.delete(voice);
      },
    };

    try {
      const tone = IMPACT_VOICES[kind];
      const peak = .009 + .081 * Math.sqrt(Math.min(1, impulse / FULL_IMPULSE));
      oscillator = context.createOscillator();
      nodes.push(oscillator);
      source = context.createBufferSource();
      nodes.push(source);
      const filter = context.createBiquadFilter();
      nodes.push(filter);
      const gain = context.createGain();
      nodes.push(gain);

      const pitchVariation = 1 + (random() - .5) * .08;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(tone.pitch * pitchVariation, now);
      oscillator.frequency.exponentialRampToValueAtTime(tone.tailPitch * pitchVariation, now + tone.duration);
      source.buffer = noise;
      filter.type = 'lowpass';
      filter.frequency.value = tone.cutoff;
      filter.Q.value = 0;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + tone.attack);
      gain.gain.exponentialRampToValueAtTime(.0001, now + tone.duration);

      oscillator.connect(gain);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      voices.add(voice);
      oscillator.onended = voice.stop;
      oscillator.start(now);
      source.start(now);
      oscillator.stop(now + tone.duration);
      source.stop(now + tone.duration);
      last = now;
    } catch {
      voice.stop();
    }
  };

  return {
    activate,
    setEnabled(value: boolean) {
      enabled = value;
      if (!value) silence();
    },
    setVolume(value: number) {
      if (!Number.isFinite(value)) return;
      volume = Math.max(0, Math.min(1, value));
      if (master) master.gain.value = volume;
      if (volume === 0) silence();
    },
    impact(impact: Impact) { playImpact(impact.kind, impact.impulse); },
    async preview(kind: Impact['kind']) {
      if (disposed || !enabled || volume === 0) return;
      const request = ++previewRequest;
      if (await activate() && request === previewRequest) playImpact(kind, .0015);
    },
    silence,
    dispose() {
      if (disposed) return;
      disposed = true;
      silence();
      try { master?.disconnect(); } catch { /* Continue closing the context. */ }
      try { void context?.close().catch(() => {}); } catch { /* Unsupported close. */ }
    },
  };
}
