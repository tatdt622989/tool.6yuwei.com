import { defineToolI18n } from '../../i18n/tool';
import type { Category } from './channels';
import type { Tier } from './logic';

export interface Strings {
  packsAria: string;
  packOpenAria: string;
  modeAria: string;
  mode1: string;
  mode10: string;
  stageAria: string;
  sound: string;
  loading: string;
  open: string;
  share: string;
  bookTitle: string;
  filterAria: string;
  onlyOwned: string;
  reset: string;
  /** Notice under the tool. {date} */
  source: string;
  notice: string;
  /** {link} is replaced by a link to the contact page with the text `contact`. */
  removal: string;
  contact: string;
  trademark: string;
  dialogAria: string;
  close: string;
  /** Under the card in the card viewer. */
  viewerHint: string;
  /** The question under the opened pack and the way on to youtuber-higher-lower; only for locales that have that tool. */
  question?: { title: string; next: string };
  client: {
    /** Pack names; 'all' plus every category. */
    packs: Record<'all' | Category, string>;
    /** Printed on the pack. */
    packTitle: string;
    packSub: string;
    packTear: string;
    /** {n} */
    contents: string;
    /** Main button, by stage phase. */
    tear: string;
    flip: string;
    flipAll: string;
    next: string;
    /** Hints over the stage. */
    hintTear: string;
    hintFlip: string;
    hintFlipAll: string;
    hintZoom: string;
    hintOpen: string;
    /** Channel-size labels shown on cards and in the book filter. */
    tiers: Record<Tier, string>;
    /** {n} */
    rates: string;
    /** {n} */
    drawn: string;
    subs: string;
    unit: '萬' | '万';
    empty: string;
    notOwned: string;
    /** {name} {subs} */
    shareText: string;
    /** {name}: one channel from a 10-pull. Invites others to try, never ranks the cards. */
    shareText10: string;
    /** Share picture. */
    shareBrand: string;
    shareTitle1: string;
    shareTitle10: string;
    /** Line under a 10-card share picture. */
    shareNote: string;
    shareCta: string;
    /** Share window. */
    /** Big share button on the stage, and its corner badge after a 1M+ channel. */
    shareBig: string;
    shareBig10: string;
    shareXL: string;
    shareNative: string;
    download: string;
    copyLink: string;
    /** Banner for someone who opened a shared link. */
    friendTitle: string;
    friendCta: string;
    copied: string;
    resetConfirm: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    packsAria: '卡包種類',
    packOpenAria: '打開卡包',
    modeAria: '一包幾張',
    mode1: '1 張',
    mode10: '10 連抽',
    stageAria: '卡包：往右滑過卡包上方就能拆開',
    sound: '音效',
    loading: '卡包準備中…',
    open: '看頻道',
    share: '分享',
    bookTitle: '圖鑑',
    filterAria: '圖鑑篩選',
    onlyOwned: '只顯示抽到的卡',
    reset: '清除圖鑑',
    source: '資料來源：頻道名稱、訂閱數與分類取自 YouTube Data API，{date} 更新。',
    notice: '本工具為非官方的娛樂用小遊戲，與 YouTube 及所列頻道並無合作、贊助或背書關係，卡片不使用創作者的肖像或頭像。',
    removal: '頻道經營者如不希望被收錄，請透過{link}告知，我們將於確認後移除。',
    contact: '官網聯絡頁面',
    trademark: 'YouTube 是 Google LLC 的商標。',
    dialogAria: '卡片',
    close: '關閉',
    viewerHint: '在卡片上滑動，看閃光變化',
    question: { title: '和這位比，誰的訂閱比較多？', next: '玩今天的 10 題' },
    client: {
      packs: {
        all: '全部',
        game: '遊戲實況',
        vtuber: 'Vtuber',
        fun: '搞笑・綜藝',
        life: '生活・Vlog',
        food: '美食・料理',
        learn: '知識・科技',
        music: '音樂',
      },
      packTitle: '台灣 YouTuber',
      packSub: '卡包',
      packTear: '從這裡撕開',
      contents: '內含 {n} 張卡片',
      tear: '拆卡包',
      flip: '翻開卡片',
      flipAll: '全部翻開',
      next: '再開一包',
      hintTear: '往上滑或沿虛線左右滑，拆開卡包',
      hintFlip: '點卡片翻開',
      hintFlipAll: '點卡片一張一張翻開',
      hintZoom: '點卡片放大',
      hintOpen: '點卡片打開頻道',
      tiers: { XL: '100 萬+', L: '30 萬+', M: '10 萬+', S: '1 萬+' },
      rates: '每個頻道被抽到的機會都一樣｜共 {n} 張',
      drawn: '已抽 {n} 次',
      subs: '訂閱',
      unit: '萬',
      empty: '這個大小的頻道還沒有抽到。',
      notOwned: '未抽到',
      shareText: '我在「YouTuber 抽卡」抽到 {name}（{subs}訂閱）！你會抽到誰？',
      shareText10: '我在「YouTuber 抽卡」拆了 10 連抽，抽到 {name} 和另外 9 位 YouTuber，換你拆拆看會抽到誰？',
      shareBrand: '隨手・YouTuber 抽卡',
      shareTitle1: '我抽到了這位 YouTuber',
      shareTitle10: '我的 10 連抽',
      shareNote: '你會抽到誰？',
      shareCta: '免費拆卡包，看看你會抽到誰 →',
      shareBig: '分享抽到的卡',
      shareBig10: '分享 10 連抽結果',
      shareXL: '百萬頻道！',
      shareNative: '分享圖片',
      download: '下載圖片',
      copyLink: '複製連結',
      friendTitle: '朋友抽到了這些卡',
      friendCta: '換你拆一包，看看會抽到誰！',
      copied: '已複製',
      resetConfirm: '確定要清除圖鑑？抽過的卡都會消失。',
    },
  },
  ja: {
    packsAria: 'パックの種類',
    packOpenAria: 'パックを開ける',
    modeAria: '1パックの枚数',
    mode1: '1枚',
    mode10: '10連',
    stageAria: 'カードパック：上の部分を右へなぞると開けられます',
    sound: '効果音',
    loading: 'パックを準備中…',
    open: 'チャンネルを見る',
    share: 'シェア',
    bookTitle: '図鑑',
    filterAria: '図鑑の絞り込み',
    onlyOwned: '引いたカードだけ表示',
    reset: '図鑑をリセット',
    source: 'データ出典：チャンネル名・登録者数・ジャンルは YouTube Data API から取得しています（{date} 更新）。',
    notice:
      '本ツールは非公式の娯楽用ミニゲームであり、YouTube および掲載チャンネルとの提携・後援・推奨関係はありません。クリエイターの肖像やアイコンは使用していません。',
    removal: '掲載の取り下げをご希望のチャンネル運営者様は、{link}よりご連絡ください。確認のうえ削除いたします。',
    contact: '公式サイトのお問い合わせページ',
    trademark: 'YouTube は Google LLC の商標です。',
    dialogAria: 'カード',
    close: '閉じる',
    viewerHint: 'カードの上をなぞると、ホロがきらめきます',
    client: {
      packs: {
        all: '全ジャンル',
        game: 'ゲーム実況',
        vtuber: 'VTuber',
        fun: 'エンタメ・お笑い',
        life: '暮らし・Vlog',
        food: '料理・グルメ',
        learn: '解説・教養',
        music: '音楽',
      },
      packTitle: 'YouTuber',
      packSub: 'カードパック',
      packTear: 'ここから開けてね',
      contents: '{n}枚入り',
      tear: 'パックを開ける',
      flip: 'めくる',
      flipAll: 'ぜんぶめくる',
      next: '次のパック',
      hintTear: '上へ、または点線にそって左右になぞって開けよう',
      hintFlip: 'カードをタップしてめくる',
      hintFlipAll: 'カードをタップして1枚ずつめくる',
      hintZoom: 'タップで拡大',
      hintOpen: 'カードをタップしてチャンネルへ',
      tiers: { XL: '100万+', L: '30万+', M: '10万+', S: '1万+' },
      rates: 'どのチャンネルも出る確率は同じ｜全 {n} 枚',
      drawn: '{n} 回引いた',
      subs: '登録者',
      unit: '万',
      empty: 'このサイズのカードはまだありません。',
      notOwned: '未入手',
      shareText: '「YouTuberカードガチャ」で {name}（登録者 {subs}）を引いた！あなたは誰を引く？',
      shareText10: '「YouTuberカードガチャ」で10連を引いたら {name} ほか9人が出た！あなたは誰を引く？',
      shareBrand: '隨手・YouTuberカードガチャ',
      shareTitle1: '引いたYouTuberはこの人',
      shareTitle10: '10連ガチャの結果',
      shareNote: 'あなたは誰を引く？',
      shareCta: '無料でパックを開けて、誰が出るか試そう →',
      shareBig: '引いたカードをシェア',
      shareBig10: '10連の結果をシェア',
      shareXL: '100万人！',
      shareNative: '画像をシェア',
      download: '画像を保存',
      copyLink: 'リンクをコピー',
      friendTitle: '友だちが引いたカード',
      friendCta: 'あなたもパックを開けてみよう！',
      copied: 'コピーしました',
      resetConfirm: '図鑑をリセットしますか？引いたカードはすべて消えます。',
    },
  },
});
