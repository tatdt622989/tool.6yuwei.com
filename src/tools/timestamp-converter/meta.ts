import { defineTool } from '../types';

export default defineTool({
  slug: 'timestamp-converter',
  name: 'Unix 時間戳轉換',
  seoTitle: 'Unix 時間戳轉換：Timestamp 與日期時間互轉',
  description:
    '免費線上 Unix 時間戳轉換工具，顯示目前的秒與毫秒時間戳，自動判斷秒或毫秒並轉成本地時間、UTC 與 ISO 8601，也能把日期時間轉回時間戳，並標示你所在的時區。',
  category: 'dev',
  icon: 'Clock',
  keywords: ['時間戳轉換', 'Unix timestamp', 'timestamp 轉日期', 'Unix 時間', 'epoch converter', '時間戳記', 'ISO 8601'],
  intro: '查看目前的 Unix 時間戳，或在時間戳與日期之間互相轉換，自動判斷秒與毫秒，同時列出本地時間、UTC 與 ISO 8601。',
  howTo: [
    '最上方即時顯示目前的時間戳，按「複製秒」或「複製毫秒」即可帶走。',
    '在「時間戳轉日期」輸入時間戳，預設自動判斷秒或毫秒，也可以手動指定單位。',
    '在「日期轉時間戳」選擇日期與時間，並選它屬於「本地時間」或「UTC」。',
  ],
  sections: [
    {
      heading: 'Unix 時間戳是什麼？',
      body: [
        'Unix 時間戳是從 1970 年 1 月 1 日 00:00:00 UTC 起經過的秒數，與時區無關：同一個瞬間在台北和紐約的時間戳相同，只有換算成當地時間才不同。',
        'Unix 時間不計閏秒，每天固定 86,400 秒；1970 年以前以負數表示，例如 -86400 代表 1969 年 12 月 31 日 00:00:00 UTC。',
      ],
    },
    {
      heading: '秒、毫秒怎麼分辨？',
      body: [
        'PHP、Python 的 time.time()、MySQL 的 UNIX_TIMESTAMP 使用「秒」，現在約 10 位數；JavaScript 的 Date.now() 與 Java 的 System.currentTimeMillis() 使用「毫秒」，約 13 位數。',
        '把毫秒當成秒會得到幾萬年後的日期，把秒當成毫秒會落在 1970 年 1 月；資料剛好落在邊界時請手動切換單位。',
      ],
    },
    {
      heading: 'ISO 8601 與時區',
      body: [
        'ISO 8601 寫法如 2026-10-29T15:30:00+08:00，最後的 +08:00 表示比 UTC 快 8 小時，結尾為 Z 則代表 UTC。',
        '台灣使用 UTC+8（Asia/Taipei），沒有日光節約時間；有日光節約時間的時區，換算時會自動套用當時的時差。',
      ],
    },
  ],
  faq: [
    {
      q: '什麼是 2038 年問題？',
      a: '早期系統以 32 位元有號整數儲存秒數，最大值 2147483647 對應 2038 年 1 月 19 日 03:14:07 UTC，之後會溢位變成負數；現代系統大多已改用 64 位元。',
    },
    {
      q: '為什麼轉出來的時間差了 8 小時？',
      a: '通常是把 UTC 時間當成台灣時間，或反過來；請確認看的是「本地時間」還是「UTC 時間」欄位，「日期轉時間戳」時也要選對時區。',
    },
    {
      q: '如何在程式中取得目前時間戳？',
      a: 'JavaScript 用 Math.floor(Date.now() / 1000) 取得秒；Python 用 int(time.time())；PHP 用 time()；Linux 終端機輸入 date +%s。',
    },
    {
      q: '這個工具會連線取得時間嗎？',
      a: '不會，時間依你裝置的系統時鐘計算；顯示的目前時間不準時，請校正電腦的時間設定。',
    },
  ],
  related: ['timezone-converter', 'date-diff', 'jwt-decoder', 'countdown-timer'],
  priority: 60,
  updated: '2026-10-29',
});
