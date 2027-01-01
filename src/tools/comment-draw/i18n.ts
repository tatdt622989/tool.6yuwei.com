import { defineToolI18n } from '../../i18n/tool';
import type { AnnouncementText, StatusText } from './logic';

export interface Strings {
  guideHeading: string;
  /** Step name, what to do. */
  guide: [string, string][];
  exampleLabel: string;
  example: string;
  useExample: string;
  pasteStep: string;
  pasteLabel: string;
  pastePlaceholder: string;
  pasteHint: string;
  add: string;
  clear: string;
  clearAsk: string;
  clearYes: string;
  cancel: string;
  rulesStep: string;
  onePerPerson: string;
  keywordLabel: string;
  keywordPlaceholder: string;
  tagsLabel: string;
  tagsHint: string;
  tagsFacebook: string;
  tagsFacebookLink: string;
  excludeLabel: string;
  excludePlaceholder: string;
  rulesHint: string;
  locked: string;
  listAria: string;
  filterAria: string;
  filterAll: string;
  filterPool: string;
  filterOut: string;
  searchLabel: string;
  csvButton: string;
  drawStep: string;
  titleLabel: string;
  titlePlaceholder: string;
  prizeLabel: string;
  prizePlaceholder: string;
  winnersLabel: string;
  backupsLabel: string;
  draw: string;
  winnersHeading: string;
  backupsHeading: string;
  again: string;
  againAsk: string;
  againYes: string;
  shareStep: string;
  shareBlocked: string;
  announcementLabel: string;
  copyAll: string;
  copyText: string;
  copyLink: string;
  openCheck: string;
  linkHint: string;
  keepHint: string;
  checkHeading: string;
  checkLabel: string;
  checkPlaceholder: string;
  checkHint: string;
  checkButton: string;
  checkBroken: string;
  disclaimer: string;
  makeOwn: string;
  client: {
    /** {comments} {accounts} */
    count: string;
    /** {added} {merged} */
    added: string;
    addedMerged: string;
    /** {pool} {out} */
    pool: string;
    /** {n} */
    more: string;
    noMatch: string;
    noText: string;
    /** Shown under errors.unknownFormat. */
    listTip: string;
    /** {account} */
    deleteAria: string;
    /** {names} */
    excludeUnknown: string;
    /** {time} */
    drawnAt: string;
    /** {n} {max} */
    linkTooMany: string;
    linkFailed: string;
    /** {n} */
    lengthHint: string;
    example: string;
    csvName: string;
    /** {accounts} {pool} {winners} {backups} */
    checkSummary: string;
    checkClaim: string;
    checkMissing: string;
    errors: Record<
      | 'empty'
      | 'unknownFormat'
      | 'tooMany'
      | 'contact'
      | 'pendingPaste'
      | 'counts'
      | 'emptyPool'
      | 'poolTooSmall'
      | 'noAccount'
      | 'noStorage',
      string
    >;
    csvHeader: [string, string, string, string];
    status: StatusText;
    announcement: AnnouncementText;
  };
}

const EXAMPLE = ['amy_chen', '@bob.tw', 'cat_0815'].join('\n');

export default defineToolI18n<Strings>({
  'zh-TW': {
    guideHeading: '四步抽完',
    guide: [
      ['貼留言', '展開貼文的所有留言，整頁全選、複製，貼到下面'],
      ['設條件', '要含哪個字、標記幾人、排除哪些帳號'],
      ['抽正備取', '填正取與備取人數，按一下就抽好'],
      ['分享查榜', '貼出公告，粉絲自己查有沒有進獎池'],
    ],
    exampleLabel: '只有名單也可以，一行一個帳號：',
    example: EXAMPLE,
    useExample: '填入範例',
    pasteStep: '貼留言',
    pasteLabel: '貼上留言或名單',
    pastePlaceholder: '整頁貼上就好，「回覆」「查看更多」這些字會自動略過',
    pasteHint: '留言太多可以分批貼，同一個帳號會自動合併。也收 CSV。',
    add: '加入名單',
    clear: '清空名單',
    clearAsk: '要清空所有留言嗎？清掉就找不回來了，條件會保留。',
    clearYes: '清空',
    cancel: '取消',
    rulesStep: '設條件',
    onePerPerson: '一人一次：同一個帳號不管留幾則，都只有 1 次機會。',
    keywordLabel: '必含關鍵字',
    keywordPlaceholder: '不限就留空',
    tagsLabel: '至少標記幾人',
    tagsHint: '填 0 就是不用標記。',
    tagsFacebook: 'Facebook 不允許抽獎要求標記朋友，FB 貼文請填 0。',
    tagsFacebookLink: '看 Meta 規定',
    excludeLabel: '排除帳號',
    excludePlaceholder: '自己的帳號、小編、工作人員，用逗號或換行分開',
    rulesHint: '同一個人的多則留言會合起來看，標記同一人只算一次，標記自己不算。',
    locked: '已經抽出結果。要改名單或條件，先按「保留名單再辦一場」。',
    listAria: '留言名單',
    filterAria: '顯示哪些留言',
    filterAll: '全部',
    filterPool: '在獎池',
    filterOut: '未進',
    searchLabel: '搜尋帳號或留言',
    csvButton: '下載名單 CSV',
    drawStep: '抽正備取',
    titleLabel: '活動名稱（可不填）',
    titlePlaceholder: '例如：聖誕留言抽獎',
    prizeLabel: '獎項（可不填）',
    prizePlaceholder: '例如：手工餅乾禮盒 1 份',
    winnersLabel: '正取人數',
    backupsLabel: '備取人數',
    draw: '抽獎',
    winnersHeading: '正取',
    backupsHeading: '備取',
    again: '保留名單再辦一場',
    againAsk: '這次的正備取與公告會清空，留言與條件會保留。確定再辦一場？',
    againYes: '確定再辦一場',
    shareStep: '分享查榜',
    shareBlocked: '活動名稱或獎項裡有網址、Email 或電話，拿掉後才會產生公告與查榜連結。',
    announcementLabel: '公告',
    copyAll: '複製公告',
    copyText: '複製公告（不含連結）',
    copyLink: '複製查榜連結',
    openCheck: '先看查榜頁',
    linkHint: '查榜連結可以貼在限時動態、個人檔案或置頂留言。連結裡沒有帳號原文與留言，但拿到連結的人輸入任何帳號，都看得到那個帳號的結果。',
    keepHint: '名單與結果只存在這個瀏覽器，清除瀏覽資料就會不見。公告與 CSV 請自己留一份。',
    checkHeading: '查你有沒有進獎池',
    checkLabel: '你的帳號',
    checkPlaceholder: '例如 amy_chen',
    checkHint: '不用打 @，大小寫都可以。Facebook 請輸入留言時顯示的名稱。',
    checkButton: '查結果',
    checkBroken: '這個查榜連結不完整，請回主辦人的貼文再點一次。',
    disclaimer: '由主辦人自行產生，本站沒有查證，請從主辦人的貼文點進來',
    makeOwn: '你也要辦抽獎？',
    client: {
      count: '{comments} 則、{accounts} 個帳號',
      added: '加入 {added} 則留言。',
      addedMerged: '加入 {added} 則留言，{merged} 則來自已有的帳號，已合併。',
      pool: '獎池 {pool} 人、未進 {out} 人',
      more: '再顯示 {n} 則',
      noMatch: '沒有符合的留言',
      noText: '（只有帳號）',
      listTip: '已經是一行一個帳號的話，在最上面加一行「帳號」再加入一次，每一行就都會當成帳號。',
      deleteAria: '刪除 {account} 的這則留言',
      excludeUnknown: '名單裡沒有這些帳號：{names}',
      drawnAt: '{time} 抽出',
      linkTooMany: '目前 {n} 個帳號，超過查榜連結的 {max} 個上限，所以沒有產生連結。公告與名單 CSV 照常可用。',
      linkFailed: '查榜連結太長，沒有產生。公告與名單 CSV 照常可用。',
      lengthHint: '公告連同連結共 {n} 字，超過 IG 貼文的 2,200 字或 Threads 的 500 字時，請複製不含連結的公告，連結另外貼。',
      example: EXAMPLE,
      csvName: '留言抽獎名單',
      checkSummary: '這場有 {accounts} 個帳號留言，獎池 {pool} 人，正取 {winners} 位、備取 {backups} 位。',
      checkClaim: '請依主辦人原貼文說明領獎。',
      checkMissing: '先看看帳號有沒有打錯。如果是整理名單之後才留言，就不會在裡面。',
      errors: {
        empty: '先貼上留言或名單',
        unknownFormat: '認不出格式，請改貼一行一個帳號或 CSV',
        tooMany: '最多 10,000 則留言，這次貼上的沒有加入',
        contact: '這裡不能放網址、LINE 連結、Email 或電話，請拿掉',
        pendingPaste: '還有貼上的留言沒加入，請先按「加入名單」，或把框裡的字清掉',
        counts: '正取至少 1 位，備取可以是 0，都要是整數',
        emptyPool: '獎池裡沒有人，請放寬條件或多貼一些留言',
        poolTooSmall: '獎池只有 {pool} 人，不夠抽 {need} 位',
        noAccount: '請輸入你的帳號',
        noStorage: '這個瀏覽器存不下名單，重新整理就會不見。請先複製公告並下載 CSV。',
      },
      csvHeader: ['帳號', '留言則數', '狀態', '原因'],
      status: {
        winner: '中獎',
        backup: '備取第 {n} 位',
        pool: '在獎池裡，這次未中獎',
        out: '沒進，原因是{reasons}',
        missing: '不在這份名單',
        tags: { winner: '正取', backup: '備取 {n}', pool: '在獎池', out: '未進' },
        reasons: { keyword: '未含關鍵字', tags: '未標記足夠人數', excluded: '排除帳號' },
        separator: '、',
      },
      announcement: {
        heading: '【{title}】抽獎結果',
        headingUntitled: '抽獎結果',
        prize: '獎項：{prize}',
        winners: '正取 {n} 位',
        backups: '備取 {n} 位',
        link: '查自己有沒有進獎池：{url}',
        record: '抽獎時間 {time}，留言帳號 {accounts} 個，獎池 {pool} 人',
        claim: '請依主辦人原貼文說明領獎',
      },
    },
  },
});
