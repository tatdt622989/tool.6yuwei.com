import { describe, expect, it } from 'vitest';
import { toBase64Url } from '../scratch-card/logic';
import i18n from './i18n';
import {
  LIMITS,
  buildPlan,
  checkDraft,
  completeSet,
  countSets,
  decodePlan,
  decodeReport,
  draftFromReport,
  draftIsEmpty,
  emptyDraft,
  emptyRow,
  encodePlan,
  encodeReport,
  exerciseLine,
  extendRest,
  formatDiff,
  freshLogs,
  freshProgress,
  nextExercise,
  nextExercises,
  nextSet,
  openHash,
  parsePlanText,
  planLink,
  planText,
  progressKey,
  readReps,
  readWeight,
  reportLink,
  reportText,
  restLeft,
  restoreDraft,
  restoreProgress,
  rowComplete,
  setsText,
  splitCells,
  totals,
  undoSet,
  type DraftRow,
  type Exercise,
  type Plan,
  type Report,
} from './logic';

const { text: s, samples } = i18n['zh-TW']!.client;
const PAGE = 'https://example.test/workout-link/';
const NOW = new Date(2026, 11, 23, 9, 0);

const squat: Exercise = { name: '深蹲', sets: 4, reps: 8, weight: 60, rest: 90 };
const press: Exercise = { name: '啞鈴臥推', sets: 3, reps: 10, weight: 17.5, rest: 60 };
const lunge: Exercise = { name: '徒手弓箭步', sets: 3, reps: 12, weight: null, rest: null };
const three = [squat, press, lunge];

const plan = (exercises: Exercise[] = three, title = '', note = ''): Plan => buildPlan(title, note, exercises, NOW);
const row = (values: Partial<DraftRow> = {}): DraftRow => ({ ...emptyRow(), name: '深蹲', sets: '4', reps: '8', weight: '60', rest: '90', ...values });
/** Name|sets|reps|weight|rest, with ? in front when the row waits for the coach. */
const show = (r: DraftRow): string => (r.pending ? '?' : '') + [r.name, r.sets, r.reps, r.weight, r.rest].join('|');
const read = (text: string): string[] => parsePlanText(text).rows.map(show);
const pack = (value: unknown): string => toBase64Url(new TextEncoder().encode(JSON.stringify(value)));

/** 深蹲 4x8 60kg: sets 3 and 4 at 65 kg, set 4 with 6 reps, all done. */
const squatReport = (): Report => ({
  title: '',
  exercises: [squat],
  logs: [
    [
      { done: true, reps: 8, weight: 60 },
      { done: true, reps: 8, weight: 60 },
      { done: true, reps: 8, weight: 65 },
      { done: true, reps: 6, weight: 65 },
    ],
  ],
});

describe('reading a pasted session', () => {
  it('reads the four lines of a mixed paste and keeps the unknown one for the coach', () => {
    const { rows, headers } = parsePlanText('深蹲 4x8 60kg 休90\n啞鈴臥推\t3\t10\t17.5\t60\n徒手弓箭步 3x12\n記得核心收緊');
    expect(rows.map(show)).toEqual(['深蹲|4|8|60|90', '啞鈴臥推|3|10|17.5|60', '徒手弓箭步|3|12||', '?記得核心收緊||||']);
    expect(rows[3].source).toBe('記得核心收緊');
    expect(headers).toBe(0);
  });

  it.each([
    ['深蹲　４ｘ８　６０ｋｇ　休９０', '深蹲|4|8|60|90'],
    ['深蹲 4×8 60 公斤 休息90秒', '深蹲|4|8|60|90'],
    ['深蹲 4*8 60.5KG rest 90s', '深蹲|4|8|60.5|90'],
    ['深蹲 4組8下 60kg 休1分30秒', '深蹲|4|8|60|90'],
    ['深蹲 8下x4組 60kg 休1:30', '深蹲|4|8|60|90'],
    ['深蹲 4 x 8 @60kg 休:90', '深蹲|4|8|60|90'],
    ['深蹲,4x8,60kg,休90', '深蹲|4|8|60|90'],
    ['深蹲60kg 4x8', '深蹲|4|8|60|'],
    ['1. 深蹲 4x8 60kg 休2分', '深蹲|4|8|60|120'],
    ['45度腿推 4x10 100kg', '45度腿推|4|10|100|'],
    ['伏地挺身 3x15 徒手 休60', '伏地挺身|3|15||60'],
  ])('reads %s', (line, expected) => {
    expect(read(line)).toEqual([expected]);
  });

  it.each([
    ['a rep range', '深蹲 4x8-12 60kg 休90', '?深蹲 4x8-12|||60|90'],
    ['seconds instead of reps', '平板撐 3x30秒', undefined],
    ['a bare number', '深蹲 4x8 60', '?深蹲|4|8||'],
    ['two weights', '深蹲 60kg 65kg 4x8', '?深蹲|4|8||'],
    ['pounds', '深蹲 4x8 60lb', '?深蹲|4|8||'],
    ['weight per side', '槓鈴 4x8 每邊20kg', '?槓鈴|4|8||'],
    ['a decimal set count', '深蹲 1.5x8 60kg', undefined],
    ['a third number', '深蹲 4x8x60kg', undefined],
    ['words after the numbers', '深蹲 4x8 60kg 休90 慢下', '?深蹲|4|8|60|90'],
    ['no name', '4x8 60kg', '?|4|8|60|'],
    ['a rest it cannot read', '硬舉 5x5 100kg 休3分半', '?硬舉|5|5|100|'],
  ])('leaves %s to the coach without making up a number', (_, line, expected) => {
    const { rows } = parsePlanText(line);
    expect(rows).toHaveLength(1);
    expect(rows[0].pending).toBe(true);
    expect(rows[0].source).toBe(line);
    if (expected) expect(show(rows[0])).toBe(expected);
    else expect([rows[0].sets, rows[0].reps]).toEqual(['', '']);
  });

  it('never drops a line that has something in it', () => {
    const lines = ['暖身 5 分鐘', '-----', '深蹲 4x8', '???', '\t\t', '', '收操'];
    expect(parsePlanText(lines.join('\r\n')).rows.map((r) => r.source)).toEqual(['暖身 5 分鐘', '-----', '深蹲 4x8', '???', '收操']);
    expect(parsePlanText(' \n\n\t')).toEqual({ rows: [], headers: 0 });
  });
});

describe('reading Excel cells', () => {
  it('splits quoted cells that hold a line break or quotes', () => {
    expect(splitCells('a\t"b\nc"\t"say ""hi"""\r\nd')).toEqual([['a', 'b c', 'say "hi"'], ['d']]);
    // Without a tab it is ordinary text, so a quote is only a quote.
    expect(splitCells('"a\nb"')).toEqual([['"a'], ['b"']]);
  });

  it('follows the header row for the column order', () => {
    const parsed = parsePlanText('編號\t動作\t次數\t組數\t重量(kg)\t休息(秒)\n1\t深蹲\t8\t4\t60\t90\n2\t"臥\n推"\t10\t3\t17.5\t');
    expect(parsed.headers).toBe(1);
    expect(parsed.rows.map(show)).toEqual(['深蹲|4|8|60|90', '臥 推|3|10|17.5|']);
  });

  it('does not convert a column in another unit', () => {
    const { rows } = parsePlanText('動作\t組數\t次數\t重量(lb)\t休息(分)\n深蹲\t4\t8\t135\t2');
    expect(rows.map(show)).toEqual(['?深蹲|4|8||']);
  });

  it('skips a column of row numbers', () => {
    expect(read('1\t深蹲\t4\t8\t60\t90\n2\t臥推\t3\t10\t40\t60')).toEqual(['深蹲|4|8|60|90', '臥推|3|10|40|60']);
  });

  it('reads chat style cells, full-width digits and body weight', () => {
    expect(read('深蹲\t4x8\t60kg\t休90')).toEqual(['深蹲|4|8|60|90']);
    expect(read('深蹲\t４\t８\t６０．５\t９０')).toEqual(['深蹲|4|8|60.5|90']);
    expect(read('徒手深蹲\t3\t15\t徒手\t休1分30秒')).toEqual(['徒手深蹲|3|15||90']);
  });

  it('marks a row with an unclear or extra cell', () => {
    expect(read('深蹲\t4\t8-12\t60\t90')).toEqual(['?深蹲|4||60|90']);
    expect(read('深蹲\t4\t8\t60\t90\t慢下')).toEqual(['?深蹲|4|8|60|90']);
    expect(read('深蹲\t4\t8\t六十\t90')).toEqual(['?深蹲|4|8||90']);
  });

  it('marks a row with an empty cell it needs', () => {
    expect(read('深蹲\t4\t\t60\t90')).toEqual(['?深蹲|4||60|90']);
    expect(read('動作\t次數\t重量\n深蹲\t8\t60')).toEqual(['?深蹲||8|60|']);
  });

  it('trusts no number when the columns look shifted', () => {
    expect(read('深蹲\t槓鈴\t4\t8\t60')).toEqual(['?深蹲||||']);
  });
});

describe('samples', () => {
  it('has two sessions that need no correction', () => {
    expect(samples.map((x) => x.title)).toEqual(['下肢基礎訓練', '上肢推拉訓練']);
    for (const sample of samples) {
      const { rows } = parsePlanText(sample.text);
      expect(rows).toHaveLength(sample.text.split('\n').length);
      expect(rows.length).toBeGreaterThanOrEqual(3);
      const { exercises, errors } = checkDraft(rows);
      expect(errors).toEqual([]);
      expect(exercises.map(exerciseLine).join('\n')).toBe(sample.text);
    }
  });
});

describe('checking the table', () => {
  const codes = (rows: DraftRow[]) => checkDraft(rows).errors.map((e) => e.code);

  it('turns the boxes into exercises', () => {
    const { rows } = parsePlanText('深蹲 4x8 60kg 休90\n啞鈴臥推\t3\t10\t17.5\t60\n徒手弓箭步 3x12');
    expect(checkDraft(rows)).toEqual({ exercises: three, errors: [] });
    expect(countSets(three)).toBe(10);
  });

  it('allows 20 exercises and 12 sets, not one more', () => {
    expect(LIMITS).toMatchObject({ exercises: 20, sets: 12, url: 8000 });
    expect(checkDraft(Array.from({ length: 20 }, () => row({ sets: '12' }))).exercises).toHaveLength(20);
    expect(checkDraft(Array.from({ length: 21 }, () => row()))).toEqual({ exercises: [], errors: [{ code: 'tooMany', row: -1 }] });
    expect(checkDraft([row(), row({ sets: '13' })])).toEqual({ exercises: [], errors: [{ code: 'setsMax', row: 1, field: 'sets' }] });
  });

  it('stops while a row waits for the coach, even when its boxes look fine', () => {
    expect(checkDraft([row(), row({ pending: true })])).toEqual({ exercises: [], errors: [{ code: 'pending', row: 1 }] });
    expect(codes([row({ pending: true, reps: '' })])).toEqual(['pending']);
    expect(codes([row({ pending: true, sets: '13' })])).toEqual(['pending', 'setsMax']);
    expect(codes([])).toEqual(['empty']);
  });

  it.each<[Partial<DraftRow>, string[]]>([
    [{ name: '  ' }, ['name']],
    [{ sets: '' }, ['sets']],
    [{ sets: '0' }, ['sets']],
    [{ sets: '2.5' }, ['sets']],
    [{ sets: '１２' }, []],
    [{ reps: '0' }, ['reps']],
    [{ reps: '999' }, []],
    [{ reps: '1000' }, ['reps']],
    [{ weight: '' }, []],
    [{ weight: '1000' }, []],
    [{ weight: '1000.01' }, ['weight']],
    [{ weight: '17.25' }, []],
    [{ weight: '17.255' }, ['weight']],
    [{ weight: '-5' }, ['weight']],
    [{ rest: '' }, []],
    [{ rest: '3600' }, []],
    [{ rest: '3601' }, ['rest']],
    [{ rest: '1.5' }, ['rest']],
    [{ name: '', sets: '', weight: 'x' }, ['name', 'sets', 'weight']],
  ])('checks %j', (values, expected) => {
    expect(codes([row(values)])).toEqual(expected);
    expect(rowComplete(row(values))).toBe(expected.length === 0);
  });

  it('reads the boxes the student edits', () => {
    expect([readWeight(''), readWeight('0'), readWeight('６２．５'), readWeight('1000')]).toEqual([null, null, 62.5, 1000]);
    expect([readWeight('abc'), readWeight('1001'), readWeight('60kg')]).toEqual([undefined, undefined, undefined]);
    expect([readReps('0'), readReps('6'), readReps('999')]).toEqual([0, 6, 999]);
    expect([readReps(''), readReps('1000'), readReps('6.5')]).toEqual([undefined, undefined, undefined]);
  });
});

describe('links', () => {
  const tricky: Exercise[] = [
    { name: '槓鈴「高背」深蹲（３秒下）＃１／A&B=C?', sets: 12, reps: 999, weight: 17.25, rest: 3600 },
    { name: '臥推 💪🏽 100%＋"停"', sets: 1, reps: 1, weight: 1000, rest: null },
  ];

  it('brings Chinese, full-width signs, emoji and decimals back unchanged', () => {
    const p = plan(tricky, '王教練　週三～下肢', '先暖身５分鐘；\n膝蓋朝腳尖。');
    const { url, length } = planLink(PAGE, p);
    expect(url).toMatch(/^https:\/\/example\.test\/workout-link\/\?openExternalBrowser=1#plan=[\w-]+$/);
    expect(length).toBeGreaterThanOrEqual(url.length);
    expect(openHash(new URL(url).hash)).toEqual({ kind: 'plan', plan: p });
    expect(p.day).toBe(20261223);
    expect(p.exercises).toEqual(tricky);
    expect(p.note).toContain('\n');
  });

  it('keeps every session detail behind the #', () => {
    const { url } = planLink(PAGE, plan(three, '下肢', '慢'));
    expect(url.split('#')[0]).toBe(`${PAGE}?openExternalBrowser=1`);
  });

  it('brings a report back with done, skipped and changed sets', () => {
    const report: Report = { title: '下肢＃１', exercises: three, logs: freshLogs(three) };
    report.logs[0][0] = { done: true, reps: 8, weight: 60 };
    report.logs[0][1] = { done: true, reps: 0, weight: 62.5 };
    report.logs[0][2] = { done: false, reps: 5, weight: 65 };
    report.logs[1][0] = { done: true, reps: 10, weight: null };
    report.logs[2][2] = { done: true, reps: 12, weight: 5 };
    const { url } = reportLink(PAGE, report);
    expect(url).toContain('?openExternalBrowser=1#report=');
    expect(openHash(new URL(url).hash)).toEqual({ kind: 'report', report });
  });

  it('survives half an emoji in the text', () => {
    const p = plan([{ ...squat, name: '深蹲\uD83D' }], 'a\uDCAA', 'b\uD83D');
    expect(decodePlan(encodePlan(p))).toMatchObject({ title: 'a', note: 'b' });
  });

  it('gives no link above 8,000 characters, and a whole one at the limit', () => {
    const at = (n: number) => planLink(PAGE, plan(three, '', 'a'.repeat(n)));
    let n = 5000;
    while (at(n + 1).length <= 8000) n += 1;
    const last = at(n);
    expect(last.length).toBeGreaterThan(7990);
    expect(last.url).toHaveLength(last.length);
    expect(openHash(new URL(last.url).hash).kind).toBe('plan');
    const over = at(n + 1);
    expect(over.url).toBe('');
    expect(over.length).toBeGreaterThan(8000);
  });

  it('accepts exactly 8,000 characters', () => {
    // A longer page address moves the total by one character at a time.
    const p = plan(three, '', 'a'.repeat(4000));
    const page = (extra: number) => PAGE + 'p'.repeat(extra);
    const room = 8000 - planLink(PAGE, p).length;
    expect(planLink(page(room), p).url).toHaveLength(8000);
    expect(planLink(page(room + 1), p)).toEqual({ url: '', length: 8001 });
  });

  it('only gives a plan link when the longest report about it fits too', () => {
    const long = (n: number) => plan(Array.from({ length: 20 }, () => ({ name: '深'.repeat(n), sets: 12, reps: 8, weight: 60, rest: 90 })));
    const longest = (p: Plan): Report => ({ title: '', exercises: p.exercises, logs: p.exercises.map((e) => Array.from({ length: e.sets }, () => ({ done: false, reps: 998, weight: 998.99 }))) });
    let blocked = 0;
    let allowed = 0;
    for (let n = 1; n <= 100; n++) {
      const p = long(n);
      if (planLink(PAGE, p).url) {
        allowed += 1;
        expect(reportLink(PAGE, longest(p)).url).not.toBe('');
      } else blocked += 1;
    }
    expect(allowed).toBeGreaterThan(5);
    expect(blocked).toBeGreaterThan(5);
  });

  it('refuses a damaged or cut link', () => {
    const payload = encodePlan(plan());
    const report = encodeReport(squatReport());
    expect(openHash('')).toEqual({ kind: 'none' });
    expect(openHash('#faq')).toEqual({ kind: 'none' });
    for (const hash of ['#plan=', '#report=', '#plan=%%%', `#plan=${payload.slice(0, -4)}`, `#report=${report.slice(0, -4)}`, `#report=${payload}`, `#plan=${report}`]) {
      expect(openHash(hash)).toEqual({ kind: 'invalid' });
    }
  });

  it('refuses values outside the limits', () => {
    const of = (exercise: unknown[], count = 1) => decodePlan(pack([1, 20261223, '', '', Array.from({ length: count }, () => exercise)]));
    expect(of(['深蹲', 12, 999, 1000, 3600], 20)).not.toBeNull();
    expect(of(['深蹲', 4, 8, 60, 90], 21)).toBeNull();
    expect(of(['深蹲', 4, 8, 60, 90], 0)).toBeNull();
    for (const bad of [['', 4, 8, 60, 90], [5, 4, 8, 60, 90], ['深蹲', 13, 8, 60, 90], ['深蹲', 0, 8, 60, 90], ['深蹲', 4, 0, 60, 90], ['深蹲', 4, 8, 1000.5, 90], ['深蹲', 4, 8, -1, 90], ['深蹲', 4, 8, 60, 3601], ['深蹲', 4, 8, '60', 90], ['深蹲', 4.5, 8, 60, 90]]) {
      expect(of(bad)).toBeNull();
    }
    expect(of(['深\n蹲\u0007', 4, 8, 60, 90])?.exercises[0].name).toBe('深 蹲');
    for (const session of [-1, 1.5, 'x', null]) expect(decodePlan(pack([1, 20261223, '', '', [['深蹲', 4, 8, 60, 90]], session]))).toBeNull();
    expect(decodePlan(pack([2, 20261223, '', '', [['深蹲', 4, 8, 60, 90]]]))).toBeNull();
    expect(decodeReport(pack([1, '', [['深蹲', 4, 8, 60, 90, ';;']]]))).toBeNull();
    expect(decodeReport(pack([1, '', [['深蹲', 4, 8, 60, 90, ';;;1001*8']]]))).toBeNull();
    expect(decodeReport(pack([1, '', [['深蹲', 4, 8, 60, 90, ';;;65*6']]]))?.logs[0][3]).toEqual({ done: true, reps: 6, weight: 65 });
  });
});

describe('saved progress', () => {
  it('uses one key per session', () => {
    const key = progressKey(plan());
    expect(progressKey(plan())).toBe(key);
    const others = [
      plan([squat]),
      plan([press, squat, lunge]),
      plan([{ ...squat, weight: 62.5 }, press, lunge]),
      plan(three, '下肢'),
      plan(three, '', '慢'),
      buildPlan('', '', three, new Date(2026, 11, 24)),
    ].map(progressKey);
    expect(new Set([key, ...others]).size).toBe(7);
  });

  it('brings ticks, edits, the open exercise and the rest back', () => {
    let p = completeSet(freshProgress(plan()), three, 0, 0, 1000);
    p.logs[0][2] = { done: false, reps: 6, weight: 65 };
    p = { ...p, current: 1 };
    expect(restoreProgress(JSON.parse(JSON.stringify(p)), plan())).toEqual(p);
  });

  it('starts over when the saved data does not fit', () => {
    const fresh = freshProgress(plan());
    const saved = completeSet(fresh, three, 0, 0, 1000);
    const broken = (change: (logs: unknown[][]) => void) => {
      const copy = JSON.parse(JSON.stringify(saved));
      change(copy.logs);
      return copy;
    };
    for (const raw of [null, undefined, 'x', {}, { logs: [] }, broken((l) => l[0].pop()), broken((l) => (l[0][0] = null)), broken((l) => (l[0][0] = { done: 1, reps: 8, weight: 60 })), broken((l) => (l[0][0] = { done: true, reps: 8, weight: 5000 }))]) {
      expect(restoreProgress(raw, plan())).toEqual(fresh);
    }
    expect(restoreProgress({ ...saved, current: 9, rest: { end: 'x' } }, plan())).toEqual({ ...saved, current: 0, rest: null });
  });
});

describe('training', () => {
  const now = 1_700_000_000_000;

  it('starts the rest from the clock when sets are left', () => {
    const fresh = freshProgress(plan());
    const p = completeSet(fresh, three, 0, 0, now);
    expect(p.logs[0].map((l) => l.done)).toEqual([true, false, false, false]);
    expect(p.logs[1].some((l) => l.done)).toBe(false);
    expect(p.rest).toEqual({ end: now + 90_000, exercise: 0, set: 0, rung: false });
    expect(fresh.logs[0][0].done).toBe(false);
  });

  it('has no rest after the last set or without a rest time', () => {
    let p = freshProgress(plan());
    for (const set of [0, 1, 2]) p = completeSet(p, three, 0, set, now);
    expect(p.rest?.set).toBe(2);
    p = completeSet(p, three, 0, 3, now);
    expect(p.rest).toBeNull();
    expect(nextSet(p.logs[0])).toBe(-1);
    expect(completeSet(p, three, 2, 0, now).rest).toBeNull();
  });

  it('keeps edited numbers when a set is ticked and unticked', () => {
    const p = freshProgress(plan());
    p.logs[0][0] = { done: false, reps: 6, weight: 65 };
    const done = completeSet(p, three, 0, 0, now);
    expect(done.logs[0][0]).toEqual({ done: true, reps: 6, weight: 65 });
    const undone = undoSet(done, 0, 0);
    expect(undone.logs[0][0]).toEqual({ done: false, reps: 6, weight: 65 });
    expect(undone.rest).toBeNull();
    const two = completeSet(done, three, 0, 1, now);
    expect(undoSet(two, 0, 0).rest).toEqual(two.rest);
  });

  it('finds the next open set and exercise', () => {
    const p = freshProgress(plan());
    p.logs[0][0].done = true;
    p.logs[0][2].done = true;
    expect(nextSet(p.logs[0])).toBe(1);
    expect(nextExercise(p.logs, 0)).toBe(1);
    expect(nextExercise(p.logs, 2)).toBe(0);
    p.logs[1].forEach((l) => (l.done = true));
    expect(nextExercise(p.logs, 0)).toBe(2);
    p.logs.flat().forEach((l) => (l.done = true));
    expect(nextExercise(p.logs, 0)).toBe(-1);
  });

  it('counts down from the end time however long the page slept', () => {
    const end = now + 90_000;
    expect([restLeft(end, now), restLeft(end, now + 60_000), restLeft(end, end), restLeft(end, end + 500_000)]).toEqual([90_000, 30_000, 0, 0]);
  });

  it('adds 30 seconds, from now when the rest is already over', () => {
    const rest = { end: now + 10_000, exercise: 0, set: 0, rung: false };
    expect(extendRest(rest, now)).toEqual({ ...rest, end: now + 40_000 });
    expect(extendRest({ ...rest, rung: true }, now + 60_000)).toEqual({ ...rest, end: now + 90_000 });
  });
});

describe('report', () => {
  it('adds up 1,920 kg planned and 1,870 kg done', () => {
    const r = squatReport();
    expect(totals(r.exercises, r.logs)).toEqual({ done: 4, sets: 4, planned: 1920, actual: 1870, diff: -50, unweighted: [] });
  });

  it('counts only finished sets and leaves body weight out', () => {
    const logs = freshLogs(three);
    logs[0][0].done = true;
    logs[1][0].done = true;
    logs[2].forEach((l) => (l.done = true));
    // 60×8 + 17.5×10 = 655; planned 1,920 + 17.5×10×3 = 2,445.
    expect(totals(three, logs)).toEqual({ done: 5, sets: 10, planned: 2445, actual: 655, diff: -1790, unweighted: ['徒手弓箭步'] });
  });

  it('names an exercise whose weight was cleared in a finished set', () => {
    const logs = freshLogs([squat]);
    logs[0][0] = { done: false, reps: 8, weight: null };
    expect(totals([squat], logs).unweighted).toEqual([]);
    logs[0][0].done = true;
    expect(totals([squat], logs)).toMatchObject({ actual: 0, unweighted: ['深蹲'] });
  });

  it('has no floating-point dust', () => {
    const e = { ...squat, sets: 3, reps: 1, weight: 0.1 };
    const logs = freshLogs([e]);
    logs[0].forEach((l) => (l.done = true));
    expect(totals([e], logs)).toMatchObject({ planned: 0.3, actual: 0.3, diff: 0 });
    expect([formatDiff(-50), formatDiff(0), formatDiff(1250.5)]).toEqual(['-50', '0', '+1,250.5']);
  });

  it('writes the text for the coach', () => {
    expect(reportText(squatReport(), s)).toBe(
      ['課表回報', '1. 深蹲 4/4 組：60kg 8、8 下，65kg 8、6 下', '完成 4/4 組', '預定總訓練量 1,920 kg', '實際總訓練量 1,870 kg（差 -50 kg）'].join('\n'),
    );
  });

  it('writes skipped and body-weight exercises', () => {
    const logs = freshLogs(three);
    logs[2][0].done = true;
    logs[2][2] = { done: true, reps: 10, weight: null };
    const text = reportText({ title: '下肢', exercises: three, logs }, s).split('\n');
    expect(text.slice(0, 5)).toEqual(['課表回報：下肢', '1. 深蹲 0/4 組', '2. 啞鈴臥推 0/3 組', '3. 徒手弓箭步 2/3 組：12、10 下', '完成 2/10 組']);
    expect(text.at(-1)).toBe('徒手或沒填重量的組不計入：徒手弓箭步');
    expect(setsText(logs[0], s)).toBe('');
  });

  it('writes the text for the student', () => {
    expect(planText(plan(), s)).toBe(['今天的課表', '1. 深蹲 4x8 60kg 休90', '2. 啞鈴臥推 3x10 17.5kg 休60', '3. 徒手弓箭步 3x12', '共 3 個動作、10 組'].join('\n'));
    const full = planText(plan([squat], '下肢', '慢慢來'), s).split('\n');
    expect([full[0], full.at(-1)]).toEqual(['課表：下肢', '教練提醒：慢慢來']);
  });
});

describe('next session', () => {
  it('fills in 深蹲 4x8 65kg 休90', () => {
    const draft = draftFromReport({ ...squatReport(), title: '下肢' }, NOW.getTime());
    expect(draft).toMatchObject({ text: '深蹲 4x8 65kg 休90', title: '下肢', note: '' });
    expect(draft.rows).toEqual([row({ weight: '65' })]);
    expect(checkDraft(draft.rows).exercises).toEqual([{ ...squat, weight: 65 }]);
    // The text box reads back as the same table.
    expect(read(draft.text)).toEqual(['深蹲|4|8|65|90']);
  });

  it('starts fresh when the same session is planned again on the same day, however often', () => {
    const first = plan(three, '下肢');
    const report: Report = { title: first.title, exercises: first.exercises, logs: freshLogs(three).map((r) => r.map((l) => ({ ...l, done: true }))) };
    const again = (now: number): Plan => {
      // Through storage, as after a reload of the coach's page.
      const draft = restoreDraft(JSON.parse(JSON.stringify(draftFromReport(report, now))));
      return buildPlan(draft.title, draft.note, checkDraft(draft.rows).exercises, NOW, draft.session);
    };
    const [second, third] = [again(NOW.getTime() + 1), again(NOW.getTime() + 2)];
    expect(second).toEqual({ ...first, session: NOW.getTime() + 1 });
    const links = [first, second, third].map((p) => planLink(PAGE, p).url);
    expect(new Set(links).size).toBe(3);
    expect(new Set([first, second, third].map(progressKey)).size).toBe(3);
    // Opening the same link again leads back to the same progress.
    const opened = openHash(new URL(links[1]).hash);
    expect(opened).toEqual({ kind: 'plan', plan: second });
    expect(opened.kind === 'plan' && progressKey(opened.plan)).toBe(progressKey(second));
    expect(again(NOW.getTime() + 1)).toEqual(second);
  });

  it('takes the last finished set, not the heaviest or an unfinished one', () => {
    const r = squatReport();
    r.logs[0][1].weight = 70;
    r.logs[0][2].weight = 62.5;
    r.logs[0][3] = { done: false, reps: 8, weight: 80 };
    expect(nextExercises(r)).toEqual([{ ...squat, weight: 62.5 }]);
  });

  it('keeps the planned weight when nothing was finished or no weight was noted', () => {
    const r = squatReport();
    r.logs[0].forEach((l) => (l.done = false));
    expect(nextExercises(r)).toEqual([squat]);
    r.logs[0][3] = { done: true, reps: 8, weight: null };
    expect(nextExercises(r)).toEqual([squat]);
    expect(nextExercises({ exercises: [lunge], logs: freshLogs([lunge]) })).toEqual([lunge]);
  });
});

describe('saved draft', () => {
  it('knows an empty one', () => {
    expect(draftIsEmpty(emptyDraft())).toBe(true);
    expect(draftIsEmpty({ ...emptyDraft(), text: ' \n' })).toBe(true);
    expect(draftIsEmpty({ ...emptyDraft(), note: '慢' })).toBe(false);
    expect(draftIsEmpty({ ...emptyDraft(), rows: [emptyRow()] })).toBe(false);
  });

  it('comes back as saved, and ignores anything broken', () => {
    const draft = { text: '深蹲', title: '下肢', note: '慢', rows: [row(), row({ pending: true, source: '深蹲' })], session: 1798000000000 };
    expect(restoreDraft(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
    expect(restoreDraft(null)).toEqual(emptyDraft());
    expect(restoreDraft({ text: 5, session: 'x', rows: [null, 'x', { name: '深蹲', sets: 4 }] })).toEqual({ ...emptyDraft(), rows: [{ ...emptyRow(), name: '深蹲' }] });
  });
});
