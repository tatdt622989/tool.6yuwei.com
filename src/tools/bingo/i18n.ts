import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';
import type { ThemeId } from './themes';
import { liveClient, liveMarkup, type LiveClient, type LiveMarkup } from './live-i18n';

export interface Strings {
  modeLabel: string;
  modeNumbers: string;
  modeTheme: string;
  themeLabel: string;
  /** Only the topics this language offers, see themesFor(). */
  themes: Partial<Record<ThemeId, string>>;
  draw: string;
  undo: string;
  voice: string;
  recentLabel: string;
  boardLabel: string;
  rangeLabel: string;
  rangeCustom: string;
  rangeCustomLabel: string;
  copyHistory: string;
  cancel: string;
  cardsTitle: string;
  cardsLead: string;
  cardCount: string;
  cardSize: string;
  freeCenter: string;
  cardTitleLabel: string;
  cardTitlePlaceholder: string;
  perPage: string;
  generate: string;
  print: string;
  checkTitle: string;
  checkLead: string;
  checkLabel: string;
  checkButton: string;
  live: LiveMarkup;
  /** Link to prize-draw, on the locales that have it. */
  drawLink?: string;
  client: {
    live: LiveClient;
    /** BCP 47 tag for the spoken call. */
    voiceLang: string;
    soundOn: string;
    soundOff: string;
    fullscreen: string;
    exitFullscreen: string;
    /** {n} called, {max} in the game */
    progress: string;
    statusIdle: string;
    statusRolling: string;
    /** {call} = "B-12" or "12" */
    statusCalled: string;
    statusDone: string;
    rangeHint: string;
    rangeLocked: string;
    themeHow: string;
    /** Instead of themeHow when the topic is songs. */
    songsHow: string;
    themeLocked: string;
    /** The printed cards belong to another topic than the one picked now. */
    themeMismatch: string;
    reset: string;
    resetConfirm: string;
    /** Text on the free square. */
    free: string;
    /** {n} = card number */
    cardNo: string;
    defaultCardTitle: string;
    /** {n} cards made */
    cardsReady: PluralForms;
    /** {n} cards made although more were asked for */
    cardsFewer: PluralForms;
    /** {max} {size} {need} */
    errorCardFit: string;
    /** The cards were made for 1 to {max}, the caller now draws from 1 to {range}. */
    rangeMismatch: string;
    previewLabel: string;
    checkEmpty: string;
    /** {n} = highest card number */
    checkMissing: string;
    /** {id} card number, {n} lines */
    checkLines: PluralForms;
    /** {id} card number */
    checkNoLine: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    modeLabel: '玩哪一種',
    modeNumbers: '數字賓果',
    modeTheme: '主題賓果',
    themeLabel: '選主題',
    themes: { A: '動物', F: '食物', C: '國家', W: '英文單字', S: '華語歌' },
    draw: '抽下一個',
    undo: '收回上一個',
    voice: '語音唸出',
    recentLabel: '前幾個',
    boardLabel: '已抽出的',
    rangeLabel: '號碼範圍',
    rangeCustom: '自訂',
    rangeCustomLabel: '最大號碼',
    copyHistory: '複製已抽出的',
    cancel: '取消',
    cardsTitle: '產生並列印賓果卡',
    cardsLead: '依照上面選的玩法產生不重複的賓果卡，每張都有編號，可以直接列印或存成 PDF。',
    cardCount: '張數',
    cardSize: '格數',
    freeCenter: '中間放免費格',
    cardTitleLabel: '卡片標題（可不填）',
    cardTitlePlaceholder: '例如：2027 尾牙賓果',
    perPage: '每頁張數',
    generate: '產生賓果卡',
    print: '列印',
    checkTitle: '有人喊賓果？輸入卡片編號對獎',
    checkLead: '輸入賓果卡右上角的編號，畫面會標出已經抽出的格子和連線數。只能查這台裝置最後一次產生的卡片。',
    checkLabel: '卡片編號',
    checkButton: '對獎',
    live: liveMarkup['zh-TW'],
    drawLink: '還要抽獎品？用尾牙抽獎，從名單直接抽出得主',
    client: {
      live: liveClient['zh-TW'],
      voiceLang: 'zh-TW',
      soundOn: '開啟音效',
      soundOff: '關閉音效',
      fullscreen: '全螢幕',
      exitFullscreen: '離開全螢幕',
      progress: '已抽 {n} / {max}',
      statusIdle: '按「抽下一個」開始',
      statusRolling: '抽選中…',
      statusCalled: '抽出 {call}',
      statusDone: '全部都抽完了',
      rangeHint: '75 是最常見的賓果卡，號碼前面會加上 B、I、N、G、O。自己畫 5×5 格子的玩法選 25。',
      rangeLocked: '已經開始抽號。要改號碼範圍，請先按「重新開始」。',
      themeHow: '每個人的卡片格子不同。抽到的東西，自己卡上有就劃掉，先連成線的人贏。',
      songsHow: '抽到哪首就大家一起唱一句，自己卡上有就劃掉，先連成線的人贏。',
      themeLocked: '已經開始了。要換主題，請先按「重新開始」。',
      themeMismatch: '這批卡片是另一種題目。請把題目換回來，或重新產生卡片。',
      reset: '重新開始',
      resetConfirm: '確定清空？再按一次',
      free: 'FREE',
      cardNo: 'No. {n}',
      defaultCardTitle: 'BINGO',
      cardsReady: { other: '已產生 {n} 張，編號 1 到 {n}。按「列印」就能印出來或存成 PDF。' },
      cardsFewer: { other: '這個號碼範圍只排得出 {n} 張不重複的卡片，已全部產生。' },
      errorCardFit: '號碼範圍 1 到 {max} 填不滿 {size}×{size} 的卡片，請把最大號碼調到 {need} 以上，或改用較小的格數。',
      rangeMismatch: '這批卡片的號碼是 1 到 {max}，現在的號碼範圍是 1 到 {range}。請把範圍改回 {max}，或重新產生卡片。',
      previewLabel: '預覽（前 2 張）',
      checkEmpty: '還沒有賓果卡。請先在「產生並列印賓果卡」產生卡片。',
      checkMissing: '找不到這張卡片，目前的編號是 1 到 {n}。',
      checkLines: { other: '{id} 號卡：{n} 條連線' },
      checkNoLine: '{id} 號卡：還沒有連線',
    },
  },
  en: {
    modeLabel: 'Choose a game',
    modeNumbers: 'Number bingo',
    modeTheme: 'Theme bingo',
    themeLabel: 'Choose a theme',
    themes: { A: 'Animals', F: 'Food', C: 'Countries', N: 'Songs' },
    draw: 'Call next',
    undo: 'Undo last call',
    voice: 'Read aloud',
    recentLabel: 'Previous calls',
    boardLabel: 'Board of calls',
    rangeLabel: 'Number range',
    rangeCustom: 'Custom',
    rangeCustomLabel: 'Highest number',
    copyHistory: 'Copy the calls',
    cancel: 'Cancel',
    cardsTitle: 'Make and print bingo cards',
    cardsLead: 'Generate unique, numbered cards for the game chosen above, then print them or save them as a PDF.',
    cardCount: 'Cards',
    cardSize: 'Grid',
    freeCenter: 'Free space in the middle',
    cardTitleLabel: 'Card title (optional)',
    cardTitlePlaceholder: 'e.g. Holiday party bingo',
    perPage: 'Cards per page',
    generate: 'Generate cards',
    print: 'Print',
    checkTitle: 'Someone shouted bingo? Check their card',
    checkLead: 'Enter the number in the corner of the card to see its called squares and completed lines. Only the cards last generated on this device can be checked.',
    checkLabel: 'Card number',
    checkButton: 'Check card',
    live: liveMarkup.en,
    drawLink: 'Giving away prizes too? Draw winners from a list of names',
    client: {
      live: liveClient.en,
      voiceLang: 'en-US',
      soundOn: 'Turn sound on',
      soundOff: 'Turn sound off',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      progress: '{n} of {max} called',
      statusIdle: 'Press "Call next" to start',
      statusRolling: 'Drawing…',
      statusCalled: 'Called {call}',
      statusDone: 'Everything has been called',
      rangeHint: '75 is the standard US game, called with the letters B-I-N-G-O. 90 is the UK game.',
      rangeLocked: 'The game has started. To change the range, press "Start over" first.',
      themeHow: 'Every card is different. If the thing called is on your card, mark it. The first to complete a line wins.',
      songsHow: 'Sing a line of the song that comes up. If it is on your card, mark it. The first to complete a line wins.',
      themeLocked: 'The game has started. To change the theme, press "Start over" first.',
      themeMismatch: 'These cards are for a different game. Switch back to it, or generate new cards.',
      reset: 'Start over',
      resetConfirm: 'Clear everything? Press again',
      free: 'FREE',
      cardNo: 'No. {n}',
      defaultCardTitle: 'BINGO',
      cardsReady: {
        one: '{n} card is ready. Press "Print" to print it or save it as a PDF.',
        other: '{n} cards are ready, numbered 1 to {n}. Press "Print" to print them or save them as a PDF.',
      },
      cardsFewer: {
        one: 'This range only allows {n} unique card, so that is all that was made.',
        other: 'This range only allows {n} unique cards, so that is all that were made.',
      },
      errorCardFit: 'Numbers 1 to {max} cannot fill a {size}×{size} card. Raise the highest number to {need} or more, or pick a smaller grid.',
      rangeMismatch: 'These cards use the numbers 1 to {max}, but the number range is now 1 to {range}. Change it back to {max}, or generate new cards.',
      previewLabel: 'Preview (first 2 cards)',
      checkEmpty: 'No cards yet. Generate them under "Make and print bingo cards" first.',
      checkMissing: 'No such card. The current cards are numbered 1 to {n}.',
      checkLines: { one: 'Card {id}: {n} line', other: 'Card {id}: {n} lines' },
      checkNoLine: 'Card {id}: no line yet',
    },
  },
  ja: {
    modeLabel: '遊び方',
    modeNumbers: '数字ビンゴ',
    modeTheme: 'テーマビンゴ',
    themeLabel: 'テーマを選ぶ',
    themes: { A: '動物', F: '食べ物', C: '国', W: '英単語', J: 'J-POP・歌謡曲' },
    draw: '次を引く',
    undo: '1 つ戻す',
    voice: '読み上げる',
    recentLabel: '直前に出たもの',
    boardLabel: '出たものの一覧',
    rangeLabel: '番号の範囲',
    rangeCustom: 'カスタム',
    rangeCustomLabel: '最大の番号',
    copyHistory: '出たものをコピー',
    cancel: 'キャンセル',
    cardsTitle: 'ビンゴカードを作成して印刷',
    cardsLead: '上で選んだ遊び方に合わせて、重複のない番号付きカードを作ります。そのまま印刷するか、PDF で保存できます。',
    cardCount: '枚数',
    cardSize: 'マス数',
    freeCenter: '真ん中をフリーにする',
    cardTitleLabel: 'カードのタイトル（任意）',
    cardTitlePlaceholder: '例：忘年会ビンゴ大会',
    perPage: '1 ページの枚数',
    generate: 'カードを作成',
    print: '印刷',
    checkTitle: 'ビンゴの声が上がったら、カード番号で確認',
    checkLead: 'カードの右上の番号を入力すると、出たマスとそろった列数を表示します。確認できるのは、この端末で最後に作成したカードだけです。',
    checkLabel: 'カード番号',
    checkButton: '確認する',
    live: liveMarkup.ja,
    drawLink: '景品の抽選もするなら「抽選ツール」で名簿から当選者を選べます',
    client: {
      live: liveClient.ja,
      voiceLang: 'ja-JP',
      soundOn: '効果音をオンにする',
      soundOff: '効果音をオフにする',
      fullscreen: '全画面',
      exitFullscreen: '全画面を終了',
      progress: '{n} / {max} 個',
      statusIdle: '「次を引く」を押してスタート',
      statusRolling: '抽選中…',
      statusCalled: '{call} が出ました',
      statusDone: 'すべて出ました',
      rangeHint: '市販のビンゴカードは 1〜75 です。B・I・N・G・O の文字も一緒に表示します。',
      rangeLocked: 'ゲームが始まっています。範囲を変えるには、先に「最初からやり直す」を押してください。',
      themeHow: 'カードは 1 枚ずつ違います。出たものが自分のカードにあれば印を付け、先に 1 列そろえた人の勝ちです。',
      songsHow: '出た曲をみんなでワンフレーズ歌います。自分のカードにあれば印を付け、先に 1 列そろえた人の勝ちです。',
      themeLocked: 'ゲームが始まっています。テーマを変えるには、先に「最初からやり直す」を押してください。',
      themeMismatch: 'このカードは別の遊び方用です。元に戻すか、カードを作り直してください。',
      reset: '最初からやり直す',
      resetConfirm: '本当に消しますか？もう一度押す',
      free: 'FREE',
      cardNo: 'No. {n}',
      defaultCardTitle: 'BINGO',
      cardsReady: { other: '{n} 枚作成しました（番号 1〜{n}）。「印刷」を押すと、印刷または PDF 保存ができます。' },
      cardsFewer: { other: 'この範囲で作れる重複のないカードは {n} 枚までです。すべて作成しました。' },
      errorCardFit: '1〜{max} では {size}×{size} のカードを埋められません。最大の番号を {need} 以上にするか、マス数を減らしてください。',
      rangeMismatch: 'このカードの番号は 1〜{max} ですが、今の番号の範囲は 1〜{range} です。範囲を {max} に戻すか、カードを作り直してください。',
      previewLabel: 'プレビュー（最初の 2 枚）',
      checkEmpty: 'カードがまだありません。先に「ビンゴカードを作成して印刷」でカードを作ってください。',
      checkMissing: 'その番号のカードはありません。今あるカードは 1〜{n} です。',
      checkLines: { other: 'カード {id}：{n} 列そろいました' },
      checkNoLine: 'カード {id}：まだそろっていません',
    },
  },
  es: {
    modeLabel: 'Elige el juego',
    modeNumbers: 'Bingo de números',
    modeTheme: 'Bingo temático',
    themeLabel: 'Elige un tema',
    themes: { A: 'Animales', F: 'Comida', C: 'Países', W: 'Palabras en inglés', E: 'Canciones' },
    draw: 'Sacar el siguiente',
    undo: 'Deshacer el último',
    voice: 'Cantar en voz alta',
    recentLabel: 'Los anteriores',
    boardLabel: 'Tablero de lo que ya salió',
    rangeLabel: 'Rango de números',
    rangeCustom: 'Personalizado',
    rangeCustomLabel: 'Número más alto',
    copyHistory: 'Copiar lo que ya salió',
    cancel: 'Cancelar',
    cardsTitle: 'Crear e imprimir cartones de bingo',
    cardsLead: 'Crea cartones numerados y sin repetir para el juego elegido arriba, y luego imprímelos o guárdalos en PDF.',
    cardCount: 'Cartones',
    cardSize: 'Casillas',
    freeCenter: 'Casilla libre en el centro',
    cardTitleLabel: 'Título del cartón (opcional)',
    cardTitlePlaceholder: 'p. ej. Bingo navideño de la oficina',
    perPage: 'Cartones por hoja',
    generate: 'Crear cartones',
    print: 'Imprimir',
    checkTitle: '¿Alguien gritó bingo? Revisa su cartón',
    checkLead: 'Escribe el número de la esquina del cartón para ver qué casillas ya salieron y sus líneas completas. Solo se pueden revisar los últimos cartones creados en este dispositivo.',
    checkLabel: 'Número de cartón',
    checkButton: 'Revisar cartón',
    live: liveMarkup.es,
    client: {
      live: liveClient.es,
      voiceLang: 'es-MX',
      soundOn: 'Activar sonido',
      soundOff: 'Desactivar sonido',
      fullscreen: 'Pantalla completa',
      exitFullscreen: 'Salir de pantalla completa',
      progress: '{n} de {max} cantados',
      statusIdle: 'Presiona “Sacar el siguiente” para empezar',
      statusRolling: 'Sacando…',
      statusCalled: 'Salió: {call}',
      statusDone: 'Ya salió todo',
      rangeHint: '75 es el bingo clásico, cantado con las letras B-I-N-G-O. 90 es el bingo europeo.',
      rangeLocked: 'El juego ya empezó. Para cambiar el rango, primero presiona “Empezar de nuevo”.',
      themeHow: 'Cada cartón es distinto. Si lo que sale está en tu cartón, márcalo. Gana quien complete primero una línea.',
      songsHow: 'Canten una frase de la canción que salga. Si está en tu cartón, márcala. Gana quien complete primero una línea.',
      themeLocked: 'El juego ya empezó. Para cambiar el tema, primero presiona “Empezar de nuevo”.',
      themeMismatch: 'Estos cartones son de otro juego. Regresa a ese juego o crea cartones nuevos.',
      reset: 'Empezar de nuevo',
      resetConfirm: '¿Borrar todo? Presiona otra vez',
      free: 'LIBRE',
      cardNo: 'N.º {n}',
      defaultCardTitle: 'BINGO',
      cardsReady: {
        one: '{n} cartón listo. Presiona “Imprimir” para imprimirlo o guardarlo en PDF.',
        other: '{n} cartones listos, numerados del 1 al {n}. Presiona “Imprimir” para imprimirlos o guardarlos en PDF.',
      },
      cardsFewer: {
        one: 'Con este rango solo sale {n} cartón sin repetir, así que solo se creó ese.',
        other: 'Con este rango solo salen {n} cartones sin repetir, así que solo se crearon esos.',
      },
      errorCardFit: 'Los números del 1 al {max} no alcanzan para llenar un cartón de {size}×{size}. Sube el número más alto a {need} o más, o elige menos casillas.',
      rangeMismatch: 'Estos cartones usan los números del 1 al {max}, pero ahora el rango es del 1 al {range}. Regrésalo a {max} o crea cartones nuevos.',
      previewLabel: 'Vista previa (primeros 2 cartones)',
      checkEmpty: 'Todavía no hay cartones. Primero créalos en “Crear e imprimir cartones de bingo”.',
      checkMissing: 'No existe ese cartón. Los cartones actuales van del 1 al {n}.',
      checkLines: { one: 'Cartón {id}: {n} línea', other: 'Cartón {id}: {n} líneas' },
      checkNoLine: 'Cartón {id}: todavía sin línea',
    },
  },
});
