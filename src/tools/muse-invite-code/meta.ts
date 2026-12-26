import { defineTool } from '../types';

export default defineTool({
  slug: 'muse-invite-code',
  name: 'Muse 邀請碼庫',
  seoTitle: 'Muse 邀請碼：公開邀請碼庫，點一下就複製，雙方各得 10 億代幣',
  description:
    'Muse 邀請碼公開庫：上百組 Muse 邀請碼，點一下就複製，用完的碼靠回報自動下架。註冊後 48 小時內到「設定」兌換，雙方各得 10 億 Muse 代幣。也可以分享你自己的邀請碼。',
  category: 'generator',
  icon: 'Ticket',
  keywords: [
    'Muse 邀請碼',
    'Muse invite code',
    'Muse 推薦碼',
    'Muse 邀請碼分享',
    'Meta Muse',
    'Muse AI',
    'Muse 代幣',
    'Muse 10 億代幣',
    'Muse 邀請碼不能用',
    'Muse 邀請碼兌換失敗',
    'Muse 邀請碼無效',
  ],
  intro: 'Muse 邀請碼都在這裡，點一下就複製。',
  howTo: [
    '點任一組邀請碼，或按「隨機複製一組」。',
    '註冊 Muse 後 48 小時內，到「設定」貼上兌換。',
    '能用按 ✓，用完或無效按 ✗。兌換失敗就按「換不了？」，看要不要換一組。',
    '分享自己的邀請碼：貼到最上面的欄位，按「分享」。',
  ],
  sections: [
    {
      heading: '兌換能拿到什麼？',
      body: [
        '兌換後你和分享邀請碼的人各得 10 億 Muse 代幣。英文介面的兌換位置是 Settings → Redeem invite code。以上依 2026 年 12 月 App「邀請朋友」畫面，之後如有調整以 App 為準。',
      ],
    },
    {
      heading: '我的邀請碼在哪裡？怎麼分享？',
      body: [
        '在 Muse「邀請朋友」畫面最上面，共 6 碼。分享後會出現在邀請碼庫最上面，每 6 小時可以再置頂一次。',
      ],
    },
    {
      heading: '安全提醒',
      body: [
        '邀請碼一律免費，不要付錢買，也不要在 Muse App 和 muse.ai 以外輸入密碼。本站不是 Meta 官方服務，不保證每組都能用，邀請碼也不能解除地區限制。',
      ],
    },
  ],
  faq: [
    {
      q: 'Muse 邀請碼不能用怎麼辦？',
      a: '先看有沒有打錯：邀請碼是 6 碼，前後不能有空格。沒打錯卻顯示無效或名額已滿，可能是這組用完了，換一組再試。帳號已經兌換過，或註冊超過 48 小時，換碼也沒用。',
      link: { text: '到邀請碼庫按「換不了？」，選你的情況看下一步', href: '#ml-list' },
    },
    {
      q: '一組邀請碼可以給幾個人用？',
      a: '說法不一，以 App 邀請頁為準（2026-12-24 查證）。Muse 官方貼文說每人可以邀 20 位朋友，也有人說一組碼能用 30 次。',
    },
    {
      q: '分享邀請碼會公開什麼？',
      a: '只公開邀請碼本身，不記錄暱稱或帳號。最後一次分享滿 30 天後，系統會自動刪除邀請碼。',
    },
    {
      q: '如何撤回我分享的 Muse 邀請碼？',
      a: '請寄信到 contact@6yuwei.com，附上你分享的 6 碼邀請碼，並註明希望從本站移除。無需提供帳號或密碼。',
    },
  ],
  related: ['qr-code-generator', 'fancy-text', 'url-encoder'],
  priority: 60,
  updated: '2026-12-24',
});
