// The rules of the game, without any 3D or physics: where the joints are, which bars may be placed, what they cost, the
// house you start with, and how the shaking grows. Pure functions, tested in logic.test.ts.

/** Joints stand on a grid: six lines across, the ground and three floors up. One storey and one bay are both 1 unit. */
export const COLS = 6;
export const FLOORS = 3;
/** The house stands on lines 1 to 4. Lines 0 and 5 are open ground, for propping it up from outside. */
export const HOUSE: readonly [number, number] = [1, 4];

/** Joint number: line + floor × COLS. */
export type Joint = number;
export const joint = (col: number, floor: number): Joint => floor * COLS + col;
export const colOf = (j: Joint) => j % COLS;
export const floorOf = (j: Joint) => Math.floor(j / COLS);
/** Centre of the house is x = 0, the ground is y = 0. */
export const jointX = (j: Joint) => colOf(j) - (COLS - 1) / 2;
export const jointY = (j: Joint) => floorOf(j);
export const JOINTS = COLS * (FLOORS + 1);
/** On one of the floors (or the roof) of the house. */
export const onSlab = (j: Joint) => floorOf(j) > 0 && colOf(j) >= HOUSE[0] && colOf(j) <= HOUSE[1];

/** A bar between two joints, the lower number first. */
export interface Bar {
  a: Joint;
  b: Joint;
}
export type Kind = 'column' | 'beam' | 'brace';

export const bar = (a: Joint, b: Joint): Bar => (a < b ? { a, b } : { a: b, b: a });
export const keyOf = (m: Bar) => `${m.a}-${m.b}`;
export const span = (m: Bar) => ({ dx: Math.abs(colOf(m.a) - colOf(m.b)), dy: floorOf(m.b) - floorOf(m.a) });
export const lengthOf = (m: Bar) => Math.hypot(span(m).dx, span(m).dy);
export function kindOf(m: Bar): Kind {
  const { dx, dy } = span(m);
  return dx === 0 ? 'column' : dy === 0 ? 'beam' : 'brace';
}

export const costOf = (m: Bar) => Math.round(lengthOf(m) * 10) * 10;
export const totalCost = (bars: Bar[]) => bars.reduce((sum, m) => sum + costOf(m), 0);

/**
 * Why a bar cannot go there, or null when it can. A bar may reach one bay and one floor, or stretch to two of one of
 * them; anything straighter would run through a joint on the way. A floor already ties its own joints together.
 */
export function blocked(m: Bar): 'same' | 'far' | 'floor' | null {
  if (m.a === m.b) return 'same';
  const { dx, dy } = span(m);
  if (dx > 2 || dy > 2 || (dx !== 1 && dy !== 1)) return 'far';
  if (dy === 0 && (floorOf(m.a) === 0 || (onSlab(m.a) && onSlab(m.b)))) return 'floor';
  return null;
}

/** The joints a bar from `j` can go to. */
export function reach(j: Joint): Joint[] {
  const out: Joint[] = [];
  for (let k = 0; k < JOINTS; k++) if (!blocked(bar(j, k))) out.push(k);
  return out;
}

/** The house you start with: a shop on the ground floor, so only the two outer columns there, and no bracing. */
export function weakHouse(): Bar[] {
  const out: Bar[] = [];
  for (let f = 0; f < FLOORS; f++) {
    for (let c = HOUSE[0]; c <= HOUSE[1]; c++) {
      if (f === 0 && c !== HOUSE[0] && c !== HOUSE[1]) continue;
      out.push(bar(joint(c, f), joint(c, f + 1)));
    }
  }
  return out;
}
export const BUDGET = 1600;

// ---------- The shaking ----------

/** Shaking levels in order, and how hard each one pushes (peak table acceleration in g). */
export const STRENGTHS = ['4', '5-', '5+', '6-', '6+', '7'] as const;
export type Strength = (typeof STRENGTHS)[number];
export const PUSH: Record<Strength, number> = { '4': 0.12, '5-': 0.22, '5+': 0.36, '6-': 0.54, '6+': 0.76, '7': 1.02 };
/** Seconds to let the weight settle before the first level, at each level, and to stand still at the end. */
export const SETTLE = 0.9;
export const STEP = 2.4;
export const CALM = 1.3;
export const QUAKE_END = SETTLE + STEP * STRENGTHS.length;

/** Which level is on at time t: -1 before the first one, STRENGTHS.length once it is over. */
export const levelAt = (t: number) => (t < SETTLE ? -1 : Math.min(STRENGTHS.length, Math.floor((t - SETTLE) / STEP)));

/** How hard the table is pushed at time t, in g: each level fades into the next, and the last one fades out. */
export function pushAt(t: number): number {
  const i = levelAt(t);
  if (i < 0) return 0;
  const into = i < STRENGTHS.length ? t - SETTLE - i * STEP : t - QUAKE_END;
  const before = i > 0 ? PUSH[STRENGTHS[i - 1]] : 0;
  const now = i < STRENGTHS.length ? PUSH[STRENGTHS[i]] : 0;
  const k = Math.min(1, into / 0.5);
  return before + (now - before) * k * k * (3 - 2 * k);
}

/** The waves the table moves in: turns per second, share of the push, and where each starts. */
const WAVES: readonly [number, number, number][] = [
  [0.85, 0.34, 0],
  [1.37, 0.4, 1.1],
  [2.3, 0.26, 2.7],
];
/** Where the table stands at time t, in units sideways. `g` is the pull of gravity in units per second squared. */
export function tableX(t: number, g: number, push = pushAt(t)): number {
  let x = 0;
  for (const [hz, share, phase] of WAVES) {
    const w = hz * Math.PI * 2;
    x += ((push * share * g) / (w * w)) * Math.sin(w * t + phase);
  }
  return x;
}
