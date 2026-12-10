// Gift exchange party games. Pure: tested in logic.test.ts.
//
// Steal game (White Elephant, Yankee Swap, 白象, intercambio robado): players go in a random order. On your
// turn you open a new gift or steal one that is already open; whoever loses a gift chooses again straight
// away, and the turn moves on only when someone opens a new gift. A gift stolen `maxSteals` times is locked
// with its holder. The first player may swap once more at the end.
//
// Dice game: everyone holds a wrapped gift and the roll says what to do. The rules are the host's own text.

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 60;
export const MAX_NAME_LENGTH = 30;
export const MAX_LABEL_LENGTH = 40;

/** Uniform integer in [0, n) from the browser's cryptographic generator, without modulo bias. */
export function randomInt(n: number, random: (buffer: Uint32Array) => void = defaultRandom): number {
  if (!Number.isInteger(n) || n <= 0) throw new RangeError('n must be a positive integer');
  const limit = Math.floor(0x1_0000_0000 / n) * n;
  const buffer = new Uint32Array(1);
  for (;;) {
    random(buffer);
    if (buffer[0] < limit) return buffer[0] % n;
  }
}

function defaultRandom(buffer: Uint32Array): void {
  // TS 5.7+ types getRandomValues as ArrayBuffer-backed only; ours always is.
  crypto.getRandomValues(buffer as Uint32Array<ArrayBuffer>);
}

/** Fisher–Yates on a copy. */
export function shuffle<T>(items: readonly T[], int: (n: number) => number = (n) => randomInt(n)): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** One name per line, trimmed, blanks and exact repeats dropped, each cut to MAX_NAME_LENGTH. */
export function parseNames(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const name = [...line.trim()].slice(0, MAX_NAME_LENGTH).join('');
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push(name);
  }
  return out;
}

export type NamesError = 'tooFew' | 'tooMany' | null;

export function checkNames(names: readonly string[]): NamesError {
  if (names.length < MIN_PLAYERS) return 'tooFew';
  if (names.length > MAX_PLAYERS) return 'tooMany';
  return null;
}

// ---------------------------------------------------------------------------------------------------------
// Steal game

export interface StealSettings {
  /** Steals after which a gift is locked with its holder; null = no limit. */
  maxSteals: number | null;
  /** The player who just lost a gift may not take that same gift straight back. */
  noStealBack: boolean;
  /** After everyone has a gift, the first player may swap with any gift that is not locked. */
  finalSwap: boolean;
}

export const DEFAULT_SETTINGS: StealSettings = { maxSteals: 3, noStealBack: true, finalSwap: true };

export interface Gift {
  /** 1-based, in the order the gifts were opened. */
  id: number;
  /** What the gift turned out to be; empty means the UI shows its number. */
  label: string;
  /** Player index (into StealGame.players) holding it now. */
  holder: number;
  steals: number;
}

export type StealEvent =
  | { type: 'open'; player: number; gift: number }
  | { type: 'steal'; player: number; from: number; gift: number; locked: boolean }
  | { type: 'swap'; player: number; with: number; took: number; gave: number }
  | { type: 'keep'; player: number };

export interface StealGame {
  /** Names in turn order. */
  players: string[];
  settings: StealSettings;
  gifts: Gift[];
  /** Index of the player whose turn it is (the next one to arrive with empty hands). */
  turn: number;
  /** Player choosing now: the turn's player, or whoever just lost a gift. */
  active: number;
  /** Gift id the active player may not take, because it was just stolen from them. */
  blocked: number | null;
  phase: 'play' | 'final' | 'done';
  events: StealEvent[];
}

export function newStealGame(names: readonly string[], settings: StealSettings, order = shuffle(names)): StealGame {
  return { players: order.slice(), settings: { ...settings }, gifts: [], turn: 0, active: 0, blocked: null, phase: 'play', events: [] };
}

export function isLocked(gift: Gift, settings: StealSettings): boolean {
  return settings.maxSteals !== null && gift.steals >= settings.maxSteals;
}

export type StealBlock = 'locked' | 'blocked' | 'own' | null;

/** Why the active player cannot take this gift now, or null if they can. */
export function stealBlock(game: StealGame, gift: Gift): StealBlock {
  if (gift.holder === game.active) return 'own';
  if (isLocked(gift, game.settings)) return 'locked';
  if (game.phase === 'play' && gift.id === game.blocked) return 'blocked';
  return null;
}

export function giftOf(game: StealGame, player: number): Gift | undefined {
  return game.gifts.find((g) => g.holder === player);
}

export function unopenedCount(game: StealGame): number {
  return game.players.length - game.gifts.length;
}

function cleanLabel(label: string): string {
  return [...label.trim().replace(/\s+/g, ' ')].slice(0, MAX_LABEL_LENGTH).join('');
}

/** The final phase happens only if the first player could actually swap. */
function afterLastGift(game: StealGame): StealGame {
  if (!game.settings.finalSwap || game.players.length < 2) return { ...game, phase: 'done', blocked: null };
  const first = giftOf(game, 0);
  if (!first || isLocked(first, game.settings)) return { ...game, phase: 'done', blocked: null };
  const any = game.gifts.some((g) => g.holder !== 0 && !isLocked(g, game.settings));
  return any ? { ...game, phase: 'final', active: 0, blocked: null } : { ...game, phase: 'done', blocked: null };
}

/** The active player opens a new gift. */
export function openGift(game: StealGame, label = ''): StealGame {
  if (game.phase !== 'play') throw new Error('Not in play');
  if (unopenedCount(game) === 0) throw new Error('No gifts left');
  const gift: Gift = { id: game.gifts.length + 1, label: cleanLabel(label), holder: game.active, steals: 0 };
  const next: StealGame = {
    ...game,
    gifts: [...game.gifts, gift],
    events: [...game.events, { type: 'open', player: game.active, gift: gift.id }],
    turn: game.turn + 1,
    active: game.turn + 1,
    blocked: null,
  };
  return next.turn >= next.players.length ? afterLastGift(next) : next;
}

/** The active player steals gift `id`; its holder chooses next. */
export function stealGift(game: StealGame, id: number): StealGame {
  if (game.phase !== 'play') throw new Error('Not in play');
  const gift = game.gifts.find((g) => g.id === id);
  if (!gift) throw new Error('No such gift');
  const block = stealBlock(game, gift);
  if (block) throw new Error(`Cannot steal: ${block}`);
  const from = gift.holder;
  const moved: Gift = { ...gift, holder: game.active, steals: gift.steals + 1 };
  return {
    ...game,
    gifts: game.gifts.map((g) => (g.id === id ? moved : g)),
    events: [
      ...game.events,
      { type: 'steal', player: game.active, from, gift: id, locked: isLocked(moved, game.settings) },
    ],
    active: from,
    blocked: game.settings.noStealBack ? id : null,
  };
}

/** Final phase: the first player swaps with gift `id`, or keeps theirs when id is null. */
export function finalSwap(game: StealGame, id: number | null): StealGame {
  if (game.phase !== 'final') throw new Error('Not in the final swap');
  if (id === null) return { ...game, phase: 'done', events: [...game.events, { type: 'keep', player: 0 }] };
  const target = game.gifts.find((g) => g.id === id);
  const own = giftOf(game, 0);
  if (!target || !own) throw new Error('No such gift');
  const block = stealBlock(game, target);
  if (block) throw new Error(`Cannot swap: ${block}`);
  const other = target.holder;
  return {
    ...game,
    gifts: game.gifts.map((g) => {
      if (g.id === target.id) return { ...g, holder: 0, steals: g.steals + 1 };
      if (g.id === own.id) return { ...g, holder: other };
      return g;
    }),
    events: [...game.events, { type: 'swap', player: 0, with: other, took: target.id, gave: own.id }],
    phase: 'done',
  };
}

/** Rebuilds a saved game, or null if it is not one. Guards against old or hand-edited storage. */
export function restoreStealGame(value: unknown): StealGame | null {
  if (!value || typeof value !== 'object') return null;
  const g = value as Partial<StealGame>;
  if (!Array.isArray(g.players) || g.players.length < MIN_PLAYERS || !g.players.every((p) => typeof p === 'string')) return null;
  if (!Array.isArray(g.gifts) || !Array.isArray(g.events) || !g.settings) return null;
  if (g.phase !== 'play' && g.phase !== 'final' && g.phase !== 'done') return null;
  const n = g.players.length;
  const ok = (i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < n;
  if (!ok(g.active) || !Number.isInteger(g.turn) || g.gifts.length > n) return null;
  if (!g.gifts.every((gift) => gift && ok(gift.holder) && Number.isInteger(gift.id) && typeof gift.label === 'string')) return null;
  return g as StealGame;
}

/** Plain-text result, one line per player in turn order. `giftName` renders a gift. */
export function formatResult(game: StealGame, giftName: (gift: Gift) => string): string {
  return game.players
    .map((name, i) => {
      const gift = giftOf(game, i);
      return `${i + 1}. ${name}: ${gift ? giftName(gift) : '-'}`;
    })
    .join('\n');
}

// ---------------------------------------------------------------------------------------------------------
// Dice game

export const DICE_FACES = 6;

/** 1–6. */
export function rollDie(int: (n: number) => number = (n) => randomInt(n)): number {
  return int(DICE_FACES) + 1;
}

/** Six rules from user text: one per line, missing or blank lines fall back to `fallback`. */
export function parseRules(text: string, fallback: readonly string[]): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim().replace(/^[1-6]\s*[.)．、:：]\s*/, ''));
  return Array.from({ length: DICE_FACES }, (_, i) => lines[i] || fallback[i] || '');
}

/** Seconds left on a game clock that started at `startedAt` (ms) and lasts `minutes`; never negative. */
export function secondsLeft(startedAt: number, minutes: number, now: number): number {
  return Math.max(0, Math.ceil((startedAt + minutes * 60_000 - now) / 1000));
}

/** 125 → "2:05". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
