import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { GEAR_COST, MONEY, NO_GEAR, QUAKE_END, STRENGTHS, bar, blocked, costOf, joint, jointsOf, keyOf, kindOf, levelAt, levels, onGround, pushAt, reach, totalCost, type Bar, type Gear } from './logic';
import { House } from './physics';
import { SITES, SITE_IDS, type Site, type SiteId } from './sites';

const link = (c1: number, f1: number, c2: number, f2: number) => bar(joint(c1, f1), joint(c2, f2));
const { shop, bridge, neighbors } = SITES;

describe('bars', () => {
  it('names and prices them by direction and length', () => {
    expect([kindOf(link(1, 0, 1, 1)), costOf(link(1, 0, 1, 1))]).toEqual(['column', 100]);
    expect([kindOf(link(1, 0, 2, 1)), costOf(link(1, 0, 2, 1))]).toEqual(['brace', 140]);
    expect([kindOf(link(0, 0, 1, 2)), costOf(link(0, 0, 1, 2))]).toEqual(['brace', 220]);
    expect([kindOf(link(0, 1, 1, 1)), costOf(link(0, 1, 1, 1))]).toEqual(['beam', 100]);
  });
  it('turns down bars that are too long, run through a joint or lie in a floor', () => {
    expect(blocked(shop, link(0, 0, 3, 1))).toBe('far');
    expect(blocked(shop, link(1, 0, 1, 2))).toBe('far');
    expect(blocked(shop, link(1, 0, 3, 2))).toBe('far');
    expect(blocked(shop, link(1, 1, 2, 1))).toBe('floor');
    expect(blocked(shop, link(0, 0, 1, 0))).toBe('floor');
    expect(blocked(shop, link(2, 2, 2, 2))).toBe('same');
  });
  it('may join two buildings, floor to floor', () => {
    expect(blocked(neighbors, link(1, 2, 2, 2))).toBe('floor');
    expect(blocked(neighbors, link(2, 2, 3, 2))).toBeNull();
  });
  it('stays out of the rocks', () => {
    expect(jointsOf(bridge)).not.toContain(joint(0, 1));
    expect(onGround(bridge, joint(0, 2))).toBe(true);
    expect(blocked(bridge, link(2, 1, 1, 2))).toBe('rock');
    expect(blocked(bridge, link(1, 2, 2, 3))).toBeNull();
    expect(levels(bridge).map((l) => [l.from, l.to, l.floor])).toEqual([
      [0, 1, 2],
      [2, 4, 0],
      [5, 6, 1],
    ]);
  });
});

describe.each(SITE_IDS)('%s', (id: SiteId) => {
  const site = SITES[id];
  it('reaches both ways', () => {
    for (const j of jointsOf(site)) for (const k of reach(site, j)) expect(reach(site, k)).toContain(j);
  });
  it('starts with bars that are allowed, each one once', () => {
    expect(site.start.filter((m) => blocked(site, m))).toEqual([]);
    expect(new Set(site.start.map(keyOf)).size).toBe(site.start.length);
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

describe('on the table', () => {
  beforeAll(() => RAPIER.init());
  const run = (site: Site, extra: Bar[] = [], gear: Gear = NO_GEAR, bars = [...site.start, ...extra]) => {
    const h = new House(RAPIER, site, bars, {}, gear);
    while (!h.over) h.step();
    const v = h.verdict;
    h.dispose();
    return { fell: v.fell, level: v.survived ? STRENGTHS[v.survived - 1] : null, first: v.first === null ? null : bars[v.first] };
  };

  it.each([
    ['shop', '5-'],
    ['bridge', '5-'],
    ['pyramid', '5+'],
    ['neighbors', '5+'],
    ['tower', '5+'],
    ['water', '5-'],
  ] as const)('%s comes down by itself after %s', (id, level) => expect(run(SITES[id])).toMatchObject({ fell: true, level }));

  const answers: Record<SiteId, Bar[]> = {
    shop: [link(1, 0, 2, 1), link(4, 0, 3, 1), link(2, 1, 3, 2), link(2, 2, 3, 3)],
    bridge: [link(0, 2, 1, 3), link(1, 2, 0, 3), link(0, 2, 0, 3)],
    pyramid: [link(0, 0, 1, 2), link(5, 0, 4, 2)],
    neighbors: [link(3, 2, 2, 3), link(2, 1, 3, 2), link(2, 2, 3, 3)],
    tower: [link(0, 0, 1, 1), link(4, 0, 3, 1), link(2, 0, 2, 1), link(2, 1, 2, 2)],
    water: [link(2, 3, 1, 4), link(2, 3, 3, 4), link(2, 0, 2, 1)],
  };
  it.each(SITE_IDS)('%s can be saved within the budget', (id) => {
    const site = SITES[id];
    expect(totalCost(answers[id])).toBeLessThanOrEqual(MONEY);
    expect(run(site, answers[id])).toMatchObject({ fell: false, level: '7' });
  });

  const pads: Gear = { pads: true, ball: false };
  const ball: Gear = { pads: false, ball: true };
  const rank = (v: { fell: boolean; level: string | null }) => (v.fell ? STRENGTHS.indexOf(v.level as never) : STRENGTHS.length);
  it.each(SITE_IDS)('%s does better on pads', (id) => expect(rank(run(SITES[id], [], pads))).toBeGreaterThan(rank(run(SITES[id])) + 1));
  it.each(['pyramid', 'neighbors', 'tower'] as const)('%s needs nothing but the pads', (id) => expect(run(SITES[id], [], pads).fell).toBe(false));
  it.each([
    ['shop', link(2, 0, 2, 1)],
    ['bridge', link(0, 2, 0, 3)],
    ['water', link(2, 3, 2, 4)],
  ] as const)('%s needs one more bar with the pads', (id, extra) => {
    expect(GEAR_COST.pads + costOf(extra)).toBeLessThanOrEqual(MONEY);
    expect(run(SITES[id], [], pads).fell).toBe(true);
    expect(run(SITES[id], [extra], pads).fell).toBe(false);
  });
  it.each(SITE_IDS.filter((id) => SITES[id].damper))('%s does better with the ball', (id) => expect(rank(run(SITES[id], [], ball))).toBeGreaterThan(rank(run(SITES[id]))));

  it('moves the weak spot upstairs when only the ground floor of the shop is braced', () => {
    const v = run(shop, answers.shop.slice(0, 2));
    expect([v.fell, v.level]).toEqual([true, '5+']);
    expect(v.first!.a).toBeGreaterThanOrEqual(joint(0, 1));
  });
  it('breaks the shortest pier of the bridge first', () => expect(run(bridge).first).toEqual(link(1, 2, 1, 3)));
  it('does the same every time', () => expect(run(shop, answers.shop.slice(2))).toEqual(run(shop, answers.shop.slice(2))));
  it('drops at once without any bars', () => expect(run(shop, [], NO_GEAR, [])).toMatchObject({ fell: true, level: null, first: null }));
});
