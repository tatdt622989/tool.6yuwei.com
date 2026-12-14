import { defineTool } from '../types';

export default defineTool({
  slug: 'base64',
  name: 'Base64 エンコード・デコード',
  seoTitle: 'Base64 デコード・エンコード：日本語も文字化けしない変換ツール',
  description:
    'Base64 のデコードとエンコードを無料で行えるオンライン変換ツールです。日本語や絵文字も UTF-8 で文字化けせずに変換でき、URL-safe（base64url）やパディングなしの文字列にも対応しています。',
  category: 'dev',
  icon: 'Code',
  keywords: [
    'base64 デコード',
    'base64 エンコード',
    'base64 変換',
    'Base64 デコード オンライン',
    'base64 日本語',
    'base64 文字化け',
    'base64 decode',
    'base64 encode',
    'base64url',
    'base64 URL-safe',
    'base64 文字列 変換',
    'base64 とは',
  ],
  intro: 'テキストを Base64 に変換したり、Base64 を元の文字列に戻したりでき、日本語や絵文字も文字化けしません。',
  howTo: [
    'エンコード時は「URL-safe（- _）」と「末尾の = を削除」をオンにすると、URL や JWT にそのまま使える形式になります。',
    '「結果を逆変換」で元に戻るか確認できます。',
  ],
  sections: [
    {
      heading: 'Base64 とは',
      body: [
        'Base64 は RFC 4648 で定められたエンコード方式で、バイナリデータを A–Z、a–z、0–9、+、/ の 64 種類の文字で表します。3 バイトを 4 文字に変換し、端数は = で埋めるため、サイズは元のデータの約 4/3 倍（約 33% 増）になります。',
      ],
    },
    {
      heading: '日本語を Base64 にすると文字化けする理由',
      body: [
        'ブラウザ標準の btoa() はコードポイント 0〜255 の文字しか扱えないため、日本語を渡すとエラーになります。文字列を UTF-8 のバイト列に変換してから Base64 にするのが正しく、「日本語」は 5pel5pys6Kqe となり、Python や Node.js、PHP の結果と一致します。',
      ],
    },
    {
      heading: '標準の Base64 と URL-safe Base64（base64url）',
      body: [
        '+ と / は URL の中で特別な意味を持ち、= もクエリの区切りと誤解されがちなため、RFC 4648 第 5 章で + を -、/ を _ に置き換え、末尾の = を省略できる base64url が定められています。JWT や OAuth の PKCE、各種トークンで使われる形式です。',
        'このツールはデコード時に両方の形式を判別し、パディングの有無や途中の改行（MIME の 76 文字ごとの改行など）も気にせず貼り付けられます。',
      ],
    },
    {
      heading: 'コマンドで変換する場合',
      body: [
        'macOS や Linux では echo -n "hello" | base64 で aGVsbG8= に、echo aGVsbG8= | base64 --decode（古い macOS では -D）で元に戻せます。-n を付け忘れると末尾の改行まで変換され、aGVsbG8K になります。',
      ],
    },
  ],
  faq: [
    {
      q: 'Base64 でパスワードを暗号化できますか？',
      a: 'できません。Base64 は誰でもすぐに元に戻せます。データを守るには暗号化を、パスワードの保存には bcrypt や Argon2 などのハッシュ関数を使ってください。',
    },
    {
      q: 'デコードすると文字化けします。なぜですか？',
      a: '元のデータが UTF-8 のテキストではない可能性があります。Shift_JIS や ISO-2022-JP などの別の文字コード、画像・PDF などのバイナリ、または文字列の一部しかコピーできていない場合です。',
    },
    {
      q: '「UTF-8 のテキストではありません」と表示されました。',
      a: '中身が画像や PDF、ZIP などのファイルです。先頭 64 バイトの 16 進数で、ff d8 ff なら JPEG、89 50 4e 47 なら PNG、25 50 44 46 なら PDF と判別できます。',
    },
    {
      q: '末尾の = や == は何ですか？',
      a: 'パディングです。最後のブロックが 1〜2 バイトしかないとき、= を 1〜2 個付けて長さを 4 の倍数にそろえます。このツールは = のない文字列もデコードできます。',
    },
    {
      q: '画像を Base64 に変換するには？',
      a: '当サイトの「画像 Base64 変換」ツールで、Data URI と Base64 文字列を取得できます。',
    },
  ],
  related: ['image-to-base64', 'url-encoder', 'jwt-decoder', 'hash-generator', 'json-formatter'],
  priority: 65,
  updated: '2026-10-29',
});
