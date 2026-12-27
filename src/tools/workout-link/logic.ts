// Workout link: a coach pastes a session, the student opens the link and trains, the results go back.
// Everything travels in the URL fragment (after #), which browsers never send to a server
// (RFC 9110 §4.2.5, https://www.rfc-editor.org/rfc/rfc9110.html, checked 2026-12-23).
import { t } from '../../i18n/format';
import { formatNumber } from '../../lib/format';
import { cleanLine, cleanMessage, fromBase64Url, toBase64Url } from '../scratch-card/logic';

export const LIMITS = {
  exercises: 20,
  sets: 12,
  reps: 999,
  /** kg, up to two decimals. */
  weight: 1000,
  /** Seconds. */
  rest: 3600,
  /** Characters in a whole link. Our own cautious limit: LINE does not publish one. */
  url: 8000,
  /** Rows accepted from one paste, so a wrong clipboard does not flood the page. */
  pasteRows: 100,
} as const;

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  /** kg; null = body weight or not filled in. */
  weight: number | null;
  /** Seconds; null = no countdown. */
  rest: number | null;
}

export interface Plan {
  title: string;
  note: string;
  /** Local date the link was made, as 20261223. The same session sent on another day starts fresh. */
  day: number;
  /** When 用這次的重量排下一次 was pressed (ms), so an unchanged session still starts fresh. 0 = typed by the coach. */
  session: number;
  exercises: Exercise[];
}

export interface SetLog {
  done: boolean;
  reps: number;
  weight: number | null;
}

export interface Report {
  title: string;
  exercises: Exercise[];
  /** One list per exercise, one entry per planned set. */
  logs: SetLog[][];
}

/* ---------- Coach's table ---------- */

export type RowField = 'name' | 'sets' | 'reps' | 'weight' | 'rest';

/** One row of the table, exactly as typed. */
export interface DraftRow extends Record<RowField, string> {
  /** The pasted line, shown while the row is waiting for the coach. */
  source: string;
  /** Part of the line could not be read; the coach has to fill it in or delete it. */
  pending: boolean;
}

export const emptyRow = (): DraftRow => ({ name: '', sets: '', reps: '', weight: '', rest: '', source: '', pending: false });

/** Full-width ASCII and spaces → half-width. Keeps the length, so match positions still fit the original text. */
export function toHalf(text: string): string {
  return text.replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, ' ');
}

/** Drops control characters and broken surrogate halves, which would crash encodeURIComponent. */
const cleanText = (text: string): string => cleanLine(text.replace(/[\uD800-\uDFFF]/gu, ''), Infinity);

/** Splits pasted text into rows of cells. Excel wraps a cell in quotes when it contains a tab or a line break. */
export function splitCells(text: string): string[][] {
  const quoted = text.includes('\t');
  const rows: string[][] = [[]];
  const cell = /"((?:[^"]|"")*)"(?=[\t\r\n]|$)|[^\t\r\n]*/y;
  const plain = /[^\t\r\n]*/y;
  let at = 0;
  for (;;) {
    const re = quoted ? cell : plain;
    re.lastIndex = at;
    const m = re.exec(text)!;
    rows[rows.length - 1].push(m[1] === undefined ? m[0] : m[1].replace(/""/g, '"').replace(/\s*[\r\n]+\s*/g, ' '));
    at += m[0].length;
    if (at >= text.length) return rows;
    if (text[at] === '\t') at += 1;
    else {
      at += text.startsWith('\r\n', at) ? 2 : 1;
      rows.push([]);
    }
  }
}

const HEADERS: [RowField, RegExp][] = [
  ['name', /^(?:訓練)?(?:動作|項目)(?:名稱)?$|^名稱$|^exercise$/i],
  ['sets', /^組數?$|^sets?$/i],
  ['reps', /^(?:反覆)?次數?$|^下數$|^reps?$/i],
  ['weight', /^(?:重量|負重)(?:\s*(?:kg|公斤))?$|^公斤$|^kg$|^weight$/i],
  ['rest', /^(?:組間)?休息?(?:時間|秒數?)?$|^秒數$|^rest$/i],
];
const HEADER_UNITS: Partial<Record<RowField, RegExp>> = { weight: /^(?:kg|公斤)?$/i, rest: /^(?:秒|s|sec)?$/i };

/** A column whose unit we do not support (lb, minutes…) is kept but every value in it needs the coach. */
type Column = { field: RowField; unit: boolean } | 'skip' | null;
const ROW_NUMBER = /^(?:編號|序號|順序|項次|#|no\.?)$/i;

/** Column order from a header row such as 動作｜組數｜次數｜重量｜休息, or null when it is not a header. */
function readHeader(cells: string[]): Column[] | null {
  const columns = cells.map((cell): Column => {
    const [, label, unit = ''] = /^([^(]*)(?:\(([^)]*)\))?$/.exec(toHalf(cell).trim()) ?? [];
    if (ROW_NUMBER.test((label ?? '').trim())) return 'skip';
    const field = HEADERS.find(([, re]) => re.test((label ?? '').trim()))?.[0];
    return field ? { field, unit: HEADER_UNITS[field]?.test(unit.trim()) ?? true } : null;
  });
  const found = columns.flatMap((c) => (c && c !== 'skip' ? [c.field] : []));
  const unique = new Set(found).size === found.length;
  return unique && found.includes('name') && (found.includes('sets') || found.includes('reps')) ? columns : null;
}
const DEFAULT_COLUMNS: Column[] = (['name', 'sets', 'reps', 'weight', 'rest'] as const).map((field) => ({ field, unit: true }));

const NO_WEIGHT = /^(?:徒手|自體重|自重|無負重|體重|bw|bodyweight)$/i;
const REST_VALUE = String.raw`(?:(\d{1,2})\s*(?:分鐘|分|min)\s*(?:(\d{1,2})\s*秒)?|(\d{1,2}):(\d{2})|(\d{1,4})\s*(?:秒|sec|s)?)`;

const restSeconds = (m: (string | undefined)[]): string =>
  String(m[4] !== undefined ? Number(m[4]) : m[2] !== undefined ? Number(m[2]) * 60 + Number(m[3]) : Number(m[0]) * 60 + Number(m[1] ?? 0));

/** Reads one Excel cell; undefined = not a value we are sure about. */
function readCell(field: RowField, raw: string): string | undefined {
  const text = toHalf(raw).trim();
  if (field === 'name') return cleanText(raw);
  if (field === 'sets') return /^(\d{1,4})\s*(?:組|sets?)?$/i.exec(text)?.[1];
  if (field === 'reps') return /^(\d{1,4})\s*(?:下|次|reps?)?$/i.exec(text)?.[1];
  if (/^[-–—/]?$/.test(text)) return '';
  if (field === 'weight') return NO_WEIGHT.test(text) ? '' : /^@?\s*(\d{1,4}(?:\.\d+)?)\s*(?:kg|公斤|㎏)?$/i.exec(text)?.[1];
  const m = new RegExp(`^(?:組間)?(?:休息?)?\\s*:?\\s*${REST_VALUE}$`, 'i').exec(text);
  return m ? restSeconds(m.slice(1)) : undefined;
}

function readColumns(cells: string[], columns: Column[]): DraftRow {
  const row: DraftRow = { ...emptyRow(), source: cleanText(cells.join(' ')) };
  cells.forEach((cell, i) => {
    const column = columns[i];
    if (column === 'skip') return;
    const value = column && (column.unit || cell.trim() === '') ? readCell(column.field, cell) : undefined;
    if (value !== undefined && column) row[column.field] = value;
    else if (cell.trim() !== '') row.pending = true;
  });
  if (!row.name || !row.sets || !row.reps) row.pending = true;
  // Without a header the columns may be shifted, so the other numbers cannot be trusted either.
  if (columns === DEFAULT_COLUMNS && (!row.name || !row.sets)) return { ...emptyRow(), name: row.name, source: row.source, pending: true };
  return row;
}

interface Found {
  at: number;
  end: number;
  values: Partial<Record<RowField, string>>;
}

/** Every match of `re`, without the ones glued to a number or range in front ("8-12x3", "1.5x8"). */
function findAll(text: string, re: RegExp, read: (m: RegExpExecArray) => Found['values']): Found[] {
  const found: Found[] = [];
  for (const m of text.matchAll(re)) {
    const digitsAt = m.index + m[0].search(/\d/);
    if (/[\d.\-~–x×✕✖*+]$/i.test(text.slice(0, digitsAt))) continue;
    found.push({ at: m.index, end: m.index + m[0].length, values: read(m as RegExpExecArray) });
  }
  return found;
}

const TIMES = '[x×✕✖*]';
/** What must not follow a rep count: more digits, a range, seconds, a weight, or a third number. */
const REPS_END = String.raw`(?![\d.]|\s*(?:[-~–—至到]\s*\d|秒|s(?:ec)?\b|分|%|kg|公斤|㎏|組|${TIMES}))`;
const SETS_REPS = new RegExp(String.raw`(\d{1,4})\s*(?:組|sets?)?\s*${TIMES}\s*(\d{1,4})${REPS_END}(?:\s*(?:下|次|reps?\b))?`, 'gi');
const SETS_REPS_UNITS = /(\d{1,4})\s*組\s*(\d{1,4})\s*(?:下|次)(?!\d)/g;
const REPS_SETS_UNITS = new RegExp(String.raw`(\d{1,4})\s*(?:下|次)\s*${TIMES}?\s*(\d{1,4})\s*組(?!\d)`, 'gi');
const WEIGHT = /@?\s*(\d{1,4}(?:\.\d+)?)\s*(?:kg|公斤|㎏)(?![a-z])/gi;
const REST = new RegExp(String.raw`(?:組間)?\s*(?:休息?|rest)\s*:?\s*${REST_VALUE}(?![\d.:a-z]|\s*[-~–至到]\s*\d|\s*[分半])`, 'gi');
/** "每邊 20kg" is not the total weight, so it is left for the coach. */
const PER_SIDE = /(?:每邊|單邊|兩邊|每手|單手|左右|各)\s*$/;

function readLine(line: string): DraftRow {
  const source = cleanText(line);
  const half = toHalf(line);
  const row: DraftRow = { ...emptyRow(), source };
  const bullet = /^\s*(?:\d{1,2}[.、)](?!\d)|[•●・·*–\-]|[①-⑳])\s*/.exec(half)?.[0].length ?? 0;

  const volume = [
    ...findAll(half, SETS_REPS, (m) => ({ sets: m[1], reps: m[2] })),
    ...findAll(half, SETS_REPS_UNITS, (m) => ({ sets: m[1], reps: m[2] })),
    ...findAll(half, REPS_SETS_UNITS, (m) => ({ sets: m[2], reps: m[1] })),
  ];
  const weight = findAll(half, WEIGHT, (m) => ({ weight: m[1] }));
  const rest = findAll(half, REST, (m) => ({ rest: restSeconds(m.slice(1)) }));
  const found = [...volume, ...weight, ...rest].filter((f) => f.at >= bullet).sort((a, b) => a.at - b.at);

  // Two of the same kind ("60kg 65kg") cannot both be right: take neither.
  for (const kind of [volume, weight, rest]) {
    if (kind.length === 1) Object.assign(row, kind[0].values);
    else if (kind.length > 1) row.pending = true;
  }
  if (weight.length === 1 && PER_SIDE.test(half.slice(0, weight[0].at))) {
    row.weight = '';
    row.pending = true;
  }

  // Before the numbers is the name; anything left between or after them needs the coach.
  const nameEnd = found[0]?.at ?? line.length;
  row.name = cleanText(line.slice(bullet, nameEnd)).replace(/[\s,，、:：;；|｜/／\-–—]+$/, '');
  const left = found
    .map((f, i) => half.slice(f.end, Math.max(f.end, found[i + 1]?.at ?? half.length)))
    .join(' ')
    .split(/[\s,，、;；|/]+/)
    .filter((word) => word !== '' && !(weight.length === 0 && NO_WEIGHT.test(word)));
  if (left.length > 0 || volume.length !== 1 || !row.name) row.pending = true;
  return row;
}

export interface Parsed {
  rows: DraftRow[];
  /** Header rows (動作｜組數｜次數…) that were left out. */
  headers: number;
}

/** Pasted text or Excel cells → table rows. Lines it cannot read stay as pending rows; it never makes up a number. */
export function parsePlanText(text: string): Parsed {
  const rows: DraftRow[] = [];
  let headers = 0;
  let columns = DEFAULT_COLUMNS;
  for (const line of splitCells(text)) {
    // A column of row numbers in front: 1 [tab] 深蹲 [tab] 4 …
    const numbered = columns === DEFAULT_COLUMNS && line.length > 2 && /^\s*\d{1,2}\.?\s*$/.test(line[0]) && /[^\d.\s]/.test(line[1]);
    const cells = numbered ? line.slice(1) : line;
    if (cells.every((cell) => cleanText(cell) === '')) continue;
    const header = readHeader(cells.length > 1 ? cells : cells[0].trim().split(/\s+/));
    if (header) {
      headers += 1;
      if (cells.length > 1) columns = header;
      continue;
    }
    const filled = cells.filter((cell) => cell.trim() !== '');
    const table = cells.length > 1 && filled.length > 1 ? readColumns(cells, columns) : null;
    if (table && !table.pending) {
      rows.push(table);
      continue;
    }
    // "深蹲 [tab] 4x8 [tab] 60kg": cells written like a chat message.
    const chat = readLine(filled.join(' '));
    rows.push(table && chat.pending ? table : chat);
  }
  return { rows, headers };
}

export type DraftErrorCode = 'empty' | 'tooMany' | 'pending' | 'name' | 'sets' | 'setsMax' | 'reps' | 'weight' | 'rest';

export interface DraftError {
  code: DraftErrorCode;
  /** Row index; -1 when the error is about the whole table. */
  row: number;
  field?: RowField;
}

const integer = (text: string): number => (/^\d{1,9}$/.test(text) ? Number(text) : Number.NaN);

/** A weight box: '' and 0 = no weight (null), undefined = not a weight we accept. */
export function readWeight(raw: string): number | null | undefined {
  const text = toHalf(raw).trim();
  if (text === '') return null;
  if (!/^\d{1,4}(?:\.\d{1,2})?$/.test(text) || Number(text) > LIMITS.weight) return undefined;
  return Number(text) || null;
}

/** A reps box; 0 is allowed because a set can fail. undefined = not a rep count. */
export function readReps(raw: string): number | undefined {
  const n = integer(toHalf(raw).trim());
  return n <= LIMITS.reps ? n : undefined;
}

/** The first problem in one row, or the exercise it describes. */
function checkRow(row: DraftRow, index: number): { errors: DraftError[]; exercise: Exercise } {
  const errors: DraftError[] = [];
  const fail = (code: DraftErrorCode, field?: RowField) => void errors.push({ code, row: index, field });
  const name = cleanText(row.name);
  const sets = integer(toHalf(row.sets).trim());
  const reps = readReps(row.reps);
  const weight = readWeight(row.weight);
  const restText = toHalf(row.rest).trim();
  const rest = restText === '' ? 0 : integer(restText);
  if (!name) fail('name', 'name');
  if (sets > LIMITS.sets) fail('setsMax', 'sets');
  else if (!(sets >= 1)) fail('sets', 'sets');
  if (!reps) fail('reps', 'reps');
  if (weight === undefined) fail('weight', 'weight');
  if (!(rest <= LIMITS.rest)) fail('rest', 'rest');
  return { errors, exercise: { name, sets, reps: reps ?? 0, weight: weight ?? null, rest: rest || null } };
}

/** True when every box of the row holds a usable value. */
export const rowComplete = (row: DraftRow): boolean => checkRow(row, 0).errors.length === 0;

export function checkDraft(rows: DraftRow[]): { exercises: Exercise[]; errors: DraftError[] } {
  const errors: DraftError[] = [];
  if (rows.length === 0) errors.push({ code: 'empty', row: -1 });
  if (rows.length > LIMITS.exercises) errors.push({ code: 'tooMany', row: -1 });
  const exercises = rows.map((row, i) => {
    const checked = checkRow(row, i);
    // One message is enough for a row that still waits for the coach, unless it also breaks a limit.
    if (row.pending) errors.push({ code: 'pending', row: i }, ...checked.errors.filter((e) => e.code === 'setsMax'));
    else errors.push(...checked.errors);
    return checked.exercise;
  });
  return { exercises: errors.length ? [] : exercises, errors };
}

export const rowFromExercise = (e: Exercise): DraftRow => ({
  ...emptyRow(),
  name: e.name,
  sets: String(e.sets),
  reps: String(e.reps),
  weight: e.weight === null ? '' : String(e.weight),
  rest: e.rest === null ? '' : String(e.rest),
});

/** 「深蹲 4x8 60kg 休90」, the same shape the coach can paste. */
export function exerciseLine(e: Exercise): string {
  return [e.name, `${e.sets}x${e.reps}`, e.weight === null ? '' : `${e.weight}kg`, e.rest === null ? '' : `休${e.rest}`].filter(Boolean).join(' ');
}

export function buildPlan(title: string, note: string, exercises: Exercise[], now: Date, session = 0): Plan {
  return {
    title: cleanText(title),
    note: cleanMessage(note.replace(/[\uD800-\uDFFF]/gu, ''), Infinity, Infinity),
    day: now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate(),
    session,
    exercises,
  };
}

/* ---------- Links ---------- */

const VERSION = 1;
export const HASH = { plan: 'plan', report: 'report' } as const;

const encodeJson = (value: unknown): string => toBase64Url(new TextEncoder().encode(JSON.stringify(value)));

function decodeJson(payload: string): unknown {
  const bytes = fromBase64Url(payload);
  if (!bytes) return null;
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
}

const packExercise = (e: Exercise) => [e.name, e.sets, e.reps, e.weight ?? 0, e.rest ?? 0];

const isInt = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isWeight = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= LIMITS.weight && Number(v.toFixed(2)) === v;

function unpackExercise(raw: unknown): Exercise | null {
  if (!Array.isArray(raw)) return null;
  const [name, sets, reps, weight, rest] = raw as unknown[];
  if (typeof name !== 'string' || !cleanText(name)) return null;
  if (!isInt(sets, 1, LIMITS.sets) || !isInt(reps, 1, LIMITS.reps) || !isWeight(weight) || !isInt(rest, 0, LIMITS.rest)) return null;
  return { name: cleanText(name), sets, reps, weight: weight || null, rest: rest || null };
}

function unpackExercises(raw: unknown): Exercise[] | null {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > LIMITS.exercises) return null;
  const list = raw.map(unpackExercise);
  return list.every((e) => e !== null) ? list : null;
}

export const encodePlan = (plan: Plan): string =>
  encodeJson([VERSION, plan.day, plan.title, plan.note, plan.exercises.map(packExercise), ...(plan.session ? [plan.session] : [])]);

export function decodePlan(payload: string): Plan | null {
  const raw = decodeJson(payload);
  if (!Array.isArray(raw) || raw[0] !== VERSION) return null;
  const [, day, title, note, list, session = 0] = raw as unknown[];
  const exercises = unpackExercises(list);
  if (!exercises || !isInt(day, 0, 99999999) || !isInt(session, 0, Number.MAX_SAFE_INTEGER) || typeof title !== 'string' || typeof note !== 'string') return null;
  return { day, session, title: cleanText(title), note: cleanMessage(note, Infinity, Infinity), exercises };
}

/** "-" marks a set that was not done; "65*8" is written only when it differs from the plan. */
function packLog(e: Exercise, log: SetLog): string {
  const same = log.reps === e.reps && log.weight === e.weight;
  return (log.done ? '' : '-') + (same ? '' : `${log.weight ?? ''}*${log.reps}`);
}

function unpackLog(e: Exercise, raw: string): SetLog | null {
  const m = /^(-?)(?:(\d{1,4}(?:\.\d{1,2})?)?(\*)(\d{1,3}))?$/.exec(raw);
  if (!m) return null;
  const weight = m[3] ? (m[2] ? Number(m[2]) : null) : e.weight;
  if (weight !== null && !isWeight(weight)) return null;
  return { done: m[1] === '', reps: m[3] ? Number(m[4]) : e.reps, weight };
}

export const encodeReport = (r: Report): string =>
  encodeJson([VERSION, r.title, r.exercises.map((e, i) => [...packExercise(e), r.logs[i].map((log) => packLog(e, log)).join(';')])]);

export function decodeReport(payload: string): Report | null {
  const raw = decodeJson(payload);
  if (!Array.isArray(raw) || raw[0] !== VERSION) return null;
  const [, title, list] = raw as unknown[];
  const exercises = unpackExercises(list);
  if (!exercises || typeof title !== 'string') return null;
  const logs: SetLog[][] = [];
  for (const [i, e] of exercises.entries()) {
    const packed = (list as unknown[][])[i][5];
    const row = typeof packed === 'string' ? packed.split(';').map((entry) => unpackLog(e, entry)) : [];
    if (row.length !== e.sets || !row.every((log) => log !== null)) return null;
    logs.push(row);
  }
  return { title: cleanText(title), exercises, logs };
}

export type Opened = { kind: 'none' } | { kind: 'invalid' } | { kind: 'plan'; plan: Plan } | { kind: 'report'; report: Report };

/** What a page address asks for. */
export function openHash(hash: string): Opened {
  const m = /^#(plan|report)=(.*)$/.exec(hash);
  if (!m) return { kind: 'none' };
  if (m[1] === HASH.plan) {
    const plan = decodePlan(m[2]);
    return plan ? { kind: 'plan', plan } : { kind: 'invalid' };
  }
  const report = decodeReport(m[2]);
  return report ? { kind: 'report', report } : { kind: 'invalid' };
}

/**
 * `openExternalBrowser=1` asks LINE to open the page in the phone's own browser, where progress is kept
 * (https://developers.line.biz/en/docs/messaging-api/using-line-url-scheme/, checked 2026-12-23).
 */
const linkUrl = (page: string, kind: keyof typeof HASH, payload: string): string => `${page}?openExternalBrowser=1#${HASH[kind]}=${payload}`;

export interface Link {
  /** Empty when the link would be too long. */
  url: string;
  length: number;
}

const checkLength = (url: string, length = url.length): Link => ({ url: length > LIMITS.url ? '' : url, length });

/** `page` is the tool's address without query or fragment. */
export function planLink(page: string, plan: Plan): Link {
  const url = linkUrl(page, 'plan', encodePlan(plan));
  // The report repeats the exercises plus every set, so the longest one possible has to fit as well.
  const longest = plan.exercises.map((e) => Array.from({ length: e.sets }, (): SetLog => ({ done: false, reps: 999, weight: 999.99 })));
  const report = linkUrl(page, 'report', encodeReport({ title: plan.title, exercises: plan.exercises, logs: longest }));
  return checkLength(url, Math.max(url.length, report.length));
}

export const reportLink = (page: string, report: Report): Link => checkLength(linkUrl(page, 'report', encodeReport(report)));

/* ---------- Training ---------- */

export interface Rest {
  /** Timestamp (ms) the rest ends at. */
  end: number;
  exercise: number;
  set: number;
  /** The end was already announced. */
  rung: boolean;
}

export interface Progress {
  logs: SetLog[][];
  /** Exercise on screen. */
  current: number;
  rest: Rest | null;
}

export const freshLogs = (exercises: Exercise[]): SetLog[][] =>
  exercises.map((e) => Array.from({ length: e.sets }, () => ({ done: false, reps: e.reps, weight: e.weight })));

export const freshProgress = (plan: Plan): Progress => ({ logs: freshLogs(plan.exercises), current: 0, rest: null });

/** localStorage key for a plan (cyrb53 of its content), so two different links never share progress. */
export function progressKey(plan: Plan): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const ch of encodePlan(plan)) {
    const code = ch.charCodeAt(0);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `workout-link:${(4294967296 * (2097151 & b) + (a >>> 0)).toString(36)}`;
}

/** Saved progress read back; anything that does not fit the plan starts over. */
export function restoreProgress(raw: unknown, plan: Plan): Progress {
  const fresh = freshProgress(plan);
  const saved = raw as Partial<Progress> | null;
  if (!saved || typeof saved !== 'object' || !Array.isArray(saved.logs)) return fresh;
  const fits = plan.exercises.every((e, i) => {
    const row = saved.logs![i];
    return (
      Array.isArray(row) &&
      row.length === e.sets &&
      row.every((log) => log && typeof log.done === 'boolean' && isInt(log.reps, 0, LIMITS.reps) && (log.weight === null || isWeight(log.weight)))
    );
  });
  if (!fits) return fresh;
  const rest = saved.rest;
  const restOk = rest && Number.isFinite(rest.end) && isInt(rest.exercise, 0, plan.exercises.length - 1) && Number.isInteger(rest.set);
  return {
    logs: plan.exercises.map((_, i) => saved.logs![i].map(({ done, reps, weight }) => ({ done, reps, weight }))),
    current: isInt(saved.current, 0, plan.exercises.length - 1) ? saved.current : 0,
    rest: restOk ? { end: rest.end, exercise: rest.exercise, set: rest.set, rung: rest.rung === true } : null,
  };
}

/** The set the big button completes: the first one not done yet, or -1. */
export const nextSet = (logs: SetLog[]): number => logs.findIndex((log) => !log.done);

/** The next exercise with sets left, looking forward from `current` and then from the start; -1 when all is done. */
export function nextExercise(logs: SetLog[][], current: number): number {
  for (let i = 1; i <= logs.length; i++) {
    const at = (current + i) % logs.length;
    if (nextSet(logs[at]) !== -1) return at;
  }
  return -1;
}

/** Marks a set done. Rest starts when the exercise has a rest time and sets left. */
export function completeSet(p: Progress, exercises: Exercise[], exercise: number, set: number, now: number): Progress {
  const logs = p.logs.map((row, i) => (i === exercise ? row.map((log, j) => (j === set ? { ...log, done: true } : log)) : row));
  const seconds = exercises[exercise].rest;
  const rest = seconds && nextSet(logs[exercise]) !== -1 ? { end: now + seconds * 1000, exercise, set, rung: false } : null;
  return { ...p, logs, rest };
}

/** Takes the tick back, together with the rest it started. */
export function undoSet(p: Progress, exercise: number, set: number): Progress {
  const logs = p.logs.map((row, i) => (i === exercise ? row.map((log, j) => (j === set ? { ...log, done: false } : log)) : row));
  return { ...p, logs, rest: p.rest?.exercise === exercise && p.rest.set === set ? null : p.rest };
}

export const restLeft = (end: number, now: number): number => Math.max(0, end - now);

/** Adds time to a rest; one that is already over starts again from now. */
export const extendRest = (rest: Rest, now: number, seconds = 30): Rest => ({ ...rest, end: Math.max(rest.end, now) + seconds * 1000, rung: false });

export interface Totals {
  done: number;
  sets: number;
  /** kg, reps × weight over every set that has a weight. */
  planned: number;
  actual: number;
  diff: number;
  /** Exercises with sets left out of the totals because they have no weight. */
  unweighted: string[];
}

/** Weights have at most two decimals; adding whole hundredths avoids floating-point dust. */
const hundredths = (reps: number, weight: number | null): number => reps * Math.round((weight ?? 0) * 100);

export function totals(exercises: Exercise[], logs: SetLog[][]): Totals {
  const done = logs.flat().filter((log) => log.done);
  const planned = exercises.reduce((sum, e) => sum + e.sets * hundredths(e.reps, e.weight), 0);
  const actual = done.reduce((sum, log) => sum + hundredths(log.reps, log.weight), 0);
  return {
    done: done.length,
    sets: countSets(exercises),
    planned: planned / 100,
    actual: actual / 100,
    diff: (actual - planned) / 100,
    unweighted: exercises.filter((e, i) => e.weight === null || logs[i].some((log) => log.done && log.weight === null)).map((e) => e.name),
  };
}

export const countSets = (exercises: Exercise[]): number => exercises.reduce((sum, e) => sum + e.sets, 0);

/** The next session: same sets, reps and rest, with the weight of the last completed set. */
export function nextExercises({ exercises, logs }: Pick<Report, 'exercises' | 'logs'>): Exercise[] {
  return exercises.map((e, i) => ({ ...e, weight: logs[i].findLast((log) => log.done)?.weight ?? e.weight }));
}

/* ---------- Text for LINE ---------- */

export interface TextStrings {
  /** First line: {title} */
  planTitle: string;
  planUntitled: string;
  /** {n} exercises, {sets} sets. */
  planCount: string;
  /** {note} */
  planNote: string;
  /** {url} */
  planLink: string;
  reportTitle: string;
  reportUntitled: string;
  /** {name} {done} {sets} */
  reportExercise: string;
  /** {weight} {reps}: consecutive sets with one weight. */
  setsWeight: string;
  setsBody: string;
  repsJoin: string;
  setsJoin: string;
  /** {done} {sets} */
  reportDone: string;
  /** {n} */
  reportPlanned: string;
  /** {n} {diff} */
  reportActual: string;
  /** {names} */
  unweighted: string;
  namesJoin: string;
  /** {url} */
  reportLink: string;
}

export const formatDiff = (diff: number): string => (diff > 0 ? '+' : '') + formatNumber(diff);

export function planCountText(plan: Plan, s: TextStrings): string {
  return t(s.planCount, { n: plan.exercises.length, sets: countSets(plan.exercises) });
}

export function planText(plan: Plan, s: TextStrings): string {
  return [
    plan.title ? t(s.planTitle, { title: plan.title }) : s.planUntitled,
    ...plan.exercises.map((e, i) => `${i + 1}. ${exerciseLine(e)}`),
    planCountText(plan, s),
    ...(plan.note ? [t(s.planNote, { note: plan.note })] : []),
  ].join('\n');
}

/** 「60kg 8、8 下，65kg 8、6 下」: completed sets, grouped while the weight stays the same. */
export function setsText(logs: SetLog[], s: TextStrings): string {
  const groups: { weight: number | null; reps: number[] }[] = [];
  for (const log of logs.filter((l) => l.done)) {
    const last = groups[groups.length - 1];
    if (last && last.weight === log.weight) last.reps.push(log.reps);
    else groups.push({ weight: log.weight, reps: [log.reps] });
  }
  return groups.map((g) => t(g.weight === null ? s.setsBody : s.setsWeight, { weight: g.weight ?? '', reps: g.reps.join(s.repsJoin) })).join(s.setsJoin);
}

export function reportText(r: Report, s: TextStrings): string {
  const sum = totals(r.exercises, r.logs);
  return [
    r.title ? t(s.reportTitle, { title: r.title }) : s.reportUntitled,
    ...r.exercises.map((e, i) => {
      const head = t(s.reportExercise, { name: e.name, done: r.logs[i].filter((l) => l.done).length, sets: e.sets });
      const sets = setsText(r.logs[i], s);
      return `${i + 1}. ${head}${sets && `：${sets}`}`;
    }),
    t(s.reportDone, { done: sum.done, sets: sum.sets }),
    t(s.reportPlanned, { n: formatNumber(sum.planned) }),
    t(s.reportActual, { n: formatNumber(sum.actual), diff: formatDiff(sum.diff) }),
    ...(sum.unweighted.length ? [t(s.unweighted, { names: sum.unweighted.join(s.namesJoin) })] : []),
  ].join('\n');
}

/* ---------- Coach's saved draft ---------- */

export interface Draft {
  text: string;
  title: string;
  note: string;
  rows: DraftRow[];
  /** Goes into the link, see Plan.session. Saved with the draft, so editing or reloading keeps the same one. */
  session: number;
}

export const emptyDraft = (): Draft => ({ text: '', title: '', note: '', rows: [], session: 0 });

export const draftIsEmpty = (d: Draft): boolean => d.rows.length === 0 && !`${d.text}${d.title}${d.note}`.trim();

export function restoreDraft(raw: unknown): Draft {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const rows = Array.isArray(o.rows) ? o.rows.slice(0, LIMITS.pasteRows) : [];
  return {
    text: str(o.text),
    title: str(o.title),
    note: str(o.note),
    rows: rows
      .filter((r): r is Record<string, unknown> => r !== null && typeof r === 'object')
      .map((r) => ({
        name: str(r.name),
        sets: str(r.sets),
        reps: str(r.reps),
        weight: str(r.weight),
        rest: str(r.rest),
        source: str(r.source),
        pending: r.pending === true,
      })),
    session: isInt(o.session, 0, Number.MAX_SAFE_INTEGER) ? o.session : 0,
  };
}

/** `now` (ms) tells this session apart from the one just finished, even when nothing else changes. */
export function draftFromReport(report: Report, now: number): Draft {
  const exercises = nextExercises(report);
  return { text: exercises.map(exerciseLine).join('\n'), title: report.title, note: '', rows: exercises.map(rowFromExercise), session: now };
}
