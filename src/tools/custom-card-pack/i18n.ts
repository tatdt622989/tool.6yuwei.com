import { defineToolI18n } from '../../i18n/tool';
import type { IssueCode } from './schema';

/** Strings of the on-page editor. A language that has them gets the maker built around samples and editing in place. */
export interface EditorStrings {
  sampleStep: string;
  sampleHint: string;
  undo: string;
  /** Beside a sample just loaded: goes straight to the share step, for sending it as it is. */
  toLink: string;
  aiTitle: string;
  editStep: string;
  editHint: string;
  titleLabel: string;
  subLabel: string;
  shareStep: string;
  shareHint: string;
  /** Beside the link buttons: what a card can show and what the link carries. */
  linkNote: string;
  /** What friends get when they open the link. */
  drawNote: string;
  /** The same as linkNote, for the link that also shows the maker's own cards. */
  resultNote: string;
  resultLinkLabel: string;
}

export interface Strings {
  editor?: EditorStrings;
  /** Offered to friends once every card they drew is turned over; languages without it have no such link. */
  makeBack?: string;
  makeTitle: string;
  /** Beginner walkthrough at the top of the maker; empty = none. */
  guideTitle: string;
  guide: string[];
  templatesLabel: string;
  styleLabel: string;
  styleNames: string[];
  loading: string;
  step1: string;
  step1Hint: string;
  themeLabel: string;
  themePlaceholder: string;
  countLabel: string;
  copyPrompt: string;
  showPrompt: string;
  step2: string;
  step2Hint: string;
  step3: string;
  step3Hint: string;
  linkLabel: string;
  shareLink: string;
  apply: string;
  loadSample: string;
  download: string;
  copyPack: string;
  limitLabel: string;
  uniqueLabel: string;
  limitNone: string;
  /** {n} */
  limitUnit: string;
  makeOwn: string;
  modeAria: string;
  mode1: string;
  mode10: string;
  stageAria: string;
  sound: string;
  bookTitle: string;
  sharedLabel: string;
  sharedNote: string;
  dialogAria: string;
  close: string;
  /** Under the card in the card viewer. */
  viewerHint: string;
  shareTitle: string;
  notice: string;
  /** Checkbox: ask the AI for open-source icons. */
  useIcons: string;
  iconSearchTitle: string;
  iconSearchHint: string;
  iconSearchPlaceholder: string;
  copyShort: string;
  /** Under the short link buttons: what is stored and for how long. */
  shortNotice: string;
  termsTitle: string;
  terms: string[];
  client: {
    tear: string;
    flip: string;
    flipAll: string;
    next: string;
    hintTear: string;
    hintFlip: string;
    hintFlipAll: string;
    hintZoom: string;
    hintOpen: string;
    packSub: string;
    packTear: string;
    /** {n} */
    contents: string;
    /** {n} */
    kinds: string;
    /** {title} {n} {rates} */
    summary: string;
    /** {n} */
    drawn: string;
    /** {have} {total} */
    progress: string;
    applied: string;
    copied: string;
    tooLong: string;
    noBrowser: string;
    brokenLink: string;
    issues: Record<IssueCode, string>;
    fields: Record<'title' | 'subtitle' | 'name' | 'text', string>;
    /** {n}: prefix for a card's field, e.g. 第 3 張卡的 */
    cardN: string;
    /** {title} */
    friendTitle: string;
    friendCta: string;
    shareBig: string;
    shareBig10: string;
    shareTitle1: string;
    shareTitle10: string;
    shareNote: string;
    /** {title} */
    shareCta: string;
    /** {title} {name} */
    shareText: string;
    /** {title} */
    shareText10: string;
    /** {title} */
    sharePackText: string;
    shareNative: string;
    copyLink: string;
    downloadImg: string;
    resetConfirm: string;
    /** {n} */
    left: string;
    /** {n} */
    limitNote: string;
    lockedTitle: string;
    /** {n} */
    lockedHint: string;
    makeShort: string;
    /** A pack without repeats: the button for a new link with a new deck, and the empty link box. */
    deckNew: string;
    deckLinkHint: string;
    /** Shown to friends who open such a pack. */
    deckNote: string;
    /** {n} */
    deckLeft: string;
    deckEmpty: string;
    deckFail: string;
    shortCopied: string;
    shortFail: string;
    shortMissing: string;
    /** {v} */
    iconCopied: string;
    /** {n} {v} */
    iconMissing: string;
    iconNone: string;
    editor?: {
      /** {title} */
      loaded: string;
      /** {title} */
      replaced: string;
      restored: string;
      /** {n} */
      cards: string;
      /** {n} {rarity} {rate}: the chance of the whole rarity, not of this one card */
      cardTag: string;
      emoji: string;
      icon: string;
      name: string;
      text: string;
      /** {n} {label}: a card box's full name for screen readers */
      boxAria: string;
      blankTitle: string;
      /** {n} */
      blankCard: string;
      copyFail: string;
      promptFail: string;
    };
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    makeTitle: '做一套自己的卡包',
    guideTitle: '新手教學：5 步做好卡包',
    guide: [
      '輸入主題（例如：辦公室同事、午餐吃什麼），選好張數，按「複製提示詞」。',
      '打開 ChatGPT（或 Gemini、Claude），貼上提示詞，送出。',
      '複製 AI 回的整段 JSON，從「{」到「}」都要（可以直接按程式碼框的複製鈕）。',
      '貼到下面「貼上 JSON」的框框，按「套用」，卡包就做好了，馬上能拆開抽卡。',
      '想給朋友抽：選好每人最多抽幾張，按「複製卡包連結」，貼到 LINE 傳給朋友。',
    ],
    templatesLabel: '從範本開始',
    styleLabel: '卡包與卡面樣式',
    styleNames: ['經典', '星空', '漫畫', '簡約', '糖果'],
    loading: '卡包準備中…',
    step1: '用 AI 產生卡片',
    step1Hint: '填好主題和張數，複製提示詞貼到 ChatGPT、Gemini 或 Claude，它會回你一段 JSON。',
    themeLabel: '卡包主題',
    themePlaceholder: '例如：我家的貓、公司同事、寶可夢風格的台灣小吃',
    countLabel: '張數',
    copyPrompt: '複製提示詞',
    showPrompt: '看提示詞內容',
    step2: '貼上 JSON',
    step3: '分享給朋友',
    step3Hint: '把下面的網址傳給朋友，對方打開就能直接抽這包卡。',
    linkLabel: '卡包網址',
    shareLink: '分享…',
    step2Hint: '把 AI 回的 JSON 整段貼進來（前後多出的文字沒關係），按「套用」就能抽。也可以直接修改範本。',
    apply: '套用',
    loadSample: '載入範本',
    download: '下載 JSON',
    copyPack: '複製網址',
    limitLabel: '分享給朋友時，每人最多抽',
    uniqueLabel: '不重複：抽過的卡不再出現，朋友共用同一副牌',
    limitNone: '不限',
    limitUnit: '{n} 張',
    makeOwn: '我也要做一套',
    modeAria: '一包幾張',
    mode1: '1 張',
    mode10: '10 連抽',
    stageAria: '卡包：往右滑過卡包上方就能拆開',
    sound: '音效',
    bookTitle: '卡片一覽',
    sharedLabel: '玩家自製卡包',
    sharedNote: '這個卡包是玩家自己做的，內容由製作者提供，與本站無關。',
    dialogAria: '卡片',
    close: '關閉',
    viewerHint: '在卡片上滑動，看閃光變化',
    shareTitle: '分享',
    notice:
      '一般的卡包連結會把整個卡包放在網址裡，不會上傳到伺服器。只有在你按「短網址」或分享「不重複」卡包時，卡包才會先在你的瀏覽器裡加密，再存到本站伺服器，只用來讓朋友打開分享連結；解密的鑰匙只在短網址裡，本站看不到也不會使用卡包內容。',
    useIcons: '卡面也可以用開源圖示（Lucide、Tabler），和 emoji 自由搭配',
    iconSearchTitle: '找卡面圖示',
    iconSearchHint: '用英文搜尋，例如 cat、pizza、coffee。點一下就會複製圖示名稱，貼到卡片的 "icon" 欄位；"iconColor" 可以設定顏色（例如 "#ffd54a"）。',
    iconSearchPlaceholder: '輸入英文，例如 cat',
    copyShort: '改用短網址',
    shortNotice: '短網址和「不重複」會把加密後的卡包存到本站伺服器，連續半年沒人打開會自動刪除。',
    termsTitle: '使用規範',
    terms: [
      '卡包內容由製作者自行建立與負責，本站不事先審查，也不代表本站立場。',
      '請勿製作或分享違法、色情、暴力、仇恨、歧視、霸凌、詐騙的內容，也不要放入他人的個資或未經同意的真實人物資訊。',
      '請尊重著作權與商標，不要把別人的作品、角色或品牌當成自己的發表。',
      '短網址的卡包經過加密，本站無法讀取內容；但收到檢舉或依法要求時，本站可以刪除對應的短網址資料。',
      '違反規範或被大量濫用的短網址可能被移除，恕不另行通知。本工具依現狀提供，不保證連結永久有效。',
    ],
    client: {
      tear: '拆卡包',
      flip: '翻開卡片',
      flipAll: '全部翻開',
      next: '再開一包',
      hintTear: '往上滑或沿虛線左右滑，拆開卡包',
      hintFlip: '點卡片翻開',
      hintFlipAll: '點卡片一張一張翻開',
      hintZoom: '點卡片放大',
      hintOpen: '點卡片看大圖',
      packSub: '卡包',
      packTear: '從這裡撕開',
      contents: '內含 {n} 張卡片',
      kinds: '共 {n} 種卡',
      summary: '「{title}」共 {n} 張卡｜{rates}',
      drawn: '已抽 {n} 次',
      progress: '收集 {have}/{total}',
      applied: '已套用',
      copied: '已複製',
      tooLong: '卡包太大，放不進一般連結：請改用「短網址」分享，或減少卡片、縮短描述。在這台裝置上一樣可以抽。',
      noBrowser: '這個瀏覽器太舊，打不開分享的卡包，請換最新版的 Chrome、Safari 或 Edge。',
      brokenLink: '這個分享連結不完整或已損壞，先換成範本卡包。',
      issues: {
        json: '看不懂這段 JSON：請確認整段都有貼上，或請 AI 只輸出 JSON。',
        notObject: 'JSON 的最外層要是一個 { } 物件。',
        noCards: '找不到 cards（卡片清單）。',
        tooFewCards: '至少要有 {n} 張卡。',
        tooManyCards: '最多 {n} 張卡，後面的先略過了。',
        tooManyRarities: '稀有度最多 {n} 種，後面的先略過了。',
        cut: '{where}{field}太長，已截短。',
        unknownRarity: '第 {n} 張卡的稀有度「{v}」不在 rarities 裡，先當成最常見的一種。',
        noRarity: '第 {n} 張卡沒有填稀有度，先當成最常見的一種。',
        noName: '第 {n} 張卡沒有名稱，先略過了。',
        dupName: '「{v}」出現不只一次。',
        badWeight: '稀有度「{v}」的 weight 不是正數，先當成 1。',
      },
      fields: { title: '卡包名稱', subtitle: '副標', name: '卡片名稱', text: '卡片描述' },
      cardN: '第 {n} 張卡的',
      friendTitle: '朋友在「{title}」抽到了這些卡',
      friendCta: '換你拆一包，看看會抽到什麼！',
      shareBig: '分享抽到的卡',
      shareBig10: '分享 10 連抽結果',
      shareTitle1: '我抽到了這張卡',
      shareTitle10: '我的 10 連抽',
      shareNote: '你會抽到哪張？',
      shareCta: '免費拆「{title}」卡包 →',
      shareText: '我在「{title}」卡包抽到「{name}」！換你抽抽看：',
      shareText10: '我在「{title}」卡包拆了 10 連抽，你會抽到哪張？',
      sharePackText: '我做了一套「{title}」卡包，來抽抽看：',
      shareNative: '分享圖片',
      copyLink: '複製連結',
      downloadImg: '下載圖片',
      resetConfirm: '確定要清除這個卡包的收集紀錄？',
      left: '還可以抽 {n} 張',
      limitNote: '這個卡包限定每人抽 {n} 張，抽到什麼全看手氣！',
      lockedTitle: '抽完了！',
      lockedHint: '這個卡包每人只能抽 {n} 張。想再玩，就自己做一套，分享給朋友抽吧。',
      makeShort: '改用短網址',
      deckNew: '重新洗牌，產生新網址',
      deckLinkHint: '按「複製網址」產生',
      deckNote: '大家共用同一副牌，被抽走的卡不會再出現。',
      deckLeft: '牌堆剩 {n} 張',
      deckEmpty: '整副牌都被抽完了。想再玩，請製作者重新洗牌，或自己做一套。',
      deckFail: '連不上伺服器，這次沒有抽。請檢查網路，再拆一次。',
      shortCopied: '已複製短網址',
      shortFail: '短網址暫時做不出來，請稍後再試，或改用一般連結。',
      shortMissing: '找不到這個短網址的卡包：連結可能不完整，或已經半年沒人打開而被刪除。先換成範本卡包。',
      iconCopied: '已複製 {v}',
      iconMissing: '第 {n} 張卡的圖示「{v}」找不到，先用 emoji 代替。',
      iconNone: '沒有找到符合的圖示，換個英文單字試試。',
    },
  },
  en: {
    makeTitle: 'Make your own card pack',
    guideTitle: '',
    guide: [],
    editor: {
      sampleStep: 'Pick a sample',
      sampleHint: 'Each one is a finished pack. You can send it as it is or change the words first.',
      undo: 'Undo',
      toLink: 'Go to the link',
      aiTitle: 'Or use AI to write the cards',
      editStep: 'Change the words',
      editHint: 'The pack above and the link below update as you type.',
      titleLabel: 'Pack name',
      subLabel: 'Subtitle',
      shareStep: 'Send it to a friend',
      shareHint: 'They open the link, tear the pack and flip the cards. No sign-in needed.',
      linkNote:
        'Cards can only show an emoji, characters, or a Lucide or Tabler icon. Photos can’t be uploaded or sent. The link carries the pack name, subtitle, rarities and odds, plus each card’s name, text and emoji or icon. Anyone who opens it can see all of that.',
      drawNote: 'Everyone who opens this link draws their own random cards. To show the ones you got, open the pack above and press “Share my card”. That link carries your cards too.',
      resultNote:
        'This link carries the whole pack and the cards you drew, and anyone who opens it can see them. Cards only show emoji, characters or icons. There are no photos in the link.',
      resultLinkLabel: 'Link to your cards',
    },
    makeBack: 'Make one back',
    templatesLabel: 'Samples',
    styleLabel: 'Pack and card style',
    styleNames: ['Classic', 'Galaxy', 'Comic', 'Minimal', 'Candy'],
    loading: 'Getting the pack ready…',
    step1: 'Copy the prompt',
    step1Hint: 'Type a theme, copy the prompt and paste it into ChatGPT, Gemini or Claude. It replies with a block of JSON.',
    themeLabel: 'Theme',
    themePlaceholder: 'e.g. my cat Mochi, our book club',
    countLabel: 'Cards',
    copyPrompt: 'Copy prompt',
    showPrompt: 'Show the prompt',
    step2: 'Paste the JSON',
    step2Hint: 'Paste the whole reply and press “Use this JSON”. Extra text around it is fine.',
    step3: 'Send it to a friend',
    step3Hint: '',
    linkLabel: 'Pack link',
    shareLink: 'Share…',
    apply: 'Use this JSON',
    loadSample: 'Load the first sample',
    download: 'Download JSON',
    copyPack: 'Copy link',
    copyShort: 'Make a short link',
    limitLabel: 'Cards each person can draw',
    uniqueLabel: 'No repeats: everyone draws from one deck, and each card comes out once',
    limitNone: 'No limit',
    limitUnit: '{n}',
    makeOwn: 'Make your own pack',
    modeAria: 'Cards per pack',
    mode1: '1 card',
    mode10: '10 cards',
    stageAria: 'Card pack. Swipe right across the top to tear it open.',
    sound: 'Sound',
    bookTitle: 'All the cards',
    sharedLabel: 'Homemade pack',
    sharedNote: 'Whoever made this pack wrote everything in it. It isn’t from this site.',
    dialogAria: 'Card',
    close: 'Close',
    viewerHint: 'Slide over the card to catch the light',
    shareTitle: 'Share',
    notice:
      'A regular pack link holds the whole pack in the address, and nothing is sent to our server. Only a short link or a “No repeats” pack is stored there. It is encrypted in your browser first, and the key is only in the link, so we can’t read it.',
    shortNotice: 'Short links and “No repeats” packs are stored encrypted on our server and deleted after six months without being opened.',
    useIcons: 'Let the AI use Lucide and Tabler icons as well as emoji',
    iconSearchTitle: 'Find an icon',
    iconSearchHint: 'Search for a word like cat, pizza or coffee. Press an icon to copy its name, then paste it into a card’s "icon" in the JSON. "iconColor" sets its color, for example "#ffd54a".',
    iconSearchPlaceholder: 'e.g. cat',
    termsTitle: 'Before you share',
    terms: [
      'You’re responsible for what you put in a pack. We don’t check packs, and they don’t speak for this site.',
      'Don’t make or share anything illegal, sexual, violent, hateful, bullying or meant to scam people. Leave out other people’s private details, and ask before you put a real person in a pack.',
      'Don’t use characters, artwork or brand names that belong to someone else.',
      'We can’t read encrypted packs, but we may delete a short link after a report, a legal request or heavy abuse, without notice. We can’t promise that links will work forever.',
    ],
    client: {
      tear: 'Open the pack',
      flip: 'Flip the card',
      flipAll: 'Flip them all',
      next: 'Open another',
      hintTear: 'Swipe up, or along the dotted line',
      hintFlip: 'Tap the card to flip it',
      hintFlipAll: 'Tap the cards to flip them',
      hintZoom: 'Tap a card to see it up close',
      hintOpen: 'Tap the card to see it up close',
      packSub: 'Card pack',
      packTear: 'Tear here',
      contents: 'Cards inside: {n}',
      kinds: '{n} cards to find',
      summary: '{title}: {n} cards ({rates})',
      drawn: 'Drawn: {n}',
      progress: 'Collected: {have} of {total}',
      applied: 'Pack updated',
      copied: 'Copied',
      tooLong: 'This pack is too big for a regular link. Press “Make a short link”, or use fewer cards or shorter text. You can still open it on this device.',
      noBrowser: 'This browser is too old to open shared packs. Try the latest Chrome, Safari or Edge.',
      brokenLink: 'This link is incomplete or damaged, so here’s a sample pack instead. Ask your friend to send the whole link again.',
      issues: {
        json: 'This isn’t valid JSON. Check that you pasted all of it, from the first { to the last }, or ask the AI to reply with only the JSON.',
        notObject: 'The JSON has to be one object that starts with { and ends with }.',
        noCards: 'There’s no “cards” list in the JSON. Ask the AI to add one.',
        tooFewCards: 'A pack needs at least {n} cards with names.',
        tooManyCards: 'A pack holds up to {n} cards. The rest were left out.',
        tooManyRarities: 'A pack holds up to {n} rarities. The rest were left out.',
        cut: '{where}{field} was too long, so it was shortened.',
        unknownRarity: 'Card {n} has the rarity “{v}”, which isn’t in “rarities”. It was set to the most common one.',
        noRarity: 'Card {n} has no rarity. It was set to the most common one.',
        noName: 'Card {n} has no name, so it was left out.',
        dupName: '“{v}” is used on more than one card.',
        badWeight: 'The weight for “{v}” isn’t a number above 0. It was set to 1.',
      },
      fields: { title: 'Pack name', subtitle: 'Subtitle', name: 'name', text: 'text' },
      cardN: 'Card {n} ',
      friendTitle: 'Your friend’s cards from “{title}”',
      friendCta: 'Your turn. Open the pack and see what you get.',
      shareBig: 'Share my card',
      shareBig10: 'Share my 10 cards',
      shareTitle1: 'Look what I pulled',
      shareTitle10: 'My 10 cards',
      shareNote: 'What will you get?',
      shareCta: 'Open “{title}” free →',
      shareText: 'I got “{name}” from the “{title}” pack. Your turn:',
      shareText10: 'I opened 10 cards from the “{title}” pack. What will you get?',
      sharePackText: 'I made you a card pack called “{title}”. Open it:',
      shareNative: 'Share picture',
      copyLink: 'Copy link',
      downloadImg: 'Download picture',
      resetConfirm: 'Clear the cards you’ve collected from this pack?',
      left: 'Draws left: {n}',
      limitNote: 'Draw limit for this pack: {n} per person.',
      lockedTitle: 'That’s all of them',
      lockedHint: 'The draw limit for this pack is {n} per person. For more, make your own and send it to a friend.',
      makeShort: 'Make a short link',
      deckNew: 'Reshuffle and make a new link',
      deckLinkHint: 'Press “Copy link” to make it',
      deckNote: 'Everyone draws from the same deck, so each card comes out only once.',
      deckLeft: 'Left in the deck: {n}',
      deckEmpty: 'Every card in this deck has been drawn. Ask whoever made it to reshuffle, or make your own pack.',
      deckFail: 'Couldn’t reach the server, so no card was drawn. Check your connection and open the pack again.',
      shortCopied: 'Short link copied',
      shortFail: 'Couldn’t make the short link. Try again in a moment, or send the regular link.',
      shortMissing: 'This short link doesn’t lead to a pack. Part of it may be missing, or it was deleted after six months without being opened. Here’s a sample pack instead.',
      iconCopied: 'Copied {v}',
      iconMissing: 'Card {n}: there’s no icon called “{v}”, so its emoji is used.',
      iconNone: 'No icons found. Try another word.',
      editor: {
        loaded: 'Loaded “{title}”. Change any of the words below.',
        replaced: '“{title}” replaced the pack you were editing.',
        restored: 'Your pack is back.',
        cards: 'Cards ({n})',
        cardTag: 'Card {n}: {rarity} (rarity odds {rate})',
        emoji: 'Emoji',
        icon: 'Icon',
        name: 'Name',
        text: 'Text',
        boxAria: 'Card {n} {label}',
        blankTitle: 'The pack needs a name. Type one to get the link.',
        blankCard: 'Card {n} needs a name. Type one to get the link.',
        copyFail: 'Couldn’t copy by itself. The link is selected: copy it with Ctrl+C or ⌘C, or press and hold it on a phone.',
        promptFail: 'Couldn’t copy by itself. The prompt is selected below: copy it from there.',
      },
    },
  },
  ja: {
    makeTitle: '自分のカードパックを作る',
    guideTitle: 'はじめての方へ：5ステップで完成',
    guide: [
      'テーマ（例：職場のメンバー、今日のランチ）を入れて枚数を選び、「プロンプトをコピー」を押します。',
      'ChatGPT や Gemini（Claude でも OK）を開いて、プロンプトを貼り付けて送信します。',
      'AI が返した JSON を「{」から「}」までまるごとコピーします（コード枠のコピーボタンが便利）。',
      '下の「JSON を貼り付ける」の欄に貼って「適用」を押せば完成。すぐにパックを開けて引けます。',
      '友だちにシェアするなら、1人が引ける枚数を選んで「パックのリンクをコピー」を押し、LINE などで送ります。',
    ],
    templatesLabel: 'テンプレートから始める',
    styleLabel: 'パックとカードのデザイン',
    styleNames: ['クラシック', '星空', 'コミック', 'シンプル', 'キャンディ'],
    loading: 'パックを準備中…',
    step1: 'AI でカードを作る',
    step1Hint: 'テーマと枚数を入れてプロンプトをコピーし、ChatGPT・Gemini・Claude に貼り付けると JSON が返ってきます。',
    themeLabel: 'パックのテーマ',
    themePlaceholder: '例：うちの猫、職場のメンバー、ご当地グルメ',
    countLabel: '枚数',
    copyPrompt: 'プロンプトをコピー',
    showPrompt: 'プロンプトの中身を見る',
    step2: 'JSON を貼り付ける',
    step3: '友だちにシェア',
    step3Hint: '下のリンクを友だちに送れば、開くだけでこのパックを引けます。',
    linkLabel: 'パックのリンク',
    shareLink: 'シェア…',
    step2Hint:
      'AI が返した JSON をまるごと貼り付けて（前後の文章があっても大丈夫）「適用」を押すと引けます。テンプレートを直接書き換えても OK。',
    apply: '適用',
    loadSample: 'テンプレートを読み込む',
    download: 'JSON を保存',
    copyPack: 'リンクをコピー',
    limitLabel: 'シェアしたとき、1人が引ける枚数',
    uniqueLabel: '重複なし：出たカードはもう出ない（友だち全員で1つの山札）',
    limitNone: '制限なし',
    limitUnit: '{n}枚',
    makeOwn: '自分でも作る',
    modeAria: '1パックの枚数',
    mode1: '1枚',
    mode10: '10連',
    stageAria: 'カードパック：上の部分を右へなぞると開けられます',
    sound: '効果音',
    bookTitle: 'カード一覧',
    sharedLabel: 'プレイヤーが作ったパック',
    sharedNote: 'このパックはプレイヤーが作ったもので、内容は作成者によるものです。当サイトとは関係ありません。',
    dialogAria: 'カード',
    close: '閉じる',
    viewerHint: 'カードの上をなぞると、ホロがきらめきます',
    shareTitle: 'シェア',
    notice:
      'ふつうのパックのリンクはパックをまるごと URL に入れるので、サーバーには送られません。「短縮リンク」を押したとき、または「重複なし」でシェアしたときだけ、パックをブラウザの中で暗号化してから当サイトのサーバーに保存し、シェアリンクを開くためだけに使います。復号の鍵は短縮リンクの中にしかなく、当サイトは中身を見ることも使うこともありません。',
    useIcons: 'カードの絵にオープンソースのアイコンも使う（Lucide・Tabler、絵文字とまぜて OK）',
    iconSearchTitle: 'カードのアイコンを探す',
    iconSearchHint: '英語で検索します（例：cat、pizza、coffee）。タップするとアイコン名をコピーするので、カードの "icon" に貼ります。"iconColor" で色も指定できます（例："#ffd54a"）。',
    iconSearchPlaceholder: '英語で入力（例：cat）',
    copyShort: '短縮リンクにする',
    shortNotice: '短縮リンクと「重複なし」は、暗号化したパックを当サイトのサーバーに保存します。半年間だれも開かなければ自動で削除されます。',
    termsTitle: 'ご利用にあたって',
    terms: [
      'パックの内容は作成者が作り、責任を持つものです。当サイトは事前に確認しておらず、当サイトの考えを表すものでもありません。',
      '違法・性的・暴力的・差別的な内容、いじめや詐欺につながる内容は作らず、シェアもしないでください。他人の個人情報や、本人の同意のない実在の人物の情報も入れないでください。',
      '著作権と商標を尊重し、他人の作品・キャラクター・ブランドを自分のものとして公開しないでください。',
      '短縮リンクのパックは暗号化されており当サイトは中身を読めませんが、通報や法的な要請があった場合は該当する短縮リンクのデータを削除することがあります。',
      'ルールに反するものや大量に悪用された短縮リンクは、予告なく削除することがあります。本ツールは現状のまま提供され、リンクがずっと使えることは保証しません。',
    ],
    client: {
      tear: 'パックを開ける',
      flip: 'めくる',
      flipAll: 'ぜんぶめくる',
      next: '次のパック',
      hintTear: '上へ、または点線にそって左右になぞって開けよう',
      hintFlip: 'カードをタップしてめくる',
      hintFlipAll: 'カードをタップして1枚ずつめくる',
      hintZoom: 'タップで拡大',
      hintOpen: 'タップで大きく表示',
      packSub: 'カードパック',
      packTear: 'ここから開けてね',
      contents: '{n}枚入り',
      kinds: '全{n}種',
      summary: '「{title}」全{n}枚｜{rates}',
      drawn: '{n} 回引いた',
      progress: 'コレクション {have}/{total}',
      applied: '適用しました',
      copied: 'コピーしました',
      tooLong: 'パックが大きすぎてふつうのリンクに入りません。「短縮リンク」でシェアするか、カードを減らす・説明を短くしてください。この端末では引けます。',
      noBrowser: 'このブラウザは古いため、シェアされたパックを開けません。最新の Chrome・Safari・Edge でお試しください。',
      brokenLink: 'シェアリンクが壊れているため、テンプレートのパックを表示しています。',
      issues: {
        json: 'JSON として読めません。全部貼り付けたか、AI に JSON だけを出力させたか確認してください。',
        notObject: 'JSON のいちばん外側は { } のオブジェクトにしてください。',
        noCards: 'cards（カードの一覧）が見つかりません。',
        tooFewCards: 'カードは {n} 枚以上必要です。',
        tooManyCards: 'カードは最大 {n} 枚です。残りは省きました。',
        tooManyRarities: 'レアリティは最大 {n} 種類です。残りは省きました。',
        cut: '{where}{field}が長すぎるので短くしました。',
        unknownRarity: '{n} 枚目のレアリティ「{v}」が rarities にないので、いちばん出やすいものにしました。',
        noRarity: '{n} 枚目にレアリティがないので、いちばん出やすいものにしました。',
        noName: '{n} 枚目に名前がないので省きました。',
        dupName: '「{v}」が重複しています。',
        badWeight: 'レアリティ「{v}」の weight が正の数ではないので 1 にしました。',
      },
      fields: { title: 'パック名', subtitle: 'サブタイトル', name: 'カード名', text: 'カードの説明' },
      cardN: '{n} 枚目の',
      friendTitle: '友だちが「{title}」で引いたカード',
      friendCta: 'あなたもパックを開けて、何が出るか試してみよう！',
      shareBig: '引いたカードをシェア',
      shareBig10: '10連の結果をシェア',
      shareTitle1: '引いたカードはこれ',
      shareTitle10: '10連ガチャの結果',
      shareNote: 'あなたは何を引く？',
      shareCta: '「{title}」パックを無料で開けよう →',
      shareText: '「{title}」パックで「{name}」を引いた！あなたも引いてみて：',
      shareText10: '「{title}」パックで10連を引いた！あなたは何が出る？',
      sharePackText: '「{title}」カードパックを作ったので引いてみて：',
      shareNative: '画像をシェア',
      copyLink: 'リンクをコピー',
      downloadImg: '画像を保存',
      resetConfirm: 'このパックのコレクションを消しますか？',
      left: 'あと {n} 枚引けます',
      limitNote: 'このパックは1人 {n} 枚まで。何が出るかは運しだい！',
      lockedTitle: '引き終わりました！',
      lockedHint: 'このパックは1人 {n} 枚まで。もっと遊びたいなら、自分でパックを作って友だちにシェアしよう。',
      makeShort: '短縮リンクにする',
      deckNew: 'シャッフルして新しいリンクを作る',
      deckLinkHint: 'コピーボタンを押すとリンクができます',
      deckNote: '全員で1つの山札を引くので、出たカードはもう出ません。',
      deckLeft: '山札はあと {n} 枚',
      deckEmpty: '山札のカードが全部引かれました。もう一度遊ぶなら、作った人にシャッフルし直してもらうか、自分でパックを作ってね。',
      deckFail: 'サーバーにつながらず、カードは引かれていません。通信環境を確認して、もう一度開けてください。',
      shortCopied: '短縮リンクをコピーしました',
      shortFail: '短縮リンクを作れませんでした。少し待ってからもう一度試すか、ふつうのリンクを使ってください。',
      shortMissing: 'この短縮リンクのパックが見つかりません。リンクが途中で切れているか、半年間開かれずに削除された可能性があります。テンプレートのパックを表示しています。',
      iconCopied: '{v} をコピーしました',
      iconMissing: '{n} 枚目のアイコン「{v}」が見つからないので、絵文字を使います。',
      iconNone: '合うアイコンがありません。別の英単語で試してください。',
    },
  },
});
