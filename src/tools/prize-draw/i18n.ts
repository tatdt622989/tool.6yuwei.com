import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';
import type { SplitMode } from '../random-picker/logic';
import type { SetupError, TicketRangeError } from './logic';

export interface Strings {
  /** Fills the list with numbered tickets; only on pages that offer it. */
  tickets?: {
    fromLabel: string;
    toLabel: string;
    fill: string;
  };
  /** Big-screen QR code that guests scan to look up their win; only on pages that offer it. */
  qr?: {
    open: string;
    close: string;
    aria: string;
  };
  /** Banquet stage with lights, drifting names and a longer top prize; only on pages that offer it. */
  show?: {
    /** Tag above the name of the top prize. */
    top: string;
  };
  peopleLabel: string;
  peoplePlaceholder: string;
  sample: string;
  dedupe: string;
  /** Link to comment-draw; empty in languages that tool does not have. */
  commentLink: string;
  prizesLabel: string;
  prizesPlaceholder: string;
  prizesHint: string;
  noRepeat: string;
  start: string;
  privacyNote: string;
  pickerAria: string;
  batchAria: string;
  batchOne: string;
  batchAll: string;
  keyHint: string;
  allDone: string;
  boardHeading: string;
  copy: string;
  csv: string;
  bonusSummary: string;
  bonusHint: string;
  bonusNameLabel: string;
  bonusNamePlaceholder: string;
  bonusQuantityLabel: string;
  bonusAdd: string;
  bonusTag: string;
  shareChat: string;
  copyLink: string;
  guestHeading: string;
  guestFindLabel: string;
  guestFindPlaceholder: string;
  guestNote: string;
  /** Guest page: opens the tool with an empty form. */
  nextDraw: string;
  /** Goes back to the draw saved on this device. */
  backToOwn: string;
  replaceStart: string;
  linkError: string;
  ballTitle: string;
  ballLead: string;
  ballTrial: string;
  ballSkip: string;
  ballSkipHint: string;
  /** Leaves the full-screen trial. */
  trialClose: string;
  /** The winner is decided before the animation. */
  ballFair: string;
  /** Shown with more people than balls. */
  ballSampled: string;
  /** Choosing how prizes are revealed, on the form and on the stage. */
  looksHeading: string;
  lookRollDefault: string;
  lookRoll: string;
  lookBalls: string;
  client: {
    /** {prize} */
    lookAria: string;
    ballLoading: string;
    /** Which winner of a batch is out: {i} of {n} */
    ballCount: string;
    ballTrialAgain: string;
    /** End of a trial: {name} */
    ballTrialWinner: string;
    /** {prize} */
    ballTrialNote: string;
    /** The device cannot show the machine. */
    ballFallback: string;
    ballFallbackMotion: string;
    /** The chat app behind the share button. */
    chat: 'line' | 'whatsapp';
    /** Message that carries the link: {url} */
    shareMessage: string;
    shareHint: string;
    shareTooLong: string;
    /** A guest found their name: {name} {prize} */
    guestFound: string;
    /** {name} as the guest typed it. */
    guestNotFound: string;
    /** How the pasted participant list is split into entries. */
    split: SplitMode;
    samplePeople: string[];
    samplePrizes: string[];
    /** {n} people on the list. */
    peopleCount: PluralForms;
    dupesSkipped: PluralForms;
    dupesIncluded: PluralForms;
    /** {n} prizes. */
    prizeCount: PluralForms;
    /** {n} winners in total. */
    slotCount: PluralForms;
    countJoin: string;
    /** {people} on the list, {slots} winners wanted, {max} the most the tool accepts; {prizes} on the list, {maxPrizes} accepted. */
    errors: Record<SetupError, string>;
    /** {done} {total} */
    progress: string;
    /** {total} {left} */
    prizeLeft: string;
    /** {n} winners, all drawn. */
    prizeDone: PluralForms;
    /** {n} winners about to be drawn. */
    ready: PluralForms;
    rolling: string;
    draw: string;
    /** {prize} */
    next: string;
    poolEmpty: string;
    redraw: string;
    redrawArm: string;
    /** {name} was absent. */
    redrawNote: string;
    redrawEmpty: string;
    /** {name} */
    absent: string;
    /** {n} winners still to draw. */
    pending: PluralForms;
    none: string;
    bonusErrorName: string;
    /** {left} people can still win, {count} winners asked for. */
    bonusErrorPool: string;
    restart: string;
    restartArm: string;
    /** Before a new draw takes the place of the one saved on this device. */
    replaceResults: string;
    replaceList: string;
    fullscreen: string;
    exitFullscreen: string;
    soundOn: string;
    soundOff: string;
    /** Screen reader announcement: {prize} {names} */
    announce: string;
    resultsTitle: string;
    /** Copied line: {prize} {names} */
    resultLine: string;
    nameSeparator: string;
    csvHeader: [string, string, string, string];
    csvWon: string;
    csvAbsent: string;
    csvName: string;
    /** Ticket range errors: {max} tickets at most, {count} in the range asked for. */
    ticketErrors?: Record<TicketRangeError, string>;
    /** The banquet stage; see `show` above. */
    show?: {
      topRolling: string;
      /** A guest's phone after a win, meant to be held up: headline, the ticket ({name}) and what to do. */
      winHead: string;
      winTicket: string;
      winShow: string;
    };
    /** The QR code on the big screen and the look-up on a guest's phone. */
    lookup?: {
      titleTickets: string;
      titleNames: string;
      /** {prizes} short prize names, {n} winners. */
      status: string;
      tooLong: string;
      failed: string;
      ticketLabel: string;
      ticketPlaceholder: string;
      /** {name} {prize} */
      ticketFound: string;
      /** {name} the ticket number as compared. */
      ticketNotFound: string;
      ticketInvalid: string;
      /** {prizes} short names of the prizes in the link, every one fully drawn. */
      snapshotNote: string;
      /** {prizes} the prizes in the link when at least one was only partly drawn, each as partDone or partDrawn. */
      snapshotNotePartial: string;
      /** In the status line, a prize only partly drawn: {prize} {drawn} {total} */
      partLabel: string;
      /** In snapshotNotePartial: {prize} */
      partDone: string;
      /** In snapshotNotePartial: {prize} {drawn} {total} */
      partDrawn: string;
      labelSeparator: string;
      /** Note under the list, the draw can still start: {a} and {b} are two entries that are the same ticket, as typed. */
      ticketClash: string;
      /** Same, for a draw already under way, instead of the look-up link and QR code: {a} {b} */
      ticketClashQr: string;
    };
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    peopleLabel: '參加名單（每行一個）',
    peoplePlaceholder: '王小明\n李小華\n陳小美\n林志明\n張春嬌',
    sample: '填入範例',
    dedupe: '移除重複的名字',
    commentLink: '名單在 IG、FB 留言裡？整頁貼上就能抽',
    prizesLabel: '獎項（每行一個）',
    prizesPlaceholder: '頭獎 現金一萬 x1\n二獎 氣炸鍋 x2\n三獎 禮券 500 元 x5',
    prizesHint: '名額寫在每一行的最後面，例如「x3」；沒有寫就是 1 名。大獎寫在最上面，抽獎時會從最後一個獎項開始，由小獎抽到大獎。',
    noRepeat: '中獎的人不能再中獎',
    start: '開始抽獎',
    privacyNote: '名單和中獎紀錄只存在這台裝置的瀏覽器裡，不會上傳。',
    pickerAria: '選擇要抽的獎項',
    batchAria: '一次抽出幾位',
    batchOne: '一次抽一位',
    batchAll: '一次抽完',
    keyHint: '也可以按空白鍵或 Enter。',
    allDone: '所有獎項都抽完了',
    boardHeading: '中獎名單',
    copy: '複製結果',
    csv: '下載 CSV',
    bonusSummary: '加碼獎',
    bonusHint: '臨時加碼的獎項會排在最後面，加入後就可以直接抽。',
    bonusNameLabel: '獎項名稱',
    bonusNamePlaceholder: '總經理加碼 現金三千',
    bonusQuantityLabel: '名額',
    bonusAdd: '加入獎項',
    bonusTag: '加碼',
    shareChat: '傳中獎名單到 LINE',
    copyLink: '複製連結',
    guestHeading: '抽獎結果',
    guestFindLabel: '輸入名字，查你有沒有中獎',
    guestFindPlaceholder: '王小明',
    guestNote: '這份名單來自傳連結給你的人，領獎請以主辦人的公告為準。',
    nextDraw: '下一場也用這台抽',
    backToOwn: '回到我原本的抽獎',
    replaceStart: '刪掉原本的，開始抽獎',
    linkError: '這個連結不完整，看不到中獎名單。請對方再傳一次。',
    tickets: {
      fromLabel: '起號',
      toLabel: '迄號',
      fill: '填入票號',
    },
    qr: {
      open: '投影手機查獎',
      close: '關閉',
      aria: '查獎連結的 QR Code',
    },
    show: {
      top: '最大獎',
    },
    ballTitle: '用 3D 彩球機抽大獎',
    ballLead: '名字變成彩球在球艙裡翻滾，掉出一顆，轉開就是得主。輸入獎項後，每個獎項都可以選要不要用。',
    ballTrial: '用範例名單試轉一次',
    ballSkip: '跳過動畫',
    ballSkipHint: '點畫面或按空白鍵也能跳過。',
    trialClose: '回到設定',
    ballFair: '得主在按下抽獎時就已決定，動畫只負責呈現。',
    ballSampled: '球艙內的彩球僅為示意，所有人的中獎機會相同。',
    looksHeading: '每個獎項的開獎畫面',
    lookRollDefault: '名字滾動（預設）',
    lookRoll: '名字滾動',
    lookBalls: '3D 彩球機',
    client: {
      lookAria: '「{prize}」的開獎畫面',
      ballLoading: '彩球機準備中…',
      ballCount: '第 {i} / {n} 位',
      ballTrialAgain: '再試轉一次',
      ballTrialWinner: '示範得主：{name}',
      ballTrialNote: '示範獎項是「{prize}」。這是範例名單，不會寫進你的名單和中獎紀錄。',
      ballFallback: '已改用名字滾動。這台裝置目前跑不動 3D 彩球機，不影響抽獎結果。',
      ballFallbackMotion: '已改用名字滾動，因為這台裝置開啟了「減少動態」，不影響抽獎結果。',
      chat: 'line',
      shareMessage: '抽獎結果出來了！點開查你有沒有中獎：\n{url}',
      shareHint: '大家點開就能查自己有沒有中獎。連結裡只有獎項和得獎者，拿到連結的人都看得到。',
      shareTooLong: '得獎的人太多，放不進連結，請改用「複製結果」。',
      guestFound: '恭喜！{name} 抽中「{prize}」',
      guestNotFound: '中獎名單裡沒有「{name}」。名字的寫法可能不一樣，也可以直接看下面的名單。',
      split: 'lines',
      samplePeople: [
        '王小明', '李小華', '陳小美', '林志明', '張春嬌', '黃建宏', '吳怡君', '劉家豪', '蔡雅婷', '鄭宇翔',
        '許淑芬', '謝承恩', '洪詩涵', '郭冠廷', '曾美玲', '邱柏翰', '廖佩珊', '賴俊傑', '周欣怡', '葉志偉',
      ],
      samplePrizes: ['頭獎 現金一萬 x1', '二獎 氣炸鍋 x2', '三獎 藍牙耳機 x3', '普獎 禮券 500 元 x5'],
      peopleCount: { other: '共 {n} 人' },
      dupesSkipped: { other: '（已略過 {n} 個重複）' },
      dupesIncluded: { other: '（含 {n} 個重複）' },
      prizeCount: { other: '{n} 個獎項' },
      slotCount: { other: '共 {n} 個名額' },
      countJoin: '，',
      errors: {
        noPeople: '請先輸入參加名單，每行一個名字。',
        noPrizes: '請先輸入獎項，每行一個。',
        tooManyPrizes: '獎項最多 {maxPrizes} 個，目前是 {prizes} 個。同樣的獎品可以寫成一行，例如「禮券 x10」。',
        tooManySlots: '所有獎項的名額加起來最多 {max} 個，目前是 {slots} 個。',
        tooFewPeople: '名單只有 {people} 人，但獎項共有 {slots} 個名額。請減少名額，或取消勾選「中獎的人不能再中獎」。',
      },
      progress: '已抽出 {done} / {total} 名',
      prizeLeft: '共 {total} 名，還剩 {left} 名',
      prizeDone: { other: '{n} 名全部抽出' },
      ready: { other: '準備抽出 {n} 位' },
      rolling: '抽獎中…',
      draw: '抽獎',
      next: '下一個獎項：{prize}',
      poolEmpty: '名單裡已經沒有可以抽的人了。',
      redraw: '重抽',
      redrawArm: '確定重抽？',
      redrawNote: '{name} 不在場，重新抽出',
      redrawEmpty: '已經沒有其他人可以重抽了。',
      absent: '{name}（不在場）',
      pending: { other: '還有 {n} 名未抽' },
      none: '尚未抽出',
      bonusErrorName: '請輸入獎項名稱。',
      bonusErrorPool: '還能中獎的只剩 {left} 人，不夠抽 {count} 個名額。',
      restart: '重新開始',
      restartArm: '再按一次，清除所有中獎紀錄',
      replaceResults: '這台裝置上還有你原本的抽獎。現在開始新的，原本的名單和中獎紀錄就會刪掉。想留中獎紀錄，先回去下載 CSV。',
      replaceList: '這台裝置上還有你原本填好的名單和獎項。現在開始新的，原本的就會刪掉。',
      fullscreen: '全螢幕',
      exitFullscreen: '離開全螢幕',
      soundOn: '開啟音效',
      soundOff: '關閉音效',
      announce: '{prize}：{names}',
      resultsTitle: '抽獎結果',
      resultLine: '{prize}：{names}',
      nameSeparator: '、',
      csvHeader: ['獎項', '序號', '姓名', '狀態'],
      csvWon: '中獎',
      csvAbsent: '不在場（已重抽）',
      csvName: '抽獎結果.csv',
      ticketErrors: {
        invalid: '起號和迄號請填 0 以上的整數。',
        order: '起號不能大於迄號。',
        tooMany: '一次最多 {max} 張，這個範圍有 {count} 張。',
      },
      show: {
        topRolling: '最大獎要揭曉了…',
        winHead: '中獎了！',
        winTicket: '票號 {name}',
        winShow: '把手機舉高，讓大家看到你',
      },
      lookup: {
        titleTickets: '手機掃碼，輸入票號查獎',
        titleNames: '手機掃碼，輸入名字查獎',
        status: '目前可查：{prizes}，共 {n} 位',
        tooLong: '得獎人數太多，QR Code 不好掃，請改用『傳中獎名單到 LINE』',
        failed: 'QR Code 沒有產生出來，請改用「複製連結」。',
        ticketLabel: '輸入票號，查你有沒有中獎',
        ticketPlaceholder: '例如 7',
        ticketFound: '恭喜！票號 {name} 抽中「{prize}」',
        ticketNotFound: '票號 {name} 沒有中獎。',
        ticketInvalid: '票號只有數字，例如 7。',
        snapshotNote: '這是{prizes}抽完時的結果，之後抽的獎項請重新掃碼',
        snapshotNotePartial: '這是{prizes}時的結果，還沒抽的名額和之後的獎項請重新掃碼',
        partLabel: '{prize}（已抽 {drawn}／{total} 位）',
        partDone: '{prize}抽完',
        partDrawn: '{prize}抽出 {drawn}／{total} 位',
        labelSeparator: '、',
        ticketClash: '名單裡的「{a}」和「{b}」是同一張票號，手機查獎會分不出是誰。可以照常抽獎，但不會有查獎連結和 QR Code。要讓來賓用手機查，請只留一個。',
        ticketClashQr: '名單裡的「{a}」和「{b}」是同一張票號，手機查獎會分不出是誰，所以不產生查獎連結和 QR Code。請改用「複製結果」公布中獎名單。',
      },
    },
  },
  en: {
    peopleLabel: 'Participants (one per line)',
    peoplePlaceholder: 'Alex Johnson\nJordan Lee\nTaylor Smith\nSam Rivera\nMorgan Clark',
    sample: 'Use sample lists',
    dedupe: 'Ignore duplicate names',
    commentLink: '',
    prizesLabel: 'Prizes (one per line)',
    prizesPlaceholder: 'Grand prize: $500 gift card x1\nWireless earbuds x2\n$25 coffee gift card x5',
    prizesHint:
      'Put the number of winners at the end of the line, like “x3”. A line with no number has one winner. List the top prize first: the draw starts from the last prize on the list and works up to it.',
    noRepeat: 'Each person can win only once',
    start: 'Start the draw',
    privacyNote: 'Your lists and the winners stay in this browser. Nothing is uploaded.',
    pickerAria: 'Prize to draw',
    batchAria: 'Winners per draw',
    batchOne: 'One at a time',
    batchAll: 'All at once',
    keyHint: 'You can also press Space or Enter.',
    allDone: 'Every prize has been drawn',
    boardHeading: 'Winners',
    copy: 'Copy results',
    csv: 'Download CSV',
    bonusSummary: 'Add a bonus prize',
    bonusHint: 'A bonus prize goes to the end of the list and is ready to draw right away.',
    bonusNameLabel: 'Prize name',
    bonusNamePlaceholder: 'Bonus: extra day off',
    bonusQuantityLabel: 'Winners',
    bonusAdd: 'Add prize',
    bonusTag: 'Bonus',
    shareChat: 'Send winners on WhatsApp',
    copyLink: 'Copy link',
    guestHeading: 'Prize draw results',
    guestFindLabel: 'Type your name to see if you won',
    guestFindPlaceholder: 'Alex Johnson',
    guestNote: 'This list comes from the person who sent you the link. Check with the organizer before you collect a prize.',
    nextDraw: 'Use this for your next draw',
    backToOwn: 'Back to my own draw',
    replaceStart: 'Delete it and start',
    linkError: 'This link is incomplete, so the winners can’t be shown. Ask for the link again.',
    ballTitle: 'Draw the big prizes with a 3D ball machine',
    ballLead: 'Names tumble as balls in a glass globe, one rolls out, and it twists open to show the winner. Once your prizes are in, pick which ones use it.',
    ballTrial: 'Try it with sample names',
    ballSkip: 'Skip animation',
    ballSkipHint: 'You can also click the screen or press Space to skip.',
    trialClose: 'Back to setup',
    ballFair: 'The winner is decided the moment you press Draw. The animation only shows the result.',
    ballSampled: 'The balls in the globe are just a sample. Everyone has the same chance of winning.',
    looksHeading: 'How each prize is revealed',
    lookRollDefault: 'Rolling names (default)',
    lookRoll: 'Rolling names',
    lookBalls: '3D ball machine',
    client: {
      lookAria: 'How “{prize}” is revealed',
      ballLoading: 'Getting the ball machine ready…',
      ballCount: 'Winner {i} of {n}',
      ballTrialAgain: 'Try it again',
      ballTrialWinner: 'Sample winner: {name}',
      ballTrialNote: 'The sample prize was “{prize}”. Nothing was added to your lists or your winners.',
      ballFallback: 'Switched to rolling names. This device can’t run the 3D ball machine right now. The result is not affected.',
      ballFallbackMotion: 'Switched to rolling names because this device is set to reduce motion. The result is not affected.',
      chat: 'whatsapp',
      shareMessage: 'The prize draw results are in! See if you won:\n{url}',
      shareHint: 'Everyone can open the link and look up their name. It holds only the prizes and the winners, and anyone with the link can see them.',
      shareTooLong: 'There are too many winners to fit in a link. Use “Copy results” instead.',
      guestFound: 'Congratulations! {name} won “{prize}”',
      guestNotFound: '“{name}” isn’t on the winners list. It may be spelled differently, so check the full list below.',
      split: 'lines',
      samplePeople: [
        'Alex Johnson', 'Jordan Lee', 'Taylor Smith', 'Sam Rivera', 'Morgan Clark', 'Casey Nguyen', 'Riley Brooks',
        'Jamie Patel', 'Avery Collins', 'Drew Martinez', 'Quinn Foster', 'Skyler Reed', 'Rowan Hughes', 'Emery Diaz',
        'Parker Kim', 'Hayden Ross', 'Reese Turner', 'Dakota Bell', 'Logan Price', 'Blake Morgan',
      ],
      samplePrizes: ['Grand prize: $500 gift card x1', 'Wireless earbuds x2', 'Insulated tumbler x3', '$25 coffee gift card x5'],
      peopleCount: { one: '{n} person', other: '{n} people' },
      dupesSkipped: { one: ' ({n} duplicate ignored)', other: ' ({n} duplicates ignored)' },
      dupesIncluded: { one: ' (includes {n} duplicate)', other: ' (includes {n} duplicates)' },
      prizeCount: { one: '{n} prize', other: '{n} prizes' },
      slotCount: { one: '{n} winner', other: '{n} winners' },
      countJoin: ', ',
      errors: {
        noPeople: 'Add the participants first, one name per line.',
        noPrizes: 'Add at least one prize, one per line.',
        tooManyPrizes: 'A draw can have up to {maxPrizes} prizes, and the list has {prizes}. Put identical prizes on one line, such as “Gift card x10”.',
        tooManySlots: 'The prizes can have up to {max} winners in total, and the list asks for {slots}.',
        tooFewPeople:
          'There are {people} people on the list but {slots} winners to draw. Lower the numbers, or turn off “Each person can win only once”.',
      },
      progress: '{done} of {total} winners drawn',
      prizeLeft: '{left} of {total} still to draw',
      prizeDone: { one: 'Winner drawn', other: 'All {n} winners drawn' },
      ready: { one: 'Ready to draw {n} winner', other: 'Ready to draw {n} winners' },
      rolling: 'Drawing…',
      draw: 'Draw',
      next: 'Next prize: {prize}',
      poolEmpty: 'There is nobody left to draw from.',
      redraw: 'Redraw',
      redrawArm: 'Confirm redraw?',
      redrawNote: '{name} wasn’t here, so we drew again',
      redrawEmpty: 'There is nobody left to redraw from.',
      absent: '{name} (absent)',
      pending: { other: '{n} still to draw' },
      none: 'Not drawn yet',
      bonusErrorName: 'Enter a name for the prize.',
      bonusErrorPool: 'Only {left} more people can win, which isn’t enough for {count} winners.',
      restart: 'Start over',
      restartArm: 'Press again to clear all winners',
      replaceResults: 'Your earlier draw is still saved on this device. Starting this one deletes its name list and winners. To keep the winners, go back and download the CSV first.',
      replaceList: 'The names and prizes you entered earlier are still saved on this device. Starting this draw deletes them.',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      soundOn: 'Turn sound on',
      soundOff: 'Turn sound off',
      announce: '{prize}: {names}',
      resultsTitle: 'Prize draw results',
      resultLine: '{prize}: {names}',
      nameSeparator: ', ',
      csvHeader: ['Prize', 'No.', 'Name', 'Status'],
      csvWon: 'Winner',
      csvAbsent: 'Absent (redrawn)',
      csvName: 'prize-draw-results.csv',
    },
  },
  ja: {
    peopleLabel: '参加者リスト（1 行に 1 人、または「、」区切り）',
    peoplePlaceholder: '佐藤 健\n鈴木 美咲\n高橋 大輔\n田中 陽子\n伊藤 翔',
    sample: 'サンプルを入力',
    dedupe: '重複した名前を除く',
    commentLink: '',
    prizesLabel: '景品リスト（1 行に 1 つ）',
    prizesPlaceholder: '1 等 旅行券 3 万円分 x1\n2 等 ワイヤレスイヤホン x2\n3 等 ギフトカード 1,000 円分 x5',
    prizesHint:
      '当選人数は行の最後に「x3」のように書きます。書かない行は 1 名です。1 等を先頭に書いてください。抽選はリストの最後の景品から始まり、1 等が最後になります。',
    noRepeat: '当選した人は次の抽選から外す',
    start: '抽選会を始める',
    privacyNote: 'リストと当選結果はこのブラウザの中だけに保存され、外部には送信されません。',
    pickerAria: '抽選する景品',
    batchAria: '1 回の抽選人数',
    batchOne: '1 人ずつ',
    batchAll: 'まとめて抽選',
    keyHint: 'スペースキーか Enter キーでも抽選できます。',
    allDone: 'すべての景品の抽選が終わりました',
    boardHeading: '当選者一覧',
    copy: '結果をコピー',
    csv: 'CSV をダウンロード',
    bonusSummary: '景品を追加する',
    bonusHint: '追加した景品はリストの最後に入り、すぐに抽選できます。',
    bonusNameLabel: '景品名',
    bonusNamePlaceholder: '社長賞 ギフトカード 5,000 円分',
    bonusQuantityLabel: '当選人数',
    bonusAdd: '景品を追加',
    bonusTag: '追加',
    shareChat: '当選者リストを LINE で送る',
    copyLink: 'リンクをコピー',
    guestHeading: '抽選結果',
    guestFindLabel: '名前を入力して当選を確認',
    guestFindPlaceholder: '佐藤 健',
    guestNote: 'このリストはリンクを送った人が作成したものです。景品の受け取りは主催者の案内に従ってください。',
    nextDraw: '次の抽選会もこのツールで',
    backToOwn: '自分の抽選会に戻る',
    replaceStart: '前の内容を消して始める',
    linkError: 'リンクが途中で切れているため、当選者を表示できません。もう一度送ってもらってください。',
    ballTitle: '目玉景品は 3D 抽選マシンで',
    ballLead: '名前入りのボールが球の中で舞い、転がり出た 1 個が開いて当選者を発表します。景品を入力すると、使うかどうかを景品ごとに選べます。',
    ballTrial: 'サンプルの名前で試してみる',
    ballSkip: '演出をスキップ',
    ballSkipHint: '画面をタップするか、スペースキーでもスキップできます。',
    trialClose: '設定に戻る',
    ballFair: '当選者は抽選ボタンを押した時点で決まっています。演出は結果を見せるだけです。',
    ballSampled: 'マシンの中のボールはイメージです。当選確率は全員同じです。',
    looksHeading: '景品ごとの抽選演出',
    lookRollDefault: '名前ルーレット（標準）',
    lookRoll: '名前ルーレット',
    lookBalls: '3D 抽選マシン',
    client: {
      lookAria: '「{prize}」の抽選演出',
      ballLoading: '抽選マシンを準備しています…',
      ballCount: '{n} 名中 {i} 人目',
      ballTrialAgain: 'もう一度試す',
      ballTrialWinner: 'サンプルの当選者：{name}',
      ballTrialNote: 'サンプルの景品は「{prize}」です。参加者リストや当選結果には何も追加されません。',
      ballFallback: '名前ルーレットに切り替えました。この端末では今、3D 抽選マシンを表示できません。抽選結果に影響はありません。',
      ballFallbackMotion: 'この端末で「視差効果を減らす」などの動きを減らす設定がオンのため、名前ルーレットに切り替えました。抽選結果に影響はありません。',
      chat: 'line',
      shareMessage: '抽選結果が出ました！当選しているか確認してみてください：\n{url}',
      shareHint: 'リンクを開くと、自分の名前で当選を確認できます。リンクに入るのは景品と当選者だけで、リンクを知っている人は誰でも見られます。',
      shareTooLong: '当選者が多すぎてリンクに入りません。「結果をコピー」を使ってください。',
      guestFound: 'おめでとうございます！{name} さんは「{prize}」に当選しました',
      guestNotFound: '当選者リストに「{name}」はありません。表記が違うこともあるので、下のリストも確認してください。',
      split: 'ja',
      samplePeople: [
        '佐藤 健', '鈴木 美咲', '高橋 大輔', '田中 陽子', '伊藤 翔', '渡辺 由美', '山本 拓也', '中村 さくら', '小林 誠', '加藤 愛',
        '吉田 健太', '山田 花子', '佐々木 亮', '山口 真由', '松本 直樹', '井上 彩', '木村 悠', '林 奈々', '斎藤 学', '清水 千尋',
      ],
      samplePrizes: ['1 等 旅行券 3 万円分 x1', '2 等 ワイヤレスイヤホン x2', '3 等 カタログギフト x3', '参加賞 ギフトカード 1,000 円分 x5'],
      peopleCount: { other: '全 {n} 人' },
      dupesSkipped: { other: '（重複 {n} 件を除外）' },
      dupesIncluded: { other: '（重複 {n} 件を含む）' },
      prizeCount: { other: '景品 {n} 種類' },
      slotCount: { other: '当選 {n} 名' },
      countJoin: '、',
      errors: {
        noPeople: '参加者の名前を 1 行に 1 人ずつ入力してください。',
        noPrizes: '景品を 1 行に 1 つずつ入力してください。',
        tooManyPrizes: '景品は {maxPrizes} 種類までです。現在は {prizes} 種類です。同じ景品は「ギフト券 x10」のように 1 行にまとめられます。',
        tooManySlots: '当選人数の合計は {max} 名までです。現在は {slots} 名です。',
        tooFewPeople:
          '参加者は {people} 人ですが、当選人数の合計が {slots} 名です。人数を減らすか、「当選した人は次の抽選から外す」のチェックを外してください。',
      },
      progress: '{total} 名中 {done} 名を抽選済み',
      prizeLeft: '全 {total} 名・残り {left} 名',
      prizeDone: { other: '{n} 名すべて抽選済み' },
      ready: { other: '{n} 名を抽選します' },
      rolling: '抽選中…',
      draw: '抽選する',
      next: '次の景品：{prize}',
      poolEmpty: '抽選できる人が残っていません。',
      redraw: '再抽選',
      redrawArm: '再抽選しますか？',
      redrawNote: '{name} さんが不在のため再抽選しました',
      redrawEmpty: '再抽選できる人が残っていません。',
      absent: '{name}（不在）',
      pending: { other: '残り {n} 名' },
      none: 'まだ抽選していません',
      bonusErrorName: '景品名を入力してください。',
      bonusErrorPool: '当選できる人は残り {left} 人のため、{count} 名分は追加できません。',
      restart: '最初からやり直す',
      restartArm: 'もう一度押すと当選結果をすべて消去します',
      replaceResults: 'この端末には前の抽選会が残っています。新しく始めると、前の参加者リストと当選結果は消えます。当選結果を残したいときは、先に戻って CSV をダウンロードしてください。',
      replaceList: 'この端末には、前に入力した参加者と景品が残っています。新しく始めると、前の内容は消えます。',
      fullscreen: '全画面',
      exitFullscreen: '全画面を終了',
      soundOn: 'サウンドをオンにする',
      soundOff: 'サウンドをオフにする',
      announce: '{prize}：{names}',
      resultsTitle: '抽選結果',
      resultLine: '{prize}：{names}',
      nameSeparator: '、',
      csvHeader: ['景品', '番号', '名前', '状態'],
      csvWon: '当選',
      csvAbsent: '不在（再抽選）',
      csvName: '抽選結果.csv',
    },
  },
});
