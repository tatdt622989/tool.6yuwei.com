import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';
import type { CoverId, OccasionId, PresetId, ThemeId } from './logic';

export interface PresetText {
  label: string;
  title: string;
  /** Message presets. */
  message?: string;
  /** Prize presets: one result per entry. */
  prizes?: string[];
}

/** A ready-made card. The title and the name show before anything is scratched, so they never give the message away. */
export interface OccasionText {
  label: string;
  title: string;
  /** Reads well after "From" / "De parte de", for one sender or several. */
  from: string;
  /** Hidden messages to pick from; the first is on the card when the page opens. */
  lines: readonly [string, string, string];
}

/** Locales with ready-made cards (en, es). The others start from the form. */
export interface QuickStrings {
  occasions: Record<OccasionId, OccasionText>;
  occasionsLabel: string;
  linesLabel: string;
  /** Under the card: while covered, once revealed, and once a prize card is revealed. */
  hintScratch: string;
  hintEdit: string;
  hintPrize: string;
  /** Same place on a coupon; only where the coupon is offered. */
  hintCoupon?: string;
  /** Placeholders and names of the texts you can tap on the card. */
  titleEmpty: string;
  nameEmpty: string;
  titleAria: string;
  messageAria: string;
  nameAria: string;
  restore: string;
  moreOptions: string;
  send: string;
  sending: string;
  /** Under the send button. */
  free: string;
  copied: string;
  copiedNote: string;
  copyFailed: string;
  /** Way on to birthday-candles, once a birthday card is scratched or sent. */
  cake: string;
}

/** Birthday coupon form (only locales that offer the coupon). */
export interface CouponMarkup {
  /** Preset button and mode switch. */
  preset: string;
  mode: string;
  promiseLabel: string;
  promisePlaceholder: string;
  expiryLabel: string;
  expiryHint: string;
  expiryClear: string;
  /** Under the date field when it is before today. */
  expired: string;
  download: string;
}

/** What the script needs to draw and share a coupon. */
export interface CouponClient {
  /** Heading printed on the coupon. */
  title: string;
  /** Example promise when the preset is first chosen. */
  promise: string;
  /** {date} = formatted last day. */
  validUntil: string;
  noExpiry: string;
  /** {name} = sender. */
  signed: string;
  previewEmpty: string;
  errorPromise: string;
  errorExpired: string;
  /** Under the date field when the date is half-typed or not a real day. */
  incomplete: string;
  /** Share box message for the same case. */
  errorIncomplete: string;
  /** Web Share title; never shows the promise or the sender. */
  shareTitle: string;
  fileName: string;
  /**
   * After the download is handed to the browser. The page cannot tell whether the file was saved, nor where: Safari
   * lets people pick the download folder (https://support.apple.com/guide/iphone/customize-your-safari-settings-iphb3100d149/ios,
   * default Downloads per https://support.apple.com/en-us/102440, checked 2026-12-21). So it also points to the image
   * shown on the page, which can be saved by pressing and holding it.
   */
  saved: string;
  downloadFail: string;
}

export interface Strings {
  coupon?: CouponMarkup;
  presetsLabel: string;
  modeLabel: string;
  modeMessage: string;
  modePrize: string;
  messageLabel: string;
  messagePlaceholder: string;
  prizesLabel: string;
  prizesPlaceholder: string;
  uniqueLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  fromLabel: string;
  fromPlaceholder: string;
  coverLabel: string;
  covers: Record<CoverId, string>;
  themeLabel: string;
  themes: Record<ThemeId, string>;
  /** Text around the threshold percentage: before + 50 + after. */
  thresholdBefore: string;
  thresholdAfter: string;
  thresholdHint: string;
  previewLabel: string;
  resetCover: string;
  shareHeading: string;
  linkLabel: string;
  share: string;
  openLink: string;
  qrCaption: string;
  qrDownload: string;
  qrAria: string;
  draftHint: string;
  scratchHint: string;
  revealAll: string;
  makeOwn: string;
  /** Link to the custom card pack once the card is scratched. Left out where it is not offered. */
  cardPack?: string;
  prizeRecipientNote: string;
  canvasAria: string;
  client: {
    quick?: QuickStrings;
    coupon?: CouponClient;
    presets: Record<PresetId, PresetText>;
    /** Under the prize list: how results are drawn, normally and with "no repeats". */
    prizeNote: string;
    uniqueNote: string;
    privacyNote: string;
    uniquePrivacy: string;
    copyLink: string;
    /** "No repeats": the copy button until the link exists. */
    makeLink: string;
    makeLinkFail: string;
    invalidLink: string;
    offline: string;
    /** "No repeats": every ticket has been taken. */
    soldOut: string;
    /** {max} = ticket limit. */
    errorTickets: string;
    /** "No repeats": every line has the number 0. */
    errorNoTickets: string;
    /** "No repeats" with one line left to draw, whatever its number of cards. */
    errorOnePrize: string;
    /** Results over the {max} character limit; {lines} = their line numbers, plural by how many there are. */
    prizesLong: PluralForms;
    /** {n} tickets in all. */
    ticketsCount: PluralForms;
    /** Printed on the scratch layer. */
    scratchHere: string;
    /** Heading on a received card without a title. */
    defaultTitle: string;
    /** {name} = sender. */
    fromLine: string;
    previewEmpty: string;
    previewNeedPrizes: string;
    errorEmpty: string;
    errorPrizes: string;
    /** {n} results, {max} = limit. */
    prizesCount: PluralForms;
    /** {n} lines over the {max} limit. */
    prizesOverflow: string;
    qrTooLong: string;
    /** Web Share title, {name} = sender. */
    shareTitle: string;
    shareTitleAnon: string;
    shareText: string;
    /** Screen reader announcement, {text} = what was under the layer. */
    revealed: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    coupon: {
      preset: '兌換券',
      mode: '兌換券',
      promiseLabel: '承諾內容',
      promisePlaceholder: '例如：請你吃一頓火鍋',
      expiryLabel: '使用期限（選填）',
      expiryHint: '留空就是無使用期限。',
      expiryClear: '清除日期',
      expired: '使用期限已經過了',
      download: '下載兌換券',
    },
    presetsLabel: '快速套用',
    modeLabel: '刮開後顯示',
    modeMessage: '一則訊息',
    modePrize: '隨機抽獎',
    messageLabel: '刮開後的訊息',
    messagePlaceholder: '寫下想藏起來的話，可以換行',
    prizesLabel: '可能的結果（每行一個）',
    prizesPlaceholder: '頭獎：禮券 1,000 元\n二獎：電影票 2 張\n銘謝惠顧',
    uniqueLabel: '不重複：每張卡只給一個人刮',
    titleLabel: '卡片標題（選填）',
    titlePlaceholder: '給你的驚喜',
    fromLabel: '署名（選填）',
    fromPlaceholder: '例如：小明',
    coverLabel: '刮層樣式',
    covers: { silver: '銀色', gold: '金色', rose: '玫瑰粉', mint: '薄荷綠', hearts: '愛心', stars: '星星' },
    themeLabel: '卡片底色',
    themes: { cream: '奶油', blush: '粉紅', sky: '天空藍', mint: '薄荷', lilac: '薰衣草', night: '夜空' },
    thresholdBefore: '刮開 ',
    thresholdAfter: '% 就自動揭曉',
    thresholdHint: '比例越低越快揭曉，對方也可以直接按「全部刮開」。',
    previewLabel: '預覽：先刮刮看',
    resetCover: '重新蓋上',
    shareHeading: '傳給對方',
    linkLabel: '卡片連結',
    share: '分享',
    openLink: '開啟看看',
    qrCaption: '對方也可以用手機掃描這個 QR Code 打開卡片。',
    qrDownload: '下載 QR Code',
    qrAria: '卡片連結的 QR Code',
    draftHint: '草稿只存在這個瀏覽器，下次打開會自動帶入。',
    scratchHint: '用手指或滑鼠刮開塗層',
    revealAll: '全部刮開',
    makeOwn: '我也要做一張',
    prizeRecipientNote: '結果是打開卡片時隨機抽出的。',
    canvasAria: '刮刮卡塗層，用手指或滑鼠刮開，也可以按「全部刮開」',
    client: {
      coupon: {
        title: '生日兌換券',
        promise: '陪你看一場電影',
        validUntil: '{date} 前有效',
        noExpiry: '無使用期限',
        signed: '發券人：{name}',
        previewEmpty: '寫下這張券要兌換什麼',
        errorPromise: '寫下承諾內容後，就能產生連結。',
        errorExpired: '使用期限已經過了，改成今天或之後的日期，或是留空，就能產生連結。',
        incomplete: '日期還沒填完整',
        errorIncomplete: '使用期限的日期還沒填完整。把年、月、日填好，或按「清除日期」改成無使用期限，就能產生連結。',
        shareTitle: '送你一份生日禮物',
        fileName: '生日兌換券.png',
        saved: '已開始下載。iPhone、iPad 找不到檔案時，打開「檔案」App，到 Safari 設定的下載位置找（預設是「下載項目」）；也可以長按下面的券面圖片存進相簿。在 LINE 裡存不了圖時，回聊天室複製卡片連結，改用外部瀏覽器（Safari 或 Chrome）打開，或直接截圖。',
        downloadFail: '這個瀏覽器做不出圖片，請直接截圖保存券面。',
      },
      prizeNote: '每次打開連結都會隨機抽一個結果。同一支手機再刮，會先出現還沒刮到的；不同的人各抽各的，可能抽到一樣的；不想重複就勾選上面的「不重複」。想提高某個結果的機率，就多寫幾行一樣的。',
      privacyNote: '卡片內容直接寫在連結裡，不會上傳到任何伺服器；但拿到連結的人都能打開來看，請只傳給你想給的人。',
      copyLink: '複製連結',
      invalidLink: '這個刮刮卡連結不完整或已損壞，打不開。可能是複製時少了一段，請向對方要完整的連結，或自己做一張新的。',
      uniqueNote: '所有人共用同一疊卡，刮走的獎不會再出現，每支手機刮一張，刮完為止。數量寫在最後面，例如「銘謝惠顧 x20」就是 20 張，沒寫就是 1 張。改內容或重新勾選，會發一疊新的卡。',
      uniquePrivacy: '「不重複」要記住哪些卡被刮走了，所以卡片會先在你的瀏覽器裡加密，再存到本站伺服器；鑰匙只在連結裡，本站看不到內容。連續半年沒人打開會自動刪除。',
      makeLink: '產生連結',
      makeLinkFail: '連不上伺服器，連結沒有產生，請稍後再試。',
      offline: '連不上伺服器，卡片打不開。請檢查網路，再重新整理一次。',
      soldOut: '來晚了，這疊刮刮卡已經被刮完了！你也可以自己做一張。',
      errorTickets: '最多 {max} 張卡，請減少數量。',
      errorNoTickets: '沒有可發出的卡片，數量至少要寫 1。',
      errorOnePrize: '只有 1 個結果可以抽（x0 不算），請再加 1 個。',
      prizesLong: { other: '每個結果最多 {max} 字，第 {lines} 行太長，請改短。' },
      ticketsCount: { other: '共 {n} 張卡' },
      presets: {
        confession: { label: '告白', title: '有句話想跟你說', message: '我喜歡你很久了，\n可以跟我交往嗎？' },
        birthday: { label: '生日驚喜', title: '生日快樂', message: '生日快樂！\n今晚的大餐我請客' },
        gender: { label: '性別揭曉', title: '寶寶是男生還是女生？', message: '是女生！' },
        prize: {
          label: '抽獎',
          title: '刮刮樂試手氣',
          prizes: ['頭獎：禮券 1,000 元', '二獎：電影票 2 張', '三獎：手搖飲 1 杯', '銘謝惠顧', '銘謝惠顧'],
        },
        proposal: { label: '求婚', title: '先深呼吸，再慢慢刮', message: '你願意\n和我共度餘生嗎？' },
        news: { label: '好消息', title: '有個好消息要告訴你', message: '我錄取了！\n下個月開始上班' },
      },
      scratchHere: '刮開這裡',
      defaultTitle: '你收到一張刮刮卡',
      fromLine: '來自 {name}',
      previewEmpty: '先寫下要藏起來的訊息',
      previewNeedPrizes: '至少寫 2 個結果',
      errorEmpty: '寫下要藏起來的訊息後，就能產生連結。',
      errorPrizes: '至少要有 2 個結果才能隨機抽。',
      prizesCount: { other: '{n} 個結果（最多 {max} 個）' },
      prizesOverflow: '超過 {max} 個，多出的 {n} 行不會放進卡片。',
      qrTooLong: '內容太長，無法做成 QR Code，請直接傳連結。',
      shareTitle: '{name} 送你一張刮刮卡',
      shareTitleAnon: '送你一張刮刮卡',
      shareText: '刮開看看裡面寫了什麼',
      revealed: '刮開了：{text}',
    },
  },
  en: {
    coupon: {
      preset: 'Coupon',
      mode: 'A coupon',
      promiseLabel: 'What it’s good for',
      promisePlaceholder: 'e.g. Dinner on me',
      expiryLabel: 'Expiration date (optional)',
      expiryHint: 'Leave it blank for a coupon that never expires.',
      expiryClear: 'Clear date',
      expired: 'This date has already passed',
      download: 'Download coupon',
    },
    presetsLabel: 'More card ideas',
    modeLabel: 'Under the scratch layer',
    modeMessage: 'A message',
    modePrize: 'A random prize',
    messageLabel: 'Hidden message',
    messagePlaceholder: 'Write what you want to hide. Line breaks are fine.',
    prizesLabel: 'Possible results (one per line)',
    prizesPlaceholder: 'Grand prize: $50 gift card\nMovie night for two\nBetter luck next time',
    uniqueLabel: 'No repeats: each card goes to one person',
    titleLabel: 'Card title (optional)',
    titlePlaceholder: 'A surprise for you',
    fromLabel: 'From (optional)',
    fromPlaceholder: 'e.g. Alex',
    coverLabel: 'Scratch layer',
    covers: { silver: 'Silver', gold: 'Gold', rose: 'Rose', mint: 'Mint', hearts: 'Hearts', stars: 'Stars' },
    themeLabel: 'Card color',
    themes: { cream: 'Cream', blush: 'Blush', sky: 'Sky', mint: 'Mint', lilac: 'Lilac', night: 'Night' },
    thresholdBefore: 'Reveal automatically at ',
    thresholdAfter: '% scratched',
    thresholdHint: 'A lower number reveals sooner. The recipient can also tap “Reveal all”.',
    previewLabel: 'Preview: try scratching it',
    resetCover: 'Cover again',
    shareHeading: 'Send it',
    linkLabel: 'Card link',
    share: 'Share',
    openLink: 'Open it',
    qrCaption: 'They can also scan this QR code with a phone to open the card.',
    qrDownload: 'Download QR code',
    qrAria: 'QR code of the card link',
    draftHint: 'Your words are saved in this browser only.',
    scratchHint: 'Scratch the layer with your finger or mouse',
    revealAll: 'Reveal all',
    makeOwn: 'Make one to send back',
    cardPack: 'Make a card pack',
    prizeRecipientNote: 'The result was drawn at random when you opened the card.',
    canvasAria: 'Scratch-off layer. Scratch it with your finger or mouse, or use “Reveal all”.',
    client: {
      quick: {
        occasions: {
          valentine: {
            label: 'Valentine’s',
            title: 'For my favorite person',
            from: 'your not-so-secret admirer',
            lines: ['Will you be my Valentine?', 'Dinner, dessert and you.\nBe my Valentine?', 'I’d pick you again,\nevery single time.'],
          },
          birthday: {
            label: 'Birthday',
            title: 'Happy birthday!',
            from: 'your biggest fan',
            lines: [
              'Dinner is on me tonight.\nYou pick the place!',
              'You’re not getting older,\nyou’re getting cake.',
              'Good for one whole day\nof whatever you want.',
            ],
          },
          pregnancy: {
            label: 'Pregnancy',
            title: 'We have a little secret',
            from: 'us, with love',
            lines: ['We’re having a baby!', 'Our family is growing\nby two tiny feet.', 'You’re about to meet\nyour new favorite person.\nBaby on the way!'],
          },
          bridesmaid: {
            label: 'Bridesmaid',
            title: 'I have a question for you',
            from: 'the bride-to-be',
            lines: [
              'Will you be my bridesmaid?',
              'I said yes.\nNow it’s your turn:\nwill you be my bridesmaid?',
              'I can’t do this day\nwithout you.\nBe my bridesmaid?',
            ],
          },
          godparent: {
            label: 'Godparent',
            title: 'We saved you a special role',
            from: 'our little family',
            lines: [
              'Will you be\nour child’s godparent?',
              'You’re already family.\nLet’s make it official:\nwill you be the godparent?',
              'Our little one needs\nsomeone just like you.\nWill you be the godparent?',
            ],
          },
          gift: {
            label: 'Gift teaser',
            title: 'Something is coming your way',
            from: 'someone with good taste',
            lines: [
              'Your gift is on its way.\nNo peeking!',
              'Keep your weekend free.\nYour gift is a day out with me.',
              'Watch your front door.\nA box with your name on it\nis coming.',
            ],
          },
        },
        occasionsLabel: 'What is the card for?',
        linesLabel: 'Pick a hidden message',
        hintScratch: 'Scratch it, then tap any words to change them.',
        hintEdit: 'Tap the title, message or name to change it.',
        hintPrize: 'Edit the list of results under “More options”.',
        hintCoupon: 'Fill in the coupon under “More options”.',
        titleEmpty: 'Add a title',
        nameEmpty: 'add your name',
        titleAria: 'Card title',
        messageAria: 'Hidden message',
        nameAria: 'Your name',
        restore: 'Undo my changes',
        moreOptions: 'More options: coupon, prize draw, colors, QR code',
        send: 'Send this card',
        sending: 'Making the link…',
        free: 'Free, no sign-up. They get a fresh card to scratch.',
        copied: 'Link copied',
        copiedNote: 'Paste it in a chat to send the card.',
        copyFailed: 'The link could not be copied. Select it here and copy it:',
        cake: 'Send a cake with candles to blow out, too',
      },
      coupon: {
        title: 'Birthday Coupon',
        promise: 'Movie night, your pick',
        validUntil: 'Valid until {date}',
        noExpiry: 'No expiration date',
        signed: 'From {name}',
        previewEmpty: 'Write what the coupon is good for',
        errorPromise: 'Write what the coupon is good for to get a link.',
        errorExpired: 'The expiration date has passed. Pick today or a later date, or leave it blank, to get a link.',
        incomplete: 'This date isn’t complete',
        errorIncomplete: 'The expiration date isn’t complete. Fill in the month, day and year, or tap “Clear date” for no expiration, to get a link.',
        shareTitle: 'A birthday surprise for you',
        fileName: 'birthday-coupon.png',
        saved: 'Your download has started. Can’t find it on iPhone or iPad? Open the Files app and look in the download folder chosen in Safari settings (Downloads unless you changed it). You can also press and hold the coupon image below to save it to Photos. If LINE won’t save the image, copy the card link from the chat and open it in an external browser such as Safari or Chrome, or just take a screenshot.',
        downloadFail: 'This browser couldn’t make the image. Take a screenshot of the coupon instead.',
      },
      prizeNote: 'A result is drawn at random every time the link is opened. Scratching again on the same phone brings up results it has not shown yet. Different people draw separately and can get the same one; tick “No repeats” above to avoid that. List a result twice to make it twice as likely.',
      privacyNote: 'The card lives inside the link itself and is never uploaded. Anyone who has the link can open it, so only send it to the people you mean it for.',
      copyLink: 'Copy link',
      invalidLink: 'This scratch card link is incomplete or damaged, so it can’t be opened. Part of it may have been cut off when it was copied. Ask the sender for the full link, or make a card of your own.',
      uniqueNote: 'Everyone shares one stack of cards. A prize that has been scratched is gone, and each phone gets one card until they run out. Put the number at the end of a line: “Better luck next time x20” is 20 cards, and a line without a number is one. Editing the card or ticking the box again starts a new stack.',
      uniquePrivacy: '“No repeats” has to remember which cards are gone, so the card is encrypted in your browser and then stored on our server. The key is only in the link, so we cannot read it. It is deleted after half a year without visits.',
      makeLink: 'Create link',
      makeLinkFail: 'Could not reach the server, so no link was made. Please try again in a moment.',
      offline: 'Could not reach the server to open this card. Check your connection and reload the page.',
      soldOut: 'Too late: every card in this stack has been scratched! You can make your own below.',
      errorTickets: 'A stack holds up to {max} cards. Please lower the numbers.',
      errorNoTickets: 'There are no cards to give out. Change the numbers to 1 or more.',
      errorOnePrize: 'There is only 1 result to draw (x0 lines don’t count). Add 1 more.',
      prizesLong: {
        one: 'Line {lines} is too long. Each result can have up to {max} characters.',
        other: 'Lines {lines} are too long. Each result can have up to {max} characters.',
      },
      ticketsCount: { one: '{n} card in all', other: '{n} cards in all' },
      presets: {
        confession: { label: 'Confession', title: 'I have something to tell you', message: 'I really like you.\nWill you go out with me?' },
        birthday: { label: 'Birthday', title: 'Happy birthday', message: 'Happy birthday!\nDinner tonight is on me.' },
        gender: { label: 'Gender reveal', title: 'Boy or girl?', message: 'It’s a girl!' },
        prize: {
          label: 'Prize draw',
          title: 'Lucky scratch card',
          prizes: ['Grand prize: $50 gift card', 'Movie night for two', 'Free coffee', 'Better luck next time', 'Better luck next time'],
        },
        proposal: { label: 'Proposal', title: 'Take a deep breath first', message: 'Will you marry me?' },
        news: { label: 'Big news', title: 'I have some big news', message: 'We’re having a baby!' },
      },
      scratchHere: 'Scratch here',
      defaultTitle: 'You got a scratch card',
      fromLine: 'From {name}',
      previewEmpty: 'Write your hidden message first',
      previewNeedPrizes: 'Add at least 2 results',
      errorEmpty: 'Write a hidden message to get a link.',
      errorPrizes: 'Add at least 2 results to draw from.',
      prizesCount: { one: '{n} result (up to {max})', other: '{n} results (up to {max})' },
      prizesOverflow: 'Only the first {max} are used; {n} more lines are left out.',
      qrTooLong: 'This card is too long for a QR code. Send the link instead.',
      shareTitle: 'A scratch card from {name}',
      shareTitleAnon: 'A scratch card for you',
      shareText: 'Scratch it to see what it says.',
      revealed: 'Revealed: {text}',
    },
  },
  ja: {
    presetsLabel: 'テンプレート',
    modeLabel: '削ると出てくるもの',
    modeMessage: 'メッセージ',
    modePrize: 'ランダム抽選',
    messageLabel: '隠すメッセージ',
    messagePlaceholder: '伝えたいことを書いてください。改行もできます',
    prizesLabel: '結果の候補（1行に1つ）',
    prizesPlaceholder: '1等：ギフト券 3,000円\n2等：映画チケット 2枚\nはずれ',
    uniqueLabel: '重複なし：1枚のカードは1人だけ',
    titleLabel: 'カードのタイトル（任意）',
    titlePlaceholder: 'あなたへのサプライズ',
    fromLabel: '差出人（任意）',
    fromPlaceholder: '例：たかし',
    coverLabel: '削る部分のデザイン',
    covers: { silver: 'シルバー', gold: 'ゴールド', rose: 'ローズ', mint: 'ミント', hearts: 'ハート', stars: '星' },
    themeLabel: 'カードの色',
    themes: { cream: 'クリーム', blush: 'ピンク', sky: 'スカイ', mint: 'ミント', lilac: 'すみれ', night: 'ナイト' },
    thresholdBefore: '',
    thresholdAfter: '% 削ったら自動で全部表示',
    thresholdHint: '数字が小さいほど早く表示されます。受け取った人は「全部削る」ボタンでも見られます。',
    previewLabel: 'プレビュー（試しに削れます）',
    resetCover: 'もう一度覆う',
    shareHeading: '相手に送る',
    linkLabel: 'カードのリンク',
    share: '共有',
    openLink: '開いてみる',
    qrCaption: 'スマホでこの QR コードを読み取っても開けます。',
    qrDownload: 'QR コードを保存',
    qrAria: 'カードのリンクの QR コード',
    draftHint: '下書きはこのブラウザにだけ保存され、次に開いたときに戻ります。',
    scratchHint: '指やマウスで削ってください',
    revealAll: '全部削る',
    makeOwn: '自分も作ってみる',
    prizeRecipientNote: '結果はカードを開いたときにランダムで選ばれました。',
    canvasAria: 'スクラッチ部分。指やマウスで削るか、「全部削る」ボタンを押してください',
    client: {
      prizeNote: 'リンクを開くたびに候補からランダムで1つが選ばれます。同じスマホでもう一度削ると、まだ出ていない結果が先に出ます。別の人とは同じ結果になることもあります。避けたいときは上の「重複なし」にチェックを入れてください。同じ結果を2行書くと、出る確率が2倍になります。',
      privacyNote: 'カードの内容はリンクの中に入っていて、サーバーには送信されません。ただし、リンクを知っている人なら誰でも開けるので、送りたい相手にだけ送ってください。',
      copyLink: 'リンクをコピー',
      invalidLink: 'このスクラッチカードのリンクは途中で切れているか壊れているため、開けません。コピーするときに一部が欠けた可能性があります。送った人に完全なリンクをもらうか、自分で新しいカードを作ってみてください。',
      uniqueNote: '全員で1つのカードの束を分け合います。削られた景品はもう出ず、スマホ1台につき1枚、なくなり次第終了です。枚数は行の最後に書きます。「はずれ x20」なら20枚、書かなければ1枚です。内容を変えるか、チェックを入れ直すと、新しい束になります。',
      uniquePrivacy: '「重複なし」では、どのカードが削られたかを記録するため、カードをブラウザの中で暗号化してから当サイトのサーバーに保存します。鍵はリンクの中にしかなく、当サイトは中身を読めません。半年間開かれなければ自動で削除されます。',
      makeLink: 'リンクを作る',
      makeLinkFail: 'サーバーにつながらず、リンクを作れませんでした。しばらくしてからもう一度お試しください。',
      offline: 'サーバーにつながらず、カードを開けません。通信環境を確認して、再読み込みしてください。',
      soldOut: '残念、このカードの束はもう全部削られました！自分で作ることもできます。',
      errorTickets: 'カードは最大 {max} 枚です。枚数を減らしてください。',
      errorNoTickets: '配れるカードがありません。枚数を1以上にしてください。',
      errorOnePrize: '抽選できる結果が1つしかありません（x0の行は数えません）。もう1つ追加してください。',
      prizesLong: { other: '1つの結果は{max}文字までです。{lines}行目を短くしてください。' },
      ticketsCount: { other: '全部で {n} 枚' },
      presets: {
        confession: { label: '告白', title: '伝えたいことがあります', message: 'ずっと好きでした。\n付き合ってください。' },
        birthday: { label: '誕生日', title: 'お誕生日おめでとう', message: 'お誕生日おめでとう！\n今夜のごはんはごちそうするね' },
        gender: { label: '性別発表', title: '男の子？女の子？', message: '女の子です！' },
        prize: {
          label: 'くじ引き',
          title: '運だめしスクラッチ',
          prizes: ['1等：ギフト券 3,000円', '2等：映画チケット 2枚', '3等：コーヒー 1杯', 'はずれ', 'はずれ'],
        },
        proposal: { label: 'プロポーズ', title: '深呼吸してから削ってね', message: '結婚してください。' },
        news: { label: 'うれしい報告', title: 'うれしいお知らせがあります', message: '合格しました！' },
      },
      scratchHere: 'ここを削ってね',
      defaultTitle: 'スクラッチカードが届きました',
      fromLine: '{name} より',
      previewEmpty: '先に隠すメッセージを書いてください',
      previewNeedPrizes: '結果を2つ以上書いてください',
      errorEmpty: '隠すメッセージを書くとリンクができます。',
      errorPrizes: '抽選するには結果が2つ以上必要です。',
      prizesCount: { other: '{n}件（最大 {max}件）' },
      prizesOverflow: '使われるのは最初の {max}件までです。残りの {n}行は入りません。',
      qrTooLong: '内容が長すぎて QR コードにできません。リンクを送ってください。',
      shareTitle: '{name} からスクラッチカードが届きました',
      shareTitleAnon: 'スクラッチカードが届きました',
      shareText: '削って中身を見てみてください',
      revealed: '表示されました：{text}',
    },
  },
  es: {
    presetsLabel: 'Más ideas',
    modeLabel: 'Debajo de la capa para raspar',
    modeMessage: 'Un mensaje',
    modePrize: 'Un premio al azar',
    messageLabel: 'Mensaje oculto',
    messagePlaceholder: 'Escribe lo que quieres esconder. Puedes usar saltos de línea.',
    prizesLabel: 'Resultados posibles (uno por línea)',
    prizesPlaceholder: 'Premio mayor: vale de $500\nCine para dos\nSigue participando',
    uniqueLabel: 'Sin repetir: cada tarjeta es para una sola persona',
    titleLabel: 'Título de la tarjeta (opcional)',
    titlePlaceholder: 'Una sorpresa para ti',
    fromLabel: 'De parte de (opcional)',
    fromPlaceholder: 'p. ej. Ana',
    coverLabel: 'Capa para raspar',
    covers: { silver: 'Plata', gold: 'Oro', rose: 'Rosa', mint: 'Menta', hearts: 'Corazones', stars: 'Estrellas' },
    themeLabel: 'Color de la tarjeta',
    themes: { cream: 'Crema', blush: 'Rosado', sky: 'Cielo', mint: 'Menta', lilac: 'Lila', night: 'Noche' },
    thresholdBefore: 'Revelar automáticamente al raspar el ',
    thresholdAfter: ' %',
    thresholdHint: 'Con un número más bajo se revela antes. Quien la recibe también puede tocar “Raspar todo”.',
    previewLabel: 'Vista previa: prueba a rasparla',
    resetCover: 'Volver a cubrir',
    shareHeading: 'Envíala',
    linkLabel: 'Enlace de la tarjeta',
    share: 'Compartir',
    openLink: 'Abrir',
    qrCaption: 'También pueden escanear este código QR con el celular para abrir la tarjeta.',
    qrDownload: 'Descargar código QR',
    qrAria: 'Código QR del enlace de la tarjeta',
    draftHint: 'Tus textos se guardan solo en este navegador.',
    scratchHint: 'Raspa la capa con el dedo o el mouse',
    revealAll: 'Raspar todo',
    makeOwn: 'Responde con otra tarjeta',
    prizeRecipientNote: 'El resultado se sorteó al azar al abrir la tarjeta.',
    canvasAria: 'Capa para raspar. Ráspala con el dedo o el mouse, o usa “Raspar todo”.',
    client: {
      quick: {
        occasions: {
          valentine: {
            label: 'San Valentín',
            title: 'Para mi persona favorita',
            from: 'quien más te quiere',
            lines: ['¿Quieres ser mi San Valentín?', 'Cena, postre y tú.\nNo me hace falta más.', 'Te volvería a elegir\ntodas las veces.'],
          },
          birthday: {
            label: 'Cumpleaños',
            title: '¡Feliz cumpleaños!',
            from: 'alguien que te quiere mucho',
            lines: ['Hoy la cena la pago yo.\n¡Tú eliges el lugar!', 'Un año más,\ny cada vez te queda mejor.', 'Vale por un día entero\nde lo que tú quieras.'],
          },
          pregnancy: {
            label: 'Embarazo',
            title: 'Te contamos un secreto',
            from: 'nosotros, con cariño',
            lines: ['¡Vamos a tener un bebé!', 'La familia crece:\nhay un bebé en camino.', 'Pronto vas a conocer\na tu nueva persona favorita.\n¡Esperamos un bebé!'],
          },
          bridesmaid: {
            label: 'Dama de honor',
            title: 'Tengo una pregunta para ti',
            from: 'la novia',
            lines: [
              '¿Quieres ser\nmi dama de honor?',
              'Yo ya dije que sí.\nAhora te toca a ti:\n¿quieres ser mi dama de honor?',
              'No me imagino ese día\nsin ti a mi lado.\n¿Serías mi dama de honor?',
            ],
          },
          godparent: {
            label: 'Padrinos',
            title: 'Queremos pedirte algo',
            from: 'nuestra pequeña familia',
            lines: [
              '¿Te gustaría ser\nmadrina o padrino\nde nuestro bebé?',
              'Ya eres de la familia.\n¿Lo hacemos oficial\ncomo madrina o padrino?',
              'Buscamos a alguien\nen quien confiar siempre\ny pensamos en ti.\n¿Nos acompañas como\nmadrina o padrino?',
            ],
          },
          gift: {
            label: 'Regalo',
            title: 'Algo va en camino',
            from: 'alguien con buen gusto',
            lines: [
              'Tu regalo ya va en camino.\n¡No vale espiar!',
              'Deja libre el fin de semana.\nTu regalo es un plan conmigo.',
              'Atención a la puerta:\nestá por llegar una caja\ncon tu nombre.',
            ],
          },
        },
        occasionsLabel: '¿Para qué es la tarjeta?',
        linesLabel: 'Elige el mensaje oculto',
        hintScratch: 'Ráspala y toca cualquier texto para cambiarlo.',
        hintEdit: 'Toca el título, el mensaje o el nombre para cambiarlo.',
        hintPrize: 'La lista de resultados se cambia en “Más opciones”.',
        titleEmpty: 'Agrega un título',
        nameEmpty: 'tu nombre',
        titleAria: 'Título de la tarjeta',
        messageAria: 'Mensaje oculto',
        nameAria: 'Tu nombre',
        restore: 'Deshacer mis cambios',
        moreOptions: 'Más opciones: colores, sorteo y código QR',
        send: 'Enviar esta tarjeta',
        sending: 'Creando el enlace…',
        free: 'Gratis y sin registro. Le llega sin raspar.',
        copied: 'Enlace copiado',
        copiedNote: 'Pégalo en un chat para enviar la tarjeta.',
        copyFailed: 'No se pudo copiar el enlace. Selecciónalo aquí y cópialo:',
        cake: 'Envía también un pastel con velas para soplar',
      },
      prizeNote: 'Cada vez que se abre el enlace se sortea un resultado al azar. Si se vuelve a raspar en el mismo celular, salen resultados que todavía no aparecieron. Cada persona sortea por su cuenta y dos pueden sacar el mismo; para evitarlo, marca “Sin repetir” arriba. Si escribes un resultado dos veces, sale con el doble de probabilidad.',
      privacyNote: 'La tarjeta va dentro del propio enlace y nunca se sube. Cualquiera que tenga el enlace puede abrirla, así que mándala solo a quien quieras.',
      copyLink: 'Copiar enlace',
      invalidLink: 'Este enlace de tarjeta está incompleto o dañado, así que no se puede abrir. Puede que una parte se haya cortado al copiarlo. Pídele el enlace completo a quien te lo mandó, o haz tu propia tarjeta.',
      uniqueNote: 'Todos comparten un mismo montón de tarjetas. Un premio que ya se raspó desaparece, y cada celular recibe una tarjeta hasta que se acaben. Pon la cantidad al final de la línea: “Sigue participando x20” son 20 tarjetas, y una línea sin número es una. Si editas la tarjeta o vuelves a marcar la casilla, empieza un montón nuevo.',
      uniquePrivacy: '“Sin repetir” tiene que recordar qué tarjetas ya salieron, así que la tarjeta se cifra en tu navegador y luego se guarda en nuestro servidor. La clave solo está en el enlace, así que no podemos leerla. Se elimina tras medio año sin visitas.',
      makeLink: 'Crear enlace',
      makeLinkFail: 'No se pudo conectar con el servidor y no se creó el enlace. Inténtalo de nuevo en un momento.',
      offline: 'No se pudo conectar con el servidor para abrir esta tarjeta. Revisa tu conexión y vuelve a cargar la página.',
      soldOut: '¡Llegaste tarde: ya se rasparon todas las tarjetas de este montón! Abajo puedes hacer la tuya.',
      errorTickets: 'Un montón admite hasta {max} tarjetas. Baja las cantidades.',
      errorNoTickets: 'No hay tarjetas para repartir. Pon 1 o más en las cantidades.',
      errorOnePrize: 'Solo hay 1 resultado para sortear (las líneas con x0 no cuentan). Agrega 1 más.',
      prizesLong: {
        one: 'La línea {lines} es demasiado larga. Cada resultado admite hasta {max} caracteres.',
        other: 'Las líneas {lines} son demasiado largas. Cada resultado admite hasta {max} caracteres.',
      },
      ticketsCount: { one: '{n} tarjeta en total', other: '{n} tarjetas en total' },
      presets: {
        confession: { label: 'Declaración', title: 'Tengo algo que decirte', message: 'Me gustas mucho.\n¿Quieres salir conmigo?' },
        birthday: { label: 'Cumpleaños', title: 'Feliz cumpleaños', message: '¡Feliz cumpleaños!\nHoy la cena corre por mi cuenta.' },
        gender: { label: 'Revelación de sexo', title: '¿Niño o niña?', message: '¡Es niña!' },
        prize: {
          label: 'Raspa y gana',
          title: 'Tarjeta de la suerte',
          prizes: ['Premio mayor: vale de $500', 'Cine para dos', 'Un café gratis', 'Sigue participando', 'Sigue participando'],
        },
        proposal: { label: 'Propuesta', title: 'Respira hondo primero', message: '¿Te quieres casar conmigo?' },
        news: { label: 'Gran noticia', title: 'Tengo una gran noticia', message: '¡Vamos a tener un bebé!' },
      },
      scratchHere: 'Raspa aquí',
      defaultTitle: 'Te llegó una tarjeta para raspar',
      fromLine: 'De parte de {name}',
      previewEmpty: 'Primero escribe tu mensaje oculto',
      previewNeedPrizes: 'Agrega al menos 2 resultados',
      errorEmpty: 'Escribe un mensaje oculto para obtener el enlace.',
      errorPrizes: 'Agrega al menos 2 resultados para sortear.',
      prizesCount: { one: '{n} resultado (máximo {max})', other: '{n} resultados (máximo {max})' },
      prizesOverflow: 'Solo se usan los primeros {max}; quedan fuera {n} líneas más.',
      qrTooLong: 'Esta tarjeta es demasiado larga para un código QR. Mejor manda el enlace.',
      shareTitle: 'Tarjeta raspadita de parte de {name}',
      shareTitleAnon: 'Una tarjeta raspadita para ti',
      shareText: 'Ráspala para ver lo que dice.',
      revealed: 'Revelado: {text}',
    },
  },
});
