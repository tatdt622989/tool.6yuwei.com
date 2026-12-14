import { defineTool } from '../types';

export default defineTool({
  slug: 'html-entities',
  name: 'HTML 跳脫字元轉換',
  seoTitle: 'HTML 跳脫字元轉換：HTML Entities 編碼與解碼',
  description:
    '免費線上 HTML 跳脫字元轉換工具，把 < > & " 等特殊字元轉成 &lt; &amp; 等實體，或將 &#20013; &copy; 還原成文字，支援具名、十進位與十六進位格式，附常用實體對照表。',
  category: 'dev',
  icon: 'CodeXml',
  keywords: ['HTML 跳脫字元', 'HTML entities', 'HTML 實體', 'HTML escape', 'HTML 編碼', 'HTML 特殊字元', 'html decode'],
  intro: '把程式碼或文字中的 < > & 等特殊字元轉成 HTML 實體，安全地放進網頁；也能把 &lt; &#20013; 這類實體還原成原本的文字。',
  howTo: [
    '選擇「編碼（跳脫）」或「解碼（還原）」。',
    '編碼時選「僅特殊字元」（& < > " \'）或「含所有非 ASCII」，再選具名、十進位或十六進位。',
    '在輸入框貼上內容，按「複製結果」。',
  ],
  sections: [
    {
      heading: '為什麼需要跳脫 HTML 字元？',
      body: [
        '在 HTML 中，< 代表標籤開始、& 代表實體開始、引號包住屬性值；要在網頁上顯示這些字元本身，必須寫成 &lt;、&amp;、&quot; 等實體。',
        '把使用者輸入直接插入網頁而沒有跳脫，是跨站腳本攻擊（XSS）最常見的成因，至少要跳脫 & < > " \' 這五個字元。實務上應交給框架或範本引擎自動處理。',
      ],
    },
    {
      heading: '具名實體與數字實體',
      body: [
        '&copy;、&#169;、&#xA9; 都代表「©」。具名實體好讀，但只有部分字元有名稱；數字實體可以表示任何 Unicode 字元，例如「中」是 &#20013;。',
        '&apos; 是 HTML5 才加入的，舊的 HTML 4 與部分電子郵件軟體不認得，所以編碼時使用 &#39;。實體必須以分號結尾，沒有分號的寫法不會被轉換。',
      ],
    },
    {
      heading: '什麼時候要轉換所有非 ASCII 字元？',
      body: [
        '現代網頁幾乎都使用 UTF-8，中文可以直接寫在 HTML 中，不需要轉成實體。只有檔案或系統只能處理 ASCII 時，才選「含所有非 ASCII」。',
      ],
    },
  ],
  faq: [
    {
      q: '&nbsp; 和一般空格有什麼不同？',
      a: '&nbsp; 是不換行空格，瀏覽器不會在它的位置換行，連續多個也不會合併成一個；常用於讓「100 元」不被拆到兩行。',
    },
    {
      q: '為什麼網頁上出現 &amp;amp; 這種文字？',
      a: '這是內容被跳脫了兩次。請檢查程式是否重複呼叫跳脫函式，或資料庫裡已經存了跳脫後的內容。',
    },
    {
      q: 'URL 中的 & 也要跳脫嗎？',
      a: '寫在 HTML 屬性中的網址，依規範應把 & 寫成 &amp;，例如 href="page?a=1&amp;b=2"。',
    },
  ],
  related: ['url-encoder', 'markdown-preview', 'base64', 'fullwidth-halfwidth'],
  priority: 35,
  updated: '2026-10-29',
});
