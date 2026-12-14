import { defineTool } from '../types';

export default defineTool({
  slug: 'jwt-decoder',
  name: 'JWT 解碼',
  seoTitle: 'JWT 解碼：線上解析 JWT Token 內容與到期時間',
  description:
    '免費線上 JWT 解碼工具，貼上 Token 即可看到 Header 與 Payload 的 JSON 內容，並把 exp、iat、nbf 轉成本地時間、顯示是否過期。只在瀏覽器解碼，Token 不會上傳。',
  category: 'dev',
  icon: 'ShieldCheck',
  keywords: ['JWT 解碼', 'JWT decoder', 'JWT 解析', 'JSON Web Token', 'jwt decode', 'Token 解碼', 'JWT 過期時間'],
  intro: '貼上 JWT，立即看到標頭與酬載的內容、簽發與到期時間，以及這個 Token 現在是否已經過期。',
  howTo: [
    '把 JWT 貼到「貼上 JWT」框中，可以包含開頭的「Bearer 」。',
    '狀態列顯示 Token 是否過期或尚未生效，「標準欄位」表格把 exp、iat、nbf 換算成本地時間。',
  ],
  sections: [
    {
      heading: 'JWT 的結構',
      body: [
        'JWT（RFC 7519）由三段以「.」分隔的字串組成：標頭、酬載與簽章。前兩段只是 Base64URL 編碼，任何人都能解碼閱讀；簽章用來確認內容沒有被竄改。',
        '標頭的 alg 是簽章演算法（例如 HS256、RS256、ES256），kid 指出使用哪一把金鑰；酬載放使用者 ID、角色與時間等聲明。酬載不是加密，請不要放密碼、身分證字號等機密資料。',
      ],
    },
    {
      heading: '常見的標準欄位',
      body: [
        'iss 是簽發者、sub 是主體（通常是使用者 ID）、aud 是預期的接收者、jti 是唯一 ID；exp 是到期時間、nbf 是在此之前無效、iat 是簽發時間。',
        '這三個時間欄位是自 1970-01-01 UTC 起算的「秒數」，不是毫秒；和 JavaScript 的 Date.now() 比較前，要先把秒乘以 1000。',
      ],
    },
    {
      heading: '解碼不等於驗證',
      body: [
        '驗證必須在伺服器端進行：HS256 需要相同的共用密鑰，RS256 或 ES256 使用簽發者公開的公鑰。後端應明確指定可接受的演算法，拒絕 alg 為 none 的 Token，並檢查 exp、nbf、iss 與 aud。',
        'Token 不會傳送到任何伺服器，但有效的 Token 等同登入憑證，不要貼到聊天室或公開的問題回報中；不慎外流時，應立即讓它失效或更換簽章金鑰。',
      ],
    },
  ],
  faq: [
    {
      q: '為什麼別人也能解碼我的 JWT？',
      a: 'JWT 的標頭與酬載本來就可公開閱讀，安全性來自簽章。需要隱藏內容時應改用加密的 JWE。',
    },
    {
      q: 'exp 時間看起來是 1970 年或很遙遠的未來？',
      a: 'exp 應該以秒為單位；簽發端誤用毫秒時，數字會多出三位，換算出來就是很遙遠的年份。',
    },
    {
      q: '顯示「已過期」但伺服器還接受，為什麼？',
      a: '許多伺服器會容許幾十秒到幾分鐘的時鐘誤差（leeway），你電腦的時間也可能與伺服器不同。',
    },
    {
      q: '可以用這個工具驗證簽章嗎？',
      a: '不行。本工具只做解碼，不要求你輸入密鑰，以免機密外流。',
    },
  ],
  related: ['base64', 'json-formatter', 'timestamp-converter', 'hash-generator'],
  priority: 50,
  updated: '2026-10-29',
});
