// Liquid nitrogen and what it does to each thing. Pure numbers: nothing here touches the DOM or WebGL, so it is all
// testable. Temperatures are in °C, lengths in metres, heat in joules, times in seconds of real time. The page runs these
// clocks faster than real time and says so.

/** Things that can go in, in button order. */
export const THINGS = ['rose', 'banana', 'balloon', 'ball', 'tomato', 'egg', 'grapes', 'strawberry', 'lettuce', 'tennis', 'hose', 'slime', 'magnet', 'spoon'] as const;
export type ThingId = (typeof THINGS)[number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Liquid nitrogen boils at −195.8 °C at sea-level pressure, and stays there while it boils. */
export const LN2_C = -195.8;
export const ROOM_C = 22;

// ---------- Boiling ----------

/**
 * Heat that boiling liquid nitrogen takes from a surface this much warmer than it (K), in W/m². Far above it, the
 * nitrogen boils into a film of vapour that wraps the thing and slows the heat down (film boiling, the Leidenfrost
 * effect). Once the surface is within about 28 K the film collapses and the liquid touches it: boiling turns violent
 * for a moment (the peak, about 0.15 MW/m² at 10 K), then dies away. Usual textbook values for nitrogen.
 */
export const FILM_H = 140;
export const LEIDENFROST_K = 28;
export const PEAK_K = 10;
export const PEAK_Q = 1.5e5;
export function boilFlux(dK: number): number {
  if (dK <= 0) return 0;
  if (dK <= PEAK_K) return PEAK_Q * (dK / PEAK_K) ** 3;
  if (dK < LEIDENFROST_K) return PEAK_Q * ((FILM_H * LEIDENFROST_K) / PEAK_Q) ** ((dK - PEAK_K) / (LEIDENFROST_K - PEAK_K));
  return FILM_H * dK;
}
/** Steepest the curve gets (W/m²K): sets how small a step stays stable. */
const BOIL_SLOPE = (3 * PEAK_Q) / PEAK_K;

/** Still room air: natural convection plus radiation, W/m²K. */
export const AIR_H = 15;

/** How hard it boils, 0–1, for the bubbles, fog and sound. */
export const boilLevel = (q: number) => clamp(q / 60000) ** 0.6;

/** Grams of liquid nitrogen boiled away by this much heat (199 kJ/kg). */
export const ln2Grams = (joules: number) => joules / 199;

// ---------- What things are made of ----------

export interface Stuff {
  /** kg/m³ */
  rho: number;
  /** Heat capacity when frozen or for dry things, averaged from −196 °C to 0 °C (J/kg·K): it falls a lot in the cold. */
  cp: number;
  /** W/m·K */
  k: number;
  /** Share of water, which freezes between −1 °C and −8 °C and takes its latent heat with it. */
  water?: number;
  /** Heat capacity and conductivity while still thawed (watery things only). */
  cpWet?: number;
  kWet?: number;
}

const watery = (water: number, rho = 1000): Stuff => ({ rho, water, cp: 1500, k: 0.3 + 1.6 * water, cpWet: 4180 * water + 1500 * (1 - water), kWet: 0.12 + 0.45 * water });
const RUBBER: Stuff = { rho: 1150, cp: 1300, k: 0.16 };
const STEEL: Stuff = { rho: 7900, cp: 380, k: 14 };
/** YBCO, the ceramic superconductor. */
const CERAMIC: Stuff = { rho: 6300, cp: 250, k: 4 };

const FREEZE_HI = -1;
const FREEZE_LO = -8;
const LATENT = 334000;

/** Heat in a kilogram at this temperature, counted from −196 °C. */
export function enthalpy(s: Stuff, c: number): number {
  const lat = (s.water ?? 0) * LATENT;
  if (!lat) return s.cp * (c - LN2_C);
  const lo = s.cp * (FREEZE_LO - LN2_C);
  if (c <= FREEZE_LO) return s.cp * (c - LN2_C);
  if (c <= FREEZE_HI) return lo + (s.cp + lat / (FREEZE_HI - FREEZE_LO)) * (c - FREEZE_LO);
  return lo + (s.cp * (FREEZE_HI - FREEZE_LO) + lat) + (s.cpWet ?? s.cp) * (c - FREEZE_HI);
}

/** Temperature of a kilogram holding this much heat. */
export function tempOf(s: Stuff, h: number): number {
  const lat = (s.water ?? 0) * LATENT;
  if (!lat) return LN2_C + h / s.cp;
  const lo = s.cp * (FREEZE_LO - LN2_C);
  if (h <= lo) return LN2_C + h / s.cp;
  const mid = s.cp + lat / (FREEZE_HI - FREEZE_LO);
  const hi = lo + mid * (FREEZE_HI - FREEZE_LO);
  if (h <= hi) return FREEZE_LO + (h - lo) / mid;
  return FREEZE_HI + (h - hi) / (s.cpWet ?? s.cp);
}

const conductivity = (s: Stuff, c: number) => (s.kWet === undefined ? s.k : lerp(s.k, s.kWet, smoothstep(FREEZE_LO, FREEZE_HI, c)));

// ---------- The things ----------

export type Test = 'hit' | 'drop' | 'warm';
/** What a blow does: breaks it into many pieces, a few, or nothing; or, while it is soft, squashes it, bounces it or pops it. */
export type End = 'shatter' | 'crack' | 'hold' | 'squash' | 'bounce' | 'burst';

export interface Spec {
  /** 0 a flat sheet or a wall, 1 a long round thing, 2 a ball. */
  shape: 0 | 1 | 2;
  /** Half its thickness, or its radius; for a hollow wall cooled from one side, the whole wall (m). */
  L: number;
  stuff: Stuff;
  /** Below this it breaks like glass (°C). Rubber turns glassy below its glass transition; frozen food goes hard and brittle. */
  brittle: number;
  /** For a drop (kg). */
  mass: number;
  /** Energy of a blow that breaks it once it is frozen through (J). An estimate: real ones vary a lot. */
  crack: number;
  /** What a blow does while it is still soft. */
  soft: { hit: End; drop: End };
  /** It goes superconducting below this (°C). */
  tc?: number;
}

/** Energy of the hammer blow (a 0.6 kg head swung at about 7 m/s) and the height of a drop. */
export const HAMMER_J = 15;
export const DROP_M = 1;
const G = 9.81;

export const SPECS: Record<ThingId, Spec> = {
  // A bloom: many thin petals, which the vapour round them keeps from freezing at once.
  rose: { shape: 0, L: 0.0011, stuff: watery(0.85, 900), brittle: -40, mass: 0.03, crack: 0.02, soft: { hit: 'squash', drop: 'hold' } },
  banana: { shape: 1, L: 0.018, stuff: watery(0.75, 950), brittle: -40, mass: 0.12, crack: 2, soft: { hit: 'squash', drop: 'hold' } },
  // The rubber skin; the air inside follows it more slowly (see stepBody).
  balloon: { shape: 0, L: 0.0001, stuff: RUBBER, brittle: -70, mass: 0.013, crack: 0.3, soft: { hit: 'burst', drop: 'bounce' } },
  // A hollow rubber ball with a 2.5 mm wall, like a racquetball.
  ball: { shape: 0, L: 0.0025, stuff: RUBBER, brittle: -65, mass: 0.04, crack: 0.08, soft: { hit: 'bounce', drop: 'bounce' } },
  tomato: { shape: 2, L: 0.033, stuff: watery(0.94), brittle: -40, mass: 0.12, crack: 0.5, soft: { hit: 'squash', drop: 'squash' } },
  egg: { shape: 2, L: 0.021, stuff: watery(0.75, 1030), brittle: -40, mass: 0.06, crack: 0.3, soft: { hit: 'squash', drop: 'squash' } },
  // One grape; on a drop each lands on its own.
  grapes: { shape: 2, L: 0.009, stuff: watery(0.81, 1080), brittle: -40, mass: 0.006, crack: 0.1, soft: { hit: 'squash', drop: 'hold' } },
  strawberry: { shape: 2, L: 0.014, stuff: watery(0.91, 900), brittle: -40, mass: 0.02, crack: 0.08, soft: { hit: 'squash', drop: 'hold' } },
  lettuce: { shape: 0, L: 0.00035, stuff: watery(0.95, 950), brittle: -40, mass: 0.01, crack: 0.012, soft: { hit: 'squash', drop: 'hold' } },
  // Rubber core and felt.
  tennis: { shape: 0, L: 0.0035, stuff: RUBBER, brittle: -65, mass: 0.058, crack: 0.2, soft: { hit: 'bounce', drop: 'bounce' } },
  hose: { shape: 0, L: 0.003, stuff: RUBBER, brittle: -50, mass: 0.08, crack: 0.35, soft: { hit: 'bounce', drop: 'bounce' } },
  slime: { shape: 2, L: 0.017, stuff: watery(0.9, 1050), brittle: -40, mass: 0.1, crack: 0.25, soft: { hit: 'squash', drop: 'squash' } },
  // A ceramic disc: brittle at any temperature, superconducting below −181 °C (92 K).
  magnet: { shape: 0, L: 0.003, stuff: CERAMIC, brittle: 999, mass: 0.02, crack: 1, soft: { hit: 'shatter', drop: 'hold' }, tc: -181 },
  // Stainless steel stays tough all the way down, which is why dewars are made of it.
  spoon: { shape: 0, L: 0.001, stuff: STEEL, brittle: -Infinity, mass: 0.04, crack: Infinity, soft: { hit: 'hold', drop: 'hold' } },
};

// ---------- Heat moving through a thing ----------

/** Shells from the middle out. */
const N = 10;

export interface Body {
  id: ThingId;
  /** Heat in each shell (J/kg), middle first. */
  h: Float64Array;
  /** The balloon's air (°C). */
  gas: number;
  /** Heat it has given up so far (J), for the nitrogen boiled away. */
  lost: number;
  /** Heat flow out of its surface now (W/m²). */
  q: number;
}

/**
 * The shells, measured without the shape's constant factor (4π/3 for a ball, π per metre for a rod, 1 per m² for a
 * sheet). It cancels out of every heat balance; only the joules lost need the real mass.
 */
interface Grid {
  /** Share of the volume in each shell. */
  vol: Float64Array;
  mass: Float64Array;
  /** Area over distance between the middles of shell i−1 and i. */
  face: Float64Array;
  /** Outer surface. */
  area: number;
  /** Real mass of the whole thing (kg). */
  total: number;
}

const grids = new Map<ThingId, Grid>();
function gridOf(id: ThingId): Grid {
  let g = grids.get(id);
  if (g) return g;
  const { shape: m, L, stuff, mass } = SPECS[id];
  // Volume and area of a sphere, cylinder or slab of "radius" r, up to a common factor.
  const V = (r: number) => r ** (m + 1);
  const A = (r: number) => (m + 1) * r ** m;
  const vol = new Float64Array(N);
  const kg = new Float64Array(N);
  const face = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const r0 = (L * i) / N;
    const r1 = (L * (i + 1)) / N;
    kg[i] = stuff.rho * (V(r1) - V(r0));
    vol[i] = (V(r1) - V(r0)) / V(L);
    // Between the middles of shell i−1 and i.
    if (i > 0) face[i] = A(r0) / (L / N);
  }
  g = { vol, mass: kg, face, area: A(L), total: mass };
  grids.set(id, g);
  return g;
}

/** A thing at room temperature (or `c`). */
export function makeBody(id: ThingId, c = ROOM_C): Body {
  const h = new Float64Array(N).fill(enthalpy(SPECS[id].stuff, c));
  return { id, h, gas: c, lost: 0, q: 0 };
}

export const tempAt = (b: Body, i: number) => tempOf(SPECS[b.id].stuff, b.h[i]);
export const coreC = (b: Body) => tempAt(b, 0);
export const surfaceC = (b: Body) => tempAt(b, N - 1);
export const lowestC = (b: Body) => Math.min(...Array.from(b.h, (_, i) => tempAt(b, i)));
export const highestC = (b: Body) => Math.max(...Array.from(b.h, (_, i) => tempAt(b, i)));

/** Share of it, 0–1, that has gone brittle (below `brittle`, softened over 10 K so it does not jump shell by shell). */
export function frozenShare(b: Body, below = SPECS[b.id].brittle): number {
  if (below === Infinity || below >= 999) return 1;
  if (below === -Infinity) return 0;
  const { vol } = gridOf(b.id);
  let f = 0;
  for (let i = 0; i < N; i++) f += vol[i] * smoothstep(below + 5, below - 5, tempAt(b, i));
  return clamp(f);
}

/** Share that is ice, for watery things (below −3 °C). */
export const iceShare = (b: Body) => (SPECS[b.id].stuff.water ? frozenShare(b, -3) : 0);

/** The balloon's air: how much of it is still gas at this temperature. Oxygen condenses below 90 K and most of the nitrogen near 78 K. */
export function gasShare(c: number): number {
  const k = c + 273.15;
  return k >= 90 ? 1 : k <= 78 ? 0.06 : lerp(0.06, 1, (k - 78) / 12);
}
/** The balloon's size, as a share of how it started: gas that is left, times how warm it is (Charles's law). */
export const balloonSize = (c: number) => Math.max(0.012, (gasShare(c) * (c + 273.15)) / (ROOM_C + 273.15));
/** Below this the air in the balloon is partly liquid (oxygen boils at about −183 °C). */
const LIQUID_AIR_C = -183;
/** The air inside follows the skin this fast (s): in boiling nitrogen, and in still air. */
const GAS_TAU = { ln2: 7, air: 40 };

export type Where = 'ln2' | 'air';

/** The largest step the heat flow stays stable at. */
export function stableStep(id: ThingId, where: Where): number {
  const g = gridOf(id);
  const { stuff } = SPECS[id];
  const kMax = Math.max(stuff.k, stuff.kWet ?? 0);
  let dt = Infinity;
  for (let i = 0; i < N; i++) {
    const out = (g.face[i] + (i + 1 < N ? g.face[i + 1] : 0)) * kMax + (i === N - 1 ? g.area * (where === 'ln2' ? BOIL_SLOPE : AIR_H) : 0);
    dt = Math.min(dt, (g.mass[i] * stuff.cp) / out);
  }
  return 0.45 * dt;
}

/** Moves the heat on by `dt` seconds of real time, in liquid nitrogen or in room air. Takes as many small steps as it needs. */
export function stepBody(b: Body, where: Where, dt: number) {
  const g = gridOf(b.id);
  const spec = SPECS[b.id];
  const s = spec.stuff;
  const step = stableStep(b.id, where);
  const flow = new Float64Array(N);
  const tc = new Float64Array(N);
  let q = 0;
  for (let left = dt; left > 1e-9; left -= step) {
    const d = Math.min(step, left);
    for (let i = 0; i < N; i++) tc[i] = tempOf(s, b.h[i]);
    flow.fill(0);
    for (let i = 1; i < N; i++) {
      const k = 2 / (1 / conductivity(s, tc[i - 1]) + 1 / conductivity(s, tc[i]));
      const f = k * g.face[i] * (tc[i] - tc[i - 1]);
      flow[i] -= f;
      flow[i - 1] += f;
    }
    const surf = tc[N - 1];
    q = where === 'ln2' ? boilFlux(surf - LN2_C) : AIR_H * (surf - ROOM_C);
    flow[N - 1] -= q * g.area;
    // Heat per unit of the shared volume factor: each shell's mass is rho × its volume share of that.
    for (let i = 0; i < N; i++) b.h[i] += (d * flow[i]) / g.mass[i];
    b.lost += (q * d * g.area * g.total) / sumMass(g);
    if (b.id === 'balloon') {
      // Air that turned to liquid inside has to boil off before the gas warms, and it keeps the rubber cold meanwhile.
      const liquid = where === 'air' && b.gas < LIQUID_AIR_C;
      b.gas += (tempOf(s, b.h[N - 1]) - b.gas) * (1 - Math.exp(-d / (liquid ? 60 : GAS_TAU[where])));
      if (liquid) {
        const cap = enthalpy(s, b.gas + 25);
        for (let i = 0; i < N; i++) b.h[i] = Math.min(b.h[i], cap);
      }
    }
  }
  b.q = q;
}
const sumMass = (g: Grid) => g.mass.reduce((a, m) => a + m, 0);

/** What the third number on the display shows for this thing. */
export type ReadingKind = 'frozen' | 'size' | 'float' | 'steel';
export const readingKind = (id: ThingId): ReadingKind => (id === 'balloon' ? 'size' : id === 'magnet' ? 'float' : id === 'spoon' ? 'steel' : 'frozen');

/** Whether the magnet floats over it now. */
export const superconducting = (b: Body) => SPECS[b.id].tc !== undefined && highestC(b) < (SPECS[b.id].tc ?? 0);

/** Done in the nitrogen: it has stopped boiling and gone as brittle (or as small) as it will. */
export function settledCold(b: Body): boolean {
  if (b.q > 1500) return false;
  if (b.id === 'balloon') return balloonSize(b.gas) < 0.03;
  if (b.id === 'magnet') return superconducting(b);
  return b.id === 'spoon' || frozenShare(b) > 0.995;
}

/** Done warming up: thawed, soft again or grown back. */
/** Done warming up. The superconductor is done once it has dropped, if it was floating at all (`floated`). */
export function settledWarm(b: Body, floated = true): boolean {
  if (b.id === 'balloon') return balloonSize(b.gas) > 0.97;
  if (b.id === 'magnet' && floated) return lowestC(b) > (SPECS.magnet.tc ?? 0) + 3;
  return lowestC(b) > 0.5;
}

/** Real seconds until `done`, from `start`; capped at `cap`. */
export function timeTo(id: ThingId, where: Where, done: (b: Body) => boolean, start = makeBody(id), cap = 6 * 3600): number {
  const b = start;
  const dt = Math.max(stableStep(id, where), 0.02);
  let t = 0;
  while (t < cap) {
    stepBody(b, where, dt);
    t += dt;
    if (done(b)) break;
  }
  return t;
}

/** A thing as cold as the nitrogen all through, its air condensed. */
export function frozenBody(id: ThingId): Body {
  const b = makeBody(id, LN2_C + 0.5);
  b.gas = LN2_C + 0.5;
  return b;
}

/** How many times faster than real time to run a stretch that really takes `seconds`, so it lasts about `screen` seconds. */
export const speedFor = (seconds: number, screen: number) => Math.max(1, seconds / screen);
/** On-screen seconds for freezing and for warming up. */
export const FREEZE_SCREEN = 9;
export const WARM_SCREEN = 11;

// ---------- Blows ----------

/** Energy of a blow (J). A drop's is its own weight falling. */
export const blowEnergy = (id: ThingId, test: Exclude<Test, 'warm'>) => (test === 'hit' ? HAMMER_J : SPECS[id].mass * G * DROP_M);

/** Below this share frozen it still acts soft; above THROUGH it is frozen through. */
export const SOFT_BELOW = 0.3;
export const THROUGH = 0.85;

/** What a hammer blow or a drop does, from how much of it has gone brittle. */
export function endOf(id: ThingId, test: Exclude<Test, 'warm'>, frozen: number): End {
  const spec = SPECS[id];
  if (spec.brittle === -Infinity) return 'hold';
  if (frozen < SOFT_BELOW) return spec.soft[test];
  const r = blowEnergy(id, test) / spec.crack;
  if (frozen >= THROUGH) return r >= 3 ? 'shatter' : r >= 1 ? 'crack' : 'hold';
  // A hard shell round a soft middle: it may crack, but it does not fly apart.
  return r >= 1 ? 'crack' : 'hold';
}

/** How badly it broke, for a duel: more pieces is worse. */
export const BROKEN: Record<End, number> = { shatter: 3, crack: 2, burst: 2, squash: 1, hold: 0, bounce: 0 };
export const isBroken = (e: End) => BROKEN[e] >= 2;

/** The one that broke worse wins the duel; null when both broke as badly. */
export function duelWinner(a: End, b: End): 0 | 1 | null {
  return BROKEN[a] === BROKEN[b] ? null : BROKEN[a] > BROKEN[b] ? 0 : 1;
}

/** The other side's default when a duel starts: something that behaves differently. */
export function duelRival(id: ThingId): ThingId {
  return id === 'banana' ? 'rose' : 'banana';
}

// ---------- Display ----------

/** "0:42", "3:05", "1:12:30". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return hh ? `${hh}:${two(mm)}:${two(ss)}` : `${mm}:${two(ss)}`;
}

/** "×12" for how much faster than real time it runs; whole numbers past 10. */
export const formatSpeed = (x: number) => `×${x < 9.95 ? (Math.round(x * 10) / 10).toString() : Math.round(x)}`;

// ---------- Links that open the page with something ready ----------

export type Mode = 'single' | 'duel';

/** "?single=rose", "?duel=banana-rose", with "&test=hit" when a duel's friend is dared to do the same blow. */
export const lineupQuery = (mode: Mode, ids: ThingId[], test?: Test) => `?${mode}=${ids.join('-')}${test && test !== 'warm' && mode === 'duel' ? `&test=${test}` : ''}`;

export function parseLineup(search: string): { mode: Mode; ids: ThingId[]; test?: 'hit' | 'drop' } | null {
  const q = new URLSearchParams(search);
  const test = q.get('test');
  for (const mode of ['duel', 'single'] as const) {
    const ids = (q.get(mode) ?? '').split('-') as ThingId[];
    if (ids.length !== (mode === 'duel' ? 2 : 1) || !ids.every((id) => THINGS.includes(id))) continue;
    return { mode, ids, ...(mode === 'duel' && (test === 'hit' || test === 'drop') ? { test } : {}) };
  }
  return null;
}
