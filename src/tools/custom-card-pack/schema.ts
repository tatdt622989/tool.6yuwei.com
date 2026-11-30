// Custom card packs: the JSON a player (or an AI) writes, its validation, the compact form carried in share links, and
// drawing. Everything a shared link brings in is untrusted, so it always goes back through the same validation.
import type { Tier } from '../youtuber-gacha/logic';

/** Limits keep a pack small enough to fit in a share link that chat apps pass along intact. */
export const LIMITS = {
  cards: 60,
  minCards: 3,
  rarities: 5,
  title: 24,
  sub: 30,
  name: 20,
  text: 60,
  emoji: 2,
  rarityName: 8,
  link: 6000,
} as const;

export interface Rarity {
  name: string;
  /** Relative chance; only the ratio between rarities matters. */
  weight: number;
}

export interface PackCard {
  name: string;
  /** Index into rarities (0 = rarest). */
  rarity: number;
  emoji: string;
  text: string;
  /** Optional color of the card's picture, as a hue 0–359. */
  hue?: number;
}

export interface CustomPack {
  title: string;
  sub: string;
  hue: number;
  rarities: Rarity[];
  cards: PackCard[];
}

export type IssueCode =
  | 'json'
  | 'notObject'
  | 'noCards'
  | 'tooFewCards'
  | 'tooManyCards'
  | 'tooManyRarities'
  | 'cut'
  | 'unknownRarity'
  | 'noRarity'
  | 'noName'
  | 'dupName'
  | 'badWeight';

export interface Issue {
  level: 'error' | 'warn';
  code: IssueCode;
  /** Card number (1-based), limit or count, depending on the code. */
  n?: number;
  /** A name or field, depending on the code. */
  v?: string;
}

export const DEFAULT_RARITIES: Rarity[] = [
  { name: 'SSR', weight: 3 },
  { name: 'SR', weight: 12 },
  { name: 'R', weight: 35 },
  { name: 'N', weight: 50 },
];

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Splits text into user-visible characters, so an emoji or an accented letter counts as one. */
export function graphemes(text: string): string[] {
  return segmenter ? [...segmenter.segment(text)].map((s) => s.segment) : [...text];
}

/** Trims, collapses whitespace and cuts to `max` visible characters; reports whether anything was cut. */
function clip(value: unknown, max: number): [string, boolean] {
  const text = typeof value === 'string' || typeof value === 'number' ? String(value).replace(/\s+/g, ' ').trim() : '';
  const g = graphemes(text);
  return g.length > max ? [g.slice(0, max).join(''), true] : [text, false];
}

/** "#ff8a3d", "ff8a3d" or a number 0–359 → hue; null when it is not a color. */
export function parseHue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return ((Math.round(value) % 360) + 360) % 360;
  if (typeof value !== 'string') return null;
  const m = value.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min;
  if (!d) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (Math.round(h * 60) + 360) % 360;
}

function hashHue(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

/** Pulls the JSON object out of what an AI replied: code fences and chatter around it are ignored. */
export function extractJson(text: string): string {
  const start = text.indexOf('{'),
    end = text.lastIndexOf('}');
  return start >= 0 && end > start ? text.slice(start, end + 1) : text;
}

const get = (o: Record<string, unknown>, ...keys: string[]) => keys.map((k) => o[k]).find((v) => v !== undefined);

/** Reads a pack from JSON text (as an AI or a player wrote it), fixing what it can and listing what it changed. */
export function parsePack(text: string): { pack: CustomPack | null; issues: Issue[] } {
  let raw: unknown;
  try {
    raw = JSON.parse(extractJson(text));
  } catch {
    return { pack: null, issues: [{ level: 'error', code: 'json' }] };
  }
  return readPack(raw);
}

/** Validates an already parsed object: the shared-link reader uses this too. */
export function readPack(raw: unknown): { pack: CustomPack | null; issues: Issue[] } {
  const issues: Issue[] = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { pack: null, issues: [{ level: 'error', code: 'notObject' }] };
  const o = raw as Record<string, unknown>;

  const [title, titleCut] = clip(get(o, 'title', 'name'), LIMITS.title);
  if (titleCut) issues.push({ level: 'warn', code: 'cut', v: 'title' });
  const [sub, subCut] = clip(get(o, 'subtitle', 'sub', 'description'), LIMITS.sub);
  if (subCut) issues.push({ level: 'warn', code: 'cut', v: 'subtitle' });

  // Rarities, rarest first.
  let rarities: Rarity[] = DEFAULT_RARITIES;
  const rawRarities = get(o, 'rarities', 'rarity');
  if (Array.isArray(rawRarities) && rawRarities.length) {
    if (rawRarities.length > LIMITS.rarities) issues.push({ level: 'warn', code: 'tooManyRarities', n: LIMITS.rarities });
    rarities = rawRarities.slice(0, LIMITS.rarities).map((r, i) => {
      const ro = (r && typeof r === 'object' ? r : { name: r }) as Record<string, unknown>;
      const [name] = clip(get(ro, 'name', 'id', 'label') ?? `R${i + 1}`, LIMITS.rarityName);
      const w = parseFloat(String(get(ro, 'weight', 'rate', 'chance', 'probability') ?? ''));
      if (!(w > 0)) issues.push({ level: 'warn', code: 'badWeight', v: name });
      return { name: name || `R${i + 1}`, weight: w > 0 ? Math.min(w, 1e6) : 1 };
    });
  }
  const rarityIndex = new Map(rarities.map((r, i) => [r.name.toLowerCase(), i]));

  // Cards.
  const rawCards = get(o, 'cards', 'items');
  if (!Array.isArray(rawCards) || !rawCards.length) return { pack: null, issues: [...issues, { level: 'error', code: 'noCards' }] };
  if (rawCards.length > LIMITS.cards) issues.push({ level: 'warn', code: 'tooManyCards', n: LIMITS.cards });
  const cards: PackCard[] = [];
  const seen = new Set<string>();
  rawCards.slice(0, LIMITS.cards).forEach((c, i) => {
    const co = (c && typeof c === 'object' ? c : { name: c }) as Record<string, unknown>;
    const [name, nameCut] = clip(get(co, 'name', 'title'), LIMITS.name);
    if (!name) return void issues.push({ level: 'warn', code: 'noName', n: i + 1 });
    if (nameCut) issues.push({ level: 'warn', code: 'cut', n: i + 1, v: 'name' });
    const [cardText, textCut] = clip(get(co, 'text', 'description', 'desc', 'flavor'), LIMITS.text);
    if (textCut) issues.push({ level: 'warn', code: 'cut', n: i + 1, v: 'text' });
    const emoji = graphemes(String(get(co, 'emoji', 'icon') ?? '').trim())
      .slice(0, LIMITS.emoji)
      .join('');
    const r = get(co, 'rarity', 'rank', 'tier');
    let rarity =
      typeof r === 'number' && Number.isInteger(r) && r >= 0 && r < rarities.length
        ? r
        : rarityIndex.get(
            String(r ?? '')
              .trim()
              .toLowerCase(),
          );
    if (rarity === undefined) {
      const given = String(r ?? '').trim();
      issues.push(given ? { level: 'warn', code: 'unknownRarity', n: i + 1, v: given } : { level: 'warn', code: 'noRarity', n: i + 1 });
      rarity = rarities.length - 1;
    }
    if (seen.has(name)) issues.push({ level: 'warn', code: 'dupName', v: name });
    seen.add(name);
    const card: PackCard = { name, rarity, emoji, text: cardText };
    const hue = parseHue(get(co, 'color', 'hue'));
    if (hue !== null) card.hue = hue;
    cards.push(card);
  });
  if (cards.length < LIMITS.minCards)
    return { pack: null, issues: [...issues, { level: 'error', code: 'tooFewCards', n: LIMITS.minCards }] };

  const hue = parseHue(get(o, 'color', 'hue')) ?? hashHue(title || cards[0].name);
  return { pack: { title: title || cards[0].name, sub, hue, rarities, cards }, issues };
}

/* ---------- Drawing ---------- */

/** Rarities that have cards, with chances rescaled over them. */
export function chances(pack: CustomPack): { rarity: number; chance: number; cards: number[] }[] {
  const groups = pack.rarities
    .map((r, i) => ({ rarity: i, weight: r.weight, cards: pack.cards.flatMap((c, k) => (c.rarity === i ? [k] : [])) }))
    .filter((g) => g.cards.length);
  const total = groups.reduce((a, g) => a + g.weight, 0);
  return groups.map((g) => ({ rarity: g.rarity, chance: g.weight / total, cards: g.cards }));
}

/** Draws `count` cards (indices into pack.cards): a rarity by its chance, then a card of that rarity evenly. */
export function drawCards(pack: CustomPack, count: number, rng: () => number = Math.random): number[] {
  const groups = chances(pack);
  return Array.from({ length: count }, () => {
    let x = rng();
    const g = groups.find((gr) => (x -= gr.chance) < 0) ?? groups[groups.length - 1];
    return g.cards[Math.floor(rng() * g.cards.length)];
  });
}

/** Which reveal effects a rarity gets, from the rarest (gold) down. */
export function tierFor(rarity: number, rarities: number): Tier {
  const ladder: Record<number, Tier[]> = {
    1: ['M'],
    2: ['XL', 'S'],
    3: ['XL', 'L', 'S'],
    4: ['XL', 'L', 'M', 'S'],
    5: ['XL', 'L', 'M', 'S', 'S'],
  };
  return (ladder[rarities] ?? ladder[5])[Math.min(rarity, 4)];
}

export function ratesText(pack: CustomPack): string {
  return chances(pack)
    .map((g) => `${pack.rarities[g.rarity].name} ${+(g.chance * 100).toFixed(g.chance < 0.1 ? 1 : 0)}%`)
    .join('・');
}

/* ---------- Share links ---------- */

type Compact = [1, string, string, number, [string, number][], [string, number, string, string, number?][]];

function toCompact(p: CustomPack): Compact {
  return [
    1,
    p.title,
    p.sub,
    p.hue,
    p.rarities.map((r) => [r.name, r.weight]),
    p.cards.map((c) => (c.hue === undefined ? [c.name, c.rarity, c.emoji, c.text] : [c.name, c.rarity, c.emoji, c.text, c.hue])),
  ];
}

function fromCompact(c: unknown): unknown {
  if (!Array.isArray(c) || c[0] !== 1) return null;
  const [, title, subtitle, hue, rarities, cards] = c as Compact;
  return {
    title,
    subtitle,
    hue,
    rarities: Array.isArray(rarities) ? rarities.map((r) => (Array.isArray(r) ? { name: r[0], weight: r[1] } : r)) : rarities,
    cards: Array.isArray(cards)
      ? cards.map((x) => (Array.isArray(x) ? { name: x[0], rarity: x[1], emoji: x[2], text: x[3], hue: x[4] } : x))
      : cards,
  };
}

const toB64 = (bytes: Uint8Array) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** The pack as a link-safe string: "z" + deflated, or "u" + plain where the browser cannot compress. */
export async function encodePack(pack: CustomPack): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(toCompact(pack)));
  if (typeof CompressionStream !== 'undefined') return 'z' + toB64(await pipe(bytes, new CompressionStream('deflate-raw')));
  return 'u' + toB64(bytes);
}

/** Reads a pack from a link; null when it is broken. The result is validated like any other input. */
export async function decodePack(code: string): Promise<CustomPack | null> {
  try {
    const kind = code[0],
      body = fromB64(code.slice(1));
    let bytes: Uint8Array;
    if (kind === 'z') {
      if (typeof DecompressionStream === 'undefined') return null;
      // Refuse anything that inflates beyond any pack the limits allow.
      bytes = await pipe(body, new DecompressionStream('deflate-raw'));
    } else if (kind === 'u') bytes = body;
    else return null;
    if (bytes.length > 64_000) return null;
    return readPack(fromCompact(JSON.parse(new TextDecoder().decode(bytes)))).pack;
  } catch {
    return null;
  }
}

/** Reads the share hash: #p=<pack>&r=<card numbers drawn, dot separated>. */
export function readHash(hash: string): { code: string | null; drawn: number[] } {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const drawn = (params.get('r') ?? '')
    .split('.')
    .map((x) => Number(x))
    .filter((n) => Number.isInteger(n) && n >= 0)
    .slice(0, 10);
  return { code: params.get('p'), drawn };
}

/** A short stable id for a pack's code, used to keep each pack's collection apart. */
export function packId(code: string): string {
  let h = 2166136261;
  for (let i = 0; i < code.length; i++) h = Math.imul(h ^ code.charCodeAt(i), 16777619) >>> 0;
  return h.toString(36);
}

/** The pack as tidy JSON for the editor and downloads (the same shape the AI prompt asks for). */
export function toJson(pack: CustomPack): string {
  return JSON.stringify(
    {
      title: pack.title,
      subtitle: pack.sub,
      color: pack.hue,
      rarities: pack.rarities,
      cards: pack.cards.map((c) => ({
        name: c.name,
        rarity: pack.rarities[c.rarity].name,
        emoji: c.emoji,
        text: c.text,
        ...(c.hue === undefined ? {} : { color: c.hue }),
      })),
    },
    null,
    2,
  );
}

/* ---------- AI prompt ---------- */

export function promptFor(lang: 'zh' | 'ja', theme: string, count: number): string {
  const t = theme.trim() || (lang === 'ja' ? '（ここにテーマ）' : '（在這裡填主題）');
  if (lang === 'ja')
    return `ガチャゲームのカードパックを作ってください。テーマは「${t}」です。
説明文は書かず、次の形の JSON だけを出力してください。

{
  "title": "パック名（${LIMITS.title}文字以内）",
  "subtitle": "ひとことサブタイトル（${LIMITS.sub}文字以内）",
  "color": "#パックのメインカラー",
  "rarities": [
    { "name": "SSR", "weight": 3 },
    { "name": "SR", "weight": 12 },
    { "name": "R", "weight": 35 },
    { "name": "N", "weight": 50 }
  ],
  "cards": [
    { "name": "カード名（${LIMITS.name}文字以内）", "rarity": "SSR", "emoji": "カードを表す絵文字1つ", "text": "カードの説明（${LIMITS.text}文字以内）" }
  ]
}

ルール：
- cards はちょうど ${count} 枚。名前は重複させない。
- rarities はレアな順に最大${LIMITS.rarities}種類。weight は出る確率の比率。レアなものほど枚数を少なくする。
- 各カードの rarity は rarities の name のどれか。
- テーマに沿って、思わずシェアしたくなる楽しい内容に。実在の人物の個人情報、差別、性的・暴力的な内容は入れない。`;
  return `請幫我設計一套抽卡遊戲的卡包，主題是：「${t}」。
不要任何說明文字，只輸出下面這種格式的 JSON：

{
  "title": "卡包名稱（${LIMITS.title} 字內）",
  "subtitle": "一句副標（${LIMITS.sub} 字內）",
  "color": "#卡包主色色碼",
  "rarities": [
    { "name": "SSR", "weight": 3 },
    { "name": "SR", "weight": 12 },
    { "name": "R", "weight": 35 },
    { "name": "N", "weight": 50 }
  ],
  "cards": [
    { "name": "卡片名稱（${LIMITS.name} 字內）", "rarity": "SSR", "emoji": "代表這張卡的一個 emoji", "text": "卡片描述（${LIMITS.text} 字內）" }
  ]
}

規則：
- cards 剛好 ${count} 張，名稱不要重複。
- rarities 從最稀有排到最常見，最多 ${LIMITS.rarities} 種；weight 是出現機率的比例。越稀有的卡張數越少。
- 每張卡的 rarity 必須是 rarities 裡的其中一個 name。
- 內容要符合主題、有趣、讓人想分享；不要包含真實人物的隱私、歧視、色情或暴力內容。`;
}
