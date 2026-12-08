import { describe, expect, it } from 'vitest';
import { dealOne, readDealt } from './deal';

/** Deterministic random index. */
function lcg(seed = 1) {
  let s = seed;
  return (n: number) => Math.floor(((s = (s * 1_664_525 + 1_013_904_223) % 2 ** 32) / 2 ** 32) * n);
}

const deal = (items: number[], n: number, dealt: number[] = [], index = lcg(3)) => Array.from({ length: n }, () => dealOne(items, dealt, index));

describe('dealOne', () => {
  const ten = Array.from({ length: 10 }, (_, i) => i);

  it('deals every item once before any repeats, round after round', () => {
    const out = deal(ten, 50);
    for (let i = 0; i < 50; i += 10) expect([...out.slice(i, i + 10)].sort()).toEqual(ten);
  });

  it('never shows a card again within half a deck', () => {
    for (const size of [2, 3, 7, 10]) {
      const out = deal(ten.slice(0, size), 200);
      const gap = Math.floor(size / 2);
      out.forEach((card, i) => expect(out.slice(Math.max(0, i - gap), i)).not.toContain(card));
    }
  });

  it('gives every undealt item the same chance', () => {
    const index = lcg(9);
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 40_000; i++) counts[dealOne([0, 1, 2, 3], [2], index)]++;
    expect(counts[2]).toBe(0);
    for (const i of [0, 1, 3]) expect(counts[i] / 40_000).toBeCloseTo(1 / 3, 1);
  });

  it('refills only its own deck', () => {
    const dealt = [99, 0, 1];
    dealOne([0, 1], dealt, lcg());
    expect(dealt).toEqual([99, 1, 0]);
  });

  it('copes with one item and with a damaged list', () => {
    expect(deal([7], 3)).toEqual([7, 7, 7]);
    expect([0, 1]).toContain(dealOne([0, 1], [0, 0, 0, 1], lcg()));
  });
});

describe('readDealt', () => {
  it('falls back when storage holds something else', () => {
    expect(readDealt([1, 2], 'number')).toEqual([1, 2]);
    expect(readDealt(['a', 1], 'string')).toEqual([]);
    expect(readDealt(undefined, 'string', ['a'])).toEqual(['a']);
  });
});
