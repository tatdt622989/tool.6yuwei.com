// Rules for 誰的訂閱比較多: two Taiwan channels side by side, pick the one with more subscribers. Everything here is pure.
// The channels and counts come from the YouTuber 抽卡 pool. The page only ever shows the counts as YouTube's API returned
// them and the day they were read: no rank, no percentage, no score made from them.
//
// YouTube API Services Developer Policies, read 2026-12-25:
// - https://developers.google.com/youtube/terms/developer-policies (III.E.4): a subscriber count may not be stored for more
//   than 30 days without the channel owner's authorization; older data has to be refreshed or deleted. III.E.4.h: no new or
//   derived metrics made from API data. So the difference between two channels is only used here to pick and order the
//   questions, and is never saved or shown.
import type { Card } from '../youtuber-gacha/channels';

export const DAILY_COUNT = 10;
/** The larger count minus the smaller one, divided by the larger one, must be at least this. */
export const MIN_GAP = 0.1;
/** Counts may be used for this many days after they were read. */
export const MAX_AGE_DAYS = 30;
/** The daily questions and the streak only use channels people are likely to know. */
export const MIN_SUBS = 100_000;

export interface Side {
  id: string;
  /** Channel name */
  t: string;
  /** Subscriber count, exactly as in the data file */
  s: number;
}
export type Pair = [left: Side, right: Side];

/** public/data/youtuber-higher-lower/<date>.json */
export interface Daily {
  date: string;
  /** The day the counts were read */
  updated: string;
  pairs: Pair[];
}

interface Pool {
  updated?: string;
  cards: Card[];
}

/* ---------- Dates ---------- */

/** YYYY-MM-DD in Taiwan. */
export function taiwanDate(now: Date = new Date()): string {
  return now.toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
}

export function isDate(text: unknown): text is string {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(text);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Counts read on `updated` can be used on `date`: not from the future, and at most 30 days old. */
export function isFresh(updated: unknown, date: string): boolean {
  if (!isDate(updated)) return false;
  const age = daysBetween(updated, date);
  return age >= 0 && age <= MAX_AGE_DAYS;
}

/* ---------- Pairs ---------- */

const validCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0;

export function gap(a: number, b: number): number {
  const hi = Math.max(a, b);
  return hi > 0 ? (hi - Math.min(a, b)) / hi : 0;
}

/** 0 when the left channel has more subscribers, 1 when the right one does. */
export function correctSide([left, right]: Pair): 0 | 1 {
  return left.s > right.s ? 0 : 1;
}

const pairKey = (a: Side, b: Side) => [a.id, b.id].sort().join(' ');

/** The first two cards of a shuffled list that pass `ok`; null when there are none. */
function findPair(order: Card[], ok: (a: Card, b: Card) => boolean): [Card, Card] | null {
  for (let i = 0; i < order.length; i++)
    for (let j = i + 1; j < order.length; j++) if (ok(order[i], order[j])) return [order[i], order[j]];
  return null;
}

const side = ({ id, t, s }: Card): Side => ({ id, t, s });

function shuffle<T>(list: readonly T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The same numbers in [0, 1) for the same text, in every browser and Node version (FNV-1a, then mulberry32). */
export function seeded(text: string): () => number {
  let a = 2166136261;
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const playable = (cards: Card[]) => cards.filter((c) => c.t && validCount(c.s) && c.s >= MIN_SUBS);

/**
 * The ten questions of a day, easiest (largest gap) first. The date is the seed, so one pool always gives the same file.
 * null when the counts are too old, have no date, or do not give ten pairs.
 */
export function buildDaily(pool: Pool, date: string): Daily | null {
  if (!isDate(date) || !isFresh(pool.updated, date)) return null;
  const rng = seeded(date);
  const order = shuffle(playable(pool.cards), rng);
  const channels = new Set<string>();
  const used = new Set<string>();
  const picked: [Card, Card][] = [];
  for (let k = 0; k < DAILY_COUNT; k++) {
    // One question from each step between a 90% and a 10% gap, so every day goes from easy to hard.
    const hi = 0.9 - 0.08 * k;
    const lo = Math.max(MIN_GAP, hi - 0.08);
    const allowed = (a: Card, b: Card) => gap(a.s, b.s) >= MIN_GAP && !used.has(pairKey(a, b));
    const fresh = (a: Card, b: Card) => !channels.has(a.id) && !channels.has(b.id);
    const found =
      findPair(order, (a, b) => fresh(a, b) && gap(a.s, b.s) >= lo && gap(a.s, b.s) < hi) ??
      findPair(order, (a, b) => fresh(a, b) && allowed(a, b)) ??
      findPair(order, allowed);
    if (!found) return null;
    used.add(pairKey(...found));
    for (const c of found) channels.add(c.id);
    picked.push(found);
  }
  picked.sort((x, y) => gap(y[0].s, y[1].s) - gap(x[0].s, x[1].s));
  const pairs = picked.map(([a, b]): Pair => (rng() < 0.5 ? [side(a), side(b)] : [side(b), side(a)]));
  return { date, updated: pool.updated!, pairs };
}

/** Checks a question file before it is played: the right day, counts not too old, and ten complete questions. */
export function readDaily(raw: unknown, date: string): Daily | null {
  const d = raw as Daily | null;
  if (!d || d.date !== date || !isFresh(d.updated, date)) return null;
  if (!Array.isArray(d.pairs) || d.pairs.length !== DAILY_COUNT) return null;
  const ok = d.pairs.every(
    (p) =>
      Array.isArray(p) && p.length === 2 && p.every((x) => x && typeof x.t === 'string' && x.t && validCount(x.s)) && gap(p[0].s, p[1].s) >= MIN_GAP,
  );
  return ok ? d : null;
}

/* ---------- Streak ---------- */

export const streakOrder = (cards: Card[], rng: () => number = Math.random): Card[] => shuffle(playable(cards), rng);

/**
 * The next streak question from a shuffled list, leaving out every channel already shown in this run (`shown` is changed in
 * place). The gap closes as the streak grows. null when the channels have run out.
 */
export function streakPair(order: Card[], shown: Set<string>, streak: number, rng: () => number = Math.random): Pair | null {
  const max = Math.max(0.3, 0.9 - 0.05 * streak);
  const left = order.filter((c) => !shown.has(c.id));
  const found =
    findPair(left, (a, b) => gap(a.s, b.s) >= MIN_GAP && gap(a.s, b.s) <= max) ?? findPair(left, (a, b) => gap(a.s, b.s) >= MIN_GAP);
  if (!found) return null;
  for (const c of found) shown.add(c.id);
  const [a, b] = found.map(side);
  return rng() < 0.5 ? [a, b] : [b, a];
}

/* ---------- One question after a card pack ---------- */

/**
 * The question under the YouTuber 抽卡 result: the drawn channel against the one closest to it that is still at least
 * MIN_GAP away. null when the counts are too old or nobody qualifies.
 */
export function cardQuestion(card: Card | null | undefined, pool: Pool, today: string, rng: () => number = Math.random): Pair | null {
  if (!card || !validCount(card.s) || !isFresh(pool.updated, today)) return null;
  let rival: Card | null = null;
  for (const c of pool.cards) {
    if (c.id === card.id || !validCount(c.s) || gap(c.s, card.s) < MIN_GAP) continue;
    if (!rival || gap(c.s, card.s) < gap(rival.s, card.s)) rival = c;
  }
  if (!rival) return null;
  return rng() < 0.5 ? [side(card), side(rival)] : [side(rival), side(card)];
}

/* ---------- Results and challenge links ---------- */

/** Answers so far, one character per question: 1 right, 0 wrong. */
export type Marks = string;

export const score = (marks: Marks): number => [...marks].filter((m) => m === '1').length;
export const squares = (marks: Marks): string => [...marks].map((m) => (m === '1' ? '🟩' : '🟥')).join('');

/** Saved answers by day. Drops days past 30 and anything that is not a list of marks. */
export function readMarks(raw: unknown, today: string): Record<string, Marks> {
  if (!raw || typeof raw !== 'object') return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>).filter(
      (e): e is [string, Marks] => isDate(e[0]) && daysBetween(e[0], today) <= MAX_AGE_DAYS && typeof e[1] === 'string' && /^[01]{1,10}$/.test(e[1]),
    ),
  );
}

/** The link carries the day and the friend's score, nothing about the channels or answers. */
export const challengeHash = (date: string, points: number): string => `#hl=${date}.${points}`;

export type Challenge = { kind: 'open' | 'expired'; date: string; friend: number } | { kind: 'broken' };

/** null when the address has no challenge in it. */
export function readChallenge(hash: string, today: string): Challenge | null {
  if (!hash.startsWith('#hl=')) return null;
  const m = /^#hl=(\d{4}-\d{2}-\d{2})\.(10|\d)$/.exec(hash);
  if (!m || !isDate(m[1]) || daysBetween(m[1], today) < 0) return { kind: 'broken' };
  return { kind: daysBetween(m[1], today) > MAX_AGE_DAYS ? 'expired' : 'open', date: m[1], friend: Number(m[2]) };
}

/** The lowest score that beats the friend; null when they got everything right and a tie is the best possible. */
export const pointsToWin = (friend: number): number | null => (friend >= DAILY_COUNT ? null : friend + 1);

export function outcome(mine: number, friend: number): 'win' | 'tie' | 'lose' {
  return mine > friend ? 'win' : mine === friend ? 'tie' : 'lose';
}

export function shareText(title: string, marks: Marks, url: string): string {
  return `${title}\n${squares(marks)} ${score(marks)}／${DAILY_COUNT}\n${url}`;
}
