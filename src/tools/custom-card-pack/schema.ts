// Custom card packs: the JSON a player (or an AI) writes, its validation, the compact form carried in share links, and
// drawing. Everything a shared link brings in is untrusted, so it always goes back through the same validation.
import { dealOne } from '../../lib/deal';
import type { Tier } from '../youtuber-gacha/logic';
import { CHARSET_Y } from './charset.ts';
import { PACK_STYLES } from '../youtuber-gacha/art';
import type { Phase } from '../youtuber-gacha/stage3d';
import { parseIconColor, parseIconName } from './icons';

/** Limits keep a pack small enough to fit in a share link that chat apps pass along intact. */
export const LIMITS = {
  cards: 150,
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

export type PackLimits = { readonly [K in keyof typeof LIMITS]: number };

/** Languages a pack can be written in: each has its own samples, prompt and text lengths. */
export type PackLang = 'zh' | 'ja' | 'en';

/** English says the same thing in more, narrower letters, so its text gets more room; everything else is the same. */
export const LIMITS_EN: PackLimits = { ...LIMITS, title: 32, sub: 48, name: 28, text: 90, rarityName: 12 };

export const limitsFor = (lang: PackLang): PackLimits => (lang === 'en' ? LIMITS_EN : LIMITS);

export interface Rarity {
  name: string;
  /** Relative chance; only the ratio between rarities matters. */
  weight: number;
}

export interface PackCard {
  name: string;
  /** Index into rarities (0 = rarest). */
  rarity: number;
  /** The picture: an emoji, or a character or two. */
  emoji: string;
  text: string;
  /** Optional color of the card's picture, as a hue 0–359. */
  hue?: number;
  /** Optional open-source icon drawn instead of the emoji: "cat", "lucide:cat" or "tabler:pizza" (see icons.ts). */
  icon?: string;
  /** The icon's color as #rrggbb; white by default. */
  iconColor?: string;
}

export interface CustomPack {
  title: string;
  sub: string;
  hue: number;
  rarities: Rarity[];
  cards: PackCard[];
  /** How many cards each friend may draw from a shared link; unset = no limit. Set on the page, not in the JSON. */
  limit?: number;
  /** Wrapper and card design: an index into PACK_STYLES (0 = classic). Set on the page. */
  style?: number;
}

/** Limits the maker can put on a shared pack (cards per friend). */
export const DRAW_LIMITS = [1, 3, 5, 10, 30] as const;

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
  // Control characters are removed: the share link uses some of them as separators.
  const text =
    typeof value === 'string' || typeof value === 'number'
      ? String(value)
          .replace(/[\u0000-\u001f\u007f]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      : '';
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

const MD_UNESCAPE = /^[*_~`[\]{}#\-+.!<>()&^:;,=?@$%|']$/;

/** Cleans Markdown copy artifacts (such as Gemini's leading &#x20;, trailing \ line breaks, and \_ escapes) from pasted JSON. */
export function cleanJson(text: string): string {
  return text
    .replace(/[\ufeff\u200b]/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/"(?:\\.|[^"\\\r\n])*"|(?:&#x0*20;|&#0*32;|&nbsp;|&#0*160;|&#x0*a0;)/gi, (m) => (m[0] === '"' ? m : ' '))
    .replace(/"(?:\\.|[^"\\\r\n])*"|(?:&#x0*9;|&#0*9;)/gi, (m) => (m[0] === '"' ? m : '\t'))
    .replace(/\\[ \t]*(\r?\n)/g, '$1')
    .replace(/\\[ \t]*$/, '')
    .replace(/\\(.)/g, (m, ch: string) => (MD_UNESCAPE.test(ch) ? ch : m));
}

function stripTrailingCommas(json: string): string {
  return json.replace(/"(?:\\.|[^"\\\r\n])*"|,(\s*[}\]])/g, (m, close?: string) => (close ? close : m));
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&quot;|&#0*34;|&#x0*22;/gi, '"')
    .replace(/&apos;|&#0*39;|&#x0*27;/gi, "'")
    .replace(/&lt;|&#0*60;|&#x0*3c;/gi, '<')
    .replace(/&gt;|&#0*62;|&#x0*3e;/gi, '>')
    .replace(/&amp;|&#0*38;|&#x0*26;/gi, '&');
}

/** Pulls the JSON object out of what an AI replied: code fences, chatter and Markdown copy artifacts are ignored. */
export function extractJson(text: string): string {
  const cleaned = cleanJson(text);
  const sliceObject = (s: string) => {
    const start = s.indexOf('{'),
      end = s.lastIndexOf('}');
    return start >= 0 && end > start ? s.slice(start, end + 1) : null;
  };
  // Prefer a fenced code block so stray { } in the AI's prose around it don't widen the slice.
  const fenced = [...cleaned.matchAll(/```[^\r\n]*\r?\n([\s\S]*?)```/g)]
    .map((m) => sliceObject(m[1]))
    .filter((s): s is string => s !== null);
  if (fenced.length === 1) return fenced[0];
  if (fenced.length > 1) {
    const valid = fenced.find((s) => {
      try {
        JSON.parse(s);
        return true;
      } catch {
        return false;
      }
    });
    return valid ?? fenced[0];
  }
  return sliceObject(cleaned) ?? cleaned;
}

function parseJsonValue(text: string): unknown {
  const tryParse = (s: string): { ok: true; value: unknown } | { ok: false } => {
    try {
      return { ok: true, value: JSON.parse(s) };
    } catch {
      try {
        return { ok: true, value: JSON.parse(stripTrailingCommas(s)) };
      } catch {
        return { ok: false };
      }
    }
  };
  const extracted = extractJson(text);
  const direct = tryParse(extracted);
  if (direct.ok) return direct.value;
  if (/&(?:quot|amp|lt|gt|apos);|&#(?:x0*22|0*34);/i.test(extracted)) {
    const decoded = tryParse(decodeHtmlEntities(extracted));
    if (decoded.ok) return decoded.value;
  }
  throw new SyntaxError('Invalid JSON');
}

const get = (o: Record<string, unknown>, ...keys: string[]) => keys.map((k) => o[k]).find((v) => v !== undefined);

/** Reads a pack from JSON text (as an AI or a player wrote it), fixing what it can and listing what it changed. */
export function parsePack(text: string, limits: PackLimits = LIMITS): { pack: CustomPack | null; issues: Issue[] } {
  let raw: unknown;
  try {
    raw = parseJsonValue(text);
  } catch {
    return { pack: null, issues: [{ level: 'error', code: 'json' }] };
  }
  return readPack(raw, limits);
}

/** Validates an already parsed object: the shared-link reader uses this too. */
export function readPack(raw: unknown, limits: PackLimits = LIMITS): { pack: CustomPack | null; issues: Issue[] } {
  const issues: Issue[] = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { pack: null, issues: [{ level: 'error', code: 'notObject' }] };
  const o = raw as Record<string, unknown>;

  const [title, titleCut] = clip(get(o, 'title', 'name'), limits.title);
  if (titleCut) issues.push({ level: 'warn', code: 'cut', v: 'title' });
  const [sub, subCut] = clip(get(o, 'subtitle', 'sub', 'description'), limits.sub);
  if (subCut) issues.push({ level: 'warn', code: 'cut', v: 'subtitle' });

  // Rarities, rarest first.
  let rarities: Rarity[] = DEFAULT_RARITIES;
  const rawRarities = get(o, 'rarities', 'rarity');
  if (Array.isArray(rawRarities) && rawRarities.length) {
    if (rawRarities.length > limits.rarities) issues.push({ level: 'warn', code: 'tooManyRarities', n: limits.rarities });
    rarities = rawRarities.slice(0, limits.rarities).map((r, i) => {
      const ro = (r && typeof r === 'object' ? r : { name: r }) as Record<string, unknown>;
      const [name] = clip(get(ro, 'name', 'id', 'label') ?? `R${i + 1}`, limits.rarityName);
      const w = parseFloat(String(get(ro, 'weight', 'rate', 'chance', 'probability') ?? ''));
      if (!(w > 0)) issues.push({ level: 'warn', code: 'badWeight', v: name });
      return { name: name || `R${i + 1}`, weight: w > 0 ? Math.min(w, 1e6) : 1 };
    });
  }
  const rarityIndex = new Map(rarities.map((r, i) => [r.name.toLowerCase(), i]));

  // Cards.
  const rawCards = get(o, 'cards', 'items');
  if (!Array.isArray(rawCards) || !rawCards.length) return { pack: null, issues: [...issues, { level: 'error', code: 'noCards' }] };
  if (rawCards.length > limits.cards) issues.push({ level: 'warn', code: 'tooManyCards', n: limits.cards });
  const cards: PackCard[] = [];
  const seen = new Set<string>();
  rawCards.slice(0, limits.cards).forEach((c, i) => {
    const co = (c && typeof c === 'object' ? c : { name: c }) as Record<string, unknown>;
    const [name, nameCut] = clip(get(co, 'name', 'title'), limits.name);
    if (!name) return void issues.push({ level: 'warn', code: 'noName', n: i + 1 });
    if (nameCut) issues.push({ level: 'warn', code: 'cut', n: i + 1, v: 'name' });
    const [cardText, textCut] = clip(get(co, 'text', 'description', 'desc', 'flavor'), limits.text);
    if (textCut) issues.push({ level: 'warn', code: 'cut', n: i + 1, v: 'text' });
    // "icon" is an icon name; older packs (and some AI answers) put an emoji there instead.
    const rawIcon = get(co, 'icon', 'iconName');
    const icon = parseIconName(rawIcon);
    const emoji = graphemes(String(get(co, 'emoji') ?? (icon ? '' : rawIcon) ?? '').trim())
      .slice(0, limits.emoji)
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
    if (icon) card.icon = icon;
    const iconColor = parseIconColor(get(co, 'iconColor', 'icon_color'));
    if (icon && iconColor) card.iconColor = iconColor;
    cards.push(card);
  });
  if (cards.length < limits.minCards)
    return { pack: null, issues: [...issues, { level: 'error', code: 'tooFewCards', n: limits.minCards }] };

  const hue = parseHue(get(o, 'color', 'hue')) ?? hashHue(title || cards[0].name);
  const pack: CustomPack = { title: title || cards[0].name, sub, hue, rarities, cards };
  const limit = Number(get(o, 'limit', 'drawLimit'));
  if (Number.isInteger(limit) && limit > 0) pack.limit = Math.min(limit, 999);
  const st = get(o, 'style');
  const styleIndex = typeof st === 'number' ? st : PACK_STYLES.indexOf(String(st ?? '') as (typeof PACK_STYLES)[number]);
  if (Number.isInteger(styleIndex) && styleIndex > 0 && styleIndex < PACK_STYLES.length) pack.style = styleIndex;
  return { pack, issues };
}

/* ---------- Editing on the page ---------- */

/** What the editor's boxes hold. A card without `emoji` keeps its picture (cards showing an icon have no emoji box). */
export interface PackEdit {
  title: string;
  sub: string;
  cards: { name: string; text: string; emoji?: string }[];
}

/**
 * Puts edited words into a pack, cut and cleaned like any other input. Boxes that must not be empty (the pack name and the
 * card names) are listed in `blank`, the pack as 0 and cards from 1; the pack keeps its old words there.
 */
export function editPack(pack: CustomPack, edit: PackEdit, limits: PackLimits = LIMITS): { pack: CustomPack; blank: number[] } {
  const blank: number[] = [];
  const [title] = clip(edit.title, limits.title);
  if (!title) blank.push(0);
  const cards = pack.cards.map((c, i) => {
    const e = edit.cards[i];
    if (!e) return c;
    const [name] = clip(e.name, limits.name);
    if (!name) blank.push(i + 1);
    const emoji = e.emoji === undefined ? c.emoji : clip(e.emoji, limits.emoji)[0];
    return { ...c, name: name || c.name, text: clip(e.text, limits.text)[0], emoji };
  });
  return { pack: { ...pack, title: title || pack.title, sub: clip(edit.sub, limits.sub)[0], cards }, blank };
}

/** Whether two packs hold the same words, cards and rates (page settings such as the style do not count). */
export const samePack = (a: CustomPack, b: CustomPack) => toJson(a) === toJson(b);

/**
 * Whether a friend who opened a shared pack is offered to make one back: only once every card they just drew has been
 * turned over ("shown"), so never before the pack is open, and never to the maker.
 */
export const offersMakeBack = (shared: boolean, phase: Phase, drawn: number) => shared && phase === 'shown' && drawn >= 1;

/* ---------- Drawing ---------- */

/** Rarities that have cards, with chances rescaled over them. */
export function chances(pack: CustomPack): { rarity: number; chance: number; cards: number[] }[] {
  const groups = pack.rarities
    .map((r, i) => ({ rarity: i, weight: r.weight, cards: pack.cards.flatMap((c, k) => (c.rarity === i ? [k] : [])) }))
    .filter((g) => g.cards.length);
  const total = groups.reduce((a, g) => a + g.weight, 0);
  return groups.map((g) => ({ rarity: g.rarity, chance: g.weight / total, cards: g.cards }));
}

/**
 * Draws `count` cards (indices into pack.cards): a rarity by its chance, then a card of that rarity not drawn yet. A card
 * repeats only after every card of its rarity has come up, so the rarity chances stay as shown. `dealt` carries the cards
 * already drawn from one pack to the next and is changed in place.
 */
export function drawCards(pack: CustomPack, count: number, rng: () => number = Math.random, dealt: number[] = []): number[] {
  const groups = chances(pack);
  return Array.from({ length: count }, () => {
    let x = rng();
    const g = groups.find((gr) => (x -= gr.chance) < 0) ?? groups[groups.length - 1];
    return dealOne(g.cards, dealt, (n) => Math.floor(rng() * n));
  });
}

/** Each card's own weight: its rarity's chance, split evenly over the cards of that rarity. */
export function cardWeights(pack: CustomPack): number[] {
  const weights: number[] = [];
  for (const g of chances(pack)) for (const i of g.cards) weights[i] = g.chance / g.cards.length;
  return weights;
}

/**
 * Draws without any repeats: each card comes out once, rarer ones tending to come later, then the deck is shuffled again.
 * The same rule as a shared deck (shortLink.ts), for one device. `dealt` works as in drawCards.
 */
export function drawUnique(pack: CustomPack, count: number, rng: () => number = Math.random, dealt: number[] = []): number[] {
  const weights = cardWeights(pack);
  return Array.from({ length: count }, () => {
    if (pack.cards.every((_, i) => dealt.includes(i))) dealt.length = 0;
    const left = [...pack.cards.keys()].filter((i) => !dealt.includes(i));
    let x = rng() * left.reduce((sum, i) => sum + weights[i], 0);
    const pick = left.find((i) => (x -= weights[i]) < 0) ?? left[left.length - 1];
    dealt.push(pick);
    return pick;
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

/** One rarity's chance as a percentage: 4%, 0.5%. */
export const percent = (chance: number) => `${+(chance * 100).toFixed(chance < 0.1 ? 1 : 0)}%`;

export function ratesText(pack: CustomPack, separator = '・'): string {
  return chances(pack)
    .map((g) => `${pack.rarities[g.rarity].name} ${percent(g.chance)}`)
    .join(separator);
}

/* ---------- Share links ---------- */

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

/*
 * Link format "y" (current): the pack as text with control-character separators, each character written as 1 byte (ASCII),
 * 2 bytes (one of the ~2,900 common characters in charset.ts, most common first, so they compress well; 4,096 positions,
 * so the table can grow) or its UTF-8 bytes,
 * then deflated and base64url'd. Default rarities and a picture equal to the name's first character are left out.
 * "x" is the same without compression (old browsers).
 */
const TABLE = [...CHARSET_Y];
const INDEX = new Map(TABLE.map((c, i) => [c, i]));
const US = '\u001f',
  RS = '\u001e',
  GS = '\u001d';

function packBytes(text: string): Uint8Array {
  const out: number[] = [];
  const utf8 = new TextEncoder();
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const i = INDEX.get(ch);
    if (cp < 0x80) out.push(cp);
    else if (i !== undefined) out.push(0x80 + (i >> 8), i & 0xff);
    else out.push(...utf8.encode(ch));
  }
  return Uint8Array.from(out);
}

function unpackBytes(b: Uint8Array): string {
  const utf8 = new TextDecoder('utf-8', { fatal: true });
  let text = '';
  for (let k = 0; k < b.length;) {
    const x = b[k];
    if (x < 0x80) {
      text += String.fromCharCode(x);
      k++;
    } else if (x <= 0x8f) {
      const ch = TABLE[((x - 0x80) << 8) | (b[k + 1] ?? 0)];
      if (ch === undefined) throw new Error('bad character');
      text += ch;
      k += 2;
    } else if (x >= 0xc2) {
      const n = x >= 0xf0 ? 4 : x >= 0xe0 ? 3 : 2;
      text += utf8.decode(b.subarray(k, k + n));
      k += n;
    } else throw new Error('bad byte');
  }
  return text;
}

const sameRarities = (r: Rarity[]) =>
  r.length === DEFAULT_RARITIES.length && r.every((x, i) => x.name === DEFAULT_RARITIES[i].name && x.weight === DEFAULT_RARITIES[i].weight);

function toText(p: CustomPack): string {
  const head = [p.title, p.sub, p.hue, p.limit ?? '', p.style || ''].join(US).replace(/\u001f+$/, '');
  const rarities = sameRarities(p.rarities) ? '' : p.rarities.map((r) => r.name + US + r.weight).join(GS);
  const cards = p.cards
    .map((c) =>
      [c.name, c.rarity, c.emoji === graphemes(c.name)[0] ? '' : c.emoji, c.text, c.hue ?? '', c.icon ?? '', c.iconColor ?? '']
        .join(US)
        .replace(/\u001f+$/, ''),
    )
    .join(GS);
  return [head, rarities, cards].join(RS);
}

function fromText(text: string): unknown {
  const [head = '', rarities = '', cards = ''] = text.split(RS);
  const [title, subtitle, hue, limit, style] = head.split(US);
  return {
    style: style ? Number(style) : undefined,
    title,
    subtitle,
    hue: Number(hue),
    limit: limit ? Number(limit) : undefined,
    rarities: rarities
      ? rarities.split(GS).map((r) => {
          const [name, weight] = r.split(US);
          return { name, weight: Number(weight) };
        })
      : undefined,
    cards: cards.split(GS).map((c) => {
      const [name, rarity, emoji, cardText, h, icon, iconColor] = c.split(US);
      return { name, rarity: Number(rarity), emoji, text: cardText, hue: h ? Number(h) : undefined, icon: icon || undefined, iconColor: iconColor || undefined };
    }),
  };
}

/** No pack within LIMITS comes near this once unpacked; anything larger is refused. */
const MAX_BYTES = 200_000;

/** The pack as a link-safe string (format "y"; "x" where the browser cannot compress). */
export async function encodePack(pack: CustomPack): Promise<string> {
  const bytes = packBytes(toText(pack));
  try {
    return 'y' + toB64(await pipe(bytes, new CompressionStream('deflate-raw')));
  } catch {
    // No CompressionStream, or one without "deflate-raw" (Chrome before 103): a longer link that still works everywhere.
    return 'x' + toB64(bytes);
  }
}

/** Reads a pack from a link; null when it is broken. The result is validated like any other input. */
export async function decodePack(code: string, limits: PackLimits = LIMITS): Promise<CustomPack | null> {
  try {
    const kind = code[0],
      body = fromB64(code.slice(1));
    const inflate = async () => {
      let stream: DecompressionStream | null = null;
      try {
        stream = new DecompressionStream('deflate-raw');
      } catch {
        // Older browsers (Safari before 16.4, Chrome before 103) get a small decoder instead, loaded only for them.
        const { inflateRaw } = await import('./inflate');
        return inflateRaw(body, MAX_BYTES + 1);
      }
      return pipe(body, stream);
    };
    if (kind !== 'y' && kind !== 'x') return null;
    const bytes = kind === 'y' ? await inflate() : body;
    // Refuse anything that inflates beyond any pack the limits allow.
    if (bytes.length > MAX_BYTES) return null;
    const raw = fromText(unpackBytes(bytes));
    return readPack(raw, limits).pack;
  } catch {
    return null;
  }
}

/** Reads the share hash: #p=<pack> or #s=<short link token>, then &r=<card numbers drawn, dot separated>. */
export function readHash(hash: string): { code: string | null; short: string | null; drawn: number[] } {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  // A link without results has no r: ''.split('.') gives [''], and Number('') is 0, which read as 「a friend drew card 1」.
  const drawn = (params.get('r') ?? '')
    .split('.')
    .filter((x) => x.trim() !== '')
    .map((x) => Number(x))
    .filter((n) => Number.isInteger(n) && n >= 0)
    .slice(0, 10);
  return { code: params.get('p'), short: params.get('s'), drawn };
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
        ...(c.icon ? { icon: c.icon } : {}),
        ...(c.iconColor ? { iconColor: c.iconColor } : {}),
      })),
    },
    null,
    2,
  );
}

/* ---------- AI prompt ---------- */

/** The AI prompt. With icons, every card also names an open-source icon (icons.ts), keeping the emoji as a fallback. */
export function promptFor(lang: PackLang, theme: string, count: number, icons = false): string {
  if (lang === 'en') return promptEn(theme.trim() || '(your theme here)', count, icons);
  const t = theme.trim() || (lang === 'ja' ? '（ここにテーマ）' : '（在這裡填主題）');
  const iconFieldJa = icons ? ', "icon": "カードのアイコン名（省略可。入れるとアイコン、入れなければ絵文字が絵になる。例：cat、pizza、tabler:bowl-chopsticks）", "iconColor": "#アイコンの色（省略可、省略すると白）"' : '';
  const iconRulesJa = icons
    ? `
- カードの絵は絵文字でもアイコンでも自由に選んでよく、まぜてもよい。絵文字のほうが合うカードは icon を省略する。
- icon には、オープンソースのアイコン集 Lucide（https://lucide.dev/icons）または Tabler Icons（https://tabler.io/icons）に実在するアイコン名を入れる。英小文字で、単語は - でつなぐ（例：cat、ice-cream-cone、gamepad-2）。
- 名前だけなら Lucide から探す。Tabler のアイコンを使うときは「tabler:」を前につける（例：tabler:bowl-chopsticks、tabler:pig-money）。
- 存在するか自信がない名前は作らない。合うアイコンがなければ icon は省略する。emoji は全カードに必ず入れる（アイコンが見つからないときの代わりになる）。
- iconColor は省略してよい（白）。入れるなら #RRGGBB で、背景に埋もれない明るい色にする。`
    : '';
  const iconFieldZh = icons ? ', "icon": "卡面圖示名稱（可省略；有填就顯示圖示，沒填就顯示 emoji。例如 cat、pizza、tabler:bowl-chopsticks）", "iconColor": "#圖示顏色（可省略，預設白色）"' : '';
  const iconRulesZh = icons
    ? `
- 卡面要用 emoji 還是圖示可以自由選，混著用也可以；用 emoji 比較生動的卡就不要填 icon。
- icon 填開源圖示庫 Lucide（https://lucide.dev/icons）或 Tabler Icons（https://tabler.io/icons）裡真的存在的圖示名稱：全小寫英文，單字之間用 - 連接（例如 cat、ice-cream-cone、gamepad-2）。
- 只寫名稱會先找 Lucide；要用 Tabler 的圖示，名稱前面加「tabler:」（例如 tabler:bowl-chopsticks、tabler:pig-money）。
- 不確定名稱存不存在就不要編造；找不到合適的圖示就省略 icon。每張卡都一定要填 emoji，圖示找不到時會改用 emoji。
- iconColor 可以省略（白色）；要填就用 #RRGGBB，選在彩色底上看得清楚的亮色。`
    : '';
  if (lang === 'ja')
    return `ガチャゲームのカードパックを作ってください。テーマは「${t}」です。
説明文は書かず、\`\`\`json のコードブロックで次の形の JSON だけを出力してください。

\`\`\`json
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
    { "name": "カード名（${LIMITS.name}文字以内）", "rarity": "SSR", "emoji": "カードの絵：絵文字1つ、または漢字やひらがな1文字", "text": "カードの説明（${LIMITS.text}文字以内）"${iconFieldJa} }
  ]
}
\`\`\`

ルール：
- cards はちょうど ${count} 枚。名前は重複させない。
- rarities はレアな順に最大${LIMITS.rarities}種類。weight は出る確率の比率。レアなものほど枚数を少なくする。
- 各カードの rarity は rarities の name のどれか。${iconRulesJa}
- テーマに沿って、思わずシェアしたくなる楽しい内容に。実在の人物の個人情報、差別、性的・暴力的な内容は入れない。`;
  return `請幫我設計一套抽卡遊戲的卡包，主題是：「${t}」。
不要任何說明文字，請用 \`\`\`json 程式碼區塊，只輸出下面這種格式的 JSON：

\`\`\`json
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
    { "name": "卡片名稱（${LIMITS.name} 字內）", "rarity": "SSR", "emoji": "卡面圖案：一個 emoji，或是一個字", "text": "卡片描述（${LIMITS.text} 字內）"${iconFieldZh} }
  ]
}
\`\`\`

規則：
- cards 剛好 ${count} 張，名稱不要重複。
- rarities 從最稀有排到最常見，最多 ${LIMITS.rarities} 種；weight 是出現機率的比例。越稀有的卡張數越少。
- 每張卡的 rarity 必須是 rarities 裡的其中一個 name。${iconRulesZh}
- 內容要符合主題、有趣、讓人想分享；不要包含真實人物的隱私、歧視、色情或暴力內容。`;
}

function promptEn(theme: string, count: number, icons: boolean): string {
  const L = LIMITS_EN;
  const iconField = icons
    ? ', "icon": "icon name (optional: with one the card shows the icon, without one it shows the emoji, e.g. cat, pizza, tabler:bowl-chopsticks)", "iconColor": "#icon color (optional, white if left out)"'
    : '';
  const iconRules = icons
    ? `
- Pick an emoji or an icon for each card, whichever suits it better. Mixing them is fine. If the emoji works better, leave out icon.
- icon must be the name of an icon that really exists in Lucide (https://lucide.dev/icons) or Tabler Icons (https://tabler.io/icons): lowercase, words joined with - (e.g. cat, ice-cream-cone, gamepad-2).
- A name on its own means Lucide. For a Tabler icon, put "tabler:" in front (e.g. tabler:bowl-chopsticks, tabler:pig-money).
- Never make up an icon name. If you aren't sure one exists, leave out icon. Always fill in emoji on every card: it is used when an icon can't be found.
- iconColor is optional (white). If you use it, write #RRGGBB in a light color that stands out on a colored background.`
    : '';
  return `Design a pack of collectible cards for a pack-opening game. The theme is: "${theme}".
Don't explain anything. Reply with one \`\`\`json code block containing only JSON in this shape:

\`\`\`json
{
  "title": "pack name (up to ${L.title} characters)",
  "subtitle": "one short line under the name (up to ${L.sub} characters)",
  "color": "#main color of the pack",
  "rarities": [
    { "name": "Legendary", "weight": 3 },
    { "name": "Epic", "weight": 12 },
    { "name": "Rare", "weight": 35 },
    { "name": "Common", "weight": 50 }
  ],
  "cards": [
    { "name": "card name (up to ${L.name} characters)", "rarity": "Legendary", "emoji": "the card's picture: one emoji, or one or two characters", "text": "what the card says (up to ${L.text} characters)"${iconField} }
  ]
}
\`\`\`

Rules:
- Write exactly ${count} cards, each with a different name.
- List rarities from rarest to most common, ${L.rarities} at most, with names of up to ${L.rarityName} characters. weight is how often each one comes up compared with the others. The rarer it is, the fewer cards it should have.
- The rarity of every card must be one of the names in rarities.${iconRules}
- Keep it on theme, funny and specific, like something a friend would write. No private details about real people, and nothing hateful, sexual or violent.
- Make everything up yourself. No names, characters or logos from existing games, shows or brands.`;
}
