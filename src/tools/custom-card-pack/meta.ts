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
    '在「用 AI 產生卡片」填主題和張數，按「複製提示詞」，貼到 ChatGPT、Gemini 或 Claude。',
    '把 AI 回的 JSON 整段貼到「貼上 JSON」，按「套用」。格式有問題時下方會列出原因，能自動修正的會直接修好。',
    '沿著卡包上方的虛線往右滑拆開卡包，點卡片翻開；可以選 1 張或 10 連抽。',
    '抽完按「分享」產生分享圖和連結；或按「複製卡包連結」，讓朋友自己來抽。',
  ],
  sections: [
    {
      heading: 'JSON 格式',
      body: [
        '卡包是一段 JSON：title 是卡包名稱、subtitle 是副標、color 是主色，rarities 是稀有度（從最稀有排到最常見，weight 是出現比例），cards 是卡片清單，每張卡有 name、rarity、emoji（卡面圖案，可以放一個 emoji 或一個字）和 text。頁面一打開就是範本卡包，直接照著改也可以。',
        `每次抽卡先依 weight 決定稀有度，再從那個稀有度的卡裡平均抽一張。最多 ${LIMITS.rarities} 種稀有度、${LIMITS.cards} 張卡；卡片名稱 ${LIMITS.name} 字、描述 ${LIMITS.text} 字以內，太長的會自動截短。`,
      ],
    },
    {
      heading: '分享連結怎麼運作',
      body: [
        '整個卡包會壓縮後放進網址的 # 後面，不會上傳到伺服器；朋友點開連結時，卡包直接在他的瀏覽器裡還原。抽卡結果也可以一起放進連結，朋友會先看到你抽到哪幾張。',
        '為了讓連結在 LINE、Messenger 等聊天軟體裡不被截斷，連結長度有上限；卡片太多或描述太長時會提示你精簡。即使放不進連結，在自己的裝置上還是可以抽。',
      ],
    },
  ],
  faq: [
    { q: '要錢嗎？需要登入嗎？', a: '不用，完全免費、不用登入。AI 的部分使用你自己的 ChatGPT、Gemini 或 Claude 帳號。' },
    { q: '卡包資料會存到伺服器嗎？', a: '不會。卡包只存在你的瀏覽器和分享連結裡，本站看不到你做了什麼卡包。' },
    { q: '可以放圖片嗎？', a: '卡面圖案可以放一個 emoji 或一個字（例如「貓」「福」），這樣整個卡包才能放進一個連結裡分享。' },
    { q: '朋友抽到的卡會記錄嗎？', a: '每個人的收集紀錄都只存在自己的瀏覽器裡，不同卡包分開記錄。' },
  ],
  related: ['youtuber-gacha', 'random-picker', 'ichiban-kuji'],
  priority: 70,
  updated: '2026-11-30',
  noAdsWithHash: 'p=',
});
