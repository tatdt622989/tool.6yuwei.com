// Sound effects, all made in the browser from noise and oscillators: the motor and gearbox (lower and rougher as the load
// rises), the crunch of the hooks in whatever they are cutting, contactors clicking when it stops and backs up, the
// fault alarm, knocks, bangs, breaking glass and bits landing in the steel bin.
import type { Voice } from './items/look';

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
    master.gain.value = 0.75;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -12;
    limit.ratio.value = 10;
    limit.attack.value = 0.003;
    limit.release.value = 0.18;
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

function noiseSource(a: AudioContext, loop = true): AudioBufferSourceNode {
  const src = a.createBufferSource();
  src.buffer = noise;
  src.loop = loop;
  return src;
}

function filter(a: AudioContext, type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

// ---------- The motor ----------

let motorV: { g: GainNode; hum: OscillatorNode[]; whine: OscillatorNode; growl: GainNode; growlF: BiquadFilterNode } | null = null;

/** Keeps the motor going: `speed` −1–1 (backwards too), `load` as a share of its limit. 0 speed fades it out. */
export function motor(speed: number, load: number) {
  const level = Math.min(1, Math.abs(speed) * 1.4);
  const a = level > 0.01 ? audio() : ctx;
  if (!a || !master) return;
  if (!motorV) {
    if (level <= 0.01) return;
    const g = a.createGain();
    g.gain.value = 0;
    g.connect(master);
    const low = filter(a, 'lowpass', 420, 0.8);
    low.connect(g);
    const hum = [50, 100, 150, 300].map((f, i) => {
      const o = a.createOscillator();
      o.type = i === 0 ? 'sawtooth' : 'triangle';
      o.frequency.value = f;
      const og = a.createGain();
      og.gain.value = [0.2, 0.12, 0.06, 0.03][i];
      o.connect(og).connect(low);
      o.start();
      return o;
    });
    // The gearbox sings a little above the hum.
    const whine = a.createOscillator();
    whine.type = 'sine';
    whine.frequency.value = 520;
    const wg = a.createGain();
    wg.gain.value = 0.025;
    whine.connect(wg).connect(g);
    whine.start();
    // Under load: a rough, low grumble.
    const growl = a.createGain();
    growl.gain.value = 0;
    const growlF = filter(a, 'lowpass', 160, 2);
    const src = noiseSource(a);
    src.connect(growlF).connect(growl).connect(g);
    src.start();
    motorV = { g, hum, whine, growl, growlF };
  }
  const t = a.currentTime;
  const s = Math.abs(speed);
  motorV.g.gain.setTargetAtTime(0.42 * level, t, 0.08);
  motorV.hum.forEach((o, i) => o.frequency.setTargetAtTime([50, 100, 150, 300][i] * (0.55 + 0.45 * s), t, 0.06));
  motorV.whine.frequency.setTargetAtTime(380 + 300 * s, t, 0.06);
  motorV.growl.gain.setTargetAtTime(Math.min(1.6, load) * 0.9 * level, t, 0.05);
  motorV.growlF.frequency.setTargetAtTime(90 + 140 * Math.min(1.5, load), t, 0.05);
}

// ---------- One-shots ----------

function burst(o: { dur: number; freq: number; to?: number; q?: number; gain: number; type?: BiquadFilterType; at?: number }) {
  const a = audio();
  if (!a || !master || !noise) return;
  const t = a.currentTime + (o.at ?? 0);
  const src = noiseSource(a, false);
  const f = filter(a, o.type ?? 'bandpass', o.freq, o.q ?? 0.8);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 1.5, o.dur + 0.05);
}

function tone(freq: number, dur: number, gain: number, o: { to?: number; type?: OscillatorType; at?: number } = {}) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + (o.at ?? 0);
  const osc = a.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

/** Struck metal: a few partials that do not fit a scale, ringing for a while. */
function clang(base: number, gain: number, dur: number) {
  for (const [k, v] of [[1, 1], [2.76, 0.6], [5.4, 0.35], [8.93, 0.2]]) tone(base * k * (0.98 + Math.random() * 0.04), dur / Math.sqrt(k), gain * v);
  burst({ dur: 0.04, freq: 3000, gain: gain * 0.8, q: 0.6 });
}

/** A contactor pulling in or dropping out: a hard click and a small thump. */
export function contactor(level: number) {
  burst({ dur: 0.025, freq: 2600, gain: 0.5 * level, q: 1.2 });
  tone(140, 0.08, 0.35 * level, { to: 80 });
}

/** The motor stalling against something it cannot cut. */
export function overload() {
  tone(110, 0.5, 0.45, { to: 38, type: 'sawtooth' });
  burst({ dur: 0.3, freq: 220, to: 80, gain: 0.7, q: 0.9, type: 'lowpass' });
  tone(60, 0.35, 0.6, { to: 34 });
}

/** The fault alarm: it has given up. */
export function fault() {
  for (let i = 0; i < 3; i++) {
    tone(988, 0.16, 0.16, { type: 'square', at: 0.5 + i * 0.32 });
    tone(1976, 0.16, 0.04, { type: 'square', at: 0.5 + i * 0.32 });
  }
}

/** Something under pressure bursting: a ball, a bottle. */
export function bang() {
  burst({ dur: 0.22, freq: 1400, to: 300, gain: 1.2, q: 0.4 });
  tone(95, 0.25, 0.9, { to: 45 });
  burst({ dur: 0.5, freq: 600, to: 200, gain: 0.25, q: 0.5, at: 0.05 });
}

/** Glass breaking into many pieces. */
export function shatter() {
  burst({ dur: 0.18, freq: 3800, gain: 0.9, q: 0.5 });
  for (let i = 0; i < 22; i++) {
    const at = Math.random() * 0.7;
    tone(2500 + Math.random() * 5500, 0.05 + Math.random() * 0.12, 0.05 + Math.random() * 0.08, { at });
    burst({ dur: 0.02 + Math.random() * 0.05, freq: 4000 + Math.random() * 4000, gain: 0.2 + Math.random() * 0.2, q: 2, at });
  }
}

/** Something heavy knocked by the hooks and landing again. */
export function knock(voice: Voice, strength: number) {
  const s = Math.min(1, strength);
  if (voice === 'ball') {
    tone(118, 0.35, 0.9 * s, { to: 70 });
    tone(430, 0.18, 0.35 * s);
    burst({ dur: 0.06, freq: 1600, gain: 0.5 * s, q: 0.8 });
  } else if (voice === 'steel') {
    clang(620, 0.32 * s, 1.1);
    tone(160, 0.2, 0.5 * s, { to: 90 });
  } else {
    tone(150, 0.18, 0.5 * s, { to: 70 });
    burst({ dur: 0.05, freq: 900, gain: 0.35 * s });
  }
}

/** The hooks' first bite. */
export function bite(voice: Voice) {
  const p = VOICES[voice];
  burst({ dur: p.dur * 2.2, freq: p.freq, gain: p.gain * 1.6, q: p.q });
  tone(p.thump, 0.14, 0.4, { to: p.thump * 0.6 });
}

// ---------- Cutting ----------

/** How each material sounds between the teeth: noise band, length of each crunch, and a thump under it. */
const VOICES: Record<Voice, { freq: number; q: number; dur: number; gain: number; gap: number; thump: number; ring?: number }> = {
  fruit: { freq: 520, q: 0.7, dur: 0.07, gain: 0.55, gap: 0.05, thump: 110 },
  shell: { freq: 1500, q: 1.1, dur: 0.03, gain: 0.6, gap: 0.06, thump: 160 },
  wood: { freq: 1900, q: 1.2, dur: 0.025, gain: 0.6, gap: 0.035, thump: 140 },
  plastic: { freq: 2600, q: 1.3, dur: 0.03, gain: 0.5, gap: 0.04, thump: 180 },
  metal: { freq: 3200, q: 4, dur: 0.05, gain: 0.45, gap: 0.045, thump: 120, ring: 1800 },
  steel: { freq: 3600, q: 6, dur: 0.08, gain: 0.5, gap: 0.05, thump: 100, ring: 2400 },
  glass: { freq: 5200, q: 1.6, dur: 0.025, gain: 0.45, gap: 0.03, thump: 200, ring: 4200 },
  paper: { freq: 2400, q: 0.5, dur: 0.06, gain: 0.35, gap: 0.04, thump: 120 },
  foam: { freq: 1100, q: 3, dur: 0.06, gain: 0.3, gap: 0.06, thump: 90 },
  rubber: { freq: 380, q: 1, dur: 0.07, gain: 0.6, gap: 0.06, thump: 85 },
  fabric: { freq: 1300, q: 0.7, dur: 0.07, gain: 0.3, gap: 0.06, thump: 90 },
  ice: { freq: 3400, q: 1.5, dur: 0.03, gain: 0.55, gap: 0.035, thump: 150, ring: 3000 },
  can: { freq: 4200, q: 1.4, dur: 0.03, gain: 0.45, gap: 0.03, thump: 160, ring: 2600 },
  ball: { freq: 800, q: 1, dur: 0.04, gain: 0.3, gap: 0.2, thump: 110 },
};

const nextCrunch = [0, 0];

/** Keep calling while side `i` is being cut: `amount` is how hard it works, 0–1.5. Null stops it. */
export function grind(i: number, voice: Voice | null, amount: number, speed: number) {
  if (!voice || amount <= 0.01) return;
  const a = audio();
  if (!a) return;
  const p = VOICES[voice];
  const now = a.currentTime;
  if (nextCrunch[i] < now) nextCrunch[i] = now;
  const k = Math.min(1.5, amount);
  while (nextCrunch[i] < now + 0.1) {
    const at = nextCrunch[i] - now;
    burst({ dur: p.dur * (0.6 + Math.random() * 0.8), freq: p.freq * (0.7 + Math.random() * 0.7), gain: p.gain * (0.35 + 0.5 * k) * (0.6 + Math.random() * 0.4), q: p.q, at });
    if (Math.random() < 0.3) tone(p.thump * (0.8 + Math.random() * 0.4), 0.09, 0.2 * k, { at, to: p.thump * 0.6 });
    if (p.ring && Math.random() < 0.35) tone(p.ring * (0.8 + Math.random() * 0.5), 0.12, 0.05 * k, { at });
    nextCrunch[i] += (p.gap * (0.6 + Math.random() * 0.8)) / Math.max(0.35, Math.abs(speed));
  }
}

let lastPatter = 0;
/** `n` bits landing in the steel bin. */
export function patter(n: number, voice: Voice) {
  const a = audio();
  if (!a || a.currentTime - lastPatter < 0.03) return;
  lastPatter = a.currentTime;
  const soft = voice === 'fabric' || voice === 'foam' || voice === 'paper' || voice === 'fruit';
  for (let i = 0; i < Math.min(3, n); i++) {
    const at = Math.random() * 0.03;
    if (soft) burst({ dur: 0.03, freq: 700 + Math.random() * 500, gain: 0.08, q: 0.8, at });
    else {
      burst({ dur: 0.015, freq: 3500 + Math.random() * 2500, gain: 0.1, q: 2, at });
      tone(900 + Math.random() * 1400, 0.06, 0.025, { at });
    }
  }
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
  motor(0, 0);
}
