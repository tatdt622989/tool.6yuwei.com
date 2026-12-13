import { describe, expect, it } from 'vitest';
import {
  BUDGETS,
  buyTicket,
  canBuy,
  cashOut,
  CELL_COUNT,
  checkGame,
  decodeChallengeLink,
  encodeChallengeLink,
  gameStats,
  isOver,
  LUCKY_COUNT,
  luckPercentile,
  makeRng,
  normalizeChallenge,
  rankOf,
  Sampler,
  scratchMany,
  shortMoney,
  startChallenge,
  ticketFace,
  TopRun,
  toneOf,
  cellMoney,
  type Game,
} from './logic';
import { DEFAULT_GAME_ID, GAMES, PUBLISHED_WIN_RATE } from './games';

/** 1,000 tickets at NT$100: one 10,000, ten 1,000, a hundred 200 and two hundred 100. */
const SMALL: Game = {
  id: 'small',
  name: '測試小獎',
  price: 100,
  released: '2026-01-06',
  tickets: 1000,
  prizes: [
    { amount: 10_000, count: 1 },
    { amount: 1_000, count: 10 },
    { amount: 200, count: 100 },
    { amount: 100, count: 200 },
  ],
};

/** A game where every ticket wins exactly its price back. */
const SURE: Game = { id: 'sure', name: '包回本', price: 500, released: '2026-01-06', tickets: 10, prizes: [{ amount: 500, count: 10 }] };

const seeded = (n = 1) => makeRng([n, n * 7 + 1, n * 13 + 5, n * 31 + 9]);

describe('gameStats', () => {
  it('works out odds and expected value from the prize table', () => {
    const s = gameStats(SMALL);
    expect(s.winners).toBe(311);
    expect(s.totalPrize).toBe(10_000 + 10_000 + 20_000 + 20_000);
    expect(s.winRate).toBeCloseTo(0.311);
    expect(s.breakEvenRate).toBeCloseTo(0.311);
    expect(s.profitRate).toBeCloseTo(0.111);
    expect(s.expectedPrize).toBeCloseTo(60);
    expect(s.expectedNet).toBeCloseTo(-40);
    expect(s.returnPer100).toBeCloseTo(60);
    expect(s.topPrize).toBe(10_000);
    expect(s.topCount).toBe(1);
    expect(s.topOneIn).toBe(1000);
  });

  it('counts a prize equal to the price as breaking even, not as profit', () => {
    const s = gameStats(SURE);
    expect(s.breakEvenRate).toBe(1);
    expect(s.profitRate).toBe(0);
    expect(s.expectedNet).toBe(0);
  });
});

describe('checkGame', () => {
  it('accepts a sound table', () => {
    expect(checkGame(SMALL)).toEqual([]);
  });

  it('catches tables out of order, bad counts and too many winners', () => {
    expect(checkGame({ ...SMALL, prizes: [...SMALL.prizes].reverse() }).length).toBeGreaterThan(0);
    expect(checkGame({ ...SMALL, prizes: [{ amount: 100, count: 0 }] }).length).toBeGreaterThan(0);
    expect(checkGame({ ...SMALL, tickets: 300 })).toContain('small: more winners than tickets');
    expect(checkGame({ ...SMALL, id: 'Bad Id' }).length).toBeGreaterThan(0);
  });
});

describe('makeRng', () => {
  it('repeats for the same seed and stays in [0, 1)', () => {
    const a = seeded(3);
    const b = seeded(3);
    for (let i = 0; i < 1000; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('is roughly uniform', () => {
    const rng = seeded(9);
    const bins = new Array(10).fill(0);
    for (let i = 0; i < 100_000; i++) bins[Math.floor(rng() * 10)]++;
    for (const n of bins) expect(Math.abs(n - 10_000)).toBeLessThan(500);
  });
});

describe('Sampler', () => {
  it('draws each tier in proportion to its count', () => {
    const sampler = new Sampler(SMALL);
    const rng = seeded(4);
    const counts = new Map<number, number>();
    const n = 400_000;
    for (let i = 0; i < n; i++) {
      const p = sampler.draw(rng);
      counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    expect((counts.get(0) ?? 0) / n).toBeCloseTo(0.689, 2);
    expect((counts.get(100) ?? 0) / n).toBeCloseTo(0.2, 2);
    expect((counts.get(200) ?? 0) / n).toBeCloseTo(0.1, 2);
    expect((counts.get(1_000) ?? 0) / n).toBeCloseTo(0.01, 2);
    expect((counts.get(10_000) ?? 0) / n).toBeCloseTo(0.001, 3);
  });

  it('never returns "no prize" when every ticket wins', () => {
    const sampler = new Sampler(SURE);
    const rng = seeded(2);
    for (let i = 0; i < 1000; i++) expect(sampler.draw(rng)).toBe(500);
  });
});

describe('scratchMany', () => {
  it('adds up spending, winnings and tiers', () => {
    const t = scratchMany(SMALL, 50_000, seeded(5));
    expect(t.tickets).toBe(50_000);
    expect(t.spent).toBe(5_000_000);
    expect(t.net).toBe(t.won - t.spent);
    const fromTiers = t.tierCounts.reduce((sum, n, i) => sum + n * SMALL.prizes[i].amount, 0);
    expect(fromTiers).toBe(t.won);
    // The average prize lands near the expected NT$60.
    expect(t.won / t.tickets).toBeGreaterThan(50);
    expect(t.won / t.tickets).toBeLessThan(70);
    expect(t.best).toBe(10_000);
  });

  it('counts tickets that pay back at least their price', () => {
    const t = scratchMany(SURE, 20, seeded(1));
    expect(t.breakEven).toBe(20);
    expect(t.net).toBe(0);
  });
});

describe('TopRun', () => {
  it('stops on the first top prize, in chunks', () => {
    const run = new TopRun(SMALL);
    const rng = seeded(6);
    let steps = 0;
    while (!run.step(rng, 100)) steps++;
    expect(run.done).toBe(true);
    expect(run.tally.tierCounts[0]).toBe(1);
    expect(run.tally.best).toBe(10_000);
    expect(steps).toBeLessThan(1000);
  });

  it('takes about as many tickets as the odds say, on average', () => {
    const rng = seeded(8);
    let total = 0;
    const runs = 300;
    for (let i = 0; i < runs; i++) {
      const run = new TopRun(SMALL);
      while (!run.step(rng, 10_000));
      total += run.tally.tickets;
    }
    expect(total / runs).toBeGreaterThan(850);
    expect(total / runs).toBeLessThan(1150);
  });
});

describe('ticketFace', () => {
  it('shows exactly one matching cell, holding the prize, on a winning ticket', () => {
    const rng = seeded(11);
    for (let i = 0; i < 200; i++) {
      const face = ticketFace(SMALL, 1_000, rng);
      expect(face.lucky).toHaveLength(LUCKY_COUNT);
      expect(face.cells).toHaveLength(CELL_COUNT);
      const matches = face.cells.filter((c) => face.lucky.includes(c.number));
      expect(matches).toHaveLength(1);
      expect(matches[0].win).toBe(true);
      expect(matches[0].amount).toBe(1_000);
      expect(new Set(face.cells.map((c) => c.number)).size).toBe(CELL_COUNT);
    }
  });

  it('shows no matching cell on a losing ticket, but decoy amounts from the game', () => {
    const rng = seeded(12);
    const amounts = SMALL.prizes.map((p) => p.amount);
    for (let i = 0; i < 200; i++) {
      const face = ticketFace(SMALL, 0, rng);
      expect(face.cells.some((c) => face.lucky.includes(c.number) || c.win)).toBe(false);
      for (const c of face.cells) expect(amounts).toContain(c.amount);
    }
  });
});

describe('red-envelope challenge', () => {
  it('pays for tickets, adds prizes and tracks the expected balance', () => {
    let s = startChallenge(1000);
    s = buyTicket(s, SMALL, 0);
    s = buyTicket(s, SMALL, 1_000);
    expect(s.balance).toBe(1000 - 200 + 1_000);
    expect(s.tickets).toBe(2);
    expect(s.won).toBe(1_000);
    expect(s.best).toBe(1_000);
    expect(s.bought).toEqual({ small: 2 });
    expect(s.expected).toBeCloseTo(1000 - 80);
  });

  it('refuses a ticket the balance cannot pay for, or after cashing out', () => {
    let s = startChallenge(3000);
    s = { ...s, balance: 400 };
    expect(canBuy(s, SURE)).toBe(false);
    expect(buyTicket(s, SURE, 500)).toBe(s);
    s = cashOut(startChallenge(3000));
    expect(canBuy(s, SMALL)).toBe(false);
  });

  it('ends when nothing is affordable or the player stops', () => {
    expect(isOver({ ...startChallenge(3000), balance: 99 }, [SMALL, SURE])).toBe(true);
    expect(isOver({ ...startChallenge(3000), balance: 100 }, [SMALL, SURE])).toBe(false);
    expect(isOver(cashOut(startChallenge(3000)), [SMALL])).toBe(true);
  });

  it('ranks the ending balance', () => {
    expect(rankOf(10_000, 20_000)).toBe('god');
    expect(rankOf(10_000, 10_100)).toBe('up');
    expect(rankOf(10_000, 10_000)).toBe('even');
    expect(rankOf(10_000, 5_000)).toBe('half');
    expect(rankOf(10_000, 80)).toBe('little');
    expect(rankOf(10_000, 0)).toBe('broke');
  });

  it('offers only the fixed budgets', () => {
    expect(BUDGETS).toContain(10_000);
  });

  it('restores a saved challenge and rejects a broken one', () => {
    let s = startChallenge(10_000);
    s = buyTicket(s, SMALL, 200);
    s = buyTicket(s, SURE, 500);
    expect(normalizeChallenge(JSON.parse(JSON.stringify(s)), [SMALL, SURE])).toEqual(s);
    expect(normalizeChallenge({ ...s, budget: 1234 }, [SMALL, SURE])).toBeNull();
    expect(normalizeChallenge({ ...s, tickets: 5 }, [SMALL, SURE])).toBeNull();
    expect(normalizeChallenge({ ...s, bought: { gone: 2 } }, [SMALL, SURE])).toBeNull();
    expect(normalizeChallenge('nope', [SMALL])).toBeNull();
  });
});

describe('luckPercentile', () => {
  it('puts a big win near the top and nothing near the bottom', () => {
    const lucky = luckPercentile({ small: 10 }, 10_000, [SMALL], seeded(13));
    const unlucky = luckPercentile({ small: 10 }, 0, [SMALL], seeded(13));
    expect(lucky).toBeGreaterThan(0.95);
    expect(unlucky).toBeLessThan(0.05);
  });

  it('is a coin flip when every outcome is the same', () => {
    expect(luckPercentile({ sure: 3 }, 1500, [SURE], seeded(1))).toBe(0.5);
  });
});

describe('friend link', () => {
  it('round-trips', () => {
    const hash = '#' + encodeChallengeLink({ budget: 10_000, balance: 3_200, tickets: 23 });
    expect(hash).toBe('#sr=10000-3200-23');
    expect(decodeChallengeLink(hash, 20_000_000)).toEqual({ budget: 10_000, balance: 3_200, tickets: 23 });
  });

  it('rejects links that cannot be real', () => {
    expect(decodeChallengeLink('#sr=12345-0-1', 1000)).toBeNull();
    expect(decodeChallengeLink('#sr=3000-0-0', 1000)).toBeNull();
    expect(decodeChallengeLink('#sr=3000-999999-1', 1000)).toBeNull();
    expect(decodeChallengeLink('#sr=3000-abc-1', 1000)).toBeNull();
    expect(decodeChallengeLink('#card=xyz', 1000)).toBeNull();
    expect(decodeChallengeLink('', 1000)).toBeNull();
  });
});

describe('shortMoney', () => {
  it('reads like people say it', () => {
    expect(shortMoney(3_200)).toBe('3,200');
    expect(shortMoney(54_000)).toBe('5.4 萬');
    expect(shortMoney(-68_000)).toBe('-6.8 萬');
    expect(shortMoney(20_000_000)).toBe('2,000 萬');
    expect(shortMoney(2_470_000_000)).toBe('24.7 億');
    expect(shortMoney(0)).toBe('0');
  });
});

describe('game data', () => {
  it('has sound tables with unique ids and a default game', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length);
    expect(GAMES.some((g) => g.id === DEFAULT_GAME_ID)).toBe(true);
    for (const game of GAMES) expect(checkGame(game)).toEqual([]);
  });

  it('matches every published win rate', () => {
    for (const game of GAMES) {
      const published = PUBLISHED_WIN_RATE[game.id];
      expect(published, game.id).toBeDefined();
      expect(Math.abs(gameStats(game).winRate * 100 - published), game.id).toBeLessThan(0.005);
    }
  });

  it('matches the press release for the NT$2,000 game', () => {
    const s = gameStats(GAMES.find((g) => g.id === 'g5126')!);
    expect(s.totalPrize).toBe(17_249_530_000);
    expect(s.winners).toBe(7_972_734);
    expect(s.topCount).toBe(10);
  });

  it('pays back less than it costs, every game', () => {
    for (const game of GAMES) expect(gameStats(game).expectedNet, game.id).toBeLessThan(0);
  });
});

describe('look', () => {
  it('colours tickets by price and prints short amounts', () => {
    expect(toneOf(2000)).toBe('gold');
    expect(toneOf(100)).toBe('rose');
    expect(cellMoney(20_000_000)).toBe('2000萬');
    expect(cellMoney(30_000)).toBe('3萬');
    expect(cellMoney(5_000)).toBe('5,000');
    expect(cellMoney(15_000)).toBe('15,000');
  });
});
