import { defineTool } from '../types';

export default defineTool({
  slug: 'url-encoder',
  name: 'URL 編碼解碼',
  seoTitle: 'URL 編碼解碼：線上網址中文轉碼與參數解析',
  description:
    '免費線上 URL 編碼解碼工具，可切換 encodeURIComponent 與 encodeURI，把中文網址轉成 %E5 格式或還原成文字，並能拆解網址的主機、路徑與查詢參數。全程在瀏覽器完成。',
  category: 'dev',
  icon: 'Link',
  keywords: ['URL 編碼', 'URL 解碼', 'urlencode', 'urldecode', '網址解碼', '網址中文亂碼', 'encodeURIComponent', '百分比編碼'],
  intro: '把中文或特殊字元轉成網址可用的百分比編碼，或把 %E4%B8%AD 這類亂碼還原成文字。',
  howTo: [
    '選擇「編碼」或「解碼」。',
    '編碼單一參數選 encodeURIComponent，整個網址選 encodeURI。',
    '處理表單資料時勾選「空白使用 +」。',
    '要拆解網址，把完整網址貼到「網址解析」。',
  ],
  sections: [
    {
      heading: '為什麼網址需要編碼？',
      body: [
        '依照 RFC 3986，網址只能使用英文字母、數字與少數符號。中文、空白和 ? & = # / 等字元都要轉成百分比編碼：每個 UTF-8 位元組寫成 % 加兩位十六進位數字，例如「中」是 %E4%B8%AD。',
        '複製網址時出現一長串 % 開頭的字元不是亂碼，解碼就能還原。',
      ],
    },
    {
      heading: 'encodeURIComponent 與 encodeURI 的差別',
      body: [
        'encodeURIComponent 會編碼英數字與 - _ . ! ~ * \' ( ) 以外的所有字元，包括 / ? & = #，用在單一參數值或路徑中的一段。',
        'encodeURI 保留網址的結構字元，用在整個網址。對整個網址用 encodeURIComponent 會讓 https:// 變成 https%3A%2F%2F 而無法開啟。',
      ],
    },
    {
      heading: '空白要編成 %20 還是 +？',
      body: [
        '網址路徑中的空白寫成 %20；HTML 表單送出的查詢字串則寫成 +，PHP 的 urlencode 也是這種格式。資料中原本就有的加號應編碼為 %2B。',
      ],
    },
  ],
  faq: [
    {
      q: '解碼後還是亂碼怎麼辦？',
      a: '原始網址可能使用 Big5 等舊編碼，或編碼字串被截斷；如果資料被編碼了兩次，把結果再解碼一次。',
    },
    {
      q: '為什麼解碼時說 % 後面必須接兩位十六進位數字？',
      a: '百分比編碼固定是 % 加上兩個 0–9、A–F 的字元，文字中單獨的 %（例如「50%」）要先編碼為 %25。',
    },
    {
      q: '中文網域名稱為什麼變成 xn-- 開頭？',
      a: '網域名稱不使用百分比編碼，而是使用 Punycode（國際化網域名稱，IDN）。',
    },
  ],
  related: ['base64', 'html-entities', 'json-formatter', 'qr-code-generator'],
  priority: 60,
  updated: '2026-10-29',
});
