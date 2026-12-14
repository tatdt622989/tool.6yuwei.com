import { defineTool } from '../types';

export default defineTool({
  slug: 'heic-to-jpg',
  name: 'HEIC JPG 変換',
  seoTitle: 'HEIC JPG 変換：iPhone の写真を一括で JPG に（アップロード不要）',
  description:
    'iPhone で撮った HEIC・HEIF の写真を JPG や PNG にまとめて変換できる無料ツールです。画質を調整でき、ZIP で一括ダウンロード可能。Windows で HEIC が開けないときにも使え、写真はアップロードされません。',
  category: 'image',
  icon: 'Smartphone',
  keywords: [
    'heic jpg 変換',
    'heic 変換',
    'heic jpg',
    'heic png 変換',
    'heif jpg 変換',
    'heic 開けない',
    'heic windows 開き方',
    'heic ファイル とは',
    'iphone 写真 jpg 変換',
    'iphone 写真 heic',
    'heic jpg 変換 一括',
    'heic jpg 変換 無料',
    'heic jpg 変換 アップロードなし',
  ],
  intro:
    'iPhone の HEIC 写真を JPG や PNG にまとめて変換し、Windows や古いソフト、各種アップロードフォームでも使えるようにします。',
  howTo: [
    'HEIC 写真を選ぶか、ドラッグして入れます。.heic・.heif を複数まとめて追加できます。',
    '通常の写真なら、軽くてどこでも開ける JPG で十分です。',
    'JPG の画質は 85〜92 がおすすめです。',
    '「ダウンロード」で 1 枚ずつ、「すべてダウンロード（ZIP）」でまとめて保存します。',
  ],
  sections: [
    {
      heading: 'HEIC とは？',
      body: [
        'HEIC は iOS 11 から iPhone が標準で使う写真形式で、同じ画質なら JPG のおよそ半分の容量で済みます。',
        'Mac や iPhone ではそのまま開けますが、Windows パソコンや古いソフト、電子申請やエントリーフォームでは JPG か PNG しか受け付けないことがよくあります。',
      ],
    },
    {
      heading: 'iPhone で最初から JPG で撮る',
      body: [
        '「設定」>「カメラ」>「フォーマット」で「互換性優先」にすると、以降の写真は JPG になります。容量はおよそ 2 倍になり、撮影済みの HEIC は変換されません。',
        '「設定」>「写真」>「Mac または PC に転送」を「自動」にすると、USB ケーブルで取り込むときに JPG へ自動変換されます。',
      ],
    },
    {
      heading: 'Windows で HEIC が開けないときは',
      body: [
        'Windows 10・11 では、Microsoft Store の「HEIF 画像拡張機能」（無料）と「HEVC ビデオ拡張機能」（有料、120 円）の 2 つが必要です。',
        '入れても Office や古い画像編集ソフト、ブラウザからのアップロードでは認識されないことがあるので、JPG に変換するのがいちばん手軽です。',
      ],
    },
    {
      heading: 'JPG と PNG のどちらにする？画質の目安は？',
      body: [
        '写真なら JPG が最適で、画質 90 前後なら元の写真との違いはわかりません。変換後の JPG は HEIC より大きくなるのが普通で、2 MB の HEIC が 3〜4 MB になることがあります。',
        'PNG は画質が落ちませんが、写真では JPG の 3〜5 倍の大きさになるため、加工を続けたいときだけ使いましょう。',
        '変換後のファイルには撮影日時・機種・GPS の位置情報などの Exif 情報は引き継がれません。',
      ],
    },
  ],
  faq: [
    {
      q: 'HEIC を JPG に変換するとき、写真はアップロードされますか？',
      a: 'いいえ、写真がサーバーに送信されることはありません。',
    },
    {
      q: 'Live Photos も変換できますか？',
      a: 'できます。静止画が JPG になり、動きの部分は別の MOV 動画ファイルなので HEIC には含まれていません。',
    },
    {
      q: '何枚まで変換できますか？Chrome だと時間がかかりますか？',
      a: '枚数の制限はありません。Chrome・Edge・Firefox では 1200 万画素の写真 1 枚に数秒かかり、スマートフォンでは 1 回 20 枚程度までがおすすめです。',
    },
  ],
  related: ['image-converter', 'image-compressor', 'image-resizer', 'id-watermark', 'image-to-pdf', 'image-crop'],
  priority: 88,
  updated: '2026-10-29',
});
