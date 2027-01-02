import { describe, expect, it } from 'vitest';
import {
  addBonusPrize,
  ballLines,
  ballSchedule,
  blockedBy,
  carryLooks,
  checkSetup,
  CSV_BOM,
  csvCell,
  decodeResults,
  defaultPrize,
  drawWinners,
  eligible,
  encodeResults,
  estimateEm,
  findWins,
  fitNames,
  formatResults,
  FrameMonitor,
  globeBalls,
  isFinished,
  isLook,
  isSampled,
  keepLooks,
  LIMITS,
  LONG_FRAME_MS,
  lookOf,
  MAX_BALLS,
  MAX_BATCH_MS,
  MEASURE_MS,
  normalizeBallPrizes,
  normalizeDraft,
  normalizeSession,
  ownDraw,
  parsePrizeLine,
  parsePrizes,
  prizeKeys,
  progress,
  redrawSlot,
  remainingOf,
  resultsCsv,
  SHARE_LIMITS,
  sharedResults,
  shareUrl,
  spareCapacity,
  startSession,
  totalSlots,
  TUMBLE_MS,
  unbreakableParts,
  winnerNames,
  withLook,
  type RandomSource,
  type Session,
  isTopPrize,
  rollPlan,
  wallRows,
  WALL_GAP_EM,
  ownWins,
} from './logic';
import {
  decodeSnapshot,
  drawnOrder,
  fitsQr,
  isTicketList,
  lookupWins,
  prizeLabel,
  QR_MAX_BYTES,
  snapshotLabels,
  snapshotParts,
  snapshotWinners,
  TICKET_MAX,
  ticketKey,
  ticketRange,
  urlBytes,
  winnerCount,
} from './logic';
import { isLookupTicketList, ticketClash } from './logic';
import { lookupShare } from './logic';

/** Repeatable generator (mulberry32) so statistical tests cannot flake. */
function seeded(seed: number): RandomSource {
  let state = seed >>> 0;
  return (array) => {
    for (let i = 0; i < array.length; i++) {
      state = (state + 0x6d2b79f5) >>> 0;
      let z = state;
      z = Math.imul(z ^ (z >>> 15), z | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      array[i] = (z ^ (z >>> 14)) >>> 0;
    }
    return array;
  };
}

const PEOPLE = ['小明', '小美', '阿傑', '雅婷', '志豪', '怡君', '家豪', '淑芬'];
const PRIZES = parsePrizes('頭獎 現金一萬 x1\n二獎 氣炸鍋 x2\n普獎 禮券 x3');
const CSV_LABELS = { header: ['獎項', '序號', '姓名', '狀態'] as [string, string, string, string], won: '中獎', absent: '不在場' };

const fresh = (noRepeat = true) => startSession(PEOPLE, PRIZES, noRepeat);
const allWinners = (session: Session) => session.prizes.flatMap((prize) => prize.slots.map((slot) => slot.person));

/** Draws every prize from the last to the first, one winner at a time. */
function drawEverything(session: Session, random: RandomSource): Session {
  while (!isFinished(session)) {
    const result = drawWinners(session, defaultPrize(session), 1, random);
    if (result.slots.length === 0) break;
    session = result.session;
  }
  return session;
}

describe('parsePrizeLine', () => {
  it('reads a quantity written with x, ×, * and spaces', () => {
    expect(parsePrizeLine('頭獎 現金一萬 x1')).toEqual({ name: '頭獎 現金一萬', quantity: 1 });
    expect(parsePrizeLine('二獎 氣炸鍋 x 3')).toEqual({ name: '二獎 氣炸鍋', quantity: 3 });
    expect(parsePrizeLine('三獎 禮券×3')).toEqual({ name: '三獎 禮券', quantity: 3 });
    expect(parsePrizeLine('普獎 *12')).toEqual({ name: '普獎', quantity: 12 });
    expect(parsePrizeLine('Gift card X2')).toEqual({ name: 'Gift card', quantity: 2 });
  });

  it('reads full-width marks, digits and spaces', () => {
    expect(parsePrizeLine('加碼獎＊３')).toEqual({ name: '加碼獎', quantity: 3 });
    expect(parsePrizeLine('特別獎Ｘ３')).toEqual({ name: '特別獎', quantity: 3 });
    expect(parsePrizeLine('參加獎　ｘ　１０')).toEqual({ name: '參加獎', quantity: 10 });
  });

  it('accepts a counter word after the number', () => {
    expect(parsePrizeLine('3 等 ギフトカード x5名')).toEqual({ name: '3 等 ギフトカード', quantity: 5 });
    expect(parsePrizeLine('普獎 x 3 個')).toEqual({ name: '普獎', quantity: 3 });
  });

  it('gives one winner to a line without a quantity', () => {
    expect(parsePrizeLine('  頭獎 機票  ')).toEqual({ name: '頭獎 機票', quantity: 1 });
    expect(parsePrizeLine('現金 5000')).toEqual({ name: '現金 5000', quantity: 1 });
  });

  it('does not mistake a product name for a quantity', () => {
    expect(parsePrizeLine('Xbox 360')).toEqual({ name: 'Xbox 360', quantity: 1 });
    expect(parsePrizeLine('Xbox 360 x2')).toEqual({ name: 'Xbox 360', quantity: 2 });
    expect(parsePrizeLine('Gift box x2')).toEqual({ name: 'Gift box', quantity: 2 });
    expect(parsePrizeLine('現金5000x2')).toEqual({ name: '現金5000', quantity: 2 });
  });

  it('keeps a line that is only a quantity as a name', () => {
    expect(parsePrizeLine('x3')).toEqual({ name: 'x3', quantity: 1 });
  });

  it('keeps the quantity between 1 and the limit', () => {
    expect(parsePrizeLine('普獎 x0')?.quantity).toBe(1);
    expect(parsePrizeLine('普獎 x5000')?.quantity).toBe(LIMITS.quantity);
  });

  it('returns null for a blank line', () => {
    expect(parsePrizeLine('   ')).toBeNull();
  });
});

describe('parsePrizes', () => {
  it('reads one prize per line and skips blank lines', () => {
    expect(parsePrizes('頭獎 x1\r\n\r\n二獎 x2\n  \n三獎')).toEqual([
      { name: '頭獎', quantity: 1 },
      { name: '二獎', quantity: 2 },
      { name: '三獎', quantity: 1 },
    ]);
    expect(totalSlots(PRIZES)).toBe(6);
  });

  it('keeps every line, so a list over the limit can be reported', () => {
    const text = Array.from({ length: LIMITS.prizes + 20 }, (_, i) => `獎 ${i + 1}`).join('\n');
    expect(parsePrizes(text)).toHaveLength(LIMITS.prizes + 20);
  });
});

describe('checkSetup', () => {
  it('asks for participants, then for prizes', () => {
    expect(checkSetup(0, PRIZES, true)).toBe('noPeople');
    expect(checkSetup(0, [], true)).toBe('noPeople');
    expect(checkSetup(8, [], true)).toBe('noPrizes');
  });

  it('needs a person for every winner when nobody can win twice', () => {
    expect(checkSetup(5, PRIZES, true)).toBe('tooFewPeople');
    expect(checkSetup(6, PRIZES, true)).toBeNull();
    expect(checkSetup(5, PRIZES, false)).toBeNull();
  });

  it('caps the winners of all prizes together', () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ name: `獎 ${i}`, quantity: 999 }));
    expect(checkSetup(20_000, many, false)).toBe('tooManySlots');
  });

  it('refuses a prize list over the limit instead of leaving out the last prizes', () => {
    const list = (length: number) => parsePrizes(Array.from({ length }, (_, i) => `獎 ${i + 1}`).join('\n'));
    expect(checkSetup(500, list(LIMITS.prizes), true)).toBeNull();
    expect(checkSetup(500, list(LIMITS.prizes + 1), true)).toBe('tooManyPrizes');
  });
});

describe('startSession', () => {
  it('starts on the last prize, with nothing drawn', () => {
    const session = fresh();
    expect(session.current).toBe(2);
    expect(defaultPrize(session)).toBe(2);
    expect(progress(session)).toEqual({ done: 0, total: 6 });
    expect(session.prizes.every((prize) => prize.slots.length === 0 && !prize.bonus)).toBe(true);
    expect(isFinished(session)).toBe(false);
  });
});

describe('drawWinners', () => {
  it('never draws the same person twice when winners cannot repeat', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const session = drawEverything(fresh(), seeded(seed));
      const winners = allWinners(session);
      expect(isFinished(session)).toBe(true);
      expect(winners).toHaveLength(6);
      expect(new Set(winners).size).toBe(6);
    }
  });

  it('draws every remaining winner of a prize at once, all different', () => {
    const { session, slots } = drawWinners(fresh(), 2, 3, seeded(7));
    expect(slots).toEqual([0, 1, 2]);
    expect(new Set(session.prizes[2].slots.map((slot) => slot.person)).size).toBe(3);
    expect(remainingOf(session.prizes[2])).toBe(0);
    expect(defaultPrize(session)).toBe(1);
  });

  it('does not draw more than the prize has left', () => {
    const first = drawWinners(fresh(), 1, 1, seeded(3));
    const second = drawWinners(first.session, 1, 10, seeded(4));
    expect(second.slots).toEqual([1]);
    expect(drawWinners(second.session, 1, 1, seeded(5)).slots).toEqual([]);
  });

  it('stops when nobody is left to draw', () => {
    const session = startSession(['甲', '乙'], [{ name: '獎', quantity: 5 }], false);
    const result = drawWinners(session, 0, 5, seeded(1));
    expect(result.slots).toEqual([0, 1]);
    expect(eligible(result.session, 0)).toEqual([]);
    expect(drawWinners(result.session, 0, 1, seeded(2)).slots).toEqual([]);
  });

  it('leaves the session it was given untouched', () => {
    const session = fresh();
    const copy = structuredClone(session);
    drawWinners(session, 2, 3, seeded(9));
    expect(session).toEqual(copy);
  });

  it('lets a person win different prizes, but not one prize twice, when repeats are allowed', () => {
    const people = ['甲', '乙', '丙'];
    const prizes = [
      { name: 'A', quantity: 3 },
      { name: 'B', quantity: 3 },
    ];
    for (let seed = 1; seed <= 50; seed++) {
      const session = drawEverything(startSession(people, prizes, false), seeded(seed));
      for (const prize of session.prizes) expect(new Set(prize.slots.map((slot) => slot.person)).size).toBe(3);
    }
  });

  it('gives everyone the same chance', () => {
    const counts = new Array(PEOPLE.length).fill(0);
    const random = seeded(2026);
    const rounds = 16_000;
    const session = startSession(PEOPLE, [{ name: '獎', quantity: 1 }], true);
    for (let i = 0; i < rounds; i++) counts[drawWinners(session, 0, 1, random).session.prizes[0].slots[0].person]++;
    for (const count of counts) expect(Math.abs(count - rounds / PEOPLE.length)).toBeLessThan(200);
  });

  it('ignores a prize that does not exist', () => {
    const session = fresh();
    expect(drawWinners(session, 9, 1, seeded(1))).toEqual({ session, slots: [] });
  });
});

describe('redrawSlot', () => {
  it('replaces an absent winner with someone who has not won, and keeps them out for good', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const random = seeded(seed);
      const drawn = drawWinners(fresh(), 2, 3, random).session;
      const before = drawn.prizes[2].slots[1].person;
      const result = redrawSlot(drawn, 2, 1, random)!;
      const slot = result.session.prizes[2].slots[1];
      expect(result.absent).toBe(before);
      expect(slot.absent).toEqual([before]);
      expect(slot.person).not.toBe(before);
      expect(drawn.prizes[2].slots.map((s) => s.person)).not.toContain(slot.person);
      // The other slots are untouched and the absent person never comes back.
      expect(result.session.prizes[2].slots[0]).toEqual(drawn.prizes[2].slots[0]);
      const finished = drawEverything(result.session, random);
      expect(allWinners(finished)).not.toContain(before);
      expect(new Set(allWinners(finished)).size).toBe(6);
    }
  });

  it('remembers every absent winner of a slot in order', () => {
    const random = seeded(11);
    let session = drawWinners(fresh(), 0, 1, random).session;
    const first = session.prizes[0].slots[0].person;
    session = redrawSlot(session, 0, 0, random)!.session;
    const second = session.prizes[0].slots[0].person;
    session = redrawSlot(session, 0, 0, random)!.session;
    expect(session.prizes[0].slots[0].absent).toEqual([first, second]);
    expect(eligible(session, 0)).not.toContain(first);
    expect(eligible(session, 0)).not.toContain(second);
  });

  it('changes nothing when nobody is left to take the prize', () => {
    const session = drawEverything(startSession(['甲', '乙'], [{ name: '獎', quantity: 2 }], true), seeded(1));
    expect(redrawSlot(session, 0, 0, seeded(2))).toBeNull();
  });

  it('returns null for a slot that does not exist', () => {
    expect(redrawSlot(fresh(), 0, 0, seeded(1))).toBeNull();
    expect(redrawSlot(fresh(), 7, 0, seeded(1))).toBeNull();
  });

  it('keeps an absent person out even when repeats are allowed', () => {
    const random = seeded(5);
    let session = drawWinners(fresh(false), 2, 1, random).session;
    const absent = session.prizes[2].slots[0].person;
    session = redrawSlot(session, 2, 0, random)!.session;
    for (let prize = 0; prize < 3; prize++) expect(eligible(session, prize)).not.toContain(absent);
  });
});

describe('addBonusPrize', () => {
  it('adds the prize at the end, selects it and makes it the next to draw', () => {
    const finished = drawEverything(fresh(), seeded(21));
    expect(isFinished(finished)).toBe(true);
    const session = addBonusPrize(finished, '  總經理加碼  ', 2);
    expect(session.prizes).toHaveLength(4);
    expect(session.prizes[3]).toEqual({ name: '總經理加碼', quantity: 2, bonus: true, slots: [] });
    expect(session.current).toBe(3);
    expect(defaultPrize(session)).toBe(3);
    expect(isFinished(session)).toBe(false);
    expect(finished.prizes).toHaveLength(3);
  });

  it('draws the bonus prize from the people who have not won yet', () => {
    const random = seeded(33);
    const finished = drawEverything(fresh(), random);
    const earlier = allWinners(finished);
    const { session, slots } = drawWinners(addBonusPrize(finished, '加碼', 2), 3, 2, random);
    expect(slots).toEqual([0, 1]);
    for (const slot of session.prizes[3].slots) expect(earlier).not.toContain(slot.person);
  });

  it('cleans the quantity', () => {
    expect(addBonusPrize(fresh(), '加碼', 0).prizes[3].quantity).toBe(1);
    expect(addBonusPrize(fresh(), '加碼', 2.9).prizes[3].quantity).toBe(2);
    expect(addBonusPrize(fresh(), '加碼', NaN).prizes[3].quantity).toBe(1);
    expect(addBonusPrize(fresh(), '加碼', 5000).prizes[3].quantity).toBe(LIMITS.quantity);
  });
});

describe('spareCapacity', () => {
  it('counts the people a new prize could still go to', () => {
    // 8 people, 6 winners to draw: 2 are spare.
    expect(spareCapacity(fresh())).toBe(2);
    const finished = drawEverything(fresh(), seeded(4));
    expect(spareCapacity(finished)).toBe(2);
    expect(spareCapacity(addBonusPrize(finished, '加碼', 2))).toBe(0);
  });

  it('loses a place for every absent winner', () => {
    const random = seeded(8);
    const drawn = drawWinners(fresh(), 2, 1, random).session;
    expect(spareCapacity(redrawSlot(drawn, 2, 0, random)!.session)).toBe(1);
  });

  it('is everyone who is not absent when repeats are allowed', () => {
    const random = seeded(8);
    const drawn = drawWinners(fresh(false), 2, 3, random).session;
    expect(spareCapacity(drawn)).toBe(8);
    expect(spareCapacity(redrawSlot(drawn, 2, 0, random)!.session)).toBe(7);
  });
});

describe('results', () => {
  const session: Session = {
    participants: ['小明', '小美', '阿傑', '=SUM(A1)', '王, "大" 明'],
    prizes: [
      { name: '頭獎 現金一萬', quantity: 1, bonus: false, slots: [{ person: 1, absent: [0] }] },
      { name: '二獎', quantity: 2, bonus: false, slots: [{ person: 3, absent: [] }, { person: 4, absent: [] }] },
      { name: '加碼', quantity: 1, bonus: true, slots: [] },
    ],
    noRepeat: true,
    batch: 'one',
    current: 2,
  };

  it('formats one line per prize with the current winners', () => {
    expect(formatResults(session)).toBe('頭獎 現金一萬：小美\n二獎：=SUM(A1)、王, "大" 明\n加碼：尚未抽出');
  });

  it('formats with a caller-supplied line', () => {
    const text = formatResults(session, (prize, names) => `${prize.name} (${names.length}): ${names.join(', ')}`);
    expect(text.split('\n')[0]).toBe('頭獎 現金一萬 (1): 小美');
  });

  it('exports a CSV with a byte order mark, absent winners and CRLF line ends', () => {
    const csv = resultsCsv(session, CSV_LABELS);
    expect(csv.startsWith(CSV_BOM)).toBe(true);
    expect(csv.slice(1).split('\r\n')).toEqual([
      '獎項,序號,姓名,狀態',
      '頭獎 現金一萬,1,小明,不在場',
      '頭獎 現金一萬,1,小美,中獎',
      "二獎,1,'=SUM(A1),中獎",
      '二獎,2,"王, ""大"" 明",中獎',
      '',
    ]);
  });

  it('quotes cells and defuses formulas', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('line\nbreak')).toBe('"line\nbreak"');
    expect(csvCell('+886 912')).toBe("'+886 912");
    expect(csvCell('@home')).toBe("'@home");
    expect(csvCell(-3)).toBe('-3');
    expect(csvCell('普通')).toBe('普通');
  });
});

describe('normalizeSession', () => {
  it('round-trips a draw through JSON at every stage', () => {
    const random = seeded(77);
    let session = fresh();
    expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
    session = drawWinners(session, 2, 3, random).session;
    session = redrawSlot(session, 2, 0, random)!.session;
    session = addBonusPrize({ ...session, batch: 'all' }, '加碼', 1);
    session = drawWinners(session, 3, 1, random).session;
    expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
    const finished = drawEverything(session, random);
    expect(normalizeSession(JSON.parse(JSON.stringify(finished)))).toEqual(finished);
  });

  it('round-trips a draw where winners can repeat', () => {
    const session = drawEverything(fresh(false), seeded(12));
    expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
  });

  it('reads back a saved draw where someone with another prize was absent', () => {
    // As earlier versions stored it: 小明 (0) holds 三獎 and was not there to collect 頭獎.
    const saved = `{"participants":["小明","小美","阿宏"],"prizes":[
      {"name":"頭獎","quantity":1,"bonus":false,"slots":[{"person":1,"absent":[0]}]},
      {"name":"三獎","quantity":2,"bonus":false,"slots":[{"person":0,"absent":[]},{"person":2,"absent":[]}]}],
      "noRepeat":false,"batch":"one","current":0}`;
    const session = normalizeSession(JSON.parse(saved))!;
    expect(session.prizes.map((prize) => winnerNames(session, prize))).toEqual([['小美'], ['小明', '阿宏']]);
    // The same person absent for two prizes.
    const twice = JSON.parse(saved);
    twice.prizes[1].slots[0] = { person: 1, absent: [0] };
    expect(normalizeSession(twice)).toEqual(twice);
    // With no-repeat on, neither can happen.
    expect(normalizeSession({ ...JSON.parse(saved), noRepeat: true })).toBeNull();
    expect(normalizeSession({ ...twice, noRepeat: true })).toBeNull();
  });

  it('round-trips any mix of draws and redraws, with and without repeat winners', () => {
    const people = Array.from({ length: 20 }, (_, i) => `P${i}`);
    for (const noRepeat of [true, false]) {
      for (let seed = 1; seed <= 200; seed++) {
        const random = seeded(seed);
        let session = drawEverything(startSession(people, parsePrizes('頭獎 x1\n二獎 x3\n三獎 x10'), noRepeat), random);
        for (const [prize, slot] of [[0, 0], [1, 1], [2, 4], [0, 0], [2, 4]]) session = redrawSlot(session, prize, slot, random)?.session ?? session;
        expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
      }
    }
  });

  it('never lets bonus prizes grow a draw past what can be read back', () => {
    const people = Array.from({ length: 10_000 }, (_, i) => `P${i}`);
    let session = startSession(people, Array.from({ length: 10 }, () => ({ name: '獎', quantity: 999 })), false);
    expect(spareCapacity(session)).toBe(10);
    session = addBonusPrize(session, '加碼', spareCapacity(session));
    expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
    expect(spareCapacity(session)).toBe(0);
  });

  it('rejects anything that is not a draw', () => {
    expect(normalizeSession(null)).toBeNull();
    expect(normalizeSession('x')).toBeNull();
    expect(normalizeSession({})).toBeNull();
    expect(normalizeSession({ ...fresh(), participants: [] })).toBeNull();
    expect(normalizeSession({ ...fresh(), participants: ['小明', 3] })).toBeNull();
    expect(normalizeSession({ ...fresh(), prizes: [] })).toBeNull();
    expect(normalizeSession({ ...fresh(), prizes: [{ name: '', quantity: 1, slots: [] }] })).toBeNull();
    expect(normalizeSession({ ...fresh(), prizes: [{ name: '獎', quantity: 0, slots: [] }] })).toBeNull();
  });

  it('rejects impossible winners', () => {
    const base = fresh();
    const withSlots = (slots: unknown) => ({ ...base, prizes: [{ name: '獎', quantity: 2, bonus: false, slots }] });
    expect(normalizeSession(withSlots([{ person: 99, absent: [] }]))).toBeNull();
    expect(normalizeSession(withSlots([{ person: 0, absent: [] }, { person: 0, absent: [] }]))).toBeNull();
    expect(normalizeSession(withSlots([{ person: 0, absent: [] }, { person: 1, absent: [] }, { person: 2, absent: [] }]))).toBeNull();
    expect(normalizeSession(withSlots([{ person: 0, absent: [1] }, { person: 1, absent: [] }]))).toBeNull();
    expect(normalizeSession(withSlots([{ person: 0, absent: 'x' }]))).toBeNull();
    expect(normalizeSession(withSlots([{ person: 0, absent: [1] }]))).not.toBeNull();
  });

  it('rejects a repeat winner only when repeats are not allowed', () => {
    const prizes = [
      { name: 'A', quantity: 1, bonus: false, slots: [{ person: 0, absent: [] }] },
      { name: 'B', quantity: 1, bonus: false, slots: [{ person: 0, absent: [] }] },
    ];
    expect(normalizeSession({ ...fresh(), prizes, noRepeat: true })).toBeNull();
    expect(normalizeSession({ ...fresh(), prizes, noRepeat: false })).not.toBeNull();
  });

  it('repairs the options it can', () => {
    const session = normalizeSession({ ...fresh(), batch: 'weird', current: 42 })!;
    expect(session.batch).toBe('one');
    expect(session.current).toBe(2);
  });
});

describe('ownDraw: what a new draw would delete from this device', () => {
  const empty = normalizeDraft(null);

  it('is nothing on a device that never had a draw, whatever its boxes say', () => {
    expect(ownDraw(empty, null)).toBeNull();
    expect(ownDraw({ people: ' \n', prizes: '\n', noRepeat: false, dedupe: false }, null)).toBeNull();
  });

  it('is a list as soon as names or prizes are filled in, and while nobody has won yet', () => {
    expect(ownDraw({ ...empty, people: '小明' }, null)).toBe('list');
    expect(ownDraw({ ...empty, prizes: '頭獎' }, null)).toBe('list');
    expect(ownDraw(empty, fresh())).toBe('list');
  });

  it('is results from the first winner on', () => {
    expect(ownDraw(empty, drawWinners(fresh(), 0, 1, seeded(1)).session)).toBe('results');
    expect(ownDraw({ ...empty, people: '小明' }, drawEverything(fresh(), seeded(2)))).toBe('results');
  });
});

describe('normalizeDraft', () => {
  it('keeps what was typed and defaults the options to on', () => {
    expect(normalizeDraft(null)).toEqual({ people: '', prizes: '', noRepeat: true, dedupe: true });
    const draft = { people: '小明\n小美', prizes: '頭獎 x1', noRepeat: false, dedupe: false };
    expect(normalizeDraft(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
    expect(normalizeDraft({ people: 5, prizes: null })).toEqual({ people: '', prizes: '', noRepeat: true, dedupe: true });
  });
});

describe('fitNames', () => {
  const options = { gap: 14, padX: 24, extraY: 60, max: 198, min: 14 };

  it('shows one short name at the largest size', () => {
    expect(fitNames(1, 3, 1300, 460, options)).toEqual({ columns: 1, lines: 1, size: 198 });
  });

  it('keeps a long name on one line while that costs little size', () => {
    const fit = fitNames(1, 7, 1300, 460, options);
    expect(fit).toEqual({ columns: 1, lines: 1, size: 171 });
  });

  it('wraps a very long name when that makes the type much larger', () => {
    const fit = fitNames(1, 20, 1300, 460, options);
    expect(fit.columns).toBe(1);
    expect(fit.lines).toBe(2);
    // Two lines of ten characters fit the width, and both lines fit the height.
    expect(fit.size * 10).toBeLessThanOrEqual(1300 - 24);
    expect(fit.size * 2 * 1.15 + 60).toBeLessThanOrEqual(460);
    expect(fit.size).toBeGreaterThan(90);
  });

  it('fits ten names inside the area', () => {
    const fit = fitNames(10, 3, 1300, 460, options);
    const rows = Math.ceil(10 / fit.columns);
    const cardWidth = (1300 - (fit.columns - 1) * 14) / fit.columns;
    expect(fit.size * 3).toBeLessThanOrEqual(cardWidth - 24);
    expect(rows * (fit.size * fit.lines * 1.15 + 60) + (rows - 1) * 14).toBeLessThanOrEqual(460);
    expect(fit.size).toBeGreaterThan(40);
  });

  it('wraps a long name on a narrow page that can grow', () => {
    const fit = fitNames(1, 20, 330, Infinity, { ...options, max: 64 });
    expect(fit.lines).toBeGreaterThan(1);
    expect(fit.size).toBeGreaterThanOrEqual(24);
  });

  it('keeps rows short and even when the page can grow', () => {
    expect(fitNames(10, 3, 720, Infinity, { gap: 10, padX: 18, extraY: 40, max: 32, min: 14 })).toEqual({ columns: 5, lines: 1, size: 32 });
    expect(fitNames(10, 3, 330, Infinity, { gap: 10, padX: 18, extraY: 40, max: 32, min: 14 }).columns).toBe(2);
  });

  it('does not wrap names for a small gain in size', () => {
    // Five three-character names on an upright phone: three across on one line each, not five columns of stacked characters.
    const fit = fitNames(5, 3, 359, 200, { gap: 12, padX: 24, extraY: 60, max: 170, min: 14 });
    expect(fit.lines).toBe(1);
    expect(fit.columns).toBe(3);
  });

  it('does not wrap a name into lines narrower than its longest word', () => {
    // 「Maximilian Rodriguez」: about 10.5em wide, longest word about 5.5em.
    const loose = fitNames(10, 10.5, 1325, 430, { ...options, max: 198 });
    const fit = fitNames(10, 10.5, 1325, 430, { ...options, max: 198, wordEm: 5.5 });
    const cardWidth = (1325 - (fit.columns - 1) * 14) / fit.columns - 24;
    expect(fit.lines === 1 || fit.size * 5.5 <= cardWidth).toBe(true);
    expect(fit.size).toBeLessThanOrEqual(loose.size);
  });

  it('never goes below the smallest size', () => {
    expect(fitNames(200, 12, 300, 200, options).size).toBe(14);
  });
});

describe('unbreakableParts', () => {
  it('keeps Latin words whole and lets CJK break anywhere', () => {
    expect(unbreakableParts('Maximilian Rodriguez')).toEqual(['Maximilian', 'Rodriguez']);
    expect(unbreakableParts('王小明')).toEqual(['王', '小', '明']);
    expect(unbreakableParts('業務部 Amy王 A123')).toEqual(['業', '務', '部', 'Amy', '王', 'A123']);
    expect(unbreakableParts('  ')).toEqual([]);
  });
});

describe('estimateEm', () => {
  it('counts CJK and full-width characters as one em and Latin letters as less', () => {
    expect(estimateEm('王小明')).toBe(3);
    expect(estimateEm('ＡＢ')).toBe(2);
    expect(estimateEm('Alex')).toBeCloseTo(2.48);
    expect(estimateEm('さとう')).toBe(3);
  });
});

describe('share link', () => {
  const PAGE = 'https://tool.6yuwei.com/prize-draw/';
  const hashOf = (url: string | null) => url!.slice(url!.indexOf('#'));
  const encode = (data: unknown) => `#won=${Buffer.from(JSON.stringify(data)).toString('base64url')}`;

  it('round-trips the prizes, the winners and what is still to draw', () => {
    let session = drawWinners(fresh(), 2, 3, seeded(1)).session;
    session = drawWinners(session, 1, 1, seeded(2)).session;
    const result = decodeResults(hashOf(shareUrl(PAGE, session)));
    expect(result).toEqual({ status: 'ok', prizes: sharedResults(session) });
    expect(sharedResults(session).map((prize) => [prize.left, prize.winners.length])).toEqual([[1, 0], [1, 1], [0, 3]]);
  });

  it('carries winners only: nobody else on the list, and nobody who was absent', () => {
    const drawn = drawWinners(fresh(), 0, 1, seeded(3)).session;
    const { session, absent } = redrawSlot(drawn, 0, 0, seeded(4))!;
    const text = Buffer.from(hashOf(shareUrl(PAGE, session)).slice('#won='.length), 'base64url').toString();
    const winner = session.prizes[0].slots[0].person;
    expect(absent).not.toBe(winner);
    expect(PEOPLE.filter((name) => text.includes(name))).toEqual([PEOPLE[winner]]);
  });

  it('drops the query string and any old fragment', () => {
    const session = drawWinners(fresh(), 0, 1, seeded(5)).session;
    const clean = shareUrl(PAGE, session);
    expect(shareUrl(`${PAGE}?utm_source=chatgpt.com#faq`, session)).toBe(clean);
    expect(clean).toMatch(/^https:\/\/tool\.6yuwei\.com\/prize-draw\/#won=[\w-]+$/);
  });

  it('fits 240 winners with three-character names, and returns null when a link would be too long', () => {
    const draw = (count: number) => {
      const people = Array.from({ length: count }, (_, i) => `王${String.fromCodePoint(0x4e00 + i)}明`);
      return drawWinners(startSession(people, [{ name: '普獎 禮券', quantity: count }], true), 0, count, seeded(6)).session;
    };
    expect(hashOf(shareUrl(PAGE, draw(240))).length).toBeLessThanOrEqual(SHARE_LIMITS.fragment + 1);
    expect(shareUrl(PAGE, draw(600))).toBeNull();
  });

  it('ignores other fragments and rejects broken ones', () => {
    expect(decodeResults('')).toEqual({ status: 'none' });
    expect(decodeResults('#faq')).toEqual({ status: 'none' });
    const bad = [
      '#won=',
      '#won=%%%',
      '#won=abcd',
      `#won=${'A'.repeat(SHARE_LIMITS.fragment)}`,
      encode(null),
      encode({ v: 2, p: [['頭獎', 0, '小明']] }),
      encode({ v: 1, p: '頭獎' }),
      encode({ v: 1, p: [] }),
      encode({ v: 1, p: [['頭獎', 1]] }),
      encode({ v: 1, p: [['', 0, '小明']] }),
      encode({ v: 1, p: [['頭獎', -1, '小明']] }),
      encode({ v: 1, p: [['頭獎', 0, 7]] }),
      encode({ v: 1, p: [['頭獎', 0, ' ']] }),
    ];
    for (const hash of bad) expect(decodeResults(hash), hash.slice(0, 40)).toEqual({ status: 'invalid' });
    expect(`#${encodeResults([{ name: '頭獎', left: 0, winners: ['小明'] }])}`).toBe(encode({ v: 1, p: [['頭獎', 0, '小明']] }));
  });

  it('finds a name by part of it, ignoring spaces, case and full-width letters', () => {
    const prizes = [
      { name: '頭獎', left: 0, winners: ['業務部 王小明'] },
      { name: '普獎', left: 0, winners: ['Amy Chen', '王小美'] },
    ];
    expect(findWins(prizes, '王小明')).toEqual([{ name: '業務部 王小明', prize: '頭獎' }]);
    expect(findWins(prizes, 'ＡＭＹchen')).toEqual([{ name: 'Amy Chen', prize: '普獎' }]);
    expect(findWins(prizes, '王').map((win) => win.prize)).toEqual(['頭獎', '普獎']);
    expect(findWins(prizes, '李大同')).toEqual([]);
    expect(findWins(prizes, '  ')).toEqual([]);
  });
});

describe('ticket range', () => {
  it('fills 1 to 300 as 300 entries in order', () => {
    const range = ticketRange(1, 300);
    if (!range.ok) throw new Error(range.error);
    expect(range.tickets).toHaveLength(300);
    expect(range.tickets[0]).toBe('1');
    expect(range.tickets[299]).toBe('300');
    expect(range.tickets).toEqual(Array.from({ length: 300 }, (_, i) => String(i + 1)));
    expect(ticketRange(5, 5)).toEqual({ ok: true, tickets: ['5'] });
  });

  it('refuses a start after the end, more than 10,000 tickets, and anything that is not a whole number', () => {
    expect(ticketRange(300, 1)).toEqual({ ok: false, error: 'order', count: 0 });
    expect(TICKET_MAX).toBe(10_000);
    expect(ticketRange(1, 10_001)).toEqual({ ok: false, error: 'tooMany', count: 10_001 });
    const most = ticketRange(1, 10_000);
    expect(most.ok && most.tickets.length).toBe(10_000);
    for (const [from, to] of [[Number.NaN, 300], [1, Number.NaN], [1.5, 300], [-1, 300], [1, Infinity]]) {
      expect(ticketRange(from, to), `${from}–${to}`).toEqual({ ok: false, error: 'invalid', count: 0 });
    }
  });
});

describe('phone look-up', () => {
  const PAGE = 'https://tool.6yuwei.com/prize-draw/';
  const hashOf = (url: string) => url.slice(url.indexOf('#'));
  const TICKETS = Array.from({ length: 300 }, (_, i) => String(i + 1));
  const encode = (data: unknown) => `#won=${Buffer.from(JSON.stringify(data)).toString('base64url')}`;

  /** Tickets 1–300; 三獎 drawn first, then 二獎, the way the tool runs a draw. */
  function party(): Session {
    let session = startSession(TICKETS, parsePrizes('二獎 氣炸鍋 x5\n三獎 禮券 x20'), true);
    expect(defaultPrize(session)).toBe(1);
    session = drawWinners(session, 1, 20, seeded(21)).session;
    return drawWinners(session, 0, 5, seeded(22)).session;
  }

  function snapshot(url: string) {
    const result = decodeSnapshot(hashOf(url));
    if (result.status !== 'ok') throw new Error(result.status);
    return result;
  }

  it('after 三獎 and 二獎 the link fits a QR code and says what it can answer', () => {
    const session = party();
    const url = shareUrl(PAGE, session)!;
    expect(fitsQr(url)).toBe(true);
    const snap = snapshot(url);
    expect(snap.tickets).toBe(true);
    expect(snapshotLabels(snap.prizes, snap.order)).toEqual(['三獎', '二獎']);
    expect(snapshotWinners(snap.prizes)).toBe(25);
    const third = winnerNames(session, session.prizes[1])[0];
    expect(lookupWins(snap.prizes, third, true)).toEqual([{ name: third, prize: '三獎 禮券' }]);
    const loser = TICKETS.find((ticket) => !snap.prizes.some((prize) => prize.winners.includes(ticket)))!;
    expect(lookupWins(snap.prizes, loser, true)).toEqual([]);
  });

  it('a later round gives a new link; the old one still does not know the new winner', () => {
    const before = party();
    const oldUrl = shareUrl(PAGE, before)!;
    let session = addBonusPrize(before, '一獎 手機', 1);
    session = drawWinners(session, 2, 1, seeded(23)).session;
    const newUrl = shareUrl(PAGE, session)!;
    expect(newUrl).not.toBe(oldUrl);
    expect(fitsQr(newUrl)).toBe(true);
    const latest = snapshot(newUrl);
    expect(snapshotLabels(latest.prizes, latest.order)).toEqual(['三獎', '二獎', '一獎']);
    expect(snapshotWinners(latest.prizes)).toBe(26);
    const first = winnerNames(session, session.prizes[2])[0];
    expect(lookupWins(latest.prizes, first, true)).toEqual([{ name: first, prize: '一獎 手機' }]);
    const old = snapshot(oldUrl);
    expect(lookupWins(old.prizes, first, true)).toEqual([]);
    expect(snapshotLabels(old.prizes, old.order)).toEqual(['三獎', '二獎']);
  });

  it('matches ticket numbers exactly, ignoring leading zeros, spaces and full-width digits', () => {
    const prizes = [{ name: '三獎 禮券', left: 0, winners: ['7', '17', '70'] }];
    const seven = [{ name: '7', prize: '三獎 禮券' }];
    expect(lookupWins(prizes, '007', true)).toEqual(seven);
    expect(lookupWins(prizes, ' 7 ', true)).toEqual(seven);
    expect(lookupWins(prizes, '７', true)).toEqual(seven);
    expect(lookupWins(prizes, '1', true)).toEqual([]);
    expect(lookupWins(prizes, 'abc', true)).toEqual([]);
    expect(lookupWins(prizes, '  ', true)).toEqual([]);
    expect(ticketKey('007')).toBe('7');
    expect(ticketKey('000')).toBe('0');
    expect(ticketKey(' 12 ')).toBe('12');
    expect(ticketKey('A12')).toBeNull();
    expect(ticketKey('')).toBeNull();
  });

  it('a list with any name on it is not a ticket list, and names still match as before', () => {
    expect(isTicketList(['1', '002', ' 3 '])).toBe(true);
    expect(isTicketList(['1', '王小明'])).toBe(false);
    expect(isTicketList([])).toBe(false);
    const session = drawWinners(startSession(['1', '王小明'], [{ name: '頭獎', quantity: 2 }], true), 0, 2, seeded(24)).session;
    const snap = snapshot(shareUrl(PAGE, session)!);
    expect(snap.tickets).toBe(false);
    expect(lookupWins(snap.prizes, '王小明', snap.tickets)).toEqual([{ name: '王小明', prize: '頭獎' }]);
    expect(lookupWins(snap.prizes, '小明', snap.tickets)).toEqual([{ name: '王小明', prize: '頭獎' }]);
  });

  it('orders prizes as drawn: list prizes from the last one up, then bonus prizes', () => {
    let session = startSession(TICKETS, parsePrizes('一獎 手機 x1\n二獎 氣炸鍋 x2\n三獎 禮券 x3'), true);
    expect(drawnOrder(session)).toEqual([]);
    session = drawWinners(session, 2, 3, seeded(25)).session;
    session = drawWinners(session, 1, 2, seeded(26)).session;
    expect(drawnOrder(session)).toEqual([2, 1]);
    session = drawWinners(addBonusPrize(session, '加碼 現金', 1), 3, 1, seeded(27)).session;
    expect(drawnOrder(session)).toEqual([2, 1, 3]);
  });

  it('keeps the real order when the host picks the prizes, and through a saved draw, a redraw and the link', () => {
    let session = startSession(TICKETS, parsePrizes('一獎 手機 x1\n二獎 氣炸鍋 x2\n三獎 禮券 x3'), true);
    session = drawWinners(session, 1, 1, seeded(41)).session;
    session = drawWinners(addBonusPrize(session, '加碼 現金', 1), 3, 1, seeded(42)).session;
    session = drawWinners(session, 2, 3, seeded(43)).session;
    // The rest of 二獎, and a redraw: neither moves a prize.
    session = drawWinners(session, 1, 1, seeded(44)).session;
    session = redrawSlot(session, 3, 0, seeded(45))!.session;
    expect(drawnOrder(session)).toEqual([1, 3, 2]);
    const saved = normalizeSession(JSON.parse(JSON.stringify(session)))!;
    expect(drawnOrder(saved)).toEqual([1, 3, 2]);
    // 一獎 has no winner yet and stays out of the link.
    const snap = snapshot(shareUrl(PAGE, saved, { drawnOnly: true })!);
    expect(snapshotLabels(snap.prizes, snap.order)).toEqual(['二獎', '加碼', '三獎']);
    expect(drawnOrder(drawWinners(saved, 0, 1, seeded(46)).session)).toEqual([1, 3, 2, 0]);
  });

  it('goes on from a draw saved without the order, and drops an order that makes no sense', () => {
    let session = startSession(TICKETS, parsePrizes('一獎 手機 x1\n二獎 氣炸鍋 x2\n三獎 禮券 x3\n四獎 毛巾 x1'), true);
    session = drawWinners(session, 3, 1, seeded(47)).session;
    session = drawWinners(session, 2, 3, seeded(48)).session;
    const older = normalizeSession({ ...session, drawn: undefined })!;
    expect(older.drawn).toBeUndefined();
    expect(drawnOrder(drawWinners(older, 0, 1, seeded(49)).session)).toEqual([3, 2, 0]);
    for (const drawn of [[2, 2], [9], 'x', [-1]]) expect(normalizeSession({ ...session, drawn })!.drawn).toBeUndefined();
  });

  it('labels prizes by their first word, and keeps full names when two would clash', () => {
    expect(prizeLabel('三獎 禮券')).toBe('三獎');
    expect(prizeLabel('頭獎：現金一萬')).toBe('頭獎');
    expect(prizeLabel(' Switch ')).toBe('Switch');
    const prizes = [
      { name: '普獎 禮券', left: 0, winners: ['1'] },
      { name: '普獎 保溫杯', left: 0, winners: ['2'] },
      { name: '頭獎 機車', left: 1, winners: [] },
    ];
    expect(snapshotLabels(prizes, [1, 0])).toEqual(['普獎 保溫杯', '普獎 禮券']);
    expect(snapshotLabels(prizes)).toEqual(['普獎 禮券', '普獎 保溫杯']);
  });

  it('opens older links without the extras, and ignores extras that do not make sense', () => {
    const prizes = [{ name: '頭獎', left: 0, winners: ['7'] }];
    expect(decodeSnapshot(encode({ v: 1, p: [['頭獎', 0, '7']] }))).toEqual({ status: 'ok', prizes, order: null, tickets: true });
    expect(decodeSnapshot(encode({ v: 1, p: [['頭獎', 0, '7']], d: [3], t: 'yes' }))).toEqual({ status: 'ok', prizes, order: null, tickets: false });
    expect(decodeSnapshot(encode({ v: 1, p: [['頭獎', 0, '7'], ['二獎', 0, '8']], d: [0, 0], t: 1 }))).toMatchObject({ order: null, tickets: true });
    expect(decodeSnapshot('#faq')).toEqual({ status: 'none' });
    expect(decodeSnapshot('#won=abcd')).toEqual({ status: 'invalid' });
  });

  it('draws a QR code only up to 666 bytes: about 60 three-digit tickets or 30 three-character names', () => {
    expect(QR_MAX_BYTES).toBe(666);
    expect(urlBytes('https://例.tw/')).toBe(15);
    const range = ticketRange(100, 399);
    if (!range.ok) throw new Error(range.error);
    const tickets = (count: number) => {
      let session = startSession(range.tickets, parsePrizes(`二獎 氣炸鍋 x10\n三獎 禮券 x${count - 10}`), true);
      session = drawWinners(session, 1, count - 10, seeded(28)).session;
      session = drawWinners(session, 0, 10, seeded(29)).session;
      return shareUrl(PAGE, session)!;
    };
    expect(fitsQr(tickets(60))).toBe(true);
    expect(fitsQr(tickets(70))).toBe(false);
    const names = (count: number) => {
      const people = Array.from({ length: count }, (_, i) => `王${String.fromCodePoint(0x4e00 + i)}明`);
      return shareUrl(PAGE, drawWinners(startSession(people, [{ name: '普獎 禮券', quantity: count }], true), 0, count, seeded(30)).session)!;
    };
    expect(fitsQr(names(30))).toBe(true);
    expect(fitsQr(names(40))).toBe(false);
  });
});

describe('phone look-up: what a link promises', () => {
  const PAGE = 'https://tool.6yuwei.com/prize-draw/';
  const hashOf = (url: string) => url.slice(url.indexOf('#'));
  const TICKETS = Array.from({ length: 300 }, (_, i) => String(i + 1));

  function snapshot(url: string | null) {
    const result = decodeSnapshot(hashOf(url!));
    if (result.status !== 'ok') throw new Error(result.status);
    return result;
  }

  it('with drawnOnly, prizes nobody has won stay out of the link, and the draw order is renumbered', () => {
    let session = startSession(TICKETS, parsePrizes('一獎 手機 x1\n二獎 氣炸鍋 x5\n三獎 禮券 x20'), true);
    expect(shareUrl(PAGE, session, { drawnOnly: true })).toBeNull();
    session = drawWinners(session, 2, 20, seeded(31)).session;
    const url = shareUrl(PAGE, session, { drawnOnly: true })!;
    const text = Buffer.from(hashOf(url).slice('#won='.length), 'base64url').toString();
    expect(text).not.toContain('手機');
    expect(text).not.toContain('氣炸鍋');
    expect(urlBytes(url)).toBeLessThan(urlBytes(shareUrl(PAGE, session)!));
    expect(snapshot(url).prizes.map((prize) => prize.name)).toEqual(['三獎 禮券']);

    session = drawWinners(session, 1, 5, seeded(32)).session;
    const later = snapshot(shareUrl(PAGE, session, { drawnOnly: true }));
    expect(later.prizes.map((prize) => prize.name)).toEqual(['二獎 氣炸鍋', '三獎 禮券']);
    expect(later.order).toEqual([1, 0]);
    expect(later.tickets).toBe(true);
    expect(snapshotLabels(later.prizes, later.order)).toEqual(['三獎', '二獎']);
    expect(snapshotWinners(later.prizes, later.tickets)).toBe(25);
  });

  it('an older link whose winners are all numbers compares whole numbers: 7 does not find 17', () => {
    const session = drawWinners(startSession(['17', '8'], [{ name: '頭獎', quantity: 2 }], true), 0, 2, seeded(33)).session;
    const url = shareUrl(PAGE, session, { extras: false })!;
    expect(hashOf(url)).toBe(`#${encodeResults(sharedResults(session))}`);
    const snap = snapshot(url);
    expect(snap.order).toBeNull();
    expect(snap.tickets).toBe(true);
    expect(lookupWins(snap.prizes, '7', snap.tickets)).toEqual([]);
    expect(lookupWins(snap.prizes, '017', snap.tickets)).toEqual([{ name: '17', prize: '頭獎' }]);
  });

  it('an older link with a name among the winners still matches by part', () => {
    const session = drawWinners(startSession(['17', '王小明'], [{ name: '頭獎', quantity: 2 }], true), 0, 2, seeded(33)).session;
    const snap = snapshot(shareUrl(PAGE, session, { extras: false }));
    expect(snap.tickets).toBe(false);
    expect(lookupWins(snap.prizes, '小明', snap.tickets)).toEqual([{ name: '王小明', prize: '頭獎' }]);
  });

  it('a newer link from a list with names keeps matching by part, even when only numbers have won', () => {
    const session = startSession(['17', '王小明'], [{ name: '頭獎', quantity: 1 }], true);
    const won = { ...session, prizes: [{ ...session.prizes[0], slots: [{ person: 0, absent: [] }] }] };
    const snap = snapshot(shareUrl(PAGE, won, { drawnOnly: true }));
    expect(snap.tickets).toBe(false);
    expect(lookupWins(snap.prizes, '7', snap.tickets)).toEqual([{ name: '17', prize: '頭獎' }]);
  });

  it('a prize drawn one winner at a time is marked as partly drawn, not finished', () => {
    let session = startSession(TICKETS, parsePrizes('二獎 氣炸鍋 x5\n三獎 禮券 x20'), true);
    session = drawWinners(session, 1, 1, seeded(34)).session;
    const half = snapshot(shareUrl(PAGE, session, { drawnOnly: true }));
    expect(snapshotParts(half.prizes, half.order)).toEqual([{ label: '三獎', drawn: 1, total: 20, done: false }]);

    session = drawWinners(session, 1, 19, seeded(35)).session;
    session = drawWinners(session, 0, 2, seeded(36)).session;
    const mixed = snapshot(shareUrl(PAGE, session, { drawnOnly: true }));
    expect(snapshotParts(mixed.prizes, mixed.order)).toEqual([
      { label: '三獎', drawn: 20, total: 20, done: true },
      { label: '二獎', drawn: 2, total: 5, done: false },
    ]);

    session = drawWinners(session, 0, 3, seeded(37)).session;
    const whole = snapshot(shareUrl(PAGE, session, { drawnOnly: true }));
    expect(snapshotParts(whole.prizes, whole.order).every((part) => part.done)).toBe(true);
    expect(winnerCount(session)).toBe(25);
  });

  it('someone who wins two prizes counts as one winner', () => {
    let session = startSession(['王小明'], parsePrizes('二獎 氣炸鍋 x1\n三獎 禮券 x1'), false);
    session = drawWinners(session, 1, 1, seeded(38)).session;
    session = drawWinners(session, 0, 1, seeded(39)).session;
    expect(progress(session).done).toBe(2);
    expect(winnerCount(session)).toBe(1);
    const snap = snapshot(shareUrl(PAGE, session, { drawnOnly: true }));
    expect(snapshotWinners(snap.prizes, snap.tickets)).toBe(1);
    expect(lookupWins(snap.prizes, '王小明', snap.tickets).map((win) => win.prize)).toEqual(['二獎 氣炸鍋', '三獎 禮券']);
  });

  it('counts 「007」 and 「7」 as one ticket only on a ticket list', () => {
    const prizes = [
      { name: '三獎', left: 0, winners: ['7'] },
      { name: '二獎', left: 0, winners: ['007'] },
    ];
    expect(snapshotWinners(prizes, true)).toBe(1);
    expect(snapshotWinners(prizes, false)).toBe(2);
  });
});

describe('phone look-up: the same ticket written twice', () => {
  const PAGE = 'https://tool.6yuwei.com/prize-draw/';

  it('finds 「7」 and 「007」 on a ticket list, whatever the other entries are', () => {
    expect(ticketClash(['7', '8', '007'])).toEqual(['7', '007']);
    expect(ticketClash(['007', '7'])).toEqual(['007', '7']);
    expect(ticketClash(['７', '7'])).toEqual(['７', '7']);
    expect(ticketClash(['0', '000'])).toEqual(['0', '000']);
    // Kept when duplicates are not removed: still one ticket on a guest's phone.
    expect(ticketClash(['7', '7'])).toEqual(['7', '7']);
  });

  it('leaves alone a list of different tickets, and any list with a name on it', () => {
    expect(ticketClash(Array.from({ length: 300 }, (_, i) => String(i + 1)))).toBeNull();
    expect(ticketClash(['7', '17', '70', '0'])).toBeNull();
    expect(ticketClash(['7', '王小明', '007'])).toBeNull();
    expect(ticketClash([])).toBeNull();
    expect(isLookupTicketList(['1', '002', '3'])).toBe(true);
    expect(isLookupTicketList(['7', '007'])).toBe(false);
    expect(isLookupTicketList(['7', '王小明'])).toBe(false);
  });

  it('a link from a list with 「7」 and 「007」 does not claim exact ticket matching', () => {
    const session = drawWinners(startSession(['7', '007', '8'], [{ name: '頭獎', quantity: 2 }], true), 0, 2, seeded(40)).session;
    const url = shareUrl(PAGE, session, { drawnOnly: true })!;
    const snap = decodeSnapshot(url.slice(url.indexOf('#')));
    expect(snap).toMatchObject({ status: 'ok', tickets: false });
  });
});

describe('phone look-up: no link at all for a list with the same ticket twice', () => {
  it('the draw itself still runs with 「7」 on the list twice', () => {
    const people = ['7', '7', '8'];
    const prizes = [{ name: '頭獎', quantity: 3 }];
    expect(checkSetup(people.length, prizes, true)).toBeNull();
    expect(drawWinners(startSession(people, prizes, true), 0, 3, seeded(50)).slots).toHaveLength(3);
  });

  const PAGE = 'https://tool.6yuwei.com/prize-draw/';
  const onlyWinner = (people: string[], winner: string) => {
    const session = startSession(people, [{ name: '頭獎', quantity: 1 }], true);
    return { ...session, prizes: [{ ...session.prizes[0], slots: [{ person: people.indexOf(winner), absent: [] }] }] };
  };

  it('7, 007 and 17 with only 17 winning: no link to copy, send or show, so 7 cannot read as a win', () => {
    const session = onlyWinner(['7', '007', '17'], '17');
    expect(lookupShare(PAGE, session)).toEqual({ ok: false, reason: 'clash', pair: ['7', '007'] });
  });

  it('gives the same link as shareUrl with drawnOnly when the tickets are all different', () => {
    const session = onlyWinner(['7', '17', '8'], '17');
    const result = lookupShare(PAGE, session);
    expect(result).toEqual({ ok: true, url: shareUrl(PAGE, session, { drawnOnly: true }) });
    if (!result.ok) throw new Error('expected a link');
    const snap = decodeSnapshot(result.url.slice(result.url.indexOf('#')));
    if (snap.status !== 'ok') throw new Error('expected a snapshot');
    expect(snap.tickets).toBe(true);
    expect(lookupWins(snap.prizes, '7', snap.tickets)).toEqual([]);
    expect(lookupWins(snap.prizes, '017', snap.tickets)).toEqual([{ name: '17', prize: '頭獎' }]);
  });

  it('a list with names keeps its link, matched by part as before', () => {
    const session = onlyWinner(['7', '王小明', '007'], '王小明');
    const result = lookupShare(PAGE, session);
    expect(result.ok).toBe(true);
  });

  it('nothing drawn yet: no link, and not reported as a clash', () => {
    const session = startSession(['1', '2'], [{ name: '頭獎', quantity: 1 }], true);
    expect(lookupShare(PAGE, session)).toEqual({ ok: false, reason: 'none' });
  });
});

describe('the show on the big screen', () => {
  const session = startSession(['1', '2', '3', '4', '5'], parsePrizes('一獎 手機 x1\n二獎 氣炸鍋 x2'), true);

  it('treats only the first prize on the list, with at most three winners, as the top prize', () => {
    expect(isTopPrize(session, 0)).toBe(true);
    expect(isTopPrize(session, 1)).toBe(false);
    expect(isTopPrize(session, 9)).toBe(false);
    expect(isTopPrize(startSession(['1'], [{ name: '頭獎', quantity: 3 }], true), 0)).toBe(true);
    expect(isTopPrize(startSession(['1'], [{ name: '普獎', quantity: 4 }], true), 0)).toBe(false);
    expect(isTopPrize(addBonusPrize(session, '加碼', 1), 2)).toBe(false);
  });

  it('keeps the usual pace for other prizes and holds the top prize longer', () => {
    expect(rollPlan(1)).toEqual({ base: 2400, stagger: 260, slowdown: 150 });
    expect(rollPlan(20)).toEqual({ base: 1800, stagger: 90, slowdown: 150 });
    expect(rollPlan(1, true)).toEqual({ base: 6000, stagger: 1100, slowdown: 420 });
    expect(rollPlan(3, true)).toEqual({ base: 4500, stagger: 1100, slowdown: 420 });
  });

  it('fills every row of drifting names, wide enough to loop, with people on the list only', () => {
    const width = (row: string[]) => row.reduce((sum, name) => sum + estimateEm(name) + WALL_GAP_EM, 0);
    const tickets = Array.from({ length: 300 }, (_, i) => String(i + 1));
    const wall = wallRows(tickets, 4, 64, seeded(50));
    expect(wall).toHaveLength(4);
    for (const row of wall) expect(width(row)).toBeGreaterThanOrEqual(64);
    // Plenty of tickets: nobody is on the wall twice.
    expect(new Set(wall.flat()).size).toBe(wall.flat().length);
    expect(wall.flat().every((name) => tickets.includes(name))).toBe(true);
  });

  it('repeats a short list, and shows nothing when nobody is left', () => {
    const wall = wallRows(['王小明', '李小華'], 4, 64, seeded(51));
    expect(wall).toHaveLength(4);
    expect(new Set(wall.flat())).toEqual(new Set(['王小明', '李小華']));
    expect(wallRows(['7'], 2, 10, seeded(52)).every((row) => row.length > 1)).toBe(true);
    expect(wallRows([], 4, 64)).toEqual([]);
  });

  it('celebrates a whole name or ticket, not a part of one', () => {
    const prizes = [{ name: '三獎 禮券', left: 0, winners: ['王小明', 'Amy Lin'] }];
    expect(ownWins(prizes, '王', false)).toEqual([]);
    expect(ownWins(prizes, ' 王小明 ', false)).toEqual([{ name: '王小明', prize: '三獎 禮券' }]);
    expect(ownWins(prizes, 'amylin', false)).toEqual([{ name: 'Amy Lin', prize: '三獎 禮券' }]);
    expect(ownWins(prizes, '', false)).toEqual([]);
    const tickets = [{ name: '三獎 禮券', left: 0, winners: ['7', '17'] }];
    expect(ownWins(tickets, '007', true)).toEqual([{ name: '7', prize: '三獎 禮券' }]);
    expect(ownWins(tickets, '1', true)).toEqual([]);
  });
});

describe('how a prize is revealed', () => {
  const names = ['頭獎', '二獎', '二獎', '普獎'];

  it('is rolling names until the host chooses the machine', () => {
    expect(names.map((_, i) => lookOf([], names, i))).toEqual(['roll', 'roll', 'roll', 'roll']);
    const balls = withLook([], names, 0, 'balls');
    expect(names.map((_, i) => lookOf(balls, names, i))).toEqual(['balls', 'roll', 'roll', 'roll']);
    expect(withLook(balls, names, 0, 'roll')).toEqual([]);
    expect(lookOf(balls, names, 9)).toBe('roll');
    expect(withLook(balls, names, 9, 'balls')).toEqual(balls);
    expect(['roll', 'balls', 'slots', null].map(isLook)).toEqual([true, true, false, false]);
  });

  it('tells prizes with the same name apart', () => {
    expect(new Set(prizeKeys(names)).size).toBe(4);
    const balls = withLook([], names, 2, 'balls');
    expect(names.map((_, i) => lookOf(balls, names, i))).toEqual(['roll', 'roll', 'balls', 'roll']);
  });

  it('does not list a prize twice, and keeps the look when prizes are put in another order', () => {
    const balls = withLook(withLook([], names, 0, 'balls'), names, 0, 'balls');
    expect(balls).toHaveLength(1);
    expect(lookOf(balls, ['普獎', '頭獎'], 1)).toBe('balls');
    expect(lookOf(balls, ['普獎', '頭獎'], 0)).toBe('roll');
  });

  it('reads the setting back after a reload and treats anything broken as not set', () => {
    const balls = withLook([], names, 1, 'balls');
    expect(normalizeBallPrizes(JSON.parse(JSON.stringify(balls)))).toEqual(balls);
    for (const raw of [null, undefined, 'balls', 3, {}, [1, null, '頭獎']]) expect(normalizeBallPrizes(raw)).toEqual([]);
  });

  it('follows a prize while its line is being edited, but not when the list is replaced', () => {
    const balls = withLook([], names, 0, 'balls');
    const renamed = ['頭獎 現金', '二獎', '二獎', '普獎'];
    expect(lookOf(carryLooks(balls, names, renamed), renamed, 0)).toBe('balls');
    const other = ['A', 'B', 'C', 'D'];
    expect(other.map((_, i) => lookOf(carryLooks(balls, names, other), other, i))).toEqual(['roll', 'roll', 'roll', 'roll']);
    expect(carryLooks(balls, names, names.slice(1))).toEqual(balls);
  });

  it('forgets prizes that are no longer in the draw', () => {
    const balls = withLook(withLook([], names, 0, 'balls'), names, 3, 'balls');
    expect(keepLooks(balls, ['普獎', '新獎'])).toEqual(prizeKeys(['普獎']));
  });
});

describe('balls in the globe', () => {
  const crowd = Array.from({ length: 60 }, (_, i) => i);

  it('holds 24 at most, and says they are a sample only above that', () => {
    expect(MAX_BALLS).toBe(24);
    expect([1, 24, 25, 10_000].map(isSampled)).toEqual([false, false, true, true]);
    expect(globeBalls(crowd.slice(0, 5), [3], seeded(1))).toHaveLength(5);
    expect(globeBalls(crowd.slice(0, 24), [3], seeded(1))).toHaveLength(24);
    expect(globeBalls(crowd.slice(0, 25), [3], seeded(1))).toHaveLength(24);
  });

  it('always has the winners, first and in the order they come out, and nobody twice', () => {
    for (let seed = 0; seed < 50; seed++) {
      const balls = globeBalls(crowd, [57, 2, 31], seeded(seed));
      expect(balls.slice(0, 3)).toEqual([57, 2, 31]);
      expect(new Set(balls).size).toBe(24);
    }
  });

  it('keeps the winner’s ball whoever wins, on lists of 25 people and more', () => {
    for (const size of [25, 26, 60]) {
      for (const winner of crowd.slice(0, size)) expect(globeBalls(crowd.slice(0, size), [winner], seeded(winner))[0]).toBe(winner);
    }
  });

  it('fills the globe with the first winners when there are more winners than balls', () => {
    expect(globeBalls(crowd, crowd.slice(0, 40), seeded(2))).toEqual(crowd.slice(0, 24));
  });

  it('shows the same winner as the saved draw, the CSV and the results link, ten draws in a row', () => {
    const people = Array.from({ length: 25 }, (_, i) => `員工${i + 1}號`);
    let session = startSession(people, [{ name: '頭獎', quantity: 10 }], true);
    for (let i = 0; i < 10; i++) {
      const pool = eligible(session, 0);
      const { session: next, slots } = drawWinners(session, 0, 1, seeded(i));
      const winners = slots.map((slot) => next.prizes[0].slots[slot].person);
      const [first] = globeBalls(pool, winners, seeded(i + 100));
      session = next;
      expect(slots).toEqual([i]);
      expect(pool).toContain(first);
      expect(winnerNames(session, session.prizes[0])[i]).toBe(people[first]);
      expect(resultsCsv(session, CSV_LABELS)).toContain(`頭獎,${i + 1},${people[first]},中獎`);
      const url = shareUrl('https://example.com/prize-draw/', session)!;
      const shared = decodeResults(url.slice(url.indexOf('#')));
      expect(shared.status === 'ok' && shared.prizes[0].winners[i]).toBe(people[first]);
    }
    expect(new Set(allWinners(session)).size).toBe(10);
  });
});

describe('ballLines', () => {
  it('prints short names and ticket numbers whole', () => {
    expect(ballLines('王小明')).toEqual(['王小明']);
    expect(ballLines(' A-0123 ')).toEqual(['A-0123']);
  });

  it('breaks at spaces', () => {
    expect(ballLines('Alexandra Montgomery')).toEqual(['Alexandra', 'Montgomery']);
    expect(ballLines('業務部 王小明')).toEqual(['業務部', '王小明']);
  });

  it('never uses more than three lines, and marks a name it had to cut', () => {
    const lines = ballLines('很長的部門名稱與職稱以及員工編號還有王小明本人的完整姓名全部寫在同一行');
    expect(lines).toHaveLength(3);
    expect(lines[2].endsWith('…')).toBe(true);
    for (const line of lines) expect(estimateEm(line)).toBeLessThanOrEqual(9);
  });

  it('does not cut an emoji or a combined character in half', () => {
    const family = '👨‍👩‍👧';
    const text = ballLines(family.repeat(20)).join('').replace('…', '');
    expect(text.replaceAll(family, '')).toBe('');
  });
});

describe('ballSchedule', () => {
  it('opens every ball once, one after the other, each no slower than the one before', () => {
    const turns = ballSchedule(8);
    expect(turns).toHaveLength(8);
    turns.forEach((turn, i) => {
      expect(turn.open).toBeGreaterThan(turn.start);
      expect(turn.end).toBeGreaterThan(turn.open);
      if (i === 0) return;
      expect(turn.start).toBeCloseTo(turns[i - 1].end);
      expect(turn.end - turn.start).toBeLessThanOrEqual(turns[i - 1].end - turns[i - 1].start);
    });
  });

  it('keeps the largest batch within its limit', () => {
    for (const count of [1, 24, 25, 100, LIMITS.quantity]) {
      const turns = ballSchedule(count);
      expect(turns).toHaveLength(count);
      expect(turns.at(-1)!.end).toBeLessThanOrEqual(MAX_BATCH_MS + 1);
    }
  });

  it('measures the frame rate before the first ball leaves', () => {
    expect(TUMBLE_MS).toBeGreaterThan(MEASURE_MS);
  });
});

describe('falling back to rolling names', () => {
  const feed = (monitor: FrameMonitor, frames: number[]) => frames.map((ms) => monitor.push(ms)).find((reason) => reason) ?? null;
  const measured = () => {
    const monitor = new FrameMonitor();
    feed(monitor, Array(60).fill(17));
    expect(monitor.measured).toBe(true);
    return monitor;
  };

  it('does not start with reduced motion or without WebGL', () => {
    expect(blockedBy({ reducedMotion: false, webgl: true })).toBeNull();
    expect(blockedBy({ reducedMotion: true, webgl: true })).toBe('reduced_motion');
    expect(blockedBy({ reducedMotion: false, webgl: false })).toBe('webgl');
  });

  it('stops below 20 frames per second over the first second, not at 20', () => {
    expect(feed(new FrameMonitor(), Array(20).fill(50))).toBeNull();
    expect(feed(new FrameMonitor(), Array(19).fill(1000 / 19 + 0.01))).toBe('low_fps');
    expect(feed(new FrameMonitor(), [1200])).toBe('low_fps');
  });

  it('judges the average, not a single slow frame, and only after a whole second', () => {
    expect(feed(new FrameMonitor(), [300, ...Array(44).fill(16)])).toBeNull();
    expect(feed(new FrameMonitor(), Array(9).fill(100))).toBeNull();
    expect(feed(new FrameMonitor(), Array(10).fill(100))).toBe('low_fps');
  });

  it('stops after three frames in a row over 500 ms', () => {
    expect(LONG_FRAME_MS).toBe(500);
    expect(feed(measured(), [501, 501])).toBeNull();
    expect(feed(measured(), [501, 501, 501])).toBe('long_frames');
    expect(feed(measured(), [500, 500, 500, 500])).toBeNull();
    expect(feed(measured(), [900, 900, 16, 900, 900, 16])).toBeNull();
  });

  it('starts counting again after the page was hidden', () => {
    const monitor = new FrameMonitor();
    feed(monitor, Array(9).fill(100));
    monitor.interrupt();
    expect(feed(monitor, Array(60).fill(17))).toBeNull();
    const later = measured();
    feed(later, [900, 900]);
    later.interrupt();
    expect(feed(later, [900, 900])).toBeNull();
  });
});

describe('data formats', () => {
  it('still reads a results link made before the ball machine existed', () => {
    const old =
      '#won=eyJ2IjoxLCJwIjpbWyLpoK3njY4g54--6YeR5LiA6JCsIiwwLCLlsI_mmI4iXSxbIuS6jOeNjiDmsKPngrjpjYsiLDEsIuWwj-e-jiJdLFsi5pmu542OIOemruWIuCIsM11dfQ';
    expect(decodeResults(old)).toEqual({
      status: 'ok',
      prizes: [
        { name: '頭獎 現金一萬', left: 0, winners: ['小明'] },
        { name: '二獎 氣炸鍋', left: 1, winners: ['小美'] },
        { name: '普獎 禮券', left: 3, winners: [] },
      ],
    });
  });

  it('keeps the look of a prize out of the draw and the saved form', () => {
    const session = drawWinners(fresh(), 0, 1, seeded(1)).session;
    expect(Object.keys(session).sort()).toEqual(['batch', 'current', 'drawn', 'noRepeat', 'participants', 'prizes']);
    expect(Object.keys(session.prizes[0]).sort()).toEqual(['bonus', 'name', 'quantity', 'slots']);
    expect(Object.keys(normalizeDraft(null)).sort()).toEqual(['dedupe', 'noRepeat', 'people', 'prizes']);
  });
});
