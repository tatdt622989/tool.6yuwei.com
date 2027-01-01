import { describe, expect, it } from 'vitest';
import i18n from './i18n';
import {
  applyPreset,
  cardFromDraft,
  cardId,
  charCount,
  clampThreshold,
  cleanLine,
  cleanMessage,
  COVERS,
  decodeCard,
  encodeCard,
  fitFontSize,
  FRAGMENT_KEY,
  hiddenText,
  LIMITS,
  longPrizeRows,
  normalizeDraft,
  overflowPrizes,
  parsePrizes,
  parseTickets,
  PRESET_IDS,
  PRESET_STYLE,
  randomIndex,
  scratchedRatio,
  shareUrl,
  shouldReveal,
  textWidth,
  ticketCount,
  ticketPrize,
  THEMES,
  type Card,
  type Draft,
  type RandomSource,
} from './logic';
import { COUPON_STYLE, formatExpiryDate, isExpired, isIsoDate, localIsoDate, wrapText } from './logic';
import { couponDraft, expiryLine, expiryProblem } from './logic';

const card = (overrides: Partial<Card> = {}): Card => ({
  message: '生日快樂！\n今晚的大餐我請客',
  title: '給你的驚喜',
  from: '小明',
  cover: 'gold',
  theme: 'cream',
  threshold: 50,
  prizes: [],
  ...overrides,
});

const draft = (overrides: Partial<Draft> = {}): Draft => ({
  mode: 'message',
  message: 'Hi',
  unique: false,
  prizesText: '',
  title: '',
  from: '',
  cover: 'silver',
  theme: 'cream',
  threshold: 50,
  ...overrides,
});

/** Builds a #card= fragment from any JSON value, bypassing encodeCard's own validation. */
function fragmentOf(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return `#${FRAGMENT_KEY}${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

const wire = (overrides: Record<string, unknown> = {}) => ({ v: 1, m: 'hello', c: 'silver', b: 'cream', r: 50, ...overrides });

/** Random source that returns the given 32-bit words in turn. */
const sequence =
  (...values: number[]): RandomSource =>
  (a) => {
    for (let i = 0; i < a.length; i++) a[i] = values.shift() ?? 0;
    return a;
  };

describe('encodeCard / decodeCard', () => {
  it('round-trips CJK text, line breaks and every field', () => {
    const original = card({ message: '我喜歡你很久了，\n可以跟我交往嗎？', title: '有句話想跟你說', from: '阿哲' });
    const fragment = encodeCard(original);
    expect(fragment.startsWith(FRAGMENT_KEY)).toBe(true);
    expect(fragment).toMatch(/^card=[A-Za-z0-9_-]+$/); // URL-safe, no padding
    expect(decodeCard(`#${fragment}`)).toEqual({ status: 'ok', card: original });
    expect(decodeCard(fragment)).toEqual({ status: 'ok', card: original }); // leading # optional
  });

  it('round-trips Japanese, emoji-free symbols and Latin text', () => {
    for (const message of ['ずっと好きでした。\n付き合ってください。', "It's a girl!", 'A&B <b>bold</b> "quoted" 100%']) {
      const result = decodeCard(encodeCard(card({ message })));
      expect(result).toEqual({ status: 'ok', card: card({ message }) });
    }
  });

  it('keeps characters outside the BMP intact', () => {
    const message = '𠮷野家で会おう'; // U+20BB7 is a surrogate pair in UTF-16
    expect(decodeCard(encodeCard(card({ message })))).toMatchObject({ status: 'ok', card: { message } });
  });

  it('round-trips a prize card and drops the message', () => {
    const prizes = ['頭獎：禮券 1,000 元', '銘謝惠顧', '銘謝惠顧'];
    const result = decodeCard(encodeCard(card({ prizes })));
    expect(result).toEqual({ status: 'ok', card: card({ prizes, message: '' }) });
  });

  it('leaves empty optional fields out of the link', () => {
    const short = encodeCard(card({ title: '', from: '' }));
    const long = encodeCard(card());
    expect(short.length).toBeLessThan(long.length);
    expect(decodeCard(short)).toMatchObject({ status: 'ok', card: { title: '', from: '' } });
  });

  it('builds a share URL that replaces any existing fragment', () => {
    const url = shareUrl('https://tool.6yuwei.com/scratch-card/?utm_source=chatgpt.com#card=old', card());
    expect(url.startsWith('https://tool.6yuwei.com/scratch-card/#card=')).toBe(true);
    expect(url).not.toContain('old');
    expect(decodeCard(new URL(url).hash)).toMatchObject({ status: 'ok' });
  });

  it('a maximal card stays well inside the decoder limit', () => {
    const big = card({
      title: '題'.repeat(LIMITS.title),
      from: '名'.repeat(LIMITS.from),
      prizes: Array.from({ length: LIMITS.prizes }, () => '獎'.repeat(LIMITS.prize)),
    });
    const fragment = encodeCard(big);
    expect(fragment.length).toBeLessThan(LIMITS.fragment);
    expect(decodeCard(fragment)).toMatchObject({ status: 'ok' });
  });
});

describe('decodeCard rejects malformed input', () => {
  it('ignores fragments that are not card data', () => {
    expect(decodeCard('')).toEqual({ status: 'none' });
    expect(decodeCard('#')).toEqual({ status: 'none' });
    expect(decodeCard('#faq')).toEqual({ status: 'none' });
    expect(decodeCard('#related-title')).toEqual({ status: 'none' });
  });

  it.each([
    ['empty payload', '#card='],
    ['bad base64 characters', '#card=abc$%^'],
    ['impossible base64 length', '#card=abcde'],
    ['not JSON', `#card=${btoa('not json').replace(/=+$/, '')}`],
    ['invalid UTF-8', `#card=${btoa('\xff\xfe\xfd').replace(/=+$/, '')}`],
    ['too long', `#card=${'A'.repeat(LIMITS.fragment)}`],
  ])('%s', (_, hash) => {
    expect(decodeCard(hash)).toEqual({ status: 'invalid' });
  });

  it.each([
    ['a JSON array', [1, 2, 3]],
    ['a JSON string', 'hello'],
    ['null', null],
    ['a future version', wire({ v: 2 })],
    ['no version', wire({ v: undefined })],
    ['an unknown cover', wire({ c: 'url(javascript:alert(1))' })],
    ['a raw color instead of a theme id', wire({ b: '#ff0000' })],
    ['a threshold below the range', wire({ r: 5 })],
    ['a threshold above the range', wire({ r: 100 })],
    ['a threshold that is not a number', wire({ r: '50' })],
    ['a message that is not a string', wire({ m: { toString: 'x' } })],
    ['an empty message without prizes', wire({ m: '' })],
    ['a message over the limit', wire({ m: 'あ'.repeat(LIMITS.message + 1) })],
    ['too many lines', wire({ m: Array.from({ length: LIMITS.messageLines + 1 }, () => 'a').join('\n') })],
    ['a title over the limit', wire({ t: 'x'.repeat(LIMITS.title + 1) })],
    ['a sender over the limit', wire({ f: 'x'.repeat(LIMITS.from + 1) })],
    ['prizes that are not an array', wire({ p: 'a,b' })],
    ['a single prize', wire({ p: ['only one'] })],
    ['too many prizes', wire({ p: Array.from({ length: LIMITS.prizes + 1 }, (_, i) => `p${i}`) })],
    ['a blank prize', wire({ p: ['a', '   '] })],
    ['a prize that is not a string', wire({ p: ['a', 42] })],
    ['a prize over the limit', wire({ p: ['a', 'b'.repeat(LIMITS.prize + 1)] })],
  ])('%s', (_, value) => {
    expect(decodeCard(fragmentOf(value))).toEqual({ status: 'invalid' });
  });

  it('accepts the limits exactly', () => {
    const value = wire({ m: 'あ'.repeat(LIMITS.message), t: 'x'.repeat(LIMITS.title), f: 'y'.repeat(LIMITS.from), r: 90 });
    expect(decodeCard(fragmentOf(value))).toMatchObject({ status: 'ok', card: { threshold: 90 } });
  });

  it('strips control and bidi-override characters from decoded text', () => {
    const result = decodeCard(fragmentOf(wire({ m: 'a\u0007b\u202Ec', t: 'x\ny' })));
    expect(result).toMatchObject({ status: 'ok', card: { message: 'abc', title: 'x y' } });
  });

  it('keeps markup as plain text (it is rendered with textContent)', () => {
    const m = '<img src=x onerror=alert(1)>';
    expect(decodeCard(fragmentOf(wire({ m })))).toMatchObject({ status: 'ok', card: { message: m } });
  });

  it('snaps an in-range threshold to the 5% step', () => {
    expect(decodeCard(fragmentOf(wire({ r: 63 })))).toMatchObject({ status: 'ok', card: { threshold: 65 } });
  });

  it('ignores a stray message on a prize card', () => {
    expect(decodeCard(fragmentOf(wire({ m: 'secret', p: ['a', 'b'] })))).toMatchObject({
      status: 'ok',
      card: { message: '', prizes: ['a', 'b'] },
    });
  });
});

describe('whitelists', () => {
  it('every cover and theme round-trips', () => {
    for (const cover of COVERS) {
      for (const theme of THEMES) {
        expect(decodeCard(encodeCard(card({ cover, theme })))).toMatchObject({ status: 'ok', card: { cover, theme } });
      }
    }
  });

  it('presets only use whitelisted styles', () => {
    for (const id of PRESET_IDS) {
      expect(COVERS).toContain(PRESET_STYLE[id].cover);
      expect(THEMES).toContain(PRESET_STYLE[id].theme);
    }
  });
});

describe('text cleaning', () => {
  it('counts code points, not UTF-16 units', () => {
    expect(charCount('愛')).toBe(1);
    expect(charCount('𠮷')).toBe(1);
    expect('𠮷'.length).toBe(2);
  });

  it('cleanLine flattens line breaks, collapses spaces and cuts to the limit', () => {
    expect(cleanLine('  a\n b\t\tc  ', 30)).toBe('a b c');
    expect(cleanLine('一二三四五', 3)).toBe('一二三');
  });

  it('cleanMessage keeps line breaks but no more than one blank line in a row', () => {
    expect(cleanMessage('\n\nline 1\r\n\r\n\r\nline 2  \n\n')).toBe('line 1\n\nline 2');
  });

  it('cleanMessage merges lines beyond the line limit into the last one', () => {
    const text = Array.from({ length: 12 }, (_, i) => `L${i + 1}`).join('\n');
    const out = cleanMessage(text);
    expect(out.split('\n')).toHaveLength(LIMITS.messageLines);
    expect(out.endsWith('L10 L11 L12')).toBe(true);
  });

  it('cleanMessage cuts to the character limit', () => {
    expect(charCount(cleanMessage('字'.repeat(500)))).toBe(LIMITS.message);
  });

  it('parsePrizes reads one prize per line and caps the count', () => {
    expect(parsePrizes('頭獎\n\n  二獎  \n銘謝惠顧\n銘謝惠顧')).toEqual(['頭獎', '二獎', '銘謝惠顧', '銘謝惠顧']);
    const many = Array.from({ length: 14 }, (_, i) => `p${i}`).join('\n');
    expect(parsePrizes(many)).toHaveLength(LIMITS.prizes);
    expect(overflowPrizes(many)).toBe(4);
    expect(overflowPrizes('a\nb')).toBe(0);
  });
});

describe('drafts', () => {
  it('cardFromDraft reports what is missing', () => {
    expect(cardFromDraft(draft({ message: '  \n ' })).error).toBe('empty');
    expect(cardFromDraft(draft({ mode: 'prize', prizesText: 'one' })).error).toBe('prizes');
    expect(cardFromDraft(draft({ mode: 'prize', prizesText: 'one\ntwo' })).error).toBeNull();
  });

  it('cardFromDraft keeps only the active mode', () => {
    const { card: message } = cardFromDraft(draft({ message: 'Hi', prizesText: 'a\nb' }));
    expect(message.prizes).toEqual([]);
    const { card: prize } = cardFromDraft(draft({ mode: 'prize', message: 'Hi', prizesText: 'a\nb' }));
    expect(prize).toMatchObject({ message: '', prizes: ['a', 'b'] });
  });

  it('normalizeDraft repairs stored values field by field', () => {
    const fallback = draft({ title: 'fallback' });
    expect(normalizeDraft(null, fallback)).toEqual(fallback);
    expect(normalizeDraft('junk', fallback)).toEqual(fallback);
    const repaired = normalizeDraft({ mode: 'x', message: 'kept', cover: 'plaid', theme: 'night', threshold: 1000, title: 7 }, fallback);
    expect(repaired).toEqual({ ...fallback, message: 'kept', theme: 'night', threshold: 90 });
  });

  it('clampThreshold keeps 30–90 in 5% steps', () => {
    expect(clampThreshold(10)).toBe(30);
    expect(clampThreshold(99)).toBe(90);
    expect(clampThreshold(52)).toBe(50);
    expect(clampThreshold('70')).toBe(70);
    expect(clampThreshold(Number.NaN)).toBe(50);
  });
});

describe('prize draw', () => {
  it('randomIndex is unbiased (rejects the uneven top range)', () => {
    // For max 3 the accepted range is [0, 4294967295); the top value is rejected and drawn again.
    expect(randomIndex(3, sequence(0xffffffff, 4))).toBe(1);
    expect(randomIndex(3, sequence(5))).toBe(2);
    expect(() => randomIndex(0)).toThrow(RangeError);
  });

  it('hiddenText picks one of the prizes, and the message otherwise', () => {
    const prizes = ['a', 'b', 'c'];
    expect(hiddenText(card({ prizes }), sequence(0))).toBe('a');
    expect(hiddenText(card({ prizes }), sequence(2))).toBe('c');
    expect(hiddenText(card({ message: 'secret' }), sequence(2))).toBe('secret');
  });

  it('hiddenText goes through every line before one repeats', () => {
    const prizes = ['a', 'b', 'none', 'none'];
    const dealt: number[] = [];
    const drawn = Array.from({ length: 4 }, () => hiddenText(card({ prizes }), undefined, dealt));
    expect(drawn.sort()).toEqual(prizes);
  });

  it('shows A, B and C once each in three scratched opens, then repeats an earlier one', () => {
    const c = card({ message: '', prizes: ['A', 'B', 'C'] });
    let saved = '[]'; // what the browser keeps between opens
    const openAndScratch = () => {
      const dealt = JSON.parse(saved) as number[];
      const text = hiddenText(c, undefined, dealt);
      saved = JSON.stringify(dealt);
      return text;
    };
    const first = [openAndScratch(), openAndScratch(), openAndScratch()];
    expect([...first].sort()).toEqual(['A', 'B', 'C']);
    expect(first.slice(0, 2)).toContain(openAndScratch());
  });

  it('cardId tells cards apart', () => {
    expect(cardId(card())).toBe(cardId(card()));
    expect(cardId(card())).not.toBe(cardId(card({ prizes: ['a', 'b'] })));
  });

  it('every prize can come up with real randomness', () => {
    const prizes = ['a', 'b', 'c', 'd'];
    const seen = new Set(Array.from({ length: 400 }, () => hiddenText(card({ prizes }))));
    expect([...seen].sort()).toEqual(prizes);
  });
});

describe('no repeats', () => {
  const text = 'Grand prize x1\nCoffee ×3\n\niPhone X15\nBetter luck next time x20';

  it('reads a count at the end of a line', () => {
    expect(parseTickets(text)).toEqual({ prizes: ['Grand prize', 'Coffee', 'iPhone X15', 'Better luck next time'], counts: [1, 3, 1, 20] });
  });

  it('numbers the tickets line by line', () => {
    const c = card(parseTickets(text));
    expect([0, 1, 3, 4, 5, 24].map((n) => ticketPrize(c, n))).toEqual([
      'Grand prize',
      'Coffee',
      'Coffee',
      'iPhone X15',
      'Better luck next time',
      'Better luck next time',
    ]);
  });

  it('carries the counts and refuses broken ones', () => {
    const c = card({ message: '', ...parseTickets(text) });
    expect(decodeCard(encodeCard(c))).toEqual({ status: 'ok', card: c });
    for (const counts of [[1], [1, 0, 1, 1], [1, 1, 1, 498]]) expect(decodeCard(encodeCard({ ...c, counts }))).toEqual({ status: 'invalid' });
  });
});

describe('results that are too long', () => {
  const LONG = 'Grand prize: $50 Amazon gift card for two\nSecond prize: a weekend at the lake house';
  const prizeDraft = (prizesText: string, unique = false) => draft({ mode: 'prize', prizesText, unique });

  it.each([false, true])('names the lines and gives no card to send (no repeats: %s)', (unique) => {
    expect(longPrizeRows(LONG, unique)).toEqual([1, 2]);
    const { card: c, error } = cardFromDraft(prizeDraft(LONG, unique));
    expect(error).toBe('long');
    expect(c.prizes).toEqual(LONG.split('\n')); // never cut
  });

  it('is fine again once both are shorter', () => {
    const text = 'Grand prize: $50 gift card\nSecond prize: lake weekend';
    expect(longPrizeRows(text, false)).toEqual([]);
    const { card: c, error } = cardFromDraft(prizeDraft(text));
    expect(error).toBeNull();
    expect(decodeCard(encodeCard(c))).toMatchObject({ status: 'ok', card: { prizes: text.split('\n') } });
  });

  it.each([false, true])('takes 30 characters and refuses 31 (no repeats: %s)', (unique) => {
    expect(cardFromDraft(prizeDraft(`${'a'.repeat(30)}\nb`, unique)).error).toBeNull();
    expect(cardFromDraft(prizeDraft(`b\n${'a'.repeat(31)}`, unique)).error).toBe('long');
    expect(longPrizeRows(`b\n${'a'.repeat(31)}`, unique)).toEqual([2]);
    expect(longPrizeRows('𠮷'.repeat(30), unique)).toEqual([]);
  });

  it('counts rows as they are in the text box, blank ones too', () => {
    expect(longPrizeRows(`a\n\n${'b'.repeat(31)}`, false)).toEqual([3]);
  });

  it('leaves the number of cards out of the length, but only with no repeats', () => {
    const line = `${'a'.repeat(30)} x20`;
    expect(longPrizeRows(line, true)).toEqual([]);
    expect(longPrizeRows(line, false)).toEqual([1]);
    expect(longPrizeRows(`${'a'.repeat(31)} x20`, true)).toEqual([1]);
  });

  it('ignores lines that are not on the card anyway', () => {
    expect(longPrizeRows(`${'a'.repeat(31)} x0`, true)).toEqual([]);
    expect(longPrizeRows(`${'p\n'.repeat(LIMITS.prizes)}${'a'.repeat(31)}`, false)).toEqual([]);
  });

  it('every ready-made list fits, in every language', () => {
    for (const strings of Object.values(i18n)) {
      expect(cardFromDraft(prizeDraft(strings.client.presets.prize.prizes!.join('\n'))).error).toBeNull();
      expect(cardFromDraft(prizeDraft(strings.prizesPlaceholder)).error).toBeNull();
    }
  });
});

describe('no repeats with x0', () => {
  const unique = (prizesText: string) => cardFromDraft(draft({ mode: 'prize', unique: true, prizesText }));

  it('leaves the line out of the stack', () => {
    const { card: c, error } = unique('Grand prize x2\nSecond prize x0\nThird');
    expect(error).toBeNull();
    expect(c).toMatchObject({ prizes: ['Grand prize', 'Third'], counts: [2, 1] });
    expect(ticketCount(c.counts!)).toBe(3);
    expect([0, 1, 2].map((n) => ticketPrize(c, n))).toEqual(['Grand prize', 'Grand prize', 'Third']);
    expect(decodeCard(encodeCard(c))).toMatchObject({ status: 'ok' });
  });

  it('has nothing to give out when every line is x0', () => {
    expect(unique('Grand prize x0\nSecond prize x0')).toMatchObject({ error: 'noTickets', card: { prizes: [], counts: [] } });
    expect(unique('Grand prize x00\n').error).toBe('noTickets');
    expect(unique(' \n').error).toBe('prizes');
    const again = unique('Grand prize x2\nSecond prize x1');
    expect(again.error).toBeNull();
    expect(ticketCount(again.card.counts!)).toBe(3);
  });

  it('asks for one more result when x0 leaves only one', () => {
    expect(unique('Grand prize x2\nSecond prize x0')).toMatchObject({ error: 'onePrize', card: { prizes: ['Grand prize'], counts: [2] } });
    expect(unique('Grand prize x2').error).toBe('onePrize');
    expect(unique('Grand prize x2\nSecond prize x0\nThird').error).toBeNull();
    expect(unique(`${'a'.repeat(31)} x2\nSecond prize x0`).error).toBe('long');
    // Without "no repeats" both lines are results as typed.
    expect(cardFromDraft(draft({ mode: 'prize', prizesText: 'Grand prize x2\nSecond prize x0' })).error).toBeNull();
  });

  it('does not count x0 towards the 10 results', () => {
    const text = `Gone x0\n${Array.from({ length: LIMITS.prizes }, (_, i) => `p${i} x1`).join('\n')}`;
    expect(parseTickets(text).prizes).toHaveLength(LIMITS.prizes);
    expect(parseTickets(text).prizes.at(-1)).toBe('p9');
    expect(overflowPrizes(text, true)).toBe(0);
    expect(overflowPrizes(text)).toBe(1);
  });

  it('is an ordinary line in a normal draw', () => {
    expect(cardFromDraft(draft({ mode: 'prize', prizesText: 'Grand prize x0\nSecond prize x0' }))).toMatchObject({
      error: null,
      card: { prizes: ['Grand prize x0', 'Second prize x0'] },
    });
  });
});

describe('presets', () => {
  const blank = draft({ message: '' });

  it.each(['zh-TW', 'ja'] as const)('keeps words the maker wrote and changes the look (%s)', (locale) => {
    const words = i18n[locale]!.client.presets;
    const own = draft({ message: '我自己寫了很久的話', title: '給小晴', prizesText: '咖啡券\n電影票', from: '小明', unique: true, threshold: 70 });
    const confession = applyPreset(own, 'confession', words);
    expect(confession).toEqual({ ...own, cover: 'hearts', theme: 'blush' });
    const prize = applyPreset(confession, 'prize', words);
    expect(prize).toEqual({ ...own, mode: 'prize', cover: 'gold', theme: 'cream' });
    expect(applyPreset(prize, 'news', words)).toEqual({ ...own, cover: 'silver', theme: 'mint' });
  });

  it('fills in blank words and replaces those of another preset', () => {
    const words = i18n['zh-TW']!.client.presets;
    let d = blank;
    for (const id of PRESET_IDS) {
      d = applyPreset(d, id, words);
      expect(d).toMatchObject(PRESET_STYLE[id].mode === 'prize' ? { mode: 'prize' } : { mode: 'message', message: words[id].message });
      expect(d.title).toBe(words[id].title);
    }
    expect(d.prizesText).toBe(words.prize.prizes!.join('\n'));
  });

  it('decides field by field', () => {
    const words = i18n['zh-TW']!.client.presets;
    const d = applyPreset({ ...applyPreset(blank, 'birthday', words), title: '給小晴' }, 'confession', words);
    expect(d).toMatchObject({ title: '給小晴', message: words.confession.message });
    const edited = applyPreset({ ...d, message: `${words.confession.message}！` }, 'news', words);
    expect(edited.message).toBe(`${words.confession.message}！`);
  });
});

describe('scratched percentage', () => {
  /** RGBA buffer where the first `cleared` of `total` pixels have alpha 0, the rest 255. */
  const alpha = (total: number, cleared: number) => {
    const data = new Uint8ClampedArray(total * 4);
    for (let i = 0; i < total; i++) data[i * 4 + 3] = i < cleared ? 0 : 255;
    return data;
  };

  it('counts pixels whose alpha fell below the cutoff', () => {
    expect(scratchedRatio(alpha(100, 0))).toBe(0);
    expect(scratchedRatio(alpha(100, 37))).toBeCloseTo(0.37);
    expect(scratchedRatio(alpha(100, 100))).toBe(1);
    expect(scratchedRatio([])).toBe(0);
  });

  it('only reads the alpha channel', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 0]);
    expect(scratchedRatio(data)).toBe(0.5);
  });

  it('treats half-transparent pixels by the cutoff', () => {
    const data = [0, 0, 0, 127, 0, 0, 0, 128];
    expect(scratchedRatio(data)).toBe(0.5);
    expect(scratchedRatio(data, 200)).toBe(1);
  });

  it('shouldReveal compares against the threshold in percent', () => {
    expect(shouldReveal(0.49, 50)).toBe(false);
    expect(shouldReveal(0.5, 50)).toBe(true);
    expect(shouldReveal(scratchedRatio(alpha(64, 45)), 70)).toBe(true); // 70.3%
  });
});

describe('fitFontSize', () => {
  const box = { width: 84, height: 56 };

  it('gives a short reveal the biggest size', () => {
    expect(fitFontSize('是女生！', box)).toBe(16);
  });

  it('shrinks as the message gets longer', () => {
    const short = fitFontSize('生日快樂！', box);
    const medium = fitFontSize('生日快樂！\n今晚的大餐我請客', box);
    const long = fitFontSize('字'.repeat(LIMITS.message), box);
    expect(short).toBeGreaterThan(medium);
    expect(medium).toBeGreaterThan(long);
  });

  it('keeps short lines whole rather than wrapping them at a bigger size', () => {
    const size = fitFontSize('生日快樂！\n今晚的大餐我請客', box);
    expect(textWidth('今晚的大餐我請客') * 1.04).toBeLessThanOrEqual(box.width / size);
    expect(size).toBeGreaterThanOrEqual(8);
  });

  it('lets a long single line wrap instead of shrinking it to fit one row', () => {
    const line = '謝謝你一直以來的陪伴，不管發生什麼事都站在我這邊，今年也請多多指教';
    const size = fitFontSize(line, box);
    expect(size).toBeGreaterThan(box.width / (textWidth(line) * 1.04));
  });

  it('a full-length message still fits the box', () => {
    const text = '字'.repeat(LIMITS.message);
    const size = fitFontSize(text, box);
    const rows = Math.ceil((textWidth(text) * 1.04) / (box.width / size));
    expect(rows * size * 1.35).toBeLessThanOrEqual(box.height);
  });

  it('measures Latin text narrower than CJK', () => {
    expect(textWidth('abcd')).toBeLessThan(textWidth('漢字漢字'));
    expect(fitFontSize("It's a girl!", box)).toBeGreaterThanOrEqual(fitFontSize('Congratulations on your new job!', box));
  });

  it('avoids breaking a long word in half', () => {
    expect(fitFontSize('Supercalifragilistic', box)).toBeLessThan(16);
  });
});

describe('birthday coupon', () => {
  const today = '2026-12-21';
  const coupon = (overrides: Partial<Draft> = {}): Draft =>
    draft({ mode: 'coupon', message: '', promise: '請你吃一頓火鍋', expires: '2027-02-14', from: '小明', cover: COUPON_STYLE.cover, theme: COUPON_STYLE.theme, ...overrides });

  it('turns the three fields into a coupon card', () => {
    const { card: c, error } = cardFromDraft(coupon(), today);
    expect(error).toBeNull();
    expect(c).toMatchObject({ message: '', from: '小明', prizes: [], threshold: 50, coupon: { promise: '請你吃一頓火鍋', expires: '2027-02-14' } });
    expect(c.counts).toBeUndefined();
  });

  it('survives the link exactly as typed', () => {
    const { card: c } = cardFromDraft(coupon(), today);
    expect(decodeCard(encodeCard(c))).toEqual({ status: 'ok', card: c });
    const { card: en } = cardFromDraft(coupon({ promise: 'Dinner on me', from: 'Amy' }), today);
    expect(decodeCard(encodeCard(en))).toEqual({ status: 'ok', card: en });
  });

  it('shows the expiry as 2027/02/14 in Chinese and Feb 14, 2027 in English', () => {
    expect(formatExpiryDate('2027-02-14', 'zh-TW')).toBe('2027/02/14');
    expect(formatExpiryDate('2027-02-14', 'en')).toBe('Feb 14, 2027');
    expect(formatExpiryDate('', 'en')).toBe('');
  });

  it('an empty expiry means no expiry, in the card and in the link', () => {
    const { card: c, error } = cardFromDraft(coupon({ expires: '' }), today);
    expect(error).toBeNull();
    expect(c.coupon?.expires).toBe('');
    const result = decodeCard(encodeCard(c));
    expect(result.status === 'ok' && result.card.coupon?.expires).toBe('');
  });

  it('refuses a past expiry but keeps today', () => {
    expect(cardFromDraft(coupon({ expires: '2026-12-01' }), today).error).toBe('expired');
    expect(cardFromDraft(coupon({ expires: '2026-12-20' }), today).error).toBe('expired');
    expect(cardFromDraft(coupon({ expires: '2026-12-21' }), today).error).toBeNull();
    expect(cardFromDraft(coupon({ expires: '' }), today).error).toBeNull();
    expect(isExpired('2026-12-01', today)).toBe(true);
    expect(isExpired('', today)).toBe(false);
    expect(isExpired('2027-01-01', today)).toBe(false);
  });

  it('needs a promise', () => {
    expect(cardFromDraft(coupon({ promise: '   ' }), today).error).toBe('promise');
    expect(cardFromDraft(coupon({ promise: undefined }), today).error).toBe('promise');
  });

  it('is never a prize card, with or without "no repeats"', () => {
    const { card: c } = cardFromDraft(coupon({ unique: true, prizesText: 'a x2\nb' }), today);
    expect(c.prizes).toEqual([]);
    expect(c.counts).toBeUndefined();
  });

  it('reads real calendar dates only', () => {
    expect(isIsoDate('2027-02-14')).toBe(true);
    expect(isIsoDate('2028-02-29')).toBe(true);
    expect(isIsoDate('2027-02-29')).toBe(false);
    expect(isIsoDate('2027-13-01')).toBe(false);
    expect(isIsoDate('2027-2-14')).toBe(false);
    expect(isIsoDate('')).toBe(false);
    expect(isIsoDate(20270214)).toBe(false);
  });

  it('uses the device’s own date for today', () => {
    expect(localIsoDate(new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
    expect(localIsoDate(new Date(2027, 0, 1, 0, 0))).toBe('2027-01-01');
  });

  it('refuses broken coupon links', () => {
    const base = { v: 1, c: 'gold', b: 'cream', r: 50 };
    expect(decodeCard(fragmentOf({ ...base, u: '' })).status).toBe('invalid');
    expect(decodeCard(fragmentOf({ ...base, u: 'x'.repeat(LIMITS.promise + 1) })).status).toBe('invalid');
    expect(decodeCard(fragmentOf({ ...base, u: 'ok', d: '2027-02-30' })).status).toBe('invalid');
    expect(decodeCard(fragmentOf({ ...base, u: 'ok', p: ['a', 'b'] })).status).toBe('invalid');
    expect(decodeCard(fragmentOf({ ...base, u: 'ok', m: 'hi' })).status).toBe('invalid');
    expect(decodeCard(fragmentOf({ ...base, u: 'ok', d: '2027-02-14' }))).toMatchObject({ status: 'ok', card: { coupon: { promise: 'ok', expires: '2027-02-14' } } });
  });

  it('remembers coupon fields in the draft and drops a broken date', () => {
    const fallback = draft();
    expect(normalizeDraft({ mode: 'coupon', promise: '請你吃一頓火鍋', expires: '2027-02-14' }, fallback)).toMatchObject({
      mode: 'coupon',
      promise: '請你吃一頓火鍋',
      expires: '2027-02-14',
    });
    expect(normalizeDraft({ mode: 'coupon', expires: 'soon' }, { ...fallback, expires: '' }).expires).toBe('');
    expect(normalizeDraft({ expires: '' }, fallback).expires).toBe('');
  });

  it('wraps the promise for the downloaded image', () => {
    const len = (s: string) => charCount(s);
    expect(wrapText('請你吃一頓火鍋', 4, len)).toEqual(['請你吃一', '頓火鍋']);
    expect(wrapText('Dinner on me', 9, len)).toEqual(['Dinner on', 'me']);
    expect(wrapText('abcdefghij', 4, len)).toEqual(['abcd', 'efgh', 'ij']);
    expect(wrapText('請你吃 hotpot', 6, len)).toEqual(['請你吃', 'hotpot']);
    expect(wrapText('short', 20, len)).toEqual(['short']);
    expect(wrapText('', 20, len)).toEqual([]);
  });
});

describe('coupon date field', () => {
  const today = '2026-12-21';

  it('an empty field means no expiry', () => {
    expect(expiryProblem('', false, today)).toBeNull();
  });

  it('a half-typed or impossible date is not taken as "no expiry"', () => {
    // The field reads '' while it holds a date the browser cannot parse, with validity.badInput set.
    expect(expiryProblem('', true, today)).toBe('incomplete');
    expect(expiryProblem('2027-02-14', true, today)).toBe('incomplete');
    expect(expiryProblem('20271-02-14', false, today)).toBe('incomplete');
    expect(expiryProblem('2027-02-30', false, today)).toBe('incomplete');
  });

  it('a past date is expired, today and later are fine', () => {
    expect(expiryProblem('2026-12-01', false, today)).toBe('expired');
    expect(expiryProblem('2026-12-20', false, today)).toBe('expired');
    expect(expiryProblem('2026-12-21', false, today)).toBeNull();
    expect(expiryProblem('2027-02-14', false, today)).toBeNull();
  });
});

describe('coming in for a coupon', () => {
  const used = draft({ mode: 'prize', cover: 'stars', theme: 'night', threshold: 80, unique: true, prizesText: 'A x2\nB', message: '哈囉', title: '標題', from: '小明', promise: '請你吃一頓火鍋', expires: '2027-02-14' });

  it('is always a coupon with its own look, whatever the draft was', () => {
    for (const mode of ['message', 'prize', 'coupon'] as const) {
      expect(couponDraft({ ...used, mode }, '範例')).toMatchObject({ mode: 'coupon', cover: COUPON_STYLE.cover, theme: COUPON_STYLE.theme, threshold: 50 });
    }
  });

  it('keeps every word that was typed', () => {
    const { promise, expires, from, title, message, prizesText, unique } = used;
    expect(couponDraft(used, '範例')).toMatchObject({ promise, expires, from, title, message, prizesText, unique });
  });

  it('gives the example only when there is no promise', () => {
    expect(couponDraft(draft(), '範例')).toMatchObject({ promise: '範例', expires: '' });
    expect(couponDraft(draft({ promise: '  ' }), '範例').promise).toBe('範例');
  });
});

describe('expiry line on the coupon', () => {
  it.each([
    ['zh-TW', '2027/02/14 前有效', '無使用期限'],
    ['en', 'Valid until Feb 14, 2027', 'No expiration date'],
  ] as const)('%s: a date, none, and a half-typed one', (locale, dated, none) => {
    const words = i18n[locale]!.client.coupon!;
    expect(expiryLine('2027-02-14', false, words, locale)).toBe(dated);
    expect(expiryLine('', false, words, locale)).toBe(none);
    expect(expiryLine('', true, words, locale)).toBe(words.incomplete);
    expect(words.incomplete).not.toBe(none);
  });
});

it('the download note says what to do in LINE', () => {
  expect(i18n['zh-TW']!.client.coupon!.saved).toMatch(/LINE.*外部瀏覽器.*截圖/);
  expect(i18n.en!.client.coupon!.saved).toMatch(/LINE.*external browser.*screenshot/);
});
