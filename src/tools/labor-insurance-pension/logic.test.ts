import { describe, expect, it } from 'vitest';
import { adjustPct, calculatePension, claimAgeTable, legalAge, seniorityYears, validatePension, type PensionInput } from './logic';

const base: PensionInput = { averageInsured: 45_800, years: 40, months: 0, birthYear: 1980, claimAge: 65 };

describe('legalAge', () => {
  it('依出生年次：46 年次以前 60 歲，47～50 年次 61～64 歲，51 年次以後 65 歲', () => {
    expect(legalAge(1957)).toBe(60);
    expect(legalAge(1958)).toBe(61);
    expect(legalAge(1959)).toBe(62);
    expect(legalAge(1960)).toBe(63);
    expect(legalAge(1961)).toBe(64);
    expect(legalAge(1962)).toBe(65);
    expect(legalAge(1990)).toBe(65);
  });
});

describe('seniorityYears', () => {
  it('取到小數 2 位', () => {
    expect(seniorityYears(38, 4)).toBe(38.33);
    expect(seniorityYears(35, 6)).toBe(35.5);
  });
});

describe('勞保局官方範例（平均月投保薪資 32,000）', () => {
  it('35 年 6 個月 → 17,608', () => {
    const r = calculatePension({ averageInsured: 32_000, years: 35, months: 6, birthYear: 1956, claimAge: 60 })!;
    expect(r.formula2).toBe(17_608);
    expect(r.monthly).toBe(17_608);
  });
  it('38 年 4 個月 → 19,012，展延 3 年 × 1.12 → 21,293', () => {
    const r = calculatePension({ averageInsured: 32_000, years: 38, months: 4, birthYear: 1956, claimAge: 63 })!;
    expect(r.base).toBe(19_012);
    expect(r.adjustPct).toBe(12);
    expect(r.monthly).toBe(21_293);
  });
  it('33 年 → 16,368，提前 3 年 × 0.88 → 14,404', () => {
    const r = calculatePension({ averageInsured: 32_000, years: 33, months: 0, birthYear: 1956, claimAge: 57 })!;
    expect(r.base).toBe(16_368);
    expect(r.adjustPct).toBe(-12);
    expect(r.monthly).toBe(14_404);
  });
});

describe('calculatePension', () => {
  it('頂薪 45,800、40 年、65 歲 → 28,396', () => {
    const r = calculatePension(base)!;
    expect(r.formula1).toBe(17_198);
    expect(r.formula2).toBe(28_396);
    expect(r.better).toBe(2);
    expect(r.monthly).toBe(28_396);
  });
  it('超過上限以 45,800 計', () => {
    const r = calculatePension({ ...base, averageInsured: 60_000 })!;
    expect(r.capped).toBe(true);
    expect(r.insured).toBe(45_800);
  });
  it('年資短、薪資低時第一式較高', () => {
    const r = calculatePension({ ...base, averageInsured: 20_000, years: 15 })!;
    expect(r.formula1).toBe(5_325);
    expect(r.formula2).toBe(4_650);
    expect(r.better).toBe(1);
    expect(r.monthly).toBe(5_325);
  });
  it('未滿 15 年只能領老年一次金', () => {
    const r = calculatePension({ ...base, years: 10 })!;
    expect(r.lumpSumOnly).toBe(true);
    expect(r.lumpSum).toBe(458_000);
  });
});

describe('adjustPct / claimAgeTable', () => {
  it('提前、延後都以 5 年、20% 為限', () => {
    expect(adjustPct(60, 65)).toBe(-20);
    expect(adjustPct(72, 65)).toBe(20);
  });
  it('60 歲 22,717、65 歲 28,396、70 歲 34,075', () => {
    const rows = claimAgeTable(base);
    expect(rows).toHaveLength(11);
    expect(rows[0]).toEqual({ age: 60, pct: -20, monthly: 22_717 });
    expect(rows[5]).toEqual({ age: 65, pct: 0, monthly: 28_396 });
    expect(rows[10]).toEqual({ age: 70, pct: 20, monthly: 34_075 });
  });
});

describe('validatePension', () => {
  it('擋掉早於法定年齡 5 年以上的請領年齡', () => {
    expect(validatePension({ ...base, claimAge: 59 })).toMatch('60 歲');
    expect(validatePension(base)).toBeNull();
  });
});
