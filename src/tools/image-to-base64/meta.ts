import { defineTool } from '../types';

export default defineTool({
  slug: 'image-to-base64',
  name: '圖片轉 Base64',
  seoTitle: '圖片轉 Base64：線上產生 Data URI 與 img 標籤',
  description:
    '免費線上圖片轉 Base64 工具，選擇或貼上圖片即可產生 Data URI、純 Base64、CSS background-image 與 HTML img 標籤，附預覽與檔案大小提醒。圖片在瀏覽器內轉換，不會上傳。',
  category: 'image',
  icon: 'FileCode',
  keywords: ['圖片轉 Base64', 'image to base64', 'Base64 圖片', 'Data URI', '圖片編碼', 'base64 encode image', 'PNG 轉 Base64'],
  intro: '把圖片轉成 Base64 文字，直接內嵌到 HTML、CSS、JSON 或 Email 範本中。',
  howTo: [
    '選擇或拖曳圖片，也可以按 Ctrl/Cmd + V 貼上截圖。',
    '在「輸出格式」選擇 Data URI、純 Base64、CSS 背景或 HTML img。',
    '按「複製結果」，或按「下載為 .txt」存成文字檔。',
  ],
  sections: [
    {
      heading: '什麼是 Base64 與 Data URI？',
      body: [
        'Base64 是把二進位資料轉成文字的編碼方式；它不是加密，任何人都能還原回原本的圖片。',
        'Data URI 是在 Base64 前面加上「data:圖片類型;base64,」的前綴，瀏覽器會直接當成圖片顯示，可放在 img 的 src、CSS 的 url() 或任何需要圖片網址的地方。',
      ],
    },
    {
      heading: '什麼時候適合把圖片轉成 Base64？',
      body: [
        '適合網頁中少量的小圖示、需要自帶圖片的單一 HTML 檔，以及在 JSON 或 API 請求中傳送圖片。一般建議只內嵌 10 KB 以下的小檔案。',
        '大型照片與重複出現的圖片不適合：Base64 會讓 HTML 或 CSS 變大、拖慢第一次載入，圖片也無法被獨立快取。這類圖片放成一般檔案通常更快。',
      ],
    },
    {
      heading: '四種輸出格式怎麼用？',
      body: [
        '「Data URI」可直接貼到 img 的 src；「純 Base64」不含前綴，適合已另外記錄圖片類型的 API 或資料庫；「CSS 背景」產生 background-image 宣告；「HTML img」產生完整的 img 標籤並帶入圖片寬高，減少版面跳動。',
      ],
    },
  ],
  faq: [
    {
      q: '轉成 Base64 後檔案為什麼變大？',
      a: 'Base64 用 4 個字元表示 3 個位元組，編碼後大約增加 33%；伺服器開啟 gzip 或 Brotli 壓縮可縮小差距，但仍比原檔大。',
    },
    {
      q: 'Email 範本可以用 Base64 圖片嗎？',
      a: 'Gmail 網頁版與某些 Outlook 版本會封鎖或不顯示 Data URI 圖片，正式寄送的電子報建議使用圖片網址或附件內嵌（CID）。',
    },
    {
      q: 'SVG 也可以轉成 Base64 嗎？',
      a: '可以，輸出會是 data:image/svg+xml;base64,…；不過 SVG 本身就是文字，直接以 URL 編碼內嵌通常更短。',
    },
    {
      q: '圖片會上傳到伺服器嗎？',
      a: '不會。圖片與產生的文字都不會傳送到網路上。',
    },
  ],
  related: ['base64', 'image-compressor', 'image-converter', 'url-encoder', 'html-entities'],
  priority: 55,
  updated: '2026-10-29',
});
