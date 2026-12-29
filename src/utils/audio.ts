let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playTone(
  type: 'start' | 'go' | 'hit' | 'false-start' | 'complete' | 'miss',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const triggerOsc = (
    frequency: number,
    duration: number,
    gainPeak: number,
    waveform: OscillatorType = 'sine',
    delay = 0,
    endFreq?: number
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = waveform;
    osc.frequency.setValueAtTime(frequency, now + delay);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + duration);
    }
    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.01);
  };

  switch (type) {
    case 'start':
      triggerOsc(440, 0.06, 0.06, 'sine');
      break;
    case 'go':
      triggerOsc(880, 0.09, 0.09, 'triangle');
      break;
    case 'hit':
      triggerOsc(660, 0.07, 0.07, 'sine', 0, 920);
      break;
    case 'miss':
      triggerOsc(220, 0.08, 0.07, 'triangle', 0, 150);
      break;
    case 'false-start':
      triggerOsc(190, 0.16, 0.09, 'sawtooth', 0, 130);
      break;
    case 'complete':
      triggerOsc(523.25, 0.12, 0.07, 'sine', 0);
      triggerOsc(659.25, 0.12, 0.07, 'sine', 0.09);
      triggerOsc(783.99, 0.22, 0.08, 'sine', 0.18);
      break;
  }
}
