import { defineTool } from '../types';

export default defineTool({
  slug: 'case-converter',
  name: '大小寫轉換',
  seoTitle: '英文大小寫轉換：一鍵轉大寫、小寫、駝峰與底線命名',
  description:
    '免費線上英文大小寫轉換器，可一鍵轉成全部大寫、全部小寫、標題大寫、句首大寫，以及 camelCase、PascalCase、snake_case、kebab-case 等程式命名格式，即時轉換並可直接複製。',
  category: 'text',
  icon: 'CaseSensitive',
  keywords: ['大小寫轉換', '英文大小寫轉換', '英文轉大寫', '大寫轉小寫', 'case converter', 'camelCase 轉換', 'snake_case', '駝峰命名'],
  intro: '貼上英文或變數名稱，選一種格式就能立即轉換：全部大寫、標題大寫、句首大寫，或是寫程式常用的駝峰、底線與連字號命名。',
  howTo: [
    '在「轉換格式」點選想要的樣式，例如 Title Case 或 snake_case。',
    '想接著轉成另一種格式，按「以結果取代輸入」再選新的樣式。',
  ],
  sections: [
    {
      heading: '常見英文大小寫格式',
      body: [
        '全部大寫常用於縮寫與警告標語；句首大寫只把每句第一個字母大寫，用於一般內文與按鈕文字。',
        '標題大寫把主要單字的字首大寫，冠詞、連接詞與短介系詞（a、an、the、and、of、in、on、to 等）維持小寫，但放在開頭或結尾時仍會大寫。各寫作手冊對介系詞長度的規定略有不同，正式出版前請依所用規範確認。',
      ],
    },
    {
      heading: '程式命名慣例：camelCase、snake_case 與 kebab-case',
      body: [
        'camelCase 用於 JavaScript、Java 變數與函式；PascalCase 用於類別與 React 元件；snake_case 是 Python 與資料庫欄位的慣例；CONSTANT_CASE 用在常數與環境變數；kebab-case 常見於網址路徑、CSS class 與檔案名稱。',
        '原本的格式會自動辨識，例如 XMLHttpRequest 會轉成 xml_http_request。',
      ],
    },
    {
      heading: '轉換時的小細節',
      body: [
        '標題大寫與句首大寫會保留 HTML、NASA 等縮寫，以及 iPhone、JavaScript 這種中間有大寫的字；整段都是大寫時會先轉小寫再處理。數字與標點會原樣保留。',
      ],
    },
  ],
  faq: [
    {
      q: 'Title Case 和 Sentence case 差在哪？',
      a: 'Title Case 把標題中每個主要單字的字首大寫，例如 The Lord of the Rings；Sentence case 只有句子第一個字母大寫，例如 The lord of the rings。',
    },
    {
      q: 'camelCase 和 PascalCase 有什麼不同？',
      a: '差別只在第一個字母：camelCase 開頭小寫（userName），PascalCase 開頭大寫（UserName）。',
    },
    {
      q: '可以一次轉換很多個變數名稱嗎？',
      a: '可以，每行放一個名稱，會逐行轉換，換行會保留。',
    },
    {
      q: '有中文字會怎樣？',
      a: '中文沒有大小寫，會保留原樣；在程式命名格式中，中文會被當成一個單字，以底線或連字號和其他單字相連。',
    },
  ],
  related: ['word-counter', 'line-tools', 'fullwidth-halfwidth', 'regex-tester', 'json-formatter'],
  priority: 55,
  updated: '2026-10-29',
});
