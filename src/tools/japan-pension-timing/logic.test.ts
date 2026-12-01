import { describe, expect, it } from 'vitest';
import {
  adjustPermille,
  breakEven,
  cumulativeAt,
  cumulativeMatrix,
  monthlyAt,
  monthsReceived,
  simulateTiming,
  startProblem,
  validateTiming,
  type TimingInput,
} from './logic';

const at = (years: number, months = 0) => years * 12 + months;
/** 受給率（%）：65 歳の年金額を 100 としたときの割合。 */
const ratePct = (years: number, months = 0) => (1000 + adjustPermille(at(years, months))) / 10;

describe('日本年金機構の早見表（増減率）', () => {
  it('公式の代表例：60 歳 76%、65 歳 100%、70 歳 142%、75 歳 184%', () => {
    expect(ratePct(60)).toBe(76);
    expect(ratePct(65)).toBe(100);
    expect(ratePct(70)).toBe(142);
    expect(ratePct(75)).toBe(184);
  });

  it('繰上げ減額率早見表（昭和 37 年 4 月 2 日以降生まれ）：60〜64 歳', () => {
    expect([60, 61, 62, 63, 64].map((age) => -adjustPermille(at(age)) / 10)).toEqual([24, 19.2, 14.4, 9.6, 4.8]);
  });

  it('繰下げ増額率早見表：66〜75 歳', () => {
    expect([66, 67, 68, 69, 70, 71, 72, 73, 74, 75].map((age) => adjustPermille(at(age)) / 10)).toEqual([
      8.4, 16.8, 25.2, 33.6, 42, 50.4, 58.8, 67.2, 75.6, 84,
    ]);
  });

  it('月ごとの早見表（PDF）：繰上げ', () => {
    expect(-adjustPermille(at(60, 1)) / 10).toBe(23.6);
    expect(-adjustPermille(at(60, 11)) / 10).toBe(19.6);
    expect(-adjustPermille(at(62, 6)) / 10).toBe(12);
    expect(-adjustPermille(at(63, 9)) / 10).toBe(6);
    expect(-adjustPermille(at(64, 11)) / 10).toBe(0.4);
  });

  it('月ごとの早見表（PDF）：繰下げ', () => {
    expect(adjustPermille(at(66, 1)) / 10).toBe(9.1);
    expect(adjustPermille(at(66, 11)) / 10).toBe(16.1);
    expect(adjustPermille(at(68, 4)) / 10).toBe(28);
    expect(adjustPermille(at(70, 6)) / 10).toBe(46.2);
    expect(adjustPermille(at(73, 4)) / 10).toBe(70);
    expect(adjustPermille(at(74, 11)) / 10).toBe(83.3);
  });

  it('繰下げ月数は 120 か月（75 歳）が上限', () => {
    expect(adjustPermille(at(75))).toBe(840);
    expect(adjustPermille(at(76))).toBe(840);
  });
});

describe('monthlyAt', () => {
  it('月 15 万円：60 歳 114,000 円、70 歳 213,000 円、75 歳 276,000 円', () => {
    expect(monthlyAt(150_000, at(60))).toBe(114_000);
    expect(monthlyAt(150_000, at(65))).toBe(150_000);
    expect(monthlyAt(150_000, at(70))).toBe(213_000);
    expect(monthlyAt(150_000, at(75))).toBe(276_000);
  });

  it('月 15 万円：60〜75 歳の各歳', () => {
    expect(Array.from({ length: 16 }, (_, i) => monthlyAt(150_000, at(60 + i)))).toEqual([
      114_000, 121_200, 128_400, 135_600, 142_800, 150_000, 162_600, 175_200, 187_800, 200_400, 213_000, 225_600, 238_200,
      250_800, 263_400, 276_000,
    ]);
  });

  it('老齢基礎年金の満額（令和 8 年度・年額 847,300 円 ÷ 12 ≒ 月額 70,608 円）', () => {
    expect(Math.floor(847_300 / 12)).toBe(70_608);
    // 70,608 × 0.76 = 53,662.08 / × 1.42 = 100,263.36 / × 1.84 = 129,918.72
    expect(monthlyAt(70_608, at(60))).toBe(53_662);
    expect(monthlyAt(70_608, at(70))).toBe(100_263);
    expect(monthlyAt(70_608, at(75))).toBe(129_919);
  });

  it('1 円未満は四捨五入', () => {
    // 12,345 × 1.084 = 13,381.98 → 13,382
    expect(monthlyAt(12_345, at(66))).toBe(13_382);
    // 1,250 × 0.996 = 1,245 / 1,125 × 0.996 = 1,120.5 → 1,121
    expect(monthlyAt(1_250, at(64, 11))).toBe(1_245);
    expect(monthlyAt(1_125, at(64, 11))).toBe(1_121);
  });
});

describe('受取月数と総額', () => {
  it('請求月の翌月分から：65 歳開始は 66 歳までに 12 か月分', () => {
    expect(monthsReceived(at(65), at(66))).toBe(12);
    expect(monthsReceived(at(65), at(65))).toBe(0);
    expect(monthsReceived(at(70), at(65))).toBe(0);
    expect(monthsReceived(at(60), at(90))).toBe(360);
  });

  it('月 15 万円・90 歳まで：60 歳 4,104 万円、65 歳 4,500 万円、70 歳 5,112 万円、75 歳 4,968 万円', () => {
    expect(cumulativeAt(150_000, at(60), at(90))).toBe(41_040_000);
    expect(cumulativeAt(150_000, at(65), at(90))).toBe(45_000_000);
    expect(cumulativeAt(150_000, at(70), at(90))).toBe(51_120_000);
    expect(cumulativeAt(150_000, at(75), at(90))).toBe(49_680_000);
  });

  it('cumulativeMatrix は年齢ごとに各開始時期の総額を並べる', () => {
    const rows = cumulativeMatrix(150_000, [at(60), at(65), at(70), at(75)], [65, 80, 100]);
    expect(rows).toEqual([
      { age: 65, totals: [6_840_000, 0, 0, 0] },
      { age: 80, totals: [27_360_000, 27_000_000, 25_560_000, 16_560_000] },
      { age: 100, totals: [54_720_000, 63_000_000, 76_680_000, 82_800_000] },
    ]);
  });
});

describe('損益分岐（65 歳開始との比較）', () => {
  it('65 歳開始は比較対象なので null', () => {
    expect(breakEven(at(65))).toBeNull();
  });

  it('繰上げ：受給開始から 20 年 10 か月（250 か月）で総額が並ぶ。60 歳開始 → 80 歳 10 か月', () => {
    expect(breakEven(at(60))).toEqual({ kind: 'early', monthsFromStart: 250, ageMonths: at(80, 10) });
    expect(breakEven(at(62))).toEqual({ kind: 'early', monthsFromStart: 250, ageMonths: at(82, 10) });
    expect(breakEven(at(64))).toEqual({ kind: 'early', monthsFromStart: 250, ageMonths: at(84, 10) });
    expect(breakEven(at(64, 11))!.ageMonths).toBe(at(85, 9));
  });

  it('繰下げ：受給開始から 11 年 11 か月（143 か月）で上回る。70 歳開始 → 81 歳 11 か月、75 歳開始 → 86 歳 11 か月', () => {
    expect(breakEven(at(66))).toEqual({ kind: 'late', monthsFromStart: 143, ageMonths: at(77, 11) });
    expect(breakEven(at(70))).toEqual({ kind: 'late', monthsFromStart: 143, ageMonths: at(81, 11) });
    expect(breakEven(at(75))).toEqual({ kind: 'late', monthsFromStart: 143, ageMonths: at(86, 11) });
  });

  it('総額で検算（端数の出ない月 10 万円・15 万円）：繰上げは分岐月でちょうど同額、翌月から 65 歳開始が上回る', () => {
    for (const base of [100_000, 150_000]) {
      for (let s = at(60); s < at(65); s++) {
        const tie = breakEven(s)!.ageMonths;
        expect(cumulativeAt(base, s, tie - 1)).toBeGreaterThan(cumulativeAt(base, at(65), tie - 1));
        expect(cumulativeAt(base, s, tie)).toBe(cumulativeAt(base, at(65), tie));
        expect(cumulativeAt(base, s, tie + 1)).toBeLessThan(cumulativeAt(base, at(65), tie + 1));
      }
    }
  });

  it('総額で検算：繰下げは分岐月の前月まで下回り、分岐月に上回る（66 歳 0 か月〜75 歳 0 か月のすべての月）', () => {
    for (const base of [100_000, 150_000, 70_608, 234_567]) {
      for (let s = at(66); s <= at(75); s++) {
        const ahead = breakEven(s)!.ageMonths;
        expect(cumulativeAt(base, s, ahead - 1)).toBeLessThan(cumulativeAt(base, at(65), ahead - 1));
        expect(cumulativeAt(base, s, ahead)).toBeGreaterThan(cumulativeAt(base, at(65), ahead));
      }
    }
  });

  it('四捨五入した月額でも、各歳 0 か月開始の分岐は前後 1 か月でずれない（月 1 万〜40 万円）', () => {
    for (let base = 10_000; base <= 400_000; base += 137) {
      for (let age = 60; age <= 75; age++) {
        if (age === 65) continue;
        const s = at(age);
        const be = breakEven(s)!;
        const diff = (t: number) => cumulativeAt(base, s, t) - cumulativeAt(base, at(65), t);
        if (be.kind === 'early') {
          expect(diff(be.ageMonths - 1)).toBeGreaterThan(0);
          expect(diff(be.ageMonths + 1)).toBeLessThan(0);
        } else {
          expect(diff(be.ageMonths - 1)).toBeLessThan(0);
          expect(diff(be.ageMonths)).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('startProblem / validateTiming', () => {
  const ok: TimingInput = { base: 150_000, startMonths: at(70), untilAge: 90 };

  it('60 歳 0 か月〜65 歳 0 か月と 66 歳 0 か月〜75 歳 0 か月が選べる', () => {
    expect(startProblem(at(60))).toBeNull();
    expect(startProblem(at(64, 11))).toBeNull();
    expect(startProblem(at(65))).toBeNull();
    expect(startProblem(at(66))).toBeNull();
    expect(startProblem(at(74, 11))).toBeNull();
    expect(startProblem(at(75))).toBeNull();
  });

  it('65 歳 1〜11 か月は繰下げできない（繰下げは 66 歳以後）', () => {
    expect(startProblem(at(65, 1))).toBe('between65and66');
    expect(startProblem(at(65, 11))).toBe('between65and66');
  });

  it('60 歳未満・75 歳 1 か月以降・整数でない月数は範囲外', () => {
    expect(startProblem(at(59, 11))).toBe('range');
    expect(startProblem(at(75, 1))).toBe('range');
    expect(startProblem(840.5)).toBe('range');
    expect(startProblem(Number.NaN)).toBe('range');
  });

  it('入力チェック', () => {
    expect(validateTiming(ok)).toBeNull();
    expect(validateTiming({ ...ok, base: Number.NaN })).toBe('base');
    expect(validateTiming({ ...ok, base: 999 })).toBe('base');
    expect(validateTiming({ ...ok, base: 1_000_001 })).toBe('base');
    expect(validateTiming({ ...ok, base: 150_000.5 })).toBe('base');
    expect(validateTiming({ ...ok, startMonths: at(65, 6) })).toBe('between65and66');
    expect(validateTiming({ ...ok, startMonths: at(76) })).toBe('range');
    expect(validateTiming({ ...ok, untilAge: 60 })).toBe('until');
    expect(validateTiming({ ...ok, untilAge: 111 })).toBe('until');
    expect(validateTiming({ ...ok, untilAge: 90.5 })).toBe('until');
    expect(simulateTiming({ ...ok, base: 0 })).toBeNull();
  });
});

describe('simulateTiming', () => {
  it('月 15 万円・70 歳開始・90 歳まで', () => {
    const r = simulateTiming({ base: 150_000, startMonths: at(70), untilAge: 90 })!;
    expect(r.rows).toHaveLength(16);
    expect(r.rows.map((row) => row.startMonths / 12)).toEqual([60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75]);
    expect(r.chosen).toEqual({
      startMonths: at(70),
      permille: 420,
      monthly: 213_000,
      annual: 2_556_000,
      breakEven: { kind: 'late', monthsFromStart: 143, ageMonths: at(81, 11) },
      totalAtUntil: 51_120_000,
    });
    expect(r.monthlyDiff).toBe(63_000);
    // 説明文の「年額では 75 万 6,000 円増えます」
    expect(r.chosen.annual - r.rows[5].annual).toBe(756_000);
    expect(r.totalDiff).toBe(6_120_000);
  });

  it('90 歳までの総額が最も多いのは 72 歳開始（5,145 万 1,200 円）', () => {
    const r = simulateTiming({ base: 150_000, startMonths: at(65), untilAge: 90 })!;
    expect(r.best.startMonths).toBe(at(72));
    expect(r.best.totalAtUntil).toBe(51_451_200);
    expect(r.rows.map((row) => row.totalAtUntil)).toEqual([
      41_040_000, 42_177_600, 43_142_400, 43_934_400, 44_553_600, 45_000_000, 46_828_800, 48_355_200, 49_579_200, 50_500_800,
      51_120_000, 51_436_800, 51_451_200, 51_163_200, 50_572_800, 49_680_000,
    ]);
    expect(r.monthlyDiff).toBe(0);
    expect(r.totalDiff).toBe(0);
  });

  it('想定する年齢で最も多い開始時期が変わる：80 歳 → 62 歳、85 歳 → 69 歳、95 歳 → 74 歳、100 歳 → 75 歳', () => {
    const best = (untilAge: number) => simulateTiming({ base: 150_000, startMonths: at(65), untilAge })!.best;
    expect(best(80).startMonths).toBe(at(62));
    expect(best(80).totalAtUntil).toBe(27_734_400);
    expect(best(85).startMonths).toBe(at(69));
    expect(best(85).totalAtUntil).toBe(38_476_800);
    expect(best(95).startMonths).toBe(at(74));
    expect(best(95).totalAtUntil).toBe(66_376_800);
    expect(best(100).startMonths).toBe(at(75));
    expect(best(100).totalAtUntil).toBe(82_800_000);
  });

  it('60 歳開始（月 15 万円）：月 114,000 円、80 歳 10 か月で 65 歳開始と並ぶ', () => {
    const r = simulateTiming({ base: 150_000, startMonths: at(60), untilAge: 90 })!;
    expect(r.chosen.permille).toBe(-240);
    expect(r.chosen.monthly).toBe(114_000);
    expect(r.chosen.breakEven).toEqual({ kind: 'early', monthsFromStart: 250, ageMonths: at(80, 10) });
    expect(r.monthlyDiff).toBe(-36_000);
    expect(r.totalDiff).toBe(-3_960_000);
  });

  it('月単位の開始時期も計算できる：68 歳 6 か月 → +29.4%', () => {
    const r = simulateTiming({ base: 200_000, startMonths: at(68, 6), untilAge: 90 })!;
    expect(r.chosen.permille).toBe(294);
    expect(r.chosen.monthly).toBe(258_800);
    expect(r.chosen.totalAtUntil).toBe(66_770_400);
    expect(r.chosen.breakEven!.ageMonths).toBe(at(80, 5));
  });
});
