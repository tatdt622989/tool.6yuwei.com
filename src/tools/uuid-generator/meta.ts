import { defineTool } from '../types';

export default defineTool({
  slug: 'uuid-generator',
  name: 'UUID 產生器',
  seoTitle: 'UUID 產生器：線上批次產生 UUID v4 與 v7',
  description:
    '免費線上 UUID 產生器，一次產生 1 到 100 組 UUID v4（隨機）或 v7（依時間排序），可切換大寫、移除連字號並一鍵複製，也能解析 UUID 的版本與建立時間。使用瀏覽器加密亂數產生。',
  category: 'dev',
  icon: 'Fingerprint',
  keywords: ['UUID 產生器', 'UUID generator', 'GUID 產生器', 'UUID v4', 'UUID v7', 'UUID 線上產生', 'GUID'],
  intro: '批次產生 UUID v4 或 v7，也能貼上既有 UUID 查看它的版本與內含的時間。',
  howTo: [
    '選擇「v4 隨機」或「v7 時間排序」，在「數量」輸入 1 到 100。',
    '依需要勾選「大寫」或「移除連字號」。',
    '按「複製全部」或「下載 .txt」；要查某個 UUID，貼到「解析 UUID」。',
  ],
  sections: [
    {
      heading: 'UUID 是什麼？',
      body: [
        'UUID 是 128 位元的識別碼，寫成 8-4-4-4-12 共 36 個字元，例如 550e8400-e29b-41d4-a716-446655440000；微軟體系稱為 GUID，格式相同。不需要中央伺服器協調也幾乎不可能重複，適合當資料庫主鍵、檔案名稱與請求 ID。',
        '目前的標準是 2024 年發布的 RFC 9562，取代了舊的 RFC 4122。第三組的第一個字元代表版本。',
      ],
    },
    {
      heading: 'UUID v4 與 v7 該選哪一個？',
      body: [
        'v4 有 122 位元隨機，最簡單也最普遍；但順序完全隨機，資料量累積到數百萬筆以上時，資料庫索引會變大、寫入也會變慢。',
        'v7 前 48 位元是 Unix 毫秒時間戳，依時間先後排序，寫入效能接近自動遞增整數。新專案拿 UUID 當主鍵通常選 v7；但它會透露建立時間，若這點敏感就改用 v4。',
      ],
    },
  ],
  faq: [
    {
      q: 'UUID 真的不會重複嗎？',
      a: '理論上可能，但 v4 要產生約 2.7 × 10 的 18 次方個，才有 50% 的機率出現一次重複，實務上可以視為不會重複。',
    },
    {
      q: '移除連字號後還是合法的 UUID 嗎？',
      a: '內容相同，只是表示方式不同。許多系統接受 32 個字元的無連字號格式，但標準格式是含連字號的 36 個字元，交換資料時建議保留。',
    },
    {
      q: '可以從 UUID 看出建立時間嗎？',
      a: 'v1、v6 與 v7 內含時間戳，貼到「解析 UUID」就能看到；v4 完全隨機，看不出時間。',
    },
    {
      q: 'UUID 可以當密碼或權杖用嗎？',
      a: 'UUID 的用途是「唯一」而不是「保密」。可以當難以猜測的連結代碼，但不應取代密碼、API 金鑰或需要撤銷機制的存取權杖。',
    },
  ],
  related: ['password-generator', 'hash-generator', 'random-number', 'timestamp-converter'],
  priority: 55,
  updated: '2026-10-29',
});
