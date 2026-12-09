import { describe, expect, it } from 'vitest';
import {
  DT,
  GAUGE_MAX,
  ITEMS,
  MAX_TRIES,
  SHRED_ITEMS,
  duelRival,
  duelWinner,
  envelope,
  formatLoad,
  formatSeconds,
  gaugeShare,
  lineupQuery,
  newRun,
  parseLineup,
  restGap,
  section,
  seedOf,
  simulate,
  startRun,
  stepRun,
  type ItemId,
  type RunEvent,
} from './logic';

/** What every thing does on its own: shredded or not, and in how many tries. */
const runs = Object.fromEntries(SHRED_ITEMS.map((id) => [id, simulate([id])])) as Record<ItemId, ReturnType<typeof simulate>>;

describe('the machine', () => {
  it('reaches as far as its hooks right over a shaft, and less out to the side', () => {
    expect(envelope(0.31)).toBeCloseTo(0.43);
    expect(envelope(0)).toBeLessThan(envelope(0.2));
    expect(envelope(5)).toBeCloseTo(0.43);
  });

  it('gives every thing a cross-section that starts and ends at its own profile', () => {
    for (const id of SHRED_ITEMS) {
      const spec = ITEMS[id];
      for (const k of [0.1, 0.5, 0.9]) {
        const a = section(spec, k);
        expect(a).toBeGreaterThan(0);
        expect(a).toBeLessThanOrEqual(1.0001);
      }
      // Resting on the hooks, never inside them.
      expect(restGap(spec)).toBeGreaterThan(0);
    }
  });
});

describe('a run', () => {
  it('finishes every thing within half a minute', () => {
    for (const id of SHRED_ITEMS) expect(runs[id].phase, id).toBe('done');
    for (const id of SHRED_ITEMS) expect(runs[id].took, id).toBeLessThan(30);
  });

  it('shreds soft and ordinary things in one go without an overload', () => {
    for (const id of ['watermelon', 'coconut', 'basketball', 'teddy', 'foam', 'box', 'bottle', 'cans', 'glass', 'cds', 'pencils', 'keyboard', 'paper', 'ice', 'plank', 'drive', 'toycar'] as ItemId[]) {
      expect(runs[id].outcome, id).toBe('shredded');
      expect(runs[id].tries, id).toBe(0);
      expect(runs[id].peak, id).toBeLessThan(1);
    }
  });

  it('needs a second bite for the tyre, after stopping and backing up once', () => {
    expect(runs.tyre.outcome).toBe('shredded');
    expect(runs.tyre.tries).toBeGreaterThanOrEqual(1);
    expect(runs.tyre.tries).toBeLessThan(MAX_TRIES);
    expect(runs.tyre.peak).toBeGreaterThan(1);
  });

  it('gives up on the bowling ball and the steel bar after three overloads', () => {
    for (const id of ['bowling', 'steel'] as ItemId[]) {
      expect(runs[id].outcome, id).toBe('jammed');
      expect(runs[id].tries, id).toBe(MAX_TRIES);
      expect(runs[id].sides[0].done, id).toBe(false);
    }
    expect(runs.steel.peak).toBeGreaterThan(runs.bowling.peak);
  });

  it('loads the motor more for harder things', () => {
    expect(runs.foam.peak).toBeLessThan(runs.watermelon.peak);
    expect(runs.watermelon.peak).toBeLessThan(runs.plank.peak);
    expect(runs.plank.peak).toBeLessThan(runs.toycar.peak);
  });

  it('goes stop, backwards, pause, forwards again after an overload', () => {
    const run = newRun(['tyre']);
    startRun(run);
    const seen: RunEvent['type'][] = [];
    for (let i = 0; i < 20 / DT && run.phase !== 'done'; i++) {
      stepRun(run);
      for (const e of run.events) seen.push(e.type);
    }
    const order = seen.filter((t) => ['overload', 'reverse', 'retry'].includes(t));
    expect(order.slice(0, 3)).toEqual(['overload', 'reverse', 'retry']);
    expect(seen).toContain('gone');
  });

  it('comes out the same every time', () => {
    const a = simulate(['bowling']);
    const b = simulate(['bowling']);
    expect(a.took).toBe(b.took);
    expect(a.peak).toBe(b.peak);
    expect(seedOf(['tyre', 'steel'])).not.toBe(seedOf(['steel', 'tyre']));
  });
});

describe('a duel', () => {
  it('shares one motor: the harder thing is the one that sends the load up', () => {
    const run = simulate(['watermelon', 'steel']);
    expect(run.outcome).toBe('jammed');
    expect(duelWinner(run)).toBe(1);
    const fair = simulate(['ice', 'plank']);
    expect(duelWinner(fair)).toBe(1);
  });

  it('calls it a tie for two of the same', () => {
    expect(duelWinner(simulate(['foam', 'foam']))).toBeNull();
  });

  it('always offers a different rival', () => {
    for (const id of SHRED_ITEMS) expect(duelRival(id)).not.toBe(id);
  });
});

describe('links and display', () => {
  it('writes and reads the lineup in the address', () => {
    expect(lineupQuery('single', ['tyre'])).toBe('?single=tyre');
    expect(parseLineup(lineupQuery('duel', ['steel', 'bowling']))).toEqual({ mode: 'duel', ids: ['steel', 'bowling'] });
    expect(parseLineup('?single=phone')).toBeNull();
    expect(parseLineup('?duel=tyre')).toBeNull();
    expect(parseLineup('?utm_source=youtube')).toBeNull();
  });

  it('shows load and time plainly', () => {
    expect(formatLoad(0.644)).toBe('64%');
    expect(formatLoad(-0.1)).toBe('0%');
    expect(formatSeconds(2.04)).toBe('2.0');
    expect(gaugeShare(GAUGE_MAX * 2)).toBe(1);
    expect(gaugeShare(1)).toBeCloseTo(1 / GAUGE_MAX);
  });
});
