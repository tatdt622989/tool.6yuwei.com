import { describe, expect, it } from 'vitest';
import { t } from '../../i18n/format';
import i18n, { type RatingId } from './i18n';
import {
  CHALLENGE_MAX,
  CHALLENGE_MIN,
  CHALLENGE_PARAM,
  RATINGS,
  LOCK_MS,
  MAX_DELAY_MS,
  MIN_DELAY_MS,
  ROUNDS,
  SUSPECT_MS,
  abort,
  canChallenge,
  challengeUrl,
  compareScores,
  createState,
  currentRound,
  finalScore,
  mergeBest,
  parseChallenge,
  press,
  randomDelay,
  rateMs,
  sanitizeBest,
  showGo,
  summarize,
  type ReactionState,
} from './logic';

const half = () => 0.5;

/** Plays one full round: press to start, green at +delay, press after `rt` ms. */
function playRound(state: ReactionState, start: number, rt: number): ReactionState {
  let s = press(state, start, half);
  const goAt = s.goDueAt!;
  s = showGo(s, goAt);
  return press(s, goAt + rt, half);
}

describe('randomDelay', () => {
  it('stays inside the configured range', () => {
    expect(randomDelay(() => 0)).toBe(MIN_DELAY_MS);
    expect(randomDelay(() => 0.5)).toBe(3250);
    expect(randomDelay(() => 1)).toBeLessThanOrEqual(MAX_DELAY_MS);
    expect(randomDelay(() => -3)).toBe(MIN_DELAY_MS);
  });
});

describe('state machine', () => {
  it('goes idle -> waiting -> go -> result', () => {
    let s = press(createState(), 1000, half);
    expect(s.phase).toBe('waiting');
    expect(s.goDueAt).toBe(1000 + 3250);
    s = showGo(s, 4260);
    expect(s.phase).toBe('go');
    s = press(s, 4500, half);
    expect(s.phase).toBe('result');
    expect(s.results).toEqual([240]);
    expect(currentRound(s)).toBe(1);
  });

  it('flags a press before green as too early without recording', () => {
    let s = press(createState(), 0, half);
    s = press(s, 800, half);
    expect(s.phase).toBe('early');
    expect(s.results).toEqual([]);
    expect(s.earlyCount).toBe(1);
    // Overdue timer that has not painted yet still counts as early.
    s = press(press(s, 800 + LOCK_MS, half), 99999, half);
    expect(s.phase).toBe('early');
    expect(s.earlyCount).toBe(2);
  });

  it('replays the round when the press comes too soon after green to be a reaction', () => {
    let s = playRound(createState(), 0, 200);
    s = playRound(s, s.lockedUntil, 5);
    expect(s).toMatchObject({ phase: 'early', results: [200], earlyCount: 1, anticipatedMs: 5 });
    expect(currentRound(s)).toBe(2);
    s = press(s, s.lockedUntil, half);
    expect(s).toMatchObject({ phase: 'waiting', anticipatedMs: null });
    s = press(showGo(s, s.goDueAt!), s.goDueAt! + SUSPECT_MS, half);
    expect(s).toMatchObject({ phase: 'result', results: [200, 100] });
    // Before green there is no time to show.
    s = press(press(s, s.lockedUntil, half), s.lockedUntil + 10, half);
    expect(s).toMatchObject({ phase: 'early', earlyCount: 2, anticipatedMs: null });
  });

  it('ignores presses during the lock window', () => {
    const s = playRound(createState(), 0, 250);
    const lockedAt = s.lockedUntil;
    expect(press(s, lockedAt - 1, half)).toBe(s);
    expect(press(s, lockedAt, half).phase).toBe('waiting');
  });

  it('showGo only applies while waiting', () => {
    const idle = createState();
    expect(showGo(idle, 10)).toBe(idle);
  });

  it('finishes after five rounds and restarts on the next press', () => {
    let s = createState();
    let t = 0;
    for (const rt of [200, 250, 300, 220, 280]) {
      s = playRound(s, t, rt);
      t = s.lockedUntil + 10;
    }
    expect(s.phase).toBe('done');
    expect(s.results).toHaveLength(ROUNDS);
    expect(currentRound(s)).toBe(5);
    const next = press(s, t, half);
    expect(next.phase).toBe('waiting');
    expect(next.results).toEqual([]);
  });

  it('abort cancels a round but keeps results', () => {
    let s = playRound(createState(), 0, 240);
    s = press(s, s.lockedUntil, half);
    s = abort(s);
    expect(s.phase).toBe('idle');
    expect(s.results).toEqual([240]);
    expect(currentRound(s)).toBe(2);
    expect(abort(s)).toBe(s);
  });
});

describe('stats', () => {
  it('summarises results', () => {
    expect(summarize([300, 200, 250, 220, 280])).toEqual({ count: 5, average: 250, best: 200, worst: 300, median: 250 });
    expect(summarize([200, 300])?.median).toBe(250);
    expect(summarize([])).toBeNull();
  });

  it('rates reaction times', () => {
    expect(rateMs(150).id).toBe('elite');
    expect(rateMs(180).id).toBe('fast');
    expect(rateMs(250).id).toBe('good');
    expect(rateMs(273).id).toBe('average');
    expect(rateMs(1000).id).toBe('slower');
  });

  it('keeps the best average only for complete runs', () => {
    const empty = { bestAverage: null, bestSingle: null };
    const partial = mergeBest(empty, [210, 260]);
    expect(partial.best).toEqual({ bestAverage: null, bestSingle: 210 });
    expect(partial.newAverage).toBe(false);
    const full = mergeBest(partial.best, [240, 240, 240, 240, 240]);
    expect(full.best).toEqual({ bestAverage: 240, bestSingle: 210 });
    expect(full.newAverage).toBe(true);
    expect(full.newSingle).toBe(false);
    expect(mergeBest(full.best, [250, 250, 250, 250, 250]).newAverage).toBe(false);
  });

  it('sanitises stored data', () => {
    expect(sanitizeBest({ bestAverage: 230, bestSingle: 'x' })).toEqual({ bestAverage: 230, bestSingle: null });
    expect(sanitizeBest(undefined)).toEqual({ bestAverage: null, bestSingle: null });
    // Earlier versions counted anticipated presses: a time nobody can reach is not a record to beat.
    expect(sanitizeBest({ bestAverage: 161, bestSingle: 5 })).toEqual({ bestAverage: 161, bestSingle: null });
  });
});

describe('i18n', () => {
  it('has a label and note for every rating in every locale', () => {
    expect(Object.keys(i18n).sort()).toEqual(['en', 'ja', 'zh-TW']);
    for (const strings of Object.values(i18n)) {
      for (const r of RATINGS) {
        expect(strings!.client.ratings[r.id as RatingId]?.label, r.id).toBeTruthy();
        expect(strings!.client.ratings[r.id as RatingId]?.note, r.id).toBeTruthy();
      }
    }
  });

  it('keeps the zh-TW rating text identical to logic', () => {
    for (const r of RATINGS) expect(i18n['zh-TW']!.client.ratings[r.id as RatingId]).toEqual({ label: r.label, note: r.note });
  });
});

/** Plays a full run of the given times, with optional too-early presses before some rounds. */
function playRun(times: readonly number[], earlyBefore: readonly number[] = []): ReactionState {
  let s = createState();
  let now = 0;
  times.forEach((rt, i) => {
    if (earlyBefore.includes(i)) {
      s = press(s, now, half);
      s = press(s, now + 500, half); // still red
      now = s.lockedUntil;
    }
    s = playRound(s, now, rt);
    now = s.lockedUntil + 10;
  });
  return s;
}

describe('challenge link', () => {
  it('accepts only whole ms from 100 to 2000', () => {
    expect(parseChallenge('243')).toBe(243);
    expect(parseChallenge('100')).toBe(CHALLENGE_MIN);
    expect(parseChallenge('2000')).toBe(CHALLENGE_MAX);
    for (const bad of ['abc', '50', '5000', '99', '2001', '0', '', ' 243', '243 ', '243.0', '243.5', '-243', '+243', '1e3', '0x10', '243abc', '00243']) {
      expect(parseChallenge(bad), bad).toBeNull();
    }
    expect(parseChallenge(null)).toBeNull();
    expect(parseChallenge(undefined)).toBeNull();
  });

  it('reads c from real addresses, missing or broken values give no challenge', () => {
    const read = (href: string) => parseChallenge(new URL(href).searchParams.get(CHALLENGE_PARAM));
    expect(read('https://example.com/reaction-test/?c=243')).toBe(243);
    expect(read('https://example.com/reaction-test/?c=abc')).toBeNull();
    expect(read('https://example.com/reaction-test/?c=50')).toBeNull();
    expect(read('https://example.com/reaction-test/?c=5000')).toBeNull();
    expect(read('https://example.com/reaction-test/')).toBeNull();
    expect(read('https://example.com/reaction-test/?c=243&c=999')).toBe(243);
  });

  it('builds the link from this page and replaces an earlier c', () => {
    expect(challengeUrl('https://example.com/reaction-test/', 243)).toBe('https://example.com/reaction-test/?c=243');
    expect(challengeUrl('https://example.com/en/reaction-test/?c=243', 231)).toBe('https://example.com/en/reaction-test/?c=231');
    expect(challengeUrl('https://example.com/ja/reaction-test/?c=243&ref=x&c=9#top', 231)).toBe(
      'https://example.com/ja/reaction-test/?c=231&ref=x',
    );
    const link = challengeUrl('https://example.com/reaction-test/?c=abc', 1500);
    expect(parseChallenge(new URL(link).searchParams.get(CHALLENGE_PARAM))).toBe(1500);
  });

  it('gives a score only after all five rounds, rounded to whole ms', () => {
    expect(finalScore([])).toBeNull();
    expect(finalScore([243, 243, 243, 243])).toBeNull();
    expect(finalScore([243, 243, 243, 243, 243])).toBe(243);
    expect(finalScore([240, 250, 230, 245, 250])).toBe(243);
    // 1212.5 / 5 = 242.5 → 243; 1212 / 5 = 242.4 → 242
    expect(finalScore([242, 243, 243, 243, 241.5])).toBe(243);
    expect(finalScore([242, 243, 243, 243, 241])).toBe(242);
  });

  it('offers a link only for scores a friend’s page accepts', () => {
    expect(canChallenge(243)).toBe(true);
    expect(canChallenge(100)).toBe(true);
    expect(canChallenge(2000)).toBe(true);
    expect(canChallenge(99)).toBe(false);
    expect(canChallenge(2001)).toBe(false);
    expect(canChallenge(null)).toBe(false);
    expect(canChallenge(finalScore([243, 243, 243, 243]))).toBe(false);
  });

  it('compares whole-ms averages', () => {
    expect(compareScores(231, 243)).toEqual({ outcome: 'win', diff: 12 });
    expect(compareScores(260, 243)).toEqual({ outcome: 'lose', diff: 17 });
    expect(compareScores(243, 243)).toEqual({ outcome: 'tie', diff: 0 });
  });

  it('plays a normal five-round run against a friend, early clicks not counted', () => {
    const friend = parseChallenge('243')!;
    const win = playRun([231, 231, 231, 231, 231], [0, 3]);
    expect(win.phase).toBe('done');
    expect(win.results).toHaveLength(ROUNDS);
    expect(win.earlyCount).toBe(2);
    expect(finalScore(win.results)).toBe(231);
    expect(compareScores(finalScore(win.results)!, friend)).toEqual({ outcome: 'win', diff: 12 });

    const lose = playRun([250, 270, 255, 265, 260]);
    expect(finalScore(lose.results)).toBe(260);
    expect(compareScores(finalScore(lose.results)!, friend)).toEqual({ outcome: 'lose', diff: 17 });

    const tie = playRun([240, 250, 230, 245, 250]);
    expect(compareScores(finalScore(tie.results)!, friend)).toEqual({ outcome: 'tie', diff: 0 });

    // The rematch link carries the new score, not the friend's.
    expect(challengeUrl('https://example.com/reaction-test/?c=243', finalScore(win.results)!)).toBe(
      'https://example.com/reaction-test/?c=231',
    );
  });

  it('keeps a press within 100 ms of green out of the challenge score', () => {
    let s = press(createState(), 0, half);
    s = showGo(s, s.goDueAt!);
    s = press(s, s.goAt! + SUSPECT_MS - 1, half);
    expect(s.phase).toBe('early');
    expect(s.results).toEqual([]);
    let now = s.lockedUntil;
    for (let i = 0; i < ROUNDS; i++) {
      s = playRound(s, now, SUSPECT_MS);
      now = s.lockedUntil + 10;
    }
    // The fastest run the rules allow is still a score a friend's page accepts.
    expect(finalScore(s.results)).toBe(CHALLENGE_MIN);
    expect(canChallenge(finalScore(s.results))).toBe(true);
  });

  it('has the invite and result text in every locale', () => {
    expect(t(i18n['zh-TW']!.client.shareText, { ms: '243' })).toBe('我的反應速度平均 243 毫秒，你能更快嗎？');
    expect(t(i18n.en!.client.shareText, { ms: '243' })).toBe('My average reaction time is 243 ms. Can you beat it?');
    expect(t(i18n['zh-TW']!.client.challengeBanner, { ms: '243' })).toBe('朋友的成績：243 毫秒，打敗它！');
    expect(t(i18n['zh-TW']!.client.vsWin, { diff: '12' })).toBe('你比朋友快 12 毫秒，你贏了');
    expect(t(i18n['zh-TW']!.client.vsLose, { diff: '17' })).toBe('你比朋友慢 17 毫秒');
    expect(i18n['zh-TW']!.client.vsTie).toBe('平手');
    expect(i18n['zh-TW']!.dare).toBe('挑戰朋友');
    for (const strings of Object.values(i18n)) {
      const c = strings!.client;
      for (const text of [c.challengeBanner, c.shareText]) expect(text).toContain('{ms}');
      for (const text of [c.vsWin, c.vsLose]) expect(text).toContain('{diff}');
      expect(strings!.dareOff).toContain('{min}');
      expect(strings!.dareOff).toContain('{max}');
      expect(strings!.dare && strings!.deviceNote && strings!.copyFailed && c.vsTie).toBeTruthy();
    }
  });

  it('shows the touch-vs-mouse note, marked as an estimate, in every locale', () => {
    expect(i18n['zh-TW']!.deviceNote).toContain('手機觸控通常比有線滑鼠慢 20 到 50 毫秒');
    expect(i18n['zh-TW']!.deviceNote).toContain('估計');
    expect(i18n.en!.deviceNote).toContain('20 to 50 ms slower than a wired mouse');
    expect(i18n.en!.deviceNote).toContain('estimate');
    expect(i18n.ja!.deviceNote).toContain('20〜50 ミリ秒');
    expect(i18n.ja!.deviceNote).toContain('目安');
  });
});
