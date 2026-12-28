import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { UNRELEASED } from '../config/unreleased';
import type { Locale } from '../i18n/locales';
import { toolsFor } from '../tools/registry';
import { buildDoc, encode, parseVectors, rank, splitWords } from './semantic';

const read = (name: string) => readFileSync(join(process.cwd(), 'src/search/data', name));

function setup(locale: Locale) {
  const vectors = parseVectors(new Uint8Array(read(`${locale}.bin`)).buffer);
  const phrases: Record<string, string[]> = JSON.parse(read(`phrases.${locale}.json`).toString());
  const docs = toolsFor(locale).map((t) => buildDoc(vectors, t.slug, [t.name, t.seoTitle, ...t.keywords, ...(phrases[t.slug] ?? [])]));
  return { vectors, phrases, top: (query: string) => rank(vectors, docs, query).slice(0, 5).map((r) => r.item) };
}
// Locales with word vectors in src/search/data. Spanish has none yet, so its search stays keyword-only (see client.ts).
const SEARCH_LOCALES: Locale[] = ['zh-TW', 'en', 'ja'];
const search = Object.fromEntries(SEARCH_LOCALES.map((l) => [l, setup(l)])) as Record<Locale, ReturnType<typeof setup>>;

// None of these share their wording with the tool's name.
const CASES: [Locale, string, string][] = [
  ['zh-TW', '買房子每個月要繳多少', 'mortgage-calculator'],
  ['zh-TW', '假日上班錢怎麼算', 'overtime-pay'],
  ['zh-TW', 'iPhone 照片電腦打不開', 'heic-to-jpg'],
  ['zh-TW', '鄰居很吵', 'decibel-meter'],
  ['zh-TW', '幾點上床才不會累', 'sleep-calculator'],
  ['ja', '赤ちゃんはいつ生まれる', 'due-date-calculator'],
  ['ja', '家を買うと月々いくら払う', 'mortgage-calculator'],
  ['ja', '勉強に集中したい', 'pomodoro'],
  ['en', "people can't hear me on zoom", 'mic-test'],
  ['en', 'borrow money from the bank', 'loan-calculator'],
  ['en', 'trying to get pregnant', 'ovulation-calculator'],
];

describe('search by meaning', () => {
  it.each(CASES)('%s: 「%s」 finds %s', (locale, query, slug) => {
    expect(search[locale].top(query)).toContain(slug);
  });

  it('returns nothing for text it cannot read', () => {
    for (const locale of SEARCH_LOCALES) for (const query of ['', '   ', '123', '?!', 'ㄅㄆ', 'qzxv']) expect(search[locale].top(query)).toEqual([]);
  });

  it.each(SEARCH_LOCALES)('%s phrases belong to tools that exist', (locale) => {
    const slugs = [...toolsFor(locale).map((t) => t.slug), ...Object.keys(UNRELEASED)];
    expect(Object.keys(search[locale].phrases).filter((slug) => !slugs.includes(slug))).toEqual([]);
  });
});

describe('word vectors', () => {
  const { vectors } = search['zh-TW'];

  it('splits Chinese into known words and keeps Latin words whole', () => {
    expect(splitWords(vectors, 'PDF 照片太大')).toEqual(['pdf', '照片', '太大']);
  });

  it('gives unit vectors', () => {
    expect(Math.hypot(...encode(vectors, '房貸')!)).toBeCloseTo(1, 5);
  });

  it('rejects a file that was cut off', () => {
    expect(() => parseVectors(new Uint8Array(read('en.bin').subarray(0, 1000)).buffer)).toThrow('incomplete');
  });
});
