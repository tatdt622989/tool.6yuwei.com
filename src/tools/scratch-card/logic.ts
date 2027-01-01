// Scratch card maker. Pure, DOM-free: the card format inside the link, validation,
// prize draw, scratched-area math and message sizing. The canvas lives in scratch.ts.
//
// Link format: <page URL>#card=<base64url(UTF-8 JSON)>. The JSON carries a version field (v)
// and short keys so links stay short. Everything after # stays in the browser: it is never
// sent to a server and link previews cannot see it.
//
// A birthday coupon carries its promise in `u` and its last day in `d` ('YYYY-MM-DD', left out when there is none),
// never together with prizes or a message.
//
// A prize card with "no repeats" has tickets: each prize line has a count, and every ticket goes to one phone. That needs a
// shared deck, so its link is #card=<short link token> (custom-card-pack/shortLink.ts) and the encrypted card is stored.

import { t } from '../../i18n/format';
import { dealOne } from '../../lib/deal';

/** Fills the array with uniformly random 32-bit integers. Injected for testability. */
export type RandomSource = (array: Uint32Array) => Uint32Array;

const defaultRandom: RandomSource = (array) => {
  crypto.getRandomValues(array as Uint32Array<ArrayBuffer>);
  return array;
};

export const FORMAT_VERSION = 1;
/** Only fragments that start with this are card data; other anchors (#faq …) are ignored. */
export const FRAGMENT_KEY = 'card=';

/** Limits in code points (an emoji or a CJK character counts as one). */
export const LIMITS = {
  message: 200,
  messageLines: 10,
  title: 30,
  from: 30,
  prize: 30,
  prizes: 10,
  /** The whole prize list as typed. Roomy, so a pasted line that is too long is pointed out instead of cut. */
  prizesText: 620,
  /** What a coupon promises, e.g. 「請你吃一頓火鍋」. */
  promise: 60,
  /** Tickets of a card without repeats, all lines together. */
  tickets: 500,
  /** Longest fragment accepted when decoding (characters after #). A full legit card is ~2,400. */
  fragment: 4096,
} as const;

export const COVERS = ['silver', 'gold', 'rose', 'mint', 'hearts', 'stars'] as const;
export type CoverId = (typeof COVERS)[number];

export const THEMES = ['cream', 'blush', 'sky', 'mint', 'lilac', 'night'] as const;
export type ThemeId = (typeof THEMES)[number];

export const THRESHOLD = { min: 30, max: 90, step: 5, default: 50 } as const;

export type CardMode = 'message' | 'prize' | 'coupon';

/** A birthday coupon under the scratch layer: a promise and an optional last day. */
export interface Coupon {
  promise: string;
  /** Last day it is good for, 'YYYY-MM-DD' as an <input type="date"> gives it; '' = no expiry. */
  expires: string;
}

/** A card as the recipient sees it. `prizes` non-empty = prize mode; `coupon` set = coupon mode. */
export interface Card {
  message: string;
  title: string;
  from: string;
  cover: CoverId;
  theme: ThemeId;
  /** Percent of the cover that must be scratched off before it reveals itself. */
  threshold: number;
  prizes: string[];
  /** "No repeats": how many tickets each prize line has. */
  counts?: number[];
  coupon?: Coupon;
}

/** What the maker form holds (and what is remembered in localStorage). */
export interface Draft {
  mode: CardMode;
  message: string;
  /** One prize per line, as typed. */
  prizesText: string;
  /** Prize cards: every ticket goes to one phone only. */
  unique: boolean;
  title: string;
  from: string;
  cover: CoverId;
  theme: ThemeId;
  threshold: number;
  /** Coupon mode: the promise, as typed. */
  promise?: string;
  /** Coupon mode: 'YYYY-MM-DD' or '' for no expiry. */
  expires?: string;
}

export const PRESET_IDS = ['confession', 'birthday', 'gender', 'prize', 'proposal', 'news'] as const;
export type PresetId = (typeof PRESET_IDS)[number];

/** Look of each use-case preset; the words live in i18n.ts. */
export const PRESET_STYLE: Record<PresetId, { mode: CardMode; cover: CoverId; theme: ThemeId; icon: string }> = {
  confession: { mode: 'message', cover: 'hearts', theme: 'blush', icon: 'Heart' },
  birthday: { mode: 'message', cover: 'gold', theme: 'cream', icon: 'Cake' },
  gender: { mode: 'message', cover: 'silver', theme: 'blush', icon: 'Baby' },
  prize: { mode: 'prize', cover: 'gold', theme: 'cream', icon: 'Gift' },
  proposal: { mode: 'message', cover: 'stars', theme: 'night', icon: 'Gem' },
  news: { mode: 'message', cover: 'silver', theme: 'mint', icon: 'Megaphone' },
};

/** The words of a preset, from i18n.ts. */
export interface PresetWords {
  title: string;
  message?: string;
  prizes?: string[];
}

/**
 * The draft with a preset applied: always its look and mode. A title, message or prize list is replaced only while it is
 * blank or still the text of one of the presets, so words the maker wrote stay.
 */
export function applyPreset(draft: Draft, id: PresetId, words: Record<PresetId, PresetWords>): Draft {
  const { mode, cover, theme } = PRESET_STYLE[id];
  const samples = PRESET_IDS.map((key) => words[key]);
  const listOf = (preset: PresetWords) => (preset.prizes ?? []).join('\n');
  const pick = (own: string, next: string, ready: string[]) => (own.trim() === '' || ready.includes(own.trim()) ? next : own);
  return {
    ...draft,
    mode,
    cover,
    theme,
    title: pick(draft.title, words[id].title, samples.map((p) => p.title)),
    message: mode === 'message' ? pick(draft.message, words[id].message ?? '', samples.map((p) => p.message ?? '')) : draft.message,
    prizesText: mode === 'prize' ? pick(draft.prizesText, listOf(words[id]), samples.map(listOf)) : draft.prizesText,
  };
}

/* ---------- Occasions: ready-made cards with a page of their own (en, es) ---------- */

/** One page each: /en/scratch-card/<id>/ and /es/scratch-card/<id>/. */
export const OCCASION_IDS = ['valentine', 'birthday', 'pregnancy', 'bridesmaid', 'godparent', 'gift'] as const;
export type OccasionId = (typeof OCCASION_IDS)[number];
/** What the page shows when its address names no occasion. */
export const DEFAULT_OCCASION: OccasionId = 'birthday';

export const OCCASION_STYLE: Record<OccasionId, { cover: CoverId; theme: ThemeId; icon: string }> = {
  valentine: { cover: 'hearts', theme: 'blush', icon: 'Heart' },
  birthday: { cover: 'gold', theme: 'cream', icon: 'Cake' },
  pregnancy: { cover: 'mint', theme: 'mint', icon: 'Baby' },
  bridesmaid: { cover: 'rose', theme: 'blush', icon: 'Flower2' },
  godparent: { cover: 'silver', theme: 'sky', icon: 'HandHeart' },
  gift: { cover: 'stars', theme: 'night', icon: 'Gift' },
};

/**
 * What a card is for: an occasion, or one of the older ideas without a page. A card link carries the position in this list
 * (?k=3), never the word, so the address does not give the surprise away. Only ever add to the end.
 */
export const USE_IDS = [...OCCASION_IDS, 'confession', 'gender', 'prize', 'proposal', 'news', 'coupon'] as const;
export type UseId = (typeof USE_IDS)[number];
/** The older ideas, offered under "More options". */
export const EXTRA_PRESET_IDS = PRESET_IDS.filter((id): id is Exclude<PresetId, OccasionId> => id !== 'birthday');

export const isOccasion = (v: unknown): v is OccasionId => typeof v === 'string' && (OCCASION_IDS as readonly string[]).includes(v);

export const useCode = (use: UseId): number => USE_IDS.indexOf(use) + 1;

/** Page of a finished card for this use. `base` is the tool's own page, e.g. '/en/scratch-card/'. */
export function usePath(base: string, use: UseId): string {
  return isOccasion(use) ? `${base}${use}/` : `${base}?k=${useCode(use)}`;
}

/** The use an address asks for, or null when it names none (every link made before occasions existed). */
export function useFromUrl(pathname: string, search: string): UseId | null {
  const last = pathname.split('/').filter(Boolean).pop();
  if (isOccasion(last)) return last;
  const params = new URLSearchParams(search);
  // ?preset=coupon: the link on the birthday candles page.
  if (params.get('preset') === 'coupon') return 'coupon';
  const code = params.get('k') ?? '';
  return /^\d{1,2}$/.test(code) ? (USE_IDS[Number(code) - 1] ?? null) : null;
}

/** Page part of a card link: always the tool's own page, whose title and preview fit any card. */
export const sendPage = (origin: string, base: string, use: UseId): string => `${origin}${base}?k=${useCode(use)}`;

export const sendUrl = (origin: string, base: string, use: UseId, card: Card): string => `${sendPage(origin, base, use)}#${encodeCard(card)}`;

/** Use of a received card whose link names none: a prize card or a coupon, else the idea whose title it still has, else a birthday. */
export function guessUse(card: Pick<Card, 'title' | 'prizes' | 'coupon'>, titles: Partial<Record<UseId, string>>): UseId {
  if (card.prizes.length) return 'prize';
  if (card.coupon) return 'coupon';
  return USE_IDS.find((id) => card.title !== '' && titles[id] === card.title) ?? DEFAULT_OCCASION;
}

/** Drafts are kept per language and use, on this device only. */
export const draftKey = (locale: string, use: UseId): string => `scratch-card:${locale}:${use}`;

/** The saved draft of a use. One whose message or promise was wiped gets the ready-made one back: the page never opens on a blank card. */
export function restoreDraft(raw: unknown, ready: Draft): Draft {
  const draft = normalizeDraft(raw, ready);
  if (draft.mode === 'message' && cleanMessage(draft.message) === '') draft.message = ready.message;
  if (draft.mode === 'coupon' && ready.promise && cleanLine(draft.promise ?? '', LIMITS.promise) === '') draft.promise = ready.promise;
  if (draft.prizesText.trim() === '') draft.prizesText = ready.prizesText;
  return draft;
}

/** Did the words change (not just the look)? */
export function wordsChanged(a: Draft, b: Draft): boolean {
  const words = (d: Draft) => [d.title, d.from, d.message, d.prizesText, d.promise ?? '', d.expires ?? ''];
  const other = words(b);
  return words(a).some((text, i) => text !== other[i]);
}

/* ---------- Analytics (en, es) ---------- */

export type CardEventName = 'card_open' | 'card_edit' | 'card_link' | 'share';
export type CardEventMethod = 'maker' | 'received' | 'typed' | 'picked' | 'native' | 'copy_link';

/** Parameters of a card event. It is given only the use and the method, so no words from a card can get in. */
export function cardEvent(name: CardEventName, use: UseId, method?: CardEventMethod): Record<string, string> {
  return { item_id: use, ...(method && { method }), ...(name === 'share' && { content_type: 'tool_result' }) };
}

/** The birthday coupon preset. Kept apart from PRESET_IDS because only some locales offer it. */
export const COUPON_STYLE: { mode: CardMode; cover: CoverId; theme: ThemeId; icon: string } = {
  mode: 'coupon',
  cover: 'gold',
  theme: 'cream',
  icon: 'Ticket',
};

/* ---------- Coupon dates ---------- */
// <input type="date"> gives 'YYYY-MM-DD' (four-digit years) or '' when empty; the date has no time zone.
// Source: https://html.spec.whatwg.org/multipage/input.html#date-state-(type=date) (checked 2026-12-21)

/**
 * The draft as it stands when someone comes in for a coupon (the coupon button, or the link on the birthday cake): always a
 * coupon with its own look. Only the words that were typed stay; an empty promise gets the example. `unique` stays too,
 * because it decides how the typed prize list is read ("x20").
 */
export function couponDraft(draft: Draft, example: string): Draft {
  const { mode, cover, theme } = COUPON_STYLE;
  return { ...draft, mode, cover, theme, threshold: THRESHOLD.default, promise: draft.promise?.trim() ? draft.promise : example, expires: draft.expires ?? '' };
}

/** True for a real calendar date written as 'YYYY-MM-DD'. */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1) return false;
  const days = [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  return d <= days;
}

function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** The device's own calendar date as 'YYYY-MM-DD' (the maker's local "today"). */
export function localIsoDate(date: Date): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A set expiry before `today` (both 'YYYY-MM-DD'). Today itself still counts as valid. */
export function isExpired(expires: string, today: string): boolean {
  return isIsoDate(expires) && isIsoDate(today) && expires < today;
}

/**
 * What is wrong with the date field, if anything. A half-typed or impossible date reads as '' (or a value that is not
 * 'YYYY-MM-DD') with `badInput` set, so it must not pass as "no expiry".
 * `today` is the maker's local 'YYYY-MM-DD'; today itself is still fine.
 */
export type ExpiryProblem = 'incomplete' | 'expired' | null;

export function expiryProblem(value: string, badInput: boolean, today: string): ExpiryProblem {
  if (badInput || (value !== '' && !isIsoDate(value))) return 'incomplete';
  return isExpired(value, today) ? 'expired' : null;
}

/**
 * The expiry date as shown on the coupon: 2027/02/14 in Chinese, Feb 14, 2027 in English.
 * English uses Intl with the UTC time zone so the day never shifts: https://tc39.es/ecma402/#datetimeformat-objects
 */
export function formatExpiryDate(iso: string, locale: string): string {
  if (!isIsoDate(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (locale === 'en') {
    const date = new Date(0);
    date.setUTCFullYear(y, m - 1, d); // Date.UTC would read years below 100 as 19xx
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
  }
  return iso.replace(/-/g, '/');
}

/** The expiry line on the coupon. A date that is only half filled in says so: it is not "no expiry". */
export function expiryLine(expires: string, incomplete: boolean, words: { validUntil: string; noExpiry: string; incomplete: string }, locale: string): string {
  if (incomplete) return words.incomplete;
  return expires ? t(words.validUntil, { date: formatExpiryDate(expires, locale) }) : words.noExpiry;
}

export const isCover = (v: unknown): v is CoverId => typeof v === 'string' && (COVERS as readonly string[]).includes(v);
export const isTheme = (v: unknown): v is ThemeId => typeof v === 'string' && (THEMES as readonly string[]).includes(v);

/** Length in code points, so a CJK character or a character outside the BMP counts as one. */
export function charCount(text: string): number {
  let n = 0;
  for (const _ of text) n++;
  return n;
}

function sliceChars(text: string, max: number): string {
  return charCount(text) <= max ? text : Array.from(text).slice(0, max).join('');
}

// C0/C1 controls except tab and line feed, plus bidi overrides/isolates that could flip the layout.
const CONTROL_RE = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;

/** Single-line field: no line breaks or control characters, trimmed, cut to `max`. */
export function cleanLine(text: string, max: number): string {
  return sliceChars(text.replace(/\r\n|\r|\n|\t/g, ' ').replace(CONTROL_RE, '').replace(/\s+/g, ' ').trim(), max);
}

/** Multi-line message: \n line breaks, at most one blank line in a row, at most `maxLines` lines. */
export function cleanMessage(text: string, max: number = LIMITS.message, maxLines: number = LIMITS.messageLines): string {
  const lines = text
    .replace(/\r\n|\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(CONTROL_RE, '')
    .split('\n')
    .map((line) => line.replace(/[^\S\n]+$/u, ''));
  const kept: string[] = [];
  for (const line of lines) {
    if (line.trim() === '' && (kept.length === 0 || kept[kept.length - 1] === '')) continue;
    kept.push(line.trim() === '' ? '' : line);
  }
  while (kept.length && kept[kept.length - 1] === '') kept.pop();
  if (kept.length > maxLines) kept.splice(maxLines - 1, kept.length, kept.slice(maxLines - 1).filter(Boolean).join(' '));
  return sliceChars(kept.join('\n'), max);
}

interface PrizeLine {
  /** Row in the text box, from 1. */
  row: number;
  prize: string;
  count: number;
}

/**
 * The lines that name a prize, in full. Blank lines are skipped. With "no repeats" a count at the end of the line is read,
 * and a line with none left (x0) is skipped too.
 */
function prizeLines(text: string, unique: boolean): PrizeLine[] {
  return text
    .split(/\r\n|\r|\n/)
    .map((line, i) => {
      const m = unique ? /^(.*\S)\s+[x×*](\d{1,3})\s*$/.exec(line) : null;
      return { row: i + 1, prize: cleanLine(m ? m[1] : line, Infinity), count: m ? Number(m[2]) : 1 };
    })
    .filter(({ prize, count }) => prize !== '' && count > 0);
}

const usedLines = (text: string, unique: boolean): PrizeLine[] => prizeLines(text, unique).slice(0, LIMITS.prizes);

/** One prize per line; blank lines skipped, at most LIMITS.prizes. Never cut: longPrizeRows says which are too long. */
export function parsePrizes(text: string): string[] {
  return usedLines(text, false).map(({ prize }) => prize);
}

/** "No repeats" lines: "Better luck next time x20" is 20 tickets, a line without a count is one, and x0 is left out. */
export function parseTickets(text: string): { prizes: string[]; counts: number[] } {
  const lines = usedLines(text, true);
  return { prizes: lines.map(({ prize }) => prize), counts: lines.map(({ count }) => count) };
}

/** Rows of the text box (from 1) whose prize is over the limit. A count at the end does not add to the length. */
export function longPrizeRows(text: string, unique: boolean): number[] {
  return usedLines(text, unique)
    .filter(({ prize }) => charCount(prize) > LIMITS.prize)
    .map(({ row }) => row);
}

export const ticketCount = (counts: number[]): number => counts.reduce((a, b) => a + b, 0);

/** The prize on a ticket: tickets are numbered from 0, line by line. */
export function ticketPrize(card: Card, ticket: number): string {
  let n = ticket;
  return card.prizes.find((_, i) => (n -= card.counts?.[i] ?? 1) < 0) ?? card.prizes[card.prizes.length - 1];
}

/** Lines that will not fit on the card because of the prize limit. */
export function overflowPrizes(text: string, unique = false): number {
  return Math.max(0, prizeLines(text, unique).length - LIMITS.prizes);
}

export function clampThreshold(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return THRESHOLD.default;
  const stepped = Math.round(n / THRESHOLD.step) * THRESHOLD.step;
  return Math.min(THRESHOLD.max, Math.max(THRESHOLD.min, stepped));
}

/* ---------- Draft (maker form) ---------- */

/** 'promise': a coupon without a promise; 'expired': a coupon whose last day has passed. */
export type DraftError = 'empty' | 'prizes' | 'long' | 'noTickets' | 'onePrize' | 'tickets' | 'promise' | 'expired' | null;

/** Validates a draft read from localStorage, falling back field by field. */
export function normalizeDraft(raw: unknown, fallback: Draft): Draft {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const str = (v: unknown, d: string, max: number) => (typeof v === 'string' ? sliceChars(v, max) : d);
  const promise = typeof o.promise === 'string' ? sliceChars(o.promise, LIMITS.promise * 2) : fallback.promise;
  const expires = typeof o.expires === 'string' && (o.expires === '' || isIsoDate(o.expires)) ? o.expires : fallback.expires;
  return {
    mode: o.mode === 'prize' || o.mode === 'message' || o.mode === 'coupon' ? o.mode : fallback.mode,
    message: str(o.message, fallback.message, LIMITS.message * 2),
    unique: typeof o.unique === 'boolean' ? o.unique : fallback.unique,
    prizesText: str(o.prizesText, fallback.prizesText, LIMITS.prizesText),
    title: str(o.title, fallback.title, LIMITS.title),
    from: str(o.from, fallback.from, LIMITS.from),
    cover: isCover(o.cover) ? o.cover : fallback.cover,
    theme: isTheme(o.theme) ? o.theme : fallback.theme,
    threshold: o.threshold === undefined ? fallback.threshold : clampThreshold(o.threshold),
    ...(promise !== undefined && { promise }),
    ...(expires !== undefined && { expires }),
  };
}

/**
 * Turns the form into a card, or says why it cannot be shared yet. `today` ('YYYY-MM-DD', the maker's local date) is
 * only needed to refuse a coupon that has already expired.
 */
export function cardFromDraft(draft: Draft, today = ''): { card: Card; error: DraftError } {
  if (draft.mode === 'coupon') {
    const coupon: Coupon = {
      promise: cleanLine(draft.promise ?? '', LIMITS.promise),
      expires: isIsoDate(draft.expires) ? draft.expires : '',
    };
    const card: Card = {
      message: '',
      title: '',
      from: cleanLine(draft.from, LIMITS.from),
      cover: draft.cover,
      theme: draft.theme,
      threshold: clampThreshold(draft.threshold),
      prizes: [],
      coupon,
    };
    const error: DraftError = coupon.promise === '' ? 'promise' : today && isExpired(coupon.expires, today) ? 'expired' : null;
    return { card, error };
  }
  const tickets = draft.mode === 'prize' && draft.unique ? parseTickets(draft.prizesText) : null;
  const prizes = tickets?.prizes ?? (draft.mode === 'prize' ? parsePrizes(draft.prizesText) : []);
  const card: Card = {
    message: draft.mode === 'message' ? cleanMessage(draft.message) : '',
    title: cleanLine(draft.title, LIMITS.title),
    from: cleanLine(draft.from, LIMITS.from),
    cover: draft.cover,
    theme: draft.theme,
    threshold: clampThreshold(draft.threshold),
    prizes,
    ...(tickets && { counts: tickets.counts }),
  };
  let error: DraftError = null;
  if (draft.mode === 'message' && card.message === '') error = 'empty';
  if (draft.mode === 'prize' && longPrizeRows(draft.prizesText, draft.unique).length) error = 'long';
  else if (tickets && !prizes.length && draft.prizesText.trim() !== '') error = 'noTickets';
  else if (tickets && prizes.length === 1) error = 'onePrize';
  else if (draft.mode === 'prize' && prizes.length < 2) error = 'prizes';
  else if (tickets && ticketCount(tickets.counts) > LIMITS.tickets) error = 'tickets';
  return { card, error };
}

/* ---------- Link encoding ---------- */

interface Wire {
  v: number;
  m?: string;
  t?: string;
  f?: string;
  c: string;
  b: string;
  r: number;
  p?: string[];
  n?: number[];
  /** Coupon promise. */
  u?: string;
  /** Coupon expiry, 'YYYY-MM-DD'. */
  d?: string;
}

export function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) return null;
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/** The fragment for a card, without the leading '#': 'card=eyJ2Ijox…'. */
export function encodeCard(card: Card): string {
  const wire: Wire = { v: FORMAT_VERSION, c: card.cover, b: card.theme, r: clampThreshold(card.threshold) };
  if (card.coupon) {
    wire.u = card.coupon.promise;
    if (card.coupon.expires) wire.d = card.coupon.expires;
  } else {
    if (card.prizes.length) wire.p = card.prizes;
    if (card.prizes.length && card.counts) wire.n = card.counts;
    else wire.m = card.message;
  }
  if (card.title) wire.t = card.title;
  if (card.from) wire.f = card.from;
  return FRAGMENT_KEY + toBase64Url(new TextEncoder().encode(JSON.stringify(wire)));
}

/**
 * The bare page URL + '#card=…'. The maker's own query is dropped: recipients would inherit its utm_* tags and be counted
 * as coming from wherever the maker did.
 */
export function shareUrl(pageUrl: string, card: Card): string {
  const cut = pageUrl.search(/[?#]/);
  return `${cut < 0 ? pageUrl : pageUrl.slice(0, cut)}#${encodeCard(card)}`;
}

/**
 * The hash this page was opened with. BaseLayout moves a card link from the address to history.state (privateHash in
 * meta.ts) before ads and analytics load; any other hash is still in the address.
 */
export function linkHash(state: unknown, hash: string): string {
  const kept = state && typeof state === 'object' ? (state as Record<string, unknown>).privateHash : undefined;
  return typeof kept === 'string' && kept.startsWith(`#${FRAGMENT_KEY}`) ? kept : hash;
}

export type DecodeResult = { status: 'none' } | { status: 'invalid' } | { status: 'ok'; card: Card };

const INVALID: DecodeResult = { status: 'invalid' };

function textField(value: unknown, max: number, multiline: boolean): string | null {
  if (value === undefined) return '';
  if (typeof value !== 'string' || charCount(value) > max) return null;
  if (multiline && value.split(/\r\n|\r|\n/).length > LIMITS.messageLines) return null;
  return multiline ? cleanMessage(value, max) : cleanLine(value, max);
}

/**
 * Reads a card from location.hash. Never throws: anything that is not a well-formed v1 card
 * within the limits and whitelists is 'invalid'; a fragment that is not card data is 'none'.
 */
export function decodeCard(hash: string): DecodeResult {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw.startsWith(FRAGMENT_KEY)) return { status: 'none' };
  const payload = raw.slice(FRAGMENT_KEY.length);
  if (payload.length === 0 || raw.length > LIMITS.fragment) return INVALID;
  const bytes = fromBase64Url(payload);
  if (!bytes) return INVALID;

  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return INVALID;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return INVALID;
  const w = data as Record<string, unknown>;
  if (w.v !== FORMAT_VERSION || !isCover(w.c) || !isTheme(w.b)) return INVALID;
  if (typeof w.r !== 'number' || !Number.isFinite(w.r) || w.r < THRESHOLD.min || w.r > THRESHOLD.max) return INVALID;

  const message = textField(w.m, LIMITS.message, true);
  const title = textField(w.t, LIMITS.title, false);
  const from = textField(w.f, LIMITS.from, false);
  if (message === null || title === null || from === null) return INVALID;

  // A coupon: never together with prizes or a message.
  if (w.u !== undefined) {
    if (w.p !== undefined || w.n !== undefined || message !== '') return INVALID;
    const promise = textField(w.u, LIMITS.promise, false);
    if (!promise) return INVALID;
    if (w.d !== undefined && !isIsoDate(w.d)) return INVALID;
    const expires = isIsoDate(w.d) ? w.d : '';
    return { status: 'ok', card: { message: '', title, from, cover: w.c, theme: w.b, threshold: clampThreshold(w.r), prizes: [], coupon: { promise, expires } } };
  }

  const prizes: string[] = [];
  let counts: number[] | undefined;
  if (w.p !== undefined) {
    if (!Array.isArray(w.p) || w.p.length < 2 || w.p.length > LIMITS.prizes) return INVALID;
    for (const item of w.p) {
      const prize = textField(item, LIMITS.prize, false);
      if (!prize) return INVALID;
      prizes.push(prize);
    }
    if (w.n !== undefined) {
      if (!Array.isArray(w.n) || w.n.length !== prizes.length || !w.n.every((n) => Number.isInteger(n) && n > 0)) return INVALID;
      if (ticketCount(w.n) > LIMITS.tickets) return INVALID;
      counts = w.n;
    }
  } else if (message === '') {
    return INVALID;
  }

  // With prizes it is a prize card; a stray message field is ignored.
  return {
    status: 'ok',
    card: { message: prizes.length ? '' : message, title, from, cover: w.c, theme: w.b, threshold: clampThreshold(w.r), prizes, ...(counts && { counts }) },
  };
}

/* ---------- Prize draw ---------- */

/** Unbiased integer in [0, max) by rejection sampling. */
export function randomIndex(max: number, random: RandomSource = defaultRandom): number {
  if (!Number.isInteger(max) || max < 1 || max > 0x1_0000_0000) throw new RangeError(`Invalid range: ${max}`);
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  let value: number;
  do {
    value = random(buf)[0];
  } while (value >= limit);
  return value % max;
}

/**
 * What the scratch area hides: the message, or one prize line drawn at random. Lines in `dealt` (line numbers this browser
 * already scratched, changed in place) come up again only after the others. A prize listed twice is two lines.
 */
export function hiddenText(card: Card, random: RandomSource = defaultRandom, dealt: number[] = []): string {
  if (!card.prizes.length) return card.message;
  return card.prizes[dealOne([...card.prizes.keys()], dealt, (n) => randomIndex(n, random))];
}

/** Short id of a card's contents, so this browser can remember which of its prizes were scratched. */
export function cardId(card: Card): string {
  let h = 2166136261;
  for (const ch of encodeCard(card)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h.toString(36);
}

/* ---------- Scratching ---------- */

/**
 * Share of pixels that have been scratched off, 0–1, from RGBA canvas data (as from getImageData).
 * A pixel counts as scratched once its alpha drops below `cutoff`.
 */
export function scratchedRatio(rgba: ArrayLike<number>, cutoff = 128): number {
  const pixels = Math.floor(rgba.length / 4);
  if (pixels === 0) return 0;
  let cleared = 0;
  for (let i = 3; i < pixels * 4; i += 4) if (rgba[i] < cutoff) cleared++;
  return cleared / pixels;
}

/** True once the scratched share reaches the card's threshold (in percent). */
export function shouldReveal(ratio: number, thresholdPercent: number): boolean {
  return ratio * 100 >= clampThreshold(thresholdPercent) - 1e-9;
}

/* ---------- Message size ---------- */

// Wide characters take about one em; Latin letters, digits and punctuation about half.
const WIDE_RE = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]|[\u{1F000}-\u{1FAFF}\u{20000}-\u{3FFFD}]/u;

/** Rough rendered width of a line in em. */
export function textWidth(line: string): number {
  let w = 0;
  for (const ch of line) w += WIDE_RE.test(ch) ? 1 : ch === ' ' ? 0.3 : 0.58;
  return w;
}

export interface FitBox {
  /** Usable width and height in the same unit as the result (e.g. % of the card width). */
  width: number;
  height: number;
  lineHeight?: number;
}

const SIZES = [16, 13, 11, 9.5, 8, 7, 6, 5.2, 4.6, 4];

/** Smallest size worth keeping every line on one row for; below it, long lines may wrap instead. */
const MIN_UNWRAPPED = 6;

/**
 * Largest font size from a fixed scale at which the text fits the box. Used for the hidden message,
 * so 「是女生！」 fills the card and a long letter still fits. Short lines are kept whole when they
 * can be (a two-line note should not break as 「今晚的大餐我／請客」); only text too long for that wraps.
 */
export function fitFontSize(text: string, box: FitBox): number {
  const lineHeight = box.lineHeight ?? 1.35;
  const lines = text.split('\n');
  let wrapped = 0;
  for (const size of SIZES) {
    const perLine = box.width / size;
    let rows = 0;
    let fitsWidth = true;
    for (const line of lines) {
      const words = line.split(/(?<=\s)/);
      // A single word wider than the box would be broken mid-word; prefer a smaller size for it.
      if (words.some((word) => !WIDE_RE.test(word) && textWidth(word.trim()) > perLine)) fitsWidth = false;
      rows += Math.max(1, Math.ceil((textWidth(line) * 1.04) / perLine));
    }
    if (!fitsWidth || rows * size * lineHeight > box.height) continue;
    if (rows === lines.length) return size >= MIN_UNWRAPPED || !wrapped ? size : wrapped;
    wrapped ||= size;
  }
  return wrapped || SIZES[SIZES.length - 1];
}

/* ---------- Line breaking for the downloaded coupon ---------- */

/**
 * Splits one line of text into rows no wider than `maxWidth`, for drawing on a canvas. Latin words stay whole when they
 * fit; CJK characters may break anywhere. `measure` returns the width of a string (ctx.measureText in the browser).
 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  // Tokens: a Latin word with the spaces after it, or one wide character with the spaces after it.
  const tokens: string[] = [];
  let cur = '';
  let curWide = false;
  for (const ch of text) {
    if (/\s/.test(ch)) {
      cur += ' ';
      continue;
    }
    const wide = WIDE_RE.test(ch);
    if (cur && (wide || curWide || cur.endsWith(' '))) {
      tokens.push(cur);
      cur = '';
    }
    cur += ch;
    curWide = wide;
  }
  if (cur) tokens.push(cur);

  const rows: string[] = [];
  let line = '';
  for (const token of tokens) {
    const next = line + token;
    if (line === '' || measure(next.trimEnd()) <= maxWidth) line = next;
    else {
      rows.push(line.trimEnd());
      line = token;
    }
    // A single word wider than a row is broken between characters.
    while (measure(line.trimEnd()) > maxWidth) {
      const chars = Array.from(line.trimEnd());
      let n = 1;
      while (n < chars.length && measure(chars.slice(0, n + 1).join('')) <= maxWidth) n++;
      if (n >= chars.length) break;
      rows.push(chars.slice(0, n).join(''));
      line = chars.slice(n).join('') + (line.endsWith(' ') ? ' ' : '');
    }
  }
  if (line.trim()) rows.push(line.trimEnd());
  return rows;
}
