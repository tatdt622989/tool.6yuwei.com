import { defineToolI18n } from '../../i18n/tool';
import type { ItemId } from './logic';
import type { Status, View } from './stage3d';

export interface Strings {
  itemsAria: string;
  stageAria: string;
  loading: string;
  sound: string;
  reset: string;
  speed: string;
  speeds: { slow: string; normal: string; fast: string };
  slowMotion: string;
  limit: string;
  /** The "no limit" choice; the others are amounts in kg and t. */
  noLimit: string;
  hold: string;
  /** Camera button; its text is the angle in use. */
  view: string;
  /** How many go on the press. */
  count: string;
  less: string;
  more: string;
  /** Before the A/B switch in a duel: the side the next pick replaces. */
  swap: string;
  /** What goes on the press: several of one thing, a mix, or two things against each other. */
  modeAria: string;
  modes: { single: string; mix: string; duel: string };
  /** Takes one {name} off the press while mixing. */
  remove: string;
  /** Button that makes a picture for friends without giving the result away, and its window. */
  ask: string;
  askTitle: string;
  askNote: string;
  share: string;
  saveImage: string;
  copyLink: string;
  close: string;
  /** Shown when the browser cannot run the 3D stage. */
  unsupported: string;
  note: string;
  client: {
    items: Record<ItemId, string>;
    views: Record<View, string>;
    /** Main button by status. */
    go: Record<Status, string>;
    /** Main button while "hold to press" is on (waiting or being held). */
    goHold: string;
    /** Over the tiles while mixing: {n} things on the press. */
    mixTotal: string;
    /** Under the tiles while mixing. */
    mixHint: string;
    /** When a thing's 3D model could not be downloaded. */
    loadFailed: string;
    /** When one more would not fit under the plate. */
    full: string;
    /** Under the tiles in a duel; the next pick goes to {side} (A or B). */
    duelHint: string;
    /** Duel result: {name} won. */
    win: string;
    tie: string;
    force: string;
    /** Over the readout once the press has finished: the most force it took. */
    peak: string;
    units: { kg: string; t: string };
    /** Over the question when one kind of thing is on the press. */
    toolName: string;
    /** Questions on the picture for friends; {name} is the one thing on the press. */
    ask: { duel: string; mix: string; single: string };
    /** The hidden force on it. */
    hidden: string;
    /** Last line on it. */
    call: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    itemsAria: '要壓的東西',
    stageAria: '油壓機 3D 模擬畫面',
    loading: '載入 3D 模擬…',
    sound: '音效',
    reset: '換新的',
    speed: '油壓機速度',
    speeds: { slow: '慢', normal: '正常', fast: '快' },
    slowMotion: '慢動作',
    limit: '壓力上限',
    noLimit: '不限',
    hold: '按住才壓',
    view: '鏡頭',
    count: '數量',
    less: '少一個',
    more: '多一個',
    swap: '換',
    modeAria: '怎麼放',
    modes: { single: '一般', mix: '混搭', duel: '對決' },
    remove: '拿掉一個{name}',
    ask: '考考朋友',
    askTitle: '讓朋友猜猜看',
    askNote: '圖片不會透露結果。朋友點連結，會直接打開同一組東西，自己壓才知道。',
    share: '分享',
    saveImage: '下載圖片',
    copyLink: '複製連結',
    close: '關閉',
    unsupported: '這個瀏覽器或裝置無法執行 3D 模擬。請換用電腦或較新的手機，並確認沒有開啟「減少動態效果」或省電模式。',
    note: '畫面是物理模擬，不是實際測試；壓力數字是估計值，只供參考與娛樂。',
    client: {
      items: { can: '鋁罐', bottle: '寶特瓶', ice: '冰塊', glass: '玻璃杯', mug: '馬克杯', diamond: '鑽石', ball: '保齡球', pudding: '布丁', tomato: '番茄', melon: '西瓜', egg: '雞蛋', burger: '漢堡', bulb: '燈泡', phone: '手機', soda: '汽水', cube: '魔術方塊', candy: '糖果罐', pig: '存錢筒', paper: '一疊紙', spring: '彈簧', brick: '老手機', coconut: '椰子', onion: '洋蔥', choco: '巧克力' },
      views: { front: '正面', side: '側面', top: '俯視' },
      go: { ready: '壓下去', pressing: '暫停', paused: '繼續壓', raising: '升起中…', done: '再壓一次' },
      goHold: '按住壓',
      mixTotal: '已放 {n} 個',
      mixHint: '點一下放上去，可以重複；按 − 拿掉',
      loadFailed: '載入失敗，檢查網路後再點一次。',
      full: '油壓機放不下了',
      duelHint: '點一樣東西，換掉 {side}',
      win: '{name} 勝！',
      tie: '平手！',
      force: '壓力',
      peak: '最大壓力',
      units: { kg: '公斤', t: '噸' },
      toolName: '油壓機挑戰',
      ask: { duel: '誰先被壓爆？', mix: '誰會撐到最後？', single: '{name}撐得到幾公斤？' },
      hidden: '??? 公斤',
      call: '先猜，再自己壓壓看',
    },
  },
  ja: {
    itemsAria: 'つぶすもの',
    stageAria: '油圧プレスの 3D シミュレーション',
    loading: '3D シミュレーションを読み込み中…',
    sound: '効果音',
    reset: '新しくする',
    speed: 'プレスの速さ',
    speeds: { slow: 'ゆっくり', normal: 'ふつう', fast: '速い' },
    slowMotion: 'スロー再生',
    limit: '圧力の上限',
    noLimit: 'なし',
    hold: '押している間だけプレス',
    view: '視点',
    count: '個数',
    less: '1つ減らす',
    more: '1つ増やす',
    swap: '変更',
    modeAria: '置き方',
    modes: { single: 'ふつう', mix: 'ミックス', duel: '対決' },
    remove: '{name}を1つ外す',
    ask: '友だちに出題',
    askTitle: '友だちに予想してもらおう',
    askNote: '画像に結果は写りません。リンクを開くと同じ組み合わせが用意されていて、プレスするまで答えは分かりません。',
    share: 'シェア',
    saveImage: '画像を保存',
    copyLink: 'リンクをコピー',
    close: '閉じる',
    unsupported: 'このブラウザまたは端末では 3D シミュレーションを動かせません。パソコンか新しめのスマホで、「視差効果を減らす」や省電力モードがオフになっているか確認してください。',
    note: '画面は物理シミュレーションで、実際の実験ではありません。圧力の数字は目安で、参考・お楽しみ用です。',
    client: {
      items: { can: 'アルミ缶', bottle: 'ペットボトル', ice: '氷', glass: 'グラス', mug: 'マグカップ', diamond: 'ダイヤ', ball: 'ボウリング球', pudding: 'プリン', tomato: 'トマト', melon: 'スイカ', egg: 'たまご', burger: 'ハンバーガー', bulb: '電球', phone: 'スマホ', soda: '炭酸', cube: 'キューブ', candy: 'キャンディ', pig: '貯金箱', paper: '紙の束', spring: 'バネ', brick: '昔ケータイ', coconut: 'ココナツ', onion: '玉ねぎ', choco: 'チョコ' },
      views: { front: '正面', side: '横', top: '真上' },
      go: { ready: 'プレスする', pressing: '一時停止', paused: '続ける', raising: '上昇中…', done: 'もう一度' },
      goHold: '長押しでプレス',
      mixTotal: '{n}個のせています',
      mixHint: '押すと追加（同じものも可）、−で外します',
      loadFailed: '読み込めませんでした。通信を確認して、もう一度選んでください。',
      full: 'これ以上は置けません',
      duelHint: '選んだものが {side} と入れ替わります',
      win: '{name}の勝ち！',
      tie: '引き分け！',
      force: '圧力',
      peak: '最大圧力',
      units: { kg: 'kg', t: 't' },
      toolName: '油圧プレスチャレンジ',
      ask: { duel: '先につぶれるのはどっち？', mix: '最後まで耐えるのはどれ？', single: '{name}は何kgまで耐える？' },
      hidden: '??? kg',
      call: '予想してから、自分でプレス！',
    },
  },
});
