import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { BUDGET, JOINTS, QUAKE_END, STRENGTHS, bar, blocked, costOf, joint, keyOf, kindOf, levelAt, pushAt, reach, totalCost, weakHouse, type Bar } from './logic';
import { House } from './physics';

const link = (c1: number, f1: number, c2: number, f2: number) => bar(joint(c1, f1), joint(c2, f2));

describe('bars', () => {
  it('names and prices them by direction and length', () => {
    expect([kindOf(link(1, 0, 1, 1)), costOf(link(1, 0, 1, 1))]).toEqual(['column', 100]);
    expect([kindOf(link(1, 0, 2, 1)), costOf(link(1, 0, 2, 1))]).toEqual(['brace', 140]);
    expect([kindOf(link(0, 0, 1, 2)), costOf(link(0, 0, 1, 2))]).toEqual(['brace', 220]);
    expect([kindOf(link(0, 1, 1, 1)), costOf(link(0, 1, 1, 1))]).toEqual(['beam', 100]);
  });
  it('turns down bars that are too long, run through a joint or lie in a floor', () => {
    expect(blocked(link(0, 0, 3, 1))).toBe('far');
    expect(blocked(link(1, 0, 1, 2))).toBe('far');
    expect(blocked(link(1, 0, 3, 2))).toBe('far');
    expect(blocked(link(1, 1, 2, 1))).toBe('floor');
    expect(blocked(link(0, 0, 1, 0))).toBe('floor');
    expect(blocked(link(2, 2, 2, 2))).toBe('same');
  });
  it('reaches both ways', () => {
    for (let j = 0; j < JOINTS; j++) for (const k of reach(j)) expect(reach(k)).toContain(j);
  });
  it('starts with money left over', () => {
    expect(totalCost(weakHouse())).toBe(1000);
    expect(new Set(weakHouse().map(keyOf)).size).toBe(10);
    expect(BUDGET).toBe(1600);
  });
});

describe('the quake', () => {
  it('is still at first, grows level by level and stops', () => {
    expect(pushAt(0.5)).toBe(0);
    const peaks = STRENGTHS.map((_, i) => pushAt(0.9 + i * 2.4 + 2));
    expect([...peaks].sort((a, b) => a - b)).toEqual(peaks);
    expect(levelAt(QUAKE_END + 0.1)).toBe(STRENGTHS.length);
    expect(pushAt(QUAKE_END + 1)).toBe(0);
  });
});

describe('the house', () => {
  beforeAll(() => RAPIER.init());
  const run = (bars: Bar[]) => {
    const h = new House(RAPIER, bars);
    while (!h.over) h.step();
    const v = h.verdict;
    h.dispose();
    return v;
  };
  const weak = weakHouse();
  const ground = [link(1, 0, 2, 1), link(4, 0, 3, 1)];
  const upper = [link(2, 1, 3, 2), link(2, 2, 3, 3)];

  it('goes at the open ground floor when nothing is added', () => {
    const v = run(weak);
    expect([v.fell, STRENGTHS[v.survived - 1]]).toEqual([true, '5-']);
    expect(weak[v.first!].a).toBeLessThan(joint(0, 1));
  });
  it('moves the weak spot upstairs when only the ground floor is braced', () => {
    const v = run([...weak, ...ground]);
    expect([v.fell, STRENGTHS[v.survived - 1]]).toEqual([true, '5+']);
    expect([...weak, ...ground][v.first!].a).toBeGreaterThanOrEqual(joint(0, 1));
  });
  it('can be saved within the budget', () => {
    const bars = [...weak, ...ground, ...upper];
    expect(totalCost(bars)).toBeLessThanOrEqual(BUDGET);
    expect(run(bars)).toMatchObject({ fell: false, survived: STRENGTHS.length });
  });
  it('does the same every time', () => expect(run([...weak, ...upper])).toEqual(run([...weak, ...upper])));
  it('drops at once without any bars', () => expect(run([])).toMatchObject({ fell: true, survived: 0, first: null }));
});
