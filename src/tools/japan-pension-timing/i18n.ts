import { defineToolI18n } from '../../i18n/tool';
import type { TimingProblem } from './logic';

export interface Strings {
  baseLabel: string;
  baseHint: string;
  startYearLabel: string;
  startMonthLabel: string;
  startHint: string;
  /** Option labels of the two start-age selects: {n} = years / months. */
  yearOption: string;
  monthOption: string;
  untilLabel: string;
  untilHint: string;
  statAnnual: string;
  statDiff: string;
  tableTitle: string;
  thStart: string;
  thRate: string;
  thMonthly: string;
  thAnnual: string;
  thBreakEven: string;
  matrixTitle: string;
  thAge: string;
  matrixHint: string;
  hint: string;
  sourceBefore: string;
  sourceSep: string;
  sourceAfter: string;
  client: {
    /** '{n}円' / '{n} 日圓' */
    money: string;
    /** '{y} 歳 {m} か月' and the whole-year form '{y} 歳'. */
    age: string;
    ageYears: string;
    noChange: string;
    errors: Record<TimingProblem, string>;
    /** Result label: {start} {pct}. */
    main: string;
    mainStandard: string;
    /** Headline sentence: {base} {start} {monthly} {pct} {even}. */
    answerLate: string;
    answerEarly: string;
    answerStandard: string;
    /** {until} {best} {total} */
    best: string;
    statEvenLate: string;
    statEvenEarly: string;
    statEvenStandard: string;
    /** {until} */
    statTotal: string;
    thTotal: string;
    /** Table cells: {age}. */
    cellEvenLate: string;
    cellEvenEarly: string;
    cellEvenStandard: string;
    standardTag: string;
    bestTag: string;
    /** Matrix: column header {start}, chosen column header {start}, row label {age}. */
    colStart: string;
    colChosen: string;
    rowAge: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    baseLabel: '65 歲開始領的年金預估額（每月・日圓）',
    baseHint: '填日本年金機構「ねんきん定期便」或「ねんきんネット」上的預估年額除以 12；老齡基礎年金和老齡厚生年金可以合計。',
    startYearLabel: '打算幾歲開始領',
    startMonthLabel: '再加幾個月',
    startHint: '可選 60 歲到 75 歲。延後請領（繰下げ）要滿 66 歲才能申請，所以不能選 65 歲 1～11 個月。',
    yearOption: '{n} 歲',
    monthOption: '{n} 個月',
    untilLabel: '假設領到幾歲',
    untilHint: '用來比較總額，可填 61 到 110。',
    statAnnual: '一年合計（月額 × 12）',
    statDiff: '和 65 歲開始領相比（每月）',
    tableTitle: '60～75 歲開始領，每月領多少',
    thStart: '開始請領',
    thRate: '增減率',
    thMonthly: '每月',
    thAnnual: '一年',
    thBreakEven: '損益兩平（和 65 歲開始領比）',
    matrixTitle: '各年齡的累計領取總額',
    thAge: '年齡',
    matrixHint: '每一列最多的金額以粗體標示。累計到「滿該年齡的那個月」為止，年金從申請的下個月開始算。',
    hint: '依日本年金機構公布的增減率計算：65 歲前每提前 1 個月減 0.4%（最多減 24%），66 歲以後每延後 1 個月加 0.7%（最多加 84%），增減率終身不變。適用 1962 年 4 月 2 日以後出生的人；1962 年 4 月 1 日以前出生者提前請領為每月減 0.5%。金額是未扣稅金與社會保險費的試算，不含加給年金、振替加算、在職老齡年金停發與每年的年金額調整，實際金額以日本年金機構的核定為準。所有計算在你的瀏覽器內完成，資料不會上傳。',
    sourceBefore: '資料來源：',
    sourceSep: '、',
    sourceAfter: '（2026 年 12 月 1 日查證）。',
    client: {
      money: '{n} 日圓',
      age: '{y} 歲 {m} 個月',
      ageYears: '{y} 歲',
      noChange: '±0%',
      errors: {
        base: '請輸入 65 歲開始領的每月年金額（1,000 到 1,000,000 日圓的整數）。',
        range: '開始請領的年齡要在 60 歲到 75 歲 0 個月之間；超過 75 歲才申請，增額率也不會再增加。',
        between65and66: '延後請領（繰下げ）要滿 66 歲才能申請。在 65 歲 1～11 個月申請，會回溯到 65 歲、以原本的金額領取，請改選 65 歲或 66 歲以後。',
        until: '「假設領到幾歲」請輸入 61 到 110 的整數。',
      },
      main: '{start}開始領的每月年金（比 65 歲開始領 {pct}）',
      mainStandard: '65 歲開始領的每月年金（不增不減）',
      answerLate: '65 歲時每月 {base}的年金，延後到 {start}開始領，每月變成 {monthly}（{pct}）。領到 {even}，總額就會超過 65 歲開始領。',
      answerEarly: '65 歲時每月 {base}的年金，提前到 {start}開始領，每月變成 {monthly}（{pct}）。到 {even}時總額和 65 歲開始領相同，活得更久就是 65 歲開始領比較多。',
      answerStandard: '65 歲開始領，每月 {base}，不增不減。每提前 1 個月減 0.4%，66 歲以後每延後 1 個月加 0.7%。',
      best: '如果領到 {until} 歲，總額最多的是 {best}開始領，共 {total}（以 60～75 歲每一歲比較）。',
      statEvenLate: '總額超過 65 歲開始領的年齡',
      statEvenEarly: '總額和 65 歲開始領相同的年齡',
      statEvenStandard: '損益兩平（65 歲是比較基準）',
      statTotal: '領到 {until} 歲的總額',
      thTotal: '領到 {until} 歲的總額',
      cellEvenLate: '{age}超過',
      cellEvenEarly: '{age}打平',
      cellEvenStandard: '—（基準）',
      standardTag: '（原本）',
      bestTag: '最多',
      colStart: '{start}開始',
      colChosen: '{start}開始（你選的）',
      rowAge: '{age}',
    },
  },
  ja: {
    baseLabel: '65 歳から受け取る年金の見込額（月額・円）',
    baseHint: '「ねんきん定期便」や「ねんきんネット」の見込額（年額）を 12 で割って入力します。老齢基礎年金と老齢厚生年金の合計でかまいません。',
    startYearLabel: '受け取りを始める年齢',
    startMonthLabel: '月数',
    startHint: '60 歳から 75 歳まで選べます。繰下げは 66 歳以後に申し出るため、65 歳 1〜11 か月は選べません。',
    yearOption: '{n} 歳',
    monthOption: '{n} か月',
    untilLabel: '何歳まで受け取ると想定するか',
    untilHint: '受取総額の比較に使います（61〜110 歳）。',
    statAnnual: '年額（月額 × 12）',
    statDiff: '65 歳開始との差（月額）',
    tableTitle: '受給開始年齢ごとの年金額（60〜75 歳）',
    thStart: '受給開始',
    thRate: '増減率',
    thMonthly: '月額',
    thAnnual: '年額',
    thBreakEven: '損益分岐（65 歳開始と比較）',
    matrixTitle: '年齢別の受取総額（累計）',
    thAge: '年齢',
    matrixHint: '各行でいちばん多い金額を太字にしています。その年齢に達する月の分までの累計で、年金は請求した月の翌月分から数えています。',
    hint: '日本年金機構が公表している増減率で計算した概算です。65 歳より前は 1 か月繰り上げるごとに 0.4% 減額（最大 24%）、66 歳以後は 1 か月繰り下げるごとに 0.7% 増額（最大 84%）で、増減率は一生変わりません。昭和 37 年 4 月 2 日以降生まれの方が対象で、昭和 37 年 4 月 1 日以前生まれの方の繰上げは 1 か月あたり 0.5% の減額です。金額は税金・社会保険料を引く前の額面で、加給年金・振替加算、在職老齢年金による支給停止、毎年度の年金額改定は含みません。実際の年金額は日本年金機構の決定によります。入力した金額は送信されず、ブラウザ内だけで計算します。',
    sourceBefore: '出典：',
    sourceSep: '、',
    sourceAfter: '（2026 年 12 月 1 日確認）。',
    client: {
      money: '{n}円',
      age: '{y} 歳 {m} か月',
      ageYears: '{y} 歳',
      noChange: '±0%',
      errors: {
        base: '65 歳から受け取る年金の月額を、1,000〜1,000,000 円の整数で入力してください。',
        range: '受給開始年齢は 60 歳 0 か月から 75 歳 0 か月の間で選んでください。75 歳を過ぎて請求しても増額率は増えません。',
        between65and66: '繰下げの申出ができるのは 66 歳以後です。65 歳 1〜11 か月に請求すると、65 歳にさかのぼって本来の年金額を受け取ることになります。65 歳または 66 歳以後を選んでください。',
        until: '「何歳まで受け取ると想定するか」は 61〜110 の整数で入力してください。',
      },
      main: '{start}から受け取る場合の月額（65 歳開始より {pct}）',
      mainStandard: '65 歳から受け取る場合の月額（増減なし）',
      answerLate: '65 歳時点で月額 {base}の年金は、{start}まで繰り下げると月額 {monthly}（{pct}）に増えます。{even}まで受け取れば、65 歳から受け取るより総額が多くなります。',
      answerEarly: '65 歳時点で月額 {base}の年金は、{start}に繰り上げると月額 {monthly}（{pct}）に減ります。{even}の時点で 65 歳開始と総額が並び、それより長生きすると 65 歳開始のほうが多くなります。',
      answerStandard: '65 歳から受け取ると月額 {base}で、増減はありません。1 か月繰り上げるごとに 0.4% 減り、66 歳以後は 1 か月繰り下げるごとに 0.7% 増えます。',
      best: '{until} 歳まで受け取る場合、受取総額がいちばん多いのは {best}開始の {total}です（60〜75 歳の各歳で比較）。',
      statEvenLate: '65 歳開始の総額を上回る年齢',
      statEvenEarly: '65 歳開始と総額が並ぶ年齢',
      statEvenStandard: '損益分岐（65 歳開始が基準）',
      statTotal: '{until} 歳までの受取総額',
      thTotal: '{until} 歳までの総額',
      cellEvenLate: '{age}で上回る',
      cellEvenEarly: '{age}で並ぶ',
      cellEvenStandard: '—（基準）',
      standardTag: '（本来）',
      bestTag: '最多',
      colStart: '{start}開始',
      colChosen: '{start}開始（選択中）',
      rowAge: '{age}',
    },
  },
});
