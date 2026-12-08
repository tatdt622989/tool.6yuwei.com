// Sound effects, all made in the browser from noise and oscillators: the rumble of the table, steel creaking and snapping,
// floors landing, and the clicks of building.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let rumbleGain: GainNode | null = null;
let rattle: GainNode | null = null;
let muted = false;
let asleep = false;

function audio(): AudioContext | null {
  if (muted || asleep || typeof AudioContext === 'undefined') return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.85;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.ratio.value = 12;
    limit.attack.value = 0.002;
    limit.release.value = 0.16;
    master.connect(limit).connect(ctx.destination);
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

function hiss(a: AudioContext, loop = false): AudioBufferSourceNode {
  const src = a.createBufferSource();
  src.buffer = noise;
  src.loop = loop;
  src.start(0, Math.random() * 1.5);
  return src;
}

function filter(a: AudioContext, type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

function fade(a: AudioContext, peak: number, length: number, attack = 0.003): GainNode {
  const g = a.createGain();
  const t = a.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + length);
  g.connect(master!);
  return g;
}

function tone(a: AudioContext, type: OscillatorType, from: number, to: number, length: number, peak: number) {
  const o = a.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, a.currentTime);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), a.currentTime + length);
  o.connect(fade(a, peak, length));
  o.start();
  o.stop(a.currentTime + length + 0.05);
}

/** The ground: 0 for still, 1 for the hardest shaking. A fast quake rattles, a slow one only rumbles. */
export function rumble(x: number, fast = false) {
  if (!ctx || !master || muted || asleep) return;
  if (!rumbleGain) {
    if (x <= 0) return;
    rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0;
    hiss(ctx, true).connect(filter(ctx, 'lowpass', 85, 1.1)).connect(rumbleGain);
    rattle = ctx.createGain();
    hiss(ctx, true).connect(filter(ctx, 'bandpass', 240, 0.8)).connect(rattle).connect(rumbleGain);
    rumbleGain.connect(master);
  }
  if (x > 0) rattle!.gain.value = fast ? 0.26 : 0.05;
  rumbleGain.gain.setTargetAtTime(x * 1.5, ctx.currentTime, 0.06);
}

let lastCreak = 0;
/** Steel under strain. */
export function creak(hard: number) {
  const a = audio();
  if (!a || a.currentTime - lastCreak < 0.13) return;
  lastCreak = a.currentTime;
  const f = 170 + Math.random() * 240;
  const o = a.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f, a.currentTime);
  o.frequency.linearRampToValueAtTime(f * (1.1 + Math.random() * 0.35), a.currentTime + 0.2);
  o.connect(filter(a, 'bandpass', f * 3.1, 9)).connect(fade(a, 0.1 + 0.16 * hard, 0.22, 0.03));
  o.start();
  o.stop(a.currentTime + 0.3);
}

/** A bar letting go. */
export function snap() {
  const a = audio();
  if (!a) return;
  hiss(a).connect(filter(a, 'highpass', 1500)).connect(fade(a, 0.5, 0.07, 0.001));
  const f = 420 + Math.random() * 260;
  for (const [m, v] of [[1, 0.2], [2.76, 0.12], [5.4, 0.06]]) tone(a, 'sine', f * m, f * m * 0.985, 0.4 / m ** 0.3, v);
  tone(a, 'triangle', 190, 60, 0.12, 0.4);
}

let lastThud = 0;
/** A floor landing. */
export function thud(hard: number) {
  const a = audio();
  if (!a || a.currentTime - lastThud < 0.05) return;
  lastThud = a.currentTime;
  const v = Math.min(1, 0.35 + hard * 0.28);
  tone(a, 'sine', 105, 34, 0.5, v);
  hiss(a).connect(filter(a, 'lowpass', 420)).connect(fade(a, v * 0.9, 0.38));
  hiss(a).connect(filter(a, 'bandpass', 1900, 0.6)).connect(fade(a, v * 0.2, 0.6, 0.02));
}

export function place() {
  const a = audio();
  if (!a) return;
  tone(a, 'triangle', 620, 880, 0.07, 0.22);
  hiss(a).connect(filter(a, 'bandpass', 3200, 2)).connect(fade(a, 0.16, 0.04, 0.001));
}
export function remove() {
  const a = audio();
  if (a) tone(a, 'triangle', 520, 280, 0.1, 0.2);
}
export function tick() {
  const a = audio();
  if (a) tone(a, 'sine', 900, 900, 0.04, 0.12);
}
export function no() {
  const a = audio();
  if (a) tone(a, 'square', 170, 130, 0.14, 0.07);
}
export function win() {
  const a = audio();
  if (!a) return;
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => audio() && tone(ctx!, 'triangle', f, f, 0.45, 0.2), i * 110));
}
