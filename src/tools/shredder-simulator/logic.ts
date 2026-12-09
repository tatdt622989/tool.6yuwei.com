// The shredder and what goes into it. Pure numbers: nothing here touches the DOM or WebGL, so it is all testable, and
// only plain arithmetic is used (no Math.sin or Math.exp), so every device works out exactly the same run.
//
// Scene units: 1 unit = 40 cm. The machine is a mid-size twin-shaft shredder with an 80 × 60 cm cutting chamber, two
// shafts of hooked cutter discs that turn towards each other at about 25 rpm, and a motor that stops when it is asked
// for more than it can give, runs backwards for a moment and tries again.

/** Things that go in, in button order: easy first, the ones it cannot do last. */
export const SHRED_ITEMS = [
  'watermelon',
  'coconut',
  'basketball',
  'teddy',
  'foam',
  'box',
  'bottle',
  'cans',
  'glass',
  'cds',
  'pencils',
  'keyboard',
  'paper',
  'ice',
  'plank',
  'drive',
  'toycar',
  'tyre',
  'bowling',
  'steel',
] as const;
export type ItemId = (typeof SHRED_ITEMS)[number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ---------- The machine ----------

/** Height of the two shafts' axes above the studio floor. */
export const NIP_Y = 1.44;
/** The front shaft turns at z = +SHAFT_Z, the back one at -SHAFT_Z. */
export const SHAFT_Z = 0.31;
/** Radius of the cutter discs, and of the tips of their hooks. */
export const DISC_R = 0.36;
export const HOOK_R = 0.43;
/** The cutting chamber, inside: x from -CHAMBER.x to +CHAMBER.x, z the same with CHAMBER.z. */
export const CHAMBER = { x: 1.0, z: 0.76 };
/** Hooks on each disc. */
export const HOOKS = 3;
/** Shaft speed at no load, radians a second (about 25 rpm). */
export const OMEGA = 2.6;
/** Gravity in scene units (9.81 m/s² at 40 cm a unit). */
export const G = 24.5;
/** Fixed step: the run is worked out in these, whatever the screen's frame rate. */
export const DT = 1 / 120;
/** Overloads it takes before it gives up. */
export const MAX_TRIES = 3;
/** Positions across the chamber: one thing in the middle, or two side by side. */
export const SLOTS = { single: [0], duel: [-0.5, 0.5] };

/** Height of the cutting edge's envelope at a distance `z` from the middle, over the shafts' axes. */
export function envelope(z: number): number {
  const d = SHAFT_Z - Math.abs(z);
  return d <= 0 ? HOOK_R : Math.sqrt(Math.max(0, HOOK_R * HOOK_R - d * d));
}

// ---------- What goes in ----------

/**
 * How it meets the teeth. feed: the hooks pull it down and cut it a bite at a time. shatter: it breaks apart at the first
 * bite, and the bits go through. bounce: the hooks cannot get a hold on it.
 */
export type Kind = 'feed' | 'shatter' | 'bounce';
/**
 * How much there is to cut at each point on the way in. block: the same all the way. ball, rod: a circle's chord (a
 * sphere, or a cylinder lying across the way in). ring: a tyre standing up, two bands of rubber with the hole between.
 */
export type Profile = 'block' | 'ball' | 'rod' | 'ring';

export interface ItemSpec {
  kind: Kind;
  profile: Profile;
  /** Widest across the shafts (x), in units: what it takes up of the chamber. */
  width: number;
  /** How far it goes in until all of it is past the hook tips, along the way it is fed (units). */
  length: number;
  /** What it rests on: a round bottom of this radius, or a flat one this deep front to back (units). */
  bottom: { round: number } | { flat: number };
  /** Leans back by this much from upright (radians): long things go in end first. */
  tilt: number;
  /**
   * Load at its thickest part on the first try, as a share of the most the motor gives (1: it stops). An estimate from
   * how hard the material is to cut and how much of it is between the teeth at once.
   */
  peak: number;
  /** How fast the hooks pull it in at full speed, units a second. */
  feed: number;
  /** Share of the load left after each overload: backing up lets the hooks bite a fresh spot. */
  relief: number;
  /** Bursts with a bang at the first bite (air inside under pressure). */
  pops?: boolean;
  /** Soft: squeezed into the gap between the shafts as it goes in. */
  soft?: boolean;
  /** Inner radius of a ring, as a share of the outer. */
  hole?: number;
  /** Mass in kg, for the sound of it landing. */
  kg: number;
}

/** Sizes are real (1 unit = 40 cm); loads, feed speeds and reliefs are estimates for this machine. */
export const ITEMS: Record<ItemId, ItemSpec> = {
  // 32 × 24 cm, 5 kg. Soft flesh, a thin rind: no effort at all, a lot of juice.
  watermelon: { kind: 'feed', profile: 'ball', width: 0.8, length: 0.6, bottom: { round: 0.3 }, tilt: 0, peak: 0.22, feed: 0.55, relief: 0.8, soft: true, kg: 5 },
  // 13 cm, 1.2 kg. The shell is hard and fibrous, but small.
  coconut: { kind: 'feed', profile: 'ball', width: 0.38, length: 0.33, bottom: { round: 0.165 }, tilt: 0, peak: 0.5, feed: 0.32, relief: 0.75, kg: 1.2 },
  // 24 cm. Pops at the first bite, then the rubber shell goes through easily.
  basketball: { kind: 'feed', profile: 'ball', width: 0.6, length: 0.6, bottom: { round: 0.3 }, tilt: 0, peak: 0.14, feed: 0.5, relief: 0.8, pops: true, soft: true, kg: 0.6 },
  // 35 cm, fabric and polyester stuffing.
  teddy: { kind: 'feed', profile: 'ball', width: 0.62, length: 0.85, bottom: { round: 0.25 }, tilt: 0, peak: 0.07, feed: 0.6, relief: 0.8, soft: true, kg: 0.4 },
  // A block of polystyrene foam, 36 × 30 × 20 cm.
  foam: { kind: 'feed', profile: 'block', width: 0.9, length: 0.5, bottom: { flat: 0.75 }, tilt: 0, peak: 0.04, feed: 0.65, relief: 0.8, soft: true, kg: 0.4 },
  // An empty, taped cardboard box, 34 cm cube: only its walls to cut.
  box: { kind: 'feed', profile: 'block', width: 0.85, length: 0.85, bottom: { flat: 0.85 }, tilt: 0, peak: 0.1, feed: 0.6, relief: 0.8, soft: true, kg: 0.8 },
  // An empty 2 L plastic bottle with its cap on, lying in the gap.
  bottle: { kind: 'feed', profile: 'rod', width: 0.82, length: 0.27, bottom: { round: 0.135 }, tilt: 0, peak: 0.12, feed: 0.5, relief: 0.8, pops: true, soft: true, kg: 0.05 },
  // Five empty aluminium cans in a row, lying across the gap.
  cans: { kind: 'feed', profile: 'rod', width: 0.84, length: 0.17, bottom: { flat: 0.3 }, tilt: 0, peak: 0.17, feed: 0.45, relief: 0.8, soft: true, kg: 0.08 },
  // A wine bottle: breaks at the first touch, then the bits are crushed.
  glass: { kind: 'shatter', profile: 'block', width: 0.75, length: 0.3, bottom: { round: 0.095 }, tilt: 0, peak: 0.24, feed: 0.55, relief: 0.8, kg: 0.5 },
  // A stack of 30 CDs on edge, 12 cm across.
  cds: { kind: 'feed', profile: 'rod', width: 0.3, length: 0.3, bottom: { flat: 0.1 }, tilt: 0.12, peak: 0.24, feed: 0.4, relief: 0.8, kg: 0.5 },
  // A bundle of 36 pencils, 19 cm long and 9 cm thick, lying in the gap.
  pencils: { kind: 'feed', profile: 'rod', width: 0.47, length: 0.23, bottom: { round: 0.115 }, tilt: 0, peak: 0.4, feed: 0.3, relief: 0.75, kg: 0.3 },
  // A compact keyboard, 36 × 13 × 3 cm, standing on its long edge.
  keyboard: { kind: 'feed', profile: 'block', width: 0.9, length: 0.33, bottom: { flat: 0.08 }, tilt: 0.3, peak: 0.34, feed: 0.38, relief: 0.75, kg: 0.6 },
  // A ream of 500 sheets of A4 standing on its long edge: paper packed this tight cuts like wood.
  paper: { kind: 'feed', profile: 'block', width: 0.75, length: 0.53, bottom: { flat: 0.125 }, tilt: 0.25, peak: 0.46, feed: 0.3, relief: 0.75, kg: 2.5 },
  // A block of ice, 30 × 20 × 20 cm, 11 kg: hard, but it breaks rather than bends.
  ice: { kind: 'feed', profile: 'block', width: 0.75, length: 0.5, bottom: { flat: 0.5 }, tilt: 0, peak: 0.52, feed: 0.3, relief: 0.7, kg: 11 },
  // A 45 cm length of pine 2 × 4 (3.8 × 8.9 cm), end first.
  plank: { kind: 'feed', profile: 'block', width: 0.23, length: 1.13, bottom: { flat: 0.1 }, tilt: 0.42, peak: 0.6, feed: 0.42, relief: 0.7, kg: 1.6 },
  // A 3.5-inch hard drive on edge: an aluminium case with steel and glass inside.
  drive: { kind: 'feed', profile: 'block', width: 0.37, length: 0.26, bottom: { flat: 0.065 }, tilt: 0.18, peak: 0.74, feed: 0.22, relief: 0.7, kg: 0.6 },
  // A die-cast metal model car, 25 cm long: zinc alloy walls a few millimetres thick.
  toycar: { kind: 'feed', profile: 'block', width: 0.63, length: 0.18, bottom: { flat: 0.25 }, tilt: 0, peak: 0.79, feed: 0.2, relief: 0.7, kg: 1.4 },
  // A small 35 cm tyre standing up: rubber stretches instead of breaking, so the first bite is too much.
  tyre: { kind: 'feed', profile: 'ring', width: 0.3, length: 0.875, bottom: { round: 0.4375 }, tilt: 0, peak: 1.18, feed: 0.3, relief: 0.62, hole: 0.55, kg: 4 },
  // A 7 kg bowling ball, 21.6 cm: too round and too hard for the hooks to get into.
  bowling: { kind: 'bounce', profile: 'ball', width: 0.54, length: 0.54, bottom: { round: 0.27 }, tilt: 0, peak: 1.3, feed: 0, relief: 1, kg: 7 },
  // A solid steel bar, 4 cm across and 50 cm long, lying across both shafts.
  steel: { kind: 'feed', profile: 'rod', width: 0.1, length: 0.1, bottom: { flat: 1.25 }, tilt: 0, peak: 4.5, feed: 0.16, relief: 0.97, kg: 4.9 },
};

/** How much there is to cut `k` of the way in (0–1), as a share of the most there is at once. */
export function section(spec: ItemSpec, k: number): number {
  const x = clamp(k);
  if (spec.profile === 'block') return Math.min(1, x / 0.06);
  if (spec.profile === 'ball') return 1 - (1 - 2 * x) * (1 - 2 * x);
  if (spec.profile === 'rod') return Math.sqrt(Math.max(0, 1 - (1 - 2 * x) * (1 - 2 * x)));
  // A ring standing up: the width of rubber at this height, both sides of the hole.
  const h = 1 - 2 * x;
  const q = spec.hole ?? 0.5;
  const outer = Math.sqrt(Math.max(0, 1 - h * h));
  const inner = Math.sqrt(Math.max(0, q * q - h * h));
  return (outer - inner) / ringMax(q);
}

const ringMaxCache = new Map<number, number>();
/** The most rubber a ring has at one height: just where the hole starts. */
function ringMax(q: number): number {
  let m = ringMaxCache.get(q);
  if (m === undefined) {
    m = Math.sqrt(1 - q * q);
    ringMaxCache.set(q, m);
  }
  return m;
}

/** How high its lowest point rests over the shafts' axes before the motor starts. */
export function restGap(spec: ItemSpec): number {
  if ('round' in spec.bottom) {
    const r = spec.bottom.round;
    return Math.sqrt((HOOK_R + r) * (HOOK_R + r) - SHAFT_Z * SHAFT_Z) - r;
  }
  return envelope(spec.bottom.flat / 2);
}

/** How far it has gone in when the last of it drops below the shafts. */
export const throughAt = (spec: ItemSpec) => spec.length + restGap(spec) + 0.06;

// ---------- Seeded random numbers (integer arithmetic, so the same everywhere) ----------

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The same lineup always runs the same way. */
export function seedOf(ids: readonly ItemId[]): number {
  let h = 2166136261;
  for (const ch of ids.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** 0 → 1 → 0 once per unit. */
const tri = (x: number) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);

// ---------- A run ----------

/**
 * ready: loaded, motor off. run: cutting. trip: overloaded, braking. reverse: backing up. pause: about to try again.
 * giveup: one last back-up before it stops for good. clear: all of it is through, running empty a moment. done.
 */
export type Phase = 'ready' | 'run' | 'trip' | 'reverse' | 'pause' | 'giveup' | 'halt' | 'clear' | 'done';
export type Outcome = 'shredded' | 'jammed';

export interface Side {
  id: ItemId;
  spec: ItemSpec;
  /** Where it sits across the chamber. */
  x: number;
  /** How far it has been pulled in, along the way it is fed (units). */
  p: number;
  /** Its own share of the load now, and the most it has been. */
  load: number;
  peak: number;
  /** Bitten into yet; coming out under the shafts; burst (pops); broken (shatter); all of it through. */
  bitten: boolean;
  out: boolean;
  burst: boolean;
  broken: boolean;
  done: boolean;
  /** Something too hard to grab: how high it is thrown above where it rests, and how fast it goes. */
  hop: number;
  vhop: number;
  /** Time of its next knock, how many there have been, and the load of the knock going on now and how long that lasts. */
  nextKick: number;
  kicks: number;
  kick: number;
  kickLeft: number;
  /** Where it was when the machine tripped: backing up never takes it further than a little above that. */
  backTo: number;
  noise: number;
}

export type RunEvent =
  | { type: 'start' | 'overload' | 'reverse' | 'retry' | 'giveup' | 'clear' | 'done' }
  | { type: 'bite' | 'pop' | 'shatter' | 'through' | 'gone' | 'land'; side: number }
  | { type: 'kick'; side: number; strength: number };

export interface Run {
  phase: Phase;
  /** Seconds since the motor started, and since this phase began. */
  t: number;
  phaseT: number;
  /** Shaft speed as a share of full speed; below 0 runs backwards. */
  speed: number;
  /** How far the front shaft has turned (radians); the back one turns the other way. */
  angle: number;
  /** Total load on the motor (share of its limit), and the same smoothed the way the overload relay sees it. */
  load: number;
  felt: number;
  /** The most the motor has had to give. */
  peak: number;
  /** Overloads so far. */
  tries: number;
  sides: Side[];
  outcome: Outcome | null;
  /** In a duel that jammed: the side that was taking most of the load. */
  jammer: number | null;
  /** Seconds from the start of the motor to the end (all through, or given up). */
  took: number;
  /** What happened in the last step. */
  events: RunEvent[];
  rand: () => number;
  noiseT: number;
}

/** Thrown up by a knock, units a second. */
const KICK_UP = (s: number) => 1.1 + 1.7 * s;
const BACK_UP = 0.12;
const PHASE_SECONDS: Partial<Record<Phase, number>> = { trip: 0.32, reverse: 0.85, pause: 0.35, giveup: 0.7, halt: 0.9, clear: 0.9 };

export function newRun(ids: readonly ItemId[]): Run {
  const xs = ids.length > 1 ? SLOTS.duel : SLOTS.single;
  const rand = mulberry32(seedOf(ids));
  return {
    phase: 'ready',
    t: 0,
    phaseT: 0,
    speed: 0,
    angle: 0,
    load: 0,
    felt: 0,
    peak: 0,
    tries: 0,
    sides: ids.map((id, i) => ({
      id,
      spec: ITEMS[id],
      x: xs[i] ?? 0,
      p: 0,
      load: 0,
      peak: 0,
      bitten: false,
      out: false,
      burst: false,
      broken: false,
      done: false,
      hop: 0,
      vhop: 0,
      nextKick: 0.45 + 0.2 * rand(),
      kicks: 0,
      kick: 0,
      kickLeft: 0,
      backTo: 0,
      noise: 0,
    })),
    outcome: null,
    jammer: null,
    took: 0,
    events: [],
    rand,
    noiseT: 0,
  };
}

export function startRun(run: Run) {
  if (run.phase !== 'ready') return;
  setPhase(run, 'run');
  run.events.push({ type: 'start' });
}

function setPhase(run: Run, phase: Phase) {
  run.phase = phase;
  run.phaseT = 0;
}

/** Which way the shafts are driven in each phase, and how fast (share of full speed). */
function drive(run: Run): number {
  switch (run.phase) {
    case 'run':
      // Like any electric motor, it slows down when it has to work hard.
      return 1 - 0.32 * Math.min(run.felt, 1.3) * Math.min(run.felt, 1.3);
    case 'clear':
      return 1;
    case 'reverse':
      return -0.55;
    case 'giveup':
      return -0.45;
    default:
      return 0;
  }
}

/** One fixed step. Events of this step are in `run.events` afterwards. */
export function stepRun(run: Run, dt = DT) {
  run.events = [];
  if (run.phase === 'ready' || run.phase === 'done') return;
  run.t += dt;
  run.phaseT += dt;
  const ph = run.phase;
  // The motor gets to the speed it is driven at in about a tenth of a second; braking is quicker.
  const tau = ph === 'trip' || ph === 'halt' ? 0.05 : 0.12;
  run.speed += (drive(run) - run.speed) * Math.min(1, dt / tau);
  run.angle += run.speed * OMEGA * dt;

  run.noiseT -= dt;
  const reroll = run.noiseT <= 0;
  if (reroll) run.noiseT += 1 / 30;

  let total = 0;
  run.sides.forEach((s, i) => {
    if (reroll) s.noise = run.rand() - 0.5;
    s.load = 0;
    // Thrown up: it flies until it lands back on the hooks.
    if (s.hop > 0 || s.vhop > 0) {
      s.vhop -= G * dt;
      s.hop += s.vhop * dt;
      if (s.hop <= 0) {
        s.hop = 0;
        s.vhop = 0;
        run.events.push({ type: 'land', side: i });
      }
    }
    if (s.done) return;
    const { spec } = s;
    const forward = run.speed > 0.05 && (ph === 'run' || ph === 'clear');
    if (spec.kind === 'bounce') {
      // The hooks only knock it about: each knock throws it up, and while a hook rides over it the load jumps.
      if (s.kickLeft > 0) s.kickLeft -= dt;
      else if (Math.abs(run.speed) > 0.35 && s.hop === 0 && run.t >= s.nextKick && (ph === 'run' || ph === 'reverse')) {
        // Every third knock is a hard one: a hook catches the ball square.
        const strength = Math.max(0.35 + 0.65 * run.rand(), s.kicks % 3 === 2 ? 0.85 : 0);
        s.kicks++;
        s.kick = 0.55 + 0.75 * strength;
        s.kickLeft = 0.16;
        s.vhop = KICK_UP(strength) * (ph === 'reverse' ? 0.7 : 1);
        s.hop = 1e-4;
        s.nextKick = run.t + 0.12 + 0.35 * run.rand() + (2 * s.vhop) / G;
        run.events.push({ type: 'kick', side: i, strength });
      }
      s.load = s.kickLeft > 0 ? s.kick : s.hop > 0 ? 0 : 0.05 * Math.abs(run.speed);
    } else if (s.hop === 0) {
      if (forward) {
        if (!s.bitten) {
          s.bitten = true;
          run.events.push({ type: 'bite', side: i });
        }
        s.p += spec.feed * run.speed * dt;
      } else if (ph === 'reverse' || ph === 'giveup') {
        // Backing up pushes it out of the teeth a little.
        s.p = Math.max(s.backTo, s.p + spec.feed * 0.6 * run.speed * dt);
      }
      // Squeezed a few centimetres first, then it goes.
      if (spec.pops && !s.burst && s.p > 0.08) {
        s.burst = true;
        run.events.push({ type: 'pop', side: i });
      }
      if (spec.kind === 'shatter' && !s.broken && s.p > 0.004) {
        s.broken = true;
        run.events.push({ type: 'shatter', side: i });
      }
      const gap = restGap(spec);
      if (!s.out && s.p > gap) {
        s.out = true;
        run.events.push({ type: 'through', side: i });
      }
      const k = s.p / spec.length;
      // A broken bottle is a heap of bits: most of the work is right at the start. Past its length, the last of it is
      // still squeezed between the shafts, less and less.
      let a = spec.kind === 'shatter' ? (k < 1 ? (1 - k) * (1 - k) : 0) : section(spec, k);
      if (k > 1) a = spec.profile === 'block' ? clamp(1 - (s.p - spec.length) / gap) : 0;
      // Hooks bite in turn as the shafts go round, so the load rises and falls with them.
      const ripple = 0.88 + 0.24 * tri((run.angle * HOOKS) / (2 * Math.PI) + i * 0.37);
      const working = run.speed > 0.05 || ph === 'trip' ? 1 : 0;
      s.load = s.p > 0 ? Math.max(0, spec.peak * powInt(spec.relief, run.tries) * a * ripple + 0.05 * spec.peak * s.noise) * working : 0;
      if (s.p >= throughAt(spec)) {
        s.done = true;
        s.load = 0;
        run.events.push({ type: 'gone', side: i });
      }
    }
    s.peak = Math.max(s.peak, s.load);
    total += s.load;
  });

  // Idle: bearings and gears.
  run.load = total + 0.04 * Math.abs(run.speed);
  // The overload relay sees the load smoothed over a few hundredths of a second.
  run.felt += (run.load - run.felt) * Math.min(1, dt / 0.06);
  run.peak = Math.max(run.peak, run.load);

  // ----- What the controller does next -----
  const allDone = run.sides.every((s) => s.done);
  if (ph === 'run' && allDone) {
    setPhase(run, 'clear');
    run.took = run.t;
    run.events.push({ type: 'clear' });
  } else if (ph === 'run' && run.felt > 1) {
    run.tries++;
    let most = 0;
    run.sides.forEach((s, i) => {
      s.backTo = Math.max(0, s.p - BACK_UP);
      if (s.load > run.sides[most].load) most = i;
    });
    run.jammer = most;
    setPhase(run, 'trip');
    run.events.push({ type: 'overload' });
  } else if (run.phaseT >= (PHASE_SECONDS[ph] ?? Infinity)) {
    if (ph === 'trip') {
      setPhase(run, run.tries >= MAX_TRIES ? 'giveup' : 'reverse');
      run.events.push({ type: run.tries >= MAX_TRIES ? 'giveup' : 'reverse' });
      // Backing up throws what sits on the hooks.
      run.sides.forEach((s, i) => {
        if (s.done || s.hop > 0 || (s.spec.kind !== 'bounce' && s.p > restGap(s.spec))) return;
        const strength = s.spec.kind === 'bounce' ? 0.6 : 0.35;
        s.vhop = KICK_UP(strength) * 0.6;
        s.hop = 1e-4;
        run.events.push({ type: 'kick', side: i, strength });
      });
    } else if (ph === 'reverse') setPhase(run, 'pause');
    else if (ph === 'pause') {
      setPhase(run, 'run');
      run.events.push({ type: 'retry' });
    } else if (ph === 'giveup') {
      setPhase(run, 'halt');
      run.outcome = 'jammed';
      run.took = run.t;
    } else if (ph === 'clear') {
      setPhase(run, 'halt');
      run.outcome = 'shredded';
    } else if (ph === 'halt') {
      setPhase(run, 'done');
      run.events.push({ type: 'done' });
    }
  }
}

/** x to a whole power, by plain multiplication (Math.pow may differ in the last digit between browsers). */
function powInt(x: number, n: number): number {
  let r = 1;
  for (let i = 0; i < n; i++) r *= x;
  return r;
}

/** Runs a lineup to the end without drawing it (for tests and to check results). */
export function simulate(ids: readonly ItemId[], limit = 40): Run {
  const run = newRun(ids);
  startRun(run);
  for (let i = 0; i < limit / DT && run.phase !== 'done'; i++) stepRun(run);
  return run;
}

// ---------- Reading it out ----------

/** "64%". */
export const formatLoad = (load: number) => `${Math.round(Math.max(0, load) * 100)}%`;
/** "2.4". */
export const formatSeconds = (t: number) => (Math.round(t * 10) / 10).toFixed(1);

/** Where the needle of the load gauge sits, 0–1: the gauge runs to 150 %. */
export const GAUGE_MAX = 1.5;
export const gaugeShare = (load: number) => clamp(load / GAUGE_MAX);

// ---------- Duel ----------

/**
 * Which one was harder to shred: the one that jammed the machine, else the one that needed more force. Within 5 % of
 * each other is a tie.
 */
export function duelWinner(run: Run): 0 | 1 | null {
  const [a, b] = run.sides;
  if (!a || !b) return null;
  // It gave up with one of them still on top and the other one gone: the one left is the one it could not do.
  if (run.outcome === 'jammed' && a.done !== b.done) return a.done ? 1 : 0;
  if (Math.abs(a.peak - b.peak) <= Math.max(a.peak, b.peak) * 0.05) return null;
  return a.peak > b.peak ? 0 : 1;
}

/** The other side's default when a duel starts. */
export function duelRival(id: ItemId): ItemId {
  return id === 'tyre' ? 'watermelon' : 'tyre';
}

// ---------- Links that open the page with something in the hopper ----------

export type Mode = 'single' | 'duel';

/** "?single=watermelon", "?duel=tyre-steel". */
export const lineupQuery = (mode: Mode, ids: readonly ItemId[]) => `?${mode}=${ids.join('-')}`;

export function parseLineup(search: string): { mode: Mode; ids: ItemId[] } | null {
  const q = new URLSearchParams(search);
  for (const mode of ['duel', 'single'] as const) {
    const ids = (q.get(mode) ?? '').split('-') as ItemId[];
    if (ids.length !== (mode === 'duel' ? 2 : 1) || !ids.every((id) => (SHRED_ITEMS as readonly string[]).includes(id))) continue;
    return { mode, ids };
  }
  return null;
}
