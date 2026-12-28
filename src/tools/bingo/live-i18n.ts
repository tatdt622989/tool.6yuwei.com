// Words for the live game (phones join by QR code). Merged into i18n.ts as `live` (markup) and `client.live` (script).
import type { Locale } from '../../i18n/locales';
import type { PluralForms } from '../../i18n/format';

export interface LiveMarkup {
  open: string;
  note: string;
  join: string;
  setupTitle: string;
  lines: string;
  fullCard: string;
  prizes: string;
  go: string;
  privacy: string;
  codeLabel: string;
  codeGo: string;
  resume: string;
  scan: string;
  orOpen: string;
  thenCode: string;
  joined: string;
  near: string;
  left: string;
  qrLabel: string;
  winners: string;
  copyLink: string;
  end: string;
  cancel: string;
  paperTitle: string;
  paperLead: string;
  paperCount: string;
  paperMake: string;
  paperAgain: string;
  /** Shown after the first press on that button. */
  offNote: string;
  checkTitle: string;
  checkLead: string;
  phoneTitle: string;
  phoneRecent: string;
  phoneCard: string;
  hostOne: string;
}

export interface LiveClient {
  /** Bar above the ball: {n} called */
  called: string;
  begin: string;
  resumeDraw: string;
  letIn: string;
  /** {lines} from linesRule or fullRule, {prizes} from prizesRule */
  rule: string;
  linesRule: PluralForms;
  fullRule: string;
  prizesRule: PluralForms;
  /** {n} phones that came after the start */
  waiting: PluralForms;
  opening: string;
  errorOpen: string;
  errorBusy: string;
  errorAct: string;
  errorQr: string;
  retry: string;
  badCode: string;
  /** {code} */
  resumeText: string;
  offline: string;
  ended: string;
  /** {id} = card number */
  card: string;
  paperCard: string;
  /** {card} {n} = the ball that finished it */
  winRow: string;
  winRowLot: string;
  win: PluralForms;
  /** {n} = ball */
  winBall: string;
  /** {n} cards finished on the same ball */
  tie: PluralForms;
  /** {n} prizes left */
  tieLeft: PluralForms;
  pick: string;
  giveAll: string;
  over: PluralForms;
  overOut: string;
  next: string;
  addPrize: string;
  close: string;
  flash: string;
  flashed: string;
  flashOff: string;
  drop: string;
  dropConfirm: string;
  noWinners: string;
  endConfirm: string;
  paperReady: PluralForms;
  paperFull: string;
  checkMissing: string;
  /** {card} {n} = ball */
  checkDone: string;
  checkWon: string;
  checkNot: string;
  claim: string;
  /** The same button when every prize is gone. */
  claimMore: string;
  /** The same button for a card whose prize the host took back. */
  giveBack: string;
  /** {n} phones took a card and are not connected */
  tidy: string;
  tidyConfirm: string;
  phone: {
    joining: string;
    offline: string;
    ready: string;
    waitNext: string;
    look: string;
    /** {n} called numbers not tapped yet */
    todo: PluralForms;
    near: string;
    won: string;
    /** {n} = ball */
    wonHow: string;
    tie: string;
    tieHow: PluralForms;
    lateTitle: string;
    /** {n} = ball */
    late: string;
    taken: string;
    over: string;
    gone: string;
    goneHow: string;
    full: string;
    notYet: string;
    called: string;
    left: PluralForms;
    thisOne: string;
    keep: string;
    /** Instead of keep, when the host took the first card back. */
    swapped: string;
  };
}

export const liveMarkup: Record<Locale, LiveMarkup> = {
  'zh-TW': {
    open: '讓大家用手機領卡',
    note: '掃 QR code 就有一張賓果卡，抽出的號碼會出現在每支手機上，有人連成會自動通知。最多 500 張。',
    join: '輸入代號加入',
    setupTitle: '這一場怎麼玩',
    lines: '幾條線算中獎',
    fullCard: '全滿',
    prizes: '獎品數',
    go: '產生 QR code',
    privacy: '只存這一場的號碼和卡片，不用填姓名。開始玩之後一天沒有動靜就刪除，還沒開始的留 7 天。',
    codeLabel: '大螢幕上的 6 碼代號',
    codeGo: '領卡',
    resume: '回到這一場',
    scan: '掃 QR code 領賓果卡',
    orOpen: '或打開',
    thenCode: '輸入代號',
    joined: '已領卡',
    near: '差一格',
    left: '剩下的獎',
    qrLabel: '領卡的 QR code',
    winners: '得主',
    copyLink: '複製領卡連結',
    end: '結束這一場',
    cancel: '取消',
    paperTitle: '有人沒帶手機？印幾張紙卡',
    paperLead: '紙卡和手機在同一場對獎。請在開始抽號前印好，可以提前幾天印，7 天內開始都有效。再玩一局時號碼不變。',
    paperCount: '張數',
    paperMake: '產生並列印',
    paperAgain: '重印全部紙卡',
    offNote: '這些手機可能只是鎖了螢幕。人數對不上時才需要收回。他們再打開網頁會拿到另一張卡。開始抽號後才回來的，要按「讓晚到的人領卡」才有卡。',
    checkTitle: '用卡片編號對獎',
    checkLead: '紙卡連成時不會自動通知，請輸入紙卡右上角的編號。手機的卡也可以查。',
    phoneTitle: '你的賓果卡',
    phoneRecent: '前幾個號碼',
    phoneCard: '賓果卡',
    hostOne: '換你辦一場',
  },
  en: {
    open: 'Let everyone play on their phone',
    note: 'Guests scan a QR code to get a bingo card. Every call shows up on their phone, and you are told as soon as someone has bingo. Up to 500 cards.',
    join: 'Join with a code',
    setupTitle: 'Set up the game',
    lines: 'Lines to win',
    fullCard: 'Blackout',
    prizes: 'Prizes',
    go: 'Show the QR code',
    privacy: 'Only the numbers and cards of this game are stored. No names. A game is deleted after a day without play, or after 7 days if it never starts.',
    codeLabel: '6-character code on the big screen',
    codeGo: 'Get my card',
    resume: 'Go back to it',
    scan: 'Scan to get your bingo card',
    orOpen: 'Or open',
    thenCode: 'and enter',
    joined: 'Cards out',
    near: 'One away',
    left: 'Prizes left',
    qrLabel: 'QR code for getting a card',
    winners: 'Winners',
    copyLink: 'Copy the link to join',
    end: 'End this game',
    cancel: 'Cancel',
    paperTitle: 'Someone without a phone? Print paper cards',
    paperLead: 'Paper cards play in the same game. Print them before the first call. You can print days ahead, as long as the game starts within 7 days. They keep their numbers in the next round.',
    paperCount: 'Cards',
    paperMake: 'Make and print',
    paperAgain: 'Print all paper cards again',
    offNote: 'These phones may just be locked. Only do this when the count does not match the room. When they open the page again they get another card. After the first call, press “Let latecomers in” to give them one.',
    checkTitle: 'Check a card by its number',
    checkLead: 'You are not told when a paper card has bingo, so enter the number in its corner. You can look up phone cards too.',
    phoneTitle: 'Your bingo card',
    phoneRecent: 'Previous numbers',
    phoneCard: 'Bingo card',
    hostOne: 'Host your own game',
  },
  ja: {
    open: 'スマホでカードを配る',
    note: 'QR コードを読み取るだけでビンゴカードが届きます。出た番号は全員のスマホに表示され、ビンゴになった人は自動でわかります。最大 500 枚。',
    join: 'コードを入力して参加',
    setupTitle: 'ゲームの設定',
    lines: '何列で上がり',
    fullCard: '全マス',
    prizes: '景品の数',
    go: 'QR コードを表示',
    privacy: '保存するのはこのゲームの番号とカードだけです。名前の入力はありません。始めたゲームは 1 日使われないと削除し、始めていないゲームは 7 日間残します。',
    codeLabel: '大画面に出ている 6 文字のコード',
    codeGo: 'カードをもらう',
    resume: 'このゲームに戻る',
    scan: 'QR コードでカードをもらう',
    orOpen: 'または',
    thenCode: 'でコードを入力',
    joined: '配ったカード',
    near: 'リーチ',
    left: '残りの景品',
    qrLabel: 'カードをもらう QR コード',
    winners: '当選者',
    copyLink: '参加リンクをコピー',
    end: 'このゲームを終了',
    cancel: 'キャンセル',
    paperTitle: 'スマホがない人には紙のカード',
    paperLead: '紙のカードも同じゲームで遊べます。番号を引き始める前に印刷してください。7 日以内に始めるなら、前もって印刷しておけます。次のゲームでも番号は変わりません。',
    paperCount: '枚数',
    paperMake: '作成して印刷',
    paperAgain: '紙のカードをすべて印刷し直す',
    offNote: '画面がロックされているだけかもしれません。会場の人数と合わないときだけ回収してください。ページを開き直した人には別のカードが届きます。番号を引き始めた後に戻った人には「遅れて来た人にも配る」を押すと届きます。',
    checkTitle: 'カード番号で確認',
    checkLead: '紙のカードはビンゴになっても自動では知らせません。右上の番号を入力してください。スマホのカードも調べられます。',
    phoneTitle: 'あなたのビンゴカード',
    phoneRecent: '直前の番号',
    phoneCard: 'ビンゴカード',
    hostOne: '自分でも開催する',
  },
  es: {
    open: 'Que todos jueguen con su celular',
    note: 'Cada quien escanea un código QR y recibe su cartón. Los números salen en todos los celulares y te avisa en cuanto alguien hace bingo. Hasta 500 cartones.',
    join: 'Entrar con un código',
    setupTitle: 'Prepara el juego',
    lines: 'Líneas para ganar',
    fullCard: 'Cartón lleno',
    prizes: 'Premios',
    go: 'Mostrar el código QR',
    privacy: 'Solo se guardan los números y los cartones de este juego. No se piden nombres. Un juego se borra tras un día sin jugar, o a los 7 días si nunca empieza.',
    codeLabel: 'Código de 6 caracteres de la pantalla grande',
    codeGo: 'Recibir mi cartón',
    resume: 'Volver a ese juego',
    scan: 'Escanea y recibe tu cartón',
    orOpen: 'O entra a',
    thenCode: 'y escribe',
    joined: 'Cartones',
    near: 'A un número',
    left: 'Premios',
    qrLabel: 'Código QR para recibir un cartón',
    winners: 'Ganadores',
    copyLink: 'Copiar el enlace para entrar',
    end: 'Terminar este juego',
    cancel: 'Cancelar',
    paperTitle: '¿Alguien sin celular? Imprime cartones',
    paperLead: 'Los cartones de papel participan en el mismo juego. Imprímelos antes del primer número. Puedes hacerlo días antes, si el juego empieza en un plazo de 7 días. En la siguiente ronda conservan sus números.',
    paperCount: 'Cartones',
    paperMake: 'Crear e imprimir',
    paperAgain: 'Imprimir otra vez todos los de papel',
    offNote: 'Quizá esos celulares solo tienen la pantalla bloqueada. Hazlo solo si la cuenta no coincide con la gente que hay. Al abrir la página otra vez recibirán otro cartón. Si el juego ya empezó, presiona “Dejar entrar a los que llegan tarde” para dárselo.',
    checkTitle: 'Revisar un cartón por su número',
    checkLead: 'El juego no avisa cuando un cartón de papel hace bingo: escribe el número de su esquina. También puedes revisar los de celular.',
    phoneTitle: 'Tu cartón de bingo',
    phoneRecent: 'Números anteriores',
    phoneCard: 'Cartón de bingo',
    hostOne: 'Organiza tu propio juego',
  },
};

export const liveClient: Record<Locale, LiveClient> = {
  'zh-TW': {
    called: '第 {n} 球',
    begin: '停止領卡，開始抽號',
    resumeDraw: '停止領卡，繼續抽號',
    letIn: '讓晚到的人領卡',
    rule: '{lines}，{prizes}',
    linesRule: { other: '連成 {n} 條線中獎' },
    fullRule: '整張全滿中獎',
    prizesRule: { other: '共 {n} 個獎' },
    waiting: { other: '有 {n} 個人晚到，還沒有卡' },
    opening: '準備中…',
    errorOpen: '現在連不上，請再試一次。也可以先用下面的抽號機和紙卡。',
    errorBusy: '這個網路開太多場了，請等一分鐘再試，或改用手機網路。',
    errorAct: '沒有成功，請看一下網路，再按一次。',
    errorQr: 'QR code 沒有載入。',
    retry: '再試一次',
    badCode: '代號是 6 個英文字母或數字，請對照大螢幕再輸入一次。',
    resumeText: '你有一場還沒結束，代號 {code}。',
    offline: '連線中斷，正在重新連接。號碼和卡片都還在。',
    ended: '這一場已經結束，資料也刪除了。',
    card: '{id} 號卡',
    paperCard: '紙卡 {id} 號',
    winRow: '{card}，第 {n} 球連成',
    winRowLot: '{card}，第 {n} 球連成，抽籤抽中',
    win: { other: '賓果！' },
    winBall: '第 {n} 球連成',
    tie: { other: '{n} 張卡同一球連成' },
    tieLeft: { other: '獎只剩 {n} 個' },
    pick: '抽出得主',
    giveAll: '加獎，每個人都有',
    over: { other: '{n} 個獎都送出去了' },
    overOut: '號碼全部抽完了',
    next: '再玩一局',
    addPrize: '再加一個獎',
    close: '關閉',
    flash: '讓這支手機閃一下',
    flashed: '手機正在閃',
    flashOff: '這支手機目前沒有連線',
    drop: '沒人領，收回這個獎',
    dropConfirm: '確定收回？再按一次',
    noWinners: '還沒有人中獎',
    endConfirm: '確定結束並刪除？再按一次',
    paperReady: { other: '已經有 {n} 張紙卡' },
    paperFull: '一場最多 500 張卡，請把張數調少。',
    checkMissing: '這一場沒有這個編號的卡。',
    checkDone: '{card}：第 {n} 球連成',
    checkWon: '{card}：第 {n} 球連成，已經是得主',
    checkNot: '{card}：還沒連成',
    claim: '確認中獎',
    claimMore: '獎送完了，再加一個給這張卡',
    giveBack: '把獎還給這張卡',
    tidy: '收回斷線的卡（{n}）',
    tidyConfirm: '確定收回？再按一次',
    phone: {
      joining: '正在領卡…',
      offline: '連線中斷，正在重新連接。你的卡還在。',
      ready: '卡片好了，等主持人開始',
      waitNext: '這一局已經開始了，請主持人開放領卡，或等下一局',
      look: '等下一個號碼',
      todo: { other: '有 {n} 個開出的號碼還沒點' },
      near: '差一格就中了！',
      won: '賓果！你中獎了',
      wonHow: '第 {n} 球連成。把手機拿給主持人看',
      tie: '賓果！等大螢幕抽得主',
      tieHow: { other: '{n} 個人同一球連成' },
      lateTitle: '你也連成了',
      late: '第 {n} 球連成，但獎已經送完了',
      taken: '主持人把這個獎收回了。你在現場的話，請告訴主持人',
      over: '獎都送出去了',
      gone: '這一場結束了',
      goneHow: '謝謝你來玩。',
      full: '這一場已經滿 500 張卡了，請告訴主持人',
      notYet: '{call} 還沒開出來',
      called: '已開出',
      left: { other: '還有 {n} 個獎' },
      thisOne: '就是這支手機！',
      keep: '鎖螢幕或關掉再打開，都是同一張卡。忘了點也算中獎。',
      swapped: '主持人收回了你原本的卡，這是新的一張。',
    },
  },
  en: {
    called: 'Call {n}',
    begin: 'Close entry and start calling',
    resumeDraw: 'Close entry and keep calling',
    letIn: 'Let latecomers in',
    rule: '{lines}, {prizes}',
    linesRule: { one: '{n} line wins', other: '{n} lines win' },
    fullRule: 'A full card wins',
    prizesRule: { one: '{n} prize', other: '{n} prizes' },
    waiting: { one: '{n} latecomer has no card yet', other: '{n} latecomers have no card yet' },
    opening: 'Getting ready…',
    errorOpen: 'Cannot connect right now. Try again, or use the caller and paper cards below.',
    errorBusy: 'Too many new games from this network. Wait a minute, or switch to mobile data.',
    errorAct: 'That did not go through. Check your connection and press again.',
    errorQr: 'The QR code did not load.',
    retry: 'Try again',
    badCode: 'The code has 6 letters or digits. Check the big screen and type it again.',
    resumeText: 'You have a game that is still open, code {code}.',
    offline: 'Connection lost. Reconnecting… The numbers and cards are safe.',
    ended: 'This game is over and its data has been deleted.',
    card: 'Card {id}',
    paperCard: 'Paper card {id}',
    winRow: '{card}, on call {n}',
    winRowLot: '{card}, on call {n}, picked in the draw',
    win: { other: 'Bingo!' },
    winBall: 'on call {n}',
    tie: { other: '{n} cards got bingo on the same call' },
    tieLeft: { one: 'Only {n} prize left', other: 'Only {n} prizes left' },
    pick: 'Draw the winner',
    giveAll: 'Add prizes so everyone wins',
    over: { one: 'The prize has been won', other: 'All {n} prizes have been won' },
    overOut: 'All numbers have been called',
    next: 'Play another round',
    addPrize: 'Add one more prize',
    close: 'Close',
    flash: 'Flash this phone',
    flashed: 'The phone is flashing',
    flashOff: 'This phone is not connected right now',
    drop: 'Nobody came, take the prize back',
    dropConfirm: 'Take it back? Press again',
    noWinners: 'No winners yet',
    endConfirm: 'End and delete? Press again',
    paperReady: { one: '{n} paper card in this game', other: '{n} paper cards in this game' },
    paperFull: 'A game can have up to 500 cards. Print fewer.',
    checkMissing: 'There is no card with this number in the game.',
    checkDone: '{card}: bingo on call {n}',
    checkWon: '{card}: bingo on call {n}, already a winner',
    checkNot: '{card}: no bingo yet',
    claim: 'Confirm the win',
    claimMore: 'Prizes are gone: add one for this card',
    giveBack: 'Give the prize back to this card',
    tidy: 'Take back unused cards ({n})',
    tidyConfirm: 'Take them back? Press again',
    phone: {
      joining: 'Getting your card…',
      offline: 'Connection lost. Reconnecting… Your card is safe.',
      ready: 'Your card is ready. Waiting for the host',
      waitNext: 'This round has started. Ask the host to let you in, or wait for the next one',
      look: 'Waiting for the next number',
      todo: { one: '{n} called number to tap', other: '{n} called numbers to tap' },
      near: 'One number away!',
      won: 'Bingo! You won',
      wonHow: 'Bingo on call {n}. Show this phone to the host',
      tie: 'Bingo! Watch the big screen for the draw',
      tieHow: { other: '{n} people got bingo on the same call' },
      lateTitle: 'You got bingo too',
      late: 'It came on call {n}, after the prizes were gone',
      taken: 'The host took this prize back. If you are here, tell the host',
      over: 'All prizes have been won',
      gone: 'This game is over',
      goneHow: 'Thanks for playing.',
      full: 'This game already has 500 cards. Tell the host',
      notYet: '{call} has not been called yet',
      called: 'called',
      left: { one: '{n} prize left', other: '{n} prizes left' },
      thisOne: 'This is the one!',
      keep: 'Lock your phone or close the page and you still have this card. You win even if you forget to tap.',
      swapped: 'The host took your first card back. This is your new one.',
    },
  },
  ja: {
    called: '{n} 個目',
    begin: '受付を締め切って番号を引く',
    resumeDraw: '受付を締め切って続ける',
    letIn: '遅れて来た人にも配る',
    rule: '{lines}、{prizes}',
    linesRule: { other: '{n} 列そろえば上がり' },
    fullRule: '全マスそろえば上がり',
    prizesRule: { other: '景品 {n} 個' },
    waiting: { other: '遅れて来た {n} 人がカードを待っています' },
    opening: '準備中…',
    errorOpen: '今はつながりません。もう一度お試しください。下の抽選マシーンと紙のカードは使えます。',
    errorBusy: 'このネットワークで作られたゲームが多すぎます。1 分待つか、モバイル通信でお試しください。',
    errorAct: 'うまくいきませんでした。通信を確認して、もう一度押してください。',
    errorQr: 'QR コードを読み込めませんでした。',
    retry: 'もう一度',
    badCode: 'コードは英数字 6 文字です。大画面を見て、もう一度入力してください。',
    resumeText: '終わっていないゲームがあります（コード {code}）。',
    offline: '接続が切れました。つなぎ直しています。番号とカードはそのままです。',
    ended: 'このゲームは終了し、データも削除されました。',
    card: 'カード {id}',
    paperCard: '紙のカード {id}',
    winRow: '{card}、{n} 個目でビンゴ',
    winRowLot: '{card}、{n} 個目でビンゴ（抽選で当選）',
    win: { other: 'ビンゴ！' },
    winBall: '{n} 個目でそろいました',
    tie: { other: '{n} 人が同時にビンゴ' },
    tieLeft: { other: '景品は残り {n} 個' },
    pick: '当選者を抽選する',
    giveAll: '景品を増やして全員当選',
    over: { other: '{n} 個の景品がすべて決まりました' },
    overOut: 'すべての番号が出ました',
    next: 'もう 1 ゲーム',
    addPrize: '景品を 1 つ追加',
    close: '閉じる',
    flash: 'このスマホを光らせる',
    flashed: 'スマホが光っています',
    flashOff: 'このスマホは今つながっていません',
    drop: '受け取る人がいないので取り消す',
    dropConfirm: '取り消しますか？もう一度押す',
    noWinners: '当選者はまだいません',
    endConfirm: '終了して削除しますか？もう一度押す',
    paperReady: { other: '紙のカードは {n} 枚あります' },
    paperFull: '1 ゲームのカードは 500 枚までです。枚数を減らしてください。',
    checkMissing: 'この番号のカードはありません。',
    checkDone: '{card}：{n} 個目でビンゴ',
    checkWon: '{card}：{n} 個目でビンゴ、当選済み',
    checkNot: '{card}：まだそろっていません',
    claim: '当選を確定する',
    claimMore: '景品がないので 1 つ増やして渡す',
    giveBack: 'このカードに景品を戻す',
    tidy: 'つながっていないカードを回収（{n}）',
    tidyConfirm: '回収しますか？もう一度押す',
    phone: {
      joining: 'カードを受け取っています…',
      offline: '接続が切れました。つなぎ直しています。カードはそのままです。',
      ready: 'カードが届きました。開始をお待ちください',
      waitNext: 'このゲームはもう始まっています。司会の人に頼むか、次のゲームをお待ちください',
      look: '次の番号を待っています',
      todo: { other: 'まだ押していない番号が {n} 個あります' },
      near: 'リーチ！あと 1 つ',
      won: 'ビンゴ！当選です',
      wonHow: '{n} 個目でそろいました。このスマホを司会の人に見せてください',
      tie: 'ビンゴ！大画面の抽選をお待ちください',
      tieHow: { other: '{n} 人が同時にそろいました' },
      lateTitle: 'ビンゴになりました',
      late: '{n} 個目でそろいましたが、景品はもう残っていません',
      taken: 'この景品は取り消されました。会場にいる方は司会の人に声をかけてください',
      over: '景品はすべて決まりました',
      gone: 'このゲームは終わりました',
      goneHow: 'ご参加ありがとうございました。',
      full: 'カードが 500 枚に達しました。司会の人に伝えてください',
      notYet: '{call} はまだ出ていません',
      called: '出ました',
      left: { other: '景品は残り {n} 個' },
      thisOne: 'このスマホです！',
      keep: '画面をロックしても、閉じて開き直しても、同じカードです。押し忘れても当選になります。',
      swapped: '司会の人が前のカードを回収したので、新しいカードです。',
    },
  },
  es: {
    called: 'Número {n}',
    begin: 'Cerrar la entrada y empezar',
    resumeDraw: 'Cerrar la entrada y seguir',
    letIn: 'Dejar entrar a los que llegan tarde',
    rule: '{lines}, {prizes}',
    linesRule: { one: 'Se gana con {n} línea', other: 'Se gana con {n} líneas' },
    fullRule: 'Se gana con el cartón lleno',
    prizesRule: { one: '{n} premio', other: '{n} premios' },
    waiting: { one: '{n} persona llegó tarde y no tiene cartón', other: '{n} personas llegaron tarde y no tienen cartón' },
    opening: 'Preparando…',
    errorOpen: 'Ahora no hay conexión. Intenta otra vez o usa la tómbola y los cartones de papel de abajo.',
    errorBusy: 'Demasiados juegos nuevos desde esta red. Espera un minuto o usa datos móviles.',
    errorAct: 'No se pudo. Revisa tu conexión y presiona otra vez.',
    errorQr: 'No cargó el código QR.',
    retry: 'Intentar otra vez',
    badCode: 'El código tiene 6 letras o números. Míralo en la pantalla grande y escríbelo otra vez.',
    resumeText: 'Tienes un juego abierto, código {code}.',
    offline: 'Se perdió la conexión. Reconectando… Los números y los cartones están a salvo.',
    ended: 'Este juego terminó y sus datos ya se borraron.',
    card: 'Cartón {id}',
    paperCard: 'Cartón de papel {id}',
    winRow: '{card}, en el número {n}',
    winRowLot: '{card}, en el número {n}, elegido en el sorteo',
    win: { other: '¡Bingo!' },
    winBall: 'en el número {n}',
    tie: { other: '{n} cartones hicieron bingo a la vez' },
    tieLeft: { one: 'Solo queda {n} premio', other: 'Solo quedan {n} premios' },
    pick: 'Sortear al ganador',
    giveAll: 'Agregar premios para todos',
    over: { one: 'Ya se entregó el premio', other: 'Ya se entregaron los {n} premios' },
    overOut: 'Ya salieron todos los números',
    next: 'Jugar otra ronda',
    addPrize: 'Agregar un premio más',
    close: 'Cerrar',
    flash: 'Hacer brillar ese celular',
    flashed: 'El celular está brillando',
    flashOff: 'Ese celular no está conectado ahora',
    drop: 'Nadie lo reclamó, recuperar el premio',
    dropConfirm: '¿Recuperarlo? Presiona otra vez',
    noWinners: 'Todavía no hay ganadores',
    endConfirm: '¿Terminar y borrar? Presiona otra vez',
    paperReady: { one: 'Hay {n} cartón de papel', other: 'Hay {n} cartones de papel' },
    paperFull: 'Un juego admite hasta 500 cartones. Imprime menos.',
    checkMissing: 'No hay ningún cartón con ese número en el juego.',
    checkDone: '{card}: bingo en el número {n}',
    checkWon: '{card}: bingo en el número {n}, ya es ganador',
    checkNot: '{card}: todavía no hace bingo',
    claim: 'Confirmar que ganó',
    claimMore: 'Ya no hay premios: agregar uno para este cartón',
    giveBack: 'Devolverle el premio a este cartón',
    tidy: 'Retirar cartones sin conexión ({n})',
    tidyConfirm: '¿Retirarlos? Presiona otra vez',
    phone: {
      joining: 'Recibiendo tu cartón…',
      offline: 'Se perdió la conexión. Reconectando… Tu cartón está a salvo.',
      ready: 'Tu cartón está listo. Ya casi empieza',
      waitNext: 'Esta ronda ya empezó. Pide que te dejen entrar o espera la siguiente',
      look: 'Esperando el siguiente número',
      todo: { one: 'Te falta tocar {n} número que ya salió', other: 'Te falta tocar {n} números que ya salieron' },
      near: '¡Te falta un número!',
      won: '¡Bingo! Ganaste',
      wonHow: 'Hiciste bingo en el número {n}. Enseña este celular a quien dirige el juego',
      tie: '¡Bingo! Mira el sorteo en la pantalla grande',
      tieHow: { other: '{n} personas hicieron bingo a la vez' },
      lateTitle: 'También hiciste bingo',
      late: 'Fue en el número {n}, cuando ya no quedaban premios',
      taken: 'Se recuperó este premio. Si estás aquí, avisa a quien dirige el juego',
      over: 'Ya se entregaron todos los premios',
      gone: 'Este juego terminó',
      goneHow: 'Gracias por jugar.',
      full: 'Este juego ya tiene 500 cartones. Avisa a quien lo dirige',
      notYet: 'El {call} todavía no sale',
      called: 'ya salió',
      left: { one: 'Queda {n} premio', other: 'Quedan {n} premios' },
      thisOne: '¡Es este celular!',
      keep: 'Aunque bloquees el celular o cierres la página, tu cartón es el mismo. Ganas aunque olvides tocar un número.',
      swapped: 'Quien dirige retiró tu primer cartón. Este es el nuevo.',
    },
  },
};
