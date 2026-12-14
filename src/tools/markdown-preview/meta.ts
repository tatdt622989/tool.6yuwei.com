import { defineTool } from '../types';

export default defineTool({
  slug: 'markdown-preview',
  name: 'Markdown 預覽',
  seoTitle: 'Markdown 預覽：線上編輯器與 HTML 即時轉換',
  description:
    '免費線上 Markdown 編輯器，左側輸入、右側即時預覽，支援 GFM 表格、待辦清單與程式碼區塊，可複製轉換後的 HTML，或下載 .md 與 .html 檔案。內容只存在你的瀏覽器。',
  category: 'dev',
  icon: 'FileText',
  keywords: ['Markdown 預覽', 'Markdown 編輯器', 'Markdown 轉 HTML', 'markdown editor', 'markdown preview', 'MD 編輯器', 'Markdown 語法'],
  intro: '邊寫 Markdown 邊看排版結果，完成後可以複製 HTML，或下載成 .md 與 .html 檔案。',
  howTo: [
    '在「Markdown」編輯區輸入內容，或按「載入範例」看常用語法。',
    '希望單一換行就換行，勾選「單一換行也換行」。',
    '按「複製 HTML」貼到部落格或 CMS，或下載 .md、.html 檔。',
  ],
  sections: [
    {
      heading: 'Markdown 常用語法',
      body: [
        '標題在行首加 # 到 ######；**文字** 是粗體，*文字* 是斜體，`程式碼` 是行內程式碼。',
        '- 或 * 開頭是無序清單，1. 開頭是有序清單；連結寫成 [文字](網址)，圖片是 ![說明](圖片網址)；> 開頭是引用，三個反引號 ``` 包住的是程式碼區塊，單獨一行 --- 是分隔線。',
      ],
    },
    {
      heading: 'GitHub 風格 Markdown（GFM）',
      body: [
        '支援表格、刪除線 ~~文字~~、待辦清單 - [ ] 與 - [x]，以及自動連結網址。表格以 | 分隔欄位，第二行的 --- 分隔標題列，加上冒號可以設定靠左、置中或靠右。',
        '標準 Markdown 中，段落內的單一換行會被視為空格；要換行請空一行、在行尾加兩個空格，或勾選「單一換行也換行」，效果與 GitHub 的留言框相同。',
      ],
    },
    {
      heading: '輸出的 HTML 安全嗎？',
      body: [
        '預覽、「複製 HTML」與下載的檔案都已移除 script、事件屬性等危險內容。',
      ],
    },
  ],
  faq: [
    {
      q: '我寫的內容會保存嗎？',
      a: '會自動保存在你目前使用的瀏覽器中，換裝置或清除瀏覽器資料後就不會存在，重要內容請下載 .md 備份。在公用電腦上使用，離開前請按「清除」。',
    },
    {
      q: '可以轉成 Word 或 PDF 嗎？',
      a: '下載 .html 後用瀏覽器「列印」另存為 PDF；或用 Word 開啟 HTML 檔再另存為 .docx。',
    },
    {
      q: '支援數學公式或流程圖嗎？',
      a: '目前不支援 LaTeX 數學公式與 Mermaid 圖表，這些語法會以原始文字顯示。',
    },
  ],
  related: ['html-entities', 'word-counter', 'json-formatter', 'text-diff'],
  priority: 45,
  updated: '2026-10-29',
});
