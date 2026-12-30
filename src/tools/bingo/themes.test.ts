import { describe, expect, it } from 'vitest';
import type { Locale } from '../../i18n/locales';
import { playUrl, readCode, readHash } from './live';
import { fitWord, isTheme, listLengths, THEME_IDS, themeItem, themesFor } from './themes';

const LOCALES: Locale[] = ['zh-TW', 'en', 'ja', 'es'];
const numbers = Array.from({ length: 75 }, (_, i) => i + 1);

describe('topics', () => {
  it('have exactly one word for each of the 75 numbers', () => {
    for (const [name, length] of Object.entries(listLengths())) expect(length, name).toBe(75);
  });
  it('never use the same word or picture twice, in any language', () => {
    for (const id of THEME_IDS) {
      for (const locale of LOCALES) {
        const items = numbers.map((value) => themeItem(id, value, locale));
        const twice = (list: string[]) => list.filter((one, i) => list.indexOf(one) !== i);
        expect(items.every((item) => item.text), `${id} ${locale}`).toBe(true);
        expect(twice(items.map((item) => item.text)), `${id} ${locale}`).toEqual([]);
        expect(twice(items.map((item) => item.emoji).filter(Boolean)), `${id} ${locale}`).toEqual([]);
      }
    }
  });
  it('offer songs in the language of the page, and English words only to people learning English', () => {
    expect(themesFor('zh-TW')).toEqual(['A', 'F', 'C', 'W', 'S']);
    expect(themesFor('en')).toEqual(['A', 'F', 'C', 'N']);
    expect(themesFor('ja').at(-1)).toBe('J');
    expect(themesFor('es').at(-1)).toBe('E');
  });
  it('keep a song list the same when a guest switches the language of the page', () => {
    for (const value of numbers) expect(themeItem('S', value, 'en')).toEqual(themeItem('S', value, 'zh-TW'));
  });
  it('fit every word into a square on a phone at a readable size', () => {
    // A square is about 66px wide on a 375px phone.
    for (const id of THEME_IDS) {
      for (const locale of LOCALES) {
        for (const value of numbers) {
          const item = themeItem(id, value, locale);
          expect(fitWord(item) * 66, `${id} ${locale} ${item.text}`).toBeGreaterThanOrEqual(9);
        }
      }
    }
  });
});

describe('the topic in a code', () => {
  it('is the seventh letter, and a game with numbers has none', () => {
    expect(readCode('abc234')).toEqual({ code: 'ABC234', theme: null });
    expect(readCode(' abc 234-f ')).toEqual({ code: 'ABC234', theme: 'F' });
  });
  it('is refused when it is not a topic', () => {
    for (const text of ['ABC2342', 'ABC234X', 'ABC234AF']) expect(readCode(text)).toBeNull();
    expect(isTheme('X')).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });
  it('survives the QR code', () => {
    const url = playUrl('https://tool.6yuwei.com/bingo/', 'ABC234', 'A');
    expect(url).toBe('https://tool.6yuwei.com/bingo/?openExternalBrowser=1#play=ABC234A');
    expect(readHash(new URL(url).hash)).toEqual({ role: 'play', code: 'ABC234', theme: 'A' });
  });
});
