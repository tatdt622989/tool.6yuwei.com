import { defineTool } from '../types';

export default defineTool({
  slug: 'fancy-text',
  name: 'IG 字體產生器',
  seoTitle: 'IG 字體產生器：特殊英文字體、花體字一鍵複製',
  description:
    '免費 IG 字體產生器，輸入英文或數字即可轉成粗體、斜體、草寫花體、哥德體、空心體、圓圈字、刪除線、上下顛倒等 25 種特殊字體，一鍵複製貼到 IG 簡介、Threads、Discord。',
  category: 'text',
  icon: 'WandSparkles',
  keywords: [
    'IG字體',
    'ig 字體',
    'IG 字體產生器',
    'IG字體轉換',
    '特殊字體',
    '英文特殊字體',
    '特殊英文字體',
    '花體英文',
    '英文花體字',
    '草寫英文',
    '字體產生器',
    'IG簡介字體',
    'ig粗體',
    'Threads 字體',
    '粗體英文',
    '刪除線文字',
    'fancy text',
    'font generator',
  ],
  intro: '輸入英文或數字，立即轉成 25 種特殊字體，點「複製」就能貼到 IG 個人簡介、Threads 貼文、Discord 暱稱等地方。',
  howTo: [
    '在「輸入英文或數字」欄位打上你的名字、帳號或一句話。',
    '找到喜歡的樣式按右側「複製」，再到 IG「編輯個人檔案」的名稱或個人簡介欄位貼上。',
  ],
  sections: [
    {
      heading: 'IG 特殊字體的原理：不是字型，而是 Unicode 符號',
      body: [
        'IG、Threads 等平台不能自己選字型，這些「特殊字體」其實是長得像英文字母的 Unicode 字元，所以複製貼上後在別人的手機上也會顯示同樣的樣子，不需要對方安裝字型。',
      ],
    },
    {
      heading: '可以用在哪裡？IG、Threads、Discord 實用技巧',
      body: [
        'IG 的「名稱」與「個人簡介」、Threads 與 Facebook 貼文、Discord 暱稱與訊息、YouTube 留言、LINE 狀態消息都可以貼上特殊字體。',
        '這些字元在部分系統中每個字會算成 2 個字元長度，名稱或簡介有字數上限時可能比預期更快用完。',
      ],
    },
    {
      heading: '無障礙提醒：螢幕閱讀器會怎麼念？',
      body: [
        '螢幕閱讀器（如 VoiceOver、TalkBack）讀到這些字元時，常會逐字念出「數學粗體大寫 H……」，或直接略過不念。',
        '特殊字體只適合當點綴；聯絡方式、價格、網址與 Email 一定要用一般文字，也不適合拿來當密碼或帳號。',
      ],
    },
    {
      heading: '各種字體怎麼選？',
      body: [
        '想要醒目又穩定，選粗體或無襯線粗體；名字與品牌標語適合草寫體；哥德體帶有復古風格；空心體與等寬體適合科技感帳號。實心圓圈與方框只有大寫字母。',
        '刪除線、底線與斜線在不同 App 中的位置可能略有偏移；上下顛倒會反轉字母順序，適合趣味用途。',
      ],
    },
  ],
  faq: [
    {
      q: '為什麼朋友看到的是方框或問號？',
      a: '代表對方裝置的字型缺少這個字元，常見於較舊的手機或電腦。粗體、斜體、無襯線體的支援度最高。',
    },
    { q: '可以把中文變成特殊字體嗎？', a: '不行，中文沒有對應字元，只能搭配刪除線、底線或斜線效果使用。' },
    {
      q: 'Hashtag 可以用特殊字體嗎？',
      a: '不建議。#𝐋𝐨𝐯𝐞 搜尋不到 #Love 的貼文，也無法進入熱門標籤，hashtag 請用一般文字。',
    },
    {
      q: 'IG 帳號（用戶名稱）可以用特殊字體嗎？',
      a: '不行。IG 用戶名稱只接受英文字母、數字、底線與句點，特殊字體只能放在「名稱」與「個人簡介」。',
    },
  ],
  related: ['case-converter', 'fullwidth-halfwidth', 'word-counter', 'ascii-art', 'led-marquee', 'zh-convert', 'lorem-ipsum'],
  priority: 75,
  updated: '2026-10-29',
});
