import { defineToolI18n } from '../../i18n/tool';
import type { CarCostProblem, FuelType, PresetId } from './logic';

/** 稅費表與免徵期限都是台灣法規，所以目前只有 zh-TW。 */
export interface Strings {
  presets: string;
  presetNames: Record<PresetId, string>;
  presetHint: string;
  groupCar: string;
  price: string;
  down: string;
  rate: string;
  loanYears: string;
  loanYearsHint: string;
  groupTax: string;
  fuelType: string;
  fuelNames: Record<FuelType, string>;
  cc: string;
  motor: string;
  motorHint: string;
  /** {from} {to} = 英制馬力，{fromPs} {toPs} = 公制馬力，{tax} = 全年稅額。 */
  motorBand: string;
  motorFirst: string;
  motorLast: string;
  exemption: string;
  groupUse: string;
  km: string;
  insurance: string;
  insuranceHint: string;
  parking: string;
  maintenance: string;
  years: string;
  depreciation: string;
  depreciationHint: string;
  share: string;
  shareHint: string;
  salary: string;
  cashWithLoan: string;
  cashAfterLoan: string;
  ownershipMonthly: string;
  perKm: string;
  breakdown: string;
  thItem: string;
  thMonthly: string;
  thYearly: string;
  tableNote: string;
  total: string;
  resale: string;
  interest: string;
  sourcesBefore: string;
  sourceLicense: string;
  sourcesLaw: string;
  sourceLaw: string;
  sourcesFuel: string;
  sourceFuel: string;
  sourcesAfter: string;
  client: {
    /** {n} = 已格式化的整數。 */
    money: string;
    /** 月薪門檻，{n} 已進位到千元。 */
    salary: string;
    perKm: string;
    economy: Record<FuelType, string>;
    energyPrice: Record<FuelType, string>;
    economyDefault: Record<FuelType, string>;
    priceDefault: Record<FuelType, string>;
    /** {tax} {fee} */
    ccHint: string;
    /** {pct} = 月薪比例。 */
    salaryLabel: Record<'cash' | 'ownership', string>;
    rows: {
      loan: string;
      energy: Record<FuelType, string>;
      licenseTax: string;
      fuelFee: string;
      insurance: string;
      parking: string;
      maintenance: string;
      cashTotal: string;
      depreciation: string;
      interest: string;
      ownershipTotal: string;
    };
    exempt: string;
    /** {years} */
    totalLabel: string;
    /** {end} = 持有到哪一年哪一月，{years} = 期限後的年數，{tax} = 全年稅額。 */
    evPartial: string;
    evFull: string;
    evOff: string;
    /** {balance} */
    balanceNote: string;
    noLoan: string;
    errors: Record<CarCostProblem, string>;
    fallback: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    presets: '先套用一個情境',
    presetNames: { compact: '國產小車', suv: '進口休旅', ev: '電動車' },
    presetHint: '情境是方便起算的示意數字，不是任何車款的官方售價、油耗或保費，套用後每一格都可以改成自己的條件。',
    groupCar: '車價與貸款',
    price: '車價（萬元）',
    down: '頭期款（萬元）',
    rate: '貸款年利率（%）',
    loanYears: '貸款年數',
    loanYearsHint: '填 0 代表全額付現、不貸款。',
    groupTax: '動力與稅費',
    fuelType: '動力類型',
    fuelNames: { gas: '汽油', hybrid: '油電', ev: '電動車' },
    cc: '排氣量（c.c.）',
    motor: '馬達最大馬力級距',
    motorHint: '行照或原廠規格的馬達最大馬力，1 公制馬力（PS）約 0.986 英制馬力（HP）。電動車免徵汽車燃料使用費。',
    motorBand: '{from}–{to} HP（{fromPs}–{toPs} PS），{tax} 元／年',
    motorFirst: '{to} HP 以下（{toPs} PS 以下），{tax} 元／年',
    motorLast: '{from} HP 以上（{fromPs} PS 以上），{tax} 元／年',
    exemption: '套用電動車免徵使用牌照稅（到 2030 年 12 月 31 日，以車籍縣市公告為準）',
    groupUse: '用車與持有',
    km: '每年行駛里程（公里）',
    insurance: '保險（元／年）',
    insuranceHint: '強制險加任意險一年的保費。',
    parking: '停車（元／月）',
    maintenance: '保養維修（元／年）',
    years: '預計持有年數',
    depreciation: '每年折舊率（%）',
    depreciationHint: '估計值：二手價每年比前一年少幾 %，常見估法是 10% 到 20%，新車頭一兩年通常掉更多。',
    share: '養車支出占月薪上限（%）',
    shareHint: '經驗法則，不是官方或銀行標準。保守抓 10%，常見說法是 15% 到 20%，可以照自己的房租、房貸與其他開銷調整。',
    salary: '月薪要多少才養得起',
    cashWithLoan: '貸款期間每月支出',
    cashAfterLoan: '貸款繳清後每月支出',
    ownershipMonthly: '含折舊平均每月成本',
    perKm: '含折舊每公里成本',
    breakdown: '每月與每年成本明細',
    thItem: '項目',
    thMonthly: '每月',
    thYearly: '每年',
    tableNote:
      '「貸款期間現金支出」是每個月實際要拿出來的錢。貸款本金是買車本身的錢，它的成本已經反映在折舊裡，所以「含折舊的持有成本」只加利息、不重複加本金。牌照稅與燃料費一年繳一次，表中攤成每月；折舊與利息是持有期間的平均。月薪門檻取「貸款期間現金支出」與「含折舊的持有成本」較高者除以月薪比例，並進位到千元。',
    total: '持有期間總成本',
    resale: '預估賣出時車價',
    interest: '持有期間貸款利息',
    sourcesBefore: '稅費依據（2026 年 12 月 1 日查閱）：使用牌照稅取自',
    sourceLicense: '財政部稅務入口網「認識使用牌照稅」稅額表',
    sourcesLaw: '，電動車免徵期限依',
    sourceLaw: '使用牌照稅法第 5 條',
    sourcesFuel: '（各縣市政府得免徵至民國 119 年 12 月 31 日）；汽車燃料使用費取自',
    sourceFuel: '交通部公路局監理法規檢索系統「公路使用養護安全管理費徵收及分配辦法」附表二',
    sourcesAfter:
      '的自用小客車汽油費額（這筆費用原名汽車燃料使用費，2026 年 5 月 21 日起法規改用新名稱，費額表相同；電動汽車免徵）。本工具只算自用小客車、不含柴油車；油價、電價、保費、停車、保養與折舊都是你填的估計值，月薪門檻是經驗法則。結果僅供參考，實際稅費以稅務局與監理機關的繳款書為準；所有計算都在你的瀏覽器內完成。',
    client: {
      money: '{n} 元',
      salary: '約 {n} 元',
      perKm: '{n} 元／公里',
      economy: { gas: '平均油耗（km/L）', hybrid: '平均油耗（km/L）', ev: '平均電耗（km/度）' },
      energyPrice: { gas: '油價（元／公升）', hybrid: '油價（元／公升）', ev: '電價（元／度）' },
      economyDefault: { gas: '15', hybrid: '22', ev: '6' },
      priceDefault: { gas: '32.7', hybrid: '32.7', ev: '5' },
      ccHint: '這個排氣量每年的使用牌照稅 {tax} 元、汽車燃料使用費 {fee} 元。油電車有引擎，兩項都照排氣量繳。',
      salaryLabel: {
        cash: '以貸款期間每月支出不超過月薪 {pct}% 估算（經驗法則，可在上方調整）',
        ownership: '以含折舊的平均每月成本不超過月薪 {pct}% 估算（經驗法則，可在上方調整）',
      },
      rows: {
        loan: '貸款月付金（本金＋利息）',
        energy: { gas: '油錢', hybrid: '油錢', ev: '電費' },
        licenseTax: '使用牌照稅',
        fuelFee: '汽車燃料使用費',
        insurance: '保險',
        parking: '停車',
        maintenance: '保養維修',
        cashTotal: '貸款期間現金支出',
        depreciation: '折舊（平均）',
        interest: '貸款利息（平均，已含在月付金）',
        ownershipTotal: '含折舊的持有成本',
      },
      exempt: '免徵',
      totalLabel: '持有 {years} 年總成本',
      evPartial:
        '電動車免徵使用牌照稅到 2030 年 12 月 31 日。你預計持有到 {end}，期限後約 {years} 年要照稅額表每年繳 {tax} 元，表中的牌照稅是攤到整個持有期間的平均。',
      evFull: '電動車免徵使用牌照稅到 2030 年 12 月 31 日，你的持有期間都在期限內，牌照稅以 0 元計；期限後這一級每年是 {tax} 元。',
      evOff: '沒有套用免徵，牌照稅照電動小客車稅額表每年 {tax} 元計算。',
      balanceNote: '持有年數比貸款年數短：賣車時貸款還剩約 {balance} 元本金要還清，會從賣車拿回的錢裡扣掉。',
      noLoan: '不貸款',
      errors: {
        price: '請輸入車價（萬元），必須大於 0。',
        down: '頭期款要在 0 到車價之間。',
        rate: '貸款年利率請輸入 0 到 30 之間的數字。',
        loanYears: '貸款年數請輸入 0 到 10 之間的數字，0 代表不貸款。',
        power: '請輸入排氣量（c.c.），例如 1500。',
        km: '每年行駛里程請輸入 0 到 300,000 公里。',
        economy: '油耗或電耗必須大於 0。',
        energyPrice: '油價或電價不能是負數。',
        costs: '保險、停車與保養請輸入 0 以上的金額。',
        years: '預計持有年數請輸入 1 到 30 年。',
        depreciation: '每年折舊率請輸入 0 到 60 之間的數字。',
        share: '月薪比例請輸入 1 到 100 之間的數字。',
      },
      fallback: '請確認每一格都有填數字。',
    },
  },
});
