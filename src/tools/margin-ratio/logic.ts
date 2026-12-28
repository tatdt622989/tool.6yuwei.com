/**
 * 融資／融券擔保維持率、追繳臨界價與損益試算。
 *
 * 來源（查證日 2026-12-28）：
 * - 整戶擔保維持率最低標準自 2026-11-24 起由 130% 調降至 120%：
 *   證交所 115-11-23 臺證交字第 1150207048 號公告（金管會 115-11-23 金管證券字第 1150362057 號函）。
 *   https://www.twse.com.tw/zh/announcement/announcement/detail.html?893B0653E72811F19A80005056BE3760
 *   收盤後低於 120% 才通知，通知送達日起二個營業日內補繳；實施日前依 130% 發出的追繳紀錄取消、不處分擔保品，
 *   自實施日起重新計算。查證當日以「維持率」查證交所公文公告，2026-11-01 之後只有這一則，沒有後續調整。
 * - 最高融資比率六成、最低融券保證金成數 150%（2026-11-23 生效；11-09 起為 130%，再往前到 2025-05-26 為 90%）：
 *   金管會 115-11-23 金管證券字第 1150385693 號令（行政院公報）。
 *   https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg032216/ch04/type1/gov36/num7/Eg.htm
 *   個股遭處置或股價異常時，證交所／櫃買中心會調降融資比率、提高融券保證金成數，以當日公告為準。
 * - 證券商辦理有價證券買賣融資融券業務操作辦法（115.11.23 版）
 *   https://twse-regulation.twse.com.tw/m/LawContent.aspx?FID=FL007121
 *   第 49 條：融券保證金＝融券賣出成交價款 × 規定成數，未滿百元部分以百元計算。
 *   第 50 條：融資金額＝融資買進成交價款 × 規定比率，未滿千元部分不予計算。
 *   第 53 條：擔保維持率＝（融資擔保品證券市值＋融券擔保品及保證金＋抵繳有價證券或其他商品市值）
 *            ÷（融資金額＋融券標的證券市值）× 100%，適用整戶及各筆。
 *   第 54 條：整戶擔保維持率低於最低標準，證券商應即通知，委託人於通知送達之日起二個營業日內補繳差額；
 *            最低標準必要時由證交所或櫃買中心報請核定後公告調整。
 *   第 55 條：期限屆滿當日整戶維持率仍不足，自次一營業日起處分擔保品；回升至第 54 條第 1 項所定比率以上得暫不處分；
 *            處分前補繳合計達通知金額，或回升至 166% 以上，取消追繳紀錄。
 * - 融券擔保品＝賣出價款 − 手續費 − 證交稅 − 融券手續費（借券費，證金公司常見 0.08%，依券商公告）。
 * - 融資利率依券商而定（常見年利率約 6% 上下），按日計息：融資金額 × 年利率 × 天數 ÷ 365。
 */
import { brokerFee, transactionTax } from '../stock-fee-calculator/logic';

/**
 * 追繳門檻（整戶擔保維持率最低標準）。融資、融券臨界價、整戶判斷與頁面文字都讀這裡。
 * 這是因應市場波動的調整，恢復日期未公布；證交所再公告時，改這一份並更新 meta.ts 的文字。
 */
export const CALL_THRESHOLD = {
  pct: 120,
  previousPct: 130,
  effectiveFrom: '2026-11-24',
  checkedOn: '2026-12-28',
  noticeNo: '臺證交字第 1150207048 號',
  noticeUrl: 'https://www.twse.com.tw/zh/announcement/announcement/detail.html?893B0653E72811F19A80005056BE3760',
} as const;

/** 新開融券的最低保證金成數。 */
export const SHORT_MARGIN_MINIMUM = {
  pct: 150,
  effectiveFrom: '2026-11-23',
  orderUrl: 'https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg032216/ch04/type1/gov36/num7/Eg.htm',
} as const;

export const MARGIN_RULES = {
  /** 上市、上櫃最高融資比率皆為 60%。 */
  defaultLoanRatioPct: 60,
  /** 輸入框的預設值，不是現行最低成數（見 SHORT_MARGIN_MINIMUM）。 */
  defaultShortMarginPct: 90,
  clearRecordPct: 166,
  defaultBorrowFeePct: 0.08,
  stockTaxRate: 0.003,
  /** 表格列出的維持率關卡。 */
  ladderLevels: [200, 180, 166, 150, 140, 130, 120, 110, 100] as const,
} as const;

export interface FeeOptions {
  /** 手續費折扣比例 0–1。 */
  discount: number;
  minFee: number;
}

export interface MarginInput extends FeeOptions {
  buyPrice: number;
  shares: number;
  /** 融資比率 %（上市、上櫃皆為 60）。 */
  loanRatioPct: number;
  currentPrice: number;
  /** 融資年利率 %。 */
  interestRatePct: number;
  /** 已持有天數。 */
  days: number;
}

export interface MarginResult {
  amount: number;
  loan: number;
  buyFee: number;
  /** 自備款＝價金 − 融資金額 ＋ 買進手續費。 */
  ownFunds: number;
  marketValue: number;
  /** 未四捨五入到元的市值，維持率與追繳判斷用這個。 */
  exactMarketValue: number;
  /** 個股（本筆）維持率 %。 */
  maintenancePct: number;
  /** 融資追繳臨界價：維持率剛好等於追繳門檻的股價，低於它才低於門檻。 */
  callPrice: number;
  /** 維持率 166% 的股價（追繳後整戶回到此水準以上取消追繳紀錄）。 */
  clearPrice: number;
  /** 從現價到臨界價的漲跌幅 %（負數＝還能跌多少，正數＝已低於臨界價）。 */
  dropToCallPct: number;
  interest: number;
  /** 若以現價賣出：淨損益（含買賣手續費、證交稅、利息）。 */
  netProfit: number;
  /** 淨損益 ÷ 自備款。 */
  returnOnOwnPct: number;
  /** 以現價賣出還款後可拿回的金額。 */
  equityAfterSale: number;
  status: 'safe' | 'warning' | 'call';
}

export interface ShortInput extends FeeOptions {
  sellPrice: number;
  shares: number;
  /** 融券保證金成數 %。 */
  marginPct: number;
  currentPrice: number;
  /** 融券手續費（借券費）%。 */
  borrowFeePct: number;
}

export interface ShortResult {
  amount: number;
  deposit: number;
  sellFee: number;
  tax: number;
  borrowFee: number;
  /** 融券擔保品＝價款 − 手續費 − 證交稅 − 借券費。 */
  collateral: number;
  marketValue: number;
  /** 未四捨五入到元的市值，維持率與追繳判斷用這個。 */
  exactMarketValue: number;
  maintenancePct: number;
  /** 融券追繳臨界價：股價高於它，融券維持率才低於追繳門檻。 */
  callPrice: number;
  riseToCallPct: number;
  /** 以現價回補的淨損益（含回補手續費）。 */
  netProfit: number;
  returnOnDepositPct: number;
  status: 'safe' | 'warning' | 'call';
}

export interface LadderRow {
  levelPct: number;
  price: number;
  /** 相對現價的漲跌幅 %。 */
  changePct: number;
}

/** 融資金額：價金 × 比率，未滿千元不予計算。 */
export function loanAmount(amount: number, ratioPct: number): number {
  return Math.floor(Math.round(amount * ratioPct * 1e4) / 1e6 / 1000) * 1000;
}

/** 融券保證金：價金 × 成數，未滿百元以百元計。 */
export function shortDeposit(amount: number, marginPct: number): number {
  return Math.ceil(Math.round(amount * marginPct * 1e4) / 1e6 / 100) * 100;
}

/** 價格 × 股數，只去掉浮點誤差，不四捨五入到元。 */
function exactValue(price: number, shares: number): number {
  return Math.round(price * shares * 1e6) / 1e6;
}

/** 維持率（分子 ÷ 分母）是否低於 levelPct%。直接比金額，剛好等於時不會被浮點誤差誤判。 */
export function isBelowLevel(numerator: number, denominator: number, levelPct: number = CALL_THRESHOLD.pct): boolean {
  return Math.round((numerator * 100 - denominator * levelPct) * 1e4) < 0;
}

/** 維持率（分子 ÷ 分母）是否剛好等於 levelPct%。 */
function isAtLevel(numerator: number, denominator: number, levelPct: number): boolean {
  return Math.round((numerator * 100 - denominator * levelPct) * 1e4) === 0;
}

function statusOf(numerator: number, denominator: number): 'safe' | 'warning' | 'call' {
  if (isBelowLevel(numerator, denominator)) return 'call';
  if (isBelowLevel(numerator, denominator, MARGIN_RULES.clearRecordPct)) return 'warning';
  return 'safe';
}

/** 融資追繳臨界價＝融資金額 × 1.2 ÷ 股數。 */
export function marginCallPrice(loan: number, shares: number): number {
  return (loan * CALL_THRESHOLD.pct) / 100 / shares;
}

/** 融券追繳臨界價＝（擔保品＋保證金）÷ 1.2 ÷ 股數。 */
export function shortCallPrice(collateralPlusDeposit: number, shares: number): number {
  return (collateralPlusDeposit * 100) / CALL_THRESHOLD.pct / shares;
}

/** 顯示用的維持率：取一位小數；低於門檻卻會進位成門檻的，多留一位並捨去，不讓 119.96% 顯示成 120%。 */
export function displayPct(pct: number): number {
  const rounded = Math.round(pct * 10) / 10;
  if (pct < CALL_THRESHOLD.pct && rounded >= CALL_THRESHOLD.pct) return Math.min(Math.floor(pct * 100) / 100, CALL_THRESHOLD.pct - 0.01);
  return rounded;
}

function validFees(o: FeeOptions): string | null {
  if (!Number.isFinite(o.discount) || o.discount <= 0 || o.discount > 1) return '手續費折數不正確。';
  if (!Number.isFinite(o.minFee) || o.minFee < 0) return '最低手續費不可為負數。';
  return null;
}

export function validateMargin(input: MarginInput): string | null {
  if (!Number.isFinite(input.buyPrice) || input.buyPrice <= 0) return '請輸入大於 0 的融資買進價。';
  if (!Number.isFinite(input.shares) || input.shares <= 0) return '請輸入大於 0 的股數。';
  if (!Number.isInteger(input.shares)) return '股數必須是整數。';
  if (!Number.isFinite(input.loanRatioPct) || input.loanRatioPct <= 0 || input.loanRatioPct > 100)
    return '融資成數須介於 0 到 100%。';
  if (!Number.isFinite(input.currentPrice) || input.currentPrice <= 0) return '請輸入大於 0 的目前股價。';
  if (!Number.isFinite(input.interestRatePct) || input.interestRatePct < 0) return '融資利率不可為負數。';
  if (!Number.isFinite(input.days) || input.days < 0) return '持有天數不可為負數。';
  if (loanAmount(Math.round(input.buyPrice * input.shares), input.loanRatioPct) <= 0)
    return '融資金額未滿 1,000 元（未滿千元不予融資），請增加股數。';
  return validFees(input);
}

export function calculateMargin(input: MarginInput): MarginResult {
  const amount = Math.round(input.buyPrice * input.shares);
  const loan = loanAmount(amount, input.loanRatioPct);
  const buyFee = brokerFee(amount, input.discount, input.minFee);
  const ownFunds = amount - loan + buyFee;
  const marketValue = Math.round(input.currentPrice * input.shares);
  const exactMarketValue = exactValue(input.currentPrice, input.shares);
  const maintenancePct = (exactMarketValue * 100) / loan;
  const callPrice = marginCallPrice(loan, input.shares);
  const clearPrice = (loan * MARGIN_RULES.clearRecordPct) / 100 / input.shares;
  const interest = Math.round((loan * input.interestRatePct * input.days) / 100 / 365);
  const sellFee = brokerFee(marketValue, input.discount, input.minFee);
  const tax = transactionTax(marketValue, MARGIN_RULES.stockTaxRate);
  const equityAfterSale = marketValue - sellFee - tax - loan - interest;
  const netProfit = equityAfterSale - ownFunds;
  return {
    amount,
    loan,
    buyFee,
    ownFunds,
    marketValue,
    exactMarketValue,
    maintenancePct,
    callPrice,
    clearPrice,
    dropToCallPct: (callPrice / input.currentPrice - 1) * 100,
    interest,
    netProfit,
    returnOnOwnPct: (netProfit / ownFunds) * 100,
    equityAfterSale,
    status: statusOf(exactMarketValue, loan),
  };
}

/** 各維持率關卡對應的股價：價格＝維持率 × 融資金額 ÷ 股數。 */
export function marginLadder(loan: number, shares: number, currentPrice: number, levels: readonly number[] = MARGIN_RULES.ladderLevels): LadderRow[] {
  return levels.map((levelPct) => {
    const price = (levelPct / 100) * loan / shares;
    return { levelPct, price, changePct: (price / currentPrice - 1) * 100 };
  });
}

export function validateShort(input: ShortInput): string | null {
  if (!Number.isFinite(input.sellPrice) || input.sellPrice <= 0) return '請輸入大於 0 的融券賣出價。';
  if (!Number.isFinite(input.shares) || input.shares <= 0) return '請輸入大於 0 的融券股數。';
  if (!Number.isInteger(input.shares)) return '融券股數必須是整數。';
  if (!Number.isFinite(input.marginPct) || input.marginPct <= 0 || input.marginPct > 300) return '融券保證金成數須介於 0 到 300%。';
  if (!Number.isFinite(input.currentPrice) || input.currentPrice <= 0) return '請輸入大於 0 的融券目前股價。';
  if (!Number.isFinite(input.borrowFeePct) || input.borrowFeePct < 0) return '融券手續費不可為負數。';
  return validFees(input);
}

export function calculateShort(input: ShortInput): ShortResult {
  const amount = Math.round(input.sellPrice * input.shares);
  const deposit = shortDeposit(amount, input.marginPct);
  const sellFee = brokerFee(amount, input.discount, input.minFee);
  const tax = transactionTax(amount, MARGIN_RULES.stockTaxRate);
  const borrowFee = Math.round((amount * input.borrowFeePct) / 100);
  const collateral = amount - sellFee - tax - borrowFee;
  const marketValue = Math.round(input.currentPrice * input.shares);
  const exactMarketValue = exactValue(input.currentPrice, input.shares);
  const maintenancePct = ((collateral + deposit) * 100) / exactMarketValue;
  const callPrice = shortCallPrice(collateral + deposit, input.shares);
  const coverFee = brokerFee(marketValue, input.discount, input.minFee);
  const netProfit = amount - marketValue - sellFee - tax - borrowFee - coverFee;
  return {
    amount,
    deposit,
    sellFee,
    tax,
    borrowFee,
    collateral,
    marketValue,
    exactMarketValue,
    maintenancePct,
    callPrice,
    riseToCallPct: (callPrice / input.currentPrice - 1) * 100,
    netProfit,
    returnOnDepositPct: (netProfit / deposit) * 100,
    status: statusOf(collateral + deposit, exactMarketValue),
  };
}

/** 融券各維持率關卡對應的股價：價格＝（擔保品＋保證金）÷ 維持率 ÷ 股數。 */
export function shortLadder(collateralPlusDeposit: number, shares: number, currentPrice: number, levels: readonly number[] = MARGIN_RULES.ladderLevels): LadderRow[] {
  return levels.map((levelPct) => {
    const price = collateralPlusDeposit / (levelPct / 100) / shares;
    return { levelPct, price, changePct: (price / currentPrice - 1) * 100 };
  });
}

export type AccountLevel = 'below' | 'at' | 'near' | 'above' | 'clear';

export interface AccountResult {
  maintenancePct: number;
  /** below＝低於追繳門檻；at＝剛好等於；near＝高出不到 10 個百分點；clear＝166% 以上。 */
  level: AccountLevel;
  /** 只有未四捨五入的整戶維持率低於門檻才是 true。 */
  belowThreshold: boolean;
}

/** 整戶擔保維持率＝（融資擔保品市值＋融券擔保品及保證金）÷（融資金額＋融券標的市值），並與追繳門檻比較。 */
export function assessAccount(margin: MarginResult | null, short: ShortResult | null): AccountResult {
  const numerator = (margin?.exactMarketValue ?? 0) + (short ? short.collateral + short.deposit : 0);
  const denominator = (margin?.loan ?? 0) + (short?.exactMarketValue ?? 0);
  if (!(denominator > 0)) return { maintenancePct: Number.NaN, level: 'clear', belowThreshold: false };
  const belowThreshold = isBelowLevel(numerator, denominator);
  let level: AccountLevel = 'clear';
  if (belowThreshold) level = 'below';
  else if (isAtLevel(numerator, denominator, CALL_THRESHOLD.pct)) level = 'at';
  else if (isBelowLevel(numerator, denominator, CALL_THRESHOLD.pct + 10)) level = 'near';
  else if (isBelowLevel(numerator, denominator, MARGIN_RULES.clearRecordPct)) level = 'above';
  return { maintenancePct: (numerator * 100) / denominator, level, belowThreshold };
}
