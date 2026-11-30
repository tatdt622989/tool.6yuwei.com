// Synthesized sounds for the pack (no audio files): foil tearing, the strip popping off, the card whoosh and tier chimes.
// The AudioContext is created on the first user gesture, so nothing plays before the player touches the pack.
import type { Tier } from './logic';

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
let lastTick = 0;

export function setMuted(m: boolean) {
  muted = m;
}

/** Call from a pointer or click handler. */
export function unlock() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
  } catch {
    ctx = null;
  }
}

function ready(): AudioContext | null {
  return !muted && ctx && noise && ctx.state === 'running' ? ctx : null;
}

function burst(c: AudioContext, at: number, len: number, type: BiquadFilterType, freq: number, q: number, gain: number, endFreq?: number) {
  const src = c.createBufferSource();
  src.buffer = noise;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, at);
  if (endFreq) f.frequency.exponentialRampToValueAtTime(endFreq, at + len);
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.006, len / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  src.connect(f).connect(g).connect(c.destination);
  src.start(at, Math.random() * 0.5, len + 0.05);
}

/** A crackle of torn foil; `speed` 0..1 sets how loud and dense it is. Throttled, so call it on every move. */
export function tearTick(speed: number) {
  const c = ready();
  if (!c) return;
  const now = c.currentTime;
  if (now - lastTick < 0.016) return;
  lastTick = now;
  const s = Math.min(1, Math.max(0.15, speed));
  const n = 1 + Math.round(s * 2);
  for (let i = 0; i < n; i++)
    burst(c, now + i * 0.008 + Math.random() * 0.006, 0.02 + Math.random() * 0.03, 'bandpass', 1800 + Math.random() * 3200, 0.9, 0.16 * s);
}

/** The strip coming off. */
export function pop() {
  const c = ready();
  if (!c) return;
  const now = c.currentTime;
  burst(c, now, 0.09, 'highpass', 2500, 0.7, 0.3);
  burst(c, now + 0.01, 0.16, 'lowpass', 900, 0.8, 0.25);
}

/** Cards sliding out, or a card flipping. */
export function whoosh(up = true) {
  const c = ready();
  if (!c) return;
  burst(c, c.currentTime, 0.35, 'bandpass', up ? 500 : 1800, 1.2, 0.18, up ? 2400 : 500);
}

const NOTES: Record<Tier, number[]> = {
  S: [660],
  M: [660, 880],
  L: [587, 784, 988, 1175],
  XL: [523, 659, 784, 1047, 1319, 1568, 2093],
};

export function chime(r: Tier) {
  const c = ready();
  if (!c) return;
  const now = c.currentTime;
  const step = r === 'XL' ? 0.07 : 0.09;
  NOTES[r].forEach((f, i) => {
    for (const [type, mult, vol] of [
      ['sine', 1, 0.16],
      ['triangle', 2, 0.04],
    ] as const) {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = f * mult;
      const g = c.createGain();
      const at = now + i * step;
      const len = r === 'XL' ? 1.6 : 0.8;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g).connect(c.destination);
      o.start(at);
      o.stop(at + len + 0.05);
    }
  });
  if (r === 'XL') burst(c, now, 1.4, 'highpass', 6000, 0.5, 0.08);
}

export function buzz(ms: number) {
  if (!muted) navigator.vibrate?.(ms);
}
