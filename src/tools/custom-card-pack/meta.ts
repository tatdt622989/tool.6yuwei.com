import { defineTool } from '../types';
import { LIMITS } from './schema';

export default defineTool({
  slug: 'custom-card-pack',
  name: '自訂卡包',
  seoTitle: '自訂抽卡卡包產生器：用 AI 做一套自己的卡牌，網址分享給朋友抽',
  description: `自己做一套抽卡卡包：輸入主題，複製提示詞給 ChatGPT、Gemini 或 Claude 產生卡片 JSON，貼回來就能拆 3D 卡包、翻閃卡。整個卡包會放進分享連結，朋友點開就能抽，最多 ${LIMITS.cards} 張卡。免費、免註冊。`,
  category: 'party',
  icon: 'WandSparkles',
  keywords: [
    '自訂卡包',
    '抽卡產生器',
    '自製抽卡',
    '抽卡遊戲 自己做',
    '卡牌產生器',
    'AI 卡牌',
    '自訂扭蛋',
    '抽籤卡片',
    '派對遊戲',
    '抽獎卡片',
  ],
  intro: '幫自己的貓、同事、喜歡的東西做一套抽卡卡包：用 AI 產生卡片，貼上就能拆 3D 卡包、翻閃卡，再用一個連結分享給朋友抽。',
  howTo: [
    '在「用 AI 產生卡片」輸入主題、選好張數，按「複製提示詞」。',
    '貼到 ChatGPT、Gemini 或 Claude 送出，把回覆的整段 JSON（從「{」到「}」）複製起來。',
    '貼到「貼上 JSON」的框框，按「套用」。',
    '往上滑或沿虛線往右滑拆開卡包，點卡片翻開；可以選 1 張或 10 連抽。',
    '選好每人最多抽幾張，按「複製卡包連結」傳給朋友。',
  ],
  sections: [
    {
      heading: 'JSON 格式',
      body: [
        'title 是卡包名稱、subtitle 是副標、color 是主色；rarities 是稀有度（從最稀有排到最常見，weight 是出現比例）；cards 每張有 name、rarity、emoji（一個 emoji 或一個字）和 text，也可以用 icon 改放 Lucide 或 Tabler 的圖示（例如 "cat"、"tabler:bowl-chopsticks"），再用 iconColor 設定顏色。',
        `每次抽卡先依 weight 決定稀有度，再從那個稀有度還沒抽到的卡裡平均抽一張。勾選「不重複」時每張只出現一次，分享給朋友時大家共用同一副牌，抽完為止。最多 ${LIMITS.rarities} 種稀有度、${LIMITS.cards} 張卡；卡片名稱 ${LIMITS.name} 字、描述 ${LIMITS.text} 字以內。`,
      ],
    },
    {
      heading: '分享連結怎麼運作',
      body: [
        '抽卡結果可以一起放進連結，朋友會先看到你抽到哪幾張。卡片太多或描述太長、一般連結放不下時，改用「短網址」分享。',
      ],
    },
  ],
  faq: [
    { q: '要錢嗎？需要登入嗎？', a: '不用，完全免費、不用登入。AI 的部分使用你自己的 ChatGPT、Gemini 或 Claude 帳號。' },
    {
      q: '卡包資料會存到伺服器嗎？',
      a: '一般的卡包連結不會。按「短網址」或分享「不重複」卡包時，卡包會加密存到本站伺服器、只用於分享，本站讀不到內容，連續半年沒人打開會自動刪除。',
    },
    {
      q: '可以放圖片嗎？',
      a: '不能上傳圖片。卡面可以放一個 emoji、一個字，或 Lucide、Tabler 的圖示，用「找卡面圖示」以英文搜尋。',
    },
    { q: '朋友抽到的卡會記錄嗎？', a: '每個人的收集紀錄都只存在自己的瀏覽器裡，不同卡包分開記錄。' },
    {
      q: '貼上 AI 回的內容後出錯怎麼辦？',
      a: '先確認從「{」到「}」整段都有複製到；還是不行，就請 AI「只輸出 JSON」再回一次。',
    },
  ],
  related: ['youtuber-gacha', 'random-picker', 'ichiban-kuji'],
  priority: 70,
  updated: '2026-12-08',
  noAdsWithHash: ['p=', 's='],
});
