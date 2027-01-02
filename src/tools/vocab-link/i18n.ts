import { defineToolI18n } from '../../i18n/tool';
import type { LineError } from './logic';

export interface Strings {
  /** Text of the link other tools show; a language without this tool shows no link. */
  entry: string;
  titleLabel: string;
  titlePlaceholder: string;
  listLabel: string;
  listPlaceholder: string;
  sample: string;
  clear: string;
  undo: string;
  previewEn: string;
  previewZh: string;
  make: string;
  ready: string;
  urlLabel: string;
  copyLink: string;
  share: string;
  tryIt: string;
  linkNote: string;
  qrAria: string;
  zoom: string;
  zoomTitle: string;
  close: string;
  qrLong: string;
  qrFailed: string;
  qrRetry: string;
  over: string;
  recordsTitle: string;
  recordsNote: string;
  how: string;
  noVoice: string;
  own: string;
  progressAria: string;
  speak: string;
  spellLabel: string;
  submit: string;
  giveUp: string;
  next: string;
  leave: string;
  nameLabel: string;
  namePlaceholder: string;
  copyReport: string;
  reportManual: string;
  reportNote: string;
  missedTitle: string;
  redo: string;
  brokenTitle: string;
  brokenText: string;
  brokenOwn: string;
  client: {
    sampleTitle: string;
    sampleWords: string;
    valid: string;
    skipped: string;
    bad: string;
    skippedList: string;
    preview: string;
    needMore: string;
    line: string;
    reasons: Record<LineError, string>;
    fix: string;
    fixAria: string;
    drop: string;
    dropAria: string;
    qrDone: string;
    shareText: string;
    shareTextPlain: string;
    shareFallback: string;
    copyFailed: string;
    untitled: string;
    count: string;
    start: string;
    restart: string;
    resume: string;
    progress: string;
    stages: [string, string];
    askMeaning: string;
    askSpelling: string;
    phrase: string;
    right: string;
    wrong: string;
    yours: string;
    answer: string;
    again: string;
    typeFirst: string;
    other: string;
    speakFailed: string;
    score: string;
    perfect: string;
    drillScore: string;
    drillPerfect: string;
    report: string;
    drillReport: string;
    missedLabel: string;
    drill: string;
    notStored: string;
    recordNew: string;
    recordOpen: string;
    recordDone: string;
    recordTime: string;
    recordResume: string;
    recordAgain: string;
    recordFirst: string;
    recordDrill: string;
    recordEdit: string;
    recordDelete: string;
    recordConfirm: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    entry: '貼上這週單字，傳給學生練 →',
    titleLabel: '標題（選填）',
    titlePlaceholder: '例如：第 3 課單字',
    listLabel: '單字表（一行一組，英文和中文）',
    listPlaceholder: 'apple 蘋果\nbook - 書本\ngive up, 放棄',
    sample: '填入範例',
    clear: '清空',
    undo: '復原',
    previewEn: '英文',
    previewZh: '中文',
    make: '產生練習連結',
    ready: '連結做好了',
    urlLabel: '練習連結',
    copyLink: '複製連結',
    share: '分享',
    tryIt: '自己先練一次',
    linkNote: '單字就在連結裡，拿到連結的人都看得到，請勿填入個資。',
    qrAria: '練習連結的 QR Code',
    zoom: '放大檢視',
    zoomTitle: '用手機相機掃描',
    close: '關閉',
    qrLong: '單字太多，QR Code 過密難掃，請直接傳連結或拆成兩份',
    qrFailed: 'QR Code 沒有產生成功，連結仍然可以用。',
    qrRetry: '重試',
    over: '超過連結長度上限，請拆成兩份',
    recordsTitle: '這台裝置的紀錄',
    recordsNote: '只留最近 10 份。換瀏覽器或清除資料後會消失，請另外保留連結。',
    how: '先選中文意思，再看中文拼英文。答錯的字會再回來，直到全部拼對。',
    noVoice: '這個瀏覽器不能唸英文。想聽發音，請改用 Chrome 或 Safari 開啟。',
    own: '我也要做一份',
    progressAria: '練習進度',
    speak: '唸出英文',
    spellLabel: '拼出英文',
    submit: '送出',
    giveUp: '想不起來，看答案',
    next: '下一題',
    leave: '離開練習',
    nameLabel: '你的名字或座號（選填，只會放進回報）',
    namePlaceholder: '例如：12 號',
    copyReport: '複製回報貼回 LINE',
    reportManual: '沒有複製成功，請長按下面的文字全選後複製',
    reportNote: '此為自主練習回報，非正式考試紀錄',
    missedTitle: '錯字清單',
    redo: '重練這整份',
    brokenTitle: '這個連結打不開',
    brokenText: '連結可能沒有複製完整，或裡面的單字不到 4 組。請對方再傳一次完整的連結。',
    brokenOwn: '我也要自己做一份',
    client: {
      sampleTitle: '第 3 課單字',
      sampleWords:
        'environment\t環境\nresponsible\t負責任的\ngive up\t放棄\ndiscover\t發現\nlook forward to\t期待\ncomfortable\t舒服的\nknowledge\t知識\nimprove\t改善',
      valid: '有效 {n} 組',
      skipped: '略過重複 {n} 組',
      bad: '{n} 行無法辨識',
      skippedList: '重複，只留第一筆：{words}',
      preview: '預覽 {n} 組',
      needMore: '至少要 4 組單字，還差 {n} 組',
      line: '第 {n} 行',
      reasons: {
        'no-zh': '沒有中文',
        'no-en': '沒有英文',
        unclear: '分不出英文和中文',
        long: '太長，一邊最多 100 個字元',
      },
      fix: '修改',
      fixAria: '修改第 {n} 行',
      drop: '刪除',
      dropAria: '刪除第 {n} 行',
      qrDone: '掃描就能開始練。',
      shareText: '「{title}」共 {n} 個單字，點開就能練',
      shareTextPlain: '{n} 個英文單字，點開就能練',
      shareFallback: '這個瀏覽器不能直接分享，連結已經複製，貼到 LINE 就可以。',
      copyFailed: '沒有複製成功，請長按上面的連結全選後複製。',
      untitled: '單字練習',
      count: '共 {n} 字',
      start: '開始練習',
      restart: '重新開始',
      resume: '繼續上次進度（已完成 {x} / {n} 字）',
      progress: '已完成 {x} / {n} 字',
      stages: ['第一階段：選中文', '第二階段：拼英文'],
      askMeaning: '選出正確的中文',
      askSpelling: '看中文，拼出英文',
      phrase: '片語，共 {n} 個字',
      right: '答對了！',
      wrong: '答錯了',
      yours: '你的答案',
      answer: '正解',
      again: '這個字等一下會再出現。',
      typeFirst: '先輸入英文再送出。',
      other: '{word} 也是這個意思，但這題要的是另一個字：{first} 開頭，共 {n} 個字母。',
      speakFailed: '這次沒有唸出來，請再按一次。',
      score: '第一次就答對 {x} / {n} 字',
      perfect: '全部一次答對！',
      drillScore: '錯字練完了，第一次就答對 {x} / {n} 字',
      drillPerfect: '這次全部一次答對！',
      report: '完成 {n}/{n} 字（一次答對 {x} 字）',
      drillReport: '只練錯字：完成 {n}/{n} 字（一次答對 {x} 字）',
      missedLabel: '錯字：',
      drill: '只練錯的這 {n} 個字',
      notStored: '這個瀏覽器不讓網頁保存資料，離開後紀錄會消失，請保留連結。',
      recordNew: '還沒練過',
      recordOpen: '練到一半，已完成 {x} / {n} 字',
      recordDone: '上次一次答對 {x} / {n} 字',
      recordTime: '{time} 練習',
      recordResume: '繼續練習',
      recordAgain: '再練一次',
      recordFirst: '開始練習',
      recordDrill: '只練錯字（{n}）',
      recordEdit: '編輯／重新分享',
      recordDelete: '刪除',
      recordConfirm: '再按一次刪除',
    },
  },
});
