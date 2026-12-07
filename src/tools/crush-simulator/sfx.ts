// Sound effects. Recorded-style clips (generated offline with the open MOSS-SoundEffect model, Apache-2.0) are fetched
// on the first press or tap, since browsers block sound before a gesture. Until a clip has loaded, a synthesized
// stand-in built from noise and oscillators plays instead, so there is never silence.
export type Clip = 'crush' | 'bottle' | 'crack' | 'gem' | 'mug' | 'ice' | 'ball' | 'hum' | 'shatter' | 'squish' | 'tomato' | 'melon' | 'egg' | 'bulb' | 'phone' | 'fizz' | 'zap' | 'cube' | 'pig' | 'spring' | 'coconut' | 'onion' | 'choco';
/** What something breaking can sound like. */
export type ShatterClip = 'shatter' | 'gem' | 'mug' | 'ice' | 'ball' | 'melon' | 'egg' | 'bulb' | 'phone' | 'fizz' | 'cube' | 'pig' | 'spring' | 'coconut' | 'onion' | 'choco';
/** sounds/<clip>.mp3 → its built URL. A clip without a file simply keeps its synthesized stand-in. */
const FILES = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./sounds/*.mp3', { query: '?url', import: 'default', eager: true })).map(([path, url]) => [
    path.slice('./sounds/'.length, -'.mp3'.length),
    url,
  ]),
) as Partial<Record<Clip, string>>;
/**
 * The looping clips carry LOOP_PAD seconds of wrapped audio before and after the loop, so the few milliseconds of
 * silence an MP3 decoder may leave at either end never fall inside it. Lengths match process.py, which made the files.
 */
const LOOP_PAD = 0.05;
const LOOP_LEN: Partial<Record<Clip, number>> = { hum: 2.4 };

function loopSource(a: AudioContext, name: Clip, buf: AudioBuffer): AudioBufferSourceNode {
  const src = a.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const len = LOOP_LEN[name] ?? buf.duration - 2 * LOOP_PAD;
  src.loopStart = LOOP_PAD;
  src.loopEnd = LOOP_PAD + len;
  src.start(a.currentTime, LOOP_PAD + Math.random() * len);
  return src;
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
const clips: Partial<Record<Clip, AudioBuffer>> = {};
/** Start times (s) of the separate hits inside a clip, so one crunch or one crack tick can be played on its own. */
const hits: Partial<Record<Clip, number[]>> = {};

/** Where the sound suddenly gets louder: a 5 ms energy envelope, a jump of 4× over the last 20 ms and near the peak. */
function findHits(buf: AudioBuffer): number[] {
  const d = buf.getChannelData(0);
  const win = Math.round(buf.sampleRate * 0.005);
  const env: number[] = [];
  for (let i = 0; i + win <= d.length; i += win) {
    let e = 0;
    for (let j = i; j < i + win; j++) e += d[j] * d[j];
    env.push(Math.sqrt(e / win));
  }
  const top = Math.max(...env);
  const out: number[] = [];
  let last = -1;
  for (let i = 4; i < env.length; i++) {
    const before = Math.max(env[i - 4], env[i - 3], env[i - 2], env[i - 1]);
    if (env[i] > top * 0.2 && env[i] > before * 4 && i - last > 10) {
      out.push(Math.max(0, (i - 1) * win) / buf.sampleRate);
      last = i;
    }
  }
  return out.length ? out : [0];
}
/** Clips the things on the press need: the motor and the crack ticks always, the rest as they are picked. */
const wanted = new Set<Clip>(['hum', 'crack']);
const asked = new Set<Clip>();

function audio(): AudioContext | null {
  if (muted || typeof AudioContext === 'undefined') return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function load(a: AudioContext) {
  for (const name of wanted) {
    const url = FILES[name];
    if (!url || asked.has(name)) continue;
    asked.add(name);
    fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => a.decodeAudioData(b))
      .then((buf) => {
        clips[name] = buf;
        hits[name] = findHits(buf);
      })
      .catch(() => asked.delete(name));
  }
}

/** Says which clips the things on the press use. They load now if sound has started, otherwise when it does. */
export function want(names: Clip[]) {
  for (const n of names) wanted.add(n);
  if (ctx && !muted) load(ctx);
}

export function setMuted(m: boolean) {
  muted = m;
  if (m) {
    hum(false);
  }
}

/** Call from a pointer or key handler so the context is allowed to start; also starts loading the clips. */
export function unlock() {
  const a = audio();
  if (a) load(a);
}

/** Play a clip, or a slice of it, with short fades so a slice never clicks. */
function play(
  name: Clip,
  o: { gain?: number; rate?: number; offset?: number; dur?: number } = {},
): boolean {
  const a = audio();
  const buf = clips[name];
  if (!a || !master || !buf) return false;
  const t = a.currentTime;
  const rate = o.rate ?? 1;
  const offset = Math.min(o.offset ?? 0, buf.duration - 0.05);
  const dur = Math.min(o.dur ?? buf.duration, (buf.duration - offset) / rate);
  const src = a.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = a.createGain();
  const peak = o.gain ?? 1;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.004);
  g.gain.setValueAtTime(peak, t + Math.max(0.005, dur - 0.04));
  g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(g).connect(master);
  src.start(t, offset, dur * rate + 0.01);
  return true;
}

const vary = (spread: number) => 1 + (Math.random() * 2 - 1) * spread;
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

// ---- Synthesized stand-ins, used only until the clips arrive. ----

function burst(o: { dur: number; freq: number; q: number; gain: number; type?: BiquadFilterType; sweepTo?: number }) {
  const a = audio();
  if (!a || !noise || !master) return;
  const t = a.currentTime;
  const src = a.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = a.createBiquadFilter();
  f.type = o.type ?? 'bandpass';
  f.frequency.setValueAtTime(o.freq, t);
  if (o.sweepTo) f.frequency.exponentialRampToValueAtTime(o.sweepTo, t + o.dur);
  f.Q.value = o.q;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 1.5, o.dur + 0.05);
}

// ---- Press motor ----

let humNodes: { src: AudioScheduledSourceNode; g: GainNode; rate: AudioParam; base: number } | null = null;

/** The press motor and hydraulics while the ram moves: the clip on a loop, or a filtered sawtooth before it loads. */
export function hum(on: boolean) {
  const a = on ? audio() : ctx;
  if (!a || !master) return;
  if (on && !humNodes) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    const buf = clips.hum;
    if (buf) {
      const src = loopSource(a, 'hum', buf);
      src.connect(g).connect(master);
      g.gain.exponentialRampToValueAtTime(0.55, a.currentTime + 0.15);
      humNodes = { src, g, rate: src.playbackRate, base: 1 };
    } else {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 48;
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 260;
      o.connect(f).connect(g).connect(master);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.09, a.currentTime + 0.15);
      humNodes = { src: o, g, rate: o.frequency, base: 48 };
    }
  } else if (!on && humNodes) {
    const { src, g } = humNodes;
    g.gain.setTargetAtTime(0.0001, a.currentTime, 0.06);
    src.stop(a.currentTime + 0.4);
    humNodes = null;
  }
}

/** Load on the motor (0–1) drags the pump down, like a motor straining. */
export function strain(load: number) {
  if (!humNodes || !ctx) return;
  humNodes.rate.setTargetAtTime(humNodes.base * (1 - load * 0.28), ctx.currentTime, 0.08);
}

// ---- One-shots ----

/** Thin metal giving way. One crunch from the can clip, picked at random, so each fold sounds different. */
export function crumple(strength = 1, clip: 'crush' | 'bottle' = 'crush') {
  const name = clips[clip] ? clip : 'crush';
  const at = hits[name];
  if (at && play(name, { gain: Math.min(1, 0.55 * strength), rate: vary(0.08), offset: pick(at), dur: 0.22 + strength * 0.2 })) return;
  burst({ dur: 0.16, freq: 900 + Math.random() * 900, q: 3, gain: 0.35 * strength });
}

/** A crack running through glass or stone while it holds. */
export function tick() {
  const at = hits.crack;
  if (at && play('crack', { gain: 0.5 + Math.random() * 0.4, rate: vary(0.15), offset: pick(at), dur: 0.09 })) return;
  burst({ dur: 0.05, freq: 4500 + Math.random() * 2500, q: 6, gain: 0.18 });
}

/** Packed paper straining under the plate: a crack tick, slowed down until it is dull. */
export function creak(strength = 1) {
  const at = hits.crack;
  if (at && play('crack', { gain: 0.45 * strength, rate: 0.5 * vary(0.2), offset: pick(at), dur: 0.14 })) return;
  burst({ dur: 0.08, freq: 700 + Math.random() * 500, q: 3, gain: 0.14 * strength });
}

/** The object failing, with its own sound if it has one (diamond, mug, ice, bowling ball), else breaking glass. */
export function shatter(violence: number, clip: ShatterClip = 'shatter') {
  if (play(clips[clip] ? clip : 'shatter', { gain: 0.75 + violence * 0.25, rate: vary(0.04) })) return;
  burst({ dur: 0.5, freq: 2400, q: 0.7, gain: 0.55, type: 'highpass' });
  burst({ dur: 0.18, freq: 180, q: 0.8, gain: 0.5 * violence, type: 'lowpass' });
}

/** A piece already broken off giving way under the plate: the start of the thing's own sound, higher and shorter. */
export function snap(clip: ShatterClip = 'shatter') {
  if (play(clips[clip] ? clip : 'shatter', { gain: 0.35 + Math.random() * 0.2, rate: 1.25 * vary(0.12), dur: 0.22 })) return;
  tick();
}

export function squish(strength = 1, clip: 'squish' | 'tomato' = 'squish') {
  if (play(clips[clip] ? clip : 'squish', { gain: Math.min(1, 0.3 + strength * 0.5), rate: vary(0.06), dur: strength < 1 ? 0.35 : undefined })) return;
  burst({ dur: 0.35, freq: 600, q: 1.2, gain: 0.4 * strength, type: 'lowpass', sweepTo: 120 });
}

/** Something electric shorting out. */
export function zap(strength = 1) {
  const at = hits.zap;
  if (at && play('zap', { gain: Math.min(1, strength), rate: vary(0.15), offset: pick(at), dur: 0.18 })) return;
  burst({ dur: 0.09, freq: 3200 + Math.random() * 1500, q: 1.5, gain: 0.25 * strength });
}

let tap: MediaStreamAudioDestinationNode | null = null;

/**
 * The sound effects as a stream, for recording a clip with sound. Null when muted or before sound has started (the
 * recording is then silent).
 */
export function recordTrack(): MediaStreamTrack | null {
  const a = audio();
  if (!a || !master || typeof a.createMediaStreamDestination !== 'function') return null;
  if (!tap) {
    tap = a.createMediaStreamDestination();
    master.connect(tap);
  }
  return tap.stream.getAudioTracks()[0] ?? null;
}
