// The English page: its samples, text lengths, editing in place, prompt and wording, and what the other languages must not get.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import birthday from '../birthday-candles/i18n';
import scratch from '../scratch-card/i18n';
import { PACK_STYLES } from '../youtuber-gacha/art';
import { isGoogleIndexable } from '../../config/google-index';
import i18n from './i18n';
import metaEn from './meta.en';
import { SAMPLES, TEMPLATES } from './samples';
import {
  decodePack,
  drawCards,
  editPack,
  encodePack,
  LIMITS,
  LIMITS_EN,
  limitsFor,
  offersMakeBack,
  parsePack,
  percent,
  promptFor,
  ratesText,
  samePack,
  type CustomPack,
  type PackEdit,
} from './schema';

const CJK = /[\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]/;
/** Other people's characters, card games and similar products. */
const BRANDS = /pok[eé]mon|pikachu|pok[eé] ?ball|charizard|yu-?gi-?oh|magic: the gathering|one piece|disney|marvel|popdeck|pocket monsters/i;

const read = (data: unknown): CustomPack => parsePack(JSON.stringify(data), LIMITS_EN).pack!;
const editOf = (p: CustomPack): PackEdit => ({ title: p.title, sub: p.sub, cards: p.cards.map(({ name, text, emoji }) => ({ name, text, emoji })) });

describe('English samples', () => {
  it('are a friend group, a couple anniversary and my cat', () => {
    expect(TEMPLATES.en.map((tp) => tp.label)).toEqual(['Friend group', 'Couple anniversary', 'My cat']);
    expect(TEMPLATES.en.map((tp) => tp.id)).toEqual(['friends', 'anniversary', 'my-cat']);
    expect(SAMPLES.en).toBe(TEMPLATES.en[0].data);
  });

  it.each(TEMPLATES.en.map((tp) => [tp.id, tp] as const))('%s is complete and needs no fixing', (_id, tp) => {
    const { pack, issues } = parsePack(JSON.stringify(tp.data), LIMITS_EN);
    expect(issues).toEqual([]);
    expect(PACK_STYLES).toContain(tp.style);
    expect(pack!.title).toBe(tp.data.title);
    expect(pack!.sub).toBe(tp.data.subtitle);
    expect(pack!.sub).not.toBe('');
    expect(pack!.rarities).toEqual(tp.data.rarities);
    expect(pack!.rarities.reduce((n, r) => n + r.weight, 0)).toBe(100);
    expect(pack!.cards).toHaveLength(tp.data.cards.length);
    // Every card has a picture, a name and words, and every rarity can come up. Ten-packs need at least ten cards.
    for (const c of pack!.cards) expect([c.name, c.text, c.emoji].every(Boolean), c.name).toBe(true);
    expect(new Set(pack!.cards.map((c) => c.rarity)).size).toBe(pack!.rarities.length);
    expect(pack!.cards.length).toBeGreaterThanOrEqual(10);
    expect(new Set(drawCards(pack!, 10)).size).toBeGreaterThan(1);
  });
});

describe('English text lengths', () => {
  it('only English has more room', () => {
    expect(limitsFor('zh')).toBe(LIMITS);
    expect(limitsFor('ja')).toBe(LIMITS);
    expect(limitsFor('en')).toBe(LIMITS_EN);
    expect(LIMITS).toMatchObject({ title: 24, sub: 30, name: 20, text: 60, rarityName: 8, cards: 150, minCards: 3, rarities: 5 });
    expect(LIMITS_EN).toEqual({ ...LIMITS, title: 32, sub: 48, name: 28, text: 90, rarityName: 12 });
  });

  const make = (extra: number) => ({
    title: 'T'.repeat(32 + extra),
    subtitle: 'S'.repeat(48 + extra),
    rarities: [{ name: 'R'.repeat(12 + extra), weight: 1 }],
    cards: ['a', 'b', 'c'].map((x) => ({ name: x.repeat(28 + extra), rarity: 'R'.repeat(12 + extra), emoji: '🐱', text: 'x'.repeat(90 + extra) })),
  });

  it('keeps text of exactly the limit and cuts one more', () => {
    const at = parsePack(JSON.stringify(make(0)), LIMITS_EN);
    expect(at.issues).toEqual([]);
    const over = parsePack(JSON.stringify(make(1)), LIMITS_EN);
    expect(over.issues.filter((i) => i.code === 'cut')).toHaveLength(8);
    expect([over.pack!.title.length, over.pack!.sub.length, over.pack!.cards[0].name.length, over.pack!.cards[0].text.length]).toEqual([32, 48, 28, 90]);
    expect(over.pack!.rarities[0].name).toHaveLength(12);
  });

  it('carries the longest text through a link whole', async () => {
    const pack = read(make(0));
    expect(await decodePack(await encodePack(pack), LIMITS_EN)).toEqual(pack);
    // Without the English limits the other languages' lengths apply.
    expect((await decodePack(await encodePack(pack)))!.title).toHaveLength(24);
  });
});

it('opens the biggest English pack from a link', async () => {
  const cards = Array.from({ length: 150 }, (_, i) => ({ name: `${i} ${'’n'.repeat(12)}`, rarity: 'Rare', emoji: '👨‍👩‍👧👩‍🚀', text: Array.from({ length: 90 }, (_, k) => String.fromCharCode(33 + ((i * 31 + k * k) % 90))).join('') }));
  const pack = read({ title: 'Big', rarities: [{ name: 'Rare', weight: 1 }], cards });
  expect(pack.cards).toHaveLength(150);
  expect(await decodePack(await encodePack(pack), LIMITS_EN)).toEqual(pack);
});

describe('editing in place', () => {
  const pack = read(TEMPLATES.en[2].data);

  it('changes the pack name, the subtitle and a card, and the friend’s link carries the new words', async () => {
    const edit = editOf(pack);
    Object.assign(edit, { title: 'Mochi Runs This Place', sub: 'Season two' });
    Object.assign(edit.cards[1], { name: 'Ignored Me', text: 'Twice.', emoji: '🐈' });
    const got = editPack(pack, edit, LIMITS_EN);
    expect(got.blank).toEqual([]);
    const opened = (await decodePack(await encodePack(got.pack), LIMITS_EN))!;
    expect([opened.title, opened.sub]).toEqual(['Mochi Runs This Place', 'Season two']);
    expect(opened.cards[1]).toMatchObject({ name: 'Ignored Me', text: 'Twice.', emoji: '🐈', rarity: pack.cards[1].rarity });
    expect(opened.cards[0]).toEqual(pack.cards[0]);
    expect(opened.rarities).toEqual(pack.rarities);
    // The pack being edited is not changed itself.
    expect(pack.title).toBe('My Cat Runs This Place');
  });

  it('names the boxes left empty, and keeps their old words', () => {
    const edit = editOf(pack);
    edit.title = '  ';
    edit.sub = '';
    edit.cards[0].name = '';
    edit.cards[2].text = '';
    edit.cards[12].name = ' ';
    const got = editPack(pack, edit, LIMITS_EN);
    expect(got.blank).toEqual([0, 1, 13]);
    expect(got.pack.title).toBe(pack.title);
    expect(got.pack.cards[0].name).toBe(pack.cards[0].name);
    // A subtitle or a card's text may be empty.
    expect(got.pack.sub).toBe('');
    expect(got.pack.cards[2].text).toBe('');
  });

  it('cuts words over the limit', () => {
    const edit = editOf(pack);
    edit.title = 'T'.repeat(33);
    edit.sub = 'S'.repeat(49);
    edit.cards[0] = { name: 'N'.repeat(29), text: 'x'.repeat(91), emoji: '🐱🐶🐭' };
    const got = editPack(pack, edit, LIMITS_EN).pack;
    expect([got.title.length, got.sub.length, got.cards[0].name.length, got.cards[0].text.length]).toEqual([32, 48, 28, 90]);
    expect(got.cards[0].emoji).toBe('🐱🐶');
  });

  it('leaves the picture alone on a card that shows an icon', () => {
    const withIcon = { ...pack, cards: pack.cards.map((c, i) => (i ? c : { ...c, icon: 'cat', iconColor: '#ffd54a' })) };
    const edit = editOf(withIcon);
    delete edit.cards[0].emoji;
    edit.cards[0].name = 'Boss';
    expect(editPack(withIcon, edit, LIMITS_EN).pack.cards[0]).toMatchObject({ name: 'Boss', icon: 'cat', iconColor: '#ffd54a', emoji: pack.cards[0].emoji });
  });

  it('tells an edited pack from an untouched sample', () => {
    expect(samePack(pack, read(TEMPLATES.en[2].data))).toBe(true);
    expect(samePack(pack, { ...pack, style: 3, limit: 5 })).toBe(true);
    const edit = editOf(pack);
    edit.cards[4].text += '!';
    expect(samePack(pack, editPack(pack, edit, LIMITS_EN).pack)).toBe(false);
  });
});

describe('Make one back', () => {
  it('shows only to a friend, once every card drawn is turned over', () => {
    for (const phase of ['sealed', 'tearing', 'opening', 'closed'] as const)
      for (const n of [0, 1, 10]) expect(offersMakeBack(true, phase, n), `${phase} ${n}`).toBe(false);
    expect(offersMakeBack(true, 'shown', 0)).toBe(false);
    expect(offersMakeBack(true, 'shown', 1)).toBe(true);
    expect(offersMakeBack(true, 'shown', 10)).toBe(true);
    expect(offersMakeBack(false, 'shown', 1)).toBe(false);
  });
});

describe('odds as percentages', () => {
  it('writes them short, with a decimal only for small ones', () => {
    expect([percent(0.04), percent(0.005), percent(0.35), percent(1)]).toEqual(['4%', '0.5%', '35%', '100%']);
  });

  it('lists a pack’s rates', () => {
    const pack = read(TEMPLATES.en[1].data);
    expect(ratesText(pack, ' · ')).toBe('Forever 5% · Favorite 15% · Sweet 35% · Everyday 45%');
    expect(ratesText(pack)).toBe('Forever 5%・Favorite 15%・Sweet 35%・Everyday 45%');
  });
});

describe('English AI prompt', () => {
  it('lists every JSON field, the theme, the card count and the lengths', () => {
    const p = promptFor('en', '  our book club ', 12, true);
    for (const f of ['title', 'subtitle', 'color', 'rarities', 'weight', 'cards', 'name', 'rarity', 'emoji', 'icon', 'iconColor', 'text']) expect(p).toContain(`"${f}":`);
    expect(p).toContain('The theme is: "our book club".');
    expect(p).toContain('exactly 12 cards');
    for (const n of [32, 48, 28, 90, 12]) expect(p).toContain(`up to ${n} characters`);
    expect(p).toContain('Lucide');
    expect(p).toContain('Tabler');
    expect(promptFor('en', ' ', 20)).toContain('"(your theme here)"');
  });

  it('asks for icons only when they are on', () => {
    const p = promptFor('en', 'cats', 20);
    expect(p).not.toMatch(/"icon"|Lucide|Tabler/);
    expect(p).toContain('"emoji":');
  });

  it('shows a shape the page can read', () => {
    for (const icons of [true, false]) {
      const shape = promptFor('en', 'cats', 20, icons).match(/```json\n(\{[\s\S]*?\n\})\n```/)![1];
      const example = JSON.parse(shape);
      expect(example.rarities.map((r: { weight: number }) => r.weight)).toEqual([3, 12, 35, 50]);
      expect(example.cards[0].rarity).toBe('Legendary');
    }
  });

  it('gives a pack that opens, from a reply that follows it', async () => {
    const reply = `Here you go!\n\`\`\`json\n${JSON.stringify({
      title: 'Book Club',
      subtitle: 'We mostly bring snacks',
      color: '#336699',
      rarities: [
        { name: 'Epic', weight: 1 },
        { name: 'Common', weight: 9 },
      ],
      cards: [
        { name: 'Late Reader', rarity: 'Epic', icon: 'book-open', iconColor: '#ffd54a', emoji: '📖', text: 'Finished it in the car.' },
        { name: 'Snack Lead', rarity: 'Common', emoji: '🧀', text: 'Brings cheese.' },
        { name: 'The Quiet One', rarity: 'Common', emoji: '🤫', text: 'Read it twice.' },
      ],
    })}\n\`\`\``;
    const { pack, issues } = parsePack(reply, LIMITS_EN);
    expect(issues).toEqual([]);
    expect(pack!.cards[0]).toMatchObject({ icon: 'book-open', emoji: '📖' });
    expect(await decodePack(await encodePack(pack!), LIMITS_EN)).toEqual(pack);
  });
});

describe('English wording', () => {
  const { en } = i18n;
  const all = JSON.stringify([en, metaEn, TEMPLATES.en, promptFor('en', '', 20, true), promptFor('en', '', 20)]);

  it('has no Chinese or Japanese left in it', () => {
    expect(all.match(CJK)?.[0]).toBeUndefined();
  });

  it('names no one else’s characters, card games or products', () => {
    expect(all.match(BRANDS)?.[0]).toBeUndefined();
  });

  it('says beside the link and on the page what a card shows, what the link carries, and that photos cannot go along', () => {
    const page = metaEn.sections!.flatMap((x) => x.body).join(' ');
    for (const text of [en!.editor!.linkNote, page]) {
      for (const word of ['emoji', 'characters', 'Lucide', 'Tabler', 'pack name', 'rarities', 'name, text and emoji or icon']) expect(text).toContain(word);
      expect(text).toMatch(/photos/i);
      expect(text).toMatch(/can see all of (that|it)/);
    }
    expect(en!.editor!.drawNote).toContain('carries your cards too');
    expect(en!.editor!.resultNote).toContain('There are no photos');
  });

  it('titles the page “Custom Card Pack Opening” and lets search engines list it', () => {
    expect(metaEn.name).toBe('Custom Card Pack Opening');
    expect(metaEn.seoTitle).toContain('Custom Card Pack Opening');
    expect(isGoogleIndexable('/en/custom-card-pack/')).toBe(true);
  });

  it('loads no ads on a page showing a shared pack', () => {
    expect(metaEn.noAdsWithHash).toEqual(['p=', 's=']);
  });
});

describe('only in English', () => {
  it('keeps the editor and “Make one back” out of the other languages', () => {
    expect(i18n.en!.makeBack).toBe('Make one back');
    for (const l of ['zh-TW', 'ja'] as const) {
      expect(i18n[l]!.makeBack).toBeUndefined();
      expect(i18n[l]!.editor).toBeUndefined();
      expect(i18n[l]!.client.editor).toBeUndefined();
    }
    for (const tp of [...TEMPLATES.zh, ...TEMPLATES.ja]) expect(tp.label).toBeUndefined();
  });

  it('links here from the scratch card and the birthday candles', () => {
    for (const strings of [scratch, birthday]) {
      expect(strings.en!.cardPack).toMatch(/card pack/);
      for (const [l, text] of Object.entries(strings)) if (l !== 'en') expect((text as { cardPack?: string }).cardPack, l).toBeUndefined();
    }
  });

  it('has a page only where the tool is translated', () => {
    const dir = new URL('.', import.meta.url).pathname;
    expect(readdirSync(dir).filter((f) => f.startsWith('meta.')).sort()).toEqual(['meta.en.ts', 'meta.ja.ts', 'meta.ts']);
    expect(readFileSync(`${dir}meta.en.ts`, 'utf8')).not.toMatch(CJK);
  });
});
