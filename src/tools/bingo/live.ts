// The live bingo game: guests get a card by QR code, a small server deals the cards, draws the numbers and decides who won.
// This file holds what the big screen (host.ts) and the phone (phone.ts) share. Everything up to "Browser" is pure.
import { callLabel, countLines, FREE, LETTERED_MAX, LETTERS, type Card } from './logic';
import { isTheme, type ThemeId } from './themes';

/** The server is its own small project, not part of this repo. Point it at a local copy when testing. */
export const LIVE_API = ((import.meta.env.PUBLIC_LIVE_API as string | undefined) || 'https://live.6yuwei.com').replace(/\/+$/, '');

/** Lines a card needs to win. 12 is the whole card. Same list as the server. */
export const TARGETS = [1, 2, 3, 5, 12] as const;
export const FULL_CARD = 12;
export const MAX_PRIZES = 200;
export const DEFAULT_PRIZES = 5;
/** Phone and paper cards together. */
export const MAX_LIVE_CARDS = 500;

export interface Win {
  id: number;
  ball: number;
  /** Picked in a draw between cards that finished on the same ball. */
  lot?: true;
  paper?: true;
}
/** What the big screen gets. It never holds a card. */
export interface Board {
  /** Goes up with everything the host does, so an older message can be told from a newer one. */
  v: number;
  /** Changes when the server starts counting again, for example after a restart. */
  e: number;
  /** Round, from 1. */
  r: number;
  drawn: number[];
  lines: number;
  prizes: number;
  left: number;
  /** Phones with a card, phones without one, paper cards. */
  on: number;
  wait: number;
  paper: number;
  /** Before the first call: phones that took a card and are not connected now. */
  off: number;
  near: number;
  wins: Win[];
  tie: { id: number; paper?: true }[];
  open: boolean;
  undo: boolean;
}
/** What one phone gets: its own card and the calls. */
export interface PhoneView {
  r: number;
  id: number;
  card: number[] | null;
  drawn: number[];
  lines: number;
  left: number;
  won?: number;
  tie?: number;
  late?: number;
}

/** The big screen never goes back: an answer to a press can overtake the line, and the line then brings older news. */
export function isStale(got: Pick<Board, 'v' | 'e'>, shown: Pick<Board, 'v' | 'e'> | null): boolean {
  return shown !== null && got.e === shown.e && got.v < shown.v;
}

/* ---------- Links and codes ---------- */

const CODE = /^([A-HJKMNP-Z2-9]{6})([A-Z])?$/;

export interface GameCode {
  /** What the server knows the game by. */
  code: string;
  /** The topic. The server never hears of it: it travels as a seventh letter, so guests who type the code get it too. */
  theme: ThemeId | null;
}
export const fullCode = (code: string, theme: ThemeId | null = null): string => code + (theme ?? '');

/** A code as typed by a guest, or null. Codes never use the characters that look alike (0 O 1 I L). */
export function readCode(text: string): GameCode | null {
  const match = CODE.exec(text.normalize('NFKC').toUpperCase().replace(/[\s-]/g, ''));
  if (!match) return null;
  const theme = match[2] ?? null;
  return theme === null || isTheme(theme) ? { code: match[1], theme } : null;
}

/** #play=CODE is a guest's link, #host=CODE is the host's own page after a reload. */
export function readHash(hash: string): ({ role: 'play' | 'host' } & GameCode) | null {
  const match = /^#(play|host)=([A-Za-z0-9]{6,7})$/.exec(hash);
  const game = match && readCode(match[2]);
  return match && game ? { role: match[1] as 'play' | 'host', ...game } : null;
}

/** The link in the QR code. The query makes LINE open the phone's own browser, which keeps the card between visits. */
export function playUrl(page: string, code: string, theme: ThemeId | null = null): string {
  const url = new URL(page);
  url.search = '?openExternalBrowser=1';
  url.hash = `play=${fullCode(code, theme)}`;
  return url.toString();
}

/** "tool.6yuwei.com/bingo", for people who type it. */
export function shortAddress(page: string): string {
  const url = new URL(page);
  return (url.host + url.pathname).replace(/\/$/, '');
}

/* ---------- Cards ---------- */

export function toRows(card: readonly number[]): Card {
  return Array.from({ length: LETTERS.length }, (_, row) => card.slice(row * LETTERS.length, (row + 1) * LETTERS.length));
}

/** One more number and the card wins. */
export function isOneAway(card: readonly number[], drawn: readonly number[], lines: number): boolean {
  const rows = toRows(card);
  if (countLines(rows, drawn) >= lines) return false;
  const called = new Set(drawn);
  return card.some((value) => value !== FREE && !called.has(value) && countLines(rows, [...drawn, value]) >= lines);
}

/** Squares (0 to 24) that belong to a finished line. */
export function lineCells(card: readonly number[], drawn: readonly number[]): Set<number> {
  const called = new Set(drawn);
  const size = LETTERS.length;
  const five = Array.from({ length: size }, (_, i) => i);
  const lines = [
    ...five.map((r) => five.map((c) => r * size + c)),
    ...five.map((c) => five.map((r) => r * size + c)),
    five.map((i) => i * (size + 1)),
    five.map((i) => (i + 1) * (size - 1)),
  ];
  return new Set(lines.filter((line) => line.every((i) => card[i] === FREE || called.has(card[i]))).flat());
}

/** Called numbers on the card that the player has not tapped. */
export function untapped(card: readonly number[], drawn: readonly number[], marks: readonly number[]): number[] {
  const tapped = new Set(marks);
  return drawn.filter((value) => card.includes(value) && !tapped.has(value));
}

export type PhoneState = 'wait' | 'ready' | 'play' | 'near' | 'won' | 'tie' | 'late' | 'taken' | 'over';

/** The one thing the phone should say right now. */
export function phoneState(view: PhoneView): PhoneState {
  if (view.won) return 'won';
  if (view.tie) return 'tie';
  if (view.late) return view.left > 0 ? 'taken' : 'late';
  if (view.drawn.length > 0 && view.left === 0) return 'over';
  if (!view.card) return 'wait';
  if (view.drawn.length === 0) return 'ready';
  return isOneAway(view.card, view.drawn, view.lines) ? 'near' : 'play';
}

export const liveLabel = (value: number): string => callLabel(value, LETTERED_MAX);

/* ---------- Browser ---------- */

/** status 0 = no connection. */
export class LiveError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`live ${status}`);
    this.status = status;
  }
}

export async function post<T>(path: string, body: object): Promise<T> {
  let response: Response;
  const stop = new AbortController();
  const timer = window.setTimeout(() => stop.abort(), 10_000);
  try {
    response = await fetch(LIVE_API + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: stop.signal,
    });
  } catch {
    throw new LiveError(0);
  } finally {
    window.clearTimeout(timer);
  }
  if (!response.ok) throw new LiveError(response.status);
  return (await response.json()) as T;
}

export interface LineOptions<T, B> {
  /** Runs before every connection. A 404 from it ends the line, a 409 means there is no free card yet. */
  before: () => Promise<B>;
  /** Its answer already holds the newest state. When the server has no line to spare, this alone keeps the game going. */
  ready: (before: B) => void;
  path: (before: B) => string;
  data: (value: T) => void;
  /** Called on the big screen's request to flash this phone. */
  call?: () => void;
  /** Only told about breaks that last, so a one-second gap does not flash a warning. */
  up: (connected: boolean) => void;
  /** Every card is taken. The line keeps asking, because the host can free some. */
  full?: () => void;
  end: () => void;
}

/** The server sends a beat every 20 seconds; without one for this long, the connection is dead even if nobody said so. */
const SILENT_MS = 45_000;
const STALE_MS = 24_000;
const WARN_MS = 1500;
const FULL_MS = 8000;
const POLL_MS = 3000;
const FIRST_MS = 5000;

/** Keeps one server connection alive through sleep, tunnels and server restarts. */
export function openLine<T, B>(options: LineOptions<T, B>): { close: () => void } {
  let source: EventSource | null = null;
  let timer: number | undefined;
  let warn: number | undefined;
  let tries = 0;
  let last = 0;
  let run = 0;
  let over = false;
  /** The server answered, but its line has not said anything yet. */
  let waiting = false;

  const reached = () => {
    window.clearTimeout(warn);
    warn = undefined;
    options.up(true);
  };
  const alive = () => {
    last = Date.now();
    tries = 0;
    waiting = false;
    reached();
  };
  const stop = () => {
    over = true;
    run++;
    window.clearTimeout(timer);
    window.clearTimeout(warn);
    window.clearInterval(watch);
    source?.close();
    document.removeEventListener('visibilitychange', wake);
    window.removeEventListener('online', wake);
    window.removeEventListener('pageshow', wake);
  };
  const end = () => {
    stop();
    options.end();
  };
  const later = () => {
    source?.close();
    source = null;
    window.clearTimeout(timer);
    if (waiting) {
      // No line to spare: ask again and again instead.
      timer = window.setTimeout(connect, POLL_MS * (0.75 + Math.random() / 2));
      return;
    }
    warn ??= window.setTimeout(() => options.up(false), WARN_MS);
    // Spread out, so that a whole room does not come back in the same instant after a restart.
    timer = window.setTimeout(connect, Math.min(8000, 400 * 2 ** tries++) * (0.5 + Math.random()));
  };
  async function connect() {
    const mine = ++run;
    window.clearTimeout(timer);
    source?.close();
    source = null;
    let ready: B;
    try {
      ready = await options.before();
    } catch (error) {
      if (mine !== run) return;
      waiting = false;
      const status = error instanceof LiveError ? error.status : 0;
      if (status === 404) end();
      else if (status === 409) {
        window.clearTimeout(warn);
        warn = undefined;
        options.full?.();
        timer = window.setTimeout(connect, FULL_MS * (0.75 + Math.random() / 2));
      } else later();
      return;
    }
    if (mine !== run) return;
    waiting = true;
    reached();
    options.ready(ready);
    if (mine !== run) return;
    const next = new EventSource(LIVE_API + options.path(ready));
    source = next;
    last = Date.now();
    // Some networks hold the messages back. Asking again has to do there too.
    timer = window.setTimeout(() => {
      if (waiting && source === next) later();
    }, FIRST_MS);
    next.onmessage = (event) => {
      alive();
      options.data(JSON.parse(event.data) as T);
    };
    next.addEventListener('beat', alive);
    next.addEventListener('call', () => options.call?.());
    next.addEventListener('gone', end);
    next.onerror = () => {
      if (source === next) later();
    };
  }
  /** A phone that was locked may hold a connection that died long ago. */
  const wake = () => {
    if (over || document.visibilityState !== 'visible') return;
    if (!source || Date.now() - last > STALE_MS) {
      tries = 0;
      void connect();
    }
  };
  const watch = window.setInterval(() => {
    if (source && Date.now() - last > SILENT_MS) void connect();
  }, 5000);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);
  window.addEventListener('pageshow', wake);
  void connect();
  return { close: stop };
}

/** A new random name for this phone, one per game. The server only keeps a fingerprint of it. */
export function makeToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
