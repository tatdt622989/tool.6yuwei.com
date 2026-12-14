import { defineTool } from '../types';

export default defineTool({
  slug: 'lorem-ipsum',
  name: '假文產生器',
  seoTitle: '中文假文產生器：Lorem ipsum 與繁體中文填充文字',
  description:
    '免費線上假文產生器，可產生自然通順的繁體中文假文或經典 Lorem ipsum，依段落、句數或字數指定長度，並可加上 HTML 段落標籤，適合網頁設計、排版與版面測試。',
  category: 'text',
  icon: 'Pilcrow',
  keywords: ['假文產生器', '中文假文', 'Lorem ipsum', '亂數假文', '填充文字', '佔位文字', 'placeholder text', 'lorem ipsum 中文'],
  intro: '選擇中文或 Lorem ipsum，指定段落、句數或字數，就能立即產生可直接複製的假文。',
  howTo: [
    '在「語言」選「中文假文」或「Lorem ipsum」。',
    '在「產生方式」選段落、句子或字數，並輸入數量。',
    '需要放進 HTML 時勾選「加上 <p> 標籤」，每一段會以 <p></p> 包住。',
  ],
  sections: [
    {
      heading: '什麼是假文？為什麼設計時需要它',
      body: [
        '假文是正式內容完成前用來填滿版面的示意文字，用來檢查字體、行距、欄寬、斷行與卡片高度，也讓審稿時專注在版面本身。',
      ],
    },
    {
      heading: '中文版面為什麼要用中文假文？',
      body: [
        '中文是等寬的方塊字，詞與詞之間沒有空格，標點佔一個全形字寬，還有避頭尾規則。用 Lorem ipsum 測試中文網站，看不出真實的行長、標點位置與段落密度。',
        '中文假文內容保持中性，不含人名、品牌或數字，審稿時不會引起不必要的討論。',
      ],
    },
    {
      heading: '依字數產生的計算方式',
      body: [
        '選「字數」時，中文假文會產生剛好指定的字數，標點符號也算一個字，最後一定以句號結尾，適合測試商品簡介、文章摘要或社群貼文預覽這類有字數限制的欄位。',
        'Lorem ipsum 的字數模式以英文字元計算，不會切斷單字，所以實際字元數可能比設定值少幾個；需要固定單字數時改用「單字」模式。',
      ],
    },
  ],
  faq: [
    {
      q: 'Lorem ipsum 是什麼意思？',
      a: '它是從西塞羅的拉丁文著作刪改、打亂而來，沒有實際意義，所以適合當作不會讓人分心的假文。',
    },
    {
      q: '產生的中文假文可以商業使用嗎？',
      a: '可以。中文句子是本站原創的中性內容，Lorem ipsum 源自公共領域的古典文本；正式上線前記得換成真實內容。',
    },
    {
      q: '字數有包含標點符號嗎？',
      a: '有，例如設定 100 字就會產生剛好 100 個字元（含句號）的內容。',
    },
  ],
  related: ['word-counter', 'random-number', 'password-generator', 'markdown-preview', 'image-resizer'],
  priority: 30,
  updated: '2026-10-29',
});
