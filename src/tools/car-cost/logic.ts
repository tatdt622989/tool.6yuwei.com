// 台灣養車成本：貸款、油錢或電費、使用牌照稅、汽車燃料使用費、保險、停車、保養、折舊，
// 以及「月薪要多少才養得起」的經驗法則。純函式，不碰 DOM。
//
// 官方數字的出處（2026-12-01 查閱）：
// 1. 使用牌照稅：財政部稅務入口網「壹、認識使用牌照稅」（更新日期 115-04-09）的小客車稅額表，
//    對應使用牌照稅法第 6 條附表一（小客車）與附表四（完全以電能為動力之電動小客車）。
//    https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-saving-manual/local/vehicle-license-tax/2Jv5NBY
// 2. 電動車免徵使用牌照稅期限：使用牌照稅法第 5 條第 2 項第 1 款（115 年 1 月 28 日修正）：
//    直轄市及縣（市）政府「得」對完全以電能為動力之電動汽車免徵，自 101 年 1 月 6 日起至 119 年 12 月 31 日止。
//    https://law.moj.gov.tw/LawClass/LawAll.aspx?PCODE=G0340095
// 3. 汽車燃料使用費：交通部「公路使用養護安全管理費徵收及分配辦法」（115 年 5 月 21 日修正，
//    原名「汽車燃料使用費徵收及分配辦法」）第 3 條附表二的自用小客車每年費額、第 4 條第 1 項第 6 款電動汽車免徵。
//    交通部公路局監理法規檢索系統：https://www.mvdis.gov.tw/webMvdisLaw/LawArticle.aspx?LawID=F0004036
//    全國法規資料庫：https://law.moj.gov.tw/LawClass/LawAll.aspx?PCODE=K0040007

export const SOURCES = {
  licenseTax: {
    title: '財政部稅務入口網「認識使用牌照稅」稅額表',
    url: 'https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-saving-manual/local/vehicle-license-tax/2Jv5NBY',
  },
  licenseTaxLaw: {
    title: '使用牌照稅法第 5 條、第 6 條',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCODE=G0340095',
  },
  fuelFee: {
    title: '交通部公路局監理法規檢索系統「公路使用養護安全管理費徵收及分配辦法」附表二',
    url: 'https://www.mvdis.gov.tw/webMvdisLaw/LawArticle.aspx?LawID=F0004036',
  },
} as const;

/** 本檔官方數字的查閱日期。 */
export const DATA_CHECKED = '2026-12-01';

export interface Band {
  /** 級距上限（含）；最高一級為 Infinity。 */
  max: number;
  /** 全年金額（元）。 */
  amount: number;
}

/** 使用牌照稅：自用小客車（每車乘人座位 9 人以下），依汽缸總排氣量（立方公分），全年稅額。 */
export const LICENSE_TAX_CC: readonly Band[] = [
  { max: 500, amount: 1_620 },
  { max: 600, amount: 2_160 },
  { max: 1_200, amount: 4_320 },
  { max: 1_800, amount: 7_120 },
  { max: 2_400, amount: 11_230 },
  { max: 3_000, amount: 15_210 },
  { max: 4_200, amount: 28_220 },
  { max: 5_400, amount: 46_170 },
  { max: 6_600, amount: 69_690 },
  { max: 7_800, amount: 117_000 },
  { max: Infinity, amount: 151_200 },
];

export interface EvBand extends Band {
  /** 同一級距的公制馬力（PS）上限，稅額表並列兩種單位。 */
  maxPs: number;
}

/** 使用牌照稅：完全以電能為動力的自用電動小客車，依馬達最大馬力（英制馬力 HP），全年稅額。 */
export const LICENSE_TAX_EV_HP: readonly EvBand[] = [
  { max: 38, maxPs: 38.6, amount: 1_620 },
  { max: 56, maxPs: 56.8, amount: 2_160 },
  { max: 83, maxPs: 84.2, amount: 4_320 },
  { max: 182, maxPs: 184.7, amount: 7_120 },
  { max: 262, maxPs: 265.9, amount: 11_230 },
  { max: 322, maxPs: 326.8, amount: 15_210 },
  { max: 414, maxPs: 420.2, amount: 28_220 },
  { max: 469, maxPs: 476.0, amount: 46_170 },
  { max: 509, maxPs: 516.6, amount: 69_690 },
  { max: Infinity, maxPs: Infinity, amount: 117_000 },
];

/**
 * 汽車燃料使用費（115 年 5 月 21 日起法規名稱為「公路使用養護安全管理費」）：自用小客車、汽油，每年費額。
 * 附表一備註 2：排氣量大於表列者照最高一級、小於表列者照最低一級計算，所以首尾兩級沒有上下限。
 */
export const FUEL_FEE_GASOLINE: readonly Band[] = [
  { max: 500, amount: 2_160 },
  { max: 600, amount: 2_880 },
  { max: 1_200, amount: 4_320 },
  { max: 1_800, amount: 4_800 },
  { max: 2_400, amount: 6_180 },
  { max: 3_000, amount: 7_200 },
  { max: 3_600, amount: 8_640 },
  { max: 4_200, amount: 9_810 },
  { max: 4_800, amount: 11_220 },
  { max: 5_400, amount: 12_180 },
  { max: 6_000, amount: 13_080 },
  { max: 6_600, amount: 13_950 },
  { max: 7_200, amount: 14_910 },
  { max: Infinity, amount: 15_720 },
];

export interface YMD {
  y: number;
  m: number;
  d: number;
}

/** 電動汽車得免徵使用牌照稅的最後一天：民國 119 年 12 月 31 日。 */
export const EV_LICENSE_TAX_EXEMPT_UNTIL: YMD = { y: 2030, m: 12, d: 31 };

export type FuelType = 'gas' | 'hybrid' | 'ev';

export function bandIndex(bands: readonly Band[], value: number): number {
  const i = bands.findIndex((b) => value <= b.max);
  return i === -1 ? bands.length - 1 : i;
}

/** 汽油車與油電車的全年使用牌照稅（油電車有引擎，照排氣量課徵，不在免徵範圍）。 */
export function licenseTaxByCc(cc: number): number {
  return LICENSE_TAX_CC[bandIndex(LICENSE_TAX_CC, cc)].amount;
}

/** 電動小客車的全年使用牌照稅（免徵期限過後，或所在縣市未免徵時適用）。 */
export function licenseTaxByHp(hp: number): number {
  return LICENSE_TAX_EV_HP[bandIndex(LICENSE_TAX_EV_HP, hp)].amount;
}

/** 汽油車與油電車的全年汽車燃料使用費；電動汽車免徵。 */
export function fuelFeeByCc(cc: number): number {
  return FUEL_FEE_GASOLINE[bandIndex(FUEL_FEE_GASOLINE, cc)].amount;
}

const DAY = 86_400_000;
const utc = (d: YMD) => Date.UTC(d.y, d.m - 1, d.d);

/** 加上月數；遇到月底不存在的日期（如 1/31 加 1 個月）退到該月最後一天。 */
export function addMonths(date: YMD, months: number): YMD {
  const total = date.y * 12 + (date.m - 1) + months;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { y, m, d: Math.min(date.d, last) };
}

/**
 * 持有期間（start 起算 months 個月）中，落在電動車免徵期限之後的日數比例（0–1）。
 * 使用牌照稅按日計算，所以期限後的那一段才需要繳稅。
 */
export function evTaxableShare(start: YMD, months: number, exemptUntil: YMD = EV_LICENSE_TAX_EXEMPT_UNTIL): number {
  if (months <= 0) return 0;
  const from = utc(start);
  const to = utc(addMonths(start, months));
  const firstTaxable = utc(exemptUntil) + DAY;
  const taxable = Math.max(0, to - Math.max(from, firstTaxable));
  return taxable / (to - from);
}

/** 本息平均攤還的每月月付金。 */
export function annuityPayment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
}

export interface LoanSummary {
  principal: number;
  months: number;
  monthlyPayment: number;
  totalInterest: number;
  /** 持有期間內實際付出的利息（比貸款期早賣車時，小於 totalInterest）。 */
  interestWhileOwned: number;
  /** 賣車時還沒還完的本金；貸款期內賣車才大於 0。 */
  balanceAtSale: number;
}

export function summarizeLoan(principal: number, ratePct: number, months: number, ownedMonths: number): LoanSummary {
  if (principal <= 0 || months <= 0) {
    return { principal: 0, months: 0, monthlyPayment: 0, totalInterest: 0, interestWhileOwned: 0, balanceAtSale: 0 };
  }
  const r = ratePct / 100 / 12;
  const monthlyPayment = annuityPayment(principal, r, months);
  let balance = principal;
  let interestWhileOwned = 0;
  const paidMonths = Math.min(months, ownedMonths);
  for (let i = 0; i < paidMonths; i++) {
    const interest = balance * r;
    interestWhileOwned += interest;
    balance -= monthlyPayment - interest;
  }
  return {
    principal,
    months,
    monthlyPayment,
    totalInterest: monthlyPayment * months - principal,
    interestWhileOwned,
    balanceAtSale: paidMonths >= months ? 0 : Math.max(0, balance),
  };
}

/** 餘額遞減法估計的殘值：每年比前一年少 depreciationPct%。這是估計方法，不是官方或市場行情。 */
export function resaleValue(price: number, depreciationPct: number, years: number): number {
  return price * (1 - depreciationPct / 100) ** years;
}

export interface CarCostInput {
  /** 車價（元），含配備與領牌前的一次性費用也可以一起算進來。 */
  price: number;
  /** 頭期款（元）。 */
  downPayment: number;
  loanRatePct: number;
  /** 貸款年數；0 代表不貸款。 */
  loanYears: number;
  fuelType: FuelType;
  /** 汽缸總排氣量（立方公分）；汽油車與油電車使用。 */
  displacementCc: number;
  /** 馬達最大馬力（英制 HP）；電動車使用。 */
  motorHp: number;
  yearlyKm: number;
  /** 汽油車與油電車為 km/L，電動車為 km/度。 */
  economy: number;
  /** 汽油每公升或電費每度的價格（元）。 */
  energyPrice: number;
  insuranceYearly: number;
  parkingMonthly: number;
  maintenanceYearly: number;
  yearsOwned: number;
  /** 每年折舊率（%），餘額遞減。 */
  depreciationPct: number;
  /** 養車支出占月薪的上限（%），經驗法則，可調整。 */
  salarySharePct: number;
  /** 電動車是否套用免徵使用牌照稅（各縣市公告為準）。 */
  evExemption: boolean;
  /** 開始持有的日期，用來判斷持有期間有多少落在免徵期限之後。 */
  start: YMD;
}

export type CarCostProblem =
  | 'price'
  | 'down'
  | 'rate'
  | 'loanYears'
  | 'power'
  | 'km'
  | 'economy'
  | 'energyPrice'
  | 'costs'
  | 'years'
  | 'depreciation'
  | 'share';

const finite = (...values: number[]) => values.every((v) => Number.isFinite(v));

export function carCostProblem(input: CarCostInput): CarCostProblem | null {
  if (!finite(input.price) || input.price <= 0 || input.price > 1e9) return 'price';
  if (!finite(input.downPayment) || input.downPayment < 0 || input.downPayment > input.price) return 'down';
  if (!finite(input.loanRatePct) || input.loanRatePct < 0 || input.loanRatePct > 30) return 'rate';
  if (!finite(input.loanYears) || input.loanYears < 0 || input.loanYears > 10) return 'loanYears';
  const power = input.fuelType === 'ev' ? input.motorHp : input.displacementCc;
  if (!finite(power) || power <= 0 || power > 20_000) return 'power';
  if (!finite(input.yearlyKm) || input.yearlyKm < 0 || input.yearlyKm > 300_000) return 'km';
  if (!finite(input.economy) || input.economy <= 0 || input.economy > 100) return 'economy';
  if (!finite(input.energyPrice) || input.energyPrice < 0 || input.energyPrice > 1_000) return 'energyPrice';
  const costs = [input.insuranceYearly, input.parkingMonthly, input.maintenanceYearly];
  if (!finite(...costs) || costs.some((c) => c < 0 || c > 1e8)) return 'costs';
  if (!finite(input.yearsOwned) || input.yearsOwned < 1 || input.yearsOwned > 30) return 'years';
  if (!finite(input.depreciationPct) || input.depreciationPct < 0 || input.depreciationPct > 60) return 'depreciation';
  if (!finite(input.salarySharePct) || input.salarySharePct < 1 || input.salarySharePct > 100) return 'share';
  return null;
}

export interface CarCostResult {
  loan: LoanSummary;
  /** 法定全年使用牌照稅（不考慮免徵）。 */
  licenseTaxFull: number;
  /** 持有期間平均每年實際要繳的使用牌照稅。 */
  licenseTaxYearly: number;
  /** 電動車持有期間落在免徵期限之後的比例；非電動車或不套用免徵時為 1。 */
  taxableShare: number;
  fuelFeeYearly: number;
  energyYearly: number;
  parkingYearly: number;
  /** 每年固定開銷：能源、牌照稅、燃料費、保險、停車、保養；不含貸款與折舊。 */
  runningYearly: number;
  /** 貸款期間每月要拿出來的現金：月付金 + 每月平均開銷。 */
  cashMonthlyWithLoan: number;
  /** 貸款繳清後（或不貸款時）每月要拿出來的現金。 */
  cashMonthlyAfterLoan: number;
  resaleValue: number;
  depreciationTotal: number;
  depreciationYearly: number;
  /** 持有期間平均每年的貸款利息。 */
  interestYearly: number;
  /** 持有總成本：折舊 + 持有期間利息 + 固定開銷；本金已反映在折舊裡，不重複計算。 */
  ownershipTotal: number;
  ownershipYearly: number;
  ownershipMonthly: number;
  costPerKm: number;
  /** 月薪門檻用哪個數字當負擔：貸款期間現金支出，或含折舊的平均成本，取較高者。 */
  salaryBasis: 'cash' | 'ownership';
  burdenMonthly: number;
  requiredSalary: number;
}

export function calculateCarCost(input: CarCostInput): CarCostResult | null {
  if (carCostProblem(input)) return null;
  const ev = input.fuelType === 'ev';
  const ownedMonths = Math.round(input.yearsOwned * 12);
  const years = ownedMonths / 12;

  const loan = summarizeLoan(input.price - input.downPayment, input.loanRatePct, Math.round(input.loanYears * 12), ownedMonths);

  const licenseTaxFull = ev ? licenseTaxByHp(input.motorHp) : licenseTaxByCc(input.displacementCc);
  const taxableShare = ev && input.evExemption ? evTaxableShare(input.start, ownedMonths) : 1;
  const licenseTaxYearly = licenseTaxFull * taxableShare;
  const fuelFeeYearly = ev ? 0 : fuelFeeByCc(input.displacementCc);
  const energyYearly = (input.yearlyKm / input.economy) * input.energyPrice;
  const parkingYearly = input.parkingMonthly * 12;
  const runningYearly = energyYearly + licenseTaxYearly + fuelFeeYearly + input.insuranceYearly + parkingYearly + input.maintenanceYearly;

  const cashMonthlyAfterLoan = runningYearly / 12;
  const cashMonthlyWithLoan = loan.monthlyPayment + cashMonthlyAfterLoan;

  const resale = resaleValue(input.price, input.depreciationPct, years);
  const depreciationTotal = input.price - resale;
  const ownershipTotal = depreciationTotal + loan.interestWhileOwned + runningYearly * years;
  const ownershipMonthly = ownershipTotal / ownedMonths;
  const totalKm = input.yearlyKm * years;

  const salaryBasis = cashMonthlyWithLoan >= ownershipMonthly ? 'cash' : 'ownership';
  const burdenMonthly = Math.max(cashMonthlyWithLoan, ownershipMonthly);

  return {
    loan,
    licenseTaxFull,
    licenseTaxYearly,
    taxableShare,
    fuelFeeYearly,
    energyYearly,
    parkingYearly,
    runningYearly,
    cashMonthlyWithLoan,
    cashMonthlyAfterLoan,
    resaleValue: resale,
    depreciationTotal,
    depreciationYearly: depreciationTotal / years,
    interestYearly: loan.interestWhileOwned / years,
    ownershipTotal,
    ownershipYearly: ownershipTotal / years,
    ownershipMonthly,
    costPerKm: totalKm > 0 ? ownershipTotal / totalKm : 0,
    salaryBasis,
    burdenMonthly,
    requiredSalary: burdenMonthly / (input.salarySharePct / 100),
  };
}

export type PresetId = 'compact' | 'suv' | 'ev';

/** 預設情境的車輛與開銷欄位；月薪比例與持有日期不屬於情境。 */
export type PresetValues = Omit<CarCostInput, 'salarySharePct' | 'evExemption' | 'start'>;

/**
 * 可編輯的示意情境。全部是方便起算的整數假設，不是任何車款的官方售價、油耗或保費；
 * 汽油預設 32.7 元為 2026 年 11 月 30 日當週台灣中油 95 無鉛汽油參考零售價，電價為自行假設的平均每度價格。
 */
export const PRESETS: Record<PresetId, PresetValues> = {
  compact: {
    price: 750_000,
    downPayment: 150_000,
    loanRatePct: 3.5,
    loanYears: 5,
    fuelType: 'gas',
    displacementCc: 1_500,
    motorHp: 200,
    yearlyKm: 12_000,
    economy: 15,
    energyPrice: 32.7,
    insuranceYearly: 25_000,
    parkingMonthly: 3_000,
    maintenanceYearly: 12_000,
    yearsOwned: 8,
    depreciationPct: 12,
  },
  suv: {
    price: 1_800_000,
    downPayment: 540_000,
    loanRatePct: 3.5,
    loanYears: 5,
    fuelType: 'gas',
    displacementCc: 2_000,
    motorHp: 200,
    yearlyKm: 15_000,
    economy: 11,
    energyPrice: 32.7,
    insuranceYearly: 45_000,
    parkingMonthly: 4_000,
    maintenanceYearly: 25_000,
    yearsOwned: 6,
    depreciationPct: 12,
  },
  ev: {
    price: 1_700_000,
    downPayment: 500_000,
    loanRatePct: 3.5,
    loanYears: 5,
    fuelType: 'ev',
    displacementCc: 2_000,
    motorHp: 262,
    yearlyKm: 15_000,
    economy: 6,
    energyPrice: 5,
    insuranceYearly: 50_000,
    parkingMonthly: 4_000,
    maintenanceYearly: 8_000,
    yearsOwned: 6,
    depreciationPct: 15,
  },
};

/** 月薪比例的預設值（%）：經驗法則，不是官方或金融機構的標準。 */
export const DEFAULT_SALARY_SHARE_PCT = 20;
