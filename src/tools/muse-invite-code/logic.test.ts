import { describe, expect, it } from 'vitest';
import type { ToolMeta } from '../types';
import i18n from './i18n';
import { REASONS, SEE_ALSO, ageOf, anotherCodeHelps, isValidCode, lastCopied, nextCode, normalizeCode, pickCode, whyNoCode, withCopied, withShared } from './logic';
import metaZh from './meta';
import metaEn from './meta.en';
import metaEs from './meta.es';
import metaJa from './meta.ja';

describe('normalizeCode', () => {
  it('upper-cases and drops spaces, dashes and symbols', () => {
    expect(normalizeCode(' abc-123 ')).toBe('ABC123');
  });

  it('turns full-width letters and digits into ASCII', () => {
    expect(normalizeCode('ＡＢＣ１２３')).toBe('ABC123');
  });

  it('keeps only the code from pasted text', () => {
    expect(normalizeCode('邀請碼：xy12z9')).toBe('XY12Z9');
  });
});

describe('isValidCode', () => {
  it('accepts exactly 6 letters or digits', () => {
    expect(isValidCode('A1B2C3')).toBe(true);
    expect(isValidCode('7K2Q9Z')).toBe(true);
    expect(isValidCode('ABCDE')).toBe(false);
    expect(isValidCode('ABCDEFG')).toBe(false);
    expect(isValidCode('abc123')).toBe(false);
  });
});

describe('pickCode', () => {
  const codes = [
    { code: 'AAAAAA', served: 9 },
    { code: 'BBBBBB', served: 0 },
    { code: 'CCCCCC', served: 4 },
    { code: 'DDDDDD', served: 1 },
    { code: 'EEEEEE', served: 7 },
    { code: 'FFFFFF', served: 2 },
  ];

  it('picks among the least-copied third', () => {
    expect(pickCode(codes, [], () => 0)?.code).toBe('BBBBBB');
    expect(pickCode(codes, [], () => 0.99)?.code).toBe('DDDDDD');
  });

  it('skips codes already tried and returns null when none are left', () => {
    expect(pickCode(codes, ['BBBBBB', 'DDDDDD'], () => 0)?.code).toBe('FFFFFF');
    expect(pickCode(codes, codes.map((c) => c.code))).toBeNull();
  });
});

describe('whyNoCode', () => {
  const codes = [{ code: 'AAAAAA' }, { code: 'BBBBBB' }];

  it('says the library cannot be reached when nothing could be loaded', () => {
    expect(whyNoCode([], [], true)).toBe('offline');
    expect(whyNoCode([], ['AAAAAA'], true)).toBe('offline');
  });

  it('says the library is empty when it answered with no codes', () => {
    expect(whyNoCode([], [], false)).toBe('empty');
    expect(whyNoCode([], ['AAAAAA'], false)).toBe('empty');
  });

  it('says every code was tried only when every listed one was, also after a refresh that failed', () => {
    expect(whyNoCode(codes, ['ZZZZZZ', 'BBBBBB', 'AAAAAA'], false)).toBe('noneLeft');
    expect(whyNoCode(codes, ['AAAAAA', 'BBBBBB'], true)).toBe('noneLeft');
  });

  it('says the rest is used up when some or all of the listed codes were never tried', () => {
    expect(whyNoCode(codes, [], false)).toBe('restUsedUp');
    expect(whyNoCode(codes, ['AAAAAA'], false)).toBe('restUsedUp');
    expect(whyNoCode(codes, ['ZZZZZZ'], true)).toBe('restUsedUp');
  });

  it('has its own words for each reason in every language', () => {
    for (const locale of ['zh-TW', 'en', 'ja', 'es'] as const) {
      const { offline, empty, noneLeft, restUsedUp } = i18n[locale]!.client;
      expect(new Set([offline, empty, noneLeft, restUsedUp]).size).toBe(4);
    }
  });
});

describe('ageOf', () => {
  const now = Date.parse('2026-12-10T12:00:00Z');

  it('says now under a minute and for future or broken times', () => {
    expect(ageOf('2026-12-10T11:59:30Z', now)).toBe('now');
    expect(ageOf('2026-12-10T12:05:00Z', now)).toBe('now');
    expect(ageOf('nonsense', now)).toBe('now');
  });

  it('uses minutes, hours, then days', () => {
    expect(ageOf('2026-12-10T11:45:00Z', now)).toEqual({ value: -15, unit: 'minute' });
    expect(ageOf('2026-12-10T09:00:00Z', now)).toEqual({ value: -3, unit: 'hour' });
    expect(ageOf('2026-12-08T12:00:00Z', now)).toEqual({ value: -2, unit: 'day' });
  });
});

describe('anotherCodeHelps', () => {
  it('lists the five cases, and offers another code only when this one is used up', () => {
    expect(REASONS).toEqual(['full', 'redeemed', 'where', 'expired', 'blocked']);
    expect(REASONS.filter(anotherCodeHelps)).toEqual(['full']);
  });
});

describe('SEE_ALSO', () => {
  it('leads from "cannot find it" and "already redeemed" to the cases they are mistaken for', () => {
    expect(SEE_ALSO).toEqual({ redeemed: ['full'], where: ['redeemed', 'expired'] });
  });
});

describe('nextCode', () => {
  const codes = [
    { code: 'AAAAAA', served: 0 },
    { code: 'BBBBBB', served: 1 },
    { code: 'CCCCCC', served: 2 },
    { code: 'DDDDDD', served: 30 },
  ];
  const base = { current: 'AAAAAA', dead: [] as string[], tried: [] as string[], maxCopies: 30 };
  const rolls = [0, 0.25, 0.5, 0.75, 0.999];
  /** Every code that can come out, whatever the random number. */
  const possible = (list: typeof codes, options: Parameters<typeof nextCode>[1]) => [
    ...new Set(rolls.map((roll) => nextCode(list, options, () => roll)?.code ?? null)),
  ];

  it('never gives back the code that just failed, even when it is the least copied', () => {
    expect(possible(codes, base)).toEqual(['BBBBBB']);
    expect(possible(codes.slice(0, 1), base)).toEqual([null]);
  });

  it('skips codes reported ✗ in this browser', () => {
    expect(possible(codes, { ...base, dead: ['BBBBBB'] })).toEqual(['CCCCCC']);
    expect(possible(codes, { ...base, dead: ['BBBBBB', 'CCCCCC', 'DDDDDD'] })).toEqual([null]);
  });

  it('gives nothing for an empty list', () => {
    expect(nextCode([], base)).toBeNull();
  });

  it('prefers codes not copied yet', () => {
    expect(possible(codes, { ...base, tried: ['AAAAAA', 'BBBBBB'] })).toEqual(['CCCCCC']);
  });

  it('keeps codes copied 30 times for when nothing else is left', () => {
    expect(possible(codes, { ...base, tried: ['BBBBBB', 'CCCCCC'], last: 'CCCCCC' })).toEqual(['BBBBBB']);
    expect(possible(codes, { ...base, dead: ['BBBBBB', 'CCCCCC'] })).toEqual(['DDDDDD']);
    expect(possible([codes[0], { code: 'EEEEEE', served: 29 }, codes[3]], base)).toEqual(['EEEEEE']);
  });

  it('once everything was copied, offers those again without repeating the last one', () => {
    const tried = ['BBBBBB', 'CCCCCC'];
    expect(possible(codes, { ...base, tried, last: 'BBBBBB' })).toEqual(['CCCCCC']);
    expect(possible(codes.slice(0, 2), { ...base, tried, last: 'BBBBBB' })).toEqual(['BBBBBB']);
  });

  it('leaves the list and the options as they were', () => {
    const list = structuredClone(codes);
    const options = { ...base, tried: ['CCCCCC'], dead: ['BBBBBB'] };
    nextCode(list, options);
    expect(list).toEqual(codes);
    expect(options).toEqual({ ...base, tried: ['CCCCCC'], dead: ['BBBBBB'] });
  });
});

describe('the code copied last', () => {
  const codes = [{ code: 'AAAAAA', served: 0 }, { code: 'BBBBBB', served: 0 }];
  const copyAll = (...order: string[]) => order.reduce(withCopied, [] as string[]);

  it('moves a code copied again to the end, without listing it twice', () => {
    expect(copyAll('AAAAAA', 'BBBBBB')).toEqual(['AAAAAA', 'BBBBBB']);
    expect(copyAll('AAAAAA', 'BBBBBB', 'AAAAAA')).toEqual(['BBBBBB', 'AAAAAA']);
    expect(copyAll('AAAAAA', 'AAAAAA')).toEqual(['AAAAAA']);
  });

  it('is A after copying A, B, A, and the next one is then B', () => {
    const tried = copyAll('AAAAAA', 'BBBBBB', 'AAAAAA');
    const current = lastCopied(tried, codes)!;
    expect(current).toBe('AAAAAA');
    expect(nextCode(codes, { current, dead: [], tried, maxCopies: 30 })?.code).toBe('BBBBBB');
  });

  it('skips copied codes that left the list, and falls back to the first one listed', () => {
    expect(lastCopied(['BBBBBB', 'ZZZZZZ'], codes)).toBe('BBBBBB');
    expect(lastCopied(['ZZZZZZ'], codes)).toBe('AAAAAA');
    expect(lastCopied(['AAAAAA'], [])).toBeUndefined();
  });

  it('is not the code the visitor shared', () => {
    expect(withShared(['AAAAAA'], 'BBBBBB')).toEqual(['BBBBBB', 'AAAAAA']);
    expect(withShared(['BBBBBB', 'AAAAAA'], 'BBBBBB')).toEqual(['BBBBBB', 'AAAAAA']);
    expect(lastCopied(withShared(['AAAAAA'], 'BBBBBB'), codes)).toBe('AAAAAA');
  });
});

describe('what the page says', () => {
  const pages: {
    locale: 'zh-TW' | 'en' | 'ja' | 'es';
    meta: ToolMeta;
    help: string;
    query: string;
    noUse: RegExp;
    unknown: RegExp;
    oldLimit: RegExp;
  }[] = [
    {
      locale: 'zh-TW',
      meta: metaZh,
      help: '換不了？',
      query: 'Muse 邀請碼不能用',
      noUse: /換其他碼也不能解決/,
      unknown: /未知|查不到|說法不一|查證/,
      oldLimit: /最多 30|使用上限/,
    },
    {
      locale: 'en',
      meta: metaEn,
      help: 'Not working?',
      query: 'Muse invite code not working',
      noUse: /a different code won’t fix this/,
      unknown: /unknown|reports differ|we found no|\(checked/i,
      oldLimit: /up to 30|most Muse allows/i,
    },
    {
      locale: 'ja',
      meta: metaJa,
      help: '使えない？',
      query: 'Muse 招待コード 使えない',
      noUse: /別のコードに替えても解決しません/,
      unknown: /不明|見つかりませんでした|情報が分かれている|確認）/,
      oldLimit: /最大 30|Muse の上限/,
    },
    {
      locale: 'es',
      meta: metaEs,
      help: '¿No funciona?',
      query: 'código de invitación Muse no funciona',
      noUse: /probar con otro( código)? no lo resuelve/,
      unknown: /no se sabe|no encontramos|no coinciden|consultado el/i,
      oldLimit: /hasta 30|máximo que permite Muse/i,
    },
  ];

  describe.each(pages)('$locale', ({ locale, meta, help, query, noUse, unknown, oldLimit }) => {
    const s = i18n[locale]!;
    const { reasons, places } = s.fix;

    it('has the button and all five cases, each with its own label, conclusion and next step', () => {
      expect(s.client.help).toBe(help);
      expect(s.client.helpTitle).toContain('{code}');
      for (const text of [s.fix.back, s.client.pasteIt, s.client.copyFailed, s.client.noNext]) expect(text.length).toBeGreaterThan(3);
      expect(Object.keys(reasons).sort()).toEqual([...REASONS].sort());
      for (const part of ['label', 'verdict', 'step'] as const) {
        const texts = REASONS.map((reason) => reasons[reason][part]);
        expect(texts.every((text) => text.length > 3)).toBe(true);
        expect(new Set(texts).size).toBe(5);
      }
    });

    it('says another code does not help only when the account or the time is the problem', () => {
      expect(REASONS.filter((reason) => noUse.test(reasons[reason].verdict))).toEqual(['redeemed', 'expired']);
      expect(reasons.expired.label).toContain('48');
    });

    it('says where the entry is in the app', () => {
      expect(places).toHaveLength(1);
      expect(places[0].text).toContain('Settings → Redeem invite code');
    });

    it('leaves out what is not known, and never says when something was checked', () => {
      const text = JSON.stringify([s, { ...meta, updated: '' }]);
      expect(text).not.toMatch(unknown);
      expect(text).not.toMatch(/20\d\d-\d\d-\d\d/);
      expect(text).not.toMatch(oldLimit);
    });

    it('gives no length for the cooldown', () => {
      const text = Object.values(reasons.blocked).join(' ');
      // The 48 hours to redeem are the only number
      expect(text.match(/\d+/g)).toEqual(['48']);
    });

    it('answers what people search for, with a link to the codes on the same page', () => {
      const answers = meta.faq.filter((item) => item.q.includes(query));
      expect(answers).toHaveLength(1);
      expect(answers[0].a).toContain('48');
      expect(answers[0].link?.href).toBe('#ml-list');
      expect(answers[0].link?.text).toContain(help);
      expect(meta.howTo.join(' ')).toContain(help);
    });

    it('keeps the questions to four at most', () => {
      expect(meta.faq.length).toBeLessThanOrEqual(4);
    });
  });
});
