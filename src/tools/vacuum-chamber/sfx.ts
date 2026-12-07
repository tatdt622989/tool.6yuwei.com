// Sound effects, all made in the browser from noise and oscillators: the pump, air rushing back in, bubbling, an alarm
// bell and the bursts. What rings inside the jar passes through `air`, which the stage turns down with the pressure, so
// the bell really does fade to nothing.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
/** Sound made inside the jar, as loud as the air lets it be. */
let air: GainNode | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
let asleep = false;

function audio(): AudioContext | null {
  if (muted || asleep || typeof AudioContext === 'undefined') return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.8;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.ratio.value = 12;
    limit.attack.value = 0.002;
    limit.release.value = 0.15;
    master.connect(limit).connect(ctx.destination);
    out = limit;
    air = ctx.createGain();
    air.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
let out: AudioNode | null = null;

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

// ---------- Sounds that go on ----------

interface Voice {
  g: GainNode;
  set(x: number): void;
}
const voices: Partial<Record<'pump' | 'hiss' | 'bubbles' | 'buzz', Voice>> = {};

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

const build: Record<keyof typeof voices & string, (a: AudioContext, g: GainNode) => (x: number) => void> = {
  // A rotary pump: the hum of its motor, and the chug of the air it swallows, which thins out with the air.
  pump(a, g) {
    const low = filter(a, 'lowpass', 340);
    for (const [f, v] of [[49, 0.16], [98.4, 0.1], [147, 0.04]]) {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      const og = a.createGain();
      og.gain.value = v;
      o.connect(og).connect(low);
      o.start();
    }
    low.connect(g);
    const chug = a.createGain();
    chug.gain.value = 0;
    const depth = a.createGain();
    const beat = a.createOscillator();
    beat.type = 'triangle';
    beat.frequency.value = 23;
    beat.connect(depth).connect(chug.gain);
    beat.start();
    noiseSource(a).connect(filter(a, 'bandpass', 620, 0.8)).connect(chug).connect(g);
    return (x) => {
      depth.gain.setTargetAtTime(0.05 + 0.4 * x, a.currentTime, 0.1);
      chug.gain.setTargetAtTime(0.03 + 0.28 * x, a.currentTime, 0.1);
    };
  },
  // Air rushing in: loud and high while the jar is empty, then sighing out.
  hiss(a, g) {
    const f = filter(a, 'bandpass', 3000, 0.5);
    noiseSource(a).connect(filter(a, 'highpass', 500)).connect(f).connect(g);
    return (x) => f.frequency.setTargetAtTime(900 + 3600 * x, a.currentTime, 0.08);
  },
  // Four small motors, never quite in step.
  buzz(a, g) {
    const low = filter(a, 'lowpass', 1900, 0.4);
    const set = [0, 5, 11, -7].map((off) => {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.connect(low);
      o.start();
      return { o, off };
    });
    low.connect(g);
    return (x) => set.forEach(({ o, off }) => o.frequency.setTargetAtTime(130 + 190 * x + off, a.currentTime, 0.06));
  },
  bubbles(a, g) {
    const f = filter(a, 'lowpass', 380, 1.2);
    noiseSource(a).connect(f).connect(g);
    return () => {};
  },
};

/** Keeps a sound going at this loudness (0 stops it); `x` is how hard it works, 0–1. */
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
  v.g.gain.setTargetAtTime(level, a.currentTime, 0.07);
  v.set(x);
}

/** `soft` when there is a bell to listen for. */
export const pump = (on: boolean, pressure = 0, soft = false) => hold('pump', on ? (soft ? 0.2 : 0.5) : 0, pressure);
export const hiss = (amount: number) => hold('hiss', amount > 0.01 ? 0.55 * amount ** 0.6 : 0, amount);

/** Motors working this hard (0–1, 0 stops them). Thin air takes most of the sound away; the plate carries the rest. */
export const buzz = (power: number, loud: number) => hold('buzz', power > 0 ? 0.012 + 0.045 * loud : 0, power);

let nextBlip = 0;
/** Boiling or fizzing, 0–1: a low rumble with separate blips on top. */
export function bubbles(level: number) {
  hold('bubbles', level > 0.02 ? 0.3 * level : 0);
  const a = level > 0.02 ? audio() : null;
  if (!a || !master || a.currentTime < nextBlip) return;
  nextBlip = a.currentTime + (0.02 + Math.random() * 0.09) / (0.4 + level);
  const t = a.currentTime;
  const o = a.createOscillator();
  const f = 300 + Math.random() * 620;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * (1.6 + Math.random()), t + 0.05);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09 * (0.4 + level * 0.6), t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.08);
}

// ---------- The bell ----------

let nextHit = 0;
let side = 0;
/** Keep calling while the clock rings. `loud` (0–1) is how well the air still carries it. */
export function ring(loud: number) {
  const a = audio();
  if (!a || !air) return;
  air.gain.setTargetAtTime(loud, a.currentTime, 0.04);
  if (nextHit < a.currentTime) nextHit = a.currentTime + 0.02;
  while (nextHit < a.currentTime + 0.12) {
    const base = side ? 2093 : 2217;
    side = 1 - side;
    for (const [k, v] of [[1, 0.19], [1.51, 0.095], [2.43, 0.085], [3.62, 0.04]]) {
      const o = a.createOscillator();
      o.frequency.value = base * k;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, nextHit);
      g.gain.exponentialRampToValueAtTime(v, nextHit + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, nextHit + 0.26 / k);
      o.connect(g).connect(air);
      o.start(nextHit);
      o.stop(nextHit + 0.3 / k);
    }
    nextHit += 0.071;
  }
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

function knock(freq: number, dur: number, gain: number) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.45, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Something giving way. Thin air muffles it, but the plate it stands on still carries part of the sound. */
export function pop(kind: 'balloon' | 'bag' | 'bubble' | 'cup', kPa: number) {
  const k = 0.55 + 0.45 * Math.min(1, kPa / 40);
  if (kind === 'balloon') {
    burst({ dur: 0.16, freq: 1900, to: 420, gain: 1 * k, q: 0.5 });
    knock(210, 0.14, 0.6 * k);
  } else if (kind === 'bag') {
    burst({ dur: 0.2, freq: 1100, to: 300, gain: 1 * k, q: 0.4 });
    knock(130, 0.2, 0.7 * k);
    // Foil rustle and crisps landing.
    for (let i = 0; i < 9; i++) burst({ dur: 0.05 + Math.random() * 0.06, freq: 3000 + Math.random() * 3500, gain: 0.12 * k, q: 2, at: 0.12 + i * 0.07 + Math.random() * 0.05 });
  } else if (kind === 'bubble') {
    burst({ dur: 0.035, freq: 1500 + Math.random() * 1600, gain: 0.5 * k, q: 1.6 });
    knock(480 + Math.random() * 240, 0.035, 0.22 * k);
  } else {
    burst({ dur: 0.07, freq: 700, to: 1800, gain: 0.5 * k, q: 1.4 });
  }
}

/** A brass weight landing on steel. */
export function thud(strength: number) {
  const s = Math.min(1, strength);
  knock(96, 0.22, 0.9 * s);
  for (const f of [1240, 2090, 3310]) knock(f, 0.3, 0.07 * s);
  burst({ dur: 0.05, freq: 2400, gain: 0.35 * s });
}

/** Paper, plastic or chocolate giving way: `n` small cracks over `dur` seconds. */
export function crackle(n: number, dur: number, freq: number, gain = 0.3) {
  for (let i = 0; i < n; i++) burst({ dur: 0.02 + Math.random() * 0.04, freq: freq * (0.7 + Math.random() * 0.9), gain: gain * (0.4 + Math.random() * 0.6), q: 1.8, at: Math.random() * dur });
}

/** Something soft popping through a tight neck. */
export function plop() {
  knock(520, 0.11, 0.55);
  knock(190, 0.2, 0.5);
  burst({ dur: 0.09, freq: 600, to: 1500, gain: 0.4, q: 1.2 });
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
  pump(false);
  hiss(0);
  bubbles(0);
  buzz(0, 0);
}
