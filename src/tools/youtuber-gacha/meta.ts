import { isReleased } from '../../config/unreleased';
import { defineTool } from '../types';
import i18n from './i18n';
import { formatSubs, packs, TIERS, tierOf } from './logic';
import { poolFor } from './pools';

// Counts and the top-10 list come from data.json, so the text stays current after each `pnpm run update:youtubers`.
const { cards: CARDS, updated: UPDATED } = poolFor('zh-TW');
const labels = i18n['zh-TW']!.client.packs;
const total = CARDS.length;
const count = (id: string) => CARDS.filter((c) => tierOf(c.s) === id).length;
const top10 = CARDS.slice(0, 10)
  .map((c, i) => `${i + 1}. ${c.t}（${formatSubs(c.s)}）`)
  .join('、');
const share = (id: string) => `${Math.round((count(id) / total) * 100)}%`;
const packText = packs(CARDS)
  .slice(1)
  .map((p) => labels[p.id])
  .join('、');

export default defineTool({
  slug: 'youtuber-gacha',
  name: 'YouTuber 抽卡',
  seoTitle: `台灣 YouTuber 抽卡：${total} 位 YouTuber 卡片圖鑑，免費無限抽`,
  description: `免費的台灣 YouTuber 抽卡小遊戲：拆開 3D 卡包，抽出真實的台灣 YouTube 頻道，每個頻道被抽到的機會都一樣。共 ${total} 張卡，可以單抽或 10 連抽、按類別抽，收集進圖鑑，抽到喜歡的頻道點一下就能去看。`,
  category: 'party',
  icon: 'Sparkles',
  keywords: [
    'YouTuber 抽卡',
    '台灣 YouTuber',
    'YouTuber 排行',
    '台灣 YouTuber 排行',
    'YouTuber 訂閱數排行',
    'YouTuber 推薦',
    '隨機 YouTuber',
    '抽 YouTuber',
    'YouTube 頻道推薦',
    '百萬 YouTuber',
    '抽卡遊戲',
    '抽卡小遊戲',
    '卡片圖鑑',
    'YouTuber 圖鑑',
    '台灣 Vtuber',
  ],
  intro: '沿著卡包上方的虛線往右滑，拆開 3D 卡包抽出一位真實的台灣 YouTuber，完全免費、想抽幾次都可以。',
  howTo: [
    '在上方選卡包：「全部」或遊戲實況、美食、知識等單一類別，再選「1 張」或「10 連抽」。',
    '沿著卡包上方的虛線往右滑拆開卡包，或按「拆卡包」；點卡片翻開。',
    '翻開後點卡片，就會在 YouTube 打開這個頻道；第一次抽到的卡會標示 NEW。',
    '下方「圖鑑」記錄你抽過的卡，可依頻道大小篩選、看收集進度。',
  ],
  sections: [
    {
      heading: '抽卡機率和頻道大小',
      body: [
        `每次都從卡包裡還沒抽到的頻道平均抽出一張，整包抽過一輪才會抽到重複的卡；沒有稀有度，也沒有比較好或比較差的卡。`,
        `頻道大小只決定卡框顏色和翻卡特效：100 萬以上 ${count('XL')} 個、30 萬到 100 萬 ${count('L')} 個、10 萬到 30 萬 ${count('M')} 個、1 萬到 10 萬 ${count('S')} 個，所以抽到百萬訂閱頻道的機會大約是 ${share('XL')}。`,
      ],
    },
    {
      heading: '收錄哪些頻道？',
      body: [
        `卡池收錄頻道國家設定為台灣、公開訂閱數 1 萬以上的 YouTube 頻道，共 ${total} 個；頻道名稱、訂閱數和類型都來自 YouTube Data API，卡片不使用創作者的頭像或照片。`,
        `新聞台、電視節目、唱片公司、企業品牌的頻道，以及頻道主要求移除的頻道不列入。類別依 YouTube 標記的主題分成${packText}等卡包。`,
      ],
    },
    {
      heading: '台灣訂閱數最多的 YouTuber',
      body: [
        `卡池裡訂閱數最多的 10 個頻道是：${top10}。排名依 ${UPDATED} 的訂閱數。`,
      ],
    },
  ],
  faq: [
    {
      q: '抽卡要錢嗎？',
      a: '不用。完全免費，不用登入，想抽幾次都可以。',
    },
    {
      q: '我想抽的頻道沒有出現？',
      a: '頻道沒設定國家、隱藏訂閱數，或還沒被收錄時都不會出現，之後更新資料時會再補進新的頻道。',
    },
    {
      q: '圖鑑會不見嗎？',
      a: '圖鑑只存在這台裝置的瀏覽器裡，清除瀏覽器資料、用無痕視窗或換裝置都會從零開始。',
    },
    {
      q: '訂閱數多久更新一次？',
      a: `資料每個月更新一次，目前的數字是 ${UPDATED} 從 YouTube 取得的。`,
    },
  ],
  related: ['youtuber-higher-lower', 'ichiban-kuji', 'random-picker', 'gift-exchange', 'omikuji'],
  priority: 80,
  // The question under the result (Tool.astro) must have no ad beside it.
  sideAdAtEnd: isReleased('youtuber-higher-lower'),
  updated: UPDATED,
});
