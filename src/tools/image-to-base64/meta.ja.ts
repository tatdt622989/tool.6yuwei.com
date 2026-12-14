import { defineTool } from '../types';

export default defineTool({
  slug: 'image-to-base64',
  name: '画像 Base64 変換',
  seoTitle: '画像 Base64 変換：Data URI・CSS・img タグをオンラインで生成',
  description:
    '画像を Base64 に変換する無料ツールです。PNG・JPG・SVG・WebP から Data URI、CSS の background-image、HTML の img タグを生成できます。変換はブラウザ内で行われます。',
  category: 'image',
  icon: 'FileCode',
  keywords: [
    '画像 Base64 変換',
    '画像 base64',
    'base64 画像 変換',
    '画像 base64 エンコード',
    'png base64 変換',
    'jpg base64 変換',
    'svg base64',
    'data uri 変換',
    'data uri scheme 画像',
    'image to base64',
    'css 背景画像 base64',
    'img タグ base64',
  ],
  intro: '画像を Base64 の文字列に変換し、HTML・CSS・JSON・メールテンプレートに直接埋め込めるようにします。',
  howTo: [
    '画像を選ぶかドロップします。Ctrl/Cmd + V でスクリーンショットを貼り付けることもできます。',
    '「出力形式」で Data URI、Base64 のみ、CSS 背景、HTML img のいずれかを選びます。',
    '「結果をコピー」するか、「.txt でダウンロード」で保存します。',
  ],
  sections: [
    {
      heading: 'Base64 と Data URI スキームとは',
      body: [
        'Base64 は、画像などのバイナリデータを文字だけで表すエンコード方式です。暗号化ではないので、誰でも元の画像に戻せます。',
        'Data URI スキームは、Base64 の前に「data:image/png;base64,」のような見出しを付けた形式です。ブラウザはそのまま画像として扱うため、img の src や CSS の url() など、画像の URL を書ける場所ならどこでも使えます。',
      ],
    },
    {
      heading: 'Base64 で埋め込むべき画像、避けるべき画像',
      body: [
        '向いているのは、小さなアイコン、1 つの HTML ファイルで完結させたい資料、JSON で画像を送る API リクエストなどです。目安は 10 KB 以下です。',
        '写真や複数ページで使い回す画像には向きません。HTML や CSS が重くなって初回表示が遅れ、画像を単独でキャッシュできなくなるため、圧縮した通常の画像ファイルのほうが速いことがほとんどです。',
      ],
    },
    {
      heading: '4 つの出力形式の使い分け',
      body: [
        '「Data URI」は img の src にそのまま貼れる完全な形式です。「Base64 のみ」は data: の見出しを除いた文字列で、画像の種類を別の項目で送る API やデータベース向きです。「CSS 背景」は background-image の宣言を、「HTML img」は実際の幅と高さを入れた img タグを出力し、読み込み中のレイアウトのずれ（CLS）を防げます。',
      ],
    },
    {
      heading: 'メールで Base64 画像を使うときの注意',
      body: [
        'Gmail や一部の Outlook など、Data URI の画像を表示しないメールソフトが少なくありません。メールマガジンには、配信サービスの画像ホスティングを使うか、画像を添付して Content-ID（cid:）で参照する方法が確実です。',
      ],
    },
  ],
  faq: [
    {
      q: 'Base64 にするとファイルサイズが大きくなるのはなぜですか？',
      a: 'Base64 は 3 バイトを 4 文字で表すため、約 33% 大きくなります。gzip や Brotli 圧縮で転送量の差は縮まりますが、元の画像より大きいことに変わりはありません。',
    },
    {
      q: 'HTML で Base64 画像を表示するには？',
      a: 'img タグの src に Data URI をそのまま入れます（<img src="data:image/png;base64,…" alt="…">）。',
    },
    {
      q: 'SVG も Base64 に変換できますか？',
      a: 'できます。出力は data:image/svg+xml;base64, で始まります。URL エンコードで埋め込むほうが短くなることもありますが、互換性は Base64 のほうが高いです。',
    },
    {
      q: '変換できるファイルサイズに上限はありますか？',
      a: '上限はありませんが、数 MB を超える画像はエディタやページの動作が重くなるため、先に圧縮やリサイズをしておくのがおすすめです。',
    },
    {
      q: '画像はサーバーに送信されますか？',
      a: 'いいえ。画像も生成した文字列もネットワークには送信されません。',
    },
  ],
  related: ['base64', 'image-compressor', 'image-converter', 'image-resizer', 'url-encoder', 'html-entities'],
  priority: 55,
  updated: '2026-10-29',
});
