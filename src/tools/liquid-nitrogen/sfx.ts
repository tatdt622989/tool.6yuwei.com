// Sound effects, all made in the browser from noise and oscillators: nitrogen boiling and hissing, the arm's motor, the
// basket, the hammer, and things breaking like glass, knocking like wood, ringing like steel, bouncing or splatting.
import type { End, ThingId } from './logic';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let out: AudioNode | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
let asleep = false;

function audio(): AudioContext | null {
  if (muted || asleep || typeof AudioContext === 'undefined') return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.7;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -12;
    limit.ratio.value = 12;
    limit.attack.value = 0.001;
    limit.release.value = 0.15;
    master.connect(limit).connect(ctx.destination);
    out = limit;
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call from a pointer or key handler, so sound is allowed to start. */
export const unlock = () => void audio();

export function setMuted(m: boolean) {
  muted = m;
  if (m) void ctx?.suspend();
  else if (ctx && !asleep) void ctx.resume();
}

/** Silence while the stage is off screen or the tab is in the background. */
export function sleep(on: boolean) {
  asleep = on;
  if (on) void ctx?.suspend();
  else if (ctx && !muted) void ctx.resume();
}

function noiseSource(a: AudioContext): AudioBufferSourceNode {
  const src = a.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  src.start(0, Math.random() * 1.9);
  return src;
}

function filter(a: AudioContext, type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

// ---------- Sounds that go on ----------

interface Voice {
  g: GainNode;
  set(x: number): void;
}
const voices: Partial<Record<'boil' | 'motor', Voice>> = {};

const build: Record<'boil' | 'motor', (a: AudioContext, g: GainNode) => (x: number) => void> = {
  // Boiling nitrogen: a bright sizzle over a low roar, brighter the harder it boils.
  boil(a, g) {
    const hiss = filter(a, 'bandpass', 4200, 0.6);
    const hg = a.createGain();
    hg.gain.value = 0.5;
    noiseSource(a).connect(filter(a, 'highpass', 1800)).connect(hiss).connect(hg).connect(g);
    const roar = filter(a, 'lowpass', 260, 0.9);
    const rg = a.createGain();
    rg.gain.value = 0.9;
    noiseSource(a).connect(roar).connect(rg).connect(g);
    return (x) => {
      hiss.frequency.setTargetAtTime(2600 + 3200 * x, a.currentTime, 0.1);
      rg.gain.setTargetAtTime(0.25 + 0.9 * x, a.currentTime, 0.1);
    };
  },
  // A small geared motor.
  motor(a, g) {
    const low = filter(a, 'lowpass', 900, 1.2);
    for (const [f, v] of [[118, 0.2], [236, 0.08], [354, 0.04]]) {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      const og = a.createGain();
      og.gain.value = v;
      o.connect(og).connect(low);
      o.start();
    }
    noiseSource(a).connect(filter(a, 'bandpass', 1600, 2)).connect(low);
    low.connect(g);
    return () => {};
  },
};

function hold(name: keyof typeof voices, level: number, x = 0) {
  const a = level > 0 ? audio() : ctx;
  if (!a || !master) return;
  let v = voices[name];
  if (!v) {
    if (level <= 0) return;
    const g = a.createGain();
    g.gain.value = 0;
    g.connect(master);
    v = voices[name] = { g, set: build[name](a, g) };
  }
  v.g.gain.setTargetAtTime(level, a.currentTime, 0.08);
  v.set(x);
}

export const motor = (on: boolean) => hold('motor', on ? 0.05 : 0);

let nextBlip = 0;
/** Boiling, 0–1; `inside` when something is in the liquid (otherwise only the faint boil-off of a resting dewar). */
export function boil(level: number, inside: boolean) {
  const x = inside ? level : 0;
  hold('boil', x > 0.01 ? 0.05 + 0.32 * x : 0, x);
  const a = x > 0.05 ? audio() : null;
  if (!a || !master || a.currentTime < nextBlip) return;
  nextBlip = a.currentTime + (0.015 + Math.random() * 0.06) / (0.3 + x);
  const t = a.currentTime;
  const o = a.createOscillator();
  const f = 500 + Math.random() * 1400;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * (1.5 + Math.random()), t + 0.03);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05 * (0.4 + x), t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.05);
}

// ---------- One-shots ----------

function burst(o: { dur: number; freq: number; to?: number; q?: number; gain: number; type?: BiquadFilterType; at?: number }) {
  const a = audio();
  if (!a || !master || !noise) return;
  const t = a.currentTime + (o.at ?? 0);
  const src = a.createBufferSource();
  src.buffer = noise;
  const f = filter(a, o.type ?? 'bandpass', o.freq, o.q ?? 0.8);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 1.5, o.dur + 0.05);
}

function tone(freq: number, dur: number, gain: number, o: { to?: number; at?: number; type?: OscillatorType } = {}) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + (o.at ?? 0);
  const osc = a.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Into the nitrogen: a rush of boiling. */
export function splash() {
  burst({ dur: 0.9, freq: 3200, to: 900, gain: 0.5, q: 0.5 });
  burst({ dur: 0.5, freq: 300, to: 120, gain: 0.5, q: 0.7, type: 'lowpass' });
}

/** The basket's floor opening. */
export function clack() {
  tone(1900, 0.05, 0.12);
  burst({ dur: 0.04, freq: 4200, gain: 0.15, q: 2 });
}

/** Set down gently. */
export function land(id: ThingId, s: number) {
  if (id === 'spoon') return ring(s * 0.5);
  tone(160, 0.08, 0.3 * s);
  burst({ dur: 0.05, freq: 1200, gain: 0.12 * s });
}

/** The hammer's swing. */
export function whoosh() {
  burst({ dur: 0.32, freq: 500, to: 1600, gain: 0.25, q: 0.9 });
}

/** The hammer hitting the bare plate. */
export function anvil(s: number) {
  for (const [f, v, d] of [[820, 0.16, 0.5], [2130, 0.08, 0.35], [3470, 0.05, 0.25]]) tone(f, d, v * s);
  tone(110, 0.15, 0.5 * s);
}

function ring(s: number) {
  for (const [f, v, d] of [[1460, 0.16, 0.9], [3820, 0.09, 0.7], [6210, 0.05, 0.5], [8840, 0.03, 0.3]]) tone(f, d, v * s);
}

/** What a blow sounds like, by how it ended and what the thing is made of. */
export function impact(id: ThingId, end: End, from: 'hit' | 'drop', floating = false) {
  const s = from === 'hit' ? 1 : 0.7;
  if (id === 'spoon') {
    ring(s);
    tone(240, 0.1, 0.4 * s);
    return;
  }
  if (floating && end === 'hold') {
    tone(90, 0.3, 0.2);
    return;
  }
  if (end === 'shatter') {
    tone(95, 0.2, 0.9 * s);
    burst({ dur: 0.12, freq: 2600, gain: 0.9 * s, q: 0.4 });
    // Glassy bits, then them landing.
    for (let i = 0; i < 26; i++) burst({ dur: 0.02 + Math.random() * 0.05, freq: 3000 + Math.random() * 6000, gain: (0.12 + Math.random() * 0.22) * s, q: 3, at: Math.random() * 0.25 });
    for (let i = 0; i < 18; i++) burst({ dur: 0.015 + Math.random() * 0.03, freq: 3500 + Math.random() * 5000, gain: 0.06 + Math.random() * 0.08, q: 4, at: 0.25 + Math.random() * 0.9 });
  } else if (end === 'crack') {
    tone(120, 0.22, 0.8 * s);
    burst({ dur: 0.08, freq: 1800, gain: 0.8 * s, q: 0.6 });
    burst({ dur: 0.05, freq: 3500, gain: 0.4 * s, q: 1.2, at: 0.03 });
    for (let i = 0; i < 6; i++) burst({ dur: 0.03, freq: 2000 + Math.random() * 2500, gain: 0.1, q: 3, at: 0.2 + Math.random() * 0.6 });
  } else if (end === 'hold') {
    // Frozen hard: knocks like a block of wood.
    tone(310, 0.09, 0.7 * s, { to: 260 });
    tone(760, 0.05, 0.35 * s);
    burst({ dur: 0.03, freq: 2400, gain: 0.3 * s, q: 1.5 });
  } else if (end === 'squash') {
    burst({ dur: 0.28, freq: 700, to: 180, gain: 0.8 * s, q: 0.6, type: 'lowpass' });
    burst({ dur: 0.12, freq: 1400, gain: 0.25 * s, q: 1 });
  } else if (end === 'bounce') {
    tone(210, 0.18, 0.6 * s, { to: 150 });
    burst({ dur: 0.04, freq: 900, gain: 0.25 * s });
  } else if (end === 'burst') {
    burst({ dur: 0.16, freq: 1900, to: 420, gain: 1, q: 0.5 });
    tone(210, 0.14, 0.6);
  }
}

/** A crack running through a shell as it freezes (the egg). */
export function tick() {
  burst({ dur: 0.025, freq: 2600 + Math.random() * 2000, gain: 0.25, q: 2 });
}

let tap: MediaStreamAudioDestinationNode | null = null;
/** The sound effects as a stream, for recording a clip with sound. Null when muted or before sound has started. */
export function recordTrack(): MediaStreamTrack | null {
  const a = audio();
  if (!a || !out || typeof a.createMediaStreamDestination !== 'function') return null;
  if (!tap) {
    tap = a.createMediaStreamDestination();
    out.connect(tap);
  }
  return tap.stream.getAudioTracks()[0] ?? null;
}

/** Stops everything that goes on by itself. */
export function quiet() {
  hold('boil', 0);
  hold('motor', 0);
}
