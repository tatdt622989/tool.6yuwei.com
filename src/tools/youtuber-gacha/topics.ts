// Topic labels shared by the update script (through channels.ts) and the page. No dependencies, so the client can import it.
// Short labels for YouTube's topic categories, shown on the cards as a one-line description of the channel.
// Order matters: more specific topics come first; `generic` ones are dropped when a specific one exists.
export const TOPICS: {
  wiki: string;
  key: string;
  zh: string;
  ja: string;
  generic?: true;
}[] = [
  {
    wiki: 'Role-playing_video_game',
    key: 'rpg',
    zh: '角色扮演遊戲',
    ja: 'RPG',
  },
  {
    wiki: 'Action-adventure_game',
    key: 'actadv',
    zh: '動作冒險遊戲',
    ja: 'アクションアドベンチャー',
  },
  {
    wiki: 'Action_game',
    key: 'action',
    zh: '動作遊戲',
    ja: 'アクションゲーム',
  },
  {
    wiki: 'Strategy_video_game',
    key: 'strategy',
    zh: '策略遊戲',
    ja: 'ストラテジーゲーム',
  },
  {
    wiki: 'Simulation_video_game',
    key: 'sim',
    zh: '模擬遊戲',
    ja: 'シミュレーションゲーム',
  },
  {
    wiki: 'Puzzle_video_game',
    key: 'puzzle',
    zh: '益智遊戲',
    ja: 'パズルゲーム',
  },
  {
    wiki: 'Racing_video_game',
    key: 'racing',
    zh: '賽車遊戲',
    ja: 'レースゲーム',
  },
  {
    wiki: 'Sports_game',
    key: 'sportsgame',
    zh: '運動遊戲',
    ja: 'スポーツゲーム',
  },
  { wiki: 'Music_video_game', key: 'rhythm', zh: '音樂遊戲', ja: '音楽ゲーム' },
  {
    wiki: 'Casual_game',
    key: 'casual',
    zh: '休閒遊戲',
    ja: 'カジュアルゲーム',
  },
  {
    wiki: 'Video_game_culture',
    key: 'game',
    zh: '電玩',
    ja: 'ゲーム',
    generic: true,
  },
  { wiki: 'Pop_music', key: 'pop', zh: '流行音樂', ja: 'ポップス' },
  { wiki: 'Rock_music', key: 'rock', zh: '搖滾', ja: 'ロック' },
  { wiki: 'Hip_hop_music', key: 'hiphop', zh: '嘻哈', ja: 'ヒップホップ' },
  { wiki: 'Electronic_music', key: 'edm', zh: '電子音樂', ja: 'エレクトロ' },
  {
    wiki: 'Independent_music',
    key: 'indie',
    zh: '獨立音樂',
    ja: 'インディーズ',
  },
  { wiki: 'Rhythm_and_blues', key: 'rnb', zh: 'R&B', ja: 'R&B' },
  { wiki: 'Soul_music', key: 'soul', zh: '靈魂樂', ja: 'ソウル' },
  { wiki: 'Jazz', key: 'jazz', zh: '爵士', ja: 'ジャズ' },
  {
    wiki: 'Classical_music',
    key: 'classical',
    zh: '古典音樂',
    ja: 'クラシック',
  },
  { wiki: 'Country_music', key: 'country', zh: '鄉村音樂', ja: 'カントリー' },
  { wiki: 'Reggae', key: 'reggae', zh: '雷鬼', ja: 'レゲエ' },
  { wiki: 'Christian_music', key: 'worship', zh: '詩歌', ja: 'ゴスペル' },
  { wiki: 'Music', key: 'music', zh: '音樂', ja: '音楽', generic: true },
  { wiki: 'Food', key: 'food', zh: '美食', ja: 'グルメ' },
  { wiki: 'Technology', key: 'tech', zh: '科技', ja: 'テクノロジー' },
  { wiki: 'Business', key: 'business', zh: '商業理財', ja: 'ビジネス' },
  { wiki: 'Health', key: 'health', zh: '健康', ja: '健康' },
  { wiki: 'Society', key: 'society', zh: '社會', ja: '社会' },
  {
    wiki: 'Knowledge',
    key: 'knowledge',
    zh: '知識',
    ja: '知識・教養',
    generic: true,
  },
  { wiki: 'Humour', key: 'comedy', zh: '搞笑', ja: 'お笑い' },
  { wiki: 'Film', key: 'film', zh: '影視', ja: '映画' },
  { wiki: 'Television_program', key: 'show', zh: '節目', ja: 'バラエティ' },
  { wiki: 'Performing_arts', key: 'perform', zh: '表演', ja: 'パフォーマンス' },
  {
    wiki: 'Professional_wrestling',
    key: 'wrestling',
    zh: '摔角',
    ja: 'プロレス',
  },
  {
    wiki: 'Entertainment',
    key: 'ent',
    zh: '娛樂',
    ja: 'エンタメ',
    generic: true,
  },
  { wiki: 'Tourism', key: 'travel', zh: '旅遊', ja: '旅行' },
  { wiki: 'Fashion', key: 'fashion', zh: '時尚', ja: 'ファッション' },
  { wiki: 'Physical_attractiveness', key: 'beauty', zh: '美妝', ja: '美容' },
  { wiki: 'Pet', key: 'pet', zh: '寵物', ja: 'ペット' },
  { wiki: 'Vehicle', key: 'car', zh: '汽機車', ja: '車・バイク' },
  { wiki: 'Physical_fitness', key: 'fitness', zh: '健身', ja: 'フィットネス' },
  { wiki: 'Association_football', key: 'football', zh: '足球', ja: 'サッカー' },
  { wiki: 'Basketball', key: 'basketball', zh: '籃球', ja: 'バスケ' },
  { wiki: 'Baseball', key: 'baseball', zh: '棒球', ja: '野球' },
  { wiki: 'Boxing', key: 'boxing', zh: '拳擊', ja: 'ボクシング' },
  { wiki: 'Mixed_martial_arts', key: 'mma', zh: '格鬥', ja: '格闘技' },
  { wiki: 'Golf', key: 'golf', zh: '高爾夫', ja: 'ゴルフ' },
  { wiki: 'Tennis', key: 'tennis', zh: '網球', ja: 'テニス' },
  { wiki: 'Volleyball', key: 'volleyball', zh: '排球', ja: 'バレー' },
  { wiki: 'Motorsport', key: 'motorsport', zh: '賽車', ja: 'モータースポーツ' },
  { wiki: 'Sport', key: 'sport', zh: '運動', ja: 'スポーツ', generic: true },
  { wiki: 'Hobby', key: 'hobby', zh: '興趣', ja: '趣味', generic: true },
  {
    wiki: 'Lifestyle_(sociology)',
    key: 'life',
    zh: '生活',
    ja: 'ライフスタイル',
    generic: true,
  },
];

const BY_KEY = new Map(TOPICS.map((t) => [t.key, t]));

/** "角色扮演遊戲・動作遊戲" for a card's topic keys; empty when it has none. */
export function topicLine(keys: string[] | undefined, lang: 'zh' | 'ja'): string {
  return (keys ?? [])
    .map((k) => BY_KEY.get(k)?.[lang])
    .filter(Boolean)
    .join('・');
}
