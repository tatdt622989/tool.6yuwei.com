import { describe, expect, it } from 'vitest';
import { toolPath } from '../registry-core';
import i18n, { type QuickStrings } from './i18n';
import metaEn from './meta.en';
import metaEs from './meta.es';
import { OCCASION_LOCALES, OCCASION_PAGES, occasionVariant } from './occasions';
import {
  cardEvent,
  cardFromDraft,
  cleanLine,
  cleanMessage,
  COVERS,
  decodeCard,
  DEFAULT_OCCASION,
  draftKey,
  encodeCard,
  EXTRA_PRESET_IDS,
  guessUse,
  isOccasion,
  LIMITS,
  OCCASION_IDS,
  OCCASION_STYLE,
  restoreDraft,
  sendUrl,
  shareUrl,
  THEMES,
  USE_IDS,
  useCode,
  useFromUrl,
  usePath,
  wordsChanged,
  type Draft,
  type OccasionId,
} from './logic';

const quickOf = (locale: 'en' | 'es'): QuickStrings => i18n[locale]!.client.quick!;
const BASE = { en: '/en/scratch-card/', es: '/es/scratch-card/' } as const;

const ready = (locale: 'en' | 'es', id: OccasionId): Draft => {
  const { title, from, lines } = quickOf(locale).occasions[id];
  const { cover, theme } = OCCASION_STYLE[id];
  return { mode: 'message', message: lines[0], prizesText: 'A\nB', unique: false, title, from, cover, theme, threshold: 50 };
};

describe('ready-made cards', () => {
  it('has the six occasions in order, birthday by default', () => {
    expect(OCCASION_IDS).toEqual(['valentine', 'birthday', 'pregnancy', 'bridesmaid', 'godparent', 'gift']);
    expect(DEFAULT_OCCASION).toBe('birthday');
  });

  it('has 3 messages per occasion: 18 in English, 18 in Spanish, 36 different ones', () => {
    const lines = OCCASION_LOCALES.map((locale) => {
      const { occasions } = quickOf(locale);
      expect(Object.keys(occasions)).toEqual([...OCCASION_IDS]);
      for (const id of OCCASION_IDS) expect(occasions[id].lines).toHaveLength(3);
      return OCCASION_IDS.flatMap((id) => [...occasions[id].lines]);
    });
    expect(lines.map((l) => l.length)).toEqual([18, 18]);
    expect(new Set(lines.flat()).size).toBe(36);
  });

  it('keeps each language to itself', () => {
    const words = (locale: 'en' | 'es') => OCCASION_IDS.flatMap((id) => [...quickOf(locale).occasions[id].lines, quickOf(locale).occasions[id].title, quickOf(locale).occasions[id].from]);
    for (const text of words('en')) {
      expect(text).not.toMatch(/[áéíóúñü¿¡]/i);
      expect(text).not.toMatch(/\b(que|para|quieres|tu|un|una|el|la|de)\b/i);
    }
    for (const text of words('es')) expect(text).not.toMatch(/\b(the|you|your|will|with|and|is|of|to)\b/i);
  });

  it.each(OCCASION_LOCALES)('every %s card is complete and survives the link unchanged', (locale) => {
    for (const id of OCCASION_IDS) {
      const { title, from, lines, label } = quickOf(locale).occasions[id];
      expect(label).not.toBe('');
      expect(title).not.toBe('');
      expect(from).not.toBe('');
      expect(cleanLine(title, LIMITS.title)).toBe(title);
      expect(cleanLine(from, LIMITS.from)).toBe(from);
      for (const line of lines) {
        expect(line).not.toBe('');
        expect(cleanMessage(line)).toBe(line);
        const { card, error } = cardFromDraft({ ...ready(locale, id), message: line });
        expect(error).toBeNull();
        expect(decodeCard(`#${encodeCard(card)}`)).toEqual({ status: 'ok', card: { ...card, message: line, title, from } });
      }
    }
  });

  it('the title and the name do not give the news away', () => {
    for (const locale of OCCASION_LOCALES) {
      const { pregnancy, bridesmaid, godparent } = quickOf(locale).occasions;
      expect(`${pregnancy.title} ${pregnancy.from}`).not.toMatch(/baby|pregnan|beb[eé]|embaraz/i);
      expect(bridesmaid.title).not.toMatch(/bridesmaid|dama/i);
      expect(godparent.title).not.toMatch(/godparent|padrin|madrin/i);
    }
  });

  it('uses styles that exist', () => {
    for (const id of OCCASION_IDS) {
      expect(COVERS).toContain(OCCASION_STYLE[id].cover);
      expect(THEMES).toContain(OCCASION_STYLE[id].theme);
    }
  });

  it('zh-TW and ja stay without ready-made cards', () => {
    expect(i18n['zh-TW']!.client.quick).toBeUndefined();
    expect(i18n.ja!.client.quick).toBeUndefined();
  });

  it('keeps the older ideas on offer', () => {
    expect(EXTRA_PRESET_IDS).toEqual(['confession', 'gender', 'prize', 'proposal', 'news']);
  });
});

describe('addresses', () => {
  it('code numbers never change: they are in links already sent', () => {
    expect(USE_IDS).toEqual(['valentine', 'birthday', 'pregnancy', 'bridesmaid', 'godparent', 'gift', 'confession', 'gender', 'prize', 'proposal', 'news', 'coupon']);
    expect(useCode('valentine')).toBe(1);
    expect(useCode('gift')).toBe(6);
    expect(useCode('news')).toBe(11);
    expect(useCode('coupon')).toBe(12);
  });

  it('gives an occasion its own page and an older idea a code', () => {
    expect(usePath(BASE.en, 'pregnancy')).toBe('/en/scratch-card/pregnancy/');
    expect(usePath(BASE.es, 'gift')).toBe('/es/scratch-card/gift/');
    expect(usePath(BASE.es, 'gender')).toBe('/es/scratch-card/?k=8');
  });

  it('reads the use back from every address it makes', () => {
    for (const base of Object.values(BASE)) {
      for (const use of USE_IDS) {
        const page = new URL(usePath(base, use), 'https://example.com');
        expect(page.pathname.startsWith(base)).toBe(true);
        expect(useFromUrl(page.pathname, page.search)).toBe(use);
        const link = new URL(sendUrl('https://example.com', base, use, cardFromDraft(ready('en', 'gift')).card));
        expect(useFromUrl(link.pathname, link.search)).toBe(use);
      }
    }
  });

  it('names no use for older links and codes that do not exist', () => {
    for (const search of ['', '?k=', '?k=0', '?k=13', '?k=99', '?k=-1', '?k=1.5', '?k=abc', '?k=002', '?preset=', '?preset=prize', '?utm_source=x']) {
      expect(useFromUrl(BASE.en, search), search).toBeNull();
    }
    expect(useFromUrl('/es/scratch-card', '')).toBeNull();
    expect(useFromUrl('/en/scratch-card/valentine', '')).toBe('valentine');
    // The page wins over a stray code.
    expect(useFromUrl('/en/scratch-card/valentine/', '?k=2')).toBe('valentine');
  });

  it('opens the coupon from the birthday candles link and from its code', () => {
    expect(useFromUrl(BASE.en, '?preset=coupon')).toBe('coupon');
    expect(useFromUrl(BASE.en, '?k=12')).toBe('coupon');
    expect(usePath(BASE.en, 'coupon')).toBe('/en/scratch-card/?k=12');
  });

  it('isOccasion only accepts the six', () => {
    for (const v of ['prize', 'news', '', 'Valentine', 1, null, undefined]) expect(isOccasion(v)).toBe(false);
    for (const id of OCCASION_IDS) expect(isOccasion(id)).toBe(true);
  });

  it('the link carries the edited words, and what is before # does not name the occasion', () => {
    const { card } = cardFromDraft({ ...ready('en', 'pregnancy'), title: 'Hi Grandma', message: 'Due in May', from: 'Ana' });
    const url = sendUrl('https://example.com', BASE.en, 'pregnancy', card);
    const [page, fragment] = url.split('#');
    expect(page).toBe('https://example.com/en/scratch-card/?k=3');
    expect(decodeCard(`#${fragment}`)).toMatchObject({ status: 'ok', card: { title: 'Hi Grandma', message: 'Due in May', from: 'Ana' } });
  });

  it('encodes the card exactly as links always have', () => {
    const { card } = cardFromDraft(ready('es', 'birthday'));
    const old = shareUrl('https://example.com/es/scratch-card/', card);
    expect(sendUrl('https://example.com', BASE.es, 'birthday', card).split('#')[1]).toBe(old.split('#')[1]);
  });

  it('still reads a link made before occasions existed', () => {
    const fragment = '#card=eyJ2IjoxLCJjIjoiaGVhcnRzIiwiYiI6Im5pZ2h0IiwiciI6NzAsIm0iOiJPbGQgd29yZHNcbnN0YXkiLCJ0IjoiQm95IG9yIGdpcmw_IiwiZiI6IkFubiJ9';
    const old = { message: 'Old words\nstay', title: 'Boy or girl?', from: 'Ann', cover: 'hearts', theme: 'night', threshold: 70, prizes: [] };
    const result = decodeCard(fragment);
    expect(result).toEqual({ status: 'ok', card: old });
    if (result.status === 'ok') expect(`#${encodeCard(result.card)}`).toBe(fragment);
  });

  it('guesses the use of an older link', () => {
    const titles = { birthday: 'Happy birthday!', gender: 'Boy or girl?', valentine: 'For my favorite person' };
    expect(guessUse({ title: 'Boy or girl?', prizes: [] }, titles)).toBe('gender');
    expect(guessUse({ title: 'For my favorite person', prizes: [] }, titles)).toBe('valentine');
    expect(guessUse({ title: 'Boy or girl?', prizes: ['A', 'B'] }, titles)).toBe('prize');
    expect(guessUse({ title: 'My own title', prizes: [] }, titles)).toBe('birthday');
    expect(guessUse({ title: '', prizes: [] }, { ...titles, valentine: '' })).toBe('birthday');
    expect(guessUse({ title: '', prizes: [], coupon: { promise: 'Dinner on me', expires: '' } }, titles)).toBe('coupon');
  });
});

describe('drafts per use', () => {
  it('never shares a key between languages or uses', () => {
    const keys = OCCASION_LOCALES.flatMap((locale) => USE_IDS.map((use) => draftKey(locale, use)));
    expect(new Set(keys).size).toBe(24);
    expect(draftKey('en', 'gift')).toBe('scratch-card:en:gift');
  });

  it('brings back the edited title, message and name', () => {
    const base = ready('en', 'gift');
    const saved = { ...base, title: 'Open me', message: 'Two tickets', from: 'Leo', threshold: 80 };
    expect(restoreDraft(JSON.parse(JSON.stringify(saved)), base)).toEqual(saved);
  });

  it('starts from the finished card when nothing usable is saved', () => {
    const base = ready('es', 'godparent');
    for (const raw of [null, undefined, 'x', 7]) expect(restoreDraft(raw, base)).toEqual(base);
  });

  it('refills a wiped message or prize list but respects an erased title and name', () => {
    const base = ready('en', 'birthday');
    expect(restoreDraft({ ...base, message: ' \n ', title: '', from: '', prizesText: ' ' }, base)).toEqual({ ...base, title: '', from: '' });
    // On a prize card the unused message may stay empty.
    expect(restoreDraft({ ...base, mode: 'prize', message: '' }, base).message).toBe('');
  });

  it('refills a wiped promise on a coupon, and only there', () => {
    const base: Draft = { ...ready('en', 'birthday'), mode: 'coupon', promise: 'Movie night, your pick', expires: '' };
    expect(restoreDraft({ ...base, promise: '  ', expires: '2027-02-14' }, base)).toEqual({ ...base, expires: '2027-02-14' });
    expect(restoreDraft({ ...base, promise: 'Dinner on me' }, base).promise).toBe('Dinner on me');
    expect(restoreDraft({ ...base, mode: 'message', promise: '' }, base).promise).toBe('');
    // A draft saved before coupons existed still compares equal to the untouched card.
    const now = { ...ready('en', 'gift'), promise: '', expires: '' };
    expect(JSON.stringify(restoreDraft(ready('en', 'gift'), now))).toBe(JSON.stringify(restoreDraft(null, now)));
  });

  it('wordsChanged sees words, not looks', () => {
    const a = ready('en', 'birthday');
    expect(wordsChanged(a, { ...a })).toBe(false);
    expect(wordsChanged(a, { ...a, cover: 'mint', theme: 'night', threshold: 90, unique: true, mode: 'prize' })).toBe(false);
    expect(wordsChanged(a, { ...a, promise: '', expires: '' })).toBe(false);
    for (const key of ['title', 'message', 'from', 'prizesText', 'promise', 'expires'] as const) expect(wordsChanged(a, { ...a, [key]: 'x' }), key).toBe(true);
  });
});

describe('events', () => {
  it('carry the use and the method, nothing else', () => {
    expect(cardEvent('card_open', 'valentine', 'maker')).toEqual({ item_id: 'valentine', method: 'maker' });
    expect(cardEvent('card_edit', 'gift', 'typed')).toEqual({ item_id: 'gift', method: 'typed' });
    expect(cardEvent('card_link', 'gender')).toEqual({ item_id: 'gender' });
    expect(cardEvent('share', 'birthday', 'copy_link')).toEqual({ item_id: 'birthday', method: 'copy_link', content_type: 'tool_result' });
  });
});

describe('occasion pages', () => {
  it('point at each other across languages', () => {
    expect(occasionVariant('es', 'bridesmaid')).toMatchObject({
      id: 'bridesmaid',
      path: '/es/scratch-card/bridesmaid/',
      alternates: { en: '/en/scratch-card/bridesmaid/', es: '/es/scratch-card/bridesmaid/' },
    });
    for (const locale of OCCASION_LOCALES) expect(toolPath('scratch-card', locale)).toBe(BASE[locale]);
  });

  it('have their own title, description and heading', () => {
    const pages = OCCASION_LOCALES.flatMap((locale) => OCCASION_IDS.map((id) => OCCASION_PAGES[locale][id]));
    const all = [...pages, metaEn, metaEs];
    for (const key of ['name', 'seoTitle', 'description', 'intro'] as const) {
      expect(new Set(all.map((p) => p[key])).size, key).toBe(14);
      expect(all.every((p) => (p[key] ?? '').trim() !== '')).toBe(true);
    }
    for (const page of all) expect(page.description.length).toBeLessThanOrEqual(180);
  });
});
