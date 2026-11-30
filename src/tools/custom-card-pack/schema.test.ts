import { describe, expect, it } from 'vitest';
import { SAMPLES } from './samples';
import {
  chances,
  decodePack,
  drawCards,
  encodePack,
  extractJson,
  LIMITS,
  packId,
  parseHue,
  parsePack,
  promptFor,
  ratesText,
  readHash,
  tierFor,
  toJson,
} from './schema';

function lcg(seed = 1) {
  let s = seed;
  return () => (s = (s * 1_664_525 + 1_013_904_223) % 2 ** 32) / 2 ** 32;
}

const codes = (issues: { code: string }[]) => issues.map((i) => i.code);

describe('templates', () => {
  it.each(Object.entries(SAMPLES))('%s template is a clean pack', (_lang, sample) => {
    const { pack, issues } = parsePack(JSON.stringify(sample));
    expect(issues).toEqual([]);
    expect(pack!.cards).toHaveLength(sample.cards.length);
    expect(pack!.rarities.map((r) => r.name)).toEqual(sample.rarities.map((r) => r.name));
  });
});

describe('parsePack', () => {
  it('reads JSON wrapped in an AI reply', () => {
    const reply = '好的！這是你的卡包：\n```json\n{"title":"貓","cards":[{"name":"A"},{"name":"B"},{"name":"C"}]}\n```\n祝你玩得開心';
    expect(extractJson(reply)).toBe('{"title":"貓","cards":[{"name":"A"},{"name":"B"},{"name":"C"}]}');
    const { pack, issues } = parsePack(reply);
    expect(pack!.title).toBe('貓');
    expect(pack!.rarities.map((r) => r.name)).toEqual(['SSR', 'SR', 'R', 'N']);
    // Cards without a rarity fall to the most common one, with a note.
    expect(pack!.cards.every((c) => c.rarity === 3)).toBe(true);
    expect(codes(issues)).toEqual(['noRarity', 'noRarity', 'noRarity']);
  });
  it('rejects what it cannot use', () => {
    expect(codes(parsePack('not json').issues)).toEqual(['json']);
    expect(codes(parsePack('[1,2]').issues)).toEqual(['notObject']);
    expect(codes(parsePack('{"title":"x"}').issues)).toEqual(['noCards']);
    const few = parsePack('{"cards":[{"name":"a"},{"name":"b"}]}');
    expect(few.pack).toBeNull();
    expect(codes(few.issues)).toContain('tooFewCards');
  });
  it('cuts long text, caps the card count and drops nameless cards', () => {
    const cards = Array.from({ length: LIMITS.cards + 5 }, (_, i) => ({ name: `卡${i}`, rarity: 'N', text: 'x'.repeat(LIMITS.text + 10) }));
    cards[1] = { name: '', rarity: 'N', text: '' };
    const { pack, issues } = parsePack(JSON.stringify({ title: '標題'.repeat(20), rarities: [{ name: 'N', weight: 1 }], cards }));
    expect(pack!.title.length).toBe(LIMITS.title);
    expect(pack!.cards).toHaveLength(LIMITS.cards - 1);
    expect(pack!.cards[0].text.length).toBe(LIMITS.text);
    expect(codes(issues)).toContain('tooManyCards');
    expect(codes(issues)).toContain('noName');
    expect(codes(issues)).toContain('cut');
  });
  it('keeps one emoji even when it is several code points', () => {
    const { pack } = parsePack(JSON.stringify({ cards: [{ name: 'a', emoji: '👩‍👩‍👧‍👦🐱🐶' }, { name: 'b' }, { name: 'c' }] }));
    expect(pack!.cards[0].emoji).toBe('👩‍👩‍👧‍👦🐱');
  });
  it('reads colors as hues', () => {
    expect(parseHue('#ff0000')).toBe(0);
    expect(parseHue('#00ff00')).toBe(120);
    expect(parseHue('0000ff')).toBe(240);
    expect(parseHue(400)).toBe(40);
    expect(parseHue('red')).toBeNull();
  });
});

describe('drawing', () => {
  const pack = parsePack(JSON.stringify(SAMPLES.zh)).pack!;
  it('follows the weights', () => {
    const rng = lcg(5);
    const counts = [0, 0, 0, 0];
    for (const i of drawCards(pack, 20_000, rng)) counts[pack.cards[i].rarity]++;
    const total = SAMPLES.zh.rarities.reduce((a, r) => a + r.weight, 0);
    SAMPLES.zh.rarities.forEach((r, k) => expect(counts[k] / 20_000).toBeCloseTo(r.weight / total, 1));
  });
  it('rescales over rarities that have cards', () => {
    const p = parsePack(
      JSON.stringify({
        rarities: [
          { name: 'A', weight: 1 },
          { name: 'B', weight: 3 },
        ],
        cards: [
          { name: 'x', rarity: 'B' },
          { name: 'y', rarity: 'B' },
          { name: 'z', rarity: 'B' },
        ],
      }),
    ).pack!;
    expect(chances(p)).toEqual([{ rarity: 1, chance: 1, cards: [0, 1, 2] }]);
    expect(ratesText(p)).toBe('B 100%');
  });
  it('maps rarities onto the reveal effects, rarest first', () => {
    expect([0, 1, 2, 3].map((r) => tierFor(r, 4))).toEqual(['XL', 'L', 'M', 'S']);
    expect([0, 1].map((r) => tierFor(r, 2))).toEqual(['XL', 'S']);
    expect(tierFor(0, 1)).toBe('M');
  });
});

describe('share links', () => {
  it('round-trips a pack through the link', async () => {
    const pack = parsePack(JSON.stringify(SAMPLES.ja)).pack!;
    const code = await encodePack(pack);
    expect(code[0]).toBe('z');
    expect(await decodePack(code)).toEqual(pack);
    // The template fits comfortably inside the link budget.
    expect(code.length).toBeLessThan(LIMITS.link / 2);
  });
  it('refuses broken or hostile links', async () => {
    expect(await decodePack('zAAAA')).toBeNull();
    expect(await decodePack('x123')).toBeNull();
    const evil =
      'u' +
      Buffer.from(
        JSON.stringify([
          1,
          '<img src=x onerror=alert(1)>',
          '',
          0,
          [],
          [
            ['a', 0, '', ''],
            ['b', 0, '', ''],
            ['c', 0, '', ''],
          ],
        ]),
      ).toString('base64url');
    // Text is kept as text (the page never puts it into HTML); the structure is validated like any input.
    expect((await decodePack(evil))!.title).toBe('<img src=x onerror=alert(1)>'.slice(0, LIMITS.title));
  });
  it('reads the hash with drawn cards', () => {
    expect(readHash('#p=zABC&r=3.0.12')).toEqual({ code: 'zABC', drawn: [3, 0, 12] });
    expect(readHash('#r=1.-2.x.4')).toEqual({ code: null, drawn: [1, 4] });
    expect(packId('zABC')).toBe(packId('zABC'));
    expect(packId('zABC')).not.toBe(packId('zABD'));
  });
  it('exports JSON the parser reads back the same', () => {
    const pack = parsePack(JSON.stringify(SAMPLES.zh)).pack!;
    expect(parsePack(toJson(pack)).pack).toEqual(pack);
  });
  it('writes a prompt with the theme and card count', () => {
    expect(promptFor('zh', '我家的貓', 30)).toContain('「我家的貓」');
    expect(promptFor('zh', '我家的貓', 30)).toContain('cards 剛好 30 張');
    expect(promptFor('ja', 'ねこ', 15)).toContain('ちょうど 15 枚');
  });
});
