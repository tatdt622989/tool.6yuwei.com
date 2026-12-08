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
  intro: `3Dのカードパックを指で右へなぞって破ると、実在の日本のYouTuberがカードで出てきます。どのチャンネルも出る確率は同じで、カードには登録者数に応じたチャンネルの規模だけが表示されます。引いたカードは図鑑に記録され、何回引いても無料です。`,
  howTo: [
    '上のボタンでパックを選びます。「全ジャンル」はすべてのチャンネルから、ゲーム実況・VTuberなどのパックはそのジャンルだけから出ます。下で「1枚」か「10連」を選びます。',
    'パック上部の点線を右へなぞると、パックが破れて開きます。「パックを開ける」ボタンでも開けられます。出てきたカードはタップでめくります。登録者30万人以上のチャンネルは、裏のままでも光ります。',
    'カードにはチャンネル名・ジャンル（RPG、グルメなど）・登録者数・チャンネルの規模が表示され、初めて引いたカードには NEW が付きます。めくったカードをタップすると YouTube のチャンネルが開きます。クリエイターのアイコンは使っていません。',
    '下の「図鑑」で引いたカードと、チャンネル規模ごとの収集率を確認できます。図鑑はこの端末のブラウザにだけ保存されます。',
  ],
  sections: [
    {
      heading: '出る確率とチャンネルの規模',
      body: [
        `1回ごとに、パックの中でまだ出ていないチャンネルから均等に1枚選びます。どのチャンネルも確率は同じで、全部出るまで同じカードは出ません。レアリティや優劣はありません。`,
        `カードには登録者数に応じたチャンネルの規模を表示しており、枠の色とめくるときの演出だけが変わります。100万人以上 ${count('XL')} 件、30万〜100万人 ${count('L')} 件、10万〜30万人 ${count('M')} 件、1万〜10万人 ${count('S')} 件です。大きなチャンネルはもともと少ないので、登録者100万人以上が出る確率は約 ${share('XL')} です。`,
      ],
    },
    {
      heading: '収録しているチャンネル',
      body: [
        `国の設定が日本で、登録者数を公開している1万人以上のYouTubeチャンネル ${total} 件を収録しています（${UPDATED} 時点）。チャンネル名・登録者数・ジャンルは YouTube Data API から取得したもので、登録者数は YouTube が公開している表示（大きいチャンネルは上3桁）です。カード中央の絵柄はチャンネル名の1文字目から作ったもので、クリエイターのアイコンや写真は使っていません。`,
        `クリエイターを集めるゲームなので、ニュース・テレビ局・レコード会社・企業の公式チャンネルは収録していません。国を設定していないチャンネルや登録者数を非公開にしているチャンネル、掲載を希望されなかったチャンネルも出ません。パックは YouTube のトピック分類をもとに ${packText} に分けています。台湾版（繁体字）は台湾のYouTuberが出る別のカードプールです。`,
      ],
    },
    {
      heading: '登録者数が多い日本のYouTuber',
      body: [
        `収録チャンネルのうち登録者数の上位10件は、${top10}です。上の条件で選んだチャンネルだけのランキングで、${UPDATED} 時点の登録者数によります。`,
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
      a: '国の設定が日本で、登録者数を公開している1万人以上のクリエイターチャンネルだけが対象です。国を設定していない、登録者数が非公開、またはまだ収録されていないチャンネルは出ません。データ更新のたびにチャンネルを追加しています。',
    },
    {
      q: '図鑑は消えますか？',
      a: '図鑑はこの端末のブラウザに保存されます。ブラウザのデータを消したり、シークレットウィンドウや別の端末を使ったりすると最初からになります。',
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
