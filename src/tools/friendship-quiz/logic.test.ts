import { describe, expect, it } from 'vitest';
import { decode, encode, score, themes, rounds } from './logic';
import strings from './i18n';

describe('friendship quiz', () => {
  it('round trips every theme and answer combination in six digits', () => {
    const codes = new Set<string>();
    for (let theme = 0; theme < themes; theme++) {
      for (let i = 0; i < 4 ** rounds; i++) {
        const answers = [...i.toString(4).padStart(rounds, '0')].map(Number);
        const code = encode({theme, answers});
        expect(decode(code)).toEqual({theme, answers});
        codes.add(code);
      }
    }
    expect(codes.size).toBe(3072);
  });

  it('checks digits, version range and answer bounds', () => {
    const quiz = { theme: 0, answers: [0,0,0,0,0] };
    expect(encode(quiz)).toBe('100030');
    for (const code of ['', '1000300', '100031', '101030', '000000', '999999', '10003x']) {
      expect(decode(code)).toBeNull();
    }
    expect(() => encode({ ...quiz, theme: 3 })).toThrow();
    expect(() => encode({ ...quiz, answers: [1,2,3,4,0] })).toThrow();
    expect(() => encode({ ...quiz, answers: [] })).toThrow();
    expect(score(quiz, [3,2,1,0,0])).toBe(2);
  });

  it('keeps each translation playable with the same code', () => {
    for (const dict of Object.values(strings)) {
      expect(dict.ratings).toHaveLength(rounds + 1);
      expect(dict.decks).toHaveLength(themes);
      for (const deck of dict.decks) {
        expect(deck.questions).toHaveLength(rounds);
        for (const q of deck.questions) expect(new Set(q.slice(1)).size).toBe(4);
      }
    }
  });
});
