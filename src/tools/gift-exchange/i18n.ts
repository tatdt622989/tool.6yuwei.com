import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';
import type { Mode, Occasion } from './logic';

export interface Strings {
  namesLabel: string;
  namesPlaceholder: string;
  sample: string;
  occasionLabel: string;
  modeLabel: string;
  modes: Record<Mode, { title: string; desc: string }>;
  excludeSummary: string;
  excludeHint: string;
  excludeFirst: string;
  excludeSecond: string;
  excludeAdd: string;
  detailsSummary: string;
  detailsHint: string;
  titleLabel: string;
  titlePlaceholder: string;
  budgetLabel: string;
  budgetPlaceholder: string;
  dateLabel: string;
  noteLabel: string;
  notePlaceholder: string;
  start: string;
  privacyNote: string;
  linksHeading: string;
  linksNote: string;
  copyAll: string;
  copyAllHint: string;
  copyOne: string;
  share: string;
  organizerSummary: string;
  organizerHint: string;
  copyResults: string;
  handoffLead: string;
  handoffNote: string;
  boardAria: string;
  revealedHeading: string;
  tapToOpen: string;
  scratchHint: string;
  revealAll: string;
  canvasAria: string;
  makeOwn: string;
  /** Shown to a guest after they open their link: invites them to run a draw for another group. */
  hostHeading: string;
  hostText: string;
  tellGroup: string;
  moreParty: string;
  doneHeading: string;
  client: {
    /** Occasions people in this language hold an exchange for. `title` becomes the event name. */
    occasions: Partial<Record<Occasion, { label: string; title: string }>>;
    occasionHint: string;
    sampleNames: string[];
    count: PluralForms;
    errorFew: string;
    errorMany: string;
    errorLong: string;
    errorDuplicate: string;
    errorImpossible: string;
    invalidLink: string;
    excludeNeedTwo: string;
    pairLabel: string;
    removePair: string;
    linksProgress: string;
    inviteMessage: string;
    /** Used instead when the event has a name. */
    inviteMessageTitled: string;
    copyAllLine: string;
    shareTitle: string;
    /** A guest passes the tool itself on to another group; {url} is the tool page. */
    tellMessage: string;
    /** The chat app most people in this language use, offered as a one-tap button beside each invite. */
    chat: 'line' | 'whatsapp';
    defaultTitle: string;
    progress: string;
    handoffGo: string;
    skip: string;
    pickLead: string;
    boxAria: string;
    giveTitle: string;
    getTitle: string;
    getMessage: string;
    nextPass: string;
    lastPass: string;
    nextStage: string;
    lastStage: string;
    rowGive: string;
    rowGet: string;
    donePass: string;
    doneStage: string;
    resultsReveal: string;
    resultsAll: string;
    redraw: string;
    redrawArm: string;
    inviteHello: string;
    inviteWarn: string;
    budgetFact: string;
    dateFact: string;
    noteFact: string;
    revealed: string;
    scratchHere: string;
    fullscreen: string;
    exitFullscreen: string;
    soundOn: string;
    soundOff: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    namesLabel: '參加名單',
    namesPlaceholder: '一行一個名字，例如：\n小明\n小美\n阿傑\n雅婷',
    sample: '填入範例',
    occasionLabel: '這次是什麼場合？（選填）',
    modeLabel: '怎麼抽',
    modes: {
      link: { title: '傳連結各自抽', desc: '每人一條專屬連結，刮開才知道要送給誰。還沒見面也能抽。' },
      pass: { title: '手機輪流抽', desc: '大家在現場，手機傳一圈。每人只看到自己抽到誰。' },
      stage: { title: '大螢幕公開抽', desc: '聚會當場交換禮物。投影或圍著看，一個一個揭曉。' },
    },
    excludeSummary: '有人不想抽到彼此？（選填）',
    excludeHint: '情侶、夫妻或家人可以設成不互抽，兩個人就不會抽到對方。',
    excludeFirst: '第一個人',
    excludeSecond: '第二個人',
    excludeAdd: '設為不互抽',
    detailsSummary: '加上活動資訊（選填）',
    detailsHint: '大家看到結果時，也會看到這些資訊。',
    titleLabel: '活動名稱',
    titlePlaceholder: '公司聖誕交換禮物',
    budgetLabel: '預算',
    budgetPlaceholder: '500 元以內',
    dateLabel: '交換日期',
    noteLabel: '備註',
    notePlaceholder: '當天請包好帶到公司',
    start: '開始抽籤',
    privacyNote: '不用註冊。名單和結果只存在這台裝置與連結裡，不會傳到本站伺服器。',
    linksHeading: '連結準備好了',
    linksNote: '每個人的連結都不一樣，請傳給本人。畫面不會顯示誰抽到誰，主辦人也能一起抽。',
    copyAll: '複製全部連結',
    copyAllHint: '貼到群組最省事，但點到別人的連結就會看到別人的結果。',
    copyOne: '複製邀請',
    share: '分享',
    organizerSummary: '主辦人沒參加？查看全部結果',
    organizerHint: '打開就會看到所有人的結果。如果你也要抽，請不要打開。',
    copyResults: '複製結果',
    handoffLead: '請把手機交給',
    handoffNote: '其他人先別看畫面，才不會破壞驚喜。',
    boardAria: '選一個禮物盒',
    revealedHeading: '已揭曉',
    tapToOpen: '點一下拆開',
    scratchHint: '用手指或滑鼠刮開塗層',
    revealAll: '全部刮開',
    canvasAria: '刮開塗層就能看到結果，用手指或滑鼠刮開，也可以按「全部刮開」',
    makeOwn: '我也要辦一場',
    hostHeading: '還有別的團要交換禮物嗎？',
    hostText: '公司、家人、朋友各辦一場都行：輸入名單，每個人拿到自己的專屬連結，誰抽到誰只有自己知道。免費、不用註冊。',
    tellGroup: '傳給其他群組',
    moreParty: '派對還可以用',
    doneHeading: '全部抽完了',
    client: {
      occasions: {
        newyear: { label: '跨年', title: '跨年交換禮物' },
        office: { label: '尾牙、春酒', title: '公司交換禮物' },
        lunar: { label: '過年', title: '過年交換禮物' },
        valentine: { label: '情人節', title: '情人節交換禮物' },
        christmas: { label: '聖誕節', title: '聖誕交換禮物' },
      },
      occasionHint: '大家會看到活動名稱「{title}」。要改名稱，或加上預算和日期，請打開「加上活動資訊」。',
      sampleNames: ['小明', '小美', '阿傑', '雅婷', '志豪', '怡君'],
      count: { other: '{n} 人' },
      errorFew: '至少要 {min} 個人才能抽籤。',
      errorMany: '最多 {max} 人，目前有 {n} 人。',
      errorLong: '名字太長：{names}。最多 {max} 個字元，請縮短；如果寫了好幾個人，請一行寫一個。',
      errorDuplicate: '「{names}」重複了，請改成不同的名字，例如加上姓氏。',
      errorImpossible: '「不互抽」設太多組，沒辦法讓每個人都抽到對象。請移除幾組再試一次。',
      invalidLink: '這條抽籤連結不完整，請主辦人重新傳一次。',
      excludeNeedTwo: '請選兩個不同的人。',
      pairLabel: '{a} 和 {b}',
      removePair: '移除 {pair}',
      linksProgress: '已傳給 {done} / {total} 人',
      inviteMessage: '{name}，交換禮物抽籤來了！這是你的專屬連結，刮開就知道要送給誰，不要給別人看喔：\n{url}',
      inviteMessageTitled: '{name}，「{title}」抽籤來了！這是你的專屬連結，刮開就知道要送給誰，不要給別人看喔：\n{url}',
      copyAllLine: '{name}：{url}',
      shareTitle: '交換禮物抽籤',
      tellMessage: '交換禮物抽籤可以用這個：輸入名單，每個人拿到自己的專屬連結，誰抽到誰只有自己知道，免費、不用註冊\n{url}',
      chat: 'line',
      defaultTitle: '交換禮物抽籤',
      progress: '第 {current} / {total} 位',
      handoffGo: '我是 {name}，開始抽',
      skip: '{name} 不在，先跳過',
      pickLead: '{name}，選一個禮物盒',
      boxAria: '禮物盒 {n}',
      giveTitle: '{name}，你要送禮物給',
      getTitle: '{name} 拿到',
      getMessage: '{target}\n準備的禮物',
      nextPass: '記住了，換下一位',
      lastPass: '記住了，結束抽籤',
      nextStage: '下一位',
      lastStage: '看全部結果',
      rowGive: '{from} 送給 {to}',
      rowGet: '{from} 拿到 {to} 的禮物',
      donePass: '大家都知道要送給誰了。想保留驚喜，就等交換那天再公布。',
      doneStage: '每個人都拿到禮物了，沒有人抽到自己。',
      resultsReveal: '公布全部結果',
      resultsAll: '全部結果',
      redraw: '重新抽籤',
      redrawArm: '再按一次確認，這次結果會作廢',
      inviteHello: '{name}，你的交換禮物籤來了',
      inviteWarn: '這是 {name} 的專屬連結。如果你不是 {name}，請先別拆，才不會破壞驚喜。',
      budgetFact: '預算',
      dateFact: '交換日期',
      noteFact: '備註',
      revealed: '揭曉：{text}',
      scratchHere: '刮開這裡',
      fullscreen: '全螢幕',
      exitFullscreen: '離開全螢幕',
      soundOn: '開啟音效',
      soundOff: '關閉音效',
    },
  },
  en: {
    namesLabel: 'Participants',
    namesPlaceholder: 'One name per line, for example:\nAlex\nSam\nJordan\nTaylor',
    sample: 'Use sample names',
    occasionLabel: 'What’s the occasion? (optional)',
    modeLabel: 'How do you want to draw?',
    modes: {
      link: { title: 'Send private links', desc: 'Everyone gets their own link and scratches it to see who they’re buying for. No need to meet first.' },
      pass: { title: 'Pass the phone', desc: 'Everyone is in the room. Hand the phone around, and each person sees only their own match.' },
      stage: { title: 'Reveal on the big screen', desc: 'For swapping gifts on the spot. Project it or gather round and reveal one by one.' },
    },
    excludeSummary: 'Anyone who shouldn’t draw each other? (optional)',
    excludeHint: 'Keep couples or family members apart, so neither one draws the other.',
    excludeFirst: 'First person',
    excludeSecond: 'Second person',
    excludeAdd: 'Keep apart',
    detailsSummary: 'Add event details (optional)',
    detailsHint: 'Everyone sees these details along with their result.',
    titleLabel: 'Event name',
    titlePlaceholder: 'Office Secret Santa',
    budgetLabel: 'Budget',
    budgetPlaceholder: 'Up to $25',
    dateLabel: 'Exchange date',
    noteLabel: 'Note',
    notePlaceholder: 'Bring your gift wrapped',
    start: 'Start the draw',
    privacyNote: 'No sign-up. Names and results stay on this device and inside the links, and never reach our server.',
    linksHeading: 'Your links are ready',
    linksNote: 'Each person has a different link, so send it to them directly. This screen never shows who drew whom, so the organizer can play too.',
    copyAll: 'Copy all links',
    copyAllHint: 'Pasting them in a group chat is easiest, but opening someone else’s link shows their result.',
    copyOne: 'Copy invite',
    share: 'Share',
    organizerSummary: 'Not playing? See all results',
    organizerHint: 'This shows everyone’s result. If you’re in the draw too, leave it closed.',
    copyResults: 'Copy results',
    handoffLead: 'Hand the phone to',
    handoffNote: 'Everyone else, look away so the surprise holds.',
    boardAria: 'Pick a gift box',
    revealedHeading: 'Revealed so far',
    tapToOpen: 'Tap to unwrap',
    scratchHint: 'Scratch the layer with your finger or mouse',
    revealAll: 'Reveal all',
    canvasAria: 'Scratch-off layer hiding your result. Scratch it with your finger or mouse, or use “Reveal all”.',
    makeOwn: 'Start your own draw',
    hostHeading: 'Another group doing a gift exchange?',
    hostText: 'Work, family, friends: type the names and everyone gets a private link, so only they see who they’re buying for. Free, no sign-up.',
    tellGroup: 'Send to another group',
    moreParty: 'More for your party',
    doneHeading: 'That’s everyone!',
    client: {
      occasions: {
        newyear: { label: 'New Year', title: 'New Year gift exchange' },
        office: { label: 'Office party', title: 'Office gift exchange' },
        lunar: { label: 'Lunar New Year', title: 'Lunar New Year gifts' },
        valentine: { label: 'Valentine’s Day', title: 'Valentine’s gift exchange' },
        christmas: { label: 'Christmas', title: 'Christmas gift exchange' },
      },
      occasionHint: 'Everyone will see the event name “{title}”. To change it, or to add a budget and date, open “Add event details”.',
      sampleNames: ['Alex', 'Sam', 'Jordan', 'Taylor', 'Morgan', 'Riley'],
      count: { one: '{n} person', other: '{n} people' },
      errorFew: 'You need at least {min} people for a draw.',
      errorMany: 'The limit is {max} people, and you have {n}.',
      errorLong: 'Too long: {names}. A name can have up to {max} characters. Shorten it, or if it’s several people, put one on each line.',
      errorDuplicate: '“{names}” appears more than once. Use different names, for example by adding a last name.',
      errorImpossible: 'Too many people are kept apart, so not everyone can get a match. Remove a few pairs and try again.',
      invalidLink: 'This draw link is incomplete. Ask the organizer to send it again.',
      excludeNeedTwo: 'Choose two different people.',
      pairLabel: '{a} and {b}',
      removePair: 'Remove {pair}',
      linksProgress: 'Sent to {done} of {total}',
      inviteMessage: '{name}, it’s time for our gift exchange! This link is just for you. Scratch it to see who you’re buying for, and keep it secret:\n{url}',
      inviteMessageTitled: '{name}, it’s time to draw for “{title}”! This link is just for you. Scratch it to see who you’re buying for, and keep it secret:\n{url}',
      copyAllLine: '{name}: {url}',
      shareTitle: 'Secret Santa draw',
      tellMessage: 'For your Secret Santa draw: type the names and everyone gets a private link, so only they see who they’re buying for. Free, no sign-up.\n{url}',
      chat: 'whatsapp',
      defaultTitle: 'Secret Santa draw',
      progress: 'Person {current} of {total}',
      handoffGo: 'I’m {name}, let’s draw',
      skip: '{name} isn’t here, skip for now',
      pickLead: '{name}, pick a gift box',
      boxAria: 'Gift box {n}',
      giveTitle: '{name}, you’re buying for',
      getTitle: '{name} gets',
      getMessage: 'the gift from\n{target}',
      nextPass: 'Got it, next person',
      lastPass: 'Got it, finish the draw',
      nextStage: 'Next person',
      lastStage: 'See all results',
      rowGive: '{from} buys for {to}',
      rowGet: '{from} gets the gift from {to}',
      donePass: 'Everyone knows who they’re buying for. To keep the surprise, save the full list for exchange day.',
      doneStage: 'Everyone has a gift, and nobody drew themselves.',
      resultsReveal: 'Reveal all results',
      resultsAll: 'All results',
      redraw: 'Draw again',
      redrawArm: 'Press again to confirm. These results will be void',
      inviteHello: '{name}, your gift exchange draw is here',
      inviteWarn: 'This link is just for {name}. If you’re not {name}, please don’t open it and spoil the surprise.',
      budgetFact: 'Budget',
      dateFact: 'Exchange date',
      noteFact: 'Note',
      revealed: 'Revealed: {text}',
      scratchHere: 'Scratch here',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      soundOn: 'Turn sound on',
      soundOff: 'Turn sound off',
    },
  },
  ja: {
    namesLabel: '参加者',
    namesPlaceholder: '1 行に 1 人ずつ入力してください。例：\nたろう\nはなこ\nけんた\nゆい',
    sample: 'サンプルを入れる',
    occasionLabel: 'どんな集まりですか？（任意）',
    modeLabel: 'くじの引き方',
    modes: {
      link: { title: 'リンクを送って各自で引く', desc: '一人ずつ専用リンクを送ります。削ると贈る相手がわかります。集まる前でも使えます。' },
      pass: { title: 'スマホを回して引く', desc: 'みんなが同じ場所にいるときに。スマホを順に回し、自分の結果だけを確認します。' },
      stage: { title: '大画面でみんなで引く', desc: 'その場でプレゼントを交換するときに。画面を囲んで一人ずつ発表します。' },
    },
    excludeSummary: 'お互いに当たらないようにしたい人はいますか？（任意）',
    excludeHint: 'カップルや家族を指定すると、その 2 人はお互いに当たりません。',
    excludeFirst: '1 人目',
    excludeSecond: '2 人目',
    excludeAdd: '当たらないようにする',
    detailsSummary: 'イベント情報を追加（任意）',
    detailsHint: '結果と一緒に全員に表示されます。',
    titleLabel: 'イベント名',
    titlePlaceholder: 'クリスマス会のプレゼント交換',
    budgetLabel: '予算',
    budgetPlaceholder: '1,000 円まで',
    dateLabel: '交換日',
    noteLabel: 'メモ',
    notePlaceholder: '当日はラッピングして持ってきてください',
    start: 'くじを始める',
    privacyNote: '登録は不要です。名前と結果はこの端末とリンクの中だけにあり、当サイトのサーバーには送信されません。',
    linksHeading: 'リンクができました',
    linksNote: 'リンクは一人ずつ異なるので、本人に送ってください。誰が誰に当たったかはこの画面に表示されないため、幹事も一緒に参加できます。',
    copyAll: 'すべてのリンクをコピー',
    copyAllHint: 'グループに貼るのが手軽ですが、他の人のリンクを開くとその人の結果が見えてしまいます。',
    copyOne: '招待をコピー',
    share: '共有',
    organizerSummary: '幹事は参加しない場合：全員の結果を見る',
    organizerHint: '開くと全員の結果が表示されます。自分も参加する場合は開かないでください。',
    copyResults: '結果をコピー',
    handoffLead: 'この人にスマホを渡してください',
    handoffNote: '他の人は画面を見ないでくださいね。',
    boardAria: 'プレゼントを選ぶ',
    revealedHeading: '発表済み',
    tapToOpen: 'タップして開ける',
    scratchHint: '指やマウスで削ってください',
    revealAll: '全部削る',
    canvasAria: '結果を隠すスクラッチ部分。指やマウスで削るか、「全部削る」ボタンを押してください',
    makeOwn: '自分もくじを作る',
    hostHeading: 'ほかのグループでもプレゼント交換をしますか？',
    hostText: '職場、家族、友だち、グループごとに作れます。名前を入れるだけで一人ひとりに専用リンクができ、誰に贈るかは本人にしかわかりません。無料・登録不要です。',
    tellGroup: 'ほかのグループに送る',
    moreParty: 'パーティーで使えるツール',
    doneHeading: '全員引き終わりました',
    client: {
      occasions: {
        newyear: { label: '新年会', title: '新年会のプレゼント交換' },
        valentine: { label: 'バレンタイン', title: 'バレンタインのプレゼント交換' },
        office: { label: '忘年会・職場', title: '職場のプレゼント交換' },
        christmas: { label: 'クリスマス', title: 'クリスマスのプレゼント交換' },
      },
      occasionHint: 'イベント名「{title}」が全員に表示されます。名前の変更や、予算と日付の追加は「イベント情報を追加」からできます。',
      sampleNames: ['たろう', 'はなこ', 'けんた', 'ゆい', 'そうた', 'みさき'],
      count: { other: '{n} 人' },
      errorFew: 'くじには {min} 人以上必要です。',
      errorMany: '上限は {max} 人です。現在 {n} 人います。',
      errorLong: '名前が長すぎます：{names}。{max} 文字以内に短くしてください。複数人の場合は、1 行に 1 人ずつ入力してください。',
      errorDuplicate: '「{names}」が重複しています。名字を付けるなどして区別してください。',
      errorImpossible: '「当たらない組み合わせ」が多すぎて、全員に相手を割り当てられません。いくつか削除してください。',
      invalidLink: 'このリンクは不完全です。幹事にもう一度送ってもらってください。',
      excludeNeedTwo: '異なる 2 人を選んでください。',
      pairLabel: '{a} と {b}',
      removePair: '{pair} を削除',
      linksProgress: '{total} 人中 {done} 人に送信済み',
      inviteMessage: '{name}さん、プレゼント交換のくじです。あなた専用のリンクなので、他の人には見せないでくださいね。削ると贈る相手がわかります。\n{url}',
      inviteMessageTitled: '{name}さん、「{title}」のくじです。あなた専用のリンクなので、他の人には見せないでくださいね。削ると贈る相手がわかります。\n{url}',
      copyAllLine: '{name}：{url}',
      shareTitle: 'プレゼント交換くじ引き',
      tellMessage: 'プレゼント交換のくじ引きならこれが便利です。名前を入れると一人ひとりに専用リンクができ、誰に贈るかは本人にしかわかりません。無料・登録不要。\n{url}',
      chat: 'line',
      defaultTitle: 'プレゼント交換くじ引き',
      progress: '{total} 人中 {current} 人目',
      handoffGo: '{name}です、くじを引く',
      skip: '{name}さんは不在なので後にする',
      pickLead: '{name}さん、プレゼントを選んでください',
      boxAria: 'プレゼント {n}',
      giveTitle: '{name}さんがプレゼントを贈る相手は',
      getTitle: '{name}さんが受け取るのは',
      getMessage: '{target}さんの\nプレゼント',
      nextPass: '覚えた、次の人へ',
      lastPass: '覚えた、くじを終える',
      nextStage: '次の人へ',
      lastStage: '全員の結果を見る',
      rowGive: '{from} → {to}',
      rowGet: '{from} は {to} のプレゼントを受け取る',
      donePass: '全員が贈る相手を確認しました。お楽しみのために、全員の結果は交換の日まで取っておきましょう。',
      doneStage: '全員にプレゼントが行き渡りました。自分のプレゼントに当たった人はいません。',
      resultsReveal: '全員の結果を発表する',
      resultsAll: '全員の結果',
      redraw: 'くじを引き直す',
      redrawArm: 'もう一度押すと確定します。今回の結果は無効になります',
      inviteHello: '{name}さん、プレゼント交換のくじが届きました',
      inviteWarn: 'これは{name}さん専用のリンクです。ご本人でなければ、開けないでください。',
      budgetFact: '予算',
      dateFact: '交換日',
      noteFact: 'メモ',
      revealed: '結果：{text}',
      scratchHere: 'ここを削ってね',
      fullscreen: '全画面',
      exitFullscreen: '全画面を終了',
      soundOn: '効果音をオン',
      soundOff: '効果音をオフ',
    },
  },
  es: {
    namesLabel: 'Participantes',
    namesPlaceholder: 'Un nombre por línea, por ejemplo:\nAna\nLuis\nSofía\nDiego',
    sample: 'Usar nombres de ejemplo',
    occasionLabel: '¿Para qué ocasión es? (opcional)',
    modeLabel: '¿Cómo quieren hacer el sorteo?',
    modes: {
      link: { title: 'Enviar enlaces privados', desc: 'Cada quien recibe su propio enlace y lo raspa para ver a quién le regala. No hace falta reunirse antes.' },
      pass: { title: 'Pasar el celular', desc: 'Todos están en el mismo lugar. Pasen el celular y cada quien ve solo a quién le tocó.' },
      stage: { title: 'Revelar en pantalla grande', desc: 'Para el día del intercambio. Proyéctalo o reúnanse alrededor y revelen uno por uno.' },
    },
    excludeSummary: '¿Hay quienes no deban tocarse entre sí? (opcional)',
    excludeHint: 'Separa a parejas o familiares para que a ninguno de los dos le toque el otro.',
    excludeFirst: 'Primera persona',
    excludeSecond: 'Segunda persona',
    excludeAdd: 'Separar',
    detailsSummary: 'Agregar detalles del evento (opcional)',
    detailsHint: 'Todos verán estos detalles junto con su resultado.',
    titleLabel: 'Nombre del evento',
    titlePlaceholder: 'Amigo secreto de la oficina',
    budgetLabel: 'Presupuesto',
    budgetPlaceholder: 'Ej.: hasta $300',
    dateLabel: 'Fecha del intercambio',
    noteLabel: 'Nota',
    notePlaceholder: 'Trae tu regalo envuelto',
    start: 'Hacer el sorteo',
    privacyNote: 'Sin registro. Los nombres y los resultados se quedan en este dispositivo y dentro de los enlaces; nunca llegan a nuestro servidor.',
    linksHeading: 'Tus enlaces están listos',
    linksNote: 'Cada persona tiene un enlace diferente, así que mándaselo directamente. Esta pantalla nunca muestra a quién le tocó quién, así que quien organiza también puede participar.',
    copyAll: 'Copiar todos los enlaces',
    copyAllHint: 'Lo más fácil es pegarlos en el grupo, pero quien abra el enlace de otra persona verá su resultado.',
    copyOne: 'Copiar invitación',
    share: 'Compartir',
    organizerSummary: '¿No participas? Ver todos los resultados',
    organizerHint: 'Aquí se ven los resultados de todos. Si tú también participas, no lo abras.',
    copyResults: 'Copiar resultados',
    handoffLead: 'Pásale el celular a',
    handoffNote: 'Los demás, no vean la pantalla para no arruinar la sorpresa.',
    boardAria: 'Elige una caja de regalo',
    revealedHeading: 'Revelados hasta ahora',
    tapToOpen: 'Toca para abrir',
    scratchHint: 'Raspa la capa con el dedo o el mouse',
    revealAll: 'Raspar todo',
    canvasAria: 'Capa para raspar que oculta tu resultado. Ráspala con el dedo o el mouse, o usa “Raspar todo”.',
    makeOwn: 'Organizar mi propio sorteo',
    hostHeading: '¿Otro grupo va a hacer intercambio de regalos?',
    hostText: 'Oficina, familia, amigos: escribe los nombres y cada quien recibe su enlace privado, así solo esa persona sabe a quién le regala. Gratis y sin registro.',
    tellGroup: 'Enviar a otro grupo',
    moreParty: 'Más para tu fiesta',
    doneHeading: '¡Listo, ya están todos!',
    client: {
      occasions: {
        newyear: { label: 'Fin de año', title: 'Intercambio de fin de año' },
        office: { label: 'Oficina', title: 'Intercambio de la oficina' },
        valentine: { label: '14 de febrero', title: 'Intercambio 14 de febrero' },
        friendship: { label: 'Amor y Amistad', title: 'Amigo secreto Amor y Amistad' },
        christmas: { label: 'Navidad', title: 'Intercambio de Navidad' },
      },
      occasionHint: 'Todos verán el nombre del evento “{title}”. Para cambiarlo, o agregar presupuesto y fecha, abre “Agregar detalles del evento”.',
      sampleNames: ['Ana', 'Luis', 'Sofía', 'Diego', 'Valeria', 'Carlos'],
      count: { one: '{n} persona', other: '{n} personas' },
      errorFew: 'Se necesitan al menos {min} personas para el sorteo.',
      errorMany: 'El límite es de {max} personas y hay {n}.',
      errorLong: 'Nombre demasiado largo: {names}. El máximo es de {max} caracteres. Acórtalo o, si son varias personas, escribe una por línea.',
      errorDuplicate: '“{names}” aparece más de una vez. Usa nombres diferentes, por ejemplo agregando el apellido.',
      errorImpossible: 'Hay demasiadas personas separadas y no a todos les puede tocar alguien. Quita algunas parejas e inténtalo de nuevo.',
      invalidLink: 'Este enlace del sorteo está incompleto. Pídele a quien organiza que te lo mande otra vez.',
      excludeNeedTwo: 'Elige dos personas diferentes.',
      pairLabel: '{a} y {b}',
      removePair: 'Quitar {pair}',
      linksProgress: 'Enviado a {done} de {total}',
      inviteMessage: '¡{name}, llegó el sorteo del intercambio de regalos! Este enlace es solo para ti. Ráspalo para ver a quién le regalas, y no se lo enseñes a nadie:\n{url}',
      inviteMessageTitled: '¡{name}, llegó el sorteo de “{title}”! Este enlace es solo para ti. Ráspalo para ver a quién le regalas, y no se lo enseñes a nadie:\n{url}',
      copyAllLine: '{name}: {url}',
      shareTitle: 'Sorteo de amigo secreto',
      tellMessage: 'Para el sorteo de amigo secreto: escribes los nombres y cada quien recibe su enlace privado, así solo esa persona sabe a quién le regala. Gratis y sin registro.\n{url}',
      chat: 'whatsapp',
      defaultTitle: 'Sorteo de amigo secreto',
      progress: 'Persona {current} de {total}',
      handoffGo: 'Soy {name}, a sortear',
      skip: '{name} no está, saltar por ahora',
      pickLead: '{name}, elige una caja de regalo',
      boxAria: 'Caja de regalo {n}',
      giveTitle: '{name}, le regalas a',
      getTitle: '{name} recibe',
      getMessage: 'el regalo de\n{target}',
      nextPass: 'Listo, siguiente persona',
      lastPass: 'Listo, terminar el sorteo',
      nextStage: 'Siguiente persona',
      lastStage: 'Ver todos los resultados',
      rowGive: '{from} le regala a {to}',
      rowGet: '{from} recibe el regalo de {to}',
      donePass: 'Todos saben a quién le regalan. Para mantener la sorpresa, guarden la lista completa para el día del intercambio.',
      doneStage: 'Todos tienen regalo y a nadie le tocó el suyo.',
      resultsReveal: 'Revelar todos los resultados',
      resultsAll: 'Todos los resultados',
      redraw: 'Sortear de nuevo',
      redrawArm: 'Presiona otra vez para confirmar. Estos resultados dejarán de valer',
      inviteHello: '{name}, aquí está tu sorteo del intercambio',
      inviteWarn: 'Este enlace es solo para {name}. Si no eres {name}, no lo abras para no arruinar la sorpresa.',
      budgetFact: 'Presupuesto',
      dateFact: 'Fecha del intercambio',
      noteFact: 'Nota',
      revealed: 'Revelado: {text}',
      scratchHere: 'Raspa aquí',
      fullscreen: 'Pantalla completa',
      exitFullscreen: 'Salir de pantalla completa',
      soundOn: 'Activar sonido',
      soundOff: 'Desactivar sonido',
    },
  },
});
