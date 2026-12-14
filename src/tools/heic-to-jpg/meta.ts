import { defineTool } from '../types';

export default defineTool({
  slug: 'heic-to-jpg',
  name: 'HEIC 轉 JPG',
  seoTitle: 'HEIC 轉 JPG：iPhone 照片批次轉檔（免上傳）',
  description:
    '免費 HEIC 轉 JPG 線上工具，把 iPhone 拍的 HEIC、HEIF 照片批次轉成 JPG 或 PNG，可調整品質、一次打包下載。照片只在瀏覽器內轉檔不會上傳，Windows 打不開 HEIC 檔案也能用。',
  category: 'image',
  icon: 'Smartphone',
  keywords: [
    'HEIC 轉 JPG',
    'heic轉jpg',
    'HEIC 轉檔',
    'HEIC 轉 PNG',
    'HEIC 檔案怎麼開',
    'HEIC 打不開',
    'iPhone 照片轉 JPG',
    'iPhone 照片格式',
    'HEIF 轉 JPG',
    'heic jpg 轉換',
    'heic to jpg',
    'heic converter',
  ],
  intro:
    '把 iPhone 拍的 HEIC 照片批次轉成 JPG 或 PNG，讓 Windows、舊版軟體與各種上傳表單都能開啟。',
  howTo: [
    '選擇或拖曳 HEIC 照片，可一次選多張，.heic、.heif 都可以。',
    '一般照片選 JPG，檔案較小、相容性最好。',
    'JPG 品質建議 85–92。',
    '按「下載」存單張，或按「全部下載（ZIP）」一次存檔。',
  ],
  sections: [
    {
      heading: 'HEIC 是什麼？',
      body: [
        'HEIC 是 iPhone 從 iOS 11 起預設的照片格式，同樣畫質下檔案大約只有 JPG 的一半。',
        'Mac 與 iPhone 能直接開啟，但許多 Windows 電腦、舊版軟體和報名網站只接受 JPG 或 PNG，所以要先轉檔。',
      ],
    },
    {
      heading: '讓 iPhone 直接拍 JPG',
      body: [
        '到「設定」>「相機」>「格式」改成「最相容」，之後拍的照片就是 JPG，但檔案約變成兩倍大；已經拍好的 HEIC 不會自動轉換。',
        '「設定」>「照片」>「傳輸到 Mac 或 PC」選「自動」，用傳輸線匯入電腦時會自動轉成 JPG。',
      ],
    },
    {
      heading: 'Windows 打不開 HEIC 檔案怎麼辦？',
      body: [
        'Windows 10 與 Windows 11 要從 Microsoft Store 安裝「HEIF 影像延伸模組」和「HEVC 視訊延伸模組」才能讀取，後者在多數地區需付少許費用。',
        '裝好後 Office、舊版繪圖軟體或網頁上傳仍可能不認得 HEIC，直接轉成 JPG 最省事。',
      ],
    },
    {
      heading: 'JPG 還是 PNG？品質要設多少？',
      body: [
        '照片轉 JPG 最合適，品質 90 左右肉眼幾乎看不出差異。轉出的 JPG 通常比 HEIC 大，例如 2 MB 的 HEIC 可能變成 3 到 4 MB，這是正常現象。',
        'PNG 不損失畫質，但檔案常是 JPG 的三到五倍，只建議需要後製時使用。',
        '轉檔後原本的 EXIF 資訊（拍攝時間、相機型號與 GPS 位置）不會保留。',
      ],
    },
  ],
  faq: [
    {
      q: 'HEIC 轉 JPG 會上傳我的照片嗎？',
      a: '不會，照片不會傳送到任何伺服器。',
    },
    {
      q: '原況照片（Live Photo）可以轉嗎？',
      a: '可以，會轉出靜態畫面；動態部分是另外的 MOV 影片檔，不在 HEIC 裡。',
    },
    {
      q: '一次可以轉幾張？轉檔很慢正常嗎？',
      a: '沒有張數限制。Chrome、Edge 一張 1200 萬畫素的照片約需數秒，手機上建議每次 20 張以內。',
    },
  ],
  related: ['image-converter', 'image-compressor', 'image-resizer', 'id-watermark', 'image-to-pdf', 'image-crop'],
  priority: 88,
  updated: '2026-10-29',
});
