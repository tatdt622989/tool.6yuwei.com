import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { brilliantPoints, clipConvex, convexMass, mulberry32, shellFracture, voronoiFracture } from './fracture';
import {
  BED,
  CAN_FOLD,
  ITEMS,
  PRESS_ITEMS,
  arrange,
  canFold,
  canForce,
  duelResult,
  duelRival,
  foldMax,
  formatForce,
  GAUGE_MAX_KG,
  gaugeFrac,
  maxCopies,
  puddingSpread,
  type ItemId,
  lineupQuery,
  parseLineup,
} from './logic';

const CAN_MAX = foldMax(CAN_FOLD);

const cube = () => {
  const pts: Vector3[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push(new Vector3(x, y, z));
  return pts;
};

describe('convex fracture', () => {
  it('measures a cube', () => {
    const { volume, center } = convexMass(cube());
    expect(volume).toBeCloseTo(8, 6);
    expect(center.length()).toBeCloseTo(0, 6);
  });

  it('clips a cube in half', () => {
    const half = clipConvex(cube(), new Vector3(1, 0, 0), 0);
    expect(convexMass(half).volume).toBeCloseTo(4, 6);
    expect(clipConvex(cube(), new Vector3(1, 0, 0), -2)).toEqual([]);
  });

  it('voronoi pieces add up to the whole and do not overlap', () => {
    const pieces = voronoiFracture(cube(), 20, mulberry32(7), { at: new Vector3(0, 1, 0), radius: 0.5, share: 0.5 });
    expect(pieces.length).toBeGreaterThan(15);
    const total = pieces.reduce((s, p) => s + p.volume, 0);
    expect(total).toBeCloseTo(8, 3);
  });

  it('breaks a brilliant-cut diamond into pieces of the same total volume', () => {
    const pts = brilliantPoints(0.6);
    const whole = convexMass(pts).volume;
    const pieces = voronoiFracture(pts, 24, mulberry32(3));
    expect(pieces.reduce((s, p) => s + p.volume, 0)).toBeCloseTo(whole, 5);
  });

  it('tiles a cup wall', () => {
    const pieces = shellFracture({ radiusBottom: 0.2, radiusTop: 0.25, height: 0.6, base: 0.05, wall: 0.012, around: 10, up: 5 }, mulberry32(1));
    expect(pieces.length).toBe(10 * 5 + 6);
    for (const p of pieces) expect(p.volume).toBeGreaterThan(0);
  });
});

describe('can', () => {
  it('keeps the wall continuous across the fold front', () => {
    for (const c of [0.1, 0.3, 0.5]) {
      for (let s = 0; s < 1; s += 0.01) {
        const a = canFold(c, s, 0.3).down;
        const b = canFold(c, s + 0.0005, 0.3).down;
        expect(Math.abs(b - a)).toBeLessThan(0.002);
      }
    }
  });

  it('moves the top down by the squash and leaves the bottom', () => {
    expect(canFold(0.3, 0, 0).down).toBeCloseTo(0.3, 6);
    expect(canFold(0.3, 1, 0).down).toBeCloseTo(1, 6);
    expect(canFold(2, 0, 0).down).toBeCloseTo(CAN_MAX, 6);
  });

  it('peaks at the buckle, then drops', () => {
    expect(canForce(0.012)).toBeCloseTo(1, 3);
    expect(canForce(0.2)).toBeLessThan(0.6);
  });
});

describe('readout', () => {
  const u = { kg: '公斤', t: '噸' };
  it('switches to tonnes', () => {
    expect(formatForce(0.4, u)).toBe('0.4 公斤');
    expect(formatForce(110, u)).toBe('110 公斤');
    expect(formatForce(1500, u)).toBe('1.50 噸');
  });
  it('keeps pudding volume', () => {
    const r = puddingSpread(0.3);
    expect(r * r * 0.7).toBeCloseTo(1, 6);
  });
});

describe('arrange', () => {
  const fits = (ids: ItemId[]) => {
    const spots = arrange(ids)!;
    expect(spots).toHaveLength(ids.length);
    spots.forEach((p, i) => {
      const r = ITEMS[ids[i]].width / 2;
      expect(Math.abs(p.x) + r).toBeLessThanOrEqual(BED.x + 1e-6);
      expect(Math.abs(p.z) + r).toBeLessThanOrEqual(BED.z + 1e-6);
      for (let j = 0; j < i; j++) {
        const q = spots[j];
        expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThanOrEqual(r + ITEMS[ids[j]].width / 2 + BED.gap - 1e-6);
      }
    });
  };

  it('puts one thing in the middle', () => {
    expect(arrange(['can'])).toEqual([{ x: 0, z: 0 }]);
  });

  it('lines a few up in one row, and packs more without overlap', () => {
    fits(['can', 'can', 'can']);
    expect(arrange(['can', 'can', 'can'])!.every((p) => p.z === 0)).toBe(true);
    fits(['can', 'can', 'can', 'can', 'can', 'can']);
    fits(['ball', 'tomato', 'can']);
    fits(['mug', 'ice', 'glass', 'bottle']);
    fits(['pudding', 'tomato', 'glass', 'can', 'can']);
    fits(['can', 'ball', 'ice', 'tomato']);
  });

  it('refuses what does not fit', () => {
    expect(arrange(['ball', 'ball', 'ball'])).toBeNull();
    expect(arrange(Array<ItemId>(7).fill('can'))).toBeNull();
  });

  it('fits at least one, and two of everything', () => {
    for (const id of PRESS_ITEMS) expect(maxCopies(id)).toBeGreaterThanOrEqual(2);
  });
});

describe('gaugeFrac', () => {
  it('moves the needle visibly for light things and reaches the stop at full scale', () => {
    expect(gaugeFrac(0)).toBe(0);
    expect(gaugeFrac(4)).toBeGreaterThan(0.05);
    expect(gaugeFrac(110)).toBeGreaterThan(0.3);
    expect(gaugeFrac(9000)).toBeLessThan(1);
    expect(gaugeFrac(GAUGE_MAX_KG)).toBeCloseTo(1);
    expect(gaugeFrac(1e6)).toBe(1);
  });
});

describe('duel', () => {
  it('the one that took more force wins', () => {
    expect(duelResult(9000, 110)).toEqual({ winner: 0, times: 9000 / 110 });
    expect(duelResult(4, 800).winner).toBe(1);
  });
  it('is a tie when both held about the same (the pressure limit)', () => {
    expect(duelResult(1000, 995).winner).toBeNull();
    expect(duelResult(0, 0).winner).toBeNull();
  });
  it('two items side by side fit for every pair', () => {
    for (const a of PRESS_ITEMS) for (const b of PRESS_ITEMS) expect(arrange([a, b])).not.toBeNull();
    for (const a of PRESS_ITEMS) expect(duelRival(a)).not.toBe(a);
  });
});

describe('links to a lineup', () => {
  it('round-trips every mode', () => {
    for (const [mode, ids] of [
      ['duel', ['tomato', 'ball']],
      ['mix', ['can', 'ice', 'ice']],
      ['single', ['can', 'can']],
    ] as const)
      expect(parseLineup(lineupQuery(mode, [...ids]))).toEqual({ mode, ids, limit: 0 });
  });

  it('keeps the pressure limit, and drops one that is not a number', () => {
    expect(parseLineup(lineupQuery('duel', ['melon', 'pig'], 500))).toEqual({ mode: 'duel', ids: ['melon', 'pig'], limit: 500 });
    expect(parseLineup('?single=egg&max=abc')?.limit).toBe(0);
  });

  it('ignores anything that is not a lineup the press takes', () => {
    for (const q of ['', '?duel=', '?duel=can', '?duel=can-ice-mug', '?duel=can-nope', '?single=can-ice', '?mix=ball-ball-ball-ball-ball-ball', '?rec'])
      expect(parseLineup(q)).toBeNull();
  });
});
