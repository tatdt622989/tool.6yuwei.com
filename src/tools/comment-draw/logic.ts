// Who is in the pool and why not, the draw, the announcement and the link followers look themselves up with. Pure functions.
import { t } from '../../i18n/format';
import { md5 } from '../hash-generator/logic';
import { CSV_BOM, csvCell } from '../prize-draw/logic';
import { MAX_ENTRIES, pickWinners, type RandomSource } from '../random-picker/logic';
import { accountKey, cleanAccount, type Comment } from './parse';

export { accountKey, cleanAccount, parseComments, type Comment } from './parse';

export const LIMITS = {
  comments: MAX_ENTRIES,
  /** Accounts a lookup link can hold. */
  linkAccounts: 500,
  /** Longest lookup link in characters. RFC 9110 section 4.1 recommends supporting URIs of at least 8000 octets. */
  link: 8000,
  title: 60,
  prize: 80,
  tags: 50,
} as const;

/** Longest text each platform accepts in one post, checked 2026-12-23. */
export const POST_LIMITS = {
  /** https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media */
  instagram: 2200,
  /** https://developers.facebook.com/documentation/threads/posts */
  threads: 500,
} as const;
/** Instagram rejects a caption with more than 20 @ tags (same page as the caption limit). */
const MAX_TAGS_IN_POST = 20;

/* ---------- Conditions ---------- */

export interface Conditions {
  /** Empty = no keyword needed. */
  keyword: string;
  /** How many different people must be tagged; 0 = nobody. */
  minTags: number;
  /** As typed: separated by line breaks, commas or spaces. */
  exclude: string;
}

export const REASONS = ['keyword', 'tags', 'excluded'] as const;
export type Reason = (typeof REASONS)[number];

export interface Account {
  key: string;
  /** Spelling of the first comment. */
  name: string;
  comments: number;
  /** Everything missing, in the order of REASONS; empty = in the pool. */
  reasons: Reason[];
}

const fold = (text: string): string => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();

/** Different accounts tagged in a comment, also when typed without spaces (@amy@bob). An email address is not a tag. */
export function taggedAccounts(text: string): string[] {
  const found = new Set<string>();
  const runs = text.normalize('NFKC').matchAll(/(?:^|[^A-Za-z0-9._@])((?:@(?:[A-Za-z0-9._]+|[\p{L}\p{N}]+))+)/gu);
  for (const run of runs) {
    for (const name of run[1].split('@')) {
      const key = accountKey(name.replace(/\.+$/, ''));
      if (key) found.add(key);
    }
  }
  return [...found];
}

/** Accounts typed into the exclude box. A display name may hold spaces, so those only separate when no such name exists. */
export function excludedKeys(text: string, known: ReadonlySet<string>): Set<string> {
  const keys = new Set<string>();
  for (const piece of text.split(/[\n,，、;；]/)) {
    const whole = accountKey(piece);
    if (!whole) continue;
    if (known.has(whole) || !/\s/.test(whole)) keys.add(whole);
    else for (const part of whole.split(' ')) if (accountKey(part)) keys.add(accountKey(part));
  }
  return keys;
}

/**
 * One entry per account, in the order they first commented. Several comments by one person count together: a keyword in
 * one and a tag in another satisfies both, so every reason given is true of everything that person wrote.
 */
export function judge(comments: readonly Comment[], conditions: Conditions): Account[] {
  const people = new Map<string, Account & { hasKeyword: boolean; tags: Set<string> }>();
  const keyword = fold(conditions.keyword);
  for (const comment of comments) {
    const key = accountKey(comment.account);
    if (!key) continue;
    let person = people.get(key);
    if (!person) {
      person = { key, name: cleanAccount(comment.account), comments: 0, reasons: [], hasKeyword: false, tags: new Set() };
      people.set(key, person);
    }
    person.comments++;
    if (!keyword || fold(comment.text).includes(keyword)) person.hasKeyword = true;
    for (const tag of taggedAccounts(comment.text)) if (tag !== key) person.tags.add(tag);
  }
  const excluded = excludedKeys(conditions.exclude, new Set(people.keys()));
  return [...people.values()].map(({ hasKeyword, tags, ...account }) => ({
    ...account,
    reasons: REASONS.filter((reason) =>
      reason === 'keyword' ? !hasKeyword : reason === 'tags' ? tags.size < conditions.minTags : excluded.has(account.key),
    ),
  }));
}

export const poolOf = (accounts: readonly Account[]): Account[] => accounts.filter((account) => account.reasons.length === 0);

/* ---------- Draw ---------- */

export interface Draw {
  /** Account keys, in the order drawn. */
  winners: string[];
  backups: string[];
  /** When it was drawn, ms since 1970. */
  at: number;
}

export type DrawError = 'counts' | 'emptyPool' | 'poolTooSmall';

export function checkDraw(pool: number, winners: number, backups: number): DrawError | null {
  if (pool === 0) return 'emptyPool';
  if (!Number.isInteger(winners) || winners < 1 || !Number.isInteger(backups) || backups < 0) return 'counts';
  return winners + backups > pool ? 'poolTooSmall' : null;
}

/** Everyone in the pool has the same chance; winners come first, then the backups in order. */
export function drawAccounts(pool: readonly Account[], winners: number, backups: number, at: number, random?: RandomSource): Draw {
  const drawn = pickWinners(pool, winners + backups, random).map((account) => account.key);
  return { winners: drawn.slice(0, winners), backups: drawn.slice(winners), at };
}

export type Status =
  | { kind: 'winner' }
  | { kind: 'backup'; place: number }
  | { kind: 'pool' }
  | { kind: 'out'; reasons: Reason[] };

export function statusOf(account: Account, draw: Draw | null): Status {
  if (account.reasons.length > 0) return { kind: 'out', reasons: account.reasons };
  if (draw?.winners.includes(account.key)) return { kind: 'winner' };
  const place = draw ? draw.backups.indexOf(account.key) + 1 : 0;
  return place > 0 ? { kind: 'backup', place } : { kind: 'pool' };
}

export interface StatusText {
  winner: string;
  /** {n} */
  backup: string;
  pool: string;
  /** {reasons} */
  out: string;
  missing: string;
  /** Short labels for the host's list and the CSV; backup takes {n}. */
  tags: Record<Status['kind'], string>;
  reasons: Record<Reason, string>;
  separator: string;
}

export const reasonText = (reasons: readonly Reason[], text: StatusText): string =>
  reasons.map((reason) => text.reasons[reason]).join(text.separator);

/** What a follower reads; null = not on the list. */
export function statusText(status: Status | null, text: StatusText): string {
  if (!status) return text.missing;
  if (status.kind === 'backup') return t(text.backup, { n: status.place });
  if (status.kind === 'out') return t(text.out, { reasons: reasonText(status.reasons, text) });
  return text[status.kind];
}

export const statusTag = (status: Status, text: StatusText): string =>
  t(text.tags[status.kind], { n: status.kind === 'backup' ? status.place : 0 });

/* ---------- Activity name and prize ---------- */

const DOMAIN =
  /(?:^|[^a-z0-9])[a-z0-9-]+\.(?:com|net|org|tw|me|ee|ly|cc|gl|gd|io|co|app|dev|link|shop|site|xyz|info|biz|store|online|club|top|vip|page|to|gg|be|tv|ai|cn|hk|jp|sg|my|us|uk)(?![a-z0-9])/i;
/** Dates: 2026-09-12 2026-10-01 would otherwise read as a phone number. */
const DATE = /(^|\D)20\d{2}[-.]\d{1,2}[-.]\d{1,2}(?!\d)/g;
/** Taiwan mobile numbers (09 and eight more digits), with or without separators or +886. */
const MOBILE = /(?:^|\D)(?:\+?886[\s().-]*0?|0)9(?:[\s().-]*\d){8}(?!\d)/;

/** The activity name and the prize must not send anyone elsewhere: no web address, email or phone number. */
export function hasContact(raw: string): boolean {
  const text = raw.normalize('NFKC').replace(/[\u200B-\u200F\u2060-\u2069\uFEFF\u00AD]/g, '');
  return /https?:|:\/\/|www\.|line\.me|lin\.ee/i.test(text) || DOMAIN.test(text) || MOBILE.test(text.replace(DATE, '$1date'));
}

/* ---------- Lookup link ---------- */

export const FRAGMENT_KEY = 'ck=';
const VERSION = '1';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const CODE_LENGTH = 6;
const RECORD_LENGTH = CODE_LENGTH + 2;
const CHECK_LENGTH = 4;
const HEAD_LENGTH = 2 + CHECK_LENGTH;
const WINNER = 8;

/** First `length` × 6 bits of a hash, in URL-safe characters. */
function digest(text: string, length: number): string {
  const bytes = md5(new TextEncoder().encode(text));
  let out = '';
  for (let i = 0; i < length; i++) {
    const bit = i * 6;
    const pair = (bytes[bit >> 3] << 8) | bytes[(bit >> 3) + 1];
    out += ALPHABET[(pair >> (10 - (bit & 7))) & 63];
  }
  return out;
}

/**
 * 36-bit code standing for an account. It keeps names out of the link but is not secret (anyone can try a name on the
 * lookup page), so a fast hash that also works on plain http pages is enough.
 */
export const shortCode = (key: string, salt: string): string => digest(`${salt}:${key}`, CODE_LENGTH);

/** 0 = in the pool, 1–7 = left out (one bit per reason), 8 = winner, 8 + n = nth backup. */
function statusNumber(status: Status): number {
  if (status.kind === 'winner') return WINNER;
  if (status.kind === 'backup') return WINNER + status.place;
  if (status.kind === 'pool') return 0;
  return status.reasons.reduce((bits, reason) => bits | (1 << REASONS.indexOf(reason)), 0);
}

function statusFrom(value: number): Status {
  if (value === 0) return { kind: 'pool' };
  if (value === WINNER) return { kind: 'winner' };
  if (value > WINNER) return { kind: 'backup', place: value - WINNER };
  return { kind: 'out', reasons: REASONS.filter((_, i) => value & (1 << i)) };
}

/**
 * `ck=` + version, salt, checksum, then eight characters per account: code and status. Nothing else travels, so no
 * name, comment or text typed by the host is in the link. Null when there are more accounts than a link holds.
 */
export function encodeLookup(accounts: readonly Account[], draw: Draw, codeOf: typeof shortCode = shortCode): string | null {
  if (accounts.length === 0 || accounts.length > LIMITS.linkAccounts) return null;
  for (const salt of ALPHABET) {
    const codes = accounts.map((account) => codeOf(account.key, salt));
    // Two accounts sharing a code would show one of them the other's result: try the next salt.
    if (new Set(codes).size < codes.length) continue;
    const records = accounts.map((account, i) => {
      const value = statusNumber(statusOf(account, draw));
      return codes[i] + ALPHABET[value >> 6] + ALPHABET[value & 63];
    });
    // Sorted, so the order does not tell who commented when.
    const body = records.sort().join('');
    return FRAGMENT_KEY + VERSION + salt + digest(body, CHECK_LENGTH) + body;
  }
  return null;
}

/** Null when the account list or the resulting link is too long. */
export function lookupUrl(page: string, accounts: readonly Account[], draw: Draw): string | null {
  const fragment = encodeLookup(accounts, draw);
  if (fragment === null) return null;
  const url = `${page}#${fragment}`;
  return url.length <= LIMITS.link ? url : null;
}

export interface Lookup {
  salt: string;
  statuses: Map<string, Status>;
}

/** Reads a location.hash. Null when it was cut short or altered on the way, which must not look like 「不在名單」. */
export function decodeLookup(hash: string): Lookup | null {
  const data = new RegExp(`^#?${FRAGMENT_KEY}([A-Za-z0-9_-]*)`).exec(hash)?.[1] ?? '';
  const body = data.slice(HEAD_LENGTH);
  if (data[0] !== VERSION || body.length === 0 || body.length % RECORD_LENGTH !== 0) return null;
  if (body.length / RECORD_LENGTH > LIMITS.linkAccounts || digest(body, CHECK_LENGTH) !== data.slice(2, HEAD_LENGTH)) return null;
  const statuses = new Map<string, Status>();
  for (let i = 0; i < body.length; i += RECORD_LENGTH) {
    const value = ALPHABET.indexOf(body[i + CODE_LENGTH]) * 64 + ALPHABET.indexOf(body[i + CODE_LENGTH + 1]);
    statuses.set(body.slice(i, i + CODE_LENGTH), statusFrom(value));
  }
  return { salt: data[1], statuses };
}

/** Null = not on this list. */
export function lookUp(lookup: Lookup, account: string): Status | null {
  const key = accountKey(account);
  return key ? (lookup.statuses.get(shortCode(key, lookup.salt)) ?? null) : null;
}

export function lookupCounts(lookup: Lookup): { accounts: number; pool: number; winners: number; backups: number } {
  const kinds = [...lookup.statuses.values()].map((status) => status.kind);
  const count = (kind: Status['kind']) => kinds.filter((k) => k === kind).length;
  return { accounts: kinds.length, pool: kinds.length - count('out'), winners: count('winner'), backups: count('backup') };
}

/* ---------- Announcement and CSV ---------- */

export interface AnnouncementText {
  /** {title} */
  heading: string;
  headingUntitled: string;
  /** {prize} */
  prize: string;
  /** {n} */
  winners: string;
  /** {n} */
  backups: string;
  /** {url} */
  link: string;
  /** {time} {accounts} {pool} */
  record: string;
  claim: string;
}

/** Local time as 2026/12/23 15:04. */
export function formatTime(ms: number): string {
  const d = new Date(ms);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${two(d.getMonth() + 1)}/${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
}

export function announcement(
  info: { title: string; prize: string; accounts: readonly Account[]; draw: Draw; url: string | null },
  text: AnnouncementText,
): string {
  const { title, prize, accounts, draw, url } = info;
  const names = new Map(accounts.map((account) => [account.key, account.name]));
  const taggable = draw.winners.length + draw.backups.length <= MAX_TAGS_IN_POST;
  // A tag only works for handles; Facebook display names stay as they are.
  const show = (key: string) => {
    const name = names.get(key) ?? key;
    return taggable && /^[A-Za-z0-9._]+$/.test(name) ? `@${name}` : name;
  };
  const lines = [title.trim() ? t(text.heading, { title: title.trim() }) : text.headingUntitled];
  if (prize.trim()) lines.push(t(text.prize, { prize: prize.trim() }));
  lines.push('', t(text.winners, { n: draw.winners.length }), ...draw.winners.map(show));
  if (draw.backups.length > 0) {
    lines.push('', t(text.backups, { n: draw.backups.length }), ...draw.backups.map((key, i) => `${i + 1}. ${show(key)}`));
  }
  if (url) lines.push('', t(text.link, { url }));
  lines.push('', text.claim, t(text.record, { time: formatTime(draw.at), accounts: accounts.length, pool: poolOf(accounts).length }));
  return lines.join('\n');
}

/** Everyone on the list. The account comes first, so the file can be pasted back in. */
export function listCsv(
  accounts: readonly Account[],
  draw: Draw | null,
  /** Account, number of comments, status, reasons. */
  header: readonly [string, string, string, string],
  text: StatusText,
): string {
  // csvCell covers = + - @; a spreadsheet may also run their full-width forms.
  // https://wstg.owasp.org/latest/4-Web_Application_Security_Testing/07-Injection/21-CSV_Injection/ (2026-12-23)
  const safe = (name: string) => (/^[＝＋－＠]/.test(name) ? `'${name}` : name);
  const rows: (string | number)[][] = [
    [...header],
    ...accounts.map((a) => [safe(a.name), a.comments, statusTag(statusOf(a, draw), text), reasonText(a.reasons, text)]),
  ];
  return CSV_BOM + rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

/* ---------- Saved state ---------- */

export interface State extends Conditions {
  comments: Comment[];
  title: string;
  prize: string;
  winnerCount: number;
  backupCount: number;
  draw: Draw | null;
}

export const emptyState = (): State => ({
  comments: [],
  keyword: '',
  minTags: 0,
  exclude: '',
  title: '',
  prize: '',
  winnerCount: 1,
  backupCount: 0,
  draw: null,
});

/** Same comments and conditions, nothing drawn. */
export const startOver = (state: State): State => ({ ...state, draw: null });

export function cleanCount(value: unknown, min: number, max: number, fallback: number): number {
  const n = Math.floor(Number(value));
  return value !== '' && value !== null && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

/** Validates what localStorage returns; a draw that does not fit the list is dropped. */
export function restoreState(raw: unknown): State {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const text = (value: unknown) => (typeof value === 'string' ? value : '');
  const comments = (Array.isArray(o.comments) ? o.comments : [])
    .filter((c): c is Comment => !!c && typeof c.account === 'string' && accountKey(c.account) !== '' && typeof c.text === 'string')
    .map(({ account, text }) => ({ account, text }))
    .slice(0, LIMITS.comments);
  const state: State = {
    comments,
    keyword: text(o.keyword),
    minTags: cleanCount(o.minTags ?? '', 0, LIMITS.tags, 0),
    exclude: text(o.exclude),
    title: text(o.title),
    prize: text(o.prize),
    winnerCount: cleanCount(o.winnerCount ?? '', 1, LIMITS.comments, 1),
    backupCount: cleanCount(o.backupCount ?? '', 0, LIMITS.comments, 0),
    draw: null,
  };
  const draw = o.draw as Draw | null | undefined;
  if (draw && Array.isArray(draw.winners) && Array.isArray(draw.backups) && Number.isFinite(draw.at) && draw.winners.length > 0) {
    const pool = new Set(poolOf(judge(comments, state)).map((account) => account.key));
    const drawn = [...draw.winners, ...draw.backups];
    if (new Set(drawn).size === drawn.length && drawn.every((key) => pool.has(key))) {
      state.draw = { winners: draw.winners, backups: draw.backups, at: draw.at };
    }
  }
  return state;
}
