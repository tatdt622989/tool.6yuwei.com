// Fair drawing and grouping. Pure functions; randomness is injected for testability.

/** Fills the array with uniformly random 32-bit integers. */
export type RandomSource = (array: Uint32Array) => Uint32Array;

const defaultRandom: RandomSource = (array) => {
  // TS 5.7+ types getRandomValues as ArrayBuffer-backed only; our buffers always are.
  crypto.getRandomValues(array as Uint32Array<ArrayBuffer>);
  return array;
};

export const MAX_ENTRIES = 10_000;

/** Unbiased integer in [0, max) using rejection sampling (max ≤ 2^32). */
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

/** Fisher–Yates shuffle into a new array; every permutation is equally likely. */
export function shuffle<T>(items: readonly T[], random: RandomSource = defaultRandom): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * How a pasted list is split into entries.
 * - `lines`: one entry per line (zh-TW, en).
 * - `ja`: lines, plus 読点「、」, full-width comma「，」 and tabs (lists pasted from LINE / Excel).
 *   Spaces are never separators, so 「佐藤　太郎」 stays one entry.
 */
export type SplitMode = 'lines' | 'ja';

const SPLITTERS: Record<SplitMode, RegExp> = {
  lines: /\r\n|\r|\n/,
  ja: /\r\n|\r|\n|\t|、|，/,
};

/** One entry per line; trims, drops blank lines and optionally removes duplicates (first one wins). */
export function parseEntries(text: string, dedupe = false, split: SplitMode = 'lines'): string[] {
  const entries = text
    .split(SPLITTERS[split])
    .map((line) => line.trim())
    .filter(Boolean);
  const list = dedupe ? Array.from(new Set(entries)) : entries;
  return list.slice(0, MAX_ENTRIES);
}

export function countDuplicates(text: string, split: SplitMode = 'lines'): number {
  const entries = parseEntries(text, false, split);
  return entries.length - new Set(entries).size;
}

/** Draws `count` distinct entries (by position) in draw order. */
export function pickWinners<T>(entries: readonly T[], count: number, random: RandomSource = defaultRandom): T[] {
  const n = Math.max(0, Math.min(Math.floor(count), entries.length));
  // Partial Fisher–Yates: only the first n positions need to be settled.
  const pool = entries.slice();
  for (let i = 0; i < n; i++) {
    const j = i + randomIndex(pool.length - i, random);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

/**
 * Splits entries into `groupCount` groups whose sizes differ by at most one.
 * Entries are shuffled first, then dealt round-robin; which groups get the extra member is also random.
 */
export function splitIntoGroups(
  entries: readonly string[],
  groupCount: number,
  random: RandomSource = defaultRandom,
): string[][] {
  const k = Math.max(1, Math.min(Math.floor(groupCount), entries.length || 1));
  const groups: string[][] = Array.from({ length: k }, () => []);
  shuffle(entries, random).forEach((entry, i) => groups[i % k].push(entry));
  return shuffle(groups, random);
}

/** Group count needed for a target group size, e.g. 10 people in groups of 3 → 4 groups. */
export function groupsForSize(total: number, size: number): number {
  if (total <= 0 || size <= 0) return 0;
  return Math.ceil(total / Math.floor(size));
}

/** Removes drawn entries (one occurrence each) from the original list, preserving order. */
export function removeDrawn(entries: readonly string[], drawn: readonly string[]): string[] {
  const remaining = new Map<string, number>();
  for (const d of drawn) remaining.set(d, (remaining.get(d) ?? 0) + 1);
  return entries.filter((entry) => {
    const left = remaining.get(entry) ?? 0;
    if (left === 0) return true;
    remaining.set(entry, left - 1);
    return false;
  });
}

export function formatWinners(winners: readonly string[]): string {
  return winners.map((name, i) => `${i + 1}. ${name}`).join('\n');
}

/** One line of copied group output; `index` is zero-based. */
export type GroupLineFormat = (members: readonly string[], index: number) => string;

const zhGroupLine: GroupLineFormat = (g, i) => `第 ${i + 1} 組（${g.length} 人）：${g.join('、')}`;

export function formatGroups(groups: readonly string[][], line: GroupLineFormat = zhGroupLine): string {
  return groups.map((g, i) => line(g, i)).join('\n');
}

/* ---------- Saved class lists ---------- */

export interface RosterMember {
  /** Unique within its roster. Absences and draws refer to it, so two people with the same name stay apart. */
  id: string;
  name: string;
}

export interface Roster {
  id: string;
  name: string;
  members: RosterMember[];
  /** Ids of the members who are out on `absentDate`. */
  absent: string[];
  /** Local date (YYYY-MM-DD) the absences belong to; empty when nobody is out. */
  absentDate: string;
  /** Ids of the members already drawn in this round. */
  drawn: string[];
}

/** The device's own calendar date as YYYY-MM-DD (toISOString() would give the UTC date). */
export function localDate(date: Date): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** 128 random bits as hex. crypto.randomUUID() is not available on plain http pages. */
export function newRosterId(random: RandomSource = defaultRandom): string {
  return Array.from(random(new Uint32Array(4)), (value) => value.toString(16).padStart(8, '0')).join('');
}

export function createRoster(id: string, name: string, names: readonly string[]): Roster {
  return {
    id,
    name: cleanRosterName(name),
    members: names.map((member, i) => ({ id: String(i + 1), name: member })),
    absent: [],
    absentDate: '',
    drawn: [],
  };
}

export function cleanRosterName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

export type RosterNameProblem = 'empty' | 'taken';

/** Checks a new roster name; `selfId` is the roster being renamed, which may keep its own name. */
export function checkRosterName(rosters: readonly Roster[], name: string, selfId?: string): RosterNameProblem | null {
  const clean = cleanRosterName(name);
  if (clean === '') return 'empty';
  return rosters.some((r) => r.id !== selfId && r.name === clean) ? 'taken' : null;
}

/** Drops absences marked on any other day. Returns the same object when nothing changes. */
export function expireAbsences(roster: Roster, today: string): Roster {
  if (roster.absent.length === 0 || roster.absentDate === today) return roster;
  return { ...roster, absent: [], absentDate: '' };
}

export function toggleAbsent(roster: Roster, memberId: string, today: string): Roster {
  const current = expireAbsences(roster, today);
  if (!current.members.some((m) => m.id === memberId)) return current;
  const absent = current.absent.includes(memberId)
    ? current.absent.filter((id) => id !== memberId)
    : [...current.absent, memberId];
  return { ...current, absent, absentDate: absent.length > 0 ? today : '' };
}

export function presentMembers(roster: Roster): RosterMember[] {
  const out = new Set(roster.absent);
  return roster.members.filter((m) => !out.has(m.id));
}

export interface RoundProgress {
  drawn: number;
  total: number;
  left: number;
}

/** Progress of the round among the people who are here; someone absent counts neither as drawn nor in the total. */
export function roundProgress(roster: Roster): RoundProgress {
  const already = new Set(roster.drawn);
  const present = presentMembers(roster);
  const drawn = present.filter((m) => already.has(m.id)).length;
  return { drawn, total: present.length, left: present.length - drawn };
}

export interface RosterDraw {
  winners: RosterMember[];
  /** Everyone who could have been drawn this time. */
  pool: RosterMember[];
  /** The roster's `drawn` list after this draw. */
  drawn: string[];
  /** Fewer people were left in the round than asked for, so all of them were drawn. */
  short: boolean;
}

/**
 * Draws from the people who are here. With `remember`, people already drawn in this round are left out, and once
 * nobody is left the next draw starts a new round with everyone present.
 */
export function drawFromRoster(
  roster: Roster,
  count: number,
  remember: boolean,
  random: RandomSource = defaultRandom,
): RosterDraw {
  const present = presentMembers(roster);
  if (!remember) {
    return { winners: pickWinners(present, count, random), pool: present, drawn: roster.drawn, short: false };
  }
  const already = new Set(roster.drawn);
  const left = present.filter((m) => !already.has(m.id));
  const newRound = left.length === 0;
  const pool = newRound ? present : left;
  const winners = pickWinners(pool, count, random);
  const ids = winners.map((m) => m.id);
  return { winners, pool, drawn: newRound ? ids : [...roster.drawn, ...ids], short: count > pool.length };
}

/** Starts the round over; the members and today's absences stay as they are. */
export function resetRound(roster: Roster): Roster {
  return { ...roster, drawn: [] };
}

/** Plain list of names, one per line, without absences or round progress. */
export function rosterText(roster: Roster): string {
  return roster.members.map((m) => m.name).join('\n');
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** Rebuilds saved rosters field by field, so a damaged entry is skipped instead of breaking the page. */
export function restoreRosters(raw: unknown): Roster[] {
  const rosters: Roster[] = [];
  const rosterIds = new Set<string>();
  for (const item of listOf(raw)) {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') continue;
    if (item.id === '' || rosterIds.has(item.id)) continue;
    const members = new Map<string, RosterMember>();
    for (const m of listOf(item.members)) {
      if (isRecord(m) && typeof m.id === 'string' && typeof m.name === 'string' && !members.has(m.id)) {
        members.set(m.id, { id: m.id, name: m.name });
      }
    }
    if (members.size === 0) continue;
    const knownIds = (value: unknown) =>
      Array.from(new Set(listOf(value))).filter((id): id is string => typeof id === 'string' && members.has(id));
    rosterIds.add(item.id);
    rosters.push({
      id: item.id,
      name: item.name,
      members: Array.from(members.values()),
      absent: knownIds(item.absent),
      absentDate: typeof item.absentDate === 'string' ? item.absentDate : '',
      drawn: knownIds(item.drawn),
    });
  }
  return rosters;
}
