/**
 * 日本の老齢年金（老齢基礎年金・老齢厚生年金）の繰上げ・繰下げ受給シミュレーション。
 *
 * 出典（確認日 2026-12-01）：
 * - 日本年金機構「年金の繰上げ受給」（更新日 2026-12-01）
 *   https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/kuriage-kurisage/20140421-01.html
 *   減額率（最大 24%）＝ 0.4% × 繰上げ請求月から 65 歳に達する日の前月までの月数。減額率は一生変わらない。
 *   請求した日の翌月分から支給。昭和 37 年 4 月 1 日以前生まれは 1 か月あたり 0.5%（最大 30%）。
 *   早見表（昭和 37 年 4 月 2 日以降生まれ）：60 歳 24.0%、61 歳 19.2%、62 歳 14.4%、63 歳 9.6%、64 歳 4.8%。
 * - 日本年金機構「年金の繰下げ受給」（更新日 2026-12-01）
 *   https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/kuriage-kurisage/20140421-02.html
 *   66 歳以後 75 歳までの間で繰下げできる。増額率（最大 84%）＝ 0.7% × 65 歳に達した月から繰下げ申出月の
 *   前月までの月数。増額率は一生変わらない。75 歳に達した月を過ぎて請求しても増額率は増えない。
 *   昭和 27 年 4 月 1 日以前生まれは上限 70 歳（最大 42%）。
 *   早見表：66 歳 8.4%、67 歳 16.8%、68 歳 25.2%、69 歳 33.6%、70 歳 42.0%、71 歳 50.4%、72 歳 58.8%、
 *   73 歳 67.2%、74 歳 75.6%、75 歳 84.0%。月ごとの早見表（PDF）：66 歳 1 か月 9.1%、74 歳 11 か月 83.3%、
 *   繰上げは 60 歳 1 か月 23.6%、64 歳 11 か月 0.4%。
 * - 厚生労働省「年金制度の仕組みと考え方 第11 老齢年金の繰下げ受給と繰上げ受給」
 *   https://www.mhlw.go.jp/stf/nenkin_shikumi_011.html
 *   繰下げ増額率＝ 0.7% × 繰り下げた月数（月数は 120 が上限）、繰上げ減額率＝ 0.4% × 繰り上げた月数。
 *   どちらも請求（申出）をした月の翌月分から受け取る。
 * - 厚生労働省「年金制度改正法（令和2年法律第40号）が成立しました」
 *   https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000147284_00006.html
 *   2022 年 4 月から受給開始時期の上限を 75 歳に引き上げ、繰下げ増額率は 1 月あたり +0.7%（最大 +84%）。
 *
 * 説明文（meta）で引用している数値の出典：
 * - 日本年金機構「老齢基礎年金の受給要件・支給開始時期・年金額」（更新日 2026-09-04）
 *   https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html
 *   令和 8 年 4 月分からの満額は年額 847,300 円（昭和 31 年 4 月 2 日以後生まれ）。
 * - 厚生労働省「令和7(2025)年簡易生命表の概況」1 主な年齢の平均余命
 *   https://www.mhlw.go.jp/toukei/saikin/hw/life/life25/index.html
 *   65 歳の平均余命：男 19.68 年、女 24.52 年。75 歳：男 12.24 年、女 15.88 年。
 *
 * このツールの前提：
 * - 昭和 37 年 4 月 2 日以降生まれ（繰上げ 0.4%）で、65 歳で受給権が発生する人。
 * - 入力は 65 歳から受け取る場合の月額（額面）。増減後の月額は 1 円未満を四捨五入した概算。
 * - 受給開始年齢に達した月に請求し、翌月分から受け取る。したがって「X 歳に達する月の分まで」の受取月数は
 *   （X 歳の月数 − 受給開始の月数）で、65 歳開始でも同じ数え方になる。
 * - 損益分岐は増減率だけで決まる（年金額に関係しない）：
 *   繰上げ d か月：P(1 − 0.004d)(t − s) = P(t − 780) を解くと t = s + 250。受給開始から 250 か月（20 年 10 か月）で
 *   65 歳開始と総額が並び、その後は 65 歳開始が上回る。
 *   繰下げ k か月：P(1 + 0.007k)(t − s) = P(t − 780) を解くと t − s = 1000/7 ≒ 142.86。受給開始から 143 か月目
 *   （11 年 11 か月）で 65 歳開始の総額を上回る。
 * - 税金・社会保険料、加給年金・振替加算、在職老齢年金による支給停止、物価・賃金による年金額改定は含まない。
 */

export const TIMING_RULES = {
  /** 本来の受給開始年齢。 */
  standardAge: 65,
  minAge: 60,
  maxAge: 75,
  /** 繰上げ：1 か月あたり 0.4% 減額（千分率）。 */
  earlyPermille: 4,
  /** 繰下げ：1 か月あたり 0.7% 増額（千分率）。 */
  latePermille: 7,
  /** 繰下げは 66 歳以後（12 か月以上）。 */
  minLateMonths: 12,
  /** 繰下げ月数の上限（75 歳）。 */
  maxLateMonths: 120,
} as const;

export const STANDARD_MONTHS = TIMING_RULES.standardAge * 12;
export const MIN_START_MONTHS = TIMING_RULES.minAge * 12;
export const MAX_START_MONTHS = TIMING_RULES.maxAge * 12;

export const MIN_BASE = 1_000;
export const MAX_BASE = 1_000_000;
export const MIN_UNTIL_AGE = 61;
export const MAX_UNTIL_AGE = 110;

export type StartProblem = 'range' | 'between65and66';

/** 受給開始時期（月数で表した年齢）が選べるか。65 歳 1〜11 か月は繰下げできない（66 歳以後）。 */
export function startProblem(startMonths: number): StartProblem | null {
  if (!Number.isInteger(startMonths) || startMonths < MIN_START_MONTHS || startMonths > MAX_START_MONTHS) return 'range';
  if (startMonths > STANDARD_MONTHS && startMonths < STANDARD_MONTHS + TIMING_RULES.minLateMonths) return 'between65and66';
  return null;
}

/** 増減率（千分率）。60 歳 → −240、65 歳 → 0、70 歳 → +420、75 歳 → +840。 */
export function adjustPermille(startMonths: number): number {
  if (startMonths < STANDARD_MONTHS) return -TIMING_RULES.earlyPermille * (STANDARD_MONTHS - startMonths);
  return TIMING_RULES.latePermille * Math.min(TIMING_RULES.maxLateMonths, startMonths - STANDARD_MONTHS);
}

/** 増減後の月額（1 円未満四捨五入）。 */
export function monthlyAt(base: number, startMonths: number): number {
  return Math.floor((base * (1000 + adjustPermille(startMonths)) + 500) / 1000);
}

/** ageMonths に達する月の分までに受け取る月数（請求月の翌月分から支給）。 */
export function monthsReceived(startMonths: number, ageMonths: number): number {
  return Math.max(0, ageMonths - startMonths);
}

/** ageMonths に達する月の分までの受取総額。 */
export function cumulativeAt(base: number, startMonths: number, ageMonths: number): number {
  return monthlyAt(base, startMonths) * monthsReceived(startMonths, ageMonths);
}

export interface BreakEven {
  /** early：この年齢で 65 歳開始と総額が並ぶ。late：この年齢で 65 歳開始の総額を上回る。 */
  kind: 'early' | 'late';
  /** 受給開始からの月数（early 250、late 143）。 */
  monthsFromStart: number;
  /** 損益分岐の年齢（月数）。 */
  ageMonths: number;
}

/** 65 歳開始と比べた損益分岐。65 歳開始は null。増減率だけで決まり、年金額に関係しない。 */
export function breakEven(startMonths: number): BreakEven | null {
  if (startMonths === STANDARD_MONTHS) return null;
  if (startMonths < STANDARD_MONTHS) {
    // (t − 780) × 4d = (1000 − 4d) × d → t = s + 1000 / 4
    const monthsFromStart = 1000 / TIMING_RULES.earlyPermille;
    return { kind: 'early', monthsFromStart, ageMonths: startMonths + monthsFromStart };
  }
  // (t − s) × 7k > 1000k → t − s > 1000 / 7
  const monthsFromStart = Math.floor(1000 / TIMING_RULES.latePermille) + 1;
  return { kind: 'late', monthsFromStart, ageMonths: startMonths + monthsFromStart };
}

export interface TimingInput {
  /** 65 歳から受け取る場合の月額（円）。 */
  base: number;
  /** 比べたい受給開始時期（月数で表した年齢、例：70 歳 0 か月 → 840）。 */
  startMonths: number;
  /** 何歳まで受け取る想定か（整数歳）。 */
  untilAge: number;
}

export type TimingProblem = 'base' | 'until' | StartProblem;

export function validateTiming(input: TimingInput): TimingProblem | null {
  const { base, startMonths, untilAge } = input;
  if (!Number.isFinite(base) || !Number.isInteger(base) || base < MIN_BASE || base > MAX_BASE) return 'base';
  const problem = startProblem(startMonths);
  if (problem) return problem;
  if (!Number.isInteger(untilAge) || untilAge < MIN_UNTIL_AGE || untilAge > MAX_UNTIL_AGE) return 'until';
  return null;
}

export interface TimingRow {
  startMonths: number;
  /** 増減率（千分率）。 */
  permille: number;
  monthly: number;
  /** 月額 × 12。 */
  annual: number;
  breakEven: BreakEven | null;
  /** untilAge に達する月の分までの受取総額。 */
  totalAtUntil: number;
}

export interface TimingResult {
  base: number;
  untilAge: number;
  /** 60〜75 歳の各歳 0 か月から受け取る場合（16 行）。 */
  rows: TimingRow[];
  /** 入力した受給開始時期の結果。 */
  chosen: TimingRow;
  /** 65 歳開始との差（chosen − 65 歳開始）。 */
  monthlyDiff: number;
  totalDiff: number;
  /** rows のうち untilAge までの総額が最も多い行（同額なら早い方）。 */
  best: TimingRow;
}

function buildRow(base: number, startMonths: number, untilAge: number): TimingRow {
  const monthly = monthlyAt(base, startMonths);
  return {
    startMonths,
    permille: adjustPermille(startMonths),
    monthly,
    annual: monthly * 12,
    breakEven: breakEven(startMonths),
    totalAtUntil: monthly * monthsReceived(startMonths, untilAge * 12),
  };
}

export function simulateTiming(input: TimingInput): TimingResult | null {
  if (validateTiming(input)) return null;
  const { base, startMonths, untilAge } = input;
  const rows: TimingRow[] = [];
  for (let age = TIMING_RULES.minAge; age <= TIMING_RULES.maxAge; age++) rows.push(buildRow(base, age * 12, untilAge));
  const chosen = buildRow(base, startMonths, untilAge);
  const standard = rows[TIMING_RULES.standardAge - TIMING_RULES.minAge];
  let best = rows[0];
  for (const row of rows) if (row.totalAtUntil > best.totalAtUntil) best = row;
  return {
    base,
    untilAge,
    rows,
    chosen,
    monthlyDiff: chosen.monthly - standard.monthly,
    totalDiff: chosen.totalAtUntil - standard.totalAtUntil,
    best,
  };
}

/** 年齢別の受取総額の表：ages の各年齢に達した時点で、starts の各開始時期の総額。 */
export function cumulativeMatrix(base: number, starts: number[], ages: number[]): { age: number; totals: number[] }[] {
  return ages.map((age) => ({ age, totals: starts.map((s) => cumulativeAt(base, s, age * 12)) }));
}
