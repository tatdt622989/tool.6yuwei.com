import { defineTool } from '../types';

export default defineTool({
  slug: 'base64',
  name: 'Base64 編碼解碼',
  seoTitle: 'Base64 編碼解碼：線上轉換工具，支援中文與 URL-safe',
  description:
    '免費線上 Base64 編碼解碼工具，以 UTF-8 正確處理中文與表情符號，支援 URL-safe 格式與移除補位等號，解碼時自動辨識標準與 URL-safe 字串。全程在瀏覽器完成，不會上傳。',
  category: 'dev',
  icon: 'Code',
  keywords: ['Base64', 'Base64 解碼', 'Base64 編碼', 'base64 decode', 'base64 encode', 'Base64 轉換', 'Base64 中文'],
  intro: '把文字轉成 Base64，或把 Base64 還原成文字，中文、日文與表情符號都不會出現亂碼。',
  howTo: [
    '編碼時可勾選「URL-safe（- _）」與「移除結尾 =」，產生可直接放進網址或 JWT 的格式。',
    '按「用結果反向轉換」可以把結果再轉回來核對。',
  ],
  sections: [
    {
      heading: 'Base64 是什麼？',
      body: [
        'Base64 是 RFC 4648 定義的編碼方式，用 64 個可列印字元（A–Z、a–z、0–9、+、/）表示二進位資料，每 3 個位元組轉成 4 個字元，不足 3 個位元組時以 = 補位。編碼後的長度約為原始資料的 4/3 倍，也就是增加約 33%。',
      ],
    },
    {
      heading: '為什麼中文用 btoa 會出錯？',
      body: [
        '瀏覽器內建的 btoa() 只接受 0 到 255 之間的字元，遇到中文會直接拋出錯誤。正確作法是先用 UTF-8 把文字轉成位元組，再對位元組做 Base64，所以「中文」編碼後是 5Lit5paH，與 Python、Java、Node.js 的結果相同。',
        '解碼出現亂碼，通常是原始資料不是 UTF-8（例如 Big5）、其實是圖片等二進位檔案，或字串複製時被截斷。',
      ],
    },
    {
      heading: '標準 Base64 與 URL-safe Base64',
      body: [
        '+ 與 / 在網址裡有特殊意義，= 也常被當成參數分隔符號，所以 RFC 4648 第 5 節定義了 base64url：以 - 取代 +、以 _ 取代 /，並允許省略結尾的 =。JWT 與許多雲端服務的 Token 都用這種格式。',
        '本工具解碼時兩種字母表都接受，沒有補位等號或夾雜換行（例如每 76 個字元換行的 MIME 格式）也能直接貼上。',
      ],
    },
  ],
  faq: [
    {
      q: 'Base64 可以拿來加密密碼嗎？',
      a: '不行。Base64 任何人都能立即還原；保護資料要用加密，儲存密碼要用 bcrypt、Argon2 等雜湊演算法。',
    },
    {
      q: '解碼時顯示「不是 UTF-8 文字」是什麼意思？',
      a: '代表還原後的內容不是文字，常見是圖片、PDF 或壓縮檔。工具會顯示前 64 個位元組的十六進位內容，例如 ff d8 ff 是 JPEG，89 50 4e 47 是 PNG。',
    },
    {
      q: '圖片要怎麼轉成 Base64？',
      a: '請用本站的「圖片轉 Base64」工具，可取得 Data URI 與純 Base64 字串。',
    },
  ],
  related: ['image-to-base64', 'url-encoder', 'jwt-decoder', 'hash-generator'],
  priority: 65,
  updated: '2026-10-29',
});
