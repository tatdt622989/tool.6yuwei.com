import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';

export type RatingId = 'elite' | 'fast' | 'good' | 'average' | 'slow' | 'slower';

export interface Strings {
  /** Initial round line; {n} rounds. */
  roundTotal: string;
  roundsAria: string;
  statAvg: string;
  statBest: string;
  statEarly: string;
  statRecord: string;
  /** {n} rounds */
  resultLabel: string;
  unit: string;
  scaleBand: string;
  restart: string;
  clear: string;
  hint: string;
  /** Challenge button. */
  dare: string;
  /**
   * Shown under the comparison with a friend.
   * The "20 to 50 ms slower than a wired mouse" figure is an author's estimate ("by my estimate"),
   * not a measured general value: https://reactionbench.com/guide/the-ultimate-guide-to-human-reaction-time
   * (checked 2026-11-28). It must stay labelled as an estimate that varies by device, because
   * phone display and touch latency differ a lot between devices (26 Android/iOS phones measured,
   * https://pubmed.ncbi.nlm.nih.gov/35953659/, 2022-08-11) and USB input devices also vary
   * (https://epub.uni-regensburg.de/40182/1/On_the_Latency_of_USB-Connected_Input_Devices_author_version.pdf, 2019-05-04).
   */
  deviceNote: string;
  /** Average outside the range a link accepts; {min} {max} */
  dareOff: string;
  /** Label of the selectable invite text when copying failed. */
  copyFailed: string;
  client: {
    /** Above the test when opened from a challenge link; {ms} */
    challengeBanner: string;
    /** Invite text, the link follows on its own line; {ms} */
    shareText: string;
    /** {diff} */
    vsWin: string;
    /** {diff} */
    vsLose: string;
    vsTie: string;
    /** {i} */
    roundLabel: string;
    /** Short value with unit: {ms} */
    msShort: string;
    titleIdle: string;
    textIdle: string;
    titlePaused: string;
    /** {round} */
    textContinue: string;
    titleWaiting: string;
    textWaiting: string;
    titleGo: string;
    textGo: string;
    titleEarly: string;
    textEarly: string;
    /** Pressed {ms} after green, sooner than anyone can react */
    textAnticipated: string;
    /** {ms} */
    titleResult: string;
    /** {next} */
    textResult: string;
    /** {avg} */
    titleDone: string;
    /** {rating} */
    textDone: string;
    /** {n} */
    roundDone: string;
    /** {round} {n} */
    roundOf: string;
    /** {best} {worst} {median} */
    summary: string;
    summaryNew: string;
    /** {record} */
    summaryRecord: string;
    /** {times} */
    summaryEarly: string;
    times: PluralForms;
    announceWaiting: string;
    announceGo: string;
    announceEarly: string;
    /** {ms} */
    announceResult: string;
    /** {avg} */
    announceDone: string;
    ratings: Record<RatingId, { label: string; note: string }>;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    roundTotal: '共 {n} 回合',
    roundsAria: '各回合成績',
    statAvg: '本次平均（毫秒）',
    statBest: '本次最快（毫秒）',
    statEarly: '太早點擊次數',
    statRecord: '最佳平均紀錄',
    resultLabel: '{n} 回合平均反應時間',
    unit: '毫秒',
    scaleBand: '一般成人常見範圍',
    restart: '重新開始',
    clear: '清除紀錄',
    hint: '計時使用瀏覽器的高精度時鐘（performance.now），成績只保存在你的瀏覽器中，不會上傳。',
    dare: '挑戰朋友',
    deviceNote: '手機觸控通常比有線滑鼠慢 20 到 50 毫秒（這是估計值，實際差距依裝置而異），和朋友比較時最好用同類裝置。',
    dareOff: '平均要在 {min} 到 {max} 毫秒之間才能產生挑戰連結，再測一次吧。',
    copyFailed: '沒辦法自動複製，請選取下面的文字，複製後傳給朋友：',
    client: {
      challengeBanner: '朋友的成績：{ms} 毫秒，打敗它！',
      shareText: '我的反應速度平均 {ms} 毫秒，你能更快嗎？',
      vsWin: '你比朋友快 {diff} 毫秒，你贏了',
      vsLose: '你比朋友慢 {diff} 毫秒',
      vsTie: '平手',
      roundLabel: '第 {i} 回',
      msShort: '{ms} ms',
      titleIdle: '反應速度測試',
      textIdle: '畫面變成綠色時立刻點擊。點這裡或按空白鍵開始',
      titlePaused: '已暫停',
      textContinue: '點這裡或按空白鍵繼續第 {round} 回合',
      titleWaiting: '等待綠色',
      textWaiting: '畫面變成綠色時立刻點擊，現在先別點',
      titleGo: '點！',
      textGo: '現在點擊',
      titleEarly: '太早了',
      textEarly: '還沒變綠就點擊，這次不計分。點擊重試這一回合',
      textAnticipated: '變綠後 {ms} 毫秒就點擊，人來不及反應，算是預判，這次不計分。點擊重試這一回合',
      titleResult: '{ms} 毫秒',
      textResult: '點擊或按空白鍵進行第 {next} 回合',
      titleDone: '平均 {avg} 毫秒',
      textDone: '{rating}｜點擊或按空白鍵再測一次',
      roundDone: '已完成 {n} 回合',
      roundOf: '第 {round} / {n} 回合',
      summary: '最快 {best} 毫秒、最慢 {worst} 毫秒、中位數 {median} 毫秒。',
      summaryNew: '這是你目前的最佳平均紀錄。',
      summaryRecord: '你的最佳平均紀錄是 {record} 毫秒。',
      summaryEarly: '過程中太早點擊 {times}。',
      times: { other: '{n} 次' },
      announceWaiting: '等待綠色',
      announceGo: '點！',
      announceEarly: '太早了，這次不計分',
      announceResult: '{ms} 毫秒',
      announceDone: '完成，平均 {avg} 毫秒',
      ratings: {
        elite: { label: '頂尖', note: '電競選手等級的反應速度' },
        fast: { label: '很快', note: '明顯快於一般人' },
        good: { label: '優於平均', note: '比多數人稍快' },
        average: { label: '一般', note: '落在一般成人的常見範圍' },
        slow: { label: '稍慢', note: '可能受裝置延遲或專注度影響' },
        slower: { label: '偏慢', note: '休息一下、換有線滑鼠再測試看看' },
      },
    },
  },
  en: {
    roundTotal: '{n} rounds',
    roundsAria: 'Round results',
    statAvg: 'Average (ms)',
    statBest: 'Fastest (ms)',
    statEarly: 'Too-early clicks',
    statRecord: 'Best average',
    resultLabel: 'Average reaction time over {n} rounds',
    unit: 'ms',
    scaleBand: 'Typical adult range',
    restart: 'Restart',
    clear: 'Clear records',
    hint: 'Timing uses your browser’s high-resolution clock (performance.now). Scores are saved only in your browser and never uploaded.',
    dare: 'Challenge a friend',
    deviceNote: 'Phone touch is usually 20 to 50 ms slower than a wired mouse (a rough estimate; the real gap depends on the device), so compare on similar devices.',
    dareOff: 'Challenge links need an average between {min} and {max} ms. Run the test again to send one.',
    copyFailed: 'Couldn’t copy automatically. Select the text below and send it to your friend:',
    client: {
      challengeBanner: 'Your friend’s score: {ms} ms. Beat it!',
      shareText: 'My average reaction time is {ms} ms. Can you beat it?',
      vsWin: 'You beat your friend by {diff} ms!',
      vsLose: 'Your friend was {diff} ms faster.',
      vsTie: 'It’s a tie!',
      roundLabel: 'Round {i}',
      msShort: '{ms} ms',
      titleIdle: 'Reaction time test',
      textIdle: 'Click the moment the screen turns green. Click here or press Space to start',
      titlePaused: 'Paused',
      textContinue: 'Click here or press Space to continue with round {round}',
      titleWaiting: 'Wait for green',
      textWaiting: 'Click as soon as it turns green. Don’t click yet',
      titleGo: 'Click!',
      textGo: 'Click now',
      titleEarly: 'Too soon',
      textEarly: 'You clicked before green, so this one doesn’t count. Click to retry the round',
      textAnticipated: 'You clicked {ms} ms after green. Nobody reacts that fast, so it counts as a guess, not a result. Click to retry the round',
      titleResult: '{ms} ms',
      textResult: 'Click or press Space for round {next}',
      titleDone: 'Average {avg} ms',
      textDone: '{rating} · Click or press Space to try again',
      roundDone: 'All {n} rounds done',
      roundOf: 'Round {round} of {n}',
      summary: 'Fastest {best} ms, slowest {worst} ms, median {median} ms.',
      summaryNew: ' That’s your best average so far.',
      summaryRecord: ' Your best average is {record} ms.',
      summaryEarly: ' You clicked too early {times}.',
      times: { one: 'once', other: '{n} times' },
      announceWaiting: 'Wait for green',
      announceGo: 'Click!',
      announceEarly: 'Too soon, this one doesn’t count',
      announceResult: '{ms} milliseconds',
      announceDone: 'Done. Average {avg} milliseconds',
      ratings: {
        elite: { label: 'Elite', note: 'Pro gamer level reflexes' },
        fast: { label: 'Very fast', note: 'Clearly faster than most people' },
        good: { label: 'Above average', note: 'A bit quicker than most people' },
        average: { label: 'Average', note: 'Within the typical range for adults' },
        slow: { label: 'A bit slow', note: 'Device lag or focus may be holding you back' },
        slower: { label: 'Slow', note: 'Take a break, try a wired mouse and test again' },
      },
    },
  },
  ja: {
    roundTotal: '全 {n} 回',
    roundsAria: '各回の結果',
    statAvg: '今回の平均（ミリ秒）',
    statBest: '今回の最速（ミリ秒）',
    statEarly: 'フライング回数',
    statRecord: '平均の自己ベスト',
    resultLabel: '{n} 回の平均反応時間',
    unit: 'ミリ秒',
    scaleBand: '一般的な成人の範囲',
    restart: 'やり直す',
    clear: '記録を消去',
    hint: '計測にはブラウザの高精度タイマー（performance.now）を使っています。記録はお使いのブラウザにだけ保存され、送信されることはありません。',
    dare: '友だちに挑戦',
    deviceNote: 'スマホのタッチは有線マウスより 20〜50 ミリ秒ほど遅くなりがちです（目安で、実際の差は端末によって違います）。比べるなら同じような端末で。',
    dareOff: '挑戦リンクを作れるのは平均 {min}〜{max} ミリ秒の記録です。もう一度測ってみてください。',
    copyFailed: '自動でコピーできませんでした。下の文章を選択してコピーし、友だちに送ってください。',
    client: {
      challengeBanner: '友だちの記録は {ms} ミリ秒。この記録を破ろう！',
      shareText: '反応速度テストの平均は {ms} ミリ秒でした。これより速く押せる？',
      vsWin: '友だちより {diff} ミリ秒速く、あなたの勝ち！',
      vsLose: '友だちより {diff} ミリ秒遅い結果でした',
      vsTie: '引き分け',
      roundLabel: '{i} 回目',
      msShort: '{ms} ms',
      titleIdle: '反応速度テスト',
      textIdle: '画面が緑になった瞬間にクリック。ここをクリックするかスペースキーでスタート',
      titlePaused: '一時停止中',
      textContinue: 'ここをクリックするかスペースキーで {round} 回目を再開',
      titleWaiting: '緑になるまで待って',
      textWaiting: '緑になったらすぐクリック。まだ押さないで',
      titleGo: '今！',
      textGo: 'クリック',
      titleEarly: 'フライング',
      textEarly: '緑になる前にクリックしたため、今回はノーカウントです。クリックでこの回をやり直します',
      textAnticipated: '緑になって {ms} ミリ秒でのクリックは、予測で押したとみなしてノーカウントです。クリックでこの回をやり直します',
      titleResult: '{ms} ミリ秒',
      textResult: 'クリックかスペースキーで {next} 回目へ',
      titleDone: '平均 {avg} ミリ秒',
      textDone: '{rating}｜クリックかスペースキーでもう一度',
      roundDone: '全 {n} 回終了',
      roundOf: '{round} / {n} 回目',
      summary: '最速 {best} ミリ秒、最遅 {worst} ミリ秒、中央値 {median} ミリ秒。',
      summaryNew: '平均の自己ベストを更新しました。',
      summaryRecord: '平均の自己ベストは {record} ミリ秒です。',
      summaryEarly: '途中でフライングが {times}ありました。',
      times: { other: '{n} 回' },
      announceWaiting: '緑になるまで待って',
      announceGo: '今！',
      announceEarly: 'フライング。今回はノーカウントです',
      announceResult: '{ms} ミリ秒',
      announceDone: '終了。平均 {avg} ミリ秒',
      ratings: {
        elite: { label: 'トップクラス', note: 'プロゲーマー並みの反応速度' },
        fast: { label: 'とても速い', note: '一般的な人よりはっきり速い' },
        good: { label: '平均より速い', note: '多くの人より少し速い' },
        average: { label: '平均的', note: '一般的な成人の範囲内' },
        slow: { label: 'やや遅め', note: '端末の遅延や集中力が影響しているかもしれません' },
        slower: { label: '遅め', note: '少し休んで、有線マウスでもう一度試してみましょう' },
      },
    },
  },
});
