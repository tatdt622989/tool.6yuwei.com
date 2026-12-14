import { defineTool } from '../types';
import { drawAfter, formatDate, LATEST, shortLabel } from './logic';

// Period-specific wording is derived from data.json, so the title / description stay current after each
// automatic update (scripts/update-invoice.mjs → GitHub Action → Coolify rebuild).
const latest = shortLabel(LATEST.period);
const next = drawAfter(LATEST);
const nextLabel = shortLabel(next.period);
const UPDATED = '2026-10-29';

export default defineTool({
  slug: 'invoice-lottery',
  name: '統一發票對獎',
  seoTitle: `統一發票對獎：${latest}發票中獎號碼、末三碼快速對獎`,
  description: `統一發票對獎工具：依財政部公告整理最新${latest}發票中獎號碼（特別獎 ${LATEST.special}），輸入末三碼即時對獎，對中再補前 5 碼確認獎別與獎金，附近 12 期中獎號碼、領獎期限與地點、中獎扣稅後實領金額，以及 ${nextLabel}開獎倒數。`,
  category: 'calc',
  icon: 'Receipt',
  keywords: [
    '統一發票對獎',
    '發票對獎',
    '發票中獎號碼',
    '統一發票中獎號碼',
    `${latest}統一發票`,
    `${nextLabel}統一發票`,
    '統一發票',
    '對發票',
    '發票末三碼',
    '發票兌獎',
    '發票領獎期限',
    '發票領獎地點',
    '發票中獎扣稅',
    '雲端發票',
    '統一發票開獎',
    '統一發票獎金',
    '特別獎號碼',
    '發票對獎工具',
  ],
  intro: `輸入發票號碼最後 3 碼就能對獎，號碼依財政部公告，目前最新為${latest}，下一次開獎是 ${formatDate(next.date)}。`,
  howTo: [
    '在「對獎期別」選發票上印的年月，預設是最新一期。',
    '輸入發票末 3 碼，沒中會自動清空，可以直接輸入下一張。',
    '末三碼和頭獎（或特別獎、特獎）末三碼相同時，補上前 5 碼確認獎別與實領金額。',
    '也可以切換到「完整 8 碼」直接輸入。',
  ],
  sections: [
    {
      heading: '統一發票獎金與中獎規則',
      body: [
        '每期公布特別獎 1 組、特獎 1 組、頭獎 3 組，都是 8 位數。8 碼與特別獎相同得 1,000 萬元，與特獎相同得 200 萬元，與任一組頭獎相同得 20 萬元。',
        '其餘獎項比對頭獎的末幾碼：末 7 碼二獎 4 萬元、末 6 碼三獎 1 萬元、末 5 碼四獎 4,000 元、末 4 碼五獎 1,000 元、末 3 碼六獎 200 元。英文字軌不影響一般號碼獎，只有雲端發票專屬獎要連字軌一起比對。',
      ],
    },
    {
      heading: '為什麼對發票先看末三碼？',
      body: [
        '最低的六獎要末 3 碼和頭獎相同，所以末三碼和 3 組頭獎都不同，就不可能中頭獎到六獎；特別獎與特獎要 8 碼全中，末三碼不同也能直接排除。',
      ],
    },
    {
      heading: '開獎時間、領獎期限與兌獎地點',
      body: [
        '統一發票每兩個月一期，單數月 25 日開獎，例如 11-12 月的發票在隔年 1 月 25 日開獎。領獎期間從開獎日次月 6 日起 3 個月，到第 3 個月的 5 日截止，末日遇週末順延到下一個上班日，逾期就不能領。',
        '依財金資訊公司公告，五獎、六獎可到統一超商、全家、萊爾富、OK、全聯福利中心、美廉社兌領；全部獎別可到第一銀行、彰化銀行、全國農業金庫、金門信用合作社、連江縣農會信用部兌領。領獎要帶國民身分證與中獎發票正本，買受人是公司行號（有打統編）或政府機關的發票不能領獎。',
      ],
    },
    {
      heading: '雲端發票怎麼對獎？',
      body: [
        '存在載具裡的雲端發票一樣參加一般號碼獎，另外還有「雲端發票專屬獎」（100 萬元、2,000 元、800 元與 500 元），要 2 碼英文字軌加 8 碼號碼完全相同才算中獎。開獎前把雲端發票印成紙本，會失去專屬獎資格。',
        '在財政部電子發票整合服務平台設定領獎帳戶，中獎會在開獎次月 6 日起自動匯入，免繳印花稅。本工具對的是一般號碼獎，專屬獎請以電子發票整合服務平台公告為準。',
      ],
    },
    {
      heading: '中獎要扣稅嗎？實領金額怎麼算',
      body: [
        '單張獎金超過 5,000 元（三獎以上）直接扣繳 20% 所得稅，扣完就結清，不必再併入綜合所得稅申報。五獎（1,000 元）以上臨櫃或超商領取另繳 0.4% 印花稅，設定帳戶領獎則免繳。',
        '臨櫃領取的實領金額：特別獎 796 萬元、特獎 159 萬 2,000 元、頭獎 15 萬 9,200 元、二獎 31,840 元、三獎 7,960 元、四獎 3,984 元、五獎 996 元，六獎 200 元不扣任何稅。',
      ],
    },
  ],
  faq: [
    {
      q: '統一發票什麼時候開獎？',
      a: `每逢單數月 25 日開獎，開的是前兩個月的發票。下一次開獎是 ${formatDate(next.date)}，開出${nextLabel}的中獎號碼。`,
    },
    {
      q: '末三碼對中就一定有中獎嗎？',
      a: '和任一組頭獎的末三碼相同，至少中六獎 200 元；只和特別獎或特獎的末三碼相同還不算，要 8 碼完全相同。',
    },
    {
      q: '一張發票同時中兩個獎可以都領嗎？',
      a: '不行，一張發票只能領一個獎項的獎金，本工具顯示的是金額最高的那個。',
    },
    {
      q: '現在還有增開六獎嗎？',
      a: '沒有。111 年 1-2 月期起只開特別獎、特獎與頭獎三種號碼。',
    },
  ],
  related: ['income-tax-calculator', 'salary-calculator', 'roc-year-converter', 'holidays-2026'],
  priority: 97,
  // Moves forward with each new period so the sitemap reflects fresh numbers.
  updated: LATEST.drawDate > UPDATED ? LATEST.drawDate : UPDATED,
});
