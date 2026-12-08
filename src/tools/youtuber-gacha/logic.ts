// Draw logic for the YouTuber 抽卡 tool. Every channel not drawn yet is equally likely to come up; nothing is ranked as rarer
// or better. Cards are only grouped by channel size (subscribers) for the frame color, the reveal effects and the book filter.
// Every function takes the pool's cards, because each locale has its own pool (pools.ts on the server; the page script loads
// only its own data file).
import { dealOne } from '../../lib/deal';
import type { Card, Category } from './channels';

export type { Card, Category } from './channels';
/** Channel size: XL 1M+, L 300k+, M 100k+, S 10k+ subscribers. */
export type Tier = 'XL' | 'L' | 'M' | 'S';

export const TIERS: { id: Tier; min: number }[] = [
  { id: 'XL', min: 1_000_000 },
  { id: 'L', min: 300_000 },
  { id: 'M', min: 100_000 },
  { id: 'S', min: 0 },
];

/** One locale's pool: cards sorted largest channel first (a card's number is its index + 1) and the day the counts were read. */
export interface PoolData {
  updated: string;
  cards: Card[];
}

/** Pack order on the page. */
export const CATEGORIES: Category[] = ['game', 'vtuber', 'fun', 'life', 'food', 'learn', 'music'];

export type Pack = 'all' | Category;
/** A category gets its own pack only when it has enough channels to be worth collecting. */
export const MIN_PACK_SIZE = 40;

export function tierOf(subscribers: number): Tier {
  return TIERS.find((r) => subscribers >= r.min)!.id;
}

export function cardsIn(pack: Pack, cards: Card[]): Card[] {
  return pack === 'all' ? cards : cards.filter((c) => c.c === pack);
}

export function packs(cards: Card[]): { id: Pack; size: number }[] {
  const out: { id: Pack; size: number }[] = [{ id: 'all', size: cards.length }];
  for (const id of CATEGORIES) {
    const size = cardsIn(id, cards).length;
    if (size >= MIN_PACK_SIZE) out.push({ id, size });
  }
  return out;
}

/**
 * The order cards are numbered and shown in the book: a fixed shuffle by channel id, so a card's number says nothing about
 * its subscriber count (no channel is "No. last").
 */
export function bookOrder(cards: Card[]): Card[] {
  const key = (id: string) => {
    let h = 2166136261;
    for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
    return h;
  };
  return [...cards].sort((a, b) => key(a.id) - key(b.id) || (a.id < b.id ? -1 : 1));
}

/** The cards a pack draws from. */
export function poolOf(pack: Pack, cards: Card[]): Card[] {
  return cardsIn(pack, cards);
}

/**
 * Draws `count` cards from the pool, each channel not drawn yet with the same chance; a channel repeats only after the whole
 * pool has come up. `dealt` holds the ids already drawn and is changed in place.
 */
export function drawCards(pool: Card[], count: number, dealt: string[] = [], rng: () => number = Math.random): Card[] {
  const byId = new Map(pool.map((c) => [c.id, c]));
  const ids = [...byId.keys()];
  return Array.from({ length: count }, () => byId.get(dealOne(ids, dealt, (n) => Math.floor(rng() * n)))!);
}

export function formatSubs(n: number, unit: '萬' | '万' = '萬'): string {
  if (n < 10_000) return n.toLocaleString('en-US');
  const w = n / 10_000;
  const digits = w >= 100 ? 0 : w >= 10 ? 1 : 2;
  return `${Number(w.toFixed(digits)).toLocaleString('en-US')}${unit === '萬' ? ' 萬' : '万'}`;
}

/** Centers for n cards of size w×h laid out in rows of `cols` (last row centered), around the origin, y up. */
export function gridLayout(n: number, cols: number, w: number, h: number, gap: number): { x: number; y: number }[] {
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i - row * cols;
    return {
      x: (col - (inRow - 1) / 2) * (w + gap),
      y: ((rows - 1) / 2 - row) * (h + gap),
    };
  });
}

export function channelUrl(c: Card): string {
  return c.h ? `https://www.youtube.com/@${encodeURIComponent(c.h)}` : `https://www.youtube.com/channel/${c.id}`;
}

export interface Collection {
  /** Channel id → how many times it was drawn. */
  owned: Record<string, number>;
  draws: number;
  /** Channel ids already out, oldest first (see drawCards). */
  dealt?: string[];
}

export function addToCollection(col: Collection, drawn: Card[]): { col: Collection; fresh: Set<string> } {
  const owned = { ...col.owned };
  const fresh = new Set<string>();
  for (const c of drawn) {
    if (!owned[c.id]) fresh.add(c.id);
    owned[c.id] = (owned[c.id] ?? 0) + 1;
  }
  return { col: { ...col, owned, draws: col.draws + drawn.length }, fresh };
}

/** Owned / total per tier for the cards still in the pool (a channel that dropped out of the data no longer counts). */
export function progress(col: Collection, cards: Card[]): { id: Tier | 'all'; have: number; total: number }[] {
  const rows = TIERS.map((r) => {
    const inR = cards.filter((c) => tierOf(c.s) === r.id);
    return {
      id: r.id as Tier | 'all',
      have: inR.filter((c) => col.owned[c.id]).length,
      total: inR.length,
    };
  });
  return [
    {
      id: 'all',
      have: rows.reduce((a, r) => a + r.have, 0),
      total: cards.length,
    },
    ...rows,
  ];
}
