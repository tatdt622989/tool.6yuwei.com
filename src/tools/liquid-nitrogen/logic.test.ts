import { describe, expect, it } from 'vitest';
import {
  LEIDENFROST_K,
  LN2_C,
  PEAK_K,
  ROOM_C,
  SPECS,
  THINGS,
  THROUGH,
  balloonSize,
  boilFlux,
  coreC,
  duelWinner,
  endOf,
  enthalpy,
  formatClock,
  formatSpeed,
  frozenBody,
  frozenShare,
  lineupQuery,
  makeBody,
  parseLineup,
  settledCold,
  settledWarm,
  stepBody,
  superconducting,
  tempOf,
  timeTo,
} from './logic';

const minutes = (id: (typeof THINGS)[number]) => timeTo(id, 'ln2', settledCold) / 60;

describe('boiling', () => {
  it('has no jumps where the vapour film collapses', () => {
    for (const k of [PEAK_K, LEIDENFROST_K]) {
      const a = boilFlux(k - 1e-6);
      const b = boilFlux(k + 1e-6);
      expect(Math.abs(a - b) / b).toBeLessThan(1e-3);
    }
  });

  it('takes heat slowly through the film and fastest just after it collapses', () => {
    expect(boilFlux(0)).toBe(0);
    expect(boilFlux(200)).toBeLessThan(boilFlux(PEAK_K) / 4);
    expect(boilFlux(PEAK_K)).toBeGreaterThan(boilFlux(LEIDENFROST_K) * 10);
  });
});

describe('heat', () => {
  it('turns temperature into heat and back', () => {
    for (const id of ['tomato', 'spoon', 'ball'] as const) {
      const s = SPECS[id].stuff;
      for (const c of [ROOM_C, 5, 0.2, -0.5, -2, -40, -150, LN2_C]) expect(tempOf(s, enthalpy(s, c))).toBeCloseTo(c, 1);
    }
  });

  it('gives the same result in big steps or small ones', () => {
    const big = makeBody('banana');
    const small = makeBody('banana');
    stepBody(big, 'ln2', 120);
    for (let i = 0; i < 2400; i++) stepBody(small, 'ln2', 0.05);
    expect(Math.abs(coreC(big) - coreC(small))).toBeLessThan(1);
  });

  it('freezes thin things in seconds and fruit in minutes', () => {
    expect(minutes('lettuce')).toBeLessThan(1);
    expect(minutes('rose')).toBeLessThan(2);
    expect(minutes('spoon')).toBeLessThan(2);
    const banana = minutes('banana');
    expect(banana).toBeGreaterThan(4);
    expect(banana).toBeLessThan(15);
    expect(minutes('tomato')).toBeGreaterThan(banana);
  });

  it('ends the soak frozen through and very cold', () => {
    const b = makeBody('egg');
    stepBody(b, 'ln2', timeTo('egg', 'ln2', settledCold));
    expect(frozenShare(b)).toBeGreaterThanOrEqual(THROUGH);
    expect(coreC(b)).toBeLessThan(-150);
  });
});

describe('balloon', () => {
  it('shrinks to almost nothing in the nitrogen and fills out again as it warms', () => {
    const b = makeBody('balloon');
    stepBody(b, 'ln2', 60);
    expect(balloonSize(b.gas)).toBeLessThan(0.05);
    const warm = timeTo('balloon', 'air', settledWarm, b);
    expect(warm).toBeGreaterThan(30);
    expect(balloonSize(b.gas)).toBeGreaterThan(0.97);
  });
});

describe('superconductor', () => {
  it('floats only once it is cold enough, and drops as it warms', () => {
    const b = makeBody('magnet');
    expect(superconducting(b)).toBe(false);
    stepBody(b, 'ln2', 240);
    expect(superconducting(b)).toBe(true);
    timeTo('magnet', 'air', settledWarm, b);
    expect(superconducting(b)).toBe(false);
  });

  it('does not end warming at once when it never floated', () => {
    const b = makeBody('magnet');
    stepBody(b, 'ln2', 5);
    expect(superconducting(b)).toBe(false);
    expect(settledWarm(b, false)).toBe(false);
  });
});

describe('blows', () => {
  it('breaks frozen things and leaves steel alone', () => {
    expect(endOf('rose', 'hit', 1)).toBe('shatter');
    expect(endOf('spoon', 'hit', 1)).toBe('hold');
    expect(endOf('spoon', 'drop', 1)).toBe('hold');
    expect(endOf('magnet', 'hit', 1)).toBe('shatter');
  });

  it('lets frozen grapes bounce off the block like marbles', () => {
    expect(endOf('grapes', 'drop', 1)).toBe('hold');
    expect(endOf('grapes', 'hit', 1)).toBe('shatter');
  });

  it('treats something barely cooled as soft', () => {
    expect(['squash', 'hold', 'bounce']).toContain(endOf('tomato', 'hit', 0));
    expect(['squash', 'hold', 'bounce']).toContain(endOf('ball', 'drop', 0));
  });

  it('gives a duel to the one that broke worse', () => {
    expect(duelWinner('shatter', 'hold')).toBe(0);
    expect(duelWinner('crack', 'shatter')).toBe(1);
    expect(duelWinner('crack', 'burst')).toBeNull();
  });

  it('starts every thing at room temperature and settles every thing cold', () => {
    for (const id of THINGS) {
      expect(coreC(makeBody(id))).toBeCloseTo(ROOM_C, 0);
      expect(settledCold(frozenBody(id))).toBe(true);
    }
  });
});

describe('links', () => {
  it('reads back what it writes', () => {
    expect(parseLineup(lineupQuery('single', ['rose']))).toEqual({ mode: 'single', ids: ['rose'] });
    expect(parseLineup(lineupQuery('duel', ['banana', 'egg'], 'drop'))).toEqual({ mode: 'duel', ids: ['banana', 'egg'], test: 'drop' });
    expect(lineupQuery('duel', ['banana', 'egg'], 'warm')).toBe('?duel=banana-egg');
  });

  it('ignores links it does not know', () => {
    expect(parseLineup('?single=cat')).toBeNull();
    expect(parseLineup('?duel=rose')).toBeNull();
    expect(parseLineup('?duel=rose-egg&test=burn')).toEqual({ mode: 'duel', ids: ['rose', 'egg'] });
    expect(parseLineup('')).toBeNull();
  });
});

describe('display', () => {
  it('writes clocks and speeds', () => {
    expect(formatClock(42.7)).toBe('0:42');
    expect(formatClock(185)).toBe('3:05');
    expect(formatClock(4350)).toBe('1:12:30');
    expect(formatSpeed(2.14)).toBe('×2.1');
    expect(formatSpeed(48.6)).toBe('×49');
  });
});
