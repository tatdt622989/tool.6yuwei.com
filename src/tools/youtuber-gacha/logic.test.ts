import { describe, expect, it } from 'vitest';
import { categoryOf, isSimplified, toCard, topicsOf, type ApiChannel, type Card } from './channels';
import { initial } from './art';
import { topicLine } from './topics';
import { sharedIds, socialLinks } from './share';
import { POOLS } from './pools';
import {
  addToCollection,
  channelUrl,
  drawCards,
  formatSubs,
  gridLayout,
  bookOrder,
  MIN_PACK_SIZE,
  packs,
  poolOf,
  progress,
  tierOf,
} from './logic';

const CARDS = POOLS['zh-TW']!.cards;

/** Deterministic generator so draw tests do not flake. */
function lcg(seed = 1) {
  let s = seed;
  return () => (s = (s * 1_664_525 + 1_013_904_223) % 2 ** 32) / 2 ** 32;
}

const card = (id: string, s: number, c: Card['c'] = 'life'): Card => ({
  id,
  t: id,
  s,
  c,
});

describe('tierOf', () => {
  it('uses the subscriber thresholds', () => {
    expect(tierOf(1_000_000)).toBe('XL');
    expect(tierOf(999_999)).toBe('L');
    expect(tierOf(300_000)).toBe('L');
    expect(tierOf(299_999)).toBe('M');
    expect(tierOf(100_000)).toBe('M');
    expect(tierOf(99_999)).toBe('S');
  });
});

describe('drawing', () => {
  it('draws only from the chosen pack', () => {
    const cards = [card('a', 50_000, 'food'), card('b', 150_000, 'game')];
    expect(poolOf('food', cards).map((c) => c.id)).toEqual(['a']);
    expect(poolOf('all', cards)).toHaveLength(2);
  });
  it('gives every channel the same chance', () => {
    const rng = lcg(7),
      pool = [card('a', 2_000_000), card('b', 20_000), card('c', 400_000), card('d', 15_000)],
      counts: Record<string, number> = {};
    for (let i = 0; i < 40_000; i++) {
      const id = drawCards(pool, 1, [], rng)[0].id;
      counts[id] = (counts[id] ?? 0) + 1;
    }
    for (const id of 'abcd') expect(counts[id] / 40_000).toBeCloseTo(0.25, 1);
  });
  it('draws the whole pool before a channel repeats, across packs', () => {
    const rng = lcg(1),
      dealt: string[] = [],
      drawn = Array.from({ length: Math.floor(CARDS.length / 10) }, () => drawCards(CARDS, 10, dealt, rng)).flat();
    expect(new Set(drawn.map((c) => c.id)).size).toBe(drawn.length);
  });
  it('fills a ten-pack from a tiny pool', () => {
    expect(drawCards([card('a', 50_000)], 10, [], lcg(1)).map((c) => c.id)).toEqual(Array(10).fill('a'));
  });
});

describe('bookOrder', () => {
  it('numbers cards in a fixed order unrelated to subscriber count', () => {
    const order = bookOrder(CARDS);
    expect(new Set(order.map((c) => c.id)).size).toBe(CARDS.length);
    expect(bookOrder([...CARDS].reverse()).map((c) => c.id)).toEqual(order.map((c) => c.id));
    expect(order.slice(0, 20).map((c) => c.id)).not.toEqual(CARDS.slice(0, 20).map((c) => c.id));
  });
});

describe('gridLayout', () => {
  it('centers rows and the short last row', () => {
    const g = gridLayout(10, 4, 1, 2, 0);
    expect(g).toHaveLength(10);
    expect(g.slice(0, 4).map((p) => p.x)).toEqual([-1.5, -0.5, 0.5, 1.5]);
    expect(g.slice(8).map((p) => p.x)).toEqual([-0.5, 0.5]);
    expect(g[0].y).toBe(2);
    expect(g[9].y).toBe(-2);
    expect(gridLayout(10, 5, 1, 1, 0).every((p) => Math.abs(p.y) === 0.5)).toBe(true);
  });
});

describe('collection', () => {
  it('counts duplicates and marks first-time cards', () => {
    const a = card('a', 20_000),
      b = card('b', 2_000_000);
    const first = addToCollection({ owned: {}, draws: 0 }, [a, a, b]);
    expect(first.col).toEqual({ owned: { a: 2, b: 1 }, draws: 3 });
    expect([...first.fresh]).toEqual(['a', 'b']);
    const second = addToCollection(first.col, [a]);
    expect(second.fresh.size).toBe(0);
    expect(progress(second.col, [a, b, card('c', 20_000)])[0]).toEqual({
      id: 'all',
      have: 2,
      total: 3,
    });
  });
});

describe('formatting', () => {
  it('formats subscriber counts in 萬', () => {
    expect(formatSubs(2_930_000)).toBe('293 萬');
    expect(formatSubs(354_000)).toBe('35.4 萬');
    expect(formatSubs(15_400)).toBe('1.54 萬');
    expect(formatSubs(9_800)).toBe('9,800');
    expect(formatSubs(14_500_000, '万')).toBe('1,450万');
  });
  it('builds YouTube channel URLs', () => {
    expect(channelUrl({ ...card('UCx', 1), h: 'joeman' })).toBe('https://www.youtube.com/@joeman');
    expect(channelUrl(card('UCx', 1))).toBe('https://www.youtube.com/channel/UCx');
  });
  it('makes the card badge from the first letter of the name', () => {
    expect(initial('阿滴英文')).toBe('阿');
    expect(initial('「joeman」')).toBe('J');
    expect(initial('はじめしゃちょー')).toBe('は');
  });
});

describe('channels.ts', () => {
  const ch = (
    over: Partial<ApiChannel['snippet']> = {},
    stats: ApiChannel['statistics'] = {
      subscriberCount: '120000',
      videoCount: '300',
    },
  ): ApiChannel => ({
    id: 'UCtest',
    snippet: {
      title: '阿明的頻道',
      country: 'TW',
      customUrl: '@aming',
      ...over,
    },
    statistics: stats,
  });
  it('makes a card for a Taiwan creator, without an avatar', () => {
    expect(toCard(ch())).toEqual({
      id: 'UCtest',
      t: '阿明的頻道',
      s: 120_000,
      c: 'life',
      h: 'aming',
    });
  });
  it('describes the channel type with its most specific topics', () => {
    const wiki = (...t: string[]) => ({
      id: 'x',
      topicDetails: {
        topicCategories: t.map((x) => `https://en.wikipedia.org/wiki/${x}`),
      },
    });
    expect(topicsOf(wiki('Video_game_culture', 'Role-playing_video_game', 'Action_game'))).toEqual(['rpg', 'action']);
    expect(topicsOf(wiki('Entertainment', 'Lifestyle_(sociology)'))).toEqual(['ent', 'life']);
    expect(topicsOf(wiki('Music', 'Pop_music'))).toEqual(['pop']);
    expect(topicsOf({ id: 'x' })).toEqual([]);
    expect(topicLine(['rpg', 'action'], 'zh')).toBe('角色扮演遊戲・動作遊戲');
    expect(topicLine(['rpg', 'nope'], 'ja')).toBe('RPG');
    expect(topicLine(undefined, 'zh')).toBe('');
    expect(topicLine(['nope', 'business'], 'zh')).toBe('商業理財');
  });
  it('makes a card for a Japan creator only in the Japan pool', () => {
    const jp = ch({ title: 'ゲーム実況チャンネル', country: 'JP' });
    expect(toCard(jp, 'JP')?.t).toBe('ゲーム実況チャンネル');
    expect(toCard(jp, 'TW')).toBeNull();
    expect(toCard(ch({ title: '〇〇ニュース', country: 'JP' }), 'JP')).toBeNull();
    // Simplified characters only matter for the Taiwan pool.
    expect(toCard(ch({ title: '広島の猫', country: 'JP' }), 'JP')).not.toBeNull();
  });
  it('takes Taiwan channels that never filled in a country, when they are written in Traditional Chinese', () => {
    expect(toCard(ch({ country: undefined, description: '每週更新搞笑影片，合作請來信' }))?.t).toBe('阿明的頻道');
    expect(toCard(ch({ country: undefined, title: 'Aming', description: '' }))).toBeNull();
    expect(toCard(ch({ country: undefined, description: '我哋係香港人' }))).toBeNull();
    expect(toCard(ch({ country: undefined, title: '阿明の日常', description: '毎日更新' }))).toBeNull();
    expect(toCard(ch({ country: undefined, title: '动漫频道' }))).toBeNull();
    // Only the Taiwan pool guesses; Japan channels still need their country.
    expect(toCard(ch({ country: undefined, title: 'ゲーム実況' }), 'JP')).toBeNull();
  });
  it('skips channels outside the pool', () => {
    expect(toCard(ch({ country: 'HK' }))).toBeNull();
    expect(toCard(ch({}, { subscriberCount: '9999' }))).toBeNull();
    expect(toCard(ch({}, { subscriberCount: '50000', hiddenSubscriberCount: true }))).toBeNull();
    expect(toCard(ch({}, { subscriberCount: '50000', videoCount: '20000' }))).toBeNull();
    expect(toCard(ch({ title: '某某新聞台' }))).toBeNull();
    expect(toCard(ch({ title: '动漫魔女' }))).toBeNull();
  });
  it('applies the local rules: left out, let through, skipped topics and title words', () => {
    const wiki = (t: string) => ({ topicDetails: { topicCategories: [`https://en.wikipedia.org/wiki/${t}`] } });
    const rules = { exclude: new Set(['UCtest']), allow: new Set<string>(), skipTopics: ['Pet'], skipTitle: /測試字/ };
    expect(toCard(ch(), 'TW', rules)).toBeNull();
    const open = { ...rules, exclude: new Set<string>() };
    expect(toCard({ ...ch(), ...wiki('Pet') }, 'TW', open)).toBeNull();
    expect(toCard(ch({ title: '測試字頻道' }), 'TW', open)).toBeNull();
    expect(toCard({ ...ch(), ...wiki('Pet') }, 'TW', { ...open, allow: new Set(['UCtest']) })).not.toBeNull();
    expect(toCard({ ...ch(), ...wiki('Food') }, 'TW', open)).not.toBeNull();
  });
  it('tells Simplified titles from Traditional ones that share characters', () => {
    expect(isSimplified('谁还不是个腕儿')).toBe(true);
    expect(isSimplified('台灣大胃王丁丁')).toBe(false);
    expect(isSimplified('谷阿莫Life')).toBe(false);
    expect(isSimplified('這群人TGOP')).toBe(false);
    expect(isSimplified('吃貨豪豪HowHowEat')).toBe(false);
    expect(isSimplified('白癡公主')).toBe(false);
    expect(isSimplified('科技人蔘 Tech Life')).toBe(false);
  });
  it('sorts channels into categories', () => {
    expect(categoryOf({ id: 'x', snippet: { title: '雪羽 Vtuber' } })).toBe('vtuber');
    expect(
      categoryOf({
        id: 'x',
        topicDetails: {
          topicCategories: ['https://en.wikipedia.org/wiki/Food', 'https://en.wikipedia.org/wiki/Lifestyle_(sociology)'],
        },
      }),
    ).toBe('food');
    expect(
      categoryOf({
        id: 'x',
        topicDetails: {
          topicCategories: ['https://en.wikipedia.org/wiki/Role-playing_video_game'],
        },
      }),
    ).toBe('game');
  });
});

describe.each(Object.entries(POOLS))('pool %s', (_locale, pool) => {
  const CARDS = pool!.cards;
  it('is sorted by subscribers with unique ids and complete fields', () => {
    expect(CARDS.length).toBeGreaterThan(300);
    expect(pool!.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
    for (let i = 1; i < CARDS.length; i++) expect(CARDS[i - 1].s).toBeGreaterThanOrEqual(CARDS[i].s);
    for (const c of CARDS) {
      expect(c.id).toMatch(/^UC[\w-]{22}$/);
      expect(c.t.length).toBeGreaterThan(0);
      expect(c.s).toBeGreaterThanOrEqual(10_000);
      expect(c).not.toHaveProperty('a');
      if (c.k) expect(topicLine(c.k, 'zh').length).toBeGreaterThan(0);
    }
  });
  it('offers every pack with enough cards', () => {
    for (const p of packs(CARDS)) {
      expect(p.size).toBeGreaterThanOrEqual(p.id === 'all' ? 1 : MIN_PACK_SIZE);
      expect(poolOf(p.id, CARDS)).toHaveLength(p.size);
    }
  });
});

describe('sharing', () => {
  const A = 'UC' + 'a'.repeat(22),
    B = 'UC' + 'b'.repeat(22);
  it('reads the cards carried in a shared link, ignoring unknown or broken ids', () => {
    const known = (id: string) => id === A || id === B;
    expect(sharedIds(`?c=${A}.${B}.${A}`, known)).toEqual([A, B]);
    expect(sharedIds(`?c=${A}.UCnope.<script>`, known)).toEqual([A]);
    expect(sharedIds('?c=' + Array(12).fill(A).join('.'), () => true)).toEqual([A]);
    expect(sharedIds('', known)).toEqual([]);
  });
  it('builds share links with the text and URL encoded', () => {
    const links = socialLinks('https://x.test/a?c=1', '抽到 A&B');
    expect(links.map((l) => l.id)).toEqual(['x', 'facebook', 'line', 'threads']);
    expect(links[0].href).toBe('https://twitter.com/intent/tweet?text=%E6%8A%BD%E5%88%B0%20A%26B&url=https%3A%2F%2Fx.test%2Fa%3Fc%3D1');
    expect(links[1].href).toBe('https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fx.test%2Fa%3Fc%3D1');
  });
});
