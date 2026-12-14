import { defineTool } from '../types';

export default defineTool({
  slug: 'json-formatter',
  name: 'JSON 格式化',
  seoTitle: 'JSON 格式化：線上 JSON 排版、驗證與壓縮工具',
  description:
    '免費線上 JSON 格式化工具，貼上即可美化排版、壓縮成一行、依鍵名排序，並即時驗證語法，錯誤會標出第幾行第幾欄與原因。資料只在瀏覽器處理，不會上傳。',
  category: 'dev',
  icon: 'Braces',
  keywords: ['JSON 格式化', 'JSON formatter', 'JSON 驗證', 'JSON 排版', 'JSON beautify', 'JSON 壓縮', 'JSON validator'],
  intro: '把 JSON 排成有縮排的結構或壓縮成一行，語法有錯時指出第幾行第幾欄出了什麼問題。',
  howTo: [
    '把 JSON 貼到「輸入 JSON」框，或按「載入範例」。',
    '選「格式化」（2 空格、4 空格或 Tab 縮排）或「壓縮」。',
    '需要固定順序時勾選「依鍵名排序」。',
  ],
  sections: [
    {
      heading: 'JSON 的基本語法規則',
      body: [
        'JSON 是 RFC 8259 定義的資料交換格式，只有六種值：物件 {}、陣列 []、字串、數字、true／false 與 null。鍵名必須用雙引號包住。',
        'JSON 比 JavaScript 嚴格：不能用單引號、最後一個成員後面不能有逗號，也不支援註解、undefined、NaN、Infinity 與十六進位數字。字串中的換行要寫成 \\n。',
      ],
    },
    {
      heading: '最常見的 JSON 錯誤',
      body: [
        '從網頁或通訊軟體複製時，雙引號可能被換成全形或彎引號（“ ”），JSON 無法辨識；長資料中也常見少一個逗號或括號沒有成對。',
        '錯誤位置是解析器第一次無法繼續的地方，實際原因有時在前一行，例如上一行少了逗號；指向最後一行通常代表前面有括號或引號沒有關閉。',
      ],
    },
    {
      heading: '格式化、壓縮與排序的用途',
      body: [
        '格式化加入縮排與換行，方便閱讀與除錯；壓縮移除所有不必要的空白，適合放進設定值或網路傳輸。兩者內容完全相同，只差在空白字元。',
        '依鍵名排序能讓內容相同、順序不同的兩份 JSON 輸出一致，方便用文字比對找差異。看起來像整數的鍵名（例如 "1"、"20"）會固定排在最前面；值與陣列順序不會改變。',
      ],
    },
  ],
  faq: [
    {
      q: '為什麼很大的數字格式化後變了？',
      a: '超過 9007199254740991（2 的 53 次方減 1）的整數會失去精度。訂單編號、雪花 ID 這類長整數請在 JSON 中以字串表示。',
    },
    {
      q: 'JSON 可以加註解嗎？',
      a: '標準 JSON 不支援註解，需要的話可以改用 JSONC、JSON5 或 YAML。',
    },
    {
      q: '縮排要用 2 個空格還是 4 個？',
      a: '兩者都正確。前端專案多用 2 個空格，Python 的 json.dumps 範例常見 4 個空格，團隊內統一即可。',
    },
  ],
  related: ['text-diff', 'base64', 'jwt-decoder', 'url-encoder'],
  priority: 75,
  updated: '2026-10-29',
});
