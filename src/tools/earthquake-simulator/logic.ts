// The rules of the game, without any 3D or physics: where the joints are, which bars may be placed, what they cost, and
// how the shaking grows. The buildings themselves are in sites.ts. Pure functions, tested in logic.test.ts.
import { hypot, sin } from './exact';

/** Joint number: line + floor × ROW. One storey and one bay are both 1 unit. */
export const ROW = 16;
export type Joint = number;
export const joint = (col: number, floor: number): Joint => floor * ROW + col;
export const colOf = (j: Joint) => j % ROW;
export const floorOf = (j: Joint) => Math.floor(j / ROW);

/** A bar between two joints, the lower number first. */
export interface Bar {
  a: Joint;
  b: Joint;
}
export type Kind = 'column' | 'beam' | 'brace';

/** A floor, roof or road: one heavy plate from one line to another. Every joint along it is fixed to it. */
export interface Deck {
  floor: number;
  from: number;
  to: number;
  mass: number;
  look: 'wood' | 'office' | 'stone' | 'roof' | 'garden' | 'ring' | 'steel' | 'road';
}
/** Solid ground higher than the table, from one line to another. */
export interface Rock {
  from: number;
  to: number;
  floor: number;
}
/** What the rules need to know about a building. */
export interface Plan {
  /** Lines across and floors up that have joints. The building stands somewhere in the middle of them. */
  lines: number;
  floors: number;
  decks: Deck[];
  rocks: Rock[];
}

/** The middle of the table is x = 0, its top is y = 0. */
export const lineX = (p: Plan, col: number) => col - (p.lines - 1) / 2;
export const jointX = (p: Plan, j: Joint) => lineX(p, colOf(j));
export const jointY = (j: Joint) => floorOf(j);
/** How high the ground is on a line. */
export const groundAt = (p: Plan, col: number) => Math.max(0, ...p.rocks.filter((r) => col >= r.from && col <= r.to).map((r) => r.floor));
export const onGround = (p: Plan, j: Joint) => floorOf(j) === groundAt(p, colOf(j));
/** The plate a joint is fixed to, or -1. */
export const deckAt = (p: Plan, j: Joint) => p.decks.findIndex((d) => d.floor === floorOf(j) && colOf(j) >= d.from && colOf(j) <= d.to);

/** How far a rock sticks out past its last line, on the side that does not run to the edge of the table. */
export const LEDGE = 0.32;

/** Every joint of a building: all of the grid that is not inside a rock. */
export function jointsOf(p: Plan): Joint[] {
  const out: Joint[] = [];
  for (let f = 0; f <= p.floors; f++) for (let c = 0; c < p.lines; c++) if (f >= groundAt(p, c)) out.push(joint(c, f));
  return out;
}

export const bar = (a: Joint, b: Joint): Bar => (a < b ? { a, b } : { a: b, b: a });
export const keyOf = (m: Bar) => `${m.a}-${m.b}`;
export const span = (m: Bar) => ({ dx: Math.abs(colOf(m.a) - colOf(m.b)), dy: floorOf(m.b) - floorOf(m.a) });
export const lengthOf = (m: Bar) => hypot(span(m).dx, span(m).dy);
export function kindOf(m: Bar): Kind {
  const { dx, dy } = span(m);
  return dx === 0 ? 'column' : dy === 0 ? 'beam' : 'brace';
}

export const costOf = (m: Bar) => Math.round(lengthOf(m) * 10) * 10;
export const totalCost = (bars: Bar[]) => bars.reduce((sum, m) => sum + costOf(m), 0);

/** What can be bought besides bars: sliding pads under every foot, and a heavy ball hung from the top. */
export interface Gear {
  pads: boolean;
  ball: boolean;
}
export const NO_GEAR: Gear = { pads: false, ball: false };
export const GEAR_COST: Record<keyof Gear, number> = { pads: 500, ball: 200 };
/** What there is to spend on top of what a building starts with. */
export const MONEY = 600;
export const gearCost = (g: Gear) => (g.pads ? GEAR_COST.pads : 0) + (g.ball ? GEAR_COST.ball : 0);

/** Stretches of ground at one height, from one line to another: with pads, each carries its own plate. */
export function levels(p: Plan): Rock[] {
  const out: Rock[] = [];
  for (let c = 0; c < p.lines; c++) {
    const floor = groundAt(p, c);
    const last = out.at(-1);
    if (last && last.floor === floor) last.to = c;
    else out.push({ from: c, to: c, floor });
  }
  return out;
}

/** True when a bar would run through a rock on its way. */
function throughRock(p: Plan, m: Bar): boolean {
  const [ax, ay, bx, by] = [colOf(m.a), floorOf(m.a), colOf(m.b), floorOf(m.b)];
  for (let t = 0.1; t < 0.95; t += 0.1) {
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t;
    if (p.rocks.some((r) => y < r.floor - 0.02 && x > r.from - LEDGE && x < r.to + LEDGE)) return true;
  }
  return false;
}

/**
 * Why a bar cannot go there, or null when it can. A bar may reach one bay and one floor, or stretch to two of one of
 * them; anything straighter would run through a joint on the way. A floor already ties its own joints together.
 */
export function blocked(p: Plan, m: Bar): 'same' | 'far' | 'floor' | 'rock' | null {
  if (m.a === m.b) return 'same';
  const { dx, dy } = span(m);
  if (dx > 2 || dy > 2 || (dx !== 1 && dy !== 1)) return 'far';
  if (onGround(p, m.a) && onGround(p, m.b)) return 'floor';
  if (dy === 0 && deckAt(p, m.a) >= 0 && deckAt(p, m.a) === deckAt(p, m.b)) return 'floor';
  return throughRock(p, m) ? 'rock' : null;
}

/** The joints a bar from `j` can go to. */
export const reach = (p: Plan, j: Joint): Joint[] => jointsOf(p).filter((k) => !blocked(p, bar(j, k)));

// ---------- The shaking ----------

/** Shaking levels in order, and how hard each one pushes (peak table acceleration in g). */
export const STRENGTHS = ['4', '5-', '5+', '6-', '6+', '7'] as const;
export type Strength = (typeof STRENGTHS)[number];
export const PUSH: Record<Strength, number> = { '4': 0.12, '5-': 0.22, '5+': 0.36, '6-': 0.54, '6+': 0.76, '7': 1.02 };
/** Seconds to let the weight settle before the first level, at each level, and to stand still at the end. */
export const SETTLE = 0.9;
export const STEP = 2.4;
export const CALM = 2.4;
/** Seconds it takes to grow into the next level, and to die down after the last one. Any quicker would be a jolt of its own. */
const GROW = 1.2;
const FADE = 2;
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
  const k = Math.min(1, into / (i < STRENGTHS.length ? GROW : FADE));
  return before + (now - before) * k * k * (3 - 2 * k);
}

/** Two kinds of shaking: slow and wide, or fast and short. */
export const SHAKES = ['slow', 'fast'] as const;
export type Shake = (typeof SHAKES)[number];
/**
 * The waves the table moves in: turns per second, share of the push, and where each starts. At the same level a fast quake
 * pushes harder and a slow one moves further, about the way the Japanese scale weighs them. The slow one sways steadily.
 */
export const WAVES: Record<Shake, [number, number, number][]> = {
  slow: [
    [0.35, 0.1, 0],
    [0.7, 0.11, 0.4],
    [0.8, 0.23, 1.1],
    [0.93, 0.11, 2.7],
  ],
  fast: [
    [2.04, 0.53, 0],
    [3.29, 0.62, 1.1],
    [5.52, 0.4, 2.7],
  ],
};
/** Where the table stands at time t, in units sideways. `g` is the pull of gravity in units per second squared. */
export function tableX(t: number, g: number, shake: Shake, push = pushAt(t)): number {
  let x = 0;
  for (const [hz, share, phase] of WAVES[shake]) {
    const w = hz * Math.PI * 2;
    x += ((push * share * g) / (w * w)) * sin(w * t + phase);
  }
  return x;
}
