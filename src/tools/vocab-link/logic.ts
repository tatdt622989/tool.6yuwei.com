// Rules of the vocabulary practice link: reading a pasted list, the link itself, the two-stage practice queue and the
// records kept on this device. Everything here is pure; the page (Tool.astro) only draws it.
import { decodeLinkText, encodeLinkText } from '../../lib/link-text';

export interface Word {
  en: string;
  zh: string;
}
export interface VocabSet {
  title: string;
  words: Word[];
}

export const MIN_WORDS = 4;
export const TITLE_MAX = 40;
/** Longest English or Chinese side of one pair. */
export const SIDE_MAX = 100;
/** Length of the whole link, in characters: up to QR_MAX it gets a QR code, up to LINK_MAX it is still made. */
export const QR_MAX = 1200;
export const LINK_MAX = 4000;
export const HASH_KEY = '#vocab=';

type Rng = () => number;

/* ---------- Text ---------- */

// Control, zero-width and direction-changing characters. The zero-width joiner stays: emoji need it.
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u00ad\u200b\u200c\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;
const tidySpace = (text: string) => text.replace(/\t/g, ' ').replace(INVISIBLE, '').replace(/\s+/g, ' ').trim();
/** Curly quotes, long dashes and full-width letters as they are typed on a keyboard. */
const plain = (text: string) =>
  text.replace(/[‘’‛＇`´ʼˋ]/g, "'").replace(/[“”„＂]/g, '"').replace(/[‐‑‒–—―−－]/g, '-').normalize('NFKC');

export const cleanTitle = (text: string) => [...tidySpace(text)].slice(0, TITLE_MAX).join('').trim();

/** What makes two English entries "the same word", and two typed answers equal: case, spaces and typography do not count. */
export const wordKey = (text: string) => tidySpace(plain(text)).toLowerCase();

const HAN = /[\p{Script=Han}\p{Script=Bopomofo}]/u;
const CJK = /[\p{Script=Han}\p{Script=Bopomofo}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const LATIN = /\p{Script=Latin}/u;
const okEnglish = (en: string) => LATIN.test(en) && !CJK.test(en) && en.length <= SIDE_MAX;
const okChinese = (zh: string) => HAN.test(zh) && zh.length <= SIDE_MAX;

/* ---------- Reading a pasted list ---------- */

export type LineError = 'no-zh' | 'no-en' | 'unclear' | 'long';
export interface BadLine {
  /** 1-based, counted in the pasted text including blank lines. */
  line: number;
  text: string;
  reason: LineError;
}
export interface Parsed {
  words: Word[];
  /** Repeats that were left out (the first one stays). */
  skipped: { line: number; en: string; zh: string }[];
  bad: BadLine[];
}

const POS = String.raw`(?:n|v|vt|vi|adj|adv|a|ad|prep|conj|pron|int|interj|aux|art|det|num|ph|phr|phrase|pl|abbr)`;
/** A part of speech standing alone after a separator: 「apple, n. 蘋果」. */
const POS_ONLY = new RegExp(String.raw`^[\s(\[（【]*${POS}\.?(?:\s*[/&,、]?\s*${POS}\.)*[\s)\]）】]*$`, 'i');
/** …or closing the English side, where it needs a dot or brackets: 「apple (n.) 蘋果」, 「run v. 跑」. */
const POS_END = new RegExp(
  String.raw`\s*[(\[（【]\s*(${POS}\.?(?:\s*[/&,、]\s*${POS}\.?)*)\s*[)\]）】]$|\s+(${POS}\.(?:\s*[/&,、]?\s*${POS}\.)*)$`,
  'i',
);
const LIST_MARK = /^\s*(?:[(（]?\d{1,3}[.)）、．](?!\d)\s*|[①-⑳]\s*|[•●◦▪·*＊✓-]\s+)/;
/** Where the Chinese side starts. A few everyday words start with a letter. */
const HAN_START = /T恤|X光|K歌|[\p{Script=Han}\p{Script=Bopomofo}]/u;
const SEPARATOR = /[,，:：;；=＝|｜]|\s[-‐–—－~]+\s|--+|[–—－]+/g;
const EDGE = /[\s,，:：;；=＝|｜/、]+$/;
/** Phonetics after the word, 「apple [ˋæpl]」 or 「apple /ˈæpəl/」. They would otherwise have to be typed when spelling. */
const PHONETIC = /\s*(?:\[[^\]]*\]|\/[^/]*[^\x00-\x7f/][^/]*\/)$/;
const trimEdge = (text: string) => (PHONETIC.test(text.trimEnd()) ? text.trimEnd() : text.replace(EDGE, ''));
const OPENERS = /[\s(（[【「『《〈"“~～…]*$/;

function unwrap(text: string): string {
  let t = text.trim();
  for (;;) {
    const m = /^(?:"(.*)"|“(.*)”|'(.*)'|「(.*)」)$/.exec(t);
    const inner = m && (m[1] ?? m[2] ?? m[3] ?? m[4]);
    if (!inner?.trim()) return t;
    t = inner.trim();
  }
}

/** Both sides without list marks, quotes, stray separators and phonetics; a part of speech goes with the Chinese. */
function tidyPair(rawEn: string, rawZh: string): Word {
  let en = unwrap(trimEdge(tidySpace(plain(rawEn)).replace(/([\])])(?=[a-z]+\.)/gi, '$1 ')));
  let zh = tidySpace(rawZh).replace(/^[\s,，:：;；=＝|｜/、–—－-]+/, '').replace(/[\s,，;；]+$/, '');
  zh = unwrap(zh);
  const inBrackets = /^[(（]([^()（）]*)[)）]$/.exec(zh);
  if (inBrackets) zh = inBrackets[1].trim();
  for (;;) {
    const pos = POS_END.exec(en);
    const cut = pos ?? PHONETIC.exec(en);
    if (!cut?.index) break;
    if (pos) zh = `${pos[1] ?? pos[2]} ${zh}`;
    en = trimEdge(en.slice(0, cut.index));
  }
  return { en, zh };
}

/** Cuts a line without tabs in two; null when it does not hold both languages. */
function cut(line: string): [string, string] | null {
  const first = HAN_START.exec(line);
  if (!first) return null;
  if (!LATIN.test(line.slice(0, first.index))) {
    // Chinese first: 「蘋果 apple」, 「放棄 - give up」.
    let end = 0;
    for (const m of line.matchAll(/[\p{Script=Han}\p{Script=Bopomofo}][)）\]】」』》〉"”]*/gu)) end = m.index + m[0].length;
    const tail = line.slice(end).replace(/^[\s,，:：;；=＝|｜/、–—－-]+|\s+[–—－-]+\s*$/g, '');
    return LATIN.test(tail) ? [tail, line.slice(0, end)] : null;
  }
  // The last separator with nothing but a part of speech, or the start of a word like 「DNA檢測」, before the Chinese.
  const head = line.slice(0, first.index);
  const cuts = [...head.matchAll(SEPARATOR)].reverse();
  for (const m of cuts) {
    const left = head.slice(0, m.index),
      between = head.slice(m.index + m[0].length);
    if (!LATIN.test(left)) continue;
    if ((left.match(/[(（[]/g) ?? []).length > (left.match(/[)）\]]/g) ?? []).length) continue;
    if (/^[\s(（[【「『《〈"“~～…]*[A-Za-z0-9]*$/.test(between) || POS_ONLY.test(between)) {
      return [left, line.slice(m.index + m[0].length)];
    }
  }
  const at = OPENERS.exec(head)!.index;
  return [head.slice(0, at).replace(/[\s–—－-]+$/, ''), line.slice(at)];
}

function readLine(raw: string): Word | LineError {
  // A tab copied as the two characters "\t" counts as a tab.
  const line = (raw.includes('\t') ? raw : raw.replace(/\\t/g, '\t')).replace(LIST_MARK, '');
  let sides: [string, string] | null = null;
  const cells = line.split('\t').map((c) => c.trim()).filter(Boolean);
  if (cells.length > 2 && /^\d+$/.test(cells[0])) cells.shift();
  if (cells.length > 1) {
    const [head, ...tail] = cells;
    const rest = tail.join(' ');
    if (LATIN.test(head) && !CJK.test(head) && HAN.test(rest)) sides = [head, rest];
    else if (HAN.test(head) && LATIN.test(rest) && !CJK.test(rest)) sides = [rest, head];
  }
  sides ??= cut(cells.join(' '));
  if (sides) {
    const word = tidyPair(...sides);
    if (okEnglish(word.en) && okChinese(word.zh)) return word;
    if (word.en.length > SIDE_MAX || word.zh.length > SIDE_MAX) return 'long';
  }
  const latin = LATIN.test(line),
    han = HAN.test(line);
  return latin && !han ? 'no-zh' : han && !latin ? 'no-en' : 'unclear';
}

/**
 * Reads the pasted list. Tab first (Excel, Quizlet), then a comma, dash or colon, then the place where English meets
 * Chinese; one cut per line, so punctuation inside the meaning stays.
 */
export function parseList(text: string): Parsed {
  const out: Parsed = { words: [], skipped: [], bad: [] };
  const seen = new Set<string>();
  text.split(/\r\n|\r|\n/).forEach((raw, i) => {
    if (!raw.replace(INVISIBLE, '').trim()) return;
    const word = readLine(raw);
    if (typeof word === 'string') {
      out.bad.push({ line: i + 1, text: tidySpace(raw), reason: word });
      return;
    }
    const key = wordKey(word.en);
    if (seen.has(key)) out.skipped.push({ line: i + 1, ...word });
    else {
      seen.add(key);
      out.words.push(word);
    }
  });
  return out;
}

/** The list as text again, for the editing box. */
export const listText = (words: Word[]) => words.map((w) => `${w.en}\t${w.zh}`).join('\n');

/** The text without one line (1-based). */
export function dropLine(text: string, line: number): string {
  const lines = text.split(/\r\n|\r|\n/);
  lines.splice(line - 1, 1);
  return lines.join('\n');
}

/** Start and end of one line (1-based) in the text, to select it in the editing box. */
export function lineRange(text: string, line: number): [number, number] {
  const lines = text.split('\n');
  const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  return [start, start + (lines[line - 1]?.length ?? 0)];
}

/* ---------- The link ---------- */

function fnv(text: string, seed = 0x811c9dc5): number {
  let h = seed;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}
const CHECK = 4;
const checkCode = (body: string) => (fnv(body) % 36 ** CHECK).toString(36).padStart(CHECK, '0');
/** No list that fits in a link comes near this once unpacked; anything larger is refused. */
const MAX_BYTES = 100_000;

const setText = (set: VocabSet) => `${set.title}\n${listText(set.words)}`;

/** Names one list (title and words) on this device. */
export function setId(set: VocabSet): string {
  const text = setText(set);
  return fnv(text).toString(36) + fnv(text, 0x9e3779b9).toString(36);
}

/** Title and words from outside, checked again; null when fewer than four usable pairs are left. */
export function readSet(title: unknown, pairs: unknown): VocabSet | null {
  if (!Array.isArray(pairs)) return null;
  const seen = new Set<string>();
  const words: Word[] = [];
  for (const pair of pairs) {
    if (!Array.isArray(pair) || typeof pair[0] !== 'string' || typeof pair[1] !== 'string') continue;
    const word = { en: tidySpace(pair[0]), zh: tidySpace(pair[1]) };
    if (!okEnglish(word.en) || !okChinese(word.zh) || seen.has(wordKey(word.en))) continue;
    seen.add(wordKey(word.en));
    words.push(word);
  }
  return words.length < MIN_WORDS ? null : { title: typeof title === 'string' ? cleanTitle(title) : '', words };
}

/** Ends in a check code of letters and digits, so a cut-off link is noticed and chat apps never drop a trailing "-". */
export async function encodeSet(set: VocabSet): Promise<string> {
  const body = await encodeLinkText(setText(set));
  return body + checkCode(body);
}

export async function decodeSet(code: string): Promise<VocabSet | null> {
  try {
    const body = code.slice(0, -CHECK);
    if (checkCode(body) !== code.slice(-CHECK)) return null;
    const [title, ...lines] = (await decodeLinkText(body, MAX_BYTES)).split('\n');
    return readSet(title, lines.map((l) => l.split('\t')));
  } catch {
    return null;
  }
}

/** The code in a page address, null when the address carries no list at all. */
export function hashCode(hash: string): string | null {
  if (!hash.startsWith(HASH_KEY)) return null;
  return /^[\w-]*/.exec(hash.slice(HASH_KEY.length))![0];
}

/**
 * LINE's own browser cannot read words aloud on Android and forgets records easily, so the link asks LINE for the phone's
 * browser. The parameter has to come before the "#".
 * https://developers.line.biz/en/docs/line-login/using-line-url-scheme/ (read 2026-12-22)
 */
export const linkUrl = (page: string, code: string) => `${page}?openExternalBrowser=1${HASH_KEY}${code}`;

export type LinkTier = 'qr' | 'link' | 'over';
export const linkTier = (length: number): LinkTier => (length <= QR_MAX ? 'qr' : length <= LINK_MAX ? 'link' : 'over');

/* ---------- Practice ---------- */

/** 0 = pick the meaning, 1 = spell it, 2 = done. */
export type Stage = 0 | 1 | 2;
export interface Session {
  /** By word index. */
  stage: Stage[];
  missed: boolean[];
  /** Word indexes still to ask; the first is on screen. */
  queue: number[];
  answered: number;
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A new round. `spellOnly` starts at the spelling stage: missed words may be too few for four choices. */
export function startSession(count: number, spellOnly = false, rng: Rng = Math.random): Session {
  const all = Array.from({ length: count }, (_, i) => i);
  return { stage: all.map(() => (spellOnly ? 1 : 0)), missed: all.map(() => false), queue: shuffle(all, rng), answered: 0 };
}

/** The session after the word on screen was answered. */
export function answer(session: Session, correct: boolean, rng: Rng = Math.random): Session {
  const [word, ...rest] = session.queue;
  if (word === undefined) return session;
  const stage = [...session.stage],
    missed = [...session.missed];
  if (correct) {
    stage[word] = (stage[word] + 1) as Stage;
    if (stage[word] < 2) rest.push(word);
  } else {
    missed[word] = true;
    // Two or three questions later; at the end when fewer than two are waiting. The stage already passed is kept.
    rest.splice(rest.length < 2 ? rest.length : 2 + Math.floor(rng() * 2), 0, word);
  }
  return { stage, missed, queue: rest, answered: session.answered + 1 };
}

export const doneCount = (s: Session) => s.stage.filter((x) => x === 2).length;
export const firstTryCount = (s: Session) => s.missed.filter((x) => !x).length;
export const missedIndexes = (s: Session) => s.missed.flatMap((x, i) => (x ? [i] : []));

const meaningKey = (zh: string) => tidySpace(zh.normalize('NFKC'));

/** The right meaning and up to three others, shuffled. Fewer when the list has fewer different meanings. */
export function choicesFor(words: Word[], index: number, rng: Rng = Math.random): string[] {
  const right = words[index].zh;
  const others = new Map(words.filter((w) => meaningKey(w.zh) !== meaningKey(right)).map((w) => [meaningKey(w.zh), w.zh]));
  return shuffle([right, ...shuffle([...others.values()], rng).slice(0, 3)], rng);
}

/** Accents and closing punctuation are not part of the spelling: "cafe" for "café", "how are you" for "How are you?". */
const loose = (text: string) => wordKey(text).normalize('NFD').replace(/\p{M}/gu, '').replace(/\s*[.!?]+$/, '').trim();

/** Every way of typing an entry that counts: "look (at)" also as "look at" and "look", "color/colour" also as either. */
export function accepted(en: string): string[] {
  const full = loose(en);
  const list = [full, full.replace(/[()[\]]/g, ''), full.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')];
  const sides = full.split(/\s*\/\s*/);
  if (sides.length > 1 && sides.every((x) => /^[^\s()]{3,}$/.test(x))) list.push(...sides);
  return [...new Set(list.map(loose).filter(Boolean))];
}

export type SpellResult = 'right' | 'wrong' | 'empty' | 'other';

/** `other` = a different word of this list with the same meaning. The question cannot tell them apart, so no mistake. */
export function checkSpelling(words: Word[], index: number, typed: string): SpellResult {
  const text = loose(typed);
  if (!text) return 'empty';
  if (accepted(words[index].en).includes(text)) return 'right';
  const zh = meaningKey(words[index].zh);
  return words.some((w, i) => i !== index && meaningKey(w.zh) === zh && accepted(w.en).includes(text)) ? 'other' : 'wrong';
}

export interface DiffPart {
  text: string;
  same: boolean;
}

/** Typed and right spelling side by side, split into matching and differing runs (longest common subsequence). */
export function spellingDiff(typed: string, en: string): { typed: DiffPart[]; answer: DiffPart[] } {
  const a = [...tidySpace(plain(typed))],
    b = [...tidySpace(plain(en))];
  const eq = (i: number, j: number) => a[i].toLowerCase() === b[j].toLowerCase();
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = eq(i, j) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const left: DiffPart[] = [],
    right: DiffPart[] = [];
  const add = (list: DiffPart[], text: string, same: boolean) => {
    const last = list[list.length - 1];
    if (last?.same === same) last.text += text;
    else list.push({ text, same });
  };
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && eq(i, j)) {
      add(left, a[i++], true);
      add(right, b[j++], true);
    } else if (j >= b.length || (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])) add(left, a[i++], false);
    else add(right, b[j++], false);
  }
  return { typed: left, answer: right };
}

/* ---------- Report ---------- */

/** The plain text pasted back into the chat. Lines without content are left out. */
export function reportText(parts: { title: string; name: string; score: string; missedLabel: string; missed: Word[] }): string {
  return [
    parts.title,
    cleanTitle(parts.name),
    parts.score,
    ...(parts.missed.length ? [parts.missedLabel, ...parts.missed.map((w) => `- ${w.en}（${w.zh}）`)] : []),
  ]
    .filter(Boolean)
    .join('\n');
}

/* ---------- Voice ---------- */

export interface VoiceInfo {
  name: string;
  lang: string;
  localService: boolean;
}

/** An English voice on this device, en-US first. Voices that send the text to a server are never used. */
export function pickVoice<T extends VoiceInfo>(voices: readonly T[]): T | null {
  const local = voices.filter((v) => v.localService && /^en\b|^en[-_]/i.test(v.lang));
  const us = local.filter((v) => /^en[-_]US/i.test(v.lang));
  // Apple lists joke voices ("Bad News", "Bells") as en-US, some of them before the real ones.
  const usual = (v: T) => /samantha|alex|ava|allison|aaron|nicky|google|microsoft|enhanced|premium/i.test(v.name);
  return us.find(usual) ?? us[0] ?? local.find(usual) ?? local[0] ?? null;
}

/* ---------- Records on this device ---------- */

export const RECORD_MAX = 10;
export interface VocabRecord extends VocabSet {
  id: string;
  /** Last time it was made, opened or practised; the list is in this order. */
  at: number;
  /** End of the last practice question, null when it was never practised. */
  practised: number | null;
  /** Right at the first try in the last full round. */
  firstTry: number | null;
  /** Indexes of the words missed most recently. */
  missed: number[];
  /** An unfinished full round. */
  progress: Session | null;
}

/** Newest first, at most RECORD_MAX; `record` replaces the one with the same id. */
export function putRecord(records: VocabRecord[], record: VocabRecord): VocabRecord[] {
  return [record, ...records.filter((r) => r.id !== record.id)].sort((a, b) => b.at - a.at).slice(0, RECORD_MAX);
}

export function newRecord(set: VocabSet, at: number): VocabRecord {
  return { ...set, id: setId(set), at, practised: null, firstTry: null, missed: [], progress: null };
}

/** The record after a question of a full round: the unfinished state, or the result once everything is done. */
export function recordRound(record: VocabRecord, session: Session, at: number): VocabRecord {
  const base = { ...record, at, practised: at };
  if (session.queue.length) return { ...base, progress: session.answered ? session : null };
  return { ...base, progress: null, firstTry: firstTryCount(session), missed: missedIndexes(session) };
}

/** …and after a round of missed words only: `indexes` maps the round back to the full list. */
export function recordDrill(record: VocabRecord, session: Session, indexes: number[], at: number): VocabRecord {
  const base = { ...record, at, practised: at };
  return session.queue.length ? base : { ...base, missed: missedIndexes(session).map((i) => indexes[i]) };
}

const isCount = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
const time = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

function readSession(raw: unknown, count: number): Session | null {
  const s = raw as Partial<Session> | null;
  if (!s || !Array.isArray(s.stage) || !Array.isArray(s.missed) || !Array.isArray(s.queue)) return null;
  if (s.stage.length !== count || s.missed.length !== count) return null;
  if (!s.stage.every((x) => isCount(x, 2)) || !s.missed.every((x) => typeof x === 'boolean') || !isCount(s.answered, 1e6)) return null;
  // Exactly the unfinished words, each once: anything else could never reach the end.
  const open = s.stage.flatMap((x, i) => (x < 2 ? [i] : []));
  const queue = [...s.queue].sort((a, b) => a - b);
  if (!open.length || queue.length !== open.length || !queue.every((x, i) => x === open[i])) return null;
  return { stage: s.stage, missed: s.missed, queue: s.queue, answered: s.answered };
}

/** Records from storage; broken ones are dropped. */
export function readRecords(raw: unknown): VocabRecord[] {
  if (!Array.isArray(raw)) return [];
  let out: VocabRecord[] = [];
  for (const item of raw as Partial<VocabRecord>[]) {
    if (!item || typeof item !== 'object' || !Array.isArray(item.words)) continue;
    const set = readSet(item.title, item.words.map((w) => [w?.en, w?.zh]));
    if (!set || set.words.length !== item.words.length) continue;
    const n = set.words.length;
    out = putRecord(out, {
      ...set,
      id: setId(set),
      at: time(item.at) ?? 0,
      practised: time(item.practised),
      firstTry: isCount(item.firstTry, n) ? item.firstTry : null,
      missed: Array.isArray(item.missed) ? [...new Set(item.missed)].filter((i) => isCount(i, n - 1)) : [],
      progress: readSession(item.progress, n),
    });
  }
  return out;
}
