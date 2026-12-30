import { describe, expect, it } from 'vitest';
import { isOneAway, isStale, lineCells, liveLabel, phoneState, playUrl, readCode, readHash, shortAddress, toRows, untapped, type PhoneView } from './live';
import { liveClient, liveMarkup } from './live-i18n';
import { countLines } from './logic';

// Columns B I N G O, free square in the middle.
const card = [1, 16, 31, 46, 61, 2, 17, 32, 47, 62, 3, 18, 0, 48, 63, 4, 19, 33, 49, 64, 5, 20, 34, 50, 65];
const view = (extra: Partial<PhoneView> = {}): PhoneView => ({ r: 1, id: 7, card, drawn: [], lines: 1, left: 3, ...extra });

describe('the big screen', () => {
  it('ignores news older than what it shows, but follows a server that starts counting again', () => {
    expect(isStale({ v: 1, e: 5 }, null)).toBe(false);
    expect(isStale({ v: 3, e: 5 }, { v: 4, e: 5 })).toBe(true);
    // The same number still brings a new count of phones.
    expect(isStale({ v: 4, e: 5 }, { v: 4, e: 5 })).toBe(false);
    expect(isStale({ v: 0, e: 6 }, { v: 4, e: 5 })).toBe(false);
  });
});

describe('codes and links', () => {
  it('reads what a guest types, however it is spaced or cased', () => {
    expect(readCode('abc234')?.code).toBe('ABC234');
    expect(readCode(' abc 234 ')?.code).toBe('ABC234');
    expect(readCode('ABC-234')?.code).toBe('ABC234');
    expect(readCode('ＡＢＣ２３４')?.code).toBe('ABC234');
  });
  it('refuses wrong lengths and characters that codes never use', () => {
    for (const text of ['', 'ABC23', 'ABC2345', 'ABC10O', 'ABCI23', 'ABCL23', '賓果賓果賓果']) expect(readCode(text)).toBeNull();
  });
  it('tells a guest link from the host page', () => {
    expect(readHash('#play=ABC234')).toEqual({ role: 'play', code: 'ABC234', theme: null });
    expect(readHash('#host=ABC234')).toEqual({ role: 'host', code: 'ABC234', theme: null });
    for (const hash of ['', '#', '#play=', '#play=ABC2', '#play=ABC234x', '#other=ABC234', '#play=ABC10O']) expect(readHash(hash)).toBeNull();
  });
  it('makes a link that keeps the language and drops everything else', () => {
    const url = playUrl('https://tool.6yuwei.com/ja/bingo/?utm_source=x#host=ABC234', 'ABC234');
    expect(url).toBe('https://tool.6yuwei.com/ja/bingo/?openExternalBrowser=1#play=ABC234');
    expect(readHash(new URL(url).hash)).toEqual({ role: 'play', code: 'ABC234', theme: null });
    expect(shortAddress('https://tool.6yuwei.com/ja/bingo/?a=1#host=ABC234')).toBe('tool.6yuwei.com/ja/bingo');
  });
});

describe('the phone card', () => {
  it('turns the server card into rows', () => {
    expect(toRows(card)).toHaveLength(5);
    expect(toRows(card)[2]).toEqual([3, 18, 0, 48, 63]);
    expect(countLines(toRows(card), [3, 18, 48, 63])).toBe(1);
  });
  it('knows when one more number wins', () => {
    expect(isOneAway(card, [3, 18], 1)).toBe(false);
    expect(isOneAway(card, [3, 18, 48], 1)).toBe(true);
    expect(isOneAway(card, [3, 18, 48, 63], 1)).toBe(false);
    expect(isOneAway(card, [3, 18, 48, 63], 2)).toBe(false);
    expect(isOneAway(card, [3, 18, 48, 63, 1, 2, 4], 2)).toBe(true);
    expect(isOneAway(card, card.filter((n) => n && n !== 65), 12)).toBe(true);
  });
  it('marks the squares of finished lines only', () => {
    expect([...lineCells(card, [3, 18, 48, 63, 1])].sort((a, b) => a - b)).toEqual([10, 11, 12, 13, 14]);
    expect([...lineCells(card, [1, 17, 49, 65])].sort((a, b) => a - b)).toEqual([0, 6, 12, 18, 24]);
    expect(lineCells(card, [61, 47, 19, 5])).toEqual(new Set([4, 8, 12, 16, 20]));
    expect(lineCells(card, []).size).toBe(0);
  });
  it('counts called numbers that were not tapped', () => {
    expect(untapped(card, [3, 75, 18], [3])).toEqual([18]);
    expect(untapped(card, [75], [])).toEqual([]);
  });
  it('labels calls like the big screen', () => expect(liveLabel(17)).toBe('I-17'));
});

describe('what the phone says', () => {
  it('goes from waiting to playing to one away', () => {
    expect(phoneState(view({ card: null }))).toBe('wait');
    expect(phoneState(view({ card: null, drawn: [5] }))).toBe('wait');
    expect(phoneState(view())).toBe('ready');
    expect(phoneState(view({ drawn: [3] }))).toBe('play');
    expect(phoneState(view({ drawn: [3, 18, 48] }))).toBe('near');
  });
  it('a win stands even after the prizes are gone', () => {
    expect(phoneState(view({ drawn: [3, 18, 48, 63], won: 4 }))).toBe('won');
    expect(phoneState(view({ drawn: [3, 18, 48, 63], won: 4, left: 0 }))).toBe('won');
    expect(phoneState(view({ drawn: [3, 18, 48, 63], tie: 3, left: 1 }))).toBe('tie');
  });
  it('tells a late line from a prize that was taken back', () => {
    expect(phoneState(view({ drawn: [3, 18, 48, 63], late: 4, left: 0 }))).toBe('late');
    expect(phoneState(view({ drawn: [3, 18, 48, 63], late: 4, left: 1 }))).toBe('taken');
    expect(phoneState(view({ drawn: [3], left: 0 }))).toBe('over');
  });
});

describe('words', () => {
  const slots = (value: unknown): string[] => (typeof value === 'string' ? [...new Set([...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort() : []);
  const walk = (a: unknown, b: unknown, path: string) => {
    if (typeof a === 'string') {
      expect(b, path).toBeTypeOf('string');
      expect((b as string).trim(), path).not.toBe('');
      expect(slots(b), path).toEqual(slots(a));
      return;
    }
    for (const [key, value] of Object.entries(a as object)) walk(value, (b as Record<string, unknown>)[key], `${path}.${key}`);
  };
  it('every language has every text, with the same blanks to fill', () => {
    for (const locale of ['en', 'ja', 'es'] as const) {
      walk(liveMarkup['zh-TW'], liveMarkup[locale], locale);
      walk(liveClient['zh-TW'], liveClient[locale], locale);
    }
  });
});
