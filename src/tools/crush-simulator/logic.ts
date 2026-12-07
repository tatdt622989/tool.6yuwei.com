// What each object is made of and how it gives way under the press. The 3D stage asks these functions for the shape
// and the force at a given squash; nothing here touches the DOM or WebGL, so it is all testable.

export type ItemId = 'can' | 'bottle' | 'glass' | 'mug' | 'ice' | 'diamond' | 'ball' | 'pudding' | 'tomato' | 'melon' | 'egg' | 'burger' | 'bulb' | 'phone' | 'soda' | 'cube' | 'candy' | 'pig' | 'paper' | 'spring' | 'brick' | 'coconut' | 'onion' | 'choco';
/** plastic: bends and stays bent. brittle: holds, cracks, then shatters. soft: squashes and springs back until it splats.
 * tough: the press never breaks it. */
export type Kind = 'plastic' | 'brittle' | 'soft' | 'tough';

export interface Item {
  id: ItemId;
  kind: Kind;
  /** Height on the press, in scene units. */
  height: number;
  /** Widest it gets seen from above (a handle included, as it may be turned any way), in scene units. */
  width: number;
  /**
   * Press force (kgf) where it gives way: the buckling peak for plastic, the breaking load for brittle, the splat for
   * soft, the most the press pushes with for tough. PROTOTYPE VALUES, not yet checked against measured sources; do not quote them until they are.
   */
  failKg: number;
  /** How hard the pieces fly when it breaks (brittle only), 0–1. */
  violence?: number;
  /** How it folds (plastic only). */
  fold?: Fold;
  /** Squash where it splits open (soft only), as a share of its height. */
  splatAt?: number;
}

// ---------- Several things at once: where each one stands under the plate ----------

/** Most things the press takes at once. */
export const MAX_ITEMS = 6;
/** Half the plate's footprint (x across, z front to back) that things may stand in, and the gap kept between them. */
export const BED = { x: 0.9, z: 0.62, gap: 0.03 };

export interface Spot {
  x: number;
  z: number;
}

/** Places circles of radius `r` in `order`, each at the leftmost free spot; `lean` > 0 prefers the middle row, < 0
 * the front and back. Null if one does not fit. */
function pack(order: number[], r: number[], lean: number): Spot[] | null {
  const out: (Spot | null)[] = r.map(() => null);
  const placed: number[] = [];
  const step = 0.01;
  for (const i of order) {
    let best: Spot | null = null;
    let bestScore = Infinity;
    for (let x = -BED.x + r[i]; x <= BED.x - r[i] + 1e-9; x += step) {
      for (let z = -BED.z + r[i]; z <= BED.z - r[i] + 1e-9; z += step) {
        const score = x + Math.abs(z) * lean;
        if (score >= bestScore) continue;
        if (placed.every((j) => Math.hypot(x - out[j]!.x, z - out[j]!.z) >= r[i] + r[j] + BED.gap)) {
          best = { x, z };
          bestScore = score;
        }
      }
    }
    if (!best) return null;
    out[i] = best;
    placed.push(i);
  }
  return out as Spot[];
}

/**
 * Where each thing stands, in the order given: one straight row across the plate when they fit, then two rows (back
 * and front), otherwise packed left to right in staggered rows. Null when they do not all fit under the plate.
 */
export function arrange(ids: ItemId[]): Spot[] | null {
  if (ids.length === 0 || ids.length > MAX_ITEMS) return ids.length === 0 ? [] : null;
  const r = ids.map((id) => ITEMS[id].width / 2);
  if (r.some((v) => v > BED.z + 1e-9)) return null;
  const row = r.reduce((a, v) => a + v * 2, 0) + BED.gap * (ids.length - 1);
  if (row <= BED.x * 2 + 1e-9) {
    let x = -row / 2;
    return r.map((v) => {
      const spot = { x: x + v, z: 0 };
      x += v * 2 + BED.gap;
      return spot;
    });
  }
  // Two straight rows, front and back, each balanced by width.
  const rows: number[][] = [[], []];
  const used = [0, 0];
  ids.forEach((_, i) => {
    const k = used[0] <= used[1] ? 0 : 1;
    rows[k].push(i);
    used[k] += r[i] * 2 + (rows[k].length > 1 ? BED.gap : 0);
  });
  const deep = rows.map((row) => Math.max(...row.map((i) => r[i])));
  if (used.every((w) => w <= BED.x * 2 + 1e-9) && deep[0] + deep[1] + BED.gap <= BED.z * 2 - deep[0] - deep[1] + 1e-9) {
    const sep = deep[0] + deep[1] + BED.gap;
    const out: Spot[] = ids.map(() => ({ x: 0, z: 0 }));
    rows.forEach((row, k) => {
      let x = -used[k] / 2;
      for (const i of row) {
        out[i] = { x: x + r[i], z: k === 0 ? -sep / 2 : sep / 2 };
        x += r[i] * 2 + BED.gap;
      }
    });
    return out;
  }
  // Packed: each goes as far left as it can. Different orders and row preferences fill the plate differently, so
  // try a few and keep the first that fits everything.
  const big = ids.map((_, i) => i).sort((p, q) => r[q] - r[p]);
  const given = ids.map((_, i) => i);
  let spots: Spot[] | null = null;
  for (const order of [big, given]) {
    for (const lean of [0.3, -0.3, 0]) {
      spots = pack(order, r, lean);
      if (spots) break;
    }
    if (spots) break;
  }
  if (!spots) return null;
  // Centre the group on the plate.
  const minX = Math.min(...spots.map((p, i) => p.x - r[i]));
  const maxX = Math.max(...spots.map((p, i) => p.x + r[i]));
  const minZ = Math.min(...spots.map((p, i) => p.z - r[i]));
  const maxZ = Math.max(...spots.map((p, i) => p.z + r[i]));
  return spots.map((p) => ({ x: p.x - (minX + maxX) / 2, z: p.z - (minZ + maxZ) / 2 }));
}

/** How many of one thing fit under the plate. */
export function maxCopies(id: ItemId): number {
  let n = 1;
  while (n < MAX_ITEMS && arrange(Array<ItemId>(n + 1).fill(id))) n++;
  return n;
}

// ---------- Folding (aluminium can, plastic bottle): progressive pleats from the top ----------

export interface Fold {
  /** A folded zone ends up this share of its original length (the accordion's stacked pleats). */
  density: number;
  /** Rigid parts at the top (lid, neck, shoulder) and bottom (base) that never fold, as shares of the height. */
  top: number;
  bottom: number;
  /** Pleat pitch as a share of the height. */
  pitch: number;
}

export const CAN_FOLD: Fold = { density: 0.14, top: 0.1, bottom: 0.08, pitch: 0.085 };
/** PET is thinner and springier: tighter, more irregular pleats below a stiff shoulder and neck. */
export const BOTTLE_FOLD: Fold = { density: 0.1, top: 0.3, bottom: 0.07, pitch: 0.06 };

/** The most it squashes: the whole foldable wall folded flat. */
export const foldMax = (f: Fold) => (1 - f.top - f.bottom) * (1 - f.density);

export const ITEMS: Record<ItemId, Item> = {
  can: { id: 'can', kind: 'plastic', height: 0.62, width: 0.35, failKg: 110, fold: CAN_FOLD },
  bottle: { id: 'bottle', kind: 'plastic', height: 0.78, width: 0.34, failKg: 25, fold: BOTTLE_FOLD },
  glass: { id: 'glass', kind: 'brittle', height: 0.6, width: 0.5, failKg: 800, violence: 0.55 },
  mug: { id: 'mug', kind: 'brittle', height: 0.5, width: 0.66, failKg: 1200, violence: 0.5 },
  ice: { id: 'ice', kind: 'brittle', height: 0.4, width: 0.56, failKg: 350, violence: 0.45 },
  diamond: { id: 'diamond', kind: 'brittle', height: 0.45, width: 0.74, failKg: 1500, violence: 1 },
  ball: { id: 'ball', kind: 'brittle', height: 0.86, width: 0.86, failKg: 9000, violence: 1 },
  pudding: { id: 'pudding', kind: 'soft', height: 0.42, width: 0.6, failKg: 0.6, splatAt: 0.42 },
  melon: { id: 'melon', kind: 'brittle', height: 0.66, width: 0.86, failKg: 250, violence: 0.75 },
  egg: { id: 'egg', kind: 'brittle', height: 0.39, width: 0.53, failKg: 4, violence: 0.4 },
  burger: { id: 'burger', kind: 'soft', height: 0.46, width: 0.66, failKg: 15 },
  bulb: { id: 'bulb', kind: 'brittle', height: 0.62, width: 0.36, failKg: 45, violence: 0.7 },
  phone: { id: 'phone', kind: 'brittle', height: 0.78, width: 0.4, failKg: 180, violence: 0.7 },
  soda: { id: 'soda', kind: 'plastic', height: 0.62, width: 0.35, failKg: 320, fold: CAN_FOLD },
  cube: { id: 'cube', kind: 'brittle', height: 0.54, width: 0.78, failKg: 700, violence: 0.85 },
  candy: { id: 'candy', kind: 'brittle', height: 0.62, width: 0.52, failKg: 600, violence: 0.6 },
  pig: { id: 'pig', kind: 'brittle', height: 0.6, width: 0.78, failKg: 300, violence: 0.55 },
  paper: { id: 'paper', kind: 'brittle', height: 0.42, width: 0.78, failKg: 12000, violence: 1 },
  spring: { id: 'spring', kind: 'tough', height: 0.8, width: 0.42, failKg: 5000 },
  brick: { id: 'brick', kind: 'brittle', height: 0.72, width: 0.4, failKg: 1000, violence: 0.7 },
  coconut: { id: 'coconut', kind: 'brittle', height: 0.66, width: 0.74, failKg: 400, violence: 0.7 },
  onion: { id: 'onion', kind: 'brittle', height: 0.58, width: 0.68, failKg: 120, violence: 0.55 },
  choco: { id: 'choco', kind: 'brittle', height: 0.4, width: 0.82, failKg: 220, violence: 0.6 },
  tomato: { id: 'tomato', kind: 'soft', height: 0.4, width: 0.6, failKg: 4, splatAt: 0.3 },
};

/** Things that go on the press, in button order: the most fun to watch first. A duel starts with one and the next. */
export const PRESS_ITEMS: ItemId[] = [
  ...(['melon', 'brick', 'paper', 'spring', 'cube', 'pig', 'coconut', 'phone'] as const),
  ...(['soda', 'diamond', 'egg', 'onion', 'bulb', 'choco', 'burger', 'can'] as const),
  ...(['candy', 'ball', 'glass', 'mug', 'ice', 'bottle', 'tomato', 'pudding'] as const),
];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Where a point of the unsquashed can ends up when the can is squashed by `c` (share of its height). `s` is the point's
 * distance down from the top (0 = top, 1 = bottom), `theta` its angle around. Returns the new distance down from the
 * original top, and how far the wall bulges out (as a share of the height).
 */
export function canFold(c: number, s: number, theta: number, f: Fold = CAN_FOLD): { down: number; bulge: number } {
  c = clamp(c, 0, foldMax(f));
  // Original length of wall that has folded so far, starting just below the rigid top.
  const zone = c / (1 - f.density);
  const z0 = f.top;
  if (s <= z0) return { down: s + c, bulge: 0 };
  const into = s - z0;
  if (into >= zone) return { down: s, bulge: 0 };
  // Inside the folded zone: squeezed to f.density of its length, pleated in and out.
  const down = z0 + c + into * f.density;
  const phase = (into / f.pitch) * Math.PI * 2;
  const fold = Math.floor(into / f.pitch);
  // Each pleat leans a different way around the can (the diamond pattern of a real crushed can).
  const lobes = 1 + 0.45 * Math.cos(3 * theta + fold * 1.9) + 0.15 * Math.cos(5 * theta - fold * 0.7);
  // The pleat being formed right now grows in as the zone reaches it.
  const forming = smoothstep(0, f.pitch * 0.8, zone - into);
  const amp = (f.pitch / Math.PI) * (1 - f.density) * 0.55;
  const bulge = amp * forming * (0.55 + 0.45 * Math.sin(phase)) * lobes;
  return { down, bulge };
}

/** Press force (share of the buckling peak) while squashing a can: an elastic climb, the buckle, a sawtooth for each pleat, then the solid stack. */
export function canForce(c: number, f: Fold = CAN_FOLD): number {
  if (c <= 0) return 0;
  if (c < 0.012) return c / 0.012;
  const pleat = ((c / (f.pitch * (1 - f.density))) % 1 + 1) % 1;
  const saw = 0.32 + 0.22 * (1 - pleat) ** 2;
  const settle = smoothstep(0.012, 0.05, c);
  const max = foldMax(f);
  const solid = Math.max(0, (c - max * 0.9) / (max * 0.1)) ** 2 * 3;
  return (1 - settle) * 1 + settle * saw + solid;
}

// ---------- Pudding: squash with volume kept, then splat ----------

/** The most a soft object squashes (a thin puddle under the plate). */
export const PUDDING_MAX = 0.93;

/** Radial scale for a pudding squashed by c, keeping its volume (height × radius² constant) until it splats. */
export function puddingSpread(c: number): number {
  c = clamp(c, 0, PUDDING_MAX);
  return 1 / Math.sqrt(1 - c);
}

/** Share of the splat force at squash c, for an object that splats at `splatAt`. */
export function puddingForce(c: number, splatAt: number): number {
  if (c <= 0) return 0;
  return clamp(c / splatAt) ** 1.6;
}

// ---------- Brittle: the load climbs while it barely moves ----------

/** Seconds the press spends loading a brittle object to failure at speed 1, and when cracks start to show. */
export const BRITTLE_LOAD_TIME = 1.8;
export const BRITTLE_CRACK_AT = 0.45;

// ---------- Readout ----------

/** Full scale of the press's dial gauge. */
export const GAUGE_MAX_KG = 20000;

/**
 * Where the gauge needle points for a force, 0–1 of the dial. The dial is logarithmic so a tomato, a can and a bowling
 * ball all move the needle visibly: on a linear 20 t dial a 100 kg can would barely lift it off the stop.
 */
export function gaugeFrac(kg: number): number {
  return clamp(Math.log10(1 + Math.max(0, kg) / 5) / Math.log10(1 + GAUGE_MAX_KG / 5));
}

/** Press force for the gauge: kilograms below a tonne, tonnes above. */
export function formatForce(kg: number, units: { kg: string; t: string }): string {
  if (kg < 1) return `${kg.toFixed(1)} ${units.kg}`;
  if (kg < 1000) return `${Math.round(kg)} ${units.kg}`;
  return `${(kg / 1000).toFixed(kg < 10_000 ? 2 : 1)} ${units.t}`;
}

// ---------- Duel ----------

/** Two things side by side: the one that took more force before it gave way wins. */
export interface DuelResult {
  /** 0 or 1, or null for a tie (within 2 %, e.g. both held at the pressure limit). */
  winner: 0 | 1 | null;
  /** How many times more the winner took (1 for a tie). */
  times: number;
}

export function duelResult(peakA: number, peakB: number): DuelResult {
  const hi = Math.max(peakA, peakB);
  const lo = Math.min(peakA, peakB);
  if (hi <= 0 || hi - lo <= hi * 0.02) return { winner: null, times: 1 };
  return { winner: peakA > peakB ? 0 : 1, times: lo > 0 ? hi / lo : Infinity };
}

/** The other side's default when a duel starts: the next thing in the list. */
export function duelRival(id: ItemId): ItemId {
  const i = PRESS_ITEMS.indexOf(id);
  return PRESS_ITEMS[(i + 1) % PRESS_ITEMS.length];
}

// ---------- Links that open the page with something on the press ----------

export type Mode = 'single' | 'mix' | 'duel';

/** Query for a link to this lineup: "?duel=tomato-ball", "?mix=can-ice-ice", "?single=can-can", with "&max=500" for a
 * pressure limit of 500 kgf. */
export const lineupQuery = (mode: Mode, ids: ItemId[], limit = 0) => `?${mode}=${ids.join('-')}${limit > 0 ? `&max=${limit}` : ''}`;

/** Reads such a query back; null unless it names things that exist and fit on the press. */
export function parseLineup(search: string): { mode: Mode; ids: ItemId[]; limit: number } | null {
  const q = new URLSearchParams(search);
  for (const mode of ['duel', 'mix', 'single'] as const) {
    const ids = (q.get(mode) ?? '').split('-') as ItemId[];
    if (!ids.every((id) => PRESS_ITEMS.includes(id)) || !arrange(ids)) continue;
    if (mode === 'duel' && ids.length !== 2) continue;
    if (mode === 'single' && ids.some((id) => id !== ids[0])) continue;
    return { mode, ids, limit: Math.max(0, Number(q.get('max')) || 0) };
  }
  return null;
}
