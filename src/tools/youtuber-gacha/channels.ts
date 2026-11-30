// Pure helpers that turn YouTube Data API channel resources into compact cards. Used by scripts/update-youtubers.mjs
// (through Node's type stripping) and by the tests; no DOM, no network.
import * as OpenCC from 'opencc-js';
// The .ts extension lets the update script run this file directly with Node's type stripping.
import { TOPICS } from './topics.ts';

/** Each locale has its own pool: zh-TW draws Taiwan channels, ja draws Japan channels. */
export type Region = 'TW' | 'JP';

export type Category = 'game' | 'vtuber' | 'music' | 'food' | 'life' | 'learn' | 'fun';

export interface Card {
  /** Channel ID (UC…). */
  id: string;
  /** Channel title. */
  t: string;
  /** Handle without the @, when the channel has one. */
  h?: string;
  /** Subscriber count as YouTube reports it (rounded to 3 significant figures by YouTube). */
  s: number;
  c: Category;
  /** Up to two topic keys from TOPICS, most specific first. Avatars are deliberately not stored or shown. */
  k?: string[];
}

export interface ApiChannel {
  id: string;
  snippet?: {
    title?: string;
    description?: string;
    customUrl?: string;
    country?: string;
  };
  statistics?: {
    subscriberCount?: string;
    hiddenSubscriberCount?: boolean;
    videoCount?: string;
  };
  topicDetails?: { topicCategories?: string[] };
}

export const MIN_SUBSCRIBERS = 10_000;
/** News desks and TV channels upload thousands of clips; even prolific creators rarely pass this. */
export const MAX_VIDEOS = 5_000;

// The pool is meant for creators, so news, TV, record labels and corporate channels are left out by name.
const MEDIA: Record<Region, RegExp> = {
  TW: /新聞|news|電視|唱片|records|戲劇|drama|綜藝|官方|official|電子報|體育|sports|財經|周報|政論/i,
  JP: /ニュース|news|テレビ|放送|新聞|報道|レコード|records|official|公式|ドラマ|drama|sports|スポーツ|tbs|nhk|日テレ|フジ|テレ朝|テレ東|abema/i,
};

// Characters that also exist in Traditional Chinese, so OpenCC changing them says nothing about the script.
const SHARED = new Set('台里着只干后面发系制范松斗谷丑冲云几余准卷历志才表游周回');
let toTrad: ((s: string) => string)[] | undefined;
/** True when the title uses Simplified-only characters (a channel from mainland China that lists Taiwan as its country). */
export function isSimplified(title: string): boolean {
  // A character counts only when both OpenCC's standard and Taiwan's standard would change it: each alone has variants that
  // flag ordinary Taiwan titles (the standard writes 群 as 羣 and 吃 as 喫; Taiwan's writes 癡 as 痴 and 蔘 as 參).
  toTrad ??= [OpenCC.Converter({ from: 'cn', to: 't' }), OpenCC.Converter({ from: 'cn', to: 'tw' })];
  const [a, b] = toTrad.map((f) => [...f(title)]);
  return [...title].some((ch, i) => a[i] !== ch && b[i] !== ch && !SHARED.has(ch));
}

// Many Taiwan creators never fill in a country. For the Taiwan pool such a channel counts when its title and description are in
// Traditional Chinese with nothing pointing elsewhere (Cantonese, Hong Kong, Macau, Malaysia, Singapore, Japanese or Korean).
const ELSEWHERE = /[嘅咗喺哋嘢冇啲佢]|香港|澳門|馬來西亞|新加坡|hong\s?kong|malaysia|singapore|[\u3040-\u30ff\uac00-\ud7af]/i;
let toSimp: ((s: string) => string) | undefined;
export function looksTaiwanese(sn: NonNullable<ApiChannel['snippet']>): boolean {
  const title = sn.title ?? '',
    text = `${title}\n${sn.description ?? ''}`;
  if (ELSEWHERE.test(text) || isSimplified(title)) return false;
  toSimp ??= OpenCC.Converter({ from: 'tw', to: 'cn' });
  return toSimp(text) !== text;
}

const VTUBER =
  /vtuber|v-tuber|ブイチューバー|バーチャル|虛擬主播|虚拟主播|虛擬youtuber|個人勢|企業勢|hololive|ホロライブ|にじさんじ|nijisanji|ぶいすぽ|vspo/i;

// topicCategories are Wikipedia URLs; the first matching group wins, so the more specific groups come first.
const TOPIC_GROUPS: [Category, string[]][] = [
  [
    'game',
    [
      'Video_game_culture',
      'Action_game',
      'Action-adventure_game',
      'Casual_game',
      'Music_video_game',
      'Puzzle_video_game',
      'Racing_video_game',
      'Role-playing_video_game',
      'Simulation_video_game',
      'Sports_game',
      'Strategy_video_game',
    ],
  ],
  [
    'music',
    [
      'Music',
      'Pop_music',
      'Rock_music',
      'Hip_hop_music',
      'Electronic_music',
      'Independent_music',
      'Jazz',
      'Classical_music',
      'Music_of_Asia',
      'Rhythm_and_blues',
      'Soul_music',
      'Country_music',
      'Reggae',
      'Christian_music',
    ],
  ],
  ['food', ['Food']],
  ['learn', ['Knowledge', 'Technology', 'Society', 'Politics', 'Business', 'Health', 'Military', 'Religion']],
  ['fun', ['Entertainment', 'Humour', 'Film', 'Television_program', 'Performing_arts', 'Professional_wrestling']],
  [
    'life',
    [
      'Lifestyle_(sociology)',
      'Tourism',
      'Fashion',
      'Physical_attractiveness',
      'Pet',
      'Vehicle',
      'Hobby',
      'Sport',
      'Physical_fitness',
      'Association_football',
      'Basketball',
      'Baseball',
    ],
  ],
];

/** Up to two topic keys for a channel, most specific first; generic topics only when nothing specific is tagged. */
export function topicsOf(ch: ApiChannel): string[] {
  const tagged = new Set((ch.topicDetails?.topicCategories ?? []).map((u) => decodeURIComponent(u.slice(u.lastIndexOf('/') + 1))));
  const hits = TOPICS.filter((t) => tagged.has(t.wiki));
  const specific = hits.filter((t) => !t.generic);
  return (specific.length ? specific : hits).slice(0, 2).map((t) => t.key);
}

export function categoryOf(ch: ApiChannel): Category {
  const text = `${ch.snippet?.title ?? ''}\n${ch.snippet?.description ?? ''}`;
  if (VTUBER.test(text)) return 'vtuber';
  const topics = (ch.topicDetails?.topicCategories ?? []).map((u) => u.slice(u.lastIndexOf('/') + 1));
  for (const [cat, names] of TOPIC_GROUPS) if (topics.some((t) => names.includes(t))) return cat;
  return 'life';
}

/**
 * Extra rules for a pool: channels left out or let through by hand, and YouTube topics or title words to skip. They live in a
 * local file outside the repo that scripts/update-youtubers.mjs reads; the site only ever sees the filtered data.
 */
export interface Rules {
  exclude: Set<string>;
  allow: Set<string>;
  skipTopics: string[];
  skipTitle?: RegExp;
}

export const NO_RULES: Rules = { exclude: new Set(), allow: new Set(), skipTopics: [] };

function skipped(ch: ApiChannel, rules: Rules): boolean {
  if (rules.exclude.has(ch.id)) return true;
  if (rules.allow.has(ch.id)) return false;
  const topics = (ch.topicDetails?.topicCategories ?? []).map((u) => decodeURIComponent(u.slice(u.lastIndexOf('/') + 1)));
  return topics.some((t) => rules.skipTopics.includes(t)) || !!rules.skipTitle?.test(ch.snippet?.title ?? '');
}

/** A card for a creator channel of the region with a public subscriber count of at least MIN_SUBSCRIBERS, else null. */
export function toCard(ch: ApiChannel, region: Region = 'TW', rules: Rules = NO_RULES): Card | null {
  const sn = ch.snippet,
    st = ch.statistics;
  if (!sn || !st || st.hiddenSubscriberCount) return null;
  const home = sn.country === region || rules.allow.has(ch.id) || (region === 'TW' && !sn.country && looksTaiwanese(sn));
  if (!home) return null;
  const s = Number(st.subscriberCount);
  if (!Number.isFinite(s) || s < MIN_SUBSCRIBERS) return null;
  if (Number(st.videoCount) > MAX_VIDEOS || skipped(ch, rules)) return null;
  const t = sn.title?.trim();
  if (!t || MEDIA[region].test(t) || (region === 'TW' && isSimplified(t))) return null;
  const card: Card = { id: ch.id, t, s, c: categoryOf(ch) };
  const h = sn.customUrl?.replace(/^@/, '');
  if (h) card.h = h;
  const k = topicsOf(ch);
  if (k.length) card.k = k;
  return card;
}
