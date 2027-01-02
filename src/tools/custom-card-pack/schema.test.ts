import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLES, TEMPLATES } from './samples';
import {
  chances,
  cleanJson,
  decodePack,
  cardWeights,
  drawCards,
  drawUnique,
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
  it.each([...TEMPLATES.zh, ...TEMPLATES.ja].map((tp) => [tp.id, tp.data] as const))('%s is a clean pack', (_id, sample) => {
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
  it('cleans Markdown-copied JSON (leading &#x20;, trailing backslashes and punctuation escapes)', () => {
    const geminiCopy = [
      '{\\',
      '&#x20; "title": "日本旅行夢幻探索卡包",\\',
      '&#x20; "subtitle": "下一站去哪裡？抽一張卡，開啟日本冒險！",\\',
      '&#x20; "color": "#E85D75",\\',
      '&#x20; "rarities": [\\',
      '&#x20;   { "name": "SSR", "weight": 3 },\\',
      '&#x20;   { "name": "N", "weight": 50 }\\',
      '&#x20; ],\\',
      '&#x20; "cards": [\\',
      '&#x20;   {\\',
      '&#x20;     "name": "1\\. 北海道\\_雪國",\\',
      '&#x20;     "rarity": "SSR",\\',
      '&#x20;     "emoji": "❄️",\\',
      '&#x20;     "text": "5\\*評分、100\\~200分 \\[限定\\]"\\',
      '&#x20;   },\\',
      '&#x20;   { "name": "京都古寺", "rarity": "N", "emoji": "⛩️", "text": "說 \\"你好\\" 與 \\\\_" },\\',
      '&#x20;   { "name": "東京拉麵", "rarity": "N", "emoji": "🍜", "text": "空白用 &nbsp; 表示" }\\',
      '&#x20; ]\\',
      '}',
    ].join('\n');
    const cleaned = cleanJson(geminiCopy);
    expect(cleaned).not.toContain('&#x20;');
    expect(cleaned).not.toMatch(/\\\n/);
    const { pack, issues } = parsePack(geminiCopy);
    expect(issues).toEqual([]);
    expect(pack!.title).toBe('日本旅行夢幻探索卡包');
    expect(pack!.cards[0].name).toBe('1. 北海道_雪國');
    expect(pack!.cards[0].text).toBe('5*評分、100~200分 [限定]');
    expect(pack!.cards[1].text).toBe('說 "你好" 與 \\_');
    expect(pack!.cards[2].text).toBe('空白用 &nbsp; 表示');
  });
  it('prefers fenced JSON when surrounding AI chatter also contains braces', () => {
    const reply =
      '可以調整 { "weight": 3 } 來改機率：\n```json\n{"title":"旅","cards":[{"name":"A","rarity":"N"},{"name":"B","rarity":"N"},{"name":"C","rarity":"N"}]}\n```\n也可以改 { "color": "#fff" }。';
    const { pack, issues } = parsePack(reply);
    expect(issues).toEqual([]);
    expect(pack!.title).toBe('旅');
  });
  it('tolerates trailing commas and HTML-escaped quotes', () => {
    const trailing = '{"title":"卡","cards":[{"name":"A","rarity":"N","text":"x, ]"}, {"name":"B","rarity":"N"}, {"name":"C","rarity":"N"},],}';
    const { pack, issues } = parsePack(trailing);
    expect(issues).toEqual([]);
    expect(pack!.cards[0].text).toBe('x, ]');

    const escaped = '{&quot;title&quot;:&quot;卡&quot;,&quot;cards&quot;:[{&quot;name&quot;:&quot;A&quot;,&quot;rarity&quot;:&quot;N&quot;},{&quot;name&quot;:&quot;B&quot;,&quot;rarity&quot;:&quot;N&quot;},{&quot;name&quot;:&quot;C&quot;,&quot;rarity&quot;:&quot;N&quot;}]}';
    expect(parsePack(escaped).pack!.title).toBe('卡');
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
  it('repeats a card only after the rest of its rarity, across packs', () => {
    const rng = lcg(8);
    const dealt: number[] = [];
    const drawn = Array.from({ length: 40 }, () => drawCards(pack, 10, rng, dealt)).flat();
    for (const { rarity, cards } of chances(pack)) {
      const own = drawn.filter((i) => pack.cards[i].rarity === rarity).slice(0, cards.length);
      expect(new Set(own).size).toBe(own.length);
    }
  });
  it('without repeats, every card comes out once per round, led by the weights', () => {
    const rng = lcg(4);
    const all = [...pack.cards.keys()];
    const dealt: number[] = [];
    for (let round = 0; round < 3; round++) expect(drawUnique(pack, all.length, rng, dealt).sort((a, b) => a - b)).toEqual(all);
    const weights = cardWeights(pack);
    expect(weights.reduce((a, b) => a + b)).toBeCloseTo(1);
    const first = Array.from({ length: 20_000 }, () => drawUnique(pack, 1, rng)[0]);
    for (const i of all) expect(first.filter((x) => x === i).length / 20_000).toBeCloseTo(weights[i], 1);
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
  afterEach(() => vi.unstubAllGlobals());
  it('round-trips a pack through the link', async () => {
    const pack = parsePack(JSON.stringify(SAMPLES.ja)).pack!;
    const code = await encodePack(pack);
    expect(code[0]).toBe('y');
    expect(await decodePack(code)).toEqual(pack);
    // The template fits comfortably inside the link budget.
    expect(code.length).toBeLessThan(LIMITS.link / 2);
  });
  it('carries the style in the link', async () => {
    const pack = { ...parsePack(JSON.stringify(SAMPLES.zh)).pack!, style: 2 };
    expect((await decodePack(await encodePack(pack)))!.style).toBe(2);
    expect((await decodePack(await encodePack({ ...pack, style: 0 })))!.style).toBeUndefined();
  });
  it('carries the draw limit in the link but not in the JSON', async () => {
    const pack = { ...parsePack(JSON.stringify(SAMPLES.zh)).pack!, limit: 3 };
    const back = await decodePack(await encodePack(pack));
    expect(back!.limit).toBe(3);
    expect(await encodePack(pack)).not.toBe(await encodePack({ ...pack, limit: undefined }));
    expect(toJson(pack)).not.toContain('limit');
  });
  it('keeps rare characters, emoji, default rarities, single-character pictures and the limit', async () => {
    const pack = parsePack(
      JSON.stringify({
        title: '𠮷野家と鱻🐟',
        cards: [
          { name: '貓咪', emoji: '貓', rarity: 'SSR', text: 'ABC 123、テスト。' },
          { name: '狗', emoji: '🐶', rarity: 'N', color: 30 },
          { name: '鳥', rarity: 'R' },
        ],
        limit: 5,
      }),
    ).pack!;
    const back = (await decodePack(await encodePack(pack)))!;
    expect(back.title).toBe('𠮷野家と鱻🐟');
    expect(back.rarities).toEqual(pack.rarities);
    expect(back.limit).toBe(5);
    expect(back.cards.map((c) => [c.name, c.rarity, c.text, c.hue])).toEqual(pack.cards.map((c) => [c.name, c.rarity, c.text, c.hue]));
    // A picture equal to the name's first character is left out of the link and drawn from the name instead.
    expect(back.cards[0].emoji).toBe('');
    expect(back.cards[1].emoji).toBe('🐶');
  });
  it('leaves room in the character table for later additions', async () => {
    const { CHARSET_Y } = await import('../../lib/link-charset');
    const chars = [...CHARSET_Y];
    expect(new Set(chars).size).toBe(chars.length);
    expect(chars.length).toBeLessThan(4096 - 1000);
  });
  it('opens links in browsers without DecompressionStream, and writes them without CompressionStream', async () => {
    const pack = parsePack(JSON.stringify(SAMPLES.zh)).pack!;
    const code = await encodePack(pack);
    vi.stubGlobal('DecompressionStream', undefined);
    vi.stubGlobal('CompressionStream', undefined);
    expect(await decodePack(code)).toEqual(pack);
    const plain = await encodePack(pack);
    expect(plain[0]).toBe('x');
    expect(await decodePack(plain)).toEqual(pack);
  });
  it('refuses broken or hostile links', async () => {
    expect(await decodePack('yAAAA')).toBeNull();
    expect(await decodePack('q123')).toBeNull();
    const text =
      ['<img src=x onerror=alert(1)>', '', '0', ''].join('\u001f') + '\u001e\u001e' + ['a\u001f0', 'b\u001f0', 'c\u001f0'].join('\u001d');
    const evil = 'x' + Buffer.from(text).toString('base64url');
    // Text is kept as text (the page never puts it into HTML); the structure is validated like any input.
    expect((await decodePack(evil))!.title).toBe('<img src=x onerror=alert(1)>'.slice(0, LIMITS.title));
  });
  it('reads the hash with drawn cards', () => {
    expect(readHash('#p=zABC&r=3.0.12')).toEqual({ code: 'zABC', short: null, drawn: [3, 0, 12] });
    expect(readHash('#r=1.-2.x.4')).toEqual({ code: null, short: null, drawn: [1, 4] });
    // A pack-only link (複製卡包連結, the /drink and /lunch short links) has no results, not 「card 1」.
    expect(readHash('#p=zABC')).toEqual({ code: 'zABC', short: null, drawn: [] });
    expect(readHash('#s=k3f9x2a.abc&r=2')).toEqual({ code: null, short: 'k3f9x2a.abc', drawn: [2] });
    expect(readHash('#p=zABC&r=')).toEqual({ code: 'zABC', short: null, drawn: [] });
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
    expect(promptFor('zh', '我家的貓', 30)).toContain('```json');
    expect(promptFor('ja', 'ねこ', 15)).toContain('ちょうど 15 枚');
    expect(promptFor('ja', 'ねこ', 15)).toContain('```json');
  });
  it('asks the AI for real icon names only when icons are on', () => {
    expect(promptFor('zh', '貓', 10)).not.toContain('"icon"');
    const zh = promptFor('zh', '貓', 10, true);
    expect(zh).toContain('"icon"');
    expect(zh).toContain('tabler:');
    expect(zh).toContain('lucide.dev');
    expect(promptFor('ja', 'ねこ', 10, true)).toContain('"iconColor"');
  });
  it('reads icons and their colors, and keeps them through a share link', async () => {
    const { pack } = parsePack(
      JSON.stringify({
        title: '圖示',
        cards: [
          { name: '貓', rarity: 'N', emoji: '🐱', icon: ' Lucide:Cat ', iconColor: '#FC0' },
          { name: '碗', rarity: 'N', icon: 'tabler:bowl-chopsticks', iconColor: 'red' },
          { name: '舊', rarity: 'N', icon: '🍜' },
        ],
      }),
    );
    expect(pack!.cards[0]).toMatchObject({ icon: 'lucide:cat', iconColor: '#ffcc00', emoji: '🐱' });
    expect(pack!.cards[1].icon).toBe('tabler:bowl-chopsticks');
    expect(pack!.cards[1].iconColor).toBeUndefined();
    // An emoji in "icon" (older packs) is still the card's emoji.
    expect(pack!.cards[2]).toMatchObject({ emoji: '🍜' });
    expect(pack!.cards[2].icon).toBeUndefined();
    expect(await decodePack(await encodePack(pack!))).toEqual(pack);
    expect(parsePack(toJson(pack!)).pack).toEqual(pack);
  });
  it('fits a full pack of long cards through a link', async () => {
    const cards = Array.from({ length: LIMITS.cards }, (_, i) => ({
      name: `超長卡片名稱第${i}張貓咪狗狗兔子熊熊`.slice(0, LIMITS.name),
      rarity: 'N',
      text: '這是一段很長很長的卡片描述'.repeat(10).slice(0, LIMITS.text),
      icon: 'tabler:bowl-chopsticks',
    }));
    const { pack } = parsePack(JSON.stringify({ title: '大包', cards }));
    expect(pack!.cards).toHaveLength(LIMITS.cards);
    expect(await decodePack(await encodePack(pack!))).toEqual(pack);
  });
});
