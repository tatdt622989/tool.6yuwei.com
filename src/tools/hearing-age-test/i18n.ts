import { defineToolI18n } from '../../i18n/tool';
import type { BandId } from './logic';

export interface Strings {
  /** Shown above everything: entertainment only, depends on device and volume. */
  disclaimer: string;
  unsupported: string;
  setupTitle: string;
  setupSteps: string[];
  warn: string;
  begin: string;
  beginHint: string;
  silentHint: string;
  hzUnit: string;
  heard: string;
  missed: string;
  replay: string;
  quit: string;
  testHint: string;
  resultLabel: string;
  bandLabel: string;
  stepsAria: string;
  resultNote: string;
  copy: string;
  share: string;
  restart: string;
  freeTitle: string;
  freeLabel: string;
  freeMinus: string;
  freePlus: string;
  /** {min} {max} {sec} */
  freeHint: string;
  footnote: string;
  client: {
    refPlay: string;
    refStop: string;
    freePlay: string;
    freeStop: string;
    /** {i} {n} */
    progress: string;
    statusPlaying: string;
    statusAsk: string;
    statusHidden: string;
    /** {hz} */
    topValue: string;
    /** {khz} */
    chip: string;
    chipHeard: string;
    chipMissed: string;
    /** {hz}: highest tone this output can play */
    outputLimit: string;
    /** {hz} */
    deviceLimited: string;
    audioError: string;
    /** {khz} {band} {url} */
    shareText: string;
    /** {url} */
    shareNone: string;
    bands: Record<BandId, { label: string; note: string }>;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    disclaimer:
      '這是娛樂性質的小測試，不是醫療上的聽力檢查。結果會受裝置、耳機和音量影響：許多手機喇叭和藍牙耳機幾乎發不出 16 到 18 kHz 以上的聲音。',
    unsupported: '這個瀏覽器不支援聲音播放（Web Audio），無法進行測試。',
    setupTitle: '開始之前：先調好音量',
    setupSteps: [
      '先把手機或電腦的音量調小（大約三成）。要用耳機的話，請調小之後再戴上。',
      '按「播放基準音」，會聽到 1 kHz 的「嗶」聲慢慢變大。',
      '把音量調到基準音「偏小聲、但聽得清楚」的程度，之後整個測試都不要再動音量。',
    ],
    warn: '聽不到高音是很正常的事，請不要為了聽到而把音量調大。太大的音量可能傷害聽力。',
    begin: '開始測試',
    beginHint: '先播放基準音、調好音量，才能開始測試。',
    silentHint: 'iPhone 沒有聲音時，請關閉靜音模式（機身側邊的開關）。',
    hzUnit: 'Hz',
    heard: '聽得到',
    missed: '聽不到',
    replay: '再播一次',
    quit: '從頭再來',
    testHint: '音量保持不變。只是「好像有聽到」的時候請選「聽不到」，結果會比較準。連續兩次「聽不到」就會結束測試。',
    resultLabel: '聽得到的最高音',
    bandLabel: '耳朵年齡（參考）',
    stepsAria: '各頻率的結果',
    resultNote: '僅供參考：換一台裝置、換一副耳機或改變音量，結果都可能不同。這不是醫療檢查。',
    copy: '複製結果',
    share: '分享',
    restart: '再測一次',
    freeTitle: '自由調整頻率',
    freeLabel: '頻率',
    freeMinus: '降低 100 Hz',
    freePlus: '提高 100 Hz',
    freeHint: '可以連續播放 {min} 到 {max} Hz 的聲音，拖動滑桿時音高會跟著改變，{sec} 秒後自動停止。這裡也一樣：聽不到時不要把音量調大。',
    footnote: '聲音是在瀏覽器裡即時合成的，不會載入音檔、不使用麥克風，也不會上傳任何資料。',
    client: {
      refPlay: '播放基準音（1 kHz）',
      refStop: '停止基準音',
      freePlay: '播放',
      freeStop: '停止',
      progress: '第 {i} / {n} 題',
      statusPlaying: '播放中：會「嗶、嗶、嗶」響三聲',
      statusAsk: '聽到了嗎？',
      statusHidden: '頁面切到背景，聲音已停止。',
      topValue: '{hz} Hz',
      chip: '{khz} kHz',
      chipHeard: '聽得到',
      chipMissed: '聽不到',
      outputLimit: '這台裝置的音訊輸出最高只能播放到 {hz} Hz，所以測試只進行到這個頻率。',
      deviceLimited: '你聽到了這台裝置能播放的最高音（{hz} Hz），實際上可能還聽得到更高的聲音。',
      audioError: '無法播放聲音。請重新整理頁面後再試一次。',
      shareText: '我的耳朵年齡測出來是「{band}」，最高聽得到 {khz} kHz（僅供娛樂）。你聽得到多高的聲音？ {url}',
      shareNone: '來測測你的耳朵年齡：你聽得到多高的聲音？ {url}',
      bands: {
        none: {
          label: '無法判定',
          note: '連 8 kHz 都聽不到時，通常是音量太小，或裝置沒有發出聲音。請先確認聽得到基準音。',
        },
        seventies: { label: '70 歲以上', note: '8 kHz 是日常聲音裡也有的高度。也可能是裝置或音量造成的，換副耳機再試試。' },
        sixties: { label: '60 多歲', note: '10 kHz 是多數 60 多歲的人也聽得到的高度。' },
        fifties: { label: '50 多歲', note: '12 kHz 左右，是到 50 多歲多數人還聽得到的高度。' },
        forties: { label: '40 多歲', note: '14 到 15 kHz，是到 40 多歲多數人還聽得到的高度。' },
        thirties: { label: '30 多歲', note: '16 kHz 從 30 多歲開始，聽不到的人會明顯變多。' },
        twenties: { label: '20 多歲', note: '17 到 18 kHz 的「蚊音」，一般說法是 20 多歲以前比較聽得到。' },
        young: { label: '10 幾歲到 20 出頭', note: '連 19 kHz 以上都聽得到，是相當年輕的耳朵。' },
      },
    },
  },
  ja: {
    disclaimer:
      'これは遊びのためのテストで、医療的な聴力検査ではありません。結果は端末・イヤホン・音量に左右されます。スマホのスピーカーや Bluetooth イヤホンの多くは、16〜18 kHz より高い音をほとんど出せません。',
    unsupported: 'このブラウザは音の再生（Web Audio）に対応していないため、テストを利用できません。',
    setupTitle: 'はじめに：音量を合わせる',
    setupSteps: [
      'スマホやパソコンの音量を、いったん小さめ（3 割くらい）に下げます。イヤホンは音量を下げてから着けてください。',
      '「基準音を鳴らす」を押すと、1 kHz の「ピー」という音がゆっくり大きくなります。',
      '基準音が「小さめだけれど、はっきり聞こえる」大きさになるよう音量を合わせます。テスト中は音量を変えないでください。',
    ],
    warn: '高い音が聞こえないのは普通のことです。聞こえるまで音量を上げるのはやめてください。大きな音は耳を傷めるおそれがあります。',
    begin: 'テストを始める',
    beginHint: '先に基準音を鳴らして音量を合わせると、テストを始められます。',
    silentHint: 'iPhone で音が出ないときは、消音モード（本体側面のスイッチ）を解除してください。',
    hzUnit: 'Hz',
    heard: '聞こえる',
    missed: '聞こえない',
    replay: 'もう一度鳴らす',
    quit: '最初からやり直す',
    testHint:
      '音量はそのままにしてください。「聞こえた気がする」だけのときは「聞こえない」を選ぶと、結果が正確になります。「聞こえない」が 2 回続くとテストは終了します。',
    resultLabel: '聞こえた一番高い音',
    bandLabel: '耳年齢の目安',
    stepsAria: '各周波数の結果',
    resultNote: 'あくまで目安です。端末やイヤホン、音量を変えると結果も変わります。医療的な検査ではありません。',
    copy: '結果をコピー',
    share: '共有する',
    restart: 'もう一度テストする',
    freeTitle: '周波数を自由に変えて鳴らす',
    freeLabel: '周波数',
    freeMinus: '100 Hz 下げる',
    freePlus: '100 Hz 上げる',
    freeHint:
      '{min}〜{max} Hz の音を鳴らせます。スライダーを動かすと音の高さがそのまま変わり、{sec} 秒たつと自動で止まります。ここでも、聞こえないからといって音量を上げないでください。',
    footnote: '音はブラウザの中でその場で合成しています。音声ファイルの読み込みやマイクの使用、データの送信はありません。',
    client: {
      refPlay: '基準音を鳴らす（1 kHz）',
      refStop: '基準音を止める',
      freePlay: '鳴らす',
      freeStop: '止める',
      progress: '{i} / {n} 問目',
      statusPlaying: '再生中：「ピッ、ピッ、ピッ」と 3 回鳴ります',
      statusAsk: '聞こえましたか？',
      statusHidden: '画面が切り替わったため、音を止めました。',
      topValue: '{hz} Hz',
      chip: '{khz} kHz',
      chipHeard: '聞こえた',
      chipMissed: '聞こえなかった',
      outputLimit: 'この端末の音声出力では {hz} Hz までしか再生できないため、テストはこの高さまでで行います。',
      deviceLimited: 'この端末で再生できる一番高い音（{hz} Hz）まで聞こえました。実際にはもっと高い音まで聞こえるかもしれません。',
      audioError: '音を再生できませんでした。ページを再読み込みして、もう一度お試しください。',
      shareText: '耳年齢テストの結果は「{band}」相当、{khz} kHz まで聞こえました（あくまで目安）。あなたは何 kHz まで聞こえる？ {url}',
      shareNone: '耳年齢テストに挑戦。あなたは何 kHz まで聞こえる？ {url}',
      bands: {
        none: {
          label: '判定できません',
          note: '8 kHz も聞こえないときは、音量が小さすぎるか、端末から音が出ていない可能性があります。まず基準音が聞こえるか確かめてください。',
        },
        seventies: { label: '70 代以上', note: '8 kHz は身の回りの音にも含まれる高さです。端末や音量の影響かもしれないので、イヤホンを替えて試してみてください。' },
        sixties: { label: '60 代', note: '10 kHz は、60 代でも多くの人に聞こえる高さです。' },
        fifties: { label: '50 代', note: '12 kHz 前後は、50 代ごろまで多くの人に聞こえる高さです。' },
        forties: { label: '40 代', note: '14〜15 kHz は、40 代ごろまで多くの人に聞こえる高さです。' },
        thirties: { label: '30 代', note: '16 kHz は、30 代から聞こえない人がはっきり増えてくる高さです。' },
        twenties: { label: '20 代', note: '17〜18 kHz のいわゆるモスキート音は、20 代ごろまでの人に聞こえやすいといわれます。' },
        young: { label: '10 代〜20 代前半', note: '19 kHz 以上まで聞こえる、かなり若い耳です。' },
      },
    },
  },
});
