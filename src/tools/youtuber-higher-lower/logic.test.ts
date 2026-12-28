import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isReleased, UNRELEASED } from '../../config/unreleased';
import type { Card } from '../youtuber-gacha/channels';
import pool from '../youtuber-gacha/data.json';
import { fullCount } from './board';
import { writeDailyFiles } from './daily-files';
import i18n from './i18n';
import {
  addDays,
  buildDaily,
  cardQuestion,
  challengeHash,
  correctSide,
  gap,
  isDate,
  isFresh,
  outcome,
  pointsToWin,
  readChallenge,
  readDaily,
  readMarks,
  score,
  shareText,
  squares,
  streakOrder,
  streakPair,
  taiwanDate,
  type Pair,
} from './logic';
import meta from './meta';

const REAL = pool as { updated: string; cards: Card[] };
const card = (id: string, s: number): Card => ({ id, t: `頻道 ${id}`, s, c: 'fun' });
/** 40 channels from 100,000 up, each 15% larger than the one before. */
const FAKE = { updated: '2026-12-01', cards: Array.from({ length: 40 }, (_, i) => card(`c${i}`, Math.round(100_000 * 1.15 ** i))) };
const gaps = (pairs: Pair[]) => pairs.map(([a, b]) => gap(a.s, b.s));

describe('dates', () => {
  it('changes day at midnight in Taiwan', () => {
    expect(taiwanDate(new Date('2026-12-25T15:59:59Z'))).toBe('2026-12-25');
    expect(taiwanDate(new Date('2026-12-25T16:00:00Z'))).toBe('2026-12-26');
  });
  it('accepts real dates only', () => {
    expect(isDate('2028-02-29')).toBe(true);
    for (const bad of ['2026-02-29', '2026-13-01', '2026-1-1', '', null, undefined, 20261225]) expect(isDate(bad)).toBe(false);
  });
  it('adds days across months and years', () => {
    expect(addDays('2026-12-02', 30)).toBe('2027-01-01');
  });
  it('uses counts from day 0 to day 30, not day 31 and not before they were read', () => {
    expect(isFresh('2026-12-01', '2026-12-01')).toBe(true);
    expect(isFresh('2026-12-01', '2026-12-31')).toBe(true);
    expect(isFresh('2026-12-01', '2027-01-01')).toBe(false);
    expect(isFresh('2026-12-01', '2026-11-30')).toBe(false);
    expect(isFresh(undefined, '2026-12-01')).toBe(false);
    expect(isFresh('', '2026-12-01')).toBe(false);
  });
});

describe('gap', () => {
  it('is the difference divided by the larger count, either way round', () => {
    expect(gap(1_000_000, 900_000)).toBe(0.1);
    expect(gap(900_000, 1_000_000)).toBe(0.1);
    expect(gap(200_000, 50_000)).toBe(0.75);
    expect(gap(5, 5)).toBe(0);
    expect(gap(0, 0)).toBe(0);
  });
  it('knows which side has more', () => {
    expect(correctSide([card('a', 2), card('b', 1)])).toBe(0);
    expect(correctSide([card('a', 1), card('b', 2)])).toBe(1);
  });
});

describe('daily questions', () => {
  it('gives the same file for the same day and other questions on another day', () => {
    const a = buildDaily(REAL, REAL.updated)!;
    expect(buildDaily(structuredClone(REAL), REAL.updated)).toEqual(a);
    expect(buildDaily(REAL, addDays(REAL.updated, 1))!.pairs).not.toEqual(a.pairs);
  });
  it('makes ten pairs from the pool on every usable day, largest gap first, at least 0.10 apart', () => {
    const byId = new Map(REAL.cards.map((c) => [c.id, c]));
    let left = 0;
    for (let i = 0; i <= 30; i++) {
      const daily = buildDaily(REAL, addDays(REAL.updated, i))!;
      expect(daily.updated).toBe(REAL.updated);
      expect(daily.pairs).toHaveLength(10);
      const g = gaps(daily.pairs);
      expect(g).toEqual([...g].sort((x, y) => y - x));
      expect(Math.min(...g)).toBeGreaterThanOrEqual(0.1);
      // Easy to hard: the first question is clear, the last one is close.
      expect(g[0]).toBeGreaterThan(0.8);
      expect(g[9]).toBeLessThan(0.2);
      const sides = daily.pairs.flat();
      expect(new Set(sides.map((x) => x.id)).size).toBe(20);
      for (const x of sides) {
        expect(x).toEqual({ id: x.id, t: byId.get(x.id)!.t, s: byId.get(x.id)!.s });
        expect(x.s).toBeGreaterThanOrEqual(100_000);
      }
      left += daily.pairs.filter((p) => correctSide(p) === 0).length;
    }
    // The answer is not always on the same side.
    expect(left / 310).toBeGreaterThan(0.4);
    expect(left / 310).toBeLessThan(0.6);
  });
  it('makes no file from counts older than 30 days, without a date, or read after the day', () => {
    expect(buildDaily(FAKE, '2026-12-31')).not.toBeNull();
    expect(buildDaily(FAKE, '2027-01-01')).toBeNull();
    expect(buildDaily(FAKE, '2026-11-30')).toBeNull();
    expect(buildDaily({ cards: FAKE.cards }, '2026-12-01')).toBeNull();
    expect(buildDaily(FAKE, '2026-12-99')).toBeNull();
  });
  it('makes no file with fewer than ten pairs', () => {
    // Four channels far apart give 6 pairs, five give exactly 10.
    const some = (n: number) => ({ updated: '2026-12-01', cards: FAKE.cards.slice(0, n) });
    expect(buildDaily(some(4), '2026-12-01')).toBeNull();
    const five = buildDaily(some(5), '2026-12-01')!;
    expect(new Set(five.pairs.map((p) => p.map((x) => x.id).sort().join())).size).toBe(10);
    const g = gaps(five.pairs);
    expect(g).toEqual([...g].sort((x, y) => y - x));
    // Every gap below 0.10.
    const close = { updated: '2026-12-01', cards: Array.from({ length: 30 }, (_, i) => card(`x${i}`, 1_000_000 + i * 3000)) };
    expect(buildDaily(close, '2026-12-01')).toBeNull();
  });
  it('leaves out channels without a usable count', () => {
    const broken = [card('nan', NaN), card('zero', 0), card('half', 200_000.5), card('small', 99_999), { ...card('none', 1), s: undefined as unknown as number }];
    const daily = buildDaily({ updated: '2026-12-01', cards: [...broken, ...FAKE.cards] }, '2026-12-01')!;
    expect(daily.pairs.flat().filter((x) => !x.id.startsWith('c'))).toEqual([]);
  });
});

describe('reading a question file', () => {
  const good = () => structuredClone(buildDaily(FAKE, '2026-12-05')!);
  it('takes a complete file for that day', () => {
    expect(readDaily(good(), '2026-12-05')).toEqual(good());
  });
  it('refuses anything that is not ten complete questions for that day', () => {
    const edit = (change: (d: any) => void) => {
      const d = good();
      change(d);
      return readDaily(d, '2026-12-05');
    };
    expect(readDaily(good(), '2026-12-06')).toBeNull();
    expect(readDaily(null, '2026-12-05')).toBeNull();
    expect(readDaily('<html>', '2026-12-05')).toBeNull();
    expect(edit((d) => d.pairs.pop())).toBeNull();
    expect(edit((d) => delete d.pairs)).toBeNull();
    expect(edit((d) => delete d.updated)).toBeNull();
    expect(edit((d) => (d.updated = '2026-11-04'))).toBeNull();
    expect(edit((d) => (d.pairs[3][1].t = ''))).toBeNull();
    expect(edit((d) => (d.pairs[3][1].s = null))).toBeNull();
    expect(edit((d) => (d.pairs[3][1].s = d.pairs[3][0].s))).toBeNull();
    expect(edit((d) => (d.pairs[3] = [d.pairs[3][0]]))).toBeNull();
  });
});

describe('daily files', () => {
  let dir: string;
  beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), 'daily-'))));
  afterEach(() => rmSync(dir, { recursive: true }));
  const read = (date: string) => JSON.parse(readFileSync(join(dir, `${date}.json`), 'utf8'));

  it('writes one file a day until the counts are 30 days old', () => {
    const { created } = writeDailyFiles(FAKE, dir, '2026-12-01');
    expect(created).toHaveLength(31);
    expect(created.at(-1)).toBe('2026-12-31');
    expect(read('2026-12-25')).toEqual(buildDaily(FAKE, '2026-12-25'));
  });
  it('never overwrites a day, also when the pool has changed', () => {
    writeDailyFiles(FAKE, dir, '2026-12-01');
    const before = readFileSync(join(dir, '2026-12-25.json'), 'utf8');
    const later = { updated: '2026-12-20', cards: FAKE.cards.slice(5).map((c) => ({ ...c, t: `${c.t} 改名`, s: c.s + 1000 })) };
    expect(buildDaily(later, '2026-12-25')).not.toEqual(JSON.parse(before));
    const { created } = writeDailyFiles(later, dir, '2026-12-20');
    expect(readFileSync(join(dir, '2026-12-25.json'), 'utf8')).toBe(before);
    expect(created[0]).toBe('2027-01-01');
    expect(created.at(-1)).toBe('2027-01-19');
  });
  it('keeps a file through day 30 of its counts and deletes it on day 31', () => {
    writeDailyFiles(FAKE, dir, '2026-12-01');
    expect(writeDailyFiles(FAKE, dir, '2026-12-31').removed).toEqual([]);
    expect(writeDailyFiles(FAKE, dir, '2027-01-01')).toEqual({ created: [], removed: expect.arrayContaining(['2026-12-01', '2026-12-31']) });
    expect(readdirSync(dir)).toEqual([]);
  });
  it('does not bring a deleted day back with other questions', () => {
    writeDailyFiles(FAKE, dir, '2026-12-01');
    const { created } = writeDailyFiles({ ...FAKE, updated: '2026-12-28' }, dir, '2027-01-02');
    expect(created[0]).toBe('2027-01-02');
    expect(readdirSync(dir)).not.toContain('2026-12-29.json');
  });
  it('writes nothing from old counts and leaves other files alone', () => {
    writeFileSync(join(dir, 'notes.txt'), 'x');
    expect(writeDailyFiles(FAKE, dir, '2027-02-01')).toEqual({ created: [], removed: [] });
    expect(readdirSync(dir)).toEqual(['notes.txt']);
  });
});

describe('streak', () => {
  it('never shows a channel twice in a run and ends when the channels run out', () => {
    const order = streakOrder(REAL.cards);
    const shown = new Set<string>();
    const seen: string[] = [];
    for (let i = 0; ; i++) {
      const pair = streakPair(order, shown, i);
      if (!pair) break;
      expect(gap(pair[0].s, pair[1].s)).toBeGreaterThanOrEqual(0.1);
      seen.push(...pair.map((x) => x.id));
    }
    expect(seen.length).toBeGreaterThan(100);
    expect(new Set(seen).size).toBe(seen.length);
  });
  it('closes the gap as the streak grows', () => {
    for (let i = 0; i < 20; i++) {
      const pair = streakPair(streakOrder(REAL.cards), new Set(), 30)!;
      expect(gap(pair[0].s, pair[1].s)).toBeLessThanOrEqual(0.3);
    }
  });
  it('puts the larger channel on either side', () => {
    const two = [card('a', 300_000), card('b', 200_000)];
    expect(streakPair(two, new Set(), 0, () => 0.4)!.map((x) => x.id)).toEqual(['a', 'b']);
    expect(streakPair(two, new Set(), 0, () => 0.6)!.map((x) => x.id)).toEqual(['b', 'a']);
  });
});

describe('question after a card pack', () => {
  const cards = [card('a', 1_000_000), card('b', 901_000), card('c', 900_000), card('d', 500_000), card('e', 100_000)];
  const at = (id: string, today = '2026-12-31', updated: string | undefined = '2026-12-01') =>
    cardQuestion(cards.find((c) => c.id === id), { updated, cards }, today, () => 0);
  it('takes the closest channel that is at least 0.10 away, above or below', () => {
    expect(at('a')!.map((x) => x.id)).toEqual(['a', 'c']);
    expect(at('c')!.map((x) => x.id)).toEqual(['c', 'a']);
    expect(at('d')!.map((x) => x.id)).toEqual(['d', 'c']);
    expect(at('e')!.map((x) => x.id)).toEqual(['e', 'd']);
  });
  it('asks nothing when the counts are too old or undated, the card has no count, or nobody is far enough', () => {
    expect(at('a', '2027-01-01')).toBeNull();
    expect(cardQuestion(cards[0], { cards }, '2026-12-01')).toBeNull();
    expect(cardQuestion(null, { updated: '2026-12-01', cards }, '2026-12-01')).toBeNull();
    expect(cardQuestion(card('z', 0), { updated: '2026-12-01', cards }, '2026-12-01')).toBeNull();
    expect(cardQuestion(cards[0], { updated: '2026-12-01', cards: cards.slice(0, 2) }, '2026-12-01')).toBeNull();
  });
  it('can put the drawn card on either side', () => {
    expect(cardQuestion(cards[0], { updated: '2026-12-01', cards }, '2026-12-01', () => 0.9)!.map((x) => x.id)).toEqual(['c', 'a']);
  });
});

describe('challenge links', () => {
  const today = '2026-12-25';
  it('carry the day and the score only', () => {
    expect(challengeHash('2026-12-25', 7)).toBe('#hl=2026-12-25.7');
    expect(readChallenge(challengeHash('2026-12-25', 10), today)).toEqual({ kind: 'open', date: '2026-12-25', friend: 10 });
    expect(readChallenge(challengeHash('2026-12-25', 0), today)).toEqual({ kind: 'open', date: '2026-12-25', friend: 0 });
  });
  it('work for 30 days and are expired on day 31', () => {
    expect(readChallenge('#hl=2026-11-25.7', today)).toMatchObject({ kind: 'open' });
    expect(readChallenge('#hl=2026-11-24.7', today)).toMatchObject({ kind: 'expired' });
  });
  it('are refused when the score or day is impossible', () => {
    for (const bad of ['#hl=', '#hl=2026-12-25', '#hl=2026-12-25.11', '#hl=2026-12-25.-1', '#hl=2026-12-26.5', '#hl=2026-02-30.5', '#hl=2026-12-25.7x'])
      expect(readChallenge(bad, today)).toEqual({ kind: 'broken' });
    for (const none of ['', '#', '#faq']) expect(readChallenge(none, today)).toBeNull();
  });
  it('say how many points beat the friend, and that 10 can only be tied', () => {
    expect(pointsToWin(0)).toBe(1);
    expect(pointsToWin(7)).toBe(8);
    expect(pointsToWin(9)).toBe(10);
    expect(pointsToWin(10)).toBeNull();
  });
  it('compare the two scores', () => {
    expect(outcome(8, 7)).toBe('win');
    expect(outcome(7, 7)).toBe('tie');
    expect(outcome(6, 7)).toBe('lose');
  });
});

describe('results', () => {
  const marks = '1101011110';
  it('count right answers and draw ten squares in order', () => {
    expect(score(marks)).toBe(7);
    expect(squares(marks)).toBe('🟩🟩🟥🟩🟥🟩🟩🟩🟩🟥');
  });
  it('share a title, the squares and the score without any channel, count or data date', () => {
    const daily = buildDaily(REAL, addDays(REAL.updated, 25))!;
    const text = shareText(i18n['zh-TW']!.client.shareTitle, marks, `https://example.test/youtuber-higher-lower/${challengeHash(daily.date, 7)}`);
    expect(text.split('\n')).toEqual([
      '誰的訂閱比較多？台灣 YouTuber 每日 10 題',
      '🟩🟩🟥🟩🟥🟩🟩🟩🟩🟥 7／10',
      `https://example.test/youtuber-higher-lower/#hl=${daily.date}.7`,
    ]);
    for (const x of daily.pairs.flat()) {
      expect(text).not.toContain(x.t);
      expect(text).not.toContain(x.id);
      expect(text).not.toContain(String(x.s));
    }
    expect(text).not.toContain(daily.updated);
  });
  it('keep saved answers for 30 days and drop broken ones', () => {
    const raw = { '2026-12-25': '11', '2026-11-25': marks, '2026-11-24': marks, '2026-12-24': '12', '2026-12-23': '11111111111', bad: '1', '2026-12-22': 5 };
    expect(readMarks(raw, '2026-12-25')).toEqual({ '2026-12-25': '11', '2026-11-25': marks });
    expect(readMarks(null, '2026-12-25')).toEqual({});
    expect(readMarks('x', '2026-12-25')).toEqual({});
  });
  it('show every digit of a count', () => {
    expect(fullCount(1_230_000)).toBe('1,230,000');
    expect(fullCount(10_100)).toBe('10,100');
  });
});

describe('ads', () => {
  it('are not loaded on the page', () => {
    expect(meta.noAds).toBe(true);
  });
  it('are moved away from the question on the card pack page while it is shown', async () => {
    for (const live of ['1', '']) {
      vi.stubEnv('LIVE_SITE', live);
      vi.resetModules();
      const { default: gacha } = await import('../youtuber-gacha/meta');
      expect(gacha.sideAdAtEnd).toBe(isReleased('youtuber-higher-lower'));
    }
    vi.unstubAllEnvs();
  });
  it('sit where these two settings say in the page layout', () => {
    const view = readFileSync(join(process.cwd(), 'src/views/ToolView.astro'), 'utf8');
    const lines = view.split('\n').map((line) => line.trim());
    expect(lines.filter((line) => line.includes('<AdSlot') && !line.startsWith('{!tool.noAds && '))).toEqual([]);
    const [beforeAd, afterAd] = view.split('{!tool.noAds && !tool.sideAdAtEnd && <AdSlot slot="sidebar" />}');
    expect(beforeAd.trimEnd().endsWith('<div class="sticky">')).toBe(true);
    // Outside the part that follows the page.
    expect(afterAd).toMatch(/<\/nav>[^]*<\/div>\s*<\/div>\s*\{!tool\.noAds && tool\.sideAdAtEnd && <AdSlot slot="sidebar" \/>\}\s*<\/aside>/);
    expect(view.match(/slot="sidebar"/g)).toHaveLength(2);
  });
});

// Delete this test together with the line in src/config/unreleased.ts, after YouTube has agreed in writing.
it('stays offline until YouTube agrees to the game', () => {
  expect(UNRELEASED).toHaveProperty('youtuber-higher-lower');
});

// The privacy page and the FAQ say that scores, streaks and answers stay in the browser.
describe('analytics', () => {
  const events = (file: string, name: RegExp) =>
    readFileSync(join(process.cwd(), 'src/tools', file), 'utf8')
      .match(/\btrack\(.*?\);/g)!
      .filter((call) => name.test(call));
  it('get the kind of round, never the result', () => {
    expect(events('youtuber-higher-lower/Tool.astro', /./)).toEqual([
      "track('versus_open', { method: c.kind });",
      "track('versus_start', { method: challenge ? 'challenge' : 'daily' });",
      "track('versus_end', { method: challenge ? 'challenge' : 'daily' });",
      "track('versus_start', { method: 'streak' });",
      "track('versus_end', { method: 'streak' });",
      "track('share', { method: 'copy', content_type: 'challenge' });",
    ]);
  });
  it('do not get whether the question on the card pack page was right', () => {
    expect(events('youtuber-gacha/Tool.astro', /gacha_question/)).toEqual(["track('gacha_question');", "track('gacha_question_next'));"]);
  });
});
