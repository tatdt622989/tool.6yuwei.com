import { defineTool } from '../types';

export default defineTool({
  slug: 'pdf-to-image',
  name: 'PDF 轉圖片',
  seoTitle: 'PDF 轉 JPG：PDF 轉圖片、PNG 線上免費轉檔（免上傳）',
  description:
    '免費 PDF 轉 JPG 工具，把 PDF 每一頁轉成 JPG 或 PNG 圖片，可選 72 到 300 DPI 解析度與頁面範圍，單張下載或打包 ZIP。全程在瀏覽器內轉換，檔案不會上傳到伺服器。',
  category: 'pdf',
  icon: 'Images',
  keywords: [
    'PDF 轉 JPG',
    'pdf轉jpg',
    'PDF 轉圖片',
    'pdf轉圖片',
    'PDF 轉 PNG',
    'pdf轉png',
    'PDF 轉圖檔',
    'PDF 轉照片',
    'pdf 轉 jpg 手機',
    'pdf to jpg',
    'pdf to image',
  ],
  intro: '把 PDF 的每一頁轉成 JPG 或 PNG 圖片，方便傳 LINE、貼到簡報或社群。',
  howTo: [
    '選擇或拖曳 PDF，會自動開始轉換。',
    '選擇 JPG 或 PNG，以及解析度 72、150、200 或 300 DPI；選 JPG 時可調整品質。',
    '按「全部下載（ZIP）」一次存下所有圖片，或在每張圖片下方單張下載。',
  ],
  sections: [
    {
      heading: 'DPI 是什麼？要選多少？',
      body: [
        'DPI 是每英吋包含的像素數，轉成圖片時像素數＝頁面英吋數 × DPI。以 A4 為例，150 DPI 是 1240 × 1753 像素，300 DPI 是 2480 × 3507 像素；DPI 加倍，像素總數變成 4 倍。',
        '在螢幕上看、傳 LINE 或貼到社群，150 DPI 已經相當清楚；需要放大看小字選 200；要列印選 300；72 DPI 檔案最小，適合做縮圖。',
      ],
    },
    {
      heading: 'JPG 和 PNG 怎麼選？',
      body: [
        'JPG 檔案小、相容性最好，適合照片、掃描文件，以及要傳給別人或上傳到有大小限制的系統；品質預設 90，通常看不出與原稿的差別。',
        'PNG 是無損格式，文字、表格與線條最銳利，適合簡報、圖表或之後還要再編輯的素材，但檔案通常比 JPG 大好幾倍。',
      ],
    },
    {
      heading: '轉成圖片後的限制',
      body: [
        '轉出的是圖片，文字無法再被選取、搜尋或用 Word 編輯；需要保留文字時，請直接分享 PDF。需要開啟密碼的 PDF 無法轉換，只限制列印或複製的 PDF 通常可以正常轉換。',
      ],
    },
    {
      heading: '常見用途',
      body: [
        '把講義或簡報的某幾頁貼到 LINE 群組或 Instagram、把電子發票或繳費單存在手機相簿、把 PDF 型錄轉成商品圖片上架，都是常見的用法。',
      ],
    },
  ],
  faq: [
    {
      q: 'PDF 轉 JPG 會上傳檔案嗎？',
      a: '不會，檔案不會離開你的裝置。',
    },
    {
      q: '轉出來的圖片不夠清楚怎麼辦？',
      a: '把解析度調高到 200 或 300 DPI，並選擇 PNG 或把 JPG 品質調高；文字會更銳利，但檔案也會變大。',
    },
    {
      q: '可以只轉其中幾頁嗎？',
      a: '可以，在「頁面範圍」輸入例如 1-3,5,8-10，就只會轉換這些頁面；留空則轉換全部頁面。',
    },
    {
      q: '手機可以把 PDF 轉成圖片嗎？',
      a: '可以，在手機瀏覽器開啟本頁並選取 PDF 即可。頁數很多時建議選 150 DPI 並分段轉換。',
    },
  ],
  related: ['image-to-pdf', 'pdf-split', 'pdf-merge', 'image-compressor', 'image-converter'],
  priority: 88,
  updated: '2026-10-29',
});
