import { defineTool } from '../types';

export default defineTool({
  slug: 'color-converter',
  name: '色碼轉換',
  seoTitle: '色碼轉換：HEX、RGB、HSL、OKLCH 互轉與對比度檢查',
  description:
    '免費線上色碼轉換器，輸入 HEX、RGB、HSL 或 OKLCH 任一格式即可互相轉換，內建調色盤，並計算與白色、黑色文字的對比度，標示是否通過 WCAG AA 與 AAA 無障礙標準。',
  category: 'dev',
  icon: 'Palette',
  keywords: ['色碼轉換', 'HEX 轉 RGB', 'RGB 轉 HEX', '色碼表', 'color converter', 'HSL', 'OKLCH', '對比度檢查'],
  intro: '輸入任何一種色碼，立即得到 HEX、RGB、HSL 與 OKLCH 四種寫法，並檢查放上白字或黑字時是否符合 WCAG 對比度標準。',
  howTo: [
    '在「輸入任意色碼」輸入 #2456e3、rgb(36, 86, 227)、hsl(224, 77%, 52%) 或 oklch() 等格式，也可以點左側色塊挑色。',
    '在「對比度檢查」看白字與黑字的對比度，以及 AA、AAA 是否通過。',
  ],
  sections: [
    {
      heading: 'HEX、RGB、HSL、OKLCH 有什麼不同？',
      body: [
        'HEX 與 RGB 是同一件事：紅、綠、藍各 0 到 255，HEX 寫成十六進位，例如 rgb(36, 86, 227) 就是 #2456e3。有透明度時，HEX 多加兩位（#2456e380），RGB 寫成 rgb(36 86 227 / 0.5)。',
        'HSL 用色相、飽和度與亮度描述，方便調深淺，但同樣 50% 亮度的黃色看起來遠比藍色亮。OKLCH 的 L 是感知亮度，調整時各色明暗變化較一致，適合建立設計系統的色階。',
      ],
    },
    {
      heading: 'WCAG 對比度怎麼計算？',
      body: [
        '對比度＝（較亮者的相對亮度 + 0.05）÷（較暗者 + 0.05），範圍 1:1 到 21:1；相對亮度依紅、綠、藍 0.2126、0.7152、0.0722 加權。',
        '一般內文 AA 需 4.5:1、AAA 需 7:1；18pt（約 24px）以上，或 14pt（約 18.66px）以上粗體的大字，分別降為 3:1 與 4.5:1。#777777 在白底只有約 4.48:1，改成 #767676 就能通過 AA。',
      ],
    },
    {
      heading: '按鈕該用白字還是黑字？',
      body: [
        '對比度較高的那一種文字顏色比較好讀。中等亮度的底色（例如橘色、亮綠色）常常白字黑字都只勉強及格，這時把底色調深或調淺會比較好。',
      ],
    },
  ],
  faq: [
    {
      q: 'HEX 色碼可以用 3 位數嗎？',
      a: '可以。#f60 是 #ff6600 的縮寫；4 位數的 #f608 含透明度，等於 #ff660088。',
    },
    {
      q: '為什麼 HSL 轉回 HEX 會差 1？',
      a: 'HSL 數值四捨五入後再轉回 0 到 255，可能差 1。需要精確色值時，請以 HEX 或 RGB 為準。',
    },
    {
      q: '所有瀏覽器都支援 OKLCH 嗎？',
      a: '主流瀏覽器的新版本都支援，較舊的不支援。正式網站可以先寫一行 HEX 或 RGB 作為備援。',
    },
    {
      q: '可以輸入顏色名稱，例如 red 嗎？',
      a: '目前不支援，請改用色碼，例如 red 是 #ff0000、white 是 #ffffff。',
    },
  ],
  related: ['image-converter', 'html-entities', 'markdown-preview', 'bead-pattern', 'json-formatter'],
  priority: 60,
  updated: '2026-10-29',
});
