import { describe, expect, it } from 'vitest';
import {
  addMonths,
  annuityPayment,
  bandIndex,
  calculateCarCost,
  carCostProblem,
  DEFAULT_SALARY_SHARE_PCT,
  EV_LICENSE_TAX_EXEMPT_UNTIL,
  evTaxableShare,
  FUEL_FEE_GASOLINE,
  fuelFeeByCc,
  LICENSE_TAX_CC,
  LICENSE_TAX_EV_HP,
  licenseTaxByCc,
  licenseTaxByHp,
  PRESETS,
  resaleValue,
  SOURCES,
  summarizeLoan,
  type CarCostInput,
} from './logic';

const start = { y: 2026, m: 12, d: 1 };
const input = (overrides: Partial<CarCostInput> = {}): CarCostInput => ({
  ...PRESETS.compact,
  salarySharePct: DEFAULT_SALARY_SHARE_PCT,
  evExemption: true,
  start,
  ...overrides,
});

describe('使用牌照稅：自用小客車稅額表（財政部稅務入口網，更新 115-04-09）', () => {
  it('pins every band of the table', () => {
    expect(LICENSE_TAX_CC.map((b) => [b.max, b.amount])).toEqual([
      [500, 1_620],
      [600, 2_160],
      [1_200, 4_320],
      [1_800, 7_120],
      [2_400, 11_230],
      [3_000, 15_210],
      [4_200, 28_220],
      [5_400, 46_170],
      [6_600, 69_690],
      [7_800, 117_000],
      [Infinity, 151_200],
    ]);
  });
  it('band edges are inclusive upper bounds', () => {
    expect(licenseTaxByCc(500)).toBe(1_620);
    expect(licenseTaxByCc(501)).toBe(2_160);
    expect(licenseTaxByCc(1_200)).toBe(4_320);
    expect(licenseTaxByCc(1_201)).toBe(7_120);
    expect(licenseTaxByCc(1_798)).toBe(7_120);
    expect(licenseTaxByCc(1_801)).toBe(11_230);
    expect(licenseTaxByCc(2_400)).toBe(11_230);
    expect(licenseTaxByCc(2_401)).toBe(15_210);
    expect(licenseTaxByCc(3_001)).toBe(28_220);
    expect(licenseTaxByCc(7_801)).toBe(151_200);
  });
});

describe('使用牌照稅：完全以電能為動力的自用電動小客車稅額表', () => {
  it('pins every band (HP, PS, amount)', () => {
    expect(LICENSE_TAX_EV_HP.map((b) => [b.max, b.maxPs, b.amount])).toEqual([
      [38, 38.6, 1_620],
      [56, 56.8, 2_160],
      [83, 84.2, 4_320],
      [182, 184.7, 7_120],
      [262, 265.9, 11_230],
      [322, 326.8, 15_210],
      [414, 420.2, 28_220],
      [469, 476.0, 46_170],
      [509, 516.6, 69_690],
      [Infinity, Infinity, 117_000],
    ]);
  });
  it('looks up by motor horsepower', () => {
    expect(licenseTaxByHp(38)).toBe(1_620);
    expect(licenseTaxByHp(38.1)).toBe(2_160);
    expect(licenseTaxByHp(182)).toBe(7_120);
    expect(licenseTaxByHp(182.1)).toBe(11_230);
    expect(licenseTaxByHp(262)).toBe(11_230);
    expect(licenseTaxByHp(262.1)).toBe(15_210);
    expect(licenseTaxByHp(509.1)).toBe(117_000);
    expect(licenseTaxByHp(1_000)).toBe(117_000);
  });
  it('the same amounts appear in the same order as the first ten cc bands', () => {
    expect(LICENSE_TAX_EV_HP.map((b) => b.amount)).toEqual(LICENSE_TAX_CC.slice(0, 10).map((b) => b.amount));
  });
});

describe('汽車燃料使用費：自用小客車汽油每年費額（公路使用養護安全管理費徵收及分配辦法附表二，115.5.21）', () => {
  it('pins every band of the table', () => {
    expect(FUEL_FEE_GASOLINE.map((b) => [b.max, b.amount])).toEqual([
      [500, 2_160],
      [600, 2_880],
      [1_200, 4_320],
      [1_800, 4_800],
      [2_400, 6_180],
      [3_000, 7_200],
      [3_600, 8_640],
      [4_200, 9_810],
      [4_800, 11_220],
      [5_400, 12_180],
      [6_000, 13_080],
      [6_600, 13_950],
      [7_200, 14_910],
      [Infinity, 15_720],
    ]);
  });
  it('looks up by displacement; outside the listed range uses the nearest listed band', () => {
    expect(fuelFeeByCc(200)).toBe(2_160);
    expect(fuelFeeByCc(1_200)).toBe(4_320);
    expect(fuelFeeByCc(1_500)).toBe(4_800);
    expect(fuelFeeByCc(1_998)).toBe(6_180);
    expect(fuelFeeByCc(2_401)).toBe(7_200);
    expect(fuelFeeByCc(3_600)).toBe(8_640);
    expect(fuelFeeByCc(8_000)).toBe(15_720);
    expect(fuelFeeByCc(9_000)).toBe(15_720);
  });
  it('matches the regulation formula: NT$2.5 per litre x monthly litres x 12', () => {
    // 附表一的自用小客車每月耗油量（公升）：1201–1800 cc 為 160、1801–2400 cc 為 206、2401–3000 cc 為 240。
    expect(fuelFeeByCc(1_600)).toBe(2.5 * 160 * 12);
    expect(fuelFeeByCc(2_000)).toBe(2.5 * 206 * 12);
    expect(fuelFeeByCc(2_500)).toBe(2.5 * 240 * 12);
  });
});

describe('電動車免徵使用牌照稅期限', () => {
  it('ends on 2030-12-31 (民國 119 年 12 月 31 日)', () => {
    expect(EV_LICENSE_TAX_EXEMPT_UNTIL).toEqual({ y: 2030, m: 12, d: 31 });
  });
  it('no tax while the whole holding period is inside the exemption', () => {
    expect(evTaxableShare({ y: 2027, m: 1, d: 1 }, 48)).toBe(0);
    expect(evTaxableShare({ y: 2029, m: 1, d: 1 }, 24)).toBe(0);
  });
  it('full tax when the holding period starts after the exemption', () => {
    expect(evTaxableShare({ y: 2031, m: 1, d: 1 }, 12)).toBe(1);
  });
  it('prorates by days when the holding period crosses the end date', () => {
    // 2030-01-01 起 2 年：2030 年 365 天免徵、2031 年 365 天要繳。
    expect(evTaxableShare({ y: 2030, m: 1, d: 1 }, 24)).toBeCloseTo(0.5, 10);
    // 2026-12-01 起 6 年到 2032-12-01：2031-01-01 之後有 700 天，全期 2,192 天。
    expect(evTaxableShare(start, 72)).toBeCloseTo(700 / 2_192, 10);
  });
  it('accepts another end date', () => {
    expect(evTaxableShare({ y: 2026, m: 1, d: 1 }, 12, { y: 2025, m: 12, d: 31 })).toBe(1);
  });
});

describe('helpers', () => {
  it('bandIndex falls back to the last band', () => {
    expect(bandIndex([{ max: 10, amount: 1 }], 99)).toBe(0);
  });
  it('addMonths clamps to the end of the month', () => {
    expect(addMonths({ y: 2026, m: 12, d: 1 }, 72)).toEqual({ y: 2032, m: 12, d: 1 });
    expect(addMonths({ y: 2027, m: 1, d: 31 }, 1)).toEqual({ y: 2027, m: 2, d: 28 });
    expect(addMonths({ y: 2027, m: 11, d: 15 }, 2)).toEqual({ y: 2028, m: 1, d: 15 });
  });
  it('annuityPayment textbook value', () => {
    expect(annuityPayment(1_000_000, 0.03 / 12, 84)).toBeCloseTo(13_213.3, 1);
    expect(annuityPayment(120_000, 0, 12)).toBe(10_000);
    expect(annuityPayment(0, 0.01, 12)).toBe(0);
  });
  it('resaleValue is declining balance', () => {
    expect(resaleValue(1_000_000, 10, 2)).toBeCloseTo(810_000, 6);
    expect(resaleValue(1_000_000, 0, 5)).toBe(1_000_000);
  });
  it('every source is an official https page', () => {
    for (const s of Object.values(SOURCES)) expect(s.url).toMatch(/^https:\/\/[a-z.]+\.gov\.tw\//);
  });
});

describe('summarizeLoan', () => {
  it('pays the loan off and counts all interest when owned past the term', () => {
    const loan = summarizeLoan(600_000, 3.5, 60, 96);
    expect(loan.monthlyPayment).toBeCloseTo(10_915.05, 2);
    expect(loan.totalInterest).toBeCloseTo(54_902.82, 1);
    expect(loan.interestWhileOwned).toBeCloseTo(loan.totalInterest, 6);
    expect(loan.balanceAtSale).toBe(0);
  });
  it('selling during the loan leaves a balance and less interest paid', () => {
    const loan = summarizeLoan(600_000, 3.5, 60, 24);
    expect(loan.interestWhileOwned).toBeLessThan(loan.totalInterest);
    expect(loan.balanceAtSale).toBeGreaterThan(0);
    // 已付本金 + 剩餘本金 = 貸款金額
    const principalPaid = loan.monthlyPayment * 24 - loan.interestWhileOwned;
    expect(principalPaid + loan.balanceAtSale).toBeCloseTo(600_000, 6);
  });
  it('no loan', () => {
    expect(summarizeLoan(0, 3.5, 60, 60).monthlyPayment).toBe(0);
    expect(summarizeLoan(500_000, 3.5, 0, 60).totalInterest).toBe(0);
  });
});

describe('calculateCarCost', () => {
  it('domestic compact preset', () => {
    const r = calculateCarCost(input())!;
    expect(r.licenseTaxFull).toBe(7_120);
    expect(r.licenseTaxYearly).toBe(7_120);
    expect(r.fuelFeeYearly).toBe(4_800);
    expect(r.energyYearly).toBeCloseTo((12_000 / 15) * 32.7, 6);
    expect(r.parkingYearly).toBe(36_000);
    expect(r.runningYearly).toBeCloseTo(26_160 + 7_120 + 4_800 + 25_000 + 36_000 + 12_000, 6);
    expect(r.cashMonthlyAfterLoan).toBeCloseTo(111_080 / 12, 6);
    expect(r.cashMonthlyWithLoan).toBeCloseTo(10_915.05 + 9_256.67, 1);
    expect(r.salaryBasis).toBe('cash');
    expect(r.requiredSalary).toBeCloseTo(r.cashMonthlyWithLoan / 0.2, 6);
    expect(Math.round(r.requiredSalary)).toBe(100_859);
  });
  it('ownership cost = depreciation + interest + running costs, without double counting principal', () => {
    const r = calculateCarCost(input())!;
    expect(r.resaleValue).toBeCloseTo(750_000 * 0.88 ** 8, 6);
    expect(r.depreciationTotal).toBeCloseTo(750_000 - r.resaleValue, 6);
    expect(r.ownershipTotal).toBeCloseTo(r.depreciationTotal + r.loan.totalInterest + r.runningYearly * 8, 6);
    expect(r.ownershipMonthly).toBeCloseTo(r.ownershipTotal / 96, 6);
    expect(r.costPerKm).toBeCloseTo(r.ownershipTotal / (12_000 * 8), 6);
    expect(r.depreciationYearly * 8 + r.interestYearly * 8 + r.runningYearly * 8).toBeCloseTo(r.ownershipTotal, 6);
  });
  it('numbers quoted in the article (meta.ts) for the compact preset', () => {
    const r = calculateCarCost(input())!;
    expect(Math.round(r.loan.monthlyPayment)).toBe(10_915);
    expect(Math.round(r.energyYearly)).toBe(26_160);
    expect(Math.round(r.runningYearly)).toBe(111_080);
    expect(Math.round(r.cashMonthlyAfterLoan)).toBe(9_257);
    expect(Math.round(r.cashMonthlyWithLoan)).toBe(20_172);
    expect(Math.round(r.resaleValue)).toBe(269_726);
    expect(Math.round(r.ownershipMonthly)).toBe(14_831);
    expect(r.costPerKm).toBeCloseTo(14.83, 2);
    expect(Math.ceil(calculateCarCost(input({ salarySharePct: 30 }))!.requiredSalary / 1_000)).toBe(68);
    expect(licenseTaxByCc(1_800) + fuelFeeByCc(1_800)).toBe(11_920);
    expect(licenseTaxByCc(2_000) + fuelFeeByCc(2_000)).toBe(17_410);
  });
  it('hybrid pays license tax and fuel fee by displacement like a petrol car', () => {
    const gas = calculateCarCost(input({ fuelType: 'gas', displacementCc: 1_800 }))!;
    const hybrid = calculateCarCost(input({ fuelType: 'hybrid', displacementCc: 1_800 }))!;
    expect(hybrid.licenseTaxYearly).toBe(7_120);
    expect(hybrid.fuelFeeYearly).toBe(4_800);
    expect(hybrid.runningYearly).toBeCloseTo(gas.runningYearly, 6);
  });
  it('EV: no fuel fee, license tax only for the days after 2030-12-31', () => {
    const r = calculateCarCost(input({ ...PRESETS.ev }))!;
    expect(r.fuelFeeYearly).toBe(0);
    expect(r.licenseTaxFull).toBe(11_230);
    expect(r.taxableShare).toBeCloseTo(700 / 2_192, 10);
    expect(r.licenseTaxYearly).toBeCloseTo((11_230 * 700) / 2_192, 6);
    expect(r.energyYearly).toBeCloseTo((15_000 / 6) * 5, 6);
  });
  it('EV without the exemption pays the full table amount', () => {
    const r = calculateCarCost(input({ ...PRESETS.ev, evExemption: false }))!;
    expect(r.taxableShare).toBe(1);
    expect(r.licenseTaxYearly).toBe(11_230);
  });
  it('EV sold before the exemption ends pays no license tax', () => {
    const r = calculateCarCost(input({ ...PRESETS.ev, yearsOwned: 4 }))!;
    expect(r.licenseTaxYearly).toBe(0);
  });
  it('the exemption switch does nothing for petrol cars', () => {
    const on = calculateCarCost(input({ evExemption: true }))!;
    const off = calculateCarCost(input({ evExemption: false }))!;
    expect(on.licenseTaxYearly).toBe(off.licenseTaxYearly);
  });
  it('paying in full: the salary threshold falls back to the cost including depreciation', () => {
    const r = calculateCarCost(input({ downPayment: 750_000 }))!;
    expect(r.loan.monthlyPayment).toBe(0);
    expect(r.cashMonthlyWithLoan).toBeCloseTo(r.cashMonthlyAfterLoan, 6);
    expect(r.salaryBasis).toBe('ownership');
    expect(r.burdenMonthly).toBeCloseTo(r.ownershipMonthly, 6);
    expect(r.requiredSalary).toBeCloseTo(r.ownershipMonthly / 0.2, 6);
  });
  it('loan years 0 means no loan even with a small down payment', () => {
    const r = calculateCarCost(input({ loanYears: 0 }))!;
    expect(r.loan.principal).toBe(0);
    expect(r.interestYearly).toBe(0);
  });
  it('a lower salary share raises the threshold proportionally', () => {
    const at20 = calculateCarCost(input({ salarySharePct: 20 }))!;
    const at10 = calculateCarCost(input({ salarySharePct: 10 }))!;
    expect(at10.requiredSalary).toBeCloseTo(at20.requiredSalary * 2, 6);
  });
  it('zero km gives zero energy cost and no cost per km', () => {
    const r = calculateCarCost(input({ yearlyKm: 0 }))!;
    expect(r.energyYearly).toBe(0);
    expect(r.costPerKm).toBe(0);
  });
  it('every preset is valid', () => {
    for (const preset of Object.values(PRESETS)) {
      expect(carCostProblem(input({ ...preset }))).toBeNull();
      expect(calculateCarCost(input({ ...preset }))).not.toBeNull();
      expect(preset.downPayment).toBeLessThan(preset.price);
    }
  });
});

describe('carCostProblem', () => {
  it.each([
    ['price', { price: 0 }],
    ['price', { price: Number.NaN }],
    ['down', { downPayment: 800_000 }],
    ['down', { downPayment: -1 }],
    ['rate', { loanRatePct: 31 }],
    ['loanYears', { loanYears: 11 }],
    ['power', { displacementCc: 0 }],
    ['power', { fuelType: 'ev' as const, motorHp: 0 }],
    ['km', { yearlyKm: -1 }],
    ['economy', { economy: 0 }],
    ['energyPrice', { energyPrice: -1 }],
    ['costs', { parkingMonthly: -1 }],
    ['costs', { insuranceYearly: Number.NaN }],
    ['years', { yearsOwned: 0 }],
    ['years', { yearsOwned: 31 }],
    ['depreciation', { depreciationPct: 61 }],
    ['share', { salarySharePct: 0 }],
    ['share', { salarySharePct: 101 }],
  ])('%s', (problem, overrides) => {
    expect(carCostProblem(input(overrides))).toBe(problem);
    expect(calculateCarCost(input(overrides))).toBeNull();
  });
  it('EV ignores the displacement field and petrol ignores the motor field', () => {
    expect(carCostProblem(input({ ...PRESETS.ev, displacementCc: 0 }))).toBeNull();
    expect(carCostProblem(input({ motorHp: 0 }))).toBeNull();
  });
});
