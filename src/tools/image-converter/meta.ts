import { defineTool } from '../types';

export default defineTool({
  slug: 'image-converter',
  name: '圖片格式轉換',
  seoTitle: '圖片格式轉換：PNG 轉 JPG、JPG 轉 WebP 線上批次轉檔',
  description:
    '免費線上圖片格式轉換工具，支援 PNG 轉 JPG、JPG 轉 PNG、WebP 轉 JPG 等互轉，瀏覽器支援時也能輸出 AVIF。可批次轉檔、自訂品質與透明背景顏色，圖片不會上傳到伺服器。',
  category: 'image',
  icon: 'RefreshCw',
  keywords: ['圖片格式轉換', 'PNG 轉 JPG', 'JPG 轉 PNG', 'WebP 轉 JPG', 'JPG 轉 WebP', '圖片轉檔', 'image converter', 'AVIF 轉換'],
  intro: '把圖片轉成 JPG、PNG、WebP 或 AVIF，可一次轉換多張，圖片不會上傳。',
  howTo: [
    '點虛線區塊選圖、拖曳進來或按 Ctrl/Cmd + V 貼上，可一次多張。',
    '在「轉換為」選 JPG、PNG、WebP 或 AVIF。',
    '輸出 JPG、WebP、AVIF 時可調「品質」；轉 JPG 時透明區域會填上「透明區域背景色」。',
  ],
  sections: [
    {
      heading: '常見圖片格式的差異',
      body: [
        'JPG 檔案小、相容性最好，但不支援透明背景，反覆存檔會累積畫質損失。PNG 無損、支援透明背景，適合截圖、Logo 與圖表，但存照片時檔案很大。',
        'WebP 支援有損、無損與透明背景，通常比同畫質的 JPG 或 PNG 更小，主流瀏覽器都已支援。AVIF 壓縮通常比 WebP 更好，但部分較舊的軟體與網站上傳功能還無法開啟。',
      ],
    },
    {
      heading: '什麼時候該轉哪一種格式？',
      body: [
        '只接受 JPG 的報名系統、印刷廠或舊版軟體，轉 JPG 最保險；要透明背景或以文字、線條為主，選 PNG；自己的網站或部落格用 WebP；想要更小且確定使用者的瀏覽器都較新，可試 AVIF。',
        '轉檔無法找回已經失去的畫質：壓縮過的 JPG 轉成 PNG 只會變大。盡量從最原始的檔案轉，避免多次有損轉檔。',
      ],
    },
    {
      heading: '轉檔過程與隱私',
      body: [
        'GIF 動畫只會轉換第一個畫格。轉檔時照片的 EXIF 資訊（包括 GPS 位置）也會一併移除。',
      ],
    },
  ],
  faq: [
    {
      q: 'PNG 轉 JPG 後背景變成白色，可以改顏色嗎？',
      a: '可以，在「透明區域背景色」挑選顏色即可（預設白色）。要保留透明背景，請改轉成 PNG 或 WebP。',
    },
    {
      q: '為什麼沒有 AVIF 選項？',
      a: '要你的瀏覽器能產生 AVIF 才會顯示這個選項；不支援時可先輸出 WebP。',
    },
    {
      q: '可以把 iPhone 的 HEIC 照片轉成 JPG 嗎？',
      a: '可以。直接把 HEIC 或 HEIF 照片拖進來，Chrome、Edge、Safari 都能轉成 JPG、PNG 或 WebP。',
    },
    {
      q: '轉檔會降低畫質嗎？',
      a: '轉成 PNG 不會再損失畫質；JPG、WebP、AVIF 是有損壓縮，品質設在 85 到 95 時肉眼幾乎看不出差別。',
    },
  ],
  related: ['image-compressor', 'image-resizer', 'image-to-base64', 'ascii-art', 'color-converter'],
  priority: 70,
  updated: '2026-10-29',
});
