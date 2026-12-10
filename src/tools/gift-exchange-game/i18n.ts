import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';
import type { NamesError } from './logic';

export interface DicePreset {
  id: string;
  name: string;
  /** Six rules, for faces 1 to 6. */
  rules: string[];
}

export interface Strings {
  modeAria: string;
  modeSteal: string;
  modeDice: string;
  namesLabel: string;
  namesPlaceholder: string;
  sample: string;
  maxStealsLabel: string;
  maxStealsHint: string;
  unlimited: string;
  noStealBack: string;
  finalSwap: string;
  start: string;
  privacyNote: string;
  undo: string;
  labelLabel: string;
  labelPlaceholder: string;
  openNew: string;
  orSteal: string;
  keep: string;
  copy: string;
  playAgain: string;
  restart: string;
  boardHeading: string;
  logHeading: string;
  roll: string;
  dieAria: string;
  diceIdle: string;
  presetLabel: string;
  custom: string;
  rulesLabel: string;
  timerLabel: string;
  timerOff: string;
  timerHint: string;
  diceReset: string;
  client: {
    sampleNames: string[];
    /** {n} people. */
    count: PluralForms;
    nameErrors: Record<Exclude<NamesError, null>, string>;
    /** {n} steals, for the limit menu. */
    stealsOption: PluralForms;
    /** {n} the gift's number. */
    giftNumber: string;
    /** {opened} of {total} gifts opened. */
    progress: string;
    /** {name} */
    turnOf: string;
    /** {n} place in the order, {total} players. */
    turnHint: string;
    /** {name} just lost their gift. */
    stolenFrom: string;
    /** {name} chooses again. */
    chooseAgain: string;
    noBackHint: string;
    /** {name} the first player. */
    finalTurn: string;
    finalHint: string;
    doneTitle: string;
    doneHint: string;
    /** {name} */
    holder: string;
    /** {n} steals so far, {max} the limit. */
    stealCount: string;
    /** {n} steals so far, no limit. */
    stealCountNoMax: PluralForms;
    locked: string;
    blocked: string;
    yours: string;
    stealAction: string;
    swapAction: string;
    waiting: string;
    choosing: string;
    noGift: string;
    events: {
      /** {name} opened {gift}. */
      open: string;
      /** {name} stole {gift} from {from}. */
      steal: string;
      /** Appended when that steal locked the gift. */
      locked: string;
      /** {name} swapped with {with}: took {took}, gave {gave}. */
      swap: string;
      /** {name} */
      keep: string;
    };
    confirmRestart: string;
    resultTitle: string;
    fullscreen: string;
    exitFullscreen: string;
    /** {n} rolls so far. */
    rolls: PluralForms;
    /** {n} the face rolled. */
    rolled: string;
    timeUp: string;
    /** {n} minutes, for the timer menu. */
    minutes: PluralForms;
    presets: DicePreset[];
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    modeAria: '遊戲玩法',
    modeSteal: '白象搶禮物',
    modeDice: '骰子換禮物',
    namesLabel: '參加的人（一行一個）',
    namesPlaceholder: '小明\n阿華\n小美\n…',
    sample: '填入範例',
    maxStealsLabel: '同一份禮物最多被搶幾次',
    maxStealsHint: '搶到上限，禮物就鎖定在最後拿到的人手上。最常見的是 3 次。',
    unlimited: '不限次數',
    noStealBack: '被搶的人不能馬上搶回同一份',
    finalSwap: '最後讓第 1 位再換一次（補償先拆的人）',
    start: '抽順序，開始遊戲',
    privacyNote: '名單和遊戲進度只存在這台裝置的瀏覽器裡，不會上傳。重新整理也會接著玩。',
    undo: '復原',
    labelLabel: '拆到什麼？（可以不填）',
    labelPlaceholder: '例如：香氛蠟燭',
    openNew: '拆一份新禮物',
    orSteal: '或是搶一份已經拆開的：',
    keep: '不換，保留自己的',
    copy: '複製結果',
    playAgain: '同一群人再玩一局',
    restart: '結束這一局，回到名單',
    boardHeading: '順序和每個人手上的禮物',
    logHeading: '過程紀錄',
    roll: '擲骰子',
    dieAria: '骰子，點一下就擲',
    diceIdle: '大家圍成一圈，每人拿一份包好的禮物。輪到的人按「擲骰子」，照點數做。',
    presetLabel: '規則',
    custom: '自訂',
    rulesLabel: '每個點數要做什麼（可以直接改）',
    timerLabel: '遊戲時間',
    timerOff: '不計時',
    timerHint: '第一次擲骰子時開始倒數，時間到就停，手上的禮物就是自己的。',
    diceReset: '重來（次數和時間歸零）',
    client: {
      sampleNames: ['小明', '阿華', '小美', '志豪', '雅婷', '家豪', '怡君', '宗翰'],
      count: { other: '{n} 人' },
      nameErrors: { tooFew: '至少要 2 個人才能玩。', tooMany: '最多 60 人，人更多可以分組玩。' },
      stealsOption: { other: '{n} 次' },
      giftNumber: '禮物 {n}',
      progress: '已拆 {opened} / {total} 份',
      turnOf: '輪到 {name}',
      turnHint: '第 {n} 位（共 {total} 位）：拆一份新的，或搶一份已經拆開的。',
      stolenFrom: '{name} 的禮物被搶走了！',
      chooseAgain: '換 {name} 選：拆一份新的，或搶另一份。',
      noBackHint: '剛被搶走的那份不能馬上搶回來。',
      finalTurn: '最後機會：{name} 可以跟任何人換一次',
      finalHint: '鎖定的禮物不能換。想留著自己的就按「不換」。',
      doneTitle: '交換結束！',
      doneHint: '每個人最後拿到的禮物在下面，可以複製貼到群組。',
      holder: '在 {name} 手上',
      stealCount: '被搶 {n} / {max} 次',
      stealCountNoMax: { other: '被搶 {n} 次' },
      locked: '已鎖定',
      blocked: '剛被搶走，不能馬上搶回',
      yours: '自己的',
      stealAction: '搶這份',
      swapAction: '換這份',
      waiting: '還沒輪到',
      choosing: '正在選',
      noGift: '還沒有禮物',
      events: {
        open: '{name} 拆開了 {gift}',
        steal: '{name} 搶走了 {from} 的 {gift}',
        locked: '（已鎖定）',
        swap: '{name} 最後跟 {with} 交換：拿走 {took}，給出 {gave}',
        keep: '{name} 決定保留自己的禮物',
      },
      confirmRestart: '要結束這一局、回到名單嗎？這一局的進度會清掉。',
      resultTitle: '交換禮物結果',
      fullscreen: '全螢幕',
      exitFullscreen: '離開全螢幕',
      rolls: { other: '已擲 {n} 次' },
      rolled: '擲出 {n} 點',
      timeUp: '時間到！手上的禮物就是你的了',
      minutes: { other: '{n} 分鐘' },
      presets: [
        {
          id: 'classic',
          name: '經典版',
          rules: [
            '跟左邊的人交換禮物',
            '跟右邊的人交換禮物',
            '所有人把禮物往左傳一位',
            '所有人把禮物往右傳一位',
            '跟任何一個人交換禮物',
            '幸運！不用換，換下一位擲',
          ],
        },
        {
          id: 'steal',
          name: '搶禮物版',
          rules: [
            '從任何人手上搶一份禮物',
            '跟左邊的人交換禮物',
            '跟右邊的人交換禮物',
            '所有人把禮物往左傳一位',
            '跟對面的人交換禮物',
            '再擲一次',
          ],
        },
        {
          id: 'unwrap',
          name: '邊拆邊換版',
          rules: [
            '拆開手上的禮物（已經拆開就跟左邊的人換）',
            '跟左邊的人交換禮物',
            '跟右邊的人交換禮物',
            '搶一份已經拆開的禮物',
            '所有人把禮物往右傳一位',
            '指定兩個人互換禮物',
          ],
        },
      ],
    },
  },
  en: {
    modeAria: 'Game',
    modeSteal: 'White Elephant',
    modeDice: 'Dice game',
    namesLabel: 'Players (one per line)',
    namesPlaceholder: 'Ava\nBen\nChloe\n…',
    sample: 'Fill in an example',
    maxStealsLabel: 'Steals before a gift is locked',
    maxStealsHint: 'Once a gift hits the limit, it stays with whoever has it. Three is the most common rule.',
    unlimited: 'No limit',
    noStealBack: 'No immediate steal-backs',
    finalSwap: 'Player 1 gets one last swap at the end',
    start: 'Draw the order and start',
    privacyNote: 'Names and the game stay in this browser and are never uploaded. Reload the page and the game picks up where it was.',
    undo: 'Undo',
    labelLabel: 'What was in it? (optional)',
    labelPlaceholder: 'e.g. scented candle',
    openNew: 'Open a new gift',
    orSteal: 'Or steal a gift that’s already open:',
    keep: 'Keep my gift',
    copy: 'Copy results',
    playAgain: 'Play again with the same people',
    restart: 'End this game and go back to the list',
    boardHeading: 'Turn order and who has what',
    logHeading: 'What happened',
    roll: 'Roll the die',
    dieAria: 'Die, tap to roll',
    diceIdle: 'Sit in a circle, each holding a wrapped gift. Whoever’s turn it is taps “Roll the die” and does what it says.',
    presetLabel: 'Rules',
    custom: 'Custom',
    rulesLabel: 'What each number means (edit freely)',
    timerLabel: 'Game length',
    timerOff: 'No timer',
    timerHint: 'The clock starts on the first roll. When time is up, everyone keeps the gift in their hands.',
    diceReset: 'Start over (clear rolls and timer)',
    client: {
      sampleNames: ['Ava', 'Ben', 'Chloe', 'Dan', 'Emma', 'Finn', 'Grace', 'Henry'],
      count: { one: '{n} player', other: '{n} players' },
      nameErrors: { tooFew: 'You need at least 2 players.', tooMany: 'Up to 60 players. For a bigger group, split into teams.' },
      stealsOption: { one: '{n} steal', other: '{n} steals' },
      giftNumber: 'Gift #{n}',
      progress: '{opened} of {total} gifts opened',
      turnOf: '{name}’s turn',
      turnHint: 'Player {n} of {total}: open a new gift or steal one that’s already open.',
      stolenFrom: '{name} just lost their gift!',
      chooseAgain: 'Over to {name}: open a new gift or steal a different one.',
      noBackHint: 'The gift that was just taken can’t be stolen straight back.',
      finalTurn: 'Last chance: {name} may swap with anyone',
      finalHint: 'Locked gifts can’t be taken. To keep your own gift, tap “Keep my gift”.',
      doneTitle: 'That’s a wrap!',
      doneHint: 'Here’s who ended up with what. Copy it to share with the group.',
      holder: 'With {name}',
      stealCount: 'Stolen {n} of {max}',
      stealCountNoMax: { one: 'Stolen {n} time', other: 'Stolen {n} times' },
      locked: 'Locked',
      blocked: 'Just taken, no steal-back',
      yours: 'Yours',
      stealAction: 'Steal',
      swapAction: 'Swap',
      waiting: 'Waiting',
      choosing: 'Choosing',
      noGift: 'No gift yet',
      events: {
        open: '{name} opened {gift}',
        steal: '{name} stole {gift} from {from}',
        locked: ' (locked)',
        swap: '{name} swapped with {with}: took {took}, gave {gave}',
        keep: '{name} kept their gift',
      },
      confirmRestart: 'End this game and go back to the list? This game’s progress will be cleared.',
      resultTitle: 'Gift exchange results',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      rolls: { one: '{n} roll', other: '{n} rolls' },
      rolled: 'Rolled a {n}',
      timeUp: 'Time’s up! The gift in your hands is yours',
      minutes: { one: '{n} minute', other: '{n} minutes' },
      presets: [
        {
          id: 'classic',
          name: 'Classic',
          rules: [
            'Swap gifts with the person on your left',
            'Swap gifts with the person on your right',
            'Everyone passes their gift one seat left',
            'Everyone passes their gift one seat right',
            'Swap with anyone you choose',
            'Lucky you! Keep your gift, next player rolls',
          ],
        },
        {
          id: 'steal',
          name: 'Steal',
          rules: [
            'Steal a gift from anyone',
            'Swap gifts with the person on your left',
            'Swap gifts with the person on your right',
            'Everyone passes their gift one seat left',
            'Swap with the person across from you',
            'Roll again',
          ],
        },
        {
          id: 'unwrap',
          name: 'Unwrap as you go',
          rules: [
            'Unwrap your gift (already open? swap with your left)',
            'Swap gifts with the person on your left',
            'Swap gifts with the person on your right',
            'Steal a gift that’s already open',
            'Everyone passes their gift one seat right',
            'Pick two people to swap gifts',
          ],
        },
      ],
    },
  },
  ja: {
    modeAria: 'ゲームの種類',
    modeSteal: '奪い合い',
    modeDice: 'サイコロで交換',
    namesLabel: '参加者（1 行に 1 人）',
    namesPlaceholder: 'さくら\nはると\nゆい\n…',
    sample: '例を入れる',
    maxStealsLabel: '1 つのプレゼントを奪える回数',
    maxStealsHint: '上限まで奪われたプレゼントは、最後に持っている人のものに決まります。3 回がよく使われるルールです。',
    unlimited: '制限なし',
    noStealBack: '奪われた人はすぐに奪い返せない',
    finalSwap: '最後に 1 番目の人がもう一度交換できる',
    start: '順番を決めてスタート',
    privacyNote: '名前と進行状況はこの端末のブラウザにだけ保存され、送信されません。ページを再読み込みしても続きから遊べます。',
    undo: '元に戻す',
    labelLabel: '中身は？（空欄でも OK）',
    labelPlaceholder: '例：アロマキャンドル',
    openNew: '新しいプレゼントを開ける',
    orSteal: 'または、開いているプレゼントを奪う：',
    keep: '交換しない',
    copy: '結果をコピー',
    playAgain: '同じメンバーでもう一回',
    restart: 'このゲームを終えて名前の入力に戻る',
    boardHeading: '順番と、いま持っているプレゼント',
    logHeading: '経過',
    roll: 'サイコロを振る',
    dieAria: 'サイコロ。タップで振る',
    diceIdle: '輪になって座り、全員が包んだプレゼントを 1 つずつ持ちます。順番の人が「サイコロを振る」を押して、出た目の通りにします。',
    presetLabel: 'ルール',
    custom: 'カスタム',
    rulesLabel: '出た目ごとの指示（自由に書き換えられます）',
    timerLabel: '制限時間',
    timerOff: 'なし',
    timerHint: '最初にサイコロを振ったときにスタートし、時間切れのときに持っているプレゼントが自分のものになります。',
    diceReset: 'やり直す（回数と時間をリセット）',
    client: {
      sampleNames: ['さくら', 'はると', 'ゆい', 'そうた', 'ひなた', 'れん', 'あおい', 'みなと'],
      count: { other: '{n} 人' },
      nameErrors: { tooFew: '2 人以上入力してください。', tooMany: '60 人までです。それより多いときはグループに分けてください。' },
      stealsOption: { other: '{n} 回' },
      giftNumber: 'プレゼント {n}',
      progress: '{opened} / {total} 個 開封',
      turnOf: '{name} さんの番',
      turnHint: '{total} 人中 {n} 番目：新しいプレゼントを開けるか、開いているものを奪います。',
      stolenFrom: '{name} さんのプレゼントが奪われました！',
      chooseAgain: '{name} さんがもう一度選びます：新しいものを開けるか、別のものを奪います。',
      noBackHint: 'いま奪われたプレゼントはすぐに奪い返せません。',
      finalTurn: 'ラストチャンス：{name} さんは誰とでも 1 回交換できます',
      finalHint: 'ロックされたプレゼントは選べません。そのままでよければ「交換しない」を押します。',
      doneTitle: '交換終了！',
      doneHint: '最後に誰が何を持っているかは下の通りです。コピーしてグループに送れます。',
      holder: '{name} さんが持っています',
      stealCount: '{n} / {max} 回奪われた',
      stealCountNoMax: { other: '{n} 回奪われた' },
      locked: 'ロック',
      blocked: 'いま奪われたので奪い返せません',
      yours: '自分の',
      stealAction: '奪う',
      swapAction: '交換',
      waiting: 'まだ',
      choosing: '選択中',
      noGift: 'まだなし',
      events: {
        open: '{name} さんが {gift} を開けた',
        steal: '{name} さんが {from} さんの {gift} を奪った',
        locked: '（ロック）',
        swap: '{name} さんが {with} さんと交換：{took} を受け取り {gave} を渡した',
        keep: '{name} さんは交換しなかった',
      },
      confirmRestart: 'このゲームを終えて名前の入力に戻りますか？いまの進行状況は消えます。',
      resultTitle: 'プレゼント交換の結果',
      fullscreen: '全画面',
      exitFullscreen: '全画面を終了',
      rolls: { other: '{n} 回目' },
      rolled: '{n} の目',
      timeUp: 'タイムアップ！いま持っているプレゼントがあなたのものです',
      minutes: { other: '{n} 分' },
      presets: [
        {
          id: 'classic',
          name: '定番',
          rules: [
            '左の人とプレゼントを交換',
            '右の人とプレゼントを交換',
            '全員がプレゼントを左へ 1 つ回す',
            '全員がプレゼントを右へ 1 つ回す',
            '好きな人と交換',
            'ラッキー！交換なしで次の人へ',
          ],
        },
        {
          id: 'steal',
          name: '奪い合い',
          rules: [
            '好きな人からプレゼントを奪う',
            '左の人とプレゼントを交換',
            '右の人とプレゼントを交換',
            '全員がプレゼントを左へ 1 つ回す',
            '向かいの人と交換',
            'もう一度振る',
          ],
        },
        {
          id: 'unwrap',
          name: '開けながら交換',
          rules: [
            '手元のプレゼントを開ける（開封済みなら左の人と交換）',
            '左の人とプレゼントを交換',
            '右の人とプレゼントを交換',
            '開封済みのプレゼントを奪う',
            '全員がプレゼントを右へ 1 つ回す',
            '2 人を指名してプレゼントを交換させる',
          ],
        },
      ],
    },
  },
  es: {
    modeAria: 'Dinámica',
    modeSteal: 'Intercambio robado',
    modeDice: 'Juego del dado',
    namesLabel: 'Participantes (uno por línea)',
    namesPlaceholder: 'Ana\nLuis\nSofía\n…',
    sample: 'Llenar con un ejemplo',
    maxStealsLabel: 'Veces que se puede robar un regalo',
    maxStealsHint: 'Cuando un regalo llega al límite, se queda con quien lo tiene. Lo más común son 3 robos.',
    unlimited: 'Sin límite',
    noStealBack: 'No se puede recuperar en seguida el regalo que te robaron',
    finalSwap: 'Al final, el primero puede cambiar una vez más',
    start: 'Sortear turnos y empezar',
    privacyNote: 'Los nombres y la partida se guardan solo en este navegador y no se suben a ningún lado. Si recargas la página, sigues donde ibas.',
    undo: 'Deshacer',
    labelLabel: '¿Qué le tocó? (opcional)',
    labelPlaceholder: 'p. ej. vela aromática',
    openNew: 'Abrir un regalo nuevo',
    orSteal: 'O robar un regalo que ya está abierto:',
    keep: 'Me quedo con el mío',
    copy: 'Copiar resultado',
    playAgain: 'Jugar otra vez con los mismos',
    restart: 'Terminar esta partida y volver a la lista',
    boardHeading: 'Turnos y qué tiene cada quien',
    logHeading: 'Lo que pasó',
    roll: 'Tirar el dado',
    dieAria: 'Dado, toca para tirar',
    diceIdle: 'Siéntense en círculo, cada quien con un regalo envuelto. A quien le toque, presiona “Tirar el dado” y hace lo que diga.',
    presetLabel: 'Reglas',
    custom: 'Personalizadas',
    rulesLabel: 'Qué hacer con cada número (puedes cambiarlo)',
    timerLabel: 'Duración',
    timerOff: 'Sin tiempo',
    timerHint: 'El reloj arranca con la primera tirada. Cuando se acaba el tiempo, cada quien se queda con el regalo que tiene en las manos.',
    diceReset: 'Empezar de nuevo (tiradas y tiempo en cero)',
    client: {
      sampleNames: ['Ana', 'Luis', 'Sofía', 'Diego', 'Valeria', 'Carlos', 'Camila', 'Mateo'],
      count: { one: '{n} persona', other: '{n} personas' },
      nameErrors: { tooFew: 'Se necesitan al menos 2 personas.', tooMany: 'Máximo 60 personas. Si son más, dividan el grupo.' },
      stealsOption: { one: '{n} robo', other: '{n} robos' },
      giftNumber: 'Regalo {n}',
      progress: '{opened} de {total} regalos abiertos',
      turnOf: 'Turno de {name}',
      turnHint: 'Lugar {n} de {total}: abre un regalo nuevo o roba uno que ya esté abierto.',
      stolenFrom: '¡A {name} le robaron su regalo!',
      chooseAgain: 'Ahora elige {name}: abre uno nuevo o roba otro.',
      noBackHint: 'El regalo que te acaban de robar no se puede recuperar en seguida.',
      finalTurn: 'Última oportunidad: {name} puede cambiar con quien quiera',
      finalHint: 'Los regalos bloqueados no se pueden tomar. Para quedarte con el tuyo, presiona “Me quedo con el mío”.',
      doneTitle: '¡Se acabó el intercambio!',
      doneHint: 'Así quedó cada quien. Cópialo para mandarlo al grupo.',
      holder: 'Lo tiene {name}',
      stealCount: 'Robado {n} de {max}',
      stealCountNoMax: { one: 'Robado {n} vez', other: 'Robado {n} veces' },
      locked: 'Bloqueado',
      blocked: 'Te lo acaban de robar',
      yours: 'El tuyo',
      stealAction: 'Robar',
      swapAction: 'Cambiar',
      waiting: 'En espera',
      choosing: 'Eligiendo',
      noGift: 'Sin regalo',
      events: {
        open: '{name} abrió {gift}',
        steal: '{name} le robó {gift} a {from}',
        locked: ' (bloqueado)',
        swap: '{name} cambió con {with}: se llevó {took} y dio {gave}',
        keep: '{name} se quedó con su regalo',
      },
      confirmRestart: '¿Terminar esta partida y volver a la lista? Se borrará el avance de esta partida.',
      resultTitle: 'Resultado del intercambio',
      fullscreen: 'Pantalla completa',
      exitFullscreen: 'Salir de pantalla completa',
      rolls: { one: '{n} tirada', other: '{n} tiradas' },
      rolled: 'Salió {n}',
      timeUp: '¡Se acabó el tiempo! El regalo que tienes es tuyo',
      minutes: { one: '{n} minuto', other: '{n} minutos' },
      presets: [
        {
          id: 'classic',
          name: 'Clásico',
          rules: [
            'Cambia tu regalo con la persona de tu izquierda',
            'Cambia tu regalo con la persona de tu derecha',
            'Todos pasan su regalo un lugar a la izquierda',
            'Todos pasan su regalo un lugar a la derecha',
            'Cambia con quien tú quieras',
            '¡Suerte! Te quedas con tu regalo y tira el siguiente',
          ],
        },
        {
          id: 'steal',
          name: 'Con robo',
          rules: [
            'Róbale un regalo a quien quieras',
            'Cambia tu regalo con la persona de tu izquierda',
            'Cambia tu regalo con la persona de tu derecha',
            'Todos pasan su regalo un lugar a la izquierda',
            'Cambia con la persona de enfrente',
            'Tira otra vez',
          ],
        },
        {
          id: 'unwrap',
          name: 'Abriendo regalos',
          rules: [
            'Abre tu regalo (si ya está abierto, cambia con tu izquierda)',
            'Cambia tu regalo con la persona de tu izquierda',
            'Cambia tu regalo con la persona de tu derecha',
            'Roba un regalo que ya esté abierto',
            'Todos pasan su regalo un lugar a la derecha',
            'Elige a dos personas para que cambien sus regalos',
          ],
        },
      ],
    },
  },
});
