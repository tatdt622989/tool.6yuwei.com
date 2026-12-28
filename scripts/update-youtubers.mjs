#!/usr/bin/env node
// Refresh the YouTuber 抽卡 channel pools from the YouTube Data API v3: src/tools/youtuber-gacha/data.json (Taiwan, zh-TW page)
// and data.jp.json (Japan, ja page).
//
//   YOUTUBE_API_KEY=… pnpm run update:youtubers                         refresh every stored channel of both pools (1 unit per 50)
//   YOUTUBE_API_KEY=… pnpm run update:youtubers --region JP --discover  also look for new Japan channels
//
// Options: --region TW|JP limits the run to one pool (required with --discover); --budget <units> (default 3000) caps the quota spent by discovery; --snowball <n> (default 400) is how many stored
// channels get their featured-channel list read; --queries a,b,c replaces the default search words; --ids UC…,UC… adds known channels
// (they still have to pass every filter in channels.ts).
// The key is sent in a header, never in a URL, so it cannot show up in logs or error messages.
// The YouTube API Services policies ask for stored statistics to be refreshed at least every 30 days: run this by hand on the
// first of every month (there is no scheduled job, so the key never leaves the machine).

import { readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { toCard } from '../src/tools/youtuber-gacha/channels.ts';

const DATA = { TW: new URL('../src/tools/youtuber-gacha/data.json', import.meta.url), JP: new URL('../src/tools/youtuber-gacha/data.jp.json', import.meta.url) };
const API = 'https://www.googleapis.com/youtube/v3/';

// Extra filtering rules (channels left out or let through by hand, topics and title words to skip) live in a local file that
// is not part of the repo: YOUTUBE_GACHA_RULES, or ~/.config/yt-topic-research/youtuber-gacha-rules.json. Without it the
// pools would take channels back in, so the script refuses to run.
const RULES_PATH = process.env.YOUTUBE_GACHA_RULES || join(homedir(), '.config/yt-topic-research/youtuber-gacha-rules.json');
const RULES = await readFile(RULES_PATH, 'utf8').then(
  (text) => {
    const r = JSON.parse(text);
    const ids = (list) => new Set((list ?? []).map((x) => (typeof x === 'string' ? x : x.id)));
    return { exclude: ids(r.exclude), allow: ids(r.allow), skipTopics: r.skipTopics ?? [], skipTitle: r.skipTitle ? new RegExp(r.skipTitle) : undefined };
  },
  () => {
    console.error(`Missing the local rules file (${RULES_PATH}); see README.`);
    process.exit(1);
  },
);
const KEY = process.env.YOUTUBE_API_KEY;

const { values: opt } = parseArgs({
  options: {
    region: { type: 'string' },
    discover: { type: 'boolean', default: false },
    budget: { type: 'string', default: '3000' },
    snowball: { type: 'string', default: '400' },
    queries: { type: 'string' },
    ids: { type: 'string' },
  },
});

const DEFAULT_QUERIES = {
  TW: [
  '台灣 youtuber', '台灣 vlog', '開箱', '台灣美食', '遊戲實況', '台灣 vtuber', '搞笑', '台灣旅遊', '科技 開箱', '理財',
  '健身', '料理', '寵物', '汽車', '彩妝', '親子', '知識', '歷史', '翻唱', '街訪', '整人', '挑戰', '手遊', '麥塊', '動漫',
  '電影解說', '球評', '露營', '機車', '3C',
  ],
  JP: [
    'ゲーム実況', 'vtuber', 'ホロライブ', 'にじさんじ', '個人勢vtuber', 'ぶいすぽ', 'ユーチューバー', 'ドッキリ', '大食い', '料理',
    'vlog', '解説', '雑学', '歌ってみた', 'ボカロ', 'マイクラ', 'apex', 'お笑い', 'コント', '検証', '猫', '犬', 'メイク', '筋トレ',
    'キャンプ', '車', 'ガジェット', '旅行', 'アニメ', 'ラーメン', '釣り', 'ポケモン', '漫才', 'ASMR', 'カップル', '家族',
  ],
};
const LANG = { TW: 'zh-Hant', JP: 'ja' };
// YouTube video categories that have a TW trending chart.
const TRENDING_CATEGORIES = ['', '1', '2', '10', '15', '17', '20', '22', '23', '24', '25', '26', '28'];

let spent = 0;
let capped = false; // discovery calls stop at the budget; refresh calls always run
const budget = Number(opt.budget);

async function api(path, params, cost) {
  if (capped && spent + cost > budget) throw new BudgetError();
  const url = `${API}${path}?${new URLSearchParams(params)}`;
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: { 'x-goog-api-key': KEY }, signal: AbortSignal.timeout(30_000) });
    spent += cost;
    if (res.ok) return res.json();
    const body = await res.json().catch(() => ({}));
    const reason = body.error?.errors?.[0]?.reason ?? res.status;
    if (reason === 'quotaExceeded') throw new Error('YouTube API quota exceeded for today (resets at midnight Pacific time)');
    if (res.status === 404 || reason === 'channelNotFound' || reason === 'channelClosed' || reason === 'channelSuspended') return { items: [] };
    if (i >= 3 || res.status < 500) throw new Error(`${path}: ${reason}`);
    await new Promise((r) => setTimeout(r, 2_000 * i));
  }
}
class BudgetError extends Error {}

/** channels.list for any number of ids, 50 per call. */
async function fetchChannels(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await api('channels', { part: 'snippet,statistics,topicDetails', id: ids.slice(i, i + 50).join(','), maxResults: '50' }, 1);
    out.push(...(r.items ?? []));
  }
  return out;
}

async function discover(known, region) {
  const found = new Set();
  const add = (id) => id && !known.has(id) && found.add(id);
  for (const id of opt.ids?.split(',') ?? []) add(id.trim());
  capped = true;
  try {
    for (const cat of TRENDING_CATEGORIES) {
      let pageToken;
      for (let page = 0; page < 4; page++) {
        const r = await api('videos', { part: 'snippet', chart: 'mostPopular', regionCode: region, maxResults: '50', ...(cat && { videoCategoryId: cat }), ...(pageToken && { pageToken }) }, 1).catch(() => ({}));
        (r.items ?? []).forEach((v) => add(v.snippet?.channelId));
        if (!(pageToken = r.nextPageToken)) break;
      }
    }
    console.log(`trending: ${found.size} new channel ids`);
    const queries = opt.queries?.split(',').map((q) => q.trim()).filter(Boolean) ?? DEFAULT_QUERIES[region];
    for (const q of queries) {
      const r = await api('search', { part: 'snippet', type: 'channel', q, regionCode: region, relevanceLanguage: LANG[region], maxResults: '50' }, 100);
      (r.items ?? []).forEach((it) => add(it.snippet?.channelId ?? it.id?.channelId));
      console.log(`search "${q}": ${found.size} new channel ids so far`);
    }
  } catch (e) {
    if (!(e instanceof BudgetError)) throw e;
    console.log('discovery budget reached');
  } finally {
    capped = false;
  }
  return found;
}

/** Featured channels of stored channels (channelSections, 1 unit each), biggest channels first. */
async function snowball(cards, known, n) {
  const found = new Set();
  capped = true;
  try {
    for (const c of [...cards].sort((a, b) => b.s - a.s).slice(0, n)) {
      const r = await api('channelSections', { part: 'contentDetails', channelId: c.id }, 1);
      for (const sec of r.items ?? []) for (const id of sec.contentDetails?.channels ?? []) if (!known.has(id)) found.add(id);
    }
  } catch (e) {
    if (!(e instanceof BudgetError)) throw e;
    console.log('snowball budget reached');
  } finally {
    capped = false;
  }
  return found;
}

async function main() {
  if (!KEY) throw new Error('set YOUTUBE_API_KEY');
  const region = opt.region?.toUpperCase();
  if (region && !DATA[region]) throw new Error('--region must be TW or JP');
  if (opt.discover && !region) throw new Error('--discover needs --region TW or --region JP');
  for (const r of region ? [region] : Object.keys(DATA)) await update(r);
  // The daily questions of youtuber-higher-lower use the Taiwan counts; commit its new files together with data.json.
  if (region !== 'JP') await import('./daily-higher-lower.mjs');
}

async function update(region) {
  const file = DATA[region];
  const existingText = await readFile(file, 'utf8').catch(() => '{"cards":[]}');
  const existing = JSON.parse(existingText).cards;
  const known = new Set(existing.map((c) => c.id));

  // 1. Refresh every stored channel; channels that left Taiwan, hid their count or fell below the floor drop out.
  const card = (ch) => toCard(ch, region, RULES);
  let cards = (await fetchChannels([...known])).map(card).filter(Boolean);
  console.log(`[${region}] refreshed ${cards.length} of ${known.size} stored channels`);

  // 2. Discovery: new ids from trending and search, then featured channels of everything found so far, a second round once.
  if (opt.discover) {
    const seen = new Set(known);
    const addNew = async (ids) => {
      const fresh = [...ids].filter((id) => !seen.has(id));
      fresh.forEach((id) => seen.add(id));
      const added = (await fetchChannels(fresh)).map(card).filter(Boolean);
      cards.push(...added);
      console.log(`checked ${fresh.length} new ids → ${added.length} ${region} creator channels with ≥10,000 subscribers`);
    };
    await addNew(await discover(seen, region));
    await addNew(await snowball(cards, seen, Number(opt.snowball)));
  }

  const byId = new Map(cards.map((c) => [c.id, c]));
  cards = [...byId.values()].sort((a, b) => b.s - a.s || a.id.localeCompare(b.id));
  // One card per line keeps the diffs readable; `updated` is the day the counts were read (shown on the page).
  const updated = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
  await writeFile(file, `{"updated":"${updated}","cards":[\n${cards.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`);
  console.log(`[${region}] ${cards.length} channels; about ${spent} quota units used so far.`);
}

main().catch((error) => {
  console.error(`update-youtubers failed: ${error.message}`);
  process.exit(1);
});
