import { defineToolI18n } from '../../i18n/tool';

/** The two-choice question, also used under the YouTuber 抽卡 result. */
export interface BoardStrings {
  aria: string;
  /** In place of the count, before answering. */
  unknown: string;
  /** Under each count. {date} */
  asOf: string;
  more: string;
  right: string;
  wrong: string;
  /** {name}: the channel with more subscribers */
  feedbackRight: string;
  feedbackWrong: string;
}

export interface Strings {
  dailyTitle: string;
  streakTitle: string;
  streakNote: string;
  startStreak: string;
  shareLabel: string;
  share: string;
  menu: string;
  source: string;
  approx: string;
  notice: string;
  /** {terms} is a link to YouTube's terms with the text `terms`. */
  api: string;
  terms: string;
  /** {link} is a link to the contact page with the text `contact`. */
  removal: string;
  contact: string;
  board: BoardStrings;
  client: {
    /** {date} */
    today: string;
    startDaily: string;
    /** {n} */
    resumeDaily: string;
    seeDaily: string;
    dailyNew: string;
    /** {n} */
    dailyDone: string;
    /** {n} */
    best: string;
    noBest: string;
    updating: string;
    updatingNote: string;
    loadError: string;
    broken: string;
    expired: string;
    /** {n} */
    friendGot: string;
    /** {date} {n} */
    toWin: string;
    /** {date} */
    toWinAll: string;
    /** {date} */
    toTie: string;
    startChallenge: string;
    /** {n} */
    already: string;
    compare: string;
    question: string;
    /** {i} */
    progress: string;
    /** {n} {best} */
    streak: string;
    next: string;
    finish: string;
    again: string;
    /** {n} */
    streakOver: string;
    newBest: string;
    /** {n} */
    streakAll: string;
    /** {date} */
    resultTitle: string;
    /** {n} */
    result: string;
    /** {me} {friend} */
    win: string;
    tie: string;
    lose: string;
    tomorrow: string;
    playToday: string;
    shareTitle: string;
    copied: string;
    copyFailed: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    dailyTitle: '每日 10 題',
    streakTitle: '連勝模式',
    streakNote: '答錯就結束，看你能連對幾題。',
    startStreak: '開始連勝',
    shareLabel: '要傳出去的內容',
    share: '把成績傳給朋友',
    menu: '回到開頭',
    source: '頻道名稱與訂閱數取自 YouTube Data API，{date} 更新，可能和 YouTube 現在顯示的不同。',
    approx: '訂閱數是 YouTube 公開的概略數字。',
    notice: '這是非官方的小遊戲，和 YouTube 及題目裡的頻道沒有合作關係。YouTube 是 Google LLC 的商標。',
    api: '本頁使用 YouTube API 服務，遊玩時也適用 {terms}。',
    terms: 'YouTube 服務條款',
    removal: '頻道經營者不想出現在題目裡，請到{link}告訴我們。',
    contact: '官網聯絡頁面',
    board: {
      aria: '選出訂閱比較多的頻道',
      unknown: '？',
      asOf: '{date} 的資料',
      more: '訂閱較多',
      right: '✓ 選對了',
      wrong: '× 選錯了',
      feedbackRight: '答對了，{name} 的訂閱比較多。',
      feedbackWrong: '答錯了，{name} 的訂閱比較多。',
    },
    client: {
      today: '今天是 {date}',
      startDaily: '開始今天的 10 題',
      resumeDaily: '從第 {n} 題繼續',
      seeDaily: '看今天的成績',
      dailyNew: '大家拿到的題目都一樣，只算第一次的答案。台灣時間 00:00 換題。',
      dailyDone: '今天答對 {n}／10，台灣時間 00:00 換新題目。',
      best: '最高連勝 {n} 題',
      noBest: '還沒有連勝紀錄',
      updating: '資料更新中',
      updatingNote: '新的題目還沒準備好，晚點再回來玩。',
      loadError: '題目沒有載入，檢查網路後再按一次。',
      broken: '這個挑戰連結不完整，請朋友重新複製一次。你可以先玩今天的 10 題。',
      expired: '這份挑戰已過期，改玩今天的 10 題',
      friendGot: '朋友答對 {n}／10',
      toWin: '題目是 {date}的 10 題，你要答對 {n} 題以上才會贏。',
      toWinAll: '題目是 {date}的 10 題，你要全對才會贏。',
      toTie: '題目是 {date}的 10 題，你要全對才能平手。',
      startChallenge: '開始答題',
      already: '這 10 題你答過了，當時答對 {n}／10。',
      compare: '看誰贏',
      question: '誰的訂閱比較多？',
      progress: '第 {i}／10 題',
      streak: '目前連勝 {n}・最高 {best}',
      next: '下一題',
      finish: '看成績',
      again: '再玩一次',
      streakOver: '連勝停在 {n} 題。',
      newBest: '這是你的新紀錄。',
      streakAll: '題目都答完了，你連對 {n} 題。',
      resultTitle: '{date}的 10 題',
      result: '答對 {n}／10',
      win: '你 {me} 分，朋友 {friend} 分，你贏了。',
      tie: '你 {me} 分，朋友也是 {friend} 分，平手。',
      lose: '你 {me} 分，朋友 {friend} 分，朋友贏了。',
      tomorrow: '下一份題目在台灣時間 00:00 換上。',
      playToday: '玩今天的 10 題',
      shareTitle: '誰的訂閱比較多？台灣 YouTuber 每日 10 題',
      copied: '已複製，貼給朋友',
      copyFailed: '沒有複製成功，請長按上面的文字自己複製。',
    },
  },
});
