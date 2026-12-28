import { defineTool } from '../types';

export default defineTool({
  slug: 'youtuber-higher-lower',
  name: '誰的訂閱比較多？台灣 YouTuber 二選一',
  seoTitle: '誰的訂閱比較多？台灣 YouTuber 訂閱數二選一小遊戲',
  description:
    '常看台灣 YouTuber，卻說不準誰的訂閱比較多？每天 10 題，左右兩個頻道選一個，選完就看到兩邊的訂閱數和資料日期。答完複製成績和同一份題目給朋友，比誰答對比較多。免費，不用註冊。',
  category: 'party',
  icon: 'Scale',
  keywords: [
    '誰的訂閱比較多',
    '台灣 YouTuber 訂閱數',
    '台灣 YouTuber 訂閱排行',
    'YouTuber 訂閱數 遊戲',
    'YouTuber 猜訂閱',
    'YouTuber 二選一',
    '台灣 YouTuber',
    'YouTuber 小遊戲',
    '訂閱數比較',
    '每日小遊戲',
    'higher lower',
  ],
  intro: '左右兩個台灣 YouTuber，選出訂閱比較多的那個，答完 10 題把成績傳給朋友比。',
  howTo: [
    '按「開始今天的 10 題」，選左邊或右邊，馬上看到對不對和兩邊的訂閱數。',
    '10 題答完按「把成績傳給朋友」，貼到 LINE 群組或 Threads。',
    '朋友打開連結會先看到你答對幾題，再答同樣的 10 題。',
  ],
  sections: [
    {
      heading: '題目怎麼出？',
      body: [
        '每天從 YouTuber 抽卡裡訂閱 10 萬以上的台灣頻道配成 10 對，第 1 題差最多，越後面越接近。連勝模式每一輪不會重複出現同一個頻道。',
        '兩邊的訂閱數至少差一成，數字超過 30 天就不再拿來出題。同一天的題目定下來後不會換，之後頻道改名或訂閱數變了，題目也還是當天的樣子。',
      ],
    },
  ],
  faq: [
    {
      q: '為什麼訂閱數和 YouTube 上看到的不一樣？',
      a: '題目用的是資料日期那天的數字，之後的增減不會算進來。YouTube 公開的訂閱數本來就是概略值，超過 1,000 只給前三位數。',
    },
    {
      q: '朋友會先看到答案嗎？',
      a: '不會。分享的文字只有對錯方格、分數和連結，沒有頻道名稱，也沒有訂閱數。',
    },
    {
      q: '挑戰連結可以用多久？',
      a: '最多 30 天。題目裡的訂閱數滿 30 天就會刪掉，所以月底分享的連結會比較早過期，過期後打開會改玩當天的 10 題。',
    },
    {
      q: '換手機後，連勝紀錄還在嗎？',
      a: '不在。成績和最高連勝只存在你用的那個瀏覽器，換裝置或清除瀏覽器資料就會重新開始。',
    },
  ],
  related: ['youtuber-gacha', 'reaction-test', 'friendship-quiz', 'custom-card-pack'],
  priority: 78,
  noAds: true,
  updated: '2026-12-25',
});
