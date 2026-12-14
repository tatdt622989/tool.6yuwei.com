import { defineTool } from '../types';
import i18n from './i18n';
import { formatSubs, packs, TIERS, tierOf } from './logic';
import { poolFor } from './pools';

// The Japanese page draws from the Japan pool (data.jp.json); counts and the top-10 list follow that file.
const { cards: CARDS, updated: UPDATED } = poolFor('ja');
const labels = i18n.ja!.client.packs;
const total = CARDS.length;
const count = (id: string) => CARDS.filter((c) => tierOf(c.s) === id).length;
const top10 = CARDS.slice(0, 10)
  .map((c, i) => `${i + 1}. ${c.t}（${formatSubs(c.s, '万')}人）`)
  .join('、');
const share = (id: string) => `${Math.round((count(id) / total) * 100)}%`;
const packText = packs(CARDS)
  .slice(1)
  .map((p) => labels[p.id])
  .join('・');
const vtubers = CARDS.filter((c) => c.c === 'vtuber').length;

export default defineTool({
  slug: 'youtuber-gacha',
  name: 'YouTuberカードガチャ',
  seoTitle: `YouTuberカードガチャ：人気YouTuber・VTuber ${total}人のカードを無料で何回でも引ける`,
  description: `日本のYouTuberのカードが出るガチャ。3Dのカードパックを破ると実在のYouTubeチャンネルがカードで出てきます。どのチャンネルも出る確率は同じ。全${total}枚、VTuberは${vtubers}人。単発・10連、ジャンル別パック、図鑑つき。登録不要・無料。`,
  category: 'party',
  icon: 'Sparkles',
  keywords: [
    'YouTuberガチャ',
    'ユーチューバーガチャ',
    'YouTuber カード',
    'VTuberガチャ',
    'VTuber カード',
    'YouTuber 登録者数 ランキング',
    'YouTuber ランキング',
    'おすすめ YouTuber',
    'ランダム YouTuber',
    'ガチャ シミュレーター',
    'ガチャ 無料',
    'YouTuber 図鑑',
    'ホロライブ ガチャ',
    'にじさんじ ガチャ',
  ],
  intro: '3Dのカードパックを指で右へなぞって破ると、実在の日本のYouTuberがカードで出てくるガチャで、何回引いても無料です。',
  howTo: [
    '上のボタンで「全ジャンル」かゲーム実況・VTuberなどのパックを選び、下で「1枚」か「10連」を選びます。',
    'パック上部の点線を右へなぞるか「パックを開ける」で開け、出てきたカードをタップでめくります。',
    'めくったカードをタップすると YouTube のチャンネルが開きます。初めて引いたカードには NEW が付きます。',
    '下の「図鑑」で引いたカードと、チャンネル規模ごとの収集率を確認できます。',
  ],
  sections: [
    {
      heading: '出る確率とチャンネルの規模',
      body: [
        `1回ごとに、パックの中でまだ出ていないチャンネルから均等に1枚選ぶので、全部出るまで同じカードは出ません。レアリティや優劣はありません。`,
        `チャンネルの規模で変わるのは枠の色とめくるときの演出だけです。100万人以上 ${count('XL')} 件、30万〜100万人 ${count('L')} 件、10万〜30万人 ${count('M')} 件、1万〜10万人 ${count('S')} 件で、登録者100万人以上が出る確率は約 ${share('XL')} です。`,
      ],
    },
    {
      heading: '収録しているチャンネル',
      body: [
        `国の設定が日本で、登録者数を公開している1万人以上のYouTubeチャンネル ${total} 件を収録しています。チャンネル名・登録者数・ジャンルは YouTube Data API から取得したもので、クリエイターのアイコンや写真は使っていません。`,
        `ニュース・テレビ局・レコード会社・企業の公式チャンネルと、掲載を希望されなかったチャンネルは収録していません。パックは YouTube のトピック分類をもとに ${packText} に分けています。`,
      ],
    },
    {
      heading: '登録者数が多い日本のYouTuber',
      body: [
        `収録チャンネルのうち登録者数の上位10件は、${top10}です（${UPDATED} 時点の登録者数）。`,
      ],
    },
  ],
  faq: [
    {
      q: '無料ですか？',
      a: '無料です。登録やログインも不要で、何回でも引けます。',
    },
    {
      q: '好きなYouTuberが出てきません。',
      a: '国を設定していない、登録者数が非公開、またはまだ収録されていないチャンネルは出ません。データ更新のたびにチャンネルを追加しています。',
    },
    {
      q: '図鑑は消えますか？',
      a: '図鑑はこの端末のブラウザにだけ保存されます。ブラウザのデータを消したり、シークレットウィンドウや別の端末を使ったりすると最初からになります。',
    },
    {
      q: '登録者数はいつの数字ですか？',
      a: `毎月更新しています。今の数字は ${UPDATED} に YouTube から取得したものです。`,
    },
  ],
  related: ['ichiban-kuji', 'random-picker', 'omikuji'],
  priority: 80,
  updated: UPDATED,
});
