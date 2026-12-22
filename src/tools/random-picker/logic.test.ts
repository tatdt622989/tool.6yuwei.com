import { describe, expect, it } from 'vitest';
import {
  checkRosterName,
  countDuplicates,
  createRoster,
  drawFromRoster,
  expireAbsences,
  formatGroups,
  formatWinners,
  groupsForSize,
  localDate,
  newRosterId,
  parseEntries,
  pickWinners,
  presentMembers,
  randomIndex,
  removeDrawn,
  resetRound,
  restoreRosters,
  rosterText,
  roundProgress,
  shuffle,
  splitIntoGroups,
  toggleAbsent,
  type RandomSource,
  type Roster,
} from './logic';
import i18n from './i18n';

/** Random source that replays a fixed sequence of 32-bit values. */
function sequence(values: number[]): RandomSource {
  let i = 0;
  return (array) => {
    for (let k = 0; k < array.length; k++) array[k] = values[i++ % values.length];
    return array;
  };
}

const names = ['小明', '小華', '小美', '阿強', '志明', '春嬌', '大雄'];

describe('parseEntries', () => {
  it('trims lines and drops blanks', () => {
    expect(parseEntries('  小明 \n\n小華\r\n  \n小美')).toEqual(['小明', '小華', '小美']);
  });

  it('optionally removes duplicates', () => {
    expect(parseEntries('a\nb\na\nc\nb', true)).toEqual(['a', 'b', 'c']);
    expect(parseEntries('a\nb\na')).toHaveLength(3);
    expect(countDuplicates('a\nb\na\na')).toBe(2);
  });

  it('keeps 、 and commas inside an entry by default (zh-TW, en)', () => {
    expect(parseEntries('王、李\nSmith, John')).toEqual(['王、李', 'Smith, John']);
  });

  it('splits Japanese lists on 、，and tabs but never on spaces', () => {
    expect(parseEntries('佐藤、鈴木，高橋\t田中\n佐藤　太郎\n山本 花子、', false, 'ja')).toEqual([
      '佐藤',
      '鈴木',
      '高橋',
      '田中',
      '佐藤　太郎',
      '山本 花子',
    ]);
    expect(countDuplicates('佐藤、鈴木\n佐藤', 'ja')).toBe(1);
    expect(parseEntries('佐藤、鈴木\n佐藤', true, 'ja')).toEqual(['佐藤', '鈴木']);
  });
});

describe('randomIndex', () => {
  it('rejects values in the biased tail', () => {
    // For max = 3, limit = 4294967295; the first value equals limit and must be rejected.
    expect(randomIndex(3, sequence([4294967295, 7]))).toBe(1);
  });

  it('stays within range', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomIndex(7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
    }
  });

  it('is roughly uniform', () => {
    const counts = [0, 0, 0, 0, 0];
    for (let i = 0; i < 50_000; i++) counts[randomIndex(5)]++;
    for (const c of counts) expect(Math.abs(c - 10_000)).toBeLessThan(600);
  });
});

describe('pickWinners', () => {
  it('draws distinct entries without repeats', () => {
    for (let i = 0; i < 50; i++) {
      const winners = pickWinners(names, 4);
      expect(winners).toHaveLength(4);
      expect(new Set(winners).size).toBe(4);
      for (const w of winners) expect(names).toContain(w);
    }
  });

  it('caps the count at the list size', () => {
    expect(pickWinners(names, 99).sort()).toEqual([...names].sort());
    expect(pickWinners(names, 0)).toEqual([]);
  });

  it('is deterministic with an injected source', () => {
    expect(pickWinners(['a', 'b', 'c'], 2, sequence([0]))).toEqual(['a', 'b']);
  });

  it('gives every entry a fair chance', () => {
    const hits = new Map<string, number>();
    for (let i = 0; i < 14_000; i++) {
      const [w] = pickWinners(names, 1);
      hits.set(w, (hits.get(w) ?? 0) + 1);
    }
    for (const n of names) expect(Math.abs((hits.get(n) ?? 0) - 2000)).toBeLessThan(250);
  });
});

describe('splitIntoGroups', () => {
  it('keeps sizes within one of each other and loses nobody', () => {
    const list = Array.from({ length: 23 }, (_, i) => `P${i}`);
    const groups = splitIntoGroups(list, 5);
    expect(groups).toHaveLength(5);
    const sizes = groups.map((g) => g.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    expect(groups.flat().sort()).toEqual([...list].sort());
  });

  it('never creates more groups than people', () => {
    expect(splitIntoGroups(['a', 'b'], 5)).toHaveLength(2);
    expect(splitIntoGroups([], 3)).toEqual([[]]);
  });

  it('computes group count from a target size', () => {
    expect(groupsForSize(10, 3)).toBe(4);
    expect(groupsForSize(12, 4)).toBe(3);
    expect(groupsForSize(0, 3)).toBe(0);
  });
});

describe('helpers', () => {
  it('shuffles without losing entries', () => {
    expect(shuffle(names).sort()).toEqual([...names].sort());
  });

  it('removes only one occurrence per drawn entry', () => {
    expect(removeDrawn(['a', 'b', 'a', 'c'], ['a', 'c'])).toEqual(['b', 'a']);
  });

  it('formats results', () => {
    expect(formatWinners(['小明', '小華'])).toBe('1. 小明\n2. 小華');
    expect(formatGroups([['a', 'b'], ['c']])).toBe('第 1 組（2 人）：a、b\n第 2 組（1 人）：c');
    expect(formatGroups([['a', 'b'], ['c']], (g, i) => `Group ${i + 1}: ${g.join(', ')}`)).toBe(
      'Group 1: a, b\nGroup 2: c',
    );
  });
});

const TODAY = '2026-12-22';
const classNames = ['王小明', '陳小華', '林美玲', '張志豪'];
const newClass = () => createRoster('c32', '三年二班', classNames);
const idOf = (roster: Roster, name: string) => roster.members.find((m) => m.name === name)!.id;
/** Runs one remembered draw and returns the winners with the updated roster. */
function drawOnce(roster: Roster, count = 1) {
  const draw = drawFromRoster(roster, count, true);
  return { ...draw, names: draw.winners.map((m) => m.name), roster: { ...roster, drawn: draw.drawn } };
}

describe('saved class lists', () => {
  it('keeps the four names in order and starts with nobody absent or drawn', () => {
    const roster = createRoster('x', '  三年  二班 ', classNames);
    expect(roster.name).toBe('三年 二班');
    expect(roster.members.map((m) => m.name)).toEqual(classNames);
    expect(new Set(roster.members.map((m) => m.id)).size).toBe(4);
    expect(roundProgress(roster)).toEqual({ drawn: 0, total: 4, left: 4 });
  });

  it('gives every roster its own id', () => {
    expect(newRosterId(sequence([1, 2, 3, 0xffffffff]))).toBe('000000010000000200000003ffffffff');
    expect(newRosterId()).not.toBe(newRosterId());
  });

  it('rejects empty and repeated names, but lets a roster keep its own', () => {
    const rosters = [newClass(), createRoster('c35', '三年五班', ['a'])];
    expect(checkRosterName(rosters, '   ')).toBe('empty');
    expect(checkRosterName(rosters, ' 三年二班 ')).toBe('taken');
    expect(checkRosterName(rosters, '三年二班', 'c32')).toBeNull();
    expect(checkRosterName(rosters, '三年五班', 'c32')).toBe('taken');
    expect(checkRosterName(rosters, '社團甲')).toBeNull();
  });

  it('copies names only, and the copy makes the same list again', () => {
    let roster = toggleAbsent(newClass(), '2', TODAY);
    roster = drawOnce(roster).roster;
    expect(rosterText(roster)).toBe('王小明\n陳小華\n林美玲\n張志豪');
    expect(createRoster('copy', '複製測試', parseEntries(rosterText(roster), true)).members).toHaveLength(4);
  });
});

describe('absent today', () => {
  it('uses the local calendar date, padded', () => {
    expect(localDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
    expect(localDate(new Date(2026, 11, 22, 23, 59))).toBe('2026-12-22');
  });

  it('skips the absent person and brings them back on a second press', () => {
    const roster = newClass();
    const away = toggleAbsent(roster, idOf(roster, '陳小華'), TODAY);
    expect(away.absentDate).toBe(TODAY);
    expect(presentMembers(away).map((m) => m.name)).toEqual(['王小明', '林美玲', '張志豪']);
    const back = toggleAbsent(away, idOf(roster, '陳小華'), TODAY);
    expect(back.absent).toEqual([]);
    expect(back.absentDate).toBe('');
    expect(toggleAbsent(roster, 'nobody', TODAY).absent).toEqual([]);
  });

  it('never draws or groups the absent person', () => {
    const start = toggleAbsent(newClass(), '2', TODAY);
    for (let i = 0; i < 40; i++) {
      let roster = start;
      const seen: string[] = [];
      for (let k = 0; k < 3; k++) {
        const draw = drawOnce(roster);
        seen.push(...draw.names);
        roster = draw.roster;
      }
      expect(seen.sort()).toEqual(['王小明', '林美玲', '張志豪'].sort());
      expect(drawFromRoster(start, 1, false).winners[0].name).not.toBe('陳小華');

      const groups = splitIntoGroups(presentMembers(start).map((m) => m.name), 2);
      expect(groups.map((g) => g.length).sort()).toEqual([1, 2]);
      expect(groups.flat()).not.toContain('陳小華');
    }
  });

  it('has nobody to draw when everyone is absent', () => {
    const roster = ['1', '2', '3', '4'].reduce((r, id) => toggleAbsent(r, id, TODAY), newClass());
    expect(presentMembers(roster)).toEqual([]);
    expect(roundProgress(roster)).toEqual({ drawn: 0, total: 0, left: 0 });
    expect(drawFromRoster(roster, 1, true).winners).toEqual([]);
  });

  it('clears absences from another day and keeps the round', () => {
    const roster = { ...toggleAbsent(newClass(), '2', '2026-12-21'), drawn: ['1'] };
    const fresh = expireAbsences(roster, TODAY);
    expect(presentMembers(fresh)).toHaveLength(4);
    expect(fresh.absent).toEqual([]);
    expect(fresh.absentDate).toBe('');
    expect(fresh.drawn).toEqual(['1']);
    expect(expireAbsences(roster, '2026-12-21')).toBe(roster);
    // Marking someone the next day must not carry yesterday's absences along.
    expect(toggleAbsent(roster, '3', TODAY).absent).toEqual(['3']);
  });

  it('tells two people with the same name apart', () => {
    const roster = toggleAbsent(createRoster('x', 'x', ['陳小華', '陳小華', '王小明']), '1', TODAY);
    expect(presentMembers(roster).map((m) => m.id)).toEqual(['2', '3']);
  });
});

describe('rounds without repeats', () => {
  it('draws all four once, then starts a new round on the fifth draw', () => {
    for (let i = 0; i < 40; i++) {
      let roster = newClass();
      const seen: string[] = [];
      for (let k = 1; k <= 4; k++) {
        const draw = drawOnce(roster);
        roster = draw.roster;
        seen.push(...draw.names);
        expect(roundProgress(roster)).toEqual({ drawn: k, total: 4, left: 4 - k });
        expect(roster.members).toHaveLength(4);
      }
      expect(new Set(seen).size).toBe(4);
      const fifth = drawOnce(roster);
      expect(fifth.pool).toHaveLength(4);
      expect(fifth.short).toBe(false);
      expect(roundProgress(fifth.roster)).toEqual({ drawn: 1, total: 4, left: 3 });
    }
  });

  it('counts only the people who are here', () => {
    const roster: Roster = { ...newClass(), drawn: ['1'] };
    const away = toggleAbsent(roster, '2', TODAY);
    expect(roundProgress(away)).toEqual({ drawn: 1, total: 3, left: 2 });
    expect(drawOnce(away).pool.map((m) => m.name)).toEqual(['林美玲', '張志豪']);
    // Someone already drawn who leaves is taken out of both numbers, and is still drawn when back.
    const drawnAway = toggleAbsent(roster, '1', TODAY);
    expect(roundProgress(drawnAway)).toEqual({ drawn: 0, total: 3, left: 3 });
    expect(roundProgress(toggleAbsent(drawnAway, '1', TODAY))).toEqual({ drawn: 1, total: 4, left: 3 });
  });

  it('draws only the people left when more are asked for', () => {
    const draw = drawOnce({ ...newClass(), drawn: ['1', '2', '3'] }, 2);
    expect(draw.names).toEqual(['張志豪']);
    expect(draw.short).toBe(true);
    expect(roundProgress(draw.roster)).toEqual({ drawn: 4, total: 4, left: 0 });
    expect(drawOnce({ ...newClass(), drawn: ['1', '2'] }, 2).short).toBe(false);
  });

  it('resets the round without touching the list or absences', () => {
    const roster: Roster = { ...toggleAbsent(newClass(), '4', TODAY), drawn: ['1', '2'] };
    const reset = resetRound(roster);
    expect(roundProgress(reset)).toEqual({ drawn: 0, total: 3, left: 3 });
    expect(reset.absent).toEqual(['4']);
    expect(reset.absentDate).toBe(TODAY);
    expect(reset.members).toEqual(roster.members);
    expect(roundProgress(resetRound({ ...newClass(), drawn: ['1', '2'] }))).toEqual({ drawn: 0, total: 4, left: 4 });
  });

  it('leaves the round alone when memory is off', () => {
    const roster: Roster = { ...newClass(), drawn: ['1', '2'] };
    const draw = drawFromRoster(roster, 4, false);
    expect(draw.winners).toHaveLength(4);
    expect(draw.drawn).toEqual(['1', '2']);
    expect(draw.short).toBe(false);
  });
});

describe('restoreRosters', () => {
  it('reads back what was saved, including progress and more than three lists', () => {
    const rosters = ['三年二班', '三年五班', '社團甲', '讀書會'].map((name, i) => createRoster(`r${i}`, name, classNames));
    rosters[0] = { ...toggleAbsent(rosters[0], '2', TODAY), drawn: ['1'] };
    const restored = restoreRosters(JSON.parse(JSON.stringify(rosters)));
    expect(restored).toEqual(rosters);
    expect(roundProgress(restored[0])).toEqual({ drawn: 1, total: 3, left: 2 });
    expect(roundProgress(restored[1])).toEqual({ drawn: 0, total: 4, left: 4 });
  });

  it('skips damaged entries and unknown ids', () => {
    const good = newClass();
    expect(restoreRosters(null)).toEqual([]);
    expect(restoreRosters('x')).toEqual([]);
    expect(
      restoreRosters([
        null,
        { id: 'a', name: 'no members' },
        { id: 3, name: 'x', members: good.members },
        { ...good, absent: ['2', '2', '99', 7], absentDate: 5, drawn: 'x' },
        { ...good, name: 'same id' },
      ]),
    ).toEqual([{ ...good, absent: ['2'], absentDate: '', drawn: [] }]);
  });
});

describe('class list wording', () => {
  it('has the same strings in every language', () => {
    const zh = i18n['zh-TW']!;
    for (const locale of ['en', 'ja', 'es'] as const) {
      const strings = i18n[locale]!;
      expect(Object.keys(strings).sort()).toEqual(Object.keys(zh).sort());
      expect(Object.keys(strings.client).sort()).toEqual(Object.keys(zh.client).sort());
    }
    for (const locale of ['zh-TW', 'en', 'ja', 'es'] as const) {
      const strings = i18n[locale]!;
      for (const key of ['{drawn}', '{total}', '{left}']) expect(strings.client.roundProgress).toContain(key);
      for (const key of ['{present}', '{absent}']) expect(strings.client.attendance).toContain(key);
    }
  });
});
