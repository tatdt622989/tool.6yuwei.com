import { describe, expect, it } from 'vitest';
import meta from './meta';
import {
  CALL_THRESHOLD,
  MARGIN_RULES,
  SHORT_MARGIN_MINIMUM,
  assessAccount,
  calculateMargin,
  calculateShort,
  displayPct,
  isBelowLevel,
  loanAmount,
  marginCallPrice,
  marginLadder,
  shortCallPrice,
  shortDeposit,
  shortLadder,
  validateMargin,
  validateShort,
  type MarginInput,
  type ShortInput,
} from './logic';

const margin: MarginInput = {
  buyPrice: 100,
  shares: 1000,
  loanRatioPct: 60,
  currentPrice: 100,
  interestRatePct: 6.45,
  days: 30,
  discount: 0.6,
  minFee: 20,
};

const short: ShortInput = {
  sellPrice: 100,
  shares: 1000,
  marginPct: 90,
  currentPrice: 100,
  borrowFeePct: 0.08,
  discount: 0.6,
  minFee: 20,
};

describe('rules', () => {
  it('uses the current FSC ratios', () => {
    expect(MARGIN_RULES.defaultLoanRatioPct).toBe(60);
    expect(MARGIN_RULES.defaultShortMarginPct).toBe(90);
    expect(MARGIN_RULES.clearRecordPct).toBe(166);
    expect(SHORT_MARGIN_MINIMUM.pct).toBe(150);
    expect(SHORT_MARGIN_MINIMUM.effectiveFrom).toBe('2026-11-23');
  });

  it('keeps the call threshold in one dated constant', () => {
    expect(CALL_THRESHOLD.pct).toBe(120);
    expect(CALL_THRESHOLD.effectiveFrom).toBe('2026-11-24');
    expect(CALL_THRESHOLD.noticeNo).toContain('1150207048');
    expect(CALL_THRESHOLD.noticeUrl).toMatch(/^https:\/\/www\.twse\.com\.tw\/.*893B0653E72811F19A80005056BE3760$/);
    expect(MARGIN_RULES.ladderLevels).toContain(CALL_THRESHOLD.pct);
  });
});

describe('loanAmount (未滿千元不予計算)', () => {
  it('drops the part under 1,000', () => {
    expect(loanAmount(100_000, 60)).toBe(60_000);
    expect(loanAmount(123_500, 60)).toBe(74_000); // 74,100
    expect(loanAmount(1_999, 60)).toBe(1_000); // 1,199.4
    expect(loanAmount(1_500, 60)).toBe(0); // 900
  });
  it('is immune to float error', () => {
    expect(loanAmount(55_000, 60)).toBe(33_000);
    expect(loanAmount(115_000, 60)).toBe(69_000);
  });
});

describe('shortDeposit (未滿百元以百元計)', () => {
  it('rounds up to the next 100', () => {
    expect(shortDeposit(100_000, 90)).toBe(90_000);
    expect(shortDeposit(123_450, 90)).toBe(111_200); // 111,105
    expect(shortDeposit(100_001, 90)).toBe(90_100);
  });
  it('supports a raised margin ratio', () => {
    expect(shortDeposit(100_000, 130)).toBe(130_000);
  });
});

describe('calculateMargin', () => {
  it('worked example: 1 張 100 元、融資 6 成', () => {
    const r = calculateMargin(margin);
    expect(r.amount).toBe(100_000);
    expect(r.loan).toBe(60_000);
    expect(r.buyFee).toBe(85);
    expect(r.ownFunds).toBe(40_085);
    expect(r.maintenancePct).toBeCloseTo(166.667, 3);
    expect(r.callPrice).toBe(72);
    expect(r.clearPrice).toBeCloseTo(99.6, 10);
    expect(r.dropToCallPct).toBeCloseTo(-28, 10);
    expect(r.interest).toBe(318); // 60,000 × 6.45% × 30 ÷ 365 = 318.08
    expect(r.status).toBe('safe');
  });

  it('net profit at the buy price is the round-trip cost plus interest', () => {
    const r = calculateMargin(margin);
    // 賣出手續費 85、證交稅 300、利息 318、買進手續費 85
    expect(r.equityAfterSale).toBe(100_000 - 85 - 300 - 60_000 - 318);
    expect(r.netProfit).toBe(-(85 + 85 + 300 + 318));
  });

  it('leverage: a 10% rise is about a 25% return on own funds', () => {
    const r = calculateMargin({ ...margin, currentPrice: 110, days: 0 });
    expect(r.netProfit).toBe(110_000 - 94 - 330 - 60_000 - 40_085);
    expect(r.returnOnOwnPct).toBeGreaterThan(23);
    expect(r.returnOnOwnPct).toBeLessThan(25);
  });

  it.each([
    [75, 125, false, 'near'],
    [72, 120, false, 'at'],
    [69, 115, true, 'below'],
    [90, 150, false, 'above'],
    [71.99, 119.98333, true, 'below'],
    [72.01, 120.01667, false, 'near'],
    [78, 130, false, 'above'],
    [100, 166.66667, false, 'clear'],
  ] as const)('現價 %d 元：維持率 %d%%，低於門檻 = %s', (currentPrice, pct, below, level) => {
    const r = calculateMargin({ ...margin, currentPrice });
    const account = assessAccount(r, null);
    expect(r.maintenancePct).toBeCloseTo(pct, 4);
    expect(account.maintenancePct).toBeCloseTo(pct, 4);
    expect(account.belowThreshold).toBe(below);
    expect(account.level).toBe(level);
    expect(r.status === 'call').toBe(below);
  });

  it('judges on the unrounded market value', () => {
    // 71.9999 × 1,000 = 71,999.9 元，四捨五入到元會變成 72,000（120%）
    const r = calculateMargin({ ...margin, currentPrice: 71.9999 });
    expect(r.marketValue).toBe(72_000);
    expect(r.maintenancePct).toBeLessThan(120);
    expect(r.status).toBe('call');
    expect(assessAccount(r, null).belowThreshold).toBe(true);
  });

  it('call price does not depend on current price', () => {
    expect(calculateMargin({ ...margin, currentPrice: 50 }).callPrice).toBe(72);
  });

  it('上櫃 also 60%: same numbers; a cut ratio (處置股 5 成) raises the cushion', () => {
    const cut = calculateMargin({ ...margin, loanRatioPct: 50 });
    expect(cut.loan).toBe(50_000);
    expect(cut.maintenancePct).toBeCloseTo(200, 10);
    expect(cut.callPrice).toBeCloseTo(60, 10);
  });
});

describe('marginLadder', () => {
  it('maps maintenance levels to prices', () => {
    const rows = marginLadder(60_000, 1000, 100);
    const at = (lvl: number) => rows.find((r) => r.levelPct === lvl)!;
    expect(at(200).price).toBeCloseTo(120, 10);
    expect(at(166).price).toBeCloseTo(99.6, 10);
    expect(at(130).price).toBeCloseTo(78, 10);
    expect(at(120).price).toBeCloseTo(72, 10);
    expect(at(100).price).toBeCloseTo(60, 10);
    expect(at(120).changePct).toBeCloseTo(-28, 10);
    expect(rows).toHaveLength(MARGIN_RULES.ladderLevels.length);
  });
});

describe('calculateShort', () => {
  it('worked example: 融券 1 張 100 元、保證金 9 成', () => {
    const r = calculateShort(short);
    expect(r.amount).toBe(100_000);
    expect(r.deposit).toBe(90_000);
    expect(r.sellFee).toBe(85);
    expect(r.tax).toBe(300);
    expect(r.borrowFee).toBe(80);
    expect(r.collateral).toBe(99_535);
    expect(r.maintenancePct).toBeCloseTo(189.535, 3);
    expect(r.callPrice).toBeCloseTo(189_535 / 1.2 / 1000, 10);
    expect(r.status).toBe('safe');
  });

  it('a price rise erodes the ratio and triggers a call', () => {
    // 臨界價 157.95 元：150 元是 126.4%，未低於；160 元是 118.5%，低於
    const above = calculateShort({ ...short, currentPrice: 150 });
    expect(above.maintenancePct).toBeCloseTo(126.357, 3);
    expect(above.status).toBe('warning');
    const r = calculateShort({ ...short, currentPrice: 160 });
    expect(r.maintenancePct).toBeCloseTo(118.459, 3);
    expect(r.status).toBe('call');
    expect(r.netProfit).toBeLessThan(-60_000);
  });

  it('profit when the price falls', () => {
    const r = calculateShort({ ...short, currentPrice: 90 });
    // 100,000 − 90,000 − 85 − 300 − 80 − 回補手續費 76（76.95）
    expect(r.netProfit).toBe(10_000 - 85 - 300 - 80 - 76);
    expect(r.returnOnDepositPct).toBeCloseTo((r.netProfit / 90_000) * 100, 10);
  });
});

describe('shortLadder', () => {
  it('higher price means lower ratio', () => {
    const rows = shortLadder(189_535, 1000, 100);
    const at = (lvl: number) => rows.find((r) => r.levelPct === lvl)!;
    expect(at(130).price).toBeCloseTo(145.796, 3);
    expect(at(200).price).toBeLessThan(at(130).price);
  });
});

describe('call prices', () => {
  it('融資：融資金額 × 1.2 ÷ 股數', () => {
    expect(marginCallPrice(60_000, 1000)).toBe(72);
    expect(marginCallPrice(74_000, 1000)).toBeCloseTo(88.8, 10); // 123.5 元買進，融資 74,100 捨去 100
  });
  it('融券：（擔保品＋保證金）÷ 1.2 ÷ 股數', () => {
    expect(shortCallPrice(120_000, 1000)).toBe(100);
  });
});

describe('isBelowLevel', () => {
  it('is false exactly at the threshold, whatever the price', () => {
    for (let loan = 1000; loan <= 300_000; loan += 1000) {
      const at = marginCallPrice(loan, 1000) * 1000;
      expect(isBelowLevel(at, loan)).toBe(false);
      expect(isBelowLevel(at - 0.01, loan)).toBe(true);
    }
    expect(isBelowLevel(120_000, 100_000)).toBe(false);
    expect(isBelowLevel(119_999.99, 100_000)).toBe(true);
  });
});

describe('displayPct', () => {
  it('never shows a ratio under the threshold as the threshold', () => {
    expect(displayPct(166.6667)).toBe(166.7);
    expect(displayPct(120)).toBe(120);
    expect(displayPct(119.94)).toBe(119.9);
    expect(displayPct(119.96)).toBe(119.96);
    expect(displayPct(119.99999)).toBe(119.99);
  });
});

describe('assessAccount', () => {
  it('combines margin and short positions per 操作辦法第 53 條', () => {
    const m = calculateMargin(margin);
    const s = calculateShort(short);
    expect(assessAccount(m, s).maintenancePct).toBeCloseTo(((100_000 + 189_535) / 160_000) * 100, 10);
  });
  it('one side past its own call price is not a call while the account is above 120%', () => {
    const m = calculateMargin({ ...margin, currentPrice: 69 });
    const s = calculateShort(short);
    expect(m.status).toBe('call');
    const account = assessAccount(m, s); // (69,000 + 189,535) ÷ 160,000 = 161.6%
    expect(account.maintenancePct).toBeCloseTo(161.584, 3);
    expect(account.belowThreshold).toBe(false);
  });
  it('one side above 120% does not save an account that is below it', () => {
    const m = calculateMargin({ ...margin, currentPrice: 75 }); // 125%
    const s = calculateShort({ ...short, currentPrice: 170 }); // 111.5%
    expect(m.status).toBe('warning');
    const account = assessAccount(m, s); // (75,000 + 189,535) ÷ 230,000 = 115.0%
    expect(account.maintenancePct).toBeCloseTo(115.015, 3);
    expect(account.belowThreshold).toBe(true);
  });
  it('falls back to a single side', () => {
    const m = calculateMargin(margin);
    expect(assessAccount(m, null).maintenancePct).toBeCloseTo(m.maintenancePct, 10);
    expect(Number.isNaN(assessAccount(null, null).maintenancePct)).toBe(true);
    expect(assessAccount(null, null).belowThreshold).toBe(false);
  });
});

describe('page text', () => {
  const text = JSON.stringify(meta);
  it('states the threshold used by the calculator', () => {
    expect(text).toContain(`低於 ${CALL_THRESHOLD.pct}% 才追繳`);
    expect(text).toContain(`融資金額 × ${CALL_THRESHOLD.pct / 100} ÷ 股數`);
    expect(text).toContain(`買進價的 ${(CALL_THRESHOLD.pct * MARGIN_RULES.defaultLoanRatioPct) / 100}%`);
  });
  it('mentions 130% only as the old threshold or the old short margin', () => {
    const mentions = text.match(/.{0,12}130%/g) ?? [];
    for (const m of mentions) expect(m).toMatch(/最低標準從|舊標準|日到 22 日是/);
    expect(text).not.toMatch(/1\.3 ÷|0\.78|跌約 22%/);
  });
});

describe('validation', () => {
  it('accepts defaults', () => {
    expect(validateMargin(margin)).toBeNull();
    expect(validateShort(short)).toBeNull();
  });
  it('rejects bad margin input', () => {
    expect(validateMargin({ ...margin, buyPrice: 0 })).toMatch(/買進價/);
    expect(validateMargin({ ...margin, shares: 1.5 })).toMatch(/整數/);
    expect(validateMargin({ ...margin, loanRatioPct: 0 })).toMatch(/成數/);
    expect(validateMargin({ ...margin, loanRatioPct: 120 })).toMatch(/成數/);
    expect(validateMargin({ ...margin, currentPrice: -1 })).toMatch(/目前股價/);
    expect(validateMargin({ ...margin, interestRatePct: -1 })).toMatch(/利率/);
    expect(validateMargin({ ...margin, days: -1 })).toMatch(/天數/);
    expect(validateMargin({ ...margin, shares: 10, buyPrice: 100 })).toMatch(/千元/);
    expect(validateMargin({ ...margin, discount: 0 })).toMatch(/折數/);
    expect(validateMargin({ ...margin, minFee: -1 })).toMatch(/最低/);
  });
  it('rejects bad short input', () => {
    expect(validateShort({ ...short, sellPrice: 0 })).toMatch(/賣出價/);
    expect(validateShort({ ...short, shares: 0 })).toMatch(/股數/);
    expect(validateShort({ ...short, shares: 2.5 })).toMatch(/整數/);
    expect(validateShort({ ...short, marginPct: 0 })).toMatch(/保證金/);
    expect(validateShort({ ...short, currentPrice: 0 })).toMatch(/目前股價/);
    expect(validateShort({ ...short, borrowFeePct: -0.1 })).toMatch(/手續費/);
  });
});
