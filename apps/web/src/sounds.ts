/**
 * Tiny WebAudio synth for UI feedback — no audio assets needed.
 * The AudioContext is created lazily on first user interaction
 * (required by browser autoplay policies).
 */
let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(
  freq: number,
  duration: number,
  opts: { type?: OscillatorType; gain?: number; delay?: number; glideTo?: number } = {},
) {
  const c = ensureCtx();
  if (!c) return;
  const { type = 'sine', gain = 0.08, delay = 0, glideTo } = opts;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export const sounds = {
  /** Ratchety tick while the dial needle sweeps. */
  tick: () => blip(1500, 0.03, { type: 'triangle', gain: 0.035 }),
  /** Satisfying lock-in click. */
  click: () => {
    blip(320, 0.06, { type: 'square', gain: 0.06 });
    blip(660, 0.09, { type: 'sine', gain: 0.09, delay: 0.045 });
  },
  /** Whoosh for the wavelength spin. */
  spin: () => blip(220, 0.9, { type: 'sawtooth', gain: 0.04, glideTo: 880 }),
  /** Bubbly pop for the cover sliding. */
  pop: () => blip(500, 0.12, { type: 'sine', gain: 0.1, glideTo: 950 }),
  /** Reveal jingle scaled to how well the guess went. */
  reveal: (score: number) => {
    if (score >= 3) {
      [523, 659, 784, 1047].slice(0, score + 1).forEach((f, i) => {
        blip(f, 0.22, { type: 'triangle', gain: 0.09, delay: i * 0.11 });
      });
    } else if (score > 0) {
      blip(523, 0.2, { type: 'triangle', gain: 0.08 });
      blip(659, 0.25, { type: 'triangle', gain: 0.08, delay: 0.12 });
    } else {
      blip(330, 0.3, { type: 'sine', gain: 0.07, glideTo: 165 });
    }
  },
};

export type SoundName = keyof typeof sounds;
