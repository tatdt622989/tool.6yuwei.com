import { defineTool } from '../types';

export default defineTool({
  slug: 'image-converter',
  name: '画像形式変換',
  seoTitle: '画像形式変換：PNG JPG 変換・WebP JPG 変換をオンラインで一括処理',
  description:
    'PNG を JPG に、WebP を JPG や PNG に、JPG を WebP に変換できる無料ツールです。対応ブラウザでは AVIF にも書き出せます。複数枚をまとめて変換でき、画像はアップロードされません。',
  category: 'image',
  icon: 'RefreshCw',
  keywords: [
    '画像形式変換',
    '画像 変換',
    '画像 拡張子 変換',
    'png jpg 変換',
    'webp jpg 変換',
    'jpg png 変換',
    'webp png 変換',
    'jpg webp 変換',
    'png webp 変換',
    'avif 変換',
    '画像 形式 変換 一括',
    '画像変換 オンライン 無料',
  ],
  intro: '画像を JPG・PNG・WebP・AVIF に複数枚まとめて変換でき、画像はアップロードされません。',
  howTo: [
    '点線の枠をクリック、ドロップ、または Ctrl/Cmd + V で画像を追加します（複数枚可）。',
    '「変換後の形式」で JPG・PNG・WebP・AVIF を選びます。',
    'JPG・WebP・AVIF は「画質」を調整でき、JPG では透明な部分が「透明部分の背景色」で塗りつぶされます。',
  ],
  sections: [
    {
      heading: 'JPG・PNG・WebP・AVIF の違い',
      body: [
        'JPG はファイルが小さくどこでも開けますが、透過に対応しておらず、保存し直すたびに画質が少しずつ劣化します。PNG は可逆圧縮で透過も扱え、スクリーンショットやロゴ、図表向きですが、写真を保存するとファイルが大きくなります。',
        'WebP は非可逆・可逆の両方と透過に対応し、同程度の画質の JPG より 25〜35% ほど小さくなるのが一般的です。AVIF はさらに小さくできることが多い一方、古い画像ビューアや編集ソフト、アップロードフォームでは開けない場合があります。',
      ],
    },
    {
      heading: 'WebP を JPG に変換したい場面',
      body: [
        '古い Word や PowerPoint、写真プリントのサービス、電子申請やエントリーフォーム、フリマアプリなどは JPG か PNG しか受け付けないことがあります。「対応していないファイル形式です」と出たら、JPG に変換するのが確実です。',
        '反対に、自分のサイトでは JPG・PNG を WebP にするだけで表示が速くなり、Core Web Vitals の LCP の改善にもつながります。',
      ],
    },
    {
      heading: '用途別のおすすめ形式',
      body: [
        '確実に開きたい写真は JPG、透過や文字のくっきりさが必要なロゴ・図表は PNG、自分のサイトの画像は WebP、とにかく軽くしたいなら AVIF。',
        'JPG と WebP の画質は 80〜90 程度が目安で、70 を下回るとブロック状のノイズが目立ち始めます。',
      ],
    },
  ],
  faq: [
    {
      q: 'WebP を JPG に変換するにはどうすればいいですか？',
      a: '.webp ファイルを枠にドロップし、「変換後の形式」を JPG のままにして「ダウンロード」を押すだけです。',
    },
    {
      q: 'PNG に変換したらファイルサイズが大きくなったのはなぜですか？',
      a: 'PNG はすべての画素をそのまま保存する可逆圧縮なので、写真では JPG の 5〜10 倍の大きさになることがあります。',
    },
    {
      q: 'PNG を JPG にすると透明な背景はどうなりますか？',
      a: '透明な部分は指定した背景色（初期値は白）で塗りつぶされます。透明のまま使うなら PNG か WebP を選んでください。',
    },
    {
      q: 'AVIF が選択肢に表示されないのはなぜですか？',
      a: 'ブラウザが AVIF の書き出しに対応している場合だけ表示されます。最近の Chrome や Edge は対応しています。',
    },
    {
      q: 'iPhone の HEIC 写真も変換できますか？',
      a: 'できます。HEIC・HEIF の写真をそのまま追加すれば、Chrome・Edge・Firefox でも JPG・PNG・WebP に変換できます。',
    },
  ],
  related: ['heic-to-jpg', 'image-compressor', 'image-resizer', 'ascii-art', 'image-to-pdf', 'image-to-base64', 'color-converter'],
  priority: 70,
  updated: '2026-10-29',
});
