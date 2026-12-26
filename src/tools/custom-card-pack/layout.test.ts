import { describe, expect, it } from 'vitest';
import { fitWords, wrapWords } from './layout';

/** Every character is one unit wide. */
const mono = (text: string) => [...text].length;

describe('wrapWords', () => {
  it('breaks between words, never inside one that fits', () => {
    expect(wrapWords('The First Trip', 9, mono)).toEqual(['The First', 'Trip']);
    expect(wrapWords('The First Trip', 8, mono)).toEqual(['The', 'First', 'Trip']);
    expect(wrapWords('The First Trip', 14, mono)).toEqual(['The First Trip']);
  });

  it('splits only a word wider than a whole line', () => {
    expect(wrapWords('so aaaaaaaaaa no', 4, mono)).toEqual(['so', 'aaaa', 'aaaa', 'aa', 'no']);
  });

  it('keeps joined emoji whole', () => {
    expect(wrapWords('👨‍👩‍👧👨‍👩‍👧', 5, mono)).toEqual(['👨‍👩‍👧', '👨‍👩‍👧']);
  });

  it('takes empty text and extra spaces', () => {
    expect(wrapWords('', 5, mono)).toEqual([]);
    expect(wrapWords('  a   b ', 5, mono)).toEqual(['a b']);
  });

  it('ends even when one character is wider than the line', () => {
    expect(wrapWords('ab', 0.5, mono)).toEqual(['a', 'b']);
  });
});

describe('fitWords', () => {
  const width = (text: string, size: number) => mono(text) * size;

  it('takes the largest size that fits the rows', () => {
    expect(fitWords('The First Trip', 28, 1, [3, 2, 1], width)).toEqual({ lines: ['The First Trip'], size: 2 });
    expect(fitWords('The First Trip', 27, 2, [3, 2, 1], width)).toEqual({ lines: ['The First', 'Trip'], size: 3 });
  });

  it('cuts with an ellipsis, inside the width, when even the smallest is too long', () => {
    const { lines, size } = fitWords('one two three four', 7, 2, [2, 1], width);
    expect(size).toBe(1);
    expect(lines).toEqual(['one two', 'three…']);
    const long = fitWords('abcdefgh ijklmnop', 8, 1, [1], width);
    expect(long.lines).toEqual(['abcdefg…']);
  });

  it('gives no lines for empty text', () => {
    expect(fitWords('', 10, 2, [2, 1], width).lines).toEqual([]);
  });
});
