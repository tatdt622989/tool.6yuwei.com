// The buildings you can put on the shaking table, easiest first. Each is weak in its own way, and starts with just enough
// bars to stand. Weights and shaking speed were tuned together by running thousands of designs.
import { bar, joint, keyOf, type Bar, type Plan } from './logic';

export const SITE_IDS = ['shop', 'bridge', 'pyramid', 'neighbors', 'tower', 'water'] as const;
export type SiteId = (typeof SITE_IDS)[number];

export interface Thing {
  name: 'sofa' | 'fridge' | 'table' | 'bed' | 'shelf' | 'plant' | 'tv' | 'lamp' | 'counter' | 'stool' | 'desk' | 'statue' | 'tree' | 'car' | 'bus' | 'truck';
  /** Height of what it stands on. */
  floor: number;
  x: number;
  z: number;
  /** Whole width, height and depth. */
  size: [number, number, number];
}
/** Something heavy bolted to a plate, until that plate breaks or tips. */
export interface Top {
  look: 'tank' | 'ball' | 'mast';
  deck: number;
  x: number;
  r: number;
  h: number;
  mass: number;
}
/** Where the heavy ball hangs, how it is tuned to the building (swings per second), and its weight. */
export interface Damper {
  deck: number;
  x: number;
  hz: number;
  mass: number;
}
export interface Site extends Plan {
  id: SiteId;
  start: Bar[];
  things: Thing[];
  tops: Top[];
  /** None on the bridge: its heavy road would not notice a ball. */
  damper: Damper | null;
}

/** Columns on the given lines, from one floor up to another. */
const columns = (lines: number[], from: number, to: number): Bar[] => {
  const out: Bar[] = [];
  for (let f = from; f < to; f++) for (const c of lines) out.push(bar(joint(c, f), joint(c, f + 1)));
  return out;
};

/** Bars written as [line, floor, line, floor]. */
const bars = (...list: [number, number, number, number][]): Bar[] => list.map(([a, f, b, g]) => bar(joint(a, f), joint(b, g)));
const up = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);

const t = (name: Thing['name'], floor: number, x: number, z: number, ...size: [number, number, number]): Thing => ({ name, floor, x, z, size });
const sofa = (f: number, x: number) => t('sofa', f, x, -0.12, 0.62, 0.28, 0.3);
const tv = (f: number, x: number) => t('tv', f, x, -0.2, 0.32, 0.34, 0.14);
const plant = (f: number, x: number, z = 0.12) => t('plant', f, x, z, 0.15, 0.36, 0.15);
const shelf = (f: number, x: number) => t('shelf', f, x, -0.3, 0.3, 0.6, 0.15);
const bed = (f: number, x: number) => t('bed', f, x, -0.1, 0.72, 0.2, 0.46);
const lamp = (f: number, x: number) => t('lamp', f, x, -0.22, 0.13, 0.42, 0.13);
const table = (f: number, x: number) => t('table', f, x, -0.05, 0.46, 0.25, 0.3);
const fridge = (f: number, x: number) => t('fridge', f, x, -0.28, 0.28, 0.58, 0.26);
const desk = (f: number, x: number) => t('desk', f, x, -0.08, 0.5, 0.42, 0.28);
const tree = (f: number, x: number, z = 0) => t('tree', f, x, z, 0.3, 0.62, 0.3);

const SITE_LIST: Site[] = [
  {
    // A shop on the ground floor, so only the two outer columns there.
    id: 'shop',
    lines: 6,
    floors: 3,
    rocks: [],
    decks: [1, 2, 3].map((floor) => ({ floor, from: 1, to: 4, mass: 9.5, look: floor === 3 ? 'roof' : 'wood' })),
    start: [...columns([1, 4], 0, 1), ...columns([1, 2, 3, 4], 1, 3)],
    things: [
      t('counter', 0, -0.55, -0.1, 0.62, 0.3, 0.26),
      t('stool', 0, 0.2, 0.15, 0.14, 0.18, 0.14),
      fridge(0, 0.82),
      tv(1, -1.12),
      sofa(1, 0),
      plant(1, 0.72),
      shelf(1, 1.18),
      bed(2, -0.95),
      table(2, 0.75),
      lamp(2, 1.25),
    ],
    tops: [{ look: 'tank', deck: 2, x: 0.9, r: 0.23, h: 0.46, mass: 1.6 }],
    damper: { deck: 2, x: 0, hz: 0.55, mass: 9 },
  },
  {
    // Five stiff storeys on a narrow foot: the whole of it tips over.
    id: 'tower',
    lines: 5,
    floors: 5,
    rocks: [],
    decks: [1, 2, 3, 4, 5].map((floor) => ({ floor, from: 1, to: 3, mass: 10, look: floor === 5 ? 'roof' : 'wood' })),
    start: [...columns([1, 3], 0, 5), ...up(0, 5).flatMap((f) => bars([1, f, 2, f + 1], [3, f, 2, f + 1]))],
    things: [sofa(0, -0.4), plant(0, 0.5), fridge(1, 0.7), table(1, -0.35), bed(2, -0.4), lamp(2, 0.6), tv(3, -0.6), sofa(3, 0.35), shelf(4, 0.65), bed(4, -0.35)],
    tops: [
      { look: 'tank', deck: 4, x: 0.6, r: 0.23, h: 0.46, mass: 1.4 },
      { look: 'mast', deck: 4, x: -0.55, r: 0.06, h: 0.62, mass: 0.2 },
    ],
    damper: { deck: 4, x: 0, hz: 0.65, mass: 6 },
  },
  {
    // Braced everywhere but at the top, where the weight is.
    id: 'water',
    lines: 5,
    floors: 4,
    rocks: [],
    decks: [...[1, 2, 3].map((floor) => ({ floor, from: 1, to: 3, mass: 5, look: 'ring' as const })), { floor: 4, from: 1, to: 3, mass: 14, look: 'steel' }],
    start: [...columns([1, 3], 0, 4), ...up(0, 3).flatMap((f) => bars([1, f, 2, f + 1], [3, f, 2, f + 1]))],
    things: [],
    tops: [{ look: 'ball', deck: 3, x: 0, r: 0.78, h: 1.56, mass: 12 }],
    damper: { deck: 3, x: 0, hz: 0.6, mass: 3 },
  },
  {
    // A road over a valley, on piers of three different heights: the shortest is the stiffest, so it takes the most.
    id: 'bridge',
    lines: 7,
    floors: 3,
    rocks: [
      { from: 0, to: 1, floor: 2 },
      { from: 5, to: 6, floor: 1 },
    ],
    decks: [{ floor: 3, from: 0, to: 6, mass: 39, look: 'road' }],
    start: [...columns([1], 2, 3), ...columns([3], 0, 3), ...columns([5], 1, 3)],
    things: [t('bus', 3, -1.35, 0.2, 1.0, 0.4, 0.34), t('car', 3, 0.1, -0.24, 0.52, 0.24, 0.26), t('truck', 3, 1.5, 0.2, 0.86, 0.42, 0.32), t('car', 3, 2.5, -0.24, 0.52, 0.24, 0.26)],
    tops: [],
    damper: null,
  },
  {
    // Every floor is wider than the one below, and all of it stands on one bay, so it tips over.
    id: 'pyramid',
    lines: 6,
    floors: 3,
    rocks: [],
    decks: [
      { floor: 1, from: 2, to: 3, mass: 3.8, look: 'stone' },
      { floor: 2, from: 1, to: 4, mass: 8.6, look: 'stone' },
      { floor: 3, from: 0, to: 5, mass: 13.4, look: 'garden' },
    ],
    start: [...columns([2, 3], 0, 2), ...columns([1, 2, 3, 4], 2, 3), ...bars([2, 0, 3, 1], [3, 0, 2, 1], [2, 1, 3, 2], [3, 1, 2, 2], [1, 2, 2, 3], [4, 2, 3, 3])],
    things: [plant(0, 0.1), t('statue', 1, 0, -0.05, 0.24, 0.6, 0.24), t('statue', 2, -1.32, -0.05, 0.24, 0.6, 0.24), table(2, -0.86), sofa(2, 0.95), tree(3, -2.1), tree(3, -1.1, -0.2), tree(3, 0.2, 0.1), tree(3, 1.2, -0.15), tree(3, 2.1)],
    tops: [],
    damper: { deck: 2, x: 0, hz: 0.7, mass: 6 },
  },
  {
    // Two thin row houses. The taller one falls onto its neighbour, unless they hold on to each other.
    id: 'neighbors',
    lines: 6,
    floors: 4,
    rocks: [],
    decks: [
      ...[1, 2, 3, 4].map((floor) => ({ floor, from: 1, to: 2, mass: 6.875, look: floor === 4 ? ('roof' as const) : ('wood' as const) })),
      ...[1, 2, 3].map((floor) => ({ floor, from: 3, to: 4, mass: 6.875, look: floor === 3 ? ('garden' as const) : ('office' as const) })),
    ],
    start: [...columns([1, 2], 0, 4), ...columns([3, 4], 0, 3), ...bars([1, 0, 2, 1], [2, 1, 1, 2], [1, 2, 2, 3], [2, 3, 1, 4], [4, 0, 3, 1], [3, 1, 4, 2], [4, 2, 3, 3])],
    things: [plant(0, -1), sofa(1, -1), bed(2, -0.95), table(3, -1), fridge(0, 1.2), desk(1, 0.95), tv(2, 0.75), plant(2, 1.35), tree(3, 1.2)],
    tops: [{ look: 'tank', deck: 3, x: -0.9, r: 0.23, h: 0.46, mass: 1.2 }],
    damper: { deck: 3, x: -1, hz: 0.75, mass: 9 },
  },
];
export const SITES = Object.fromEntries(SITE_LIST.map((s) => [s.id, s])) as Record<SiteId, Site>;

/** Bars in a fixed order, whatever order they were placed in: no two bars are quite as strong, and that goes by their place. */
export function tidy(site: Site, bars: Bar[]): Bar[] {
  const started = new Map(site.start.map((m, i) => [keyOf(m), i]));
  const place = (m: Bar) => started.get(keyOf(m)) ?? 1e6 + m.a * 1000 + m.b;
  return [...bars].sort((m, n) => place(m) - place(n));
}
