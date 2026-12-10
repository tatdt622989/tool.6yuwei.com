// Meaning-based tool search that runs in the visitor's browser: no server, no model, one small data file per locale.
//
// src/search/data/<locale>.bin holds a word list with one vector per word, made offline by scripts/search-vectors.mjs.
// A text becomes the weighted average of its words' vectors, and two texts are close in meaning when their vectors
// point the same way. Pure module: no DOM and no network, so tests run the same code as the site.

export interface WordVectors {
  dim: number;
  /** word → row */
  rows: Map<string, number>;
  longest: number;
  /** How much a word says about the meaning: 「的」 is near 0, 「房貸」 near 255. */
  weights: Uint8Array;
  /** How rare a word is (−10 × log probability); splitting a sentence picks the cheapest set of words. */
  costs: Uint8Array;
  vectors: Int8Array;
}

/** Layout: uint32 count, dim, byte length of the words; then the words joined by \n, weights, costs, vectors. */
export function parseVectors(buffer: ArrayBuffer): WordVectors {
  const [count, dim, bytes] = new Uint32Array(buffer, 0, 3);
  if (buffer.byteLength !== 12 + bytes + count * (2 + dim)) throw new Error('Search data is incomplete');
  const words = new TextDecoder().decode(new Uint8Array(buffer, 12, bytes)).split('\n');
  const at = 12 + bytes;
  return {
    dim,
    rows: new Map(words.map((word, row) => [word, row])),
    longest: words.reduce((n, word) => Math.max(n, word.length), 1),
    weights: new Uint8Array(buffer, at, count),
    costs: new Uint8Array(buffer, at + count, count),
    vectors: new Int8Array(buffer, at + 2 * count, count * dim),
  };
}

const RUNS = /[a-z][a-z0-9+#.'-]*|[々ぁ-ゖァ-ー㐀-鿿]+/g;
/** [ending to drop, what to put back]; the first form found in the word list wins. */
const ENDINGS = [['', ''], ["'s", ''], ['s', ''], ['es', ''], ['ed', ''], ['ed', 'e'], ['ing', ''], ['ing', 'e'], ['ly', ''], ['er', '']];
const UNKNOWN_COST = 300;

function latinWord(v: WordVectors, word: string): string | undefined {
  for (const [ending, instead] of ENDINGS) {
    if (!word.endsWith(ending)) continue;
    const base = word.slice(0, word.length - ending.length) + instead;
    if (v.rows.has(base)) return base;
  }
  return undefined;
}

/** Chinese and Japanese have no spaces: find the split into known words with the lowest total cost. */
function splitCjk(v: WordVectors, run: string): string[] {
  const best = [0];
  const from = [0];
  for (let end = 1; end <= run.length; end++) {
    best[end] = Infinity;
    for (let start = Math.max(0, end - v.longest); start < end; start++) {
      const row = v.rows.get(run.slice(start, end));
      if (row === undefined && end - start > 1) continue;
      const cost = best[start] + (row === undefined ? UNKNOWN_COST : v.costs[row]);
      if (cost < best[end]) {
        best[end] = cost;
        from[end] = start;
      }
    }
  }
  const words: string[] = [];
  for (let end = run.length; end > 0; end = from[end]) words.unshift(run.slice(from[end], end));
  return words.filter((word) => v.rows.has(word));
}

/** The known words of a text, in order. Digits, symbols and unknown words are skipped. */
export function splitWords(v: WordVectors, text: string): string[] {
  return (text.normalize('NFKC').toLowerCase().match(RUNS) ?? []).flatMap((run) => {
    if (run.charCodeAt(0) >= 128) return splitCjk(v, run);
    return (v.rows.has(run) ? [run] : run.split(/[-.]/)).flatMap((word) => latinWord(v, word) ?? []);
  });
}

/** Unit vector of a text, or null when it has no known word. */
export function encode(v: WordVectors, text: string): Float32Array | null {
  const sum = new Float32Array(v.dim);
  for (const word of splitWords(v, text)) {
    const row = v.rows.get(word)!;
    for (let i = 0; i < v.dim; i++) sum[i] += v.weights[row] * v.vectors[row * v.dim + i];
  }
  const length = Math.hypot(...sum);
  return length > 0 ? sum.map((x) => x / length) : null;
}

export interface SearchDoc<T> {
  item: T;
  vectors: Float32Array[];
}

/** One document per tool: its name, title, keywords and everyday phrasings each keep their own vector. */
export function buildDoc<T>(v: WordVectors, item: T, texts: string[]): SearchDoc<T> {
  return { item, vectors: texts.flatMap((text) => encode(v, text) ?? []) };
}

/** Below this, a match is more likely noise than meaning. */
export const MIN_SCORE = 0.4;
/** Next to a clear best match, anything far behind it is dropped (share of the best score). */
const KEEP = 0.6;

/** Closest documents first. The best text counts most; the next three keep one lucky match from winning. */
export function rank<T>(v: WordVectors, docs: SearchDoc<T>[], query: string): { item: T; score: number }[] {
  const q = encode(v, query);
  if (!q) return [];
  const results = docs
    .map(({ item, vectors }) => {
      const top = vectors.map((d) => d.reduce((s, x, i) => s + x * q[i], 0)).sort((a, b) => b - a).slice(0, 4);
      return { item, score: top.length ? 0.6 * top[0] + (0.4 * top.reduce((a, b) => a + b, 0)) / top.length : 0 };
    })
    .sort((a, b) => b.score - a.score);
  const least = Math.max(MIN_SCORE, KEEP * (results[0]?.score ?? 0));
  return results.filter((r) => r.score >= least);
}
