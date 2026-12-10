import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  checkNames,
  finalSwap,
  formatClock,
  formatResult,
  giftOf,
  newStealGame,
  openGift,
  parseNames,
  parseRules,
  randomInt,
  restoreStealGame,
  rollDie,
  secondsLeft,
  shuffle,
  stealBlock,
  stealGift,
  type StealGame,
  type StealSettings,
} from './logic';

const NAMES = ['Ana', 'Ben', 'Cai', 'Dee'];
const start = (settings: StealSettings = DEFAULT_SETTINGS, names = NAMES) => newStealGame(names, settings, names);
const holderOf = (game: StealGame, id: number) => game.players[game.gifts.find((g) => g.id === id)!.holder];

describe('randomInt and shuffle', () => {
  it('stays in range and rejects the biased top of the range', () => {
    const values = [0xffff_ffff, 5];
    const random = (b: Uint32Array) => {
      b[0] = values.shift()!;
    };
    // 0xffffffff is at or above the largest multiple of 6, so it is redrawn.
    expect(randomInt(6, random)).toBe(5);
  });

  it('is roughly uniform', () => {
    const counts = Array(6).fill(0);
    for (let i = 0; i < 60_000; i++) counts[rollDie() - 1]++;
    for (const c of counts) expect(c).toBeGreaterThan(9_000);
  });

  it('keeps every item when shuffling', () => {
    expect(shuffle(NAMES).sort()).toEqual([...NAMES].sort());
  });
});

describe('names', () => {
  it('trims, drops blanks and repeats', () => {
    expect(parseNames(' Ana \n\nBen\nAna\r\nCai ')).toEqual(['Ana', 'Ben', 'Cai']);
  });

  it('needs at least two people', () => {
    expect(checkNames(['Ana'])).toBe('tooFew');
    expect(checkNames(['Ana', 'Ben'])).toBeNull();
    expect(checkNames(Array.from({ length: 61 }, (_, i) => `p${i}`))).toBe('tooMany');
  });
});

describe('steal game', () => {
  it('moves the turn on only when a new gift is opened', () => {
    let g = openGift(start(), 'Candle'); // Ana opens 1
    expect(g.active).toBe(1);
    g = stealGift(g, 1); // Ben steals the candle from Ana
    expect(holderOf(g, 1)).toBe('Ben');
    expect(g.active).toBe(0); // Ana chooses again
    expect(g.turn).toBe(1);
    g = openGift(g, 'Socks'); // Ana opens 2
    expect(g.turn).toBe(2);
    expect(g.active).toBe(2); // Cai's turn
    expect(giftOf(g, 0)?.label).toBe('Socks');
  });

  it('stops the player who lost a gift from taking it straight back', () => {
    let g = openGift(start());
    g = stealGift(g, 1); // Ben takes gift 1 from Ana
    expect(stealBlock(g, g.gifts[0])).toBe('blocked');
    expect(() => stealGift(g, 1)).toThrow();
    g = openGift(g); // Ana opens gift 2, Cai's turn
    expect(stealBlock(g, g.gifts[0])).toBeNull(); // the block ends with the chain
  });

  it('allows a steal back when that rule is off', () => {
    let g = openGift(start({ ...DEFAULT_SETTINGS, noStealBack: false }));
    g = stealGift(g, 1);
    g = stealGift(g, 1);
    expect(holderOf(g, 1)).toBe('Ana');
    expect(g.active).toBe(1);
  });

  it('locks a gift after the maximum number of steals', () => {
    let g = openGift(start({ ...DEFAULT_SETTINGS, maxSteals: 2 }), 'Lamp'); // Ana: lamp
    g = stealGift(g, 1); // Ben steals (1)
    g = openGift(g); // Ana opens 2; Cai's turn
    g = stealGift(g, 1); // Cai steals the lamp from Ben (2): locked
    expect(g.events.at(-1)).toMatchObject({ type: 'steal', locked: true });
    expect(stealBlock(g, g.gifts[0])).toBe('locked'); // Ben, who lost it, sees it locked
    g = openGift(g); // Ben opens 3; Dee's turn
    expect(stealBlock(g, g.gifts[0])).toBe('locked');
    expect(() => stealGift(g, 1)).toThrow();
  });

  it('has no limit when maxSteals is null', () => {
    let g = openGift(start({ ...DEFAULT_SETTINGS, maxSteals: null, noStealBack: false }));
    for (let i = 0; i < 20; i++) g = stealGift(g, 1);
    expect(g.gifts[0].steals).toBe(20);
  });

  it('always leaves the active player an unopened gift', () => {
    for (let round = 0; round < 200; round++) {
      let g = newStealGame(['a', 'b', 'c', 'd', 'e', 'f'], { maxSteals: 2, noStealBack: true, finalSwap: false });
      let guard = 0;
      while (g.phase === 'play' && guard++ < 500) {
        expect(giftOf(g, g.active)).toBeUndefined();
        const options = g.gifts.filter((gift) => stealBlock(g, gift) === null);
        g = options.length > 0 && randomInt(2) === 0 ? stealGift(g, options[randomInt(options.length)].id) : openGift(g);
      }
      expect(g.phase).toBe('done');
      // Everyone ends with exactly one gift.
      expect(new Set(g.gifts.map((x) => x.holder)).size).toBe(6);
    }
  });

  it('offers the first player a final swap', () => {
    let g = start(DEFAULT_SETTINGS, ['Ana', 'Ben']);
    g = openGift(g, 'A');
    g = openGift(g, 'B');
    expect(g.phase).toBe('final');
    expect(g.active).toBe(0);
    g = finalSwap(g, 2);
    expect(g.phase).toBe('done');
    expect(giftOf(g, 0)?.label).toBe('B');
    expect(giftOf(g, 1)?.label).toBe('A');
    expect(g.events.at(-1)).toEqual({ type: 'swap', player: 0, with: 1, took: 2, gave: 1 });
  });

  it('lets the first player keep their gift', () => {
    let g = openGift(openGift(start(DEFAULT_SETTINGS, ['Ana', 'Ben'])));
    g = finalSwap(g, null);
    expect(g.phase).toBe('done');
    expect(g.events.at(-1)).toEqual({ type: 'keep', player: 0 });
  });

  it('skips the final swap when it is off or nothing can be taken', () => {
    expect(openGift(openGift(start({ ...DEFAULT_SETTINGS, finalSwap: false }, ['Ana', 'Ben']))).phase).toBe('done');
    // Ana's gift gets locked: she cannot give it away.
    let g = openGift(start({ ...DEFAULT_SETTINGS, maxSteals: 1 }, ['Ana', 'Ben', 'Cai']));
    g = openGift(g); // Ben opens 2
    g = stealGift(g, 2); // Cai takes Ben's (locked)
    g = stealGift(g, 1); // Ben takes Ana's (locked)
    g = openGift(g); // Ana opens 3
    expect(g.phase).toBe('done');
  });

  it('refuses moves outside their phase', () => {
    const done = openGift(openGift(start({ ...DEFAULT_SETTINGS, finalSwap: false }, ['Ana', 'Ben'])));
    expect(() => openGift(done)).toThrow();
    expect(() => finalSwap(start(), null)).toThrow();
  });

  it('cleans gift labels', () => {
    const g = openGift(start(), `  big   ${'x'.repeat(60)} `);
    expect(g.gifts[0].label.startsWith('big x')).toBe(true);
    expect([...g.gifts[0].label].length).toBe(40);
  });

  it('formats the result in turn order', () => {
    const g = openGift(openGift(start({ ...DEFAULT_SETTINGS, finalSwap: false }, ['Ana', 'Ben']), 'Mug'));
    expect(formatResult(g, (gift) => gift.label || `#${gift.id}`)).toBe('1. Ana: Mug\n2. Ben: #2');
  });

  it('restores only well-formed saves', () => {
    const g = openGift(start());
    expect(restoreStealGame(JSON.parse(JSON.stringify(g)))).toEqual(g);
    expect(restoreStealGame(null)).toBeNull();
    expect(restoreStealGame({ ...g, phase: 'later' })).toBeNull();
    expect(restoreStealGame({ ...g, active: 9 })).toBeNull();
    expect(restoreStealGame({ ...g, players: ['solo'] })).toBeNull();
  });
});

describe('dice game', () => {
  const FALLBACK = ['one', 'two', 'three', 'four', 'five', 'six'];

  it('reads one rule per line, dropping a leading number', () => {
    expect(parseRules('1. Swap left\n2) Swap right\n\n4：Pass', FALLBACK)).toEqual([
      'Swap left',
      'Swap right',
      'three',
      'Pass',
      'five',
      'six',
    ]);
  });

  it('counts the clock down and formats it', () => {
    expect(secondsLeft(0, 5, 0)).toBe(300);
    expect(secondsLeft(0, 5, 299_001)).toBe(1);
    expect(secondsLeft(0, 5, 400_000)).toBe(0);
    expect(formatClock(125)).toBe('2:05');
    expect(formatClock(0)).toBe('0:00');
  });
});
