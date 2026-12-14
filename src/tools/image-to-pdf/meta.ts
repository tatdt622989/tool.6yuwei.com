import { defineTool } from '../types';

export default defineTool({
  slug: 'image-to-pdf',
  name: '圖片轉 PDF',
  seoTitle: 'JPG 轉 PDF：圖片、照片合併成一個 PDF（免上傳）',
  description:
    '免費 JPG 轉 PDF 工具，把多張照片、截圖或掃描圖合併成一個 PDF，可拖曳排序、選擇 A4 或 Letter、直橫方向與邊界。JPG 直接放入不重新壓縮，圖片只在瀏覽器內處理不會上傳。',
  category: 'pdf',
  icon: 'FileImage',
  keywords: [
    'JPG 轉 PDF',
    'jpg轉pdf',
    '圖片轉 PDF',
    '圖片轉pdf',
    '照片轉 PDF',
    'PNG 轉 PDF',
    'png轉pdf',
    '圖片合併成 PDF',
    '多張圖片轉 PDF',
    '截圖轉 PDF',
    'image to pdf',
    'jpg to pdf',
  ],
  intro: '把多張 JPG、PNG 照片或截圖依順序做成一個 PDF，每張圖片一頁。',
  howTo: [
    '選擇、拖曳或按 Ctrl/Cmd + V 貼上圖片，可一次選多張。',
    '選擇「紙張大小」（A4、Letter 或符合圖片）、「方向」與「邊界」。',
    '拖曳或按上下箭頭調整頁面順序。',
    '按「轉成 PDF 並下載」。',
  ],
  sections: [
    {
      heading: '紙張大小怎麼選？',
      body: [
        'A4（210 × 297 mm）是台灣最常用的紙張，Letter（8.5 × 11 英吋）是美國常用的尺寸；圖片會等比例縮放並置中，不會被裁切或變形。',
        '「符合圖片」讓每一頁和圖片一樣大、沒有白邊，適合手機截圖與長圖。',
      ],
    },
    {
      heading: '轉成 PDF 會變模糊嗎？',
      body: [
        '不會。JPG 直接放進 PDF、不重新壓縮，畫質與原圖相同，PDF 大小大約等於所有 JPG 相加；PNG 以無損方式放入。',
        '手機直拍的照片會正確轉正。PDF 太大無法上傳時，先用「圖片壓縮」或「圖片縮放」縮小照片再轉檔。',
      ],
    },
  ],
  faq: [
    {
      q: '圖片會被上傳嗎？',
      a: '不會，圖片不會傳送到任何伺服器。',
    },
    {
      q: 'iPhone 的 HEIC 照片可以直接轉 PDF 嗎？',
      a: '可以，直接加入即可。',
    },
    {
      q: '有張數限制嗎？',
      a: '沒有張數限制，也不會加上浮水印。',
    },
  ],
  related: ['pdf-merge', 'heic-to-jpg', 'image-compressor', 'id-watermark', 'pdf-to-image', 'image-resizer'],
  priority: 90,
  updated: '2026-10-29',
});
