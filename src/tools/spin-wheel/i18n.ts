import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';

export interface Strings {
  resultLabel: string;
  again: string;
  removeNow: string;
  presetsLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  optionsLabel: string;
  shuffle: string;
  clear: string;
  /** Link to the saved class lists in random-picker, and the note after it. */
  classLink: string;
  /** Link to comment-draw; empty in languages that tool does not have. */
  commentLink: string;
  classNote: string;
  /** Link to prize-draw, on the locales that have it. */
  drawLink?: string;
  speedLabel: string;
  speedFast: string;
  speedNormal: string;
  speedSlow: string;
  autoRemove: string;
  sound: string;
  oddsSummary: string;
  thOption: string;
  thWeight: string;
  thChance: string;
  history: string;
  copyHistory: string;
  clearHistory: string;
  historyEmpty: string;
  /** Show the full-screen button as an icon only (its label is too wide for the title's side padding). */
  fsIconOnly?: boolean;
  client: {
    /** {n} options on the wheel. */
    count: PluralForms;
    weighted: string;
    /** Added after the count when the list is too long: {max} on the wheel, the last {n} are not. */
    leftOff: PluralForms;
    spin: string;
    minTwo: string;
    spinning: string;
    /** {n} = spin number in the history */
    nth: string;
    errorMin: string;
    errorChanged: string;
    fullscreen: string;
    exitFullscreen: string;
    /** 24-hour clock in the history list. */
    hour12: boolean;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    resultLabel: '結果',
    again: '再轉一次',
    removeNow: '從轉盤移除',
    presetsLabel: '常用轉盤',
    titleLabel: '轉盤標題',
    titlePlaceholder: '例如：午餐吃什麼',
    optionsLabel: '選項（每行一個，可用「選項*3」設定權重）',
    shuffle: '打亂順序',
    clear: '清空',
    commentLink: '名單在 IG、FB 留言裡？整頁貼上就能抽',
    classLink: '每週都用同一份名單？改用我的班級',
    classNote: '（名單要在那邊再貼一次）',
    speedLabel: '轉動速度',
    speedFast: '快',
    speedNormal: '標準',
    speedSlow: '慢',
    autoRemove: '抽中後自動移除（不重複抽）',
    sound: '轉動音效',
    oddsSummary: '各選項中獎機率',
    thOption: '選項',
    thWeight: '權重',
    thChance: '機率',
    history: '抽獎紀錄',
    copyHistory: '複製紀錄',
    clearHistory: '清除紀錄',
    historyEmpty: '轉動後的結果會依序記錄在這裡，只儲存在你的瀏覽器。',
    drawLink: '獎品很多？改用尾牙抽獎，一次排好所有獎項',
    client: {
      count: { other: '共 {n} 個選項' },
      weighted: '（含權重）',
      leftOff: { other: '。轉盤最多放 {max} 個，最後 {n} 個沒有放進去。' },
      spin: '開始',
      minTwo: '至少 2 項',
      spinning: '轉動中',
      nth: '第 {n} 次結果',
      errorMin: '請至少輸入 2 個選項，每行一個。',
      errorChanged: '選項內容已變更，請直接在清單中刪除。',
      fullscreen: '全螢幕',
      exitFullscreen: '離開全螢幕',
      hour12: false,
    },
  },
  en: {
    resultLabel: 'Result',
    again: 'Spin again',
    removeNow: 'Remove from wheel',
    presetsLabel: 'Ready-made wheels',
    titleLabel: 'Wheel title',
    titlePlaceholder: 'e.g. What should I eat?',
    optionsLabel: 'Entries (one per line; add “*3” to give an entry 3× the odds)',
    shuffle: 'Shuffle',
    clear: 'Clear',
    classLink: 'Same names every week? Save them in My classes',
    commentLink: '',
    classNote: ' (you’ll paste the list there once)',
    speedLabel: 'Spin speed',
    speedFast: 'Fast',
    speedNormal: 'Normal',
    speedSlow: 'Slow',
    autoRemove: 'Remove each winner before the next spin',
    sound: 'Tick sound',
    oddsSummary: 'Odds for each entry',
    thOption: 'Entry',
    thWeight: 'Weight',
    thChance: 'Chance',
    history: 'Results history',
    copyHistory: 'Copy history',
    clearHistory: 'Clear history',
    historyEmpty: 'Each result is listed here in order. It is saved only in your browser.',
    fsIconOnly: true,
    drawLink: 'Lots of prizes? Run them all in one prize draw',
    client: {
      count: { one: '{n} entry', other: '{n} entries' },
      weighted: ' (weighted)',
      leftOff: {
        one: '. The wheel holds up to {max}, so the last one is left off.',
        other: '. The wheel holds up to {max}, so the last {n} are left off.',
      },
      spin: 'Spin',
      minTwo: 'Add 2+',
      spinning: '…',
      nth: 'Spin #{n}',
      errorMin: 'Add at least 2 entries, one per line.',
      errorChanged: 'The entries have changed since that spin. Delete the line from the list instead.',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      hour12: true,
    },
  },
  ja: {
    resultLabel: '結果',
    again: 'もう一度回す',
    removeNow: 'ルーレットから外す',
    presetsLabel: 'テンプレート',
    titleLabel: 'ルーレットのタイトル',
    titlePlaceholder: '例：今日のランチ',
    optionsLabel: '項目（1 行に 1 つ。「項目*3」で当たりやすさを 3 倍に）',
    shuffle: '並び替え',
    clear: 'すべて消去',
    classLink: '毎週同じ名簿を使うなら「マイクラス」へ',
    commentLink: '',
    classNote: '（名簿は移動先でもう一度貼り付けてください）',
    speedLabel: '回転スピード',
    speedFast: '速い',
    speedNormal: '普通',
    speedSlow: 'ゆっくり',
    autoRemove: '当たった項目を次の回転前に外す（重複なし）',
    sound: '回転音',
    oddsSummary: '各項目の当選確率',
    thOption: '項目',
    thWeight: '重み',
    thChance: '確率',
    history: '抽選履歴',
    copyHistory: '履歴をコピー',
    clearHistory: '履歴を消去',
    historyEmpty: '回した結果はここに順番に記録されます。データはブラウザ内にのみ保存されます。',
    drawLink: '景品がたくさんあるなら「抽選ツール」でまとめて抽選',
    client: {
      count: { other: '全 {n} 項目' },
      weighted: '（重み付きあり）',
      leftOff: { other: '。ルーレットに載るのは {max} 項目までのため、最後の {n} 項目は入っていません。' },
      spin: 'スタート',
      minTwo: '2 つ以上',
      spinning: '回転中',
      nth: '{n} 回目の結果',
      errorMin: '項目を 2 つ以上、1 行に 1 つずつ入力してください。',
      errorChanged: '項目が変更されています。リストから直接削除してください。',
      fullscreen: '全画面',
      exitFullscreen: '全画面を終了',
      hour12: false,
    },
  },
  es: {
    resultLabel: 'Resultado',
    again: 'Girar otra vez',
    removeNow: 'Quitar de la ruleta',
    presetsLabel: 'Ruletas listas',
    titleLabel: 'Título de la ruleta',
    titlePlaceholder: 'Ej.: ¿Qué comemos hoy?',
    optionsLabel: 'Opciones (una por línea; agrega “*3” para que una salga 3 veces más)',
    shuffle: 'Mezclar',
    clear: 'Borrar',
    classLink: '¿Usas la misma lista cada semana? Guárdala en Mis clases',
    commentLink: '',
    classNote: ' (tendrás que pegarla allí una vez)',
    speedLabel: 'Velocidad de giro',
    speedFast: 'Rápida',
    speedNormal: 'Normal',
    speedSlow: 'Lenta',
    autoRemove: 'Quitar al ganador antes del siguiente giro',
    sound: 'Sonido al girar',
    oddsSummary: 'Probabilidad de cada opción',
    thOption: 'Opción',
    thWeight: 'Peso',
    thChance: 'Probabilidad',
    history: 'Historial de resultados',
    copyHistory: 'Copiar historial',
    clearHistory: 'Borrar historial',
    historyEmpty: 'Cada resultado se anota aquí en orden. Solo se guarda en tu navegador.',
    fsIconOnly: true,
    client: {
      count: { one: '{n} opción', other: '{n} opciones' },
      weighted: ' (con ponderación)',
      leftOff: {
        one: '. La ruleta admite hasta {max}, así que la última quedó fuera.',
        other: '. La ruleta admite hasta {max}, así que las últimas {n} quedaron fuera.',
      },
      spin: 'Girar',
      minTwo: 'Mín. 2',
      spinning: '…',
      nth: 'Giro #{n}',
      errorMin: 'Agrega al menos 2 opciones, una por línea.',
      errorChanged: 'Las opciones cambiaron después de ese giro. Mejor borra la línea de la lista.',
      fullscreen: 'Pantalla completa',
      exitFullscreen: 'Salir de pantalla completa',
      hour12: true,
    },
  },
});
