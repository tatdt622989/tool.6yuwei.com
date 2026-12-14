import { defineTool } from '../types';

export default defineTool({
  slug: 'url-encoder',
  name: 'URL エンコード・デコード',
  seoTitle: 'URL デコード・エンコード：日本語 URL の変換ツール（パラメータ分解つき）',
  description:
    '文字化けした日本語 URL（%E3%81… の形式）を読める文字にデコードしたり、日本語をパーセントエンコードしたりできる無料ツールです。URL をホスト・パス・クエリパラメータに分解して確認することもできます。',
  category: 'dev',
  icon: 'Link',
  keywords: [
    'url デコード',
    'url エンコード',
    'URL デコード 日本語',
    'url エンコード 変換',
    'url 変換',
    'パーセントエンコーディング',
    'url 文字化け',
    'urlエンコード',
    'urlデコード',
    'url decode',
    'url encode',
    'encodeURIComponent',
    'クエリパラメータ 分解',
  ],
  intro:
    '日本語をパーセントエンコードしたり、%E6%9D%B1 のような文字列を元の日本語に戻したりできます。',
  howTo: [
    '「エンコード」か「デコード」を選びます。',
    'パラメータの値なら encodeURIComponent、URL 全体なら encodeURI を選びます。',
    'フォーム送信データは「空白を + にする」をオンにします。',
    'URL を分解したいときは「URL を貼り付け」欄に入力します。',
  ],
  sections: [
    {
      heading: 'URL エンコード（パーセントエンコーディング）とは',
      body: [
        'URL に使える文字は RFC 3986 で英数字と一部の記号に限られています。日本語や空白、& や ? などは UTF-8 のバイトごとに %XX（XX は 16 進数）で表します。',
        '日本語は 1 文字が UTF-8 で 3 バイトなので、「東京」は %E6%9D%B1%E4%BA%AC と 1 文字あたり 9 文字に増えます。デコードすれば元の日本語に戻ります。',
      ],
    },
    {
      heading: 'encodeURIComponent と encodeURI の違い',
      body: [
        'encodeURIComponent は英数字と - _ . ! ~ * \' ( ) 以外をすべてエンコードし、検索キーワードなど URL の「一部分」に使います。「a&b=c」は a%26b%3Dc になります。',
        'encodeURI は : / ? # & = など URL の構造を表す記号を残し、完成した URL に使います。URL 全体を encodeURIComponent にかけると :// や / までエンコードされ、リンクとして使えなくなります。',
      ],
    },
    {
      heading: 'デコードしても文字化けする場合',
      body: [
        'このツールは UTF-8 としてデコードします。Shift_JIS や EUC-JP でエンコードされた URL は「UTF-8 として正しくありません」と表示されます。「東京」は Shift_JIS では %93%8C%8B%9E です。',
        '空白が + で表されている URL は、「空白を + にする」をオンにしてデコードします。',
      ],
    },
  ],
  faq: [
    {
      q: 'URL の %20 は何ですか？',
      a: '半角スペースをエンコードしたものです。ほかに %2F は /、%3F は ?、%26 は &、%3D は = を表します。',
    },
    {
      q: '「正しいパーセントエンコードではありません」と表示されます。',
      a: '% の後には 16 進数 2 桁が必要です。「50%オフ」のように % そのものを含めたいときは %25 と書きます。',
    },
    {
      q: 'PHP の urlencode と同じ結果にするには？',
      a: 'encodeURIComponent を選んで「空白を + にする」をオンにすると一致します。rawurlencode はオフのままで同じ結果になります。',
    },
  ],
  related: ['base64', 'html-entities', 'json-formatter', 'qr-code-generator'],
  priority: 60,
  updated: '2026-10-29',
});
