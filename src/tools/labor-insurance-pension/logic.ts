/**
 * 勞保老年年金給付試算。
 *
 * 來源（查證日 2026-11-29）：
 * - 勞工保險條例第 58 條（請領年齡：98 年施行起第 10 年提高 1 歲，其後每 2 年提高 1 歲，至 65 歲為限）、
 *   第 58 條之 1（兩式擇優）、第 58 條之 2（展延增給、提前減給）。https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0050001
 * - 勞保局「老年年金給付」給付標準（2024-09-26 更新）https://www.bli.gov.tw/0019825.html
 *   (1) 平均月投保薪資 × 年資 × 0.775% + 3,000 元；(2) 平均月投保薪資 × 年資 × 1.55%，擇優發給。
 *   每延後 1 年增給 4%，最多 20%；年資滿 15 年者最多提前 5 年請領，每提前 1 年減給 4%，最多 20%。
 *   官方範例：32,000 × 35.5 × 1.55% = 17,608；32,000 × 38.33 × 1.55% = 19,012，展延 3 年 × 1.12 = 21,293；
 *   32,000 × 33 × 1.55% = 16,368，提前 3 年 × 0.88 = 14,404。
 * - 勞保局「給付標準」（2025-12-24 更新）https://www.bli.gov.tw/0004857.html
 *   平均月投保薪資按加保期間最高 60 個月平均（未滿 5 年按實際年資）；年資未滿 1 年依實際加保月數按比例計算，
 *   未滿 30 日以 1 個月計；提前、延後未滿 1 年依實際月數按比例計算。老年一次金：平均月投保薪資 × 給付月數，
 *   每滿 1 年 1 個月，60 歲以後年資最多以 5 年計。
 * - 勞保局 FAQ「想幾歲領老年年金？先算出生年次！」https://www.bli.gov.tw/0017389.html
 *   46 年次（1957）以前 60 歲、47 年次 61 歲、48 年次 62 歲、49 年次 63 歲、50 年次 64 歲、51 年次（1962）以後 65 歲。
 * - 勞保投保薪資最高 45,800 元（勞動部 114.11.21 令，2026 年分級表）。
 *
 * 尾數：官方範例的年資取到小數 2 位（38 年 4 個月 → 38.33），金額四捨五入到元，減給、增給以四捨五入後的金額再乘比例。
 */
import { INSURANCE_2026 } from '../salary-calculator/logic';

export const PENSION_RULES = {
  rate1Pct: 0.775,
  base1: 3_000,
  rate2Pct: 1.55,
  minYears: 15,
  stepPct: 4,
  maxShiftYears: 5,
  maxInsuredSalary: INSURANCE_2026.laborGrades[INSURANCE_2026.laborGrades.length - 1],
} as const;

/** 法定請領年齡，依西元出生年。 */
export function legalAge(birthYear: number): number {
  if (birthYear <= 1957) return 60;
  if (birthYear >= 1962) return 65;
  return 60 + (birthYear - 1957);
}

/** 年資（年＋月）換算成年，取到小數 2 位，與勞保局範例一致。 */
export function seniorityYears(years: number, months: number): number {
  return Math.round((years + months / 12) * 100) / 100;
}

export interface PensionInput {
  /** 最高 60 個月平均月投保薪資，超過上限以上限計。 */
  averageInsured: number;
  years: number;
  months: number;
  birthYear: number;
  /** 打算幾歲開始請領（整數歲）。 */
  claimAge: number;
}

export interface PensionResult {
  insured: number;
  capped: boolean;
  seniority: number;
  legalAge: number;
  formula1: number;
  formula2: number;
  better: 1 | 2;
  base: number;
  /** 正數為展延增給、負數為提前減給，單位 %。 */
  adjustPct: number;
  monthly: number;
  /** 年資未滿 15 年：只能請領老年一次金。 */
  lumpSumOnly: boolean;
  /** 老年一次金：平均月投保薪資 × 年資（每滿 1 年 1 個月）。 */
  lumpSum: number;
}

/** 提前（負）或延後（正）的年數換成增減比例，限 ±5 年、±20%。 */
export function adjustPct(claimAge: number, legal: number): number {
  const shift = Math.max(-PENSION_RULES.maxShiftYears, Math.min(PENSION_RULES.maxShiftYears, claimAge - legal));
  return shift * PENSION_RULES.stepPct;
}

export function validatePension(input: PensionInput): string | null {
  const { averageInsured, years, months, birthYear, claimAge } = input;
  if (!Number.isFinite(averageInsured) || averageInsured <= 0) return '請輸入平均月投保薪資。';
  if (!Number.isFinite(years) || years < 0 || years > 60 || !Number.isInteger(years)) return '投保年資的「年」請輸入 0 到 60 的整數。';
  if (!Number.isFinite(months) || months < 0 || months > 11 || !Number.isInteger(months)) return '投保年資的「月」請輸入 0 到 11 的整數。';
  if (years === 0 && months === 0) return '投保年資不能是 0。';
  if (!Number.isInteger(birthYear) || birthYear < 1930 || birthYear > 2010) return '出生年請輸入西元年，例如 1980。';
  const legal = legalAge(birthYear);
  if (!Number.isInteger(claimAge) || claimAge < legal - PENSION_RULES.maxShiftYears || claimAge > 100)
    return `請領年齡最早是法定年齡 ${legal} 歲提前 5 年，也就是 ${legal - PENSION_RULES.maxShiftYears} 歲。`;
  return null;
}

export function calculatePension(input: PensionInput): PensionResult | null {
  if (validatePension(input)) return null;
  const capped = input.averageInsured > PENSION_RULES.maxInsuredSalary;
  const insured = Math.min(input.averageInsured, PENSION_RULES.maxInsuredSalary);
  const seniority = seniorityYears(input.years, input.months);
  const legal = legalAge(input.birthYear);
  const formula1 = Math.round((insured * seniority * PENSION_RULES.rate1Pct) / 100 + PENSION_RULES.base1);
  const formula2 = Math.round((insured * seniority * PENSION_RULES.rate2Pct) / 100);
  const better = formula2 >= formula1 ? 2 : 1;
  const base = Math.max(formula1, formula2);
  const pct = adjustPct(input.claimAge, legal);
  const monthly = Math.round((base * (100 + pct)) / 100);
  return {
    insured,
    capped,
    seniority,
    legalAge: legal,
    formula1,
    formula2,
    better,
    base,
    adjustPct: pct,
    monthly,
    lumpSumOnly: seniority < PENSION_RULES.minYears,
    lumpSum: Math.round(insured * seniority),
  };
}

/** 同一筆年資，從最早可領（法定年齡 − 5）到展延上限（法定年齡 + 5）每一歲的月領金額。 */
export function claimAgeTable(input: PensionInput): { age: number; pct: number; monthly: number }[] {
  const r = calculatePension({ ...input, claimAge: legalAge(input.birthYear) });
  if (!r) return [];
  const rows = [];
  for (let age = r.legalAge - PENSION_RULES.maxShiftYears; age <= r.legalAge + PENSION_RULES.maxShiftYears; age++) {
    const pct = adjustPct(age, r.legalAge);
    rows.push({ age, pct, monthly: Math.round((r.base * (100 + pct)) / 100) });
  }
  return rows;
}
