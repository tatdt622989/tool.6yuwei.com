import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { GEAR_COST, MONEY, NO_GEAR, QUAKE_END, STRENGTHS, bar, blocked, costOf, joint, jointsOf, keyOf, kindOf, levelAt, levels, onGround, pushAt, reach, tableX, totalCost, type Bar, type Gear, type Shake } from './logic';
import { buildKey, challengeUrl, costOfBuild, readChallenge, type Build } from './challenge';
import * as exact from './exact';
import { House } from './physics';
import { SITES, SITE_IDS, tidy, type Site, type SiteId } from './sites';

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

describe('exact math', () => {
  it('agrees with the browser', () => {
    for (let x = -700; x < 700; x += 0.37) {
      expect(exact.sin(x)).toBeCloseTo(Math.sin(x), 11);
      expect(exact.cos(x)).toBeCloseTo(Math.cos(x), 11);
      expect(exact.tanh(x / 30)).toBeCloseTo(Math.tanh(x / 30), 11);
      expect(exact.atan2(Math.sin(x) * 2, Math.cos(x) * 2)).toBeCloseTo(Math.atan2(Math.sin(x), Math.cos(x)), 11);
    }
    expect([exact.atan2(0, -1), exact.atan2(0, 1), exact.atan2(-1, 0), exact.atan2(0, 0)].map((a) => a / Math.PI)).toEqual([1, 0, expect.closeTo(-0.5, 12), 0]);
  });
});

describe('challenge links', () => {
  const page = 'https://example.com/quake/';
  const read = (url: string) => readChallenge(url.slice(page.length));
  it.each(SITE_IDS)('%s comes back as it was built', (id) => {
    const site = SITES[id];
    const extra = jointsOf(site)
      .flatMap((a) => reach(site, a).map((b) => bar(a, b)))
      .filter((m) => costOf(m) === 100 && !site.start.some((s) => keyOf(s) === keyOf(m)))[2];
    for (const b of [
      { bars: site.start, gear: NO_GEAR },
      { bars: [extra, ...site.start.slice(2)], gear: { pads: true, ball: false } },
      { bars: [...site.start, extra], gear: { pads: false, ball: !!site.damper } },
    ] satisfies Build[]) {
      const url = challengeUrl(page, id, b);
      expect(url).toMatch(/^https:\/\/example\.com\/quake\/#c1=[a-z]+-[0-9a-z]*-[0-9a-z]*-[0-3]$/);
      const back = read(url);
      expect(back).toEqual({ site: id, bars: tidy(site, b.bars), gear: b.gear });
      expect(buildKey(back as Build)).toBe(buildKey(b));
      expect(costOfBuild(id, back as Build)).toBe(costOfBuild(id, b));
    }
  });
  it('counts only what was added', () => {
    const cost = (bars: Bar[], gear = NO_GEAR) => costOfBuild('shop', { bars, gear });
    expect([cost(shop.start), cost(shop.start.slice(3)), cost([...shop.start.slice(3), link(1, 0, 2, 1)]), cost(shop.start, { pads: true, ball: false })]).toEqual([0, 0, 140, 500]);
  });
  it('turns down links that are cut off, made up or too dear', () => {
    expect(readChallenge('')).toBeNull();
    expect(readChallenge('#faq')).toBeNull();
    for (const bad of ['', 'shop', 'shop--', 'castle---0', 'shop---4', 'shop-z--0', 'shop--0h1-0', 'shop--0h0h-0', 'shop--zzzz-0', 'bridge---2', 'shop---3', `shop--${'0h12'}${'0h12'}-0`]) expect([bad, readChallenge(`#c1=${bad}`)]).toEqual([bad, 'broken']);
  });
});

describe('the quake', () => {
  it('is still at first, grows level by level and stops', () => {
    expect(pushAt(0.5)).toBe(0);
    const peaks = STRENGTHS.map((_, i) => pushAt(0.9 + i * 2.4 + 2));
    expect([...peaks].sort((a, b) => a - b)).toEqual(peaks);
    expect(levelAt(QUAKE_END + 0.1)).toBe(STRENGTHS.length);
    expect(pushAt(QUAKE_END + 2)).toBe(0);
  });
  it('moves further when slow and pushes harder when fast', () => {
    const times = Array.from({ length: 2400 }, (_, i) => 14 + i / 2400);
    const far = (s: Shake) => Math.max(...times.map((t) => Math.abs(tableX(t, 6, s))));
    const hard = (s: Shake) => Math.max(...times.map((t) => Math.abs(tableX(t + 0.01, 6, s) - 2 * tableX(t, 6, s) + tableX(t - 0.01, 6, s)) * 1e4));
    expect(far('slow')).toBeGreaterThan(far('fast') * 4);
    expect(hard('fast')).toBeGreaterThan(hard('slow') * 2);
  });
});

describe('on the table', () => {
  beforeAll(() => RAPIER.init());
  const run = (site: Site, shake: Shake, extra: Bar[] = [], gear: Gear = NO_GEAR, bars = tidy(site, [...site.start, ...extra])) => {
    const h = new House(RAPIER, site, bars, {}, gear, shake);
    while (!h.over) h.step();
    const v = h.verdict;
    h.dispose();
    return { level: v.fell ? (v.survived ? STRENGTHS[v.survived - 1] : null) : 'all', first: v.first === null ? null : bars[v.first] };
  };
  const both = (id: SiteId, extra: Bar[] = [], gear: Gear = NO_GEAR) => (['slow', 'fast'] as const).map((s) => run(SITES[id], s, extra, gear).level);
  const pads: Gear = { pads: true, ball: false };
  const ball: Gear = { pads: false, ball: true };

  // What each stands through, slow and fast: as it starts, on pads, and with the ball.
  it.each([
    ['shop', ['5-', 'all'], ['6+', 'all'], ['6-', 'all']],
    ['bridge', ['5+', 'all'], ['all', 'all'], null],
    ['pyramid', ['6+', '6-'], ['all', 'all'], ['all', '6-']],
    ['neighbors', ['5+', '6+'], ['all', 'all'], ['all', '6+']],
    ['tower', ['5+', 'all'], ['all', 'all'], ['6+', '6+']],
    ['water', ['5-', '6-'], ['5+', 'all'], ['5+', '6-']],
  ] as const)('%s by itself, on pads and with the ball', (id, plain, padded, hung) => {
    expect(both(id)).toEqual(plain);
    expect(both(id, [], pads)).toEqual(padded);
    if (hung) expect(both(id, [], ball)).toEqual(hung);
    else expect(SITES[id].damper).toBeNull();
  });

  // Ways through both quakes within the money: bars only, one more bar with the pads, and the ball with some bars.
  it.each([
    ['shop', [link(0, 0, 1, 1), link(1, 1, 2, 3)], [link(3, 0, 3, 1)], [link(5, 0, 4, 1)]],
    ['bridge', [link(1, 2, 3, 3)], [], null],
    ['pyramid', [link(3, 1, 4, 2)], [], [link(3, 1, 4, 2)]],
    ['neighbors', [link(3, 3, 2, 4)], [], [link(2, 0, 1, 1)]],
    ['tower', [link(0, 0, 1, 2), link(4, 0, 3, 2)], [], [link(0, 3, 1, 5)]],
    ['water', [link(2, 0, 2, 1), link(2, 3, 3, 4)], [link(2, 3, 2, 4)], [link(2, 3, 3, 4), link(2, 0, 2, 1)]],
  ] as const)('%s can be saved from both', (id, plain, padded, hung) => {
    for (const [extra, gear, cost] of [
      [plain, NO_GEAR, 0],
      [padded, pads, GEAR_COST.pads],
      [hung, ball, GEAR_COST.ball],
    ] as const) {
      if (!extra) continue;
      expect(totalCost([...extra]) + cost).toBeLessThanOrEqual(MONEY);
      expect(both(id, [...extra], gear)).toEqual(['all', 'all']);
    }
  });

  const braced = [link(1, 0, 2, 1), link(4, 0, 3, 1), link(2, 1, 3, 2), link(2, 2, 3, 3)];
  it('turns the shop around when it is braced stiff: safe when slow, down when fast', () => expect(both('shop', braced)).toEqual(['all', '5+']));
  it('breaks the shortest pier of the bridge first', () => expect(run(bridge, 'slow').first).toEqual(link(1, 2, 1, 3)));
  it('does the same whatever order it was built in', () => {
    const mixed = [...braced, ...shop.start].reverse();
    expect(run(shop, 'fast', [], NO_GEAR, tidy(shop, mixed))).toEqual(run(shop, 'fast', braced));
  });
  it('does the same every time', () => expect(run(shop, 'fast', braced)).toEqual(run(shop, 'fast', braced)));
  it('drops at once without any bars', () => expect(run(shop, 'slow', [], NO_GEAR, [])).toEqual({ level: null, first: null }));
});
