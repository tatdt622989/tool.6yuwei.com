import { defineTool } from '../types';

export default defineTool({
  slug: 'qr-code-generator',
  name: 'QR Code 產生器',
  seoTitle: 'QR Code 產生器：免費製作網址、Wi-Fi、名片 QR Code',
  description:
    '免費線上 QR Code 產生器，輸入網址、文字、Wi-Fi 密碼、Email、電話或電子名片即可即時產生 QR Code，可調整尺寸、顏色、邊界與容錯等級，下載 PNG 或 SVG 向量檔，不需註冊、沒有浮水印。',
  category: 'generator',
  icon: 'QrCode',
  keywords: ['QR Code 產生器', 'QR Code 製作', 'QRCode 產生', '二維條碼產生器', 'Wi-Fi QR Code', 'QR Code 名片', 'QR code generator'],
  intro: '輸入網址、Wi-Fi 帳密或聯絡資訊，產生可下載的 QR Code，支援自訂顏色與 SVG 向量檔。',
  howTo: [
    '選擇類型：網址、文字、Wi-Fi、Email、電話或名片。',
    '填入內容；Wi-Fi 開放網路選「無密碼」。',
    '視需要調整容錯等級、邊界與顏色。',
    '按「下載 PNG」或「下載 SVG」。',
    '下載後先用手機相機掃描一次，確認內容正確再印刷或分享。',
  ],
  sections: [
    {
      heading: '容錯等級 L、M、Q、H 怎麼選？',
      body: [
        'L 約可修復 7% 的損毀、M 約 15%、Q 約 25%、H 約 30%；等級越高，圖案越密，但掃描後的內容不變。',
        '螢幕或乾淨的印刷品用預設的 M 即可；戶外看板、易磨損的貼紙或中央要放 Logo 時用 Q 或 H；內容很長時可降到 L，讓圖案較疏。',
      ],
    },
    {
      heading: 'Wi-Fi QR Code 與電子名片',
      body: [
        'iPhone 內建相機與多數 Android 手機掃描 Wi-Fi QR Code 後即可一鍵連線，不必手動輸入密碼。',
        '名片模式產生 vCard 3.0，掃描後會開啟「新增聯絡人」畫面。欄位越多圖案越密，印在名片上建議只保留必要欄位。',
      ],
    },
    {
      heading: '印刷尺寸、邊界與顏色建議',
      body: [
        '四周至少保留 4 個模組寬的空白（Quiet Zone），本工具的「邊界」預設就是 4。掃描距離約為邊長的 10 倍，例如 1 公尺外掃描邊長最好有 10 公分；名片上不建議小於 2 公分。',
        '請維持深色前景、淺色背景，反白很多掃描器無法辨識。印刷或設計稿用 SVG，網頁或簡報用 PNG。',
      ],
    },
  ],
  faq: [
    {
      q: '產生的 QR Code 會過期嗎？',
      a: '不會。這是靜態 QR Code，內容直接編碼在圖案裡，只要網址本身有效就能永久使用；缺點是無法事後修改，網址變更需重新產生。',
    },
    {
      q: '可以用在商業用途嗎？',
      a: '可以。QR Code 是 DENSO WAVE 的註冊商標，但規格是公開的 ISO/IEC 18004 國際標準；圖檔也沒有浮水印。',
    },
    {
      q: '為什麼 QR Code 掃不出來？',
      a: '常見原因是對比不足或顏色反轉、尺寸太小、邊界不夠、內容太長。改回黑白、加大尺寸或縮短網址再試一次。',
    },
    {
      q: '中文內容掃描後變成亂碼怎麼辦？',
      a: '只有少數老舊的掃描程式會出現亂碼，換用手機內建相機掃描通常就能解決。',
    },
    {
      q: '輸入的 Wi-Fi 密碼會被上傳嗎？',
      a: '不會，網址、密碼與聯絡資料都不會傳送到任何伺服器。',
    },
  ],
  related: ['url-encoder', 'password-generator', 'image-to-base64', 'birthday-candles', 'led-marquee', 'image-resizer'],
  priority: 80,
  updated: '2026-10-29',
});
