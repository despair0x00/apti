// Lightweight Web Audio API feedback synthesizer (no external assets required)
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sound = {
  click(enabled: boolean) {
    if (!enabled) return;
    playTone(520, 0.055, 'triangle', 0.035);
  },
  correct(enabled: boolean, combo = 1) {
    if (!enabled) return;
    const pitchBoost = Math.min(combo - 1, 6) * 28;
    playTone(523.25 + pitchBoost, 0.14, 'sine', 0.065, 0);
    playTone(659.25 + pitchBoost, 0.22, 'sine', 0.055, 0.06);
  },
  wrong(enabled: boolean) {
    if (!enabled) return;
    playTone(210, 0.14, 'triangle', 0.055, 0);
    playTone(175, 0.2, 'triangle', 0.045, 0.07);
  },
  complete(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.18, 'sine', 0.06, 0);
    playTone(659.25, 0.18, 'sine', 0.06, 0.08);
    playTone(783.99, 0.28, 'sine', 0.065, 0.16);
    playTone(1046.5, 0.36, 'sine', 0.055, 0.24);
  },
};
