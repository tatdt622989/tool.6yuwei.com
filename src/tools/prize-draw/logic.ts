// Big-screen prize draw. Pure, DOM-free: the prize list, the state of a live draw, drawing and
// redrawing winners, the exported results and how names are laid out on screen.
// Randomness is injected for tests; in the browser it comes from crypto.getRandomValues().
//
// Link format: <page URL>#won=<base64url(UTF-8 JSON)>. It holds the prizes (or only those already drawn,
// for the phone look-up) and their current winners, never
// the rest of the participant list or who was absent. Everything after # stays in the browser.
import { MAX_ENTRIES, randomIndex, type RandomSource } from '../random-picker/logic';
import { cleanLine, fromBase64Url, toBase64Url } from '../scratch-card/logic';

export type { RandomSource };

export const LIMITS = {
  /** Prizes in one draw. */
  prizes: 100,
  /** Winners of one prize. */
  quantity: 999,
  /** Winners of all prizes together. */
  slots: MAX_ENTRIES,
} as const;

/* ---------- Prize list ---------- */

export interface PrizeInput {
  name: string;
  quantity: number;
}

// A quantity at the end of the line: 「x1」「x 3」「×3」「*3」 and the full-width forms 「＊３」「Ｘ３」,
// optionally followed by a counter word.
const QUANTITY = /^(.*?)(\s*)([xXｘＸ×✕*＊])\s*([0-9０-９]{1,6})\s*(?:名|位|個|份|人|本|枚|組)?$/u;
const LETTER_MARKS = 'xXｘＸ';
const ENDS_WITH_LETTER = /[A-Za-zＡ-Ｚａ-ｚ]$/;

/** One line of the prize list, or null for a blank line. */
export function parsePrizeLine(line: string): PrizeInput | null {
  const text = line.trim();
  if (!text) return null;
  const match = QUANTITY.exec(text);
  if (match) {
    const [, name, space, mark, digits] = match;
    // 「Xbox 360」 is a name, not 「Xbo」 times 360: a letter x only counts when it stands apart from a word.
    const partOfWord = LETTER_MARKS.includes(mark) && space === '' && ENDS_WITH_LETTER.test(name);
    if (name && !partOfWord) {
      const quantity = Number(digits.normalize('NFKC'));
      return { name, quantity: Math.min(LIMITS.quantity, Math.max(1, quantity)) };
    }
  }
  return { name: text, quantity: 1 };
}

/** One prize per line; a line without a quantity has one winner. */
export function parsePrizes(text: string): PrizeInput[] {
  const prizes: PrizeInput[] = [];
  for (const line of text.split(/\r\n|\r|\n/)) {
    const prize = parsePrizeLine(line);
    if (prize) prizes.push(prize);
  }
  return prizes;
}

export function totalSlots(prizes: readonly { quantity: number }[]): number {
  return prizes.reduce((sum, prize) => sum + prize.quantity, 0);
}

export type SetupError = 'noPeople' | 'noPrizes' | 'tooManyPrizes' | 'tooManySlots' | 'tooFewPeople';

/** What stops a draw from starting, or null when the lists are fine. */
export function checkSetup(people: number, prizes: readonly PrizeInput[], noRepeat: boolean): SetupError | null {
  if (people === 0) return 'noPeople';
  if (prizes.length === 0) return 'noPrizes';
  if (prizes.length > LIMITS.prizes) return 'tooManyPrizes';
  const slots = totalSlots(prizes);
  if (slots > LIMITS.slots) return 'tooManySlots';
  if (noRepeat && slots > people) return 'tooFewPeople';
  return null;
}

/* ---------- A live draw ---------- */

/** One place among a prize's winners. People are stored as positions in the participant list. */
export interface Slot {
  /** Who holds the prize now. */
  person: number;
  /** Earlier winners of this slot who were not there to collect, oldest first. */
  absent: number[];
}

export interface Prize {
  name: string;
  quantity: number;
  /** Added from the stage after the draw had started. */
  bonus: boolean;
  /** Winners in the order they were drawn; never longer than `quantity`. */
  slots: Slot[];
}

export const BATCHES = ['one', 'all'] as const;
/** Draw one winner per press, or every remaining winner of the prize at once. */
export type Batch = (typeof BATCHES)[number];
export const isBatch = (v: unknown): v is Batch => typeof v === 'string' && (BATCHES as readonly string[]).includes(v);

export interface Session {
  participants: string[];
  prizes: Prize[];
  /** A winner is out of every later draw. When off, a person can still win a given prize only once. */
  noRepeat: boolean;
  batch: Batch;
  /** The prize the host has selected. */
  current: number;
  /** Prizes in the order their first winner was drawn. Missing until something is drawn, and in draws saved before it was kept. */
  drawn?: number[];
}

export const remainingOf = (prize: Prize): number => prize.quantity - prize.slots.length;

/**
 * The prize to draw next: the last one on the list that still has winners to draw, because parties
 * work up from the small prizes to the top one. -1 when everything has been drawn.
 */
export function defaultPrize(session: Session): number {
  for (let i = session.prizes.length - 1; i >= 0; i--) if (remainingOf(session.prizes[i]) > 0) return i;
  return -1;
}

export const isFinished = (session: Session): boolean => defaultPrize(session) === -1;

export function startSession(participants: readonly string[], prizes: readonly PrizeInput[], noRepeat: boolean, batch: Batch = 'one'): Session {
  const session: Session = {
    participants: [...participants],
    prizes: prizes.map(({ name, quantity }) => ({ name, quantity, bonus: false, slots: [] })),
    noRepeat,
    batch,
    current: 0,
  };
  session.current = Math.max(0, defaultPrize(session));
  return session;
}

export function progress(session: Session): { done: number; total: number } {
  return {
    done: session.prizes.reduce((sum, prize) => sum + prize.slots.length, 0),
    total: totalSlots(session.prizes),
  };
}

/**
 * People who can be drawn for a prize, in list order. Anyone marked absent is out for good.
 * With no-repeat, so is every winner; without it, only the people who already hold this prize.
 */
export function eligible(session: Session, prizeIndex: number): number[] {
  const out = new Set<number>();
  session.prizes.forEach((prize, i) => {
    for (const slot of prize.slots) {
      if (session.noRepeat || i === prizeIndex) out.add(slot.person);
      for (const person of slot.absent) out.add(person);
    }
  });
  const pool: number[] = [];
  for (let person = 0; person < session.participants.length; person++) if (!out.has(person)) pool.push(person);
  return pool;
}

/** `count` different items in draw order; every ordered selection is equally likely. */
function sample<T>(items: readonly T[], count: number, random?: RandomSource): T[] {
  const pool = items.slice();
  const n = Math.max(0, Math.min(Math.floor(count), pool.length));
  // Partial Fisher–Yates: only the first n positions need to be settled.
  for (let i = 0; i < n; i++) {
    const j = i + randomIndex(pool.length - i, random);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

const withPrize = (session: Session, prizeIndex: number, prize: Prize): Session => ({
  ...session,
  prizes: session.prizes.map((old, i) => (i === prizeIndex ? prize : old)),
});

export interface DrawResult {
  session: Session;
  /** Positions of the new winners in the prize's `slots`. Shorter than asked when people ran out. */
  slots: number[];
}

/** Draws up to `count` winners for a prize, limited by what the prize has left and by who can still win. */
export function drawWinners(session: Session, prizeIndex: number, count: number, random?: RandomSource): DrawResult {
  const prize = session.prizes[prizeIndex];
  if (!prize) return { session, slots: [] };
  const people = sample(eligible(session, prizeIndex), Math.min(count, remainingOf(prize)), random);
  if (people.length === 0) return { session, slots: [] };
  const first = prize.slots.length;
  const slots = [...prize.slots, ...people.map((person): Slot => ({ person, absent: [] }))];
  const order = drawnOrder(session);
  return {
    session: { ...withPrize(session, prizeIndex, { ...prize, slots }), drawn: first > 0 ? order : [...order, prizeIndex] },
    slots: people.map((_, i) => first + i),
  };
}

export interface RedrawResult {
  session: Session;
  /** The person who was replaced. */
  absent: number;
}

/**
 * The winner of a slot is not there: marks them absent and draws the slot again from the people who can
 * still win. Returns null, changing nothing, when the slot does not exist or nobody is left to draw.
 */
export function redrawSlot(session: Session, prizeIndex: number, slotIndex: number, random?: RandomSource): RedrawResult | null {
  const prize = session.prizes[prizeIndex];
  const slot = prize?.slots[slotIndex];
  if (!prize || !slot) return null;
  // The absent winner is already out of the pool, as a current holder of this prize.
  const [person] = sample(eligible(session, prizeIndex), 1, random);
  if (person === undefined) return null;
  const slots = prize.slots.map((old, i) => (i === slotIndex ? { person, absent: [...old.absent, old.person] } : old));
  return { session: withPrize(session, prizeIndex, { ...prize, slots }), absent: slot.person };
}

/**
 * How many winners a new prize could have: with no-repeat, the people who have not won minus the
 * winners still to be drawn for the other prizes; otherwise everyone who has not been marked absent,
 * within the size of a draw that can be read back.
 */
export function spareCapacity(session: Session): number {
  const pool = eligible(session, -1).length;
  const { done, total } = progress(session);
  if (!session.noRepeat) return Math.max(0, Math.min(pool, LIMITS.slots - total));
  return Math.max(0, pool - (total - done));
}

export const cleanQuantity = (value: number): number =>
  Math.min(LIMITS.quantity, Math.max(1, Math.floor(Number.isFinite(value) ? value : 1)));

/** Adds a bonus prize at the end of the list and selects it. */
export function addBonusPrize(session: Session, name: string, quantity: number): Session {
  const prize: Prize = { name: name.trim(), quantity: cleanQuantity(quantity), bonus: true, slots: [] };
  return { ...session, prizes: [...session.prizes, prize], current: session.prizes.length };
}

/* ---------- The show on the big screen ---------- */

/** With more winners than this, a first prize is drawn at the usual pace: nobody sits through ten long waits. */
export const TOP_PRIZE_MAX = 3;

/** The prize the whole party is waiting for: the first on the list, with only a few winners. */
export function isTopPrize(session: Session, prizeIndex: number): boolean {
  const prize = session.prizes[prizeIndex];
  return prizeIndex === 0 && !!prize && !prize.bonus && prize.quantity <= TOP_PRIZE_MAX;
}

export interface RollPlan {
  /** How long the names roll before the first one stops, ms. */
  base: number;
  /** Time between one winner stopping and the next, ms. */
  stagger: number;
  /** How much longer each name stays up just before the stop than at the start, ms. */
  slowdown: number;
}

/** The winners of a batch stop one after another, within this long in total. */
const STAGGER_TOTAL_MS = 1800;
const STAGGER_MAX_MS = 260;

/** The pace of a draw. The top prize rolls longer, slows down further and stops its winners well apart. */
export function rollPlan(winners: number, top = false): RollPlan {
  if (top) return { base: winners === 1 ? 6000 : 4500, stagger: 1100, slowdown: 420 };
  return {
    base: winners === 1 ? 2400 : 1800,
    stagger: Math.min(STAGGER_MAX_MS, STAGGER_TOTAL_MS / Math.max(1, winners)),
    slowdown: 150,
  };
}

/** Space after each name on the wall, em. The stylesheet uses the same value. */
export const WALL_GAP_EM = 1.4;

/**
 * Names that drift across the screen while a draw is waiting to start, dealt over `rows` rows. Each row is
 * at least `minEm` wide, so it can loop without a hole; a short list repeats, starting at a different name
 * on every row. A long list shows a random part of it.
 */
export function wallRows(names: readonly string[], rows: number, minEm: number, random?: RandomSource): string[][] {
  if (names.length === 0) return [];
  const pool = sample(names, rows * Math.ceil(minEm / WALL_GAP_EM), random);
  const wall: string[][] = [];
  let next = 0;
  for (let r = 0; r < rows; r++) {
    // Once the names run out, start the row somewhere else than the row above did.
    if (next >= pool.length) next = Math.floor((r * pool.length) / rows);
    const row: string[] = [];
    for (let width = 0; width < minEm; next++) {
      const name = pool[next % pool.length];
      row.push(name);
      width += estimateEm(name) + WALL_GAP_EM;
    }
    wall.push(row);
  }
  return wall;
}

/* ---------- Results ---------- */

/** One line of the copied results: the prize and the names of its current winners. */
export type ResultLine = (prize: Prize, names: string[]) => string;

const zhResultLine: ResultLine = (prize, names) => `${prize.name}：${names.length ? names.join('、') : '尚未抽出'}`;

export function winnerNames(session: Session, prize: Prize): string[] {
  return prize.slots.map((slot) => session.participants[slot.person]);
}

/** Plain text for a chat group or an announcement, one prize per line in list order. */
export function formatResults(session: Session, line: ResultLine = zhResultLine): string {
  return session.prizes.map((prize) => line(prize, winnerNames(session, prize))).join('\n');
}

export interface CsvLabels {
  /** Column headings: prize, number within the prize, name, status. */
  header: [string, string, string, string];
  won: string;
  absent: string;
}

export const CSV_BOM = '﻿';

/** Quotes a cell when needed, and keeps a spreadsheet from running a name as a formula. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * Every winner as a CSV row, with the people who were absent listed before whoever replaced them.
 * Starts with a byte order mark so Excel reads it as UTF-8.
 */
export function resultsCsv(session: Session, labels: CsvLabels): string {
  const rows: (string | number)[][] = [labels.header];
  for (const prize of session.prizes) {
    prize.slots.forEach((slot, i) => {
      for (const person of slot.absent) rows.push([prize.name, i + 1, session.participants[person], labels.absent]);
      rows.push([prize.name, i + 1, session.participants[slot.person], labels.won]);
    });
  }
  return CSV_BOM + rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

/* ---------- Share link ---------- */

export const FORMAT_VERSION = 1;
/** Only fragments that start with this are results; other anchors (#faq …) are ignored. */
export const FRAGMENT_KEY = 'won=';

export const SHARE_LIMITS = {
  /** Code points kept of a name and of a prize. */
  name: 40,
  prize: 60,
  /** Longest fragment, in characters after #: about 240 winners with three-character Chinese names. */
  fragment: 4000,
} as const;

export interface SharedPrize {
  name: string;
  /** Winners still to be drawn when the link was made. */
  left: number;
  winners: string[];
}

/** What a link carries: every prize in list order with the names of its current winners. */
export function sharedResults(session: Session): SharedPrize[] {
  return session.prizes.map((prize) => ({
    name: cleanLine(prize.name, SHARE_LIMITS.prize),
    left: remainingOf(prize),
    winners: winnerNames(session, prize).map((name) => cleanLine(name, SHARE_LIMITS.name)),
  }));
}

/**
 * Optional extras a link may carry, both ignored by older pages:
 * `d` the prizes in the order they were drawn, `t` 1 when every entry on the list is a ticket number.
 */
export interface SnapshotExtra {
  order?: readonly number[];
  tickets?: boolean;
}

/** The fragment for some results, without the leading '#': 'won=eyJ2Ijox…'. */
export function encodeResults(prizes: readonly SharedPrize[], extra: SnapshotExtra = {}): string {
  const wire: { v: number; p: (string | number)[][]; d?: number[]; t?: 1 } = {
    v: FORMAT_VERSION,
    p: prizes.map(({ name, left, winners }) => [name, left, ...winners]),
  };
  if (extra.order) wire.d = [...extra.order];
  if (extra.tickets) wire.t = 1;
  return FRAGMENT_KEY + toBase64Url(new TextEncoder().encode(JSON.stringify(wire)));
}

export interface ShareOptions {
  /** Leave out the prizes nobody has won yet, so the link names only what has been drawn. Default false. */
  drawnOnly?: boolean;
  /** Add the draw order and the ticket flag that the phone look-up reads. Default true. */
  extras?: boolean;
}

/**
 * Page URL without query string or fragment + '#won=…', or null when the winners do not fit in a link
 * (or, with `drawnOnly`, when nobody has won yet).
 */
export function shareUrl(pageUrl: string, session: Session, options: ShareOptions = {}): string | null {
  const { drawnOnly = false, extras = true } = options;
  let prizes = sharedResults(session);
  let order = drawnOrder(session);
  if (drawnOnly) {
    const kept = prizes.flatMap((prize, i) => (prize.winners.length > 0 ? [i] : []));
    if (kept.length === 0) return null;
    // The draw order points into the full list; renumber it for the prizes that stay.
    const position = new Map(kept.map((index, k) => [index, k]));
    order = order.flatMap((index) => {
      const k = position.get(index);
      return k === undefined ? [] : [k];
    });
    prizes = kept.map((index) => prizes[index]);
  }
  const fragment = encodeResults(prizes, extras ? { order, tickets: isLookupTicketList(session.participants) } : {});
  if (fragment.length > SHARE_LIMITS.fragment) return null;
  const cut = pageUrl.search(/[?#]/);
  return `${cut < 0 ? pageUrl : pageUrl.slice(0, cut)}#${fragment}`;
}

export type DecodeResult = { status: 'none' } | { status: 'invalid' } | { status: 'ok'; prizes: SharedPrize[] };

function decodePrize(raw: unknown): SharedPrize | null {
  if (!Array.isArray(raw)) return null;
  const [name, left, ...winners] = raw as unknown[];
  if (typeof name !== 'string' || !Number.isInteger(left) || (left as number) < 0 || (left as number) > LIMITS.quantity) return null;
  const prize: SharedPrize = { name: cleanLine(name, SHARE_LIMITS.prize), left: left as number, winners: [] };
  if (!prize.name) return null;
  for (const item of winners) {
    const winner = typeof item === 'string' ? cleanLine(item, SHARE_LIMITS.name) : '';
    if (!winner) return null;
    prize.winners.push(winner);
  }
  return prize;
}

/**
 * Reads results from a location hash. Never throws: anything that is not a well-formed v1 result with
 * at least one winner is 'invalid'; a fragment that is not a result is 'none'.
 */
export function decodeResults(hash: string): DecodeResult {
  const result = decodeWire(hash);
  return result.status === 'ok' ? { status: 'ok', prizes: result.prizes } : result;
}

type WireResult = { status: 'none' } | { status: 'invalid' } | { status: 'ok'; prizes: SharedPrize[]; wire: Record<string, unknown> };

function decodeWire(hash: string): WireResult {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw.startsWith(FRAGMENT_KEY)) return { status: 'none' };
  const bytes = raw.length <= SHARE_LIMITS.fragment ? fromBase64Url(raw.slice(FRAGMENT_KEY.length)) : null;
  if (!bytes) return { status: 'invalid' };
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return { status: 'invalid' };
  }
  const wire = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  if (wire.v !== FORMAT_VERSION || !Array.isArray(wire.p)) return { status: 'invalid' };
  const prizes: SharedPrize[] = [];
  for (const item of wire.p) {
    const prize = decodePrize(item);
    if (!prize) return { status: 'invalid' };
    prizes.push(prize);
  }
  return prizes.some((prize) => prize.winners.length > 0) ? { status: 'ok', prizes, wire } : { status: 'invalid' };
}

export type SnapshotResult =
  | { status: 'none' }
  | { status: 'invalid' }
  | {
      status: 'ok';
      prizes: SharedPrize[];
      /** Prize positions in the order they were drawn; null for links made before the order was recorded. */
      order: number[] | null;
      /** Every entry on the list was a ticket number (in older links: every winner), so look-ups compare numbers exactly. */
      tickets: boolean;
    };

/**
 * Like decodeResults, plus the extras: draw order and whether the list was ticket numbers. A bad extra is ignored.
 * Links made before the extras have neither. When all their winners are numbers they are read as ticket numbers,
 * so typing 7 does not find 17. Newer links always carry the draw order, and their own flag decides.
 */
export function decodeSnapshot(hash: string): SnapshotResult {
  const result = decodeWire(hash);
  if (result.status !== 'ok') return result;
  const { prizes, wire } = result;
  const d = wire.d;
  const order =
    Array.isArray(d) && isIndexList(d, prizes.length) && new Set(d).size === d.length ? (d as number[]) : null;
  const older = d === undefined && wire.t === undefined;
  return { status: 'ok', prizes, order, tickets: wire.t === 1 || (older && isTicketList(prizes.flatMap((prize) => prize.winners))) };
}

/* ---------- Ticket numbers and the phone look-up ---------- */

/** Most tickets the range filler writes, the same as the longest participant list. */
export const TICKET_MAX = MAX_ENTRIES;

const DIGITS = /^[0-9]+$/;

/**
 * A ticket number as compared: full-width digits made plain, spaces around it and leading zeros dropped,
 * so 「007」「 7 」「７」 are all 「7」. Null when the text is not a number.
 */
export function ticketKey(text: string): string | null {
  const plain = text.normalize('NFKC').trim();
  if (!DIGITS.test(plain)) return null;
  return plain.replace(/^0+(?=[0-9])/, '');
}

/** True when every entry is a ticket number, the only case where look-ups match numbers exactly. */
export const isTicketList = (entries: readonly string[]): boolean =>
  entries.length > 0 && entries.every((entry) => ticketKey(entry) !== null);

/**
 * The first two entries of a ticket list that are the same ticket as the phone look-up compares them:
 * 「7」 and 「007」, or 「7」 twice when duplicates are kept. The draw would hold them as two people while
 * the look-up and the winner count see one ticket. Null when there is no such pair or the list has names.
 */
export function ticketClash(entries: readonly string[]): [string, string] | null {
  if (!isTicketList(entries)) return null;
  const seen = new Map<string, string>();
  for (const entry of entries) {
    const key = ticketKey(entry);
    if (key === null) return null;
    const first = seen.get(key);
    if (first !== undefined) return [first.trim(), entry.trim()];
    seen.set(key, entry);
  }
  return null;
}

/** The phone look-up may match numbers exactly: every entry is a ticket number and no ticket is on the list twice. */
export const isLookupTicketList = (entries: readonly string[]): boolean => isTicketList(entries) && ticketClash(entries) === null;

export type LookupShare =
  | { ok: true; url: string }
  /** 「7」 and 「007」 on the list: no link at all, so no guest's phone can match one ticket by part of another. */
  | { ok: false; reason: 'clash'; pair: [string, string] }
  /** Nobody has won yet, or the winners do not fit in a link. */
  | { ok: false; reason: 'none' };

/**
 * The link that "Copy link", the chat button and the QR code all share on a page with the phone look-up:
 * only the prizes already drawn. A list with the same ticket twice can be drawn, but gets no link.
 */
export function lookupShare(pageUrl: string, session: Session): LookupShare {
  const pair = ticketClash(session.participants);
  if (pair) return { ok: false, reason: 'clash', pair };
  const url = shareUrl(pageUrl, session, { drawnOnly: true });
  return url ? { ok: true, url } : { ok: false, reason: 'none' };
}

export type TicketRangeError = 'invalid' | 'order' | 'tooMany';

export type TicketRange = { ok: true; tickets: string[] } | { ok: false; error: TicketRangeError; count: number };

/** Ticket numbers from `from` to `to`, one per entry. Whole numbers from 0 up; at most TICKET_MAX of them. */
export function ticketRange(from: number, to: number): TicketRange {
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || to < 0) return { ok: false, error: 'invalid', count: 0 };
  if (from > to) return { ok: false, error: 'order', count: 0 };
  const count = to - from + 1;
  if (count > TICKET_MAX) return { ok: false, error: 'tooMany', count };
  return { ok: true, tickets: Array.from({ length: count }, (_, i) => String(from + i)) };
}

/**
 * The prizes that have winners, in the order their first winner was drawn. Prizes drawn before the order was
 * kept come first, in the order the tool suggests: list prizes from the last up to the first, then bonus prizes.
 */
export function drawnOrder(session: Session): number[] {
  const recorded = (session.drawn ?? []).filter((i) => (session.prizes[i]?.slots.length ?? 0) > 0);
  const listed: number[] = [];
  const bonus: number[] = [];
  session.prizes.forEach((prize, i) => {
    if (prize.slots.length > 0 && !recorded.includes(i)) (prize.bonus ? bonus : listed).push(i);
  });
  return [...listed.reverse(), ...bonus, ...recorded];
}

/** The short name of a prize for a one-line summary: 「三獎 禮券」 → 「三獎」. */
export function prizeLabel(name: string): string {
  const text = name.trim();
  return text.split(/[\s:：]+/u)[0] || text;
}

/**
 * Short names of the prizes that have winners in a link, in draw order: ['三獎', '二獎'].
 * Two prizes that would share a short name keep their full names.
 */
export function snapshotLabels(prizes: readonly SharedPrize[], order: readonly number[] | null = null): string[] {
  const counts = new Map<string, number>();
  for (const prize of prizes) counts.set(prizeLabel(prize.name), (counts.get(prizeLabel(prize.name)) ?? 0) + 1);
  return withWinners(prizes, order).map((i) => {
    const label = prizeLabel(prizes[i].name);
    return (counts.get(label) ?? 0) > 1 ? prizes[i].name : label;
  });
}

/** Positions of the prizes that have winners, in draw order when known, else in list order. */
const withWinners = (prizes: readonly SharedPrize[], order: readonly number[] | null): number[] =>
  (order ?? prizes.map((_, i) => i)).filter((i) => (prizes[i]?.winners.length ?? 0) > 0);

/** A prize in a link, as far as it had been drawn when the link was made. */
export interface SnapshotPart {
  /** Short name, as snapshotLabels gives it. */
  label: string;
  drawn: number;
  total: number;
  /** Every winner of the prize had been drawn. */
  done: boolean;
}

/**
 * The prizes with winners in a link, in draw order, with how many of their winners were out. A prize drawn
 * one winner at a time can be shared halfway, and a guest must not read that as finished.
 */
export function snapshotParts(prizes: readonly SharedPrize[], order: readonly number[] | null = null): SnapshotPart[] {
  const labels = snapshotLabels(prizes, order);
  return withWinners(prizes, order).map((i, k) => {
    const drawn = prizes[i].winners.length;
    const total = drawn + prizes[i].left;
    return { label: labels[k], drawn, total, done: drawn >= total };
  });
}

/**
 * Different winners in a link: someone who won two prizes counts once. On a ticket list 「007」 and 「7」
 * are the same ticket. Two different people who share a name cannot be told apart here; use winnerCount.
 */
export function snapshotWinners(prizes: readonly SharedPrize[], tickets = false): number {
  return new Set(prizes.flatMap((prize) => prize.winners.map((name) => (tickets ? ticketKey(name) : null) ?? name))).size;
}

/** Different people holding a prize right now; someone who won two prizes counts once. */
export function winnerCount(session: Session): number {
  return new Set(session.prizes.flatMap((prize) => prize.slots.map((slot) => slot.person))).size;
}

/**
 * Longest look-up link shown as a QR code to scan from the floor, in UTF-8 bytes. 666 bytes is what a
 * version 20 code (97 × 97 modules) holds in byte mode with level M error correction; longer links need
 * denser codes that are hard to read off a projector.
 * Source: https://www.qrcode.com/en/about/version.html (checked 2026-12-21)
 */
export const QR_MAX_BYTES = 666;

/** Bytes of the full link as the QR code stores it (UTF-8), per https://encoding.spec.whatwg.org/ */
export const urlBytes = (url: string): number => new TextEncoder().encode(url).length;

export const fitsQr = (url: string): boolean => urlBytes(url) <= QR_MAX_BYTES;

/**
 * What a guest's look-up finds. On a ticket list numbers must match exactly, ignoring leading zeros and
 * spaces (「007」 finds 7 but not 17); otherwise names match by part, as findWins does.
 */
export function lookupWins(prizes: readonly SharedPrize[], query: string, tickets: boolean): Win[] {
  if (!tickets) return findWins(prizes, query);
  const key = ticketKey(query);
  if (key === null) return [];
  return prizes.flatMap((prize) => prize.winners.filter((name) => ticketKey(name) === key).map((name) => ({ name, prize: prize.name })));
}

const searchKey = (text: string): string => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

export interface Win {
  name: string;
  prize: string;
}

/** Every win whose name contains the query, ignoring case, spaces and full-width forms. Empty for a blank query. */
export function findWins(prizes: readonly SharedPrize[], query: string): Win[] {
  const key = searchKey(query);
  if (!key) return [];
  return prizes.flatMap((prize) =>
    prize.winners.filter((name) => searchKey(name).includes(key)).map((name) => ({ name, prize: prize.name })),
  );
}

/**
 * The wins worth celebrating on a guest's phone: the whole name or ticket was typed, not just a part of it,
 * so typing 「王」 does not congratulate everyone called 王.
 */
export function ownWins(prizes: readonly SharedPrize[], query: string, tickets: boolean): Win[] {
  const key = searchKey(query);
  const wins = lookupWins(prizes, query, tickets);
  return tickets ? wins : wins.filter((win) => searchKey(win.name) === key);
}

/* ---------- Saved state ---------- */

const isIndexList = (value: unknown, max: number): value is number[] =>
  Array.isArray(value) && value.every((v) => Number.isInteger(v) && v >= 0 && v < max);

function normalizePrize(raw: unknown, people: number): Prize | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.name !== 'string' || !o.name.trim()) return null;
  if (!Number.isInteger(o.quantity) || (o.quantity as number) < 1 || (o.quantity as number) > LIMITS.quantity) return null;
  if (!Array.isArray(o.slots) || o.slots.length > (o.quantity as number)) return null;
  const slots: Slot[] = [];
  for (const item of o.slots) {
    if (!item || typeof item !== 'object') return null;
    const { person, absent } = item as Record<string, unknown>;
    if (!isIndexList([person], people) || !isIndexList(absent, people)) return null;
    slots.push({ person: person as number, absent });
  }
  return { name: o.name, quantity: o.quantity as number, bonus: o.bonus === true, slots };
}

/** Validates a draw read from localStorage; anything that could not have come from this tool is dropped. */
export function normalizeSession(raw: unknown): Session | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.participants) || o.participants.length === 0 || o.participants.length > MAX_ENTRIES) return null;
  const participants = o.participants.filter((name): name is string => typeof name === 'string' && name.trim() !== '');
  if (participants.length !== o.participants.length) return null;
  if (!Array.isArray(o.prizes) || o.prizes.length === 0) return null;
  const prizes: Prize[] = [];
  for (const item of o.prizes) {
    const prize = normalizePrize(item, participants.length);
    if (!prize) return null;
    prizes.push(prize);
  }
  if (totalSlots(prizes) > LIMITS.slots) return null;
  const noRepeat = o.noRepeat !== false;

  // A person is drawn, to win or to be marked absent, at most once: in the whole draw with no-repeat, otherwise per
  // prize. Without no-repeat, someone absent for one prize can still hold another, or be absent for that one too.
  let drawn = new Set<number>();
  for (const prize of prizes) {
    if (!noRepeat) drawn = new Set();
    for (const slot of prize.slots) {
      for (const person of [slot.person, ...slot.absent]) {
        if (drawn.has(person)) return null;
        drawn.add(person);
      }
    }
  }

  const session: Session = { participants, prizes, noRepeat, batch: isBatch(o.batch) ? o.batch : 'one', current: 0 };
  const current = o.current;
  session.current = isIndexList([current], prizes.length) ? (current as number) : Math.max(0, defaultPrize(session));
  if (isIndexList(o.drawn, prizes.length) && new Set(o.drawn).size === o.drawn.length) session.drawn = o.drawn;
  return session;
}

/** The setup form as typed. */
export interface Draft {
  people: string;
  prizes: string;
  noRepeat: boolean;
  dedupe: boolean;
}

export const EMPTY_DRAFT: Draft = { people: '', prizes: '', noRepeat: true, dedupe: true };

/** Validates a draft read from localStorage, keeping what the visitor typed as far as possible. */
export function normalizeDraft(raw: unknown): Draft {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    people: typeof o.people === 'string' ? o.people : '',
    prizes: typeof o.prizes === 'string' ? o.prizes : '',
    noRepeat: o.noRepeat !== false,
    dedupe: o.dedupe !== false,
  };
}

/** What starting a new draw would delete from this device: drawn winners, or only a list. */
export type OwnDraw = 'results' | 'list';

export function ownDraw(draft: Draft, session: Session | null): OwnDraw | null {
  if (session && progress(session).done > 0) return 'results';
  return session || draft.people.trim() || draft.prizes.trim() ? 'list' : null;
}

/* ---------- Names on screen ---------- */

const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/u;

const isWide = (char: string): boolean => WIDE.test(char) || char.codePointAt(0)! > 0xffff;

/** Rough width of a name in em, for when the browser cannot measure text: CJK and full-width forms take one em. */
export function estimateEm(name: string): number {
  let width = 0;
  for (const char of name) width += isWide(char) ? 1 : 0.62;
  return width;
}

/**
 * The pieces of a name that a line break cannot split: each CJK character on its own, and each run of
 * other characters between spaces (「Maximilian」 in 「Maximilian Rodriguez」).
 */
export function unbreakableParts(name: string): string[] {
  const parts: string[] = [];
  let run = '';
  for (const char of name) {
    if (isWide(char) || /\s/.test(char)) {
      if (run) parts.push(run);
      run = '';
      if (isWide(char)) parts.push(char);
    } else run += char;
  }
  if (run) parts.push(run);
  return parts;
}

export interface NameFitOptions {
  /** Space between cards, px. */
  gap: number;
  /** Horizontal padding and border of a card, px. */
  padX: number;
  /** Everything in a card's height that is not the name: padding, border and the redraw button, px. */
  extraY: number;
  /** Largest and smallest font size, px. */
  max: number;
  min: number;
  /** Width at 1em of the widest piece no line break can split; a wrapped line is never narrower than this. */
  wordEm?: number;
}

export interface NameFit {
  columns: number;
  /** Lines the widest name may wrap onto. */
  lines: number;
  /** Font size in px. */
  size: number;
}

const LINE_HEIGHT = 1.15;
const MAX_COLUMNS = 8;
const MAX_LINES = 3;
/** Measured widths are trusted this far, so a name does not touch the edge of its card. */
const WIDTH_SLACK = 0.94;
/** A wrapped name rarely breaks into equal lines; its longest line is assumed this much over the average. */
const WRAP_SLACK = 1.15;
/** A layout this close to the largest type is as good, and the tidier one wins. */
const NEAR_BEST = 0.9;
/** Names wrap only when that makes the type at least this much larger than keeping them on one line. */
const WRAP_GAIN = 1.3;

type Layout = NameFit & { rows: number };

/** The tidiest of the layouts whose type is close to the largest: fewest lines, then rows, then columns. */
function tidiest(layouts: Layout[]): Layout {
  const largest = Math.max(...layouts.map((layout) => layout.size));
  return layouts
    .filter((layout) => layout.size >= largest * NEAR_BEST)
    .sort((a, b) => a.lines - b.lines || a.rows - b.rows || a.columns - b.columns)[0];
}

/**
 * Columns and font size that show `count` names as large as possible in a width × height area;
 * `height` is Infinity when the page can simply grow. `widestEm` is the widest name at 1em.
 * Names stay on one line unless wrapping makes them much larger. Among layouts close to the largest
 * type, fewer rows win, then fewer columns.
 */
export function fitNames(count: number, widestEm: number, width: number, height: number, options: NameFitOptions): NameFit {
  const { gap, padX, extraY, max, min, wordEm = 0 } = options;
  const widest = Math.max(widestEm, 0.5);
  const layouts: Layout[] = [];
  for (let columns = 1; columns <= Math.min(Math.max(count, 1), MAX_COLUMNS); columns++) {
    const rows = Math.ceil(count / columns);
    const cardWidth = (width - (columns - 1) * gap) / columns - padX;
    const cardHeight = Number.isFinite(height) ? (height - (rows - 1) * gap) / rows - extraY : Infinity;
    for (let lines = 1; lines <= MAX_LINES; lines++) {
      const lineEm = lines === 1 ? widest : Math.max((widest / lines) * WRAP_SLACK, wordEm);
      const size = Math.max(0, Math.floor(Math.min((cardWidth * WIDTH_SLACK) / lineEm, cardHeight / (lines * LINE_HEIGHT), max)));
      layouts.push({ columns, rows, lines, size });
    }
  }
  const oneLine = tidiest(layouts.filter((layout) => layout.lines === 1));
  const wrapped = tidiest(layouts);
  const best = wrapped.size >= oneLine.size * WRAP_GAIN ? wrapped : oneLine;
  return { columns: best.columns, lines: best.lines, size: Math.max(min, Math.min(best.size, max)) };
}

/* ---------- 3D ball machine: which prizes use it ---------- */

export const LOOKS = ['roll', 'balls'] as const;
/** How a prize is revealed: rolling names, or a ball out of the 3D machine. */
export type Look = (typeof LOOKS)[number];
export const isLook = (v: unknown): v is Look => typeof v === 'string' && (LOOKS as readonly string[]).includes(v);

/**
 * A stable key per prize: its name and how many prizes with that name come before it. The looks live in their own
 * browser setting under these keys, so the prize list, the saved draw and the results link keep their format.
 */
export function prizeKeys(names: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const nth = seen.get(name) ?? 0;
    seen.set(name, nth + 1);
    return `${name}\n${nth}`;
  });
}

/** Keys kept in the setting; far more than one draw can have. */
const MAX_BALL_KEYS = 300;

/** Reads the setting from localStorage: the keys of the prizes that use the machine. Anything else counts as not set. */
export function normalizeBallPrizes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((key): key is string => typeof key === 'string' && /\n\d+$/.test(key)))].slice(-MAX_BALL_KEYS);
}

/** Rolling names unless the host chose the machine for this prize. */
export function lookOf(balls: readonly string[], names: readonly string[], index: number): Look {
  const key = prizeKeys(names)[index];
  return key !== undefined && balls.includes(key) ? 'balls' : 'roll';
}

export function withLook(balls: readonly string[], names: readonly string[], index: number, look: Look): string[] {
  const key = prizeKeys(names)[index];
  if (key === undefined) return [...balls];
  const others = balls.filter((item) => item !== key);
  return look === 'balls' ? [...others, key] : others;
}

/**
 * Follows a prize whose line is being edited, so typing in the prize list does not lose its look. Several lines changing
 * at once is a different list, which starts with rolling names.
 */
export function carryLooks(balls: readonly string[], before: readonly string[], after: readonly string[]): string[] {
  if (before.length !== after.length) return [...balls];
  const from = prizeKeys(before);
  const to = prizeKeys(after);
  const [was, is] = [new Set(from), new Set(to)];
  const renamed = new Map<string, string>();
  from.forEach((key, i) => {
    if (key !== to[i] && !is.has(key) && !was.has(to[i])) renamed.set(key, to[i]);
  });
  if (renamed.size !== 1) return [...balls];
  return [...new Set(balls.map((key) => renamed.get(key) ?? key))];
}

/** Drops the looks of prizes that are no longer on the list. */
export function keepLooks(balls: readonly string[], names: readonly string[]): string[] {
  const keys = new Set(prizeKeys(names));
  return balls.filter((key) => keys.has(key));
}

/* ---------- 3D ball machine: what is in it ---------- */

/** Most balls in the globe. With more people than this, the balls are only a sample. */
export const MAX_BALLS = 24;

export const isSampled = (people: number): boolean => people > MAX_BALLS;

/**
 * The people on the balls in the globe, the winners first in the order they come out, then others from the pool picked
 * at random. With more winners than balls, the later winners are printed on balls that have already been out.
 */
export function globeBalls(pool: readonly number[], winners: readonly number[], random?: RandomSource): number[] {
  const inGlobe = winners.slice(0, MAX_BALLS);
  const won = new Set(winners);
  const others = pool.filter((person) => !won.has(person));
  return [...inGlobe, ...sample(others, MAX_BALLS - inGlobe.length, random)];
}

/** The characters of a text as a reader sees them, so an emoji or an accented letter is never cut in half. */
export function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

const BALL_LINES = 3;
/** Longest line on a ball, in em, before a word is broken. */
const BALL_LINE_EM = 8;
/** Lines shorter than this gain nothing from being split. */
const BALL_SHORT_EM = 4;

/**
 * A name as the lines printed on a ball: up to three, broken at spaces where possible. Only a name too long for
 * three lines is cut, with 「…」 at the end; the opened ball and the winner list always show it in full.
 */
export function ballLines(name: string): string[] {
  const words = name
    .trim()
    .split(/\s+/)
    .flatMap((word) => {
      const parts = Math.ceil(estimateEm(word) / BALL_LINE_EM);
      if (parts <= 1) return [{ text: word, glue: ' ' }];
      const chars = graphemes(word);
      const size = Math.ceil(chars.length / parts);
      return Array.from({ length: Math.ceil(chars.length / size) }, (_, i) => ({
        text: chars.slice(i * size, (i + 1) * size).join(''),
        glue: i === 0 ? ' ' : '',
      }));
    });
  const width = Math.max(BALL_SHORT_EM, ...words.map((word) => estimateEm(word.text)), estimateEm(name.trim()) / BALL_LINES);
  const lines: string[] = [];
  for (const { text, glue } of words) {
    const joined = lines.length > 0 ? lines[lines.length - 1] + glue + text : '';
    if (joined && estimateEm(joined) <= width) lines[lines.length - 1] = joined;
    else lines.push(text);
  }
  if (lines.length <= BALL_LINES) return lines;
  const kept = lines.slice(0, BALL_LINES);
  const tail = graphemes(kept[BALL_LINES - 1]);
  if (estimateEm(kept[BALL_LINES - 1]) + 1 > BALL_LINE_EM) tail.pop();
  kept[BALL_LINES - 1] = `${tail.join('')}…`;
  return kept;
}

/* ---------- 3D ball machine: timing ---------- */

/** The balls tumble this long before the first one leaves. The frame rate is measured inside this time. */
export const TUMBLE_MS = 1800;
const FIRST_BALL_MS = 4600;
/** Each ball of a batch takes this share of the time of the one before. */
const BALL_SPEEDUP = 0.7;
const FAST_BALL_MS = 750;
/** A batch never takes longer than this after the tumbling, whatever its size. */
export const MAX_BATCH_MS = 40_000;
/** The winner shows this far into a ball's turn. */
const OPEN_AT = 0.68;

/** One ball's turn, in ms after the tumbling: it leaves the globe, shows its winner, and makes room for the next. */
export interface BallTurn {
  start: number;
  open: number;
  end: number;
}

/** One turn per winner: the first ball takes its time, later ones come faster and faster. */
export function ballSchedule(count: number): BallTurn[] {
  const length = (i: number, floor: number) => Math.max(floor, FIRST_BALL_MS * BALL_SPEEDUP ** i);
  const total = (floor: number) => Array.from({ length: count }, (_, i) => length(i, floor)).reduce((sum, ms) => sum + ms, 0);
  let floor = FAST_BALL_MS;
  if (total(floor) > MAX_BATCH_MS) {
    let low = 0;
    for (let i = 0; i < 30; i++) {
      const mid = (low + floor) / 2;
      if (total(mid) > MAX_BATCH_MS) floor = mid;
      else low = mid;
    }
    floor = low;
  }
  const turns: BallTurn[] = [];
  let start = 0;
  for (let i = 0; i < count; i++) {
    const ms = length(i, floor);
    turns.push({ start, open: start + ms * OPEN_AT, end: start + ms });
    start += ms;
  }
  return turns;
}

/* ---------- 3D ball machine: falling back to rolling names ---------- */

/** Why a draw used rolling names although the prize is set to the machine. */
export const FALLBACK_REASONS = ['reduced_motion', 'webgl', 'load_failed', 'low_fps', 'context_lost', 'long_frames'] as const;
export type FallbackReason = (typeof FALLBACK_REASONS)[number];

/** What rules the machine out before anything is loaded, or null. */
export function blockedBy(device: { reducedMotion: boolean; webgl: boolean }): FallbackReason | null {
  if (device.reducedMotion) return 'reduced_motion';
  return device.webgl ? null : 'webgl';
}

export const MEASURE_MS = 1000;
export const MIN_FPS = 20;
export const LONG_FRAME_MS = 500;
export const LONG_FRAMES = 3;

/**
 * Watches the time between frames: first the average over one second, then three long frames in a row.
 * `push` returns the reason to stop, or null to carry on.
 */
export class FrameMonitor {
  private frames = 0;
  private elapsed = 0;
  private long = 0;
  /** True once the first second has been measured and was fast enough. */
  measured = false;

  push(ms: number): FallbackReason | null {
    if (!this.measured) {
      this.frames++;
      this.elapsed += ms;
      if (this.elapsed < MEASURE_MS) return null;
      if ((this.frames * 1000) / this.elapsed < MIN_FPS) return 'low_fps';
      this.measured = true;
      return null;
    }
    this.long = ms > LONG_FRAME_MS ? this.long + 1 : 0;
    return this.long >= LONG_FRAMES ? 'long_frames' : null;
  }

  /** The page was hidden, which pauses the frames: what was counted so far says nothing about the device. */
  interrupt(): void {
    this.long = 0;
    if (this.measured) return;
    this.frames = 0;
    this.elapsed = 0;
  }
}
