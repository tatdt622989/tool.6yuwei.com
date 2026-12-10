// Makes src/search/data/<locale>.bin, the word vectors behind the on-site search (see src/search/semantic.ts).
//
// Usage: ollama pull bge-m3
//        node scripts/search-vectors.mjs <path to tokenizer.json from huggingface.co/BAAI/bge-m3> [locale ...]
//
// Runs on a Mac with Ollama and takes a few minutes per locale. New tools do not need it: the site reads their name,
// keywords and phrases with the words it already knows. Run it again when many new words have come in.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as OpenCC from 'opencc-js';
import { runnerImport } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [tokenizerPath, ...only] = process.argv.slice(2);
if (!tokenizerPath) throw new Error('Pass the path to the bge-m3 tokenizer.json');

const DIM = 64;
const MAX_WORDS = { 'zh-TW': 14000, ja: 14000, en: 16000 };
const EXTRA_ENGLISH = 600; // common English words kept in the Chinese and Japanese lists
const RARE = -15; // log probability given to words the tokenizer does not list
const WEIGHT_A = 3e-5; // smaller = common words count less

const load = async (path) => (await runnerImport(join(root, path), { root, configFile: false, logLevel: 'error' })).module;
const { toolsFor } = await load('src/tools/registry.ts');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

async function embed(texts) {
  const out = [];
  for (let i = 0; i < texts.length; i += 128) {
    const response = await fetch('http://127.0.0.1:11434/api/embed', {
      method: 'POST',
      body: JSON.stringify({ model: 'bge-m3', input: texts.slice(i, i + 128) }),
    });
    const { embeddings, error } = await response.json();
    if (!embeddings) throw new Error(`Ollama: ${error}`);
    out.push(...embeddings.map((e) => Float64Array.from(e)));
    process.stdout.write(`\r  ${out.length} / ${texts.length}`);
  }
  process.stdout.write('\n');
  return out;
}

// ---- word lists

const HAN = /^\p{Script=Han}+$/u;
const CJK = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+$/u;
const LATIN = /^[a-z][a-z0-9+#.-]*$/;

const pieces = readJson(tokenizerPath).model.vocab;
const logProb = new Map();
for (const [piece, score] of pieces) {
  const word = piece.replace(/^▁/, '').toLowerCase();
  if (!(logProb.get(word) >= score)) logProb.set(word, score);
}
const wordStarts = new Set(pieces.filter(([p]) => p.startsWith('▁')).map(([p]) => p.slice(1)));

const dictionary = new Set(readFileSync('/usr/share/dict/words', 'utf8').toLowerCase().split('\n'));
const isEnglish = (w) =>
  wordStarts.has(w) &&
  w.length > 1 &&
  (dictionary.has(w) ||
    ['s', 'es', 'ed', 'd', 'ing'].some((e) => w.endsWith(e) && dictionary.has(w.slice(0, -e.length))) ||
    (/(ing|ed)$/.test(w) && dictionary.has(w.replace(/(ing|ed)$/, 'e'))));

// Traditional Chinese: the word changes when simplified, or is written the same either way.
const toTraditional = OpenCC.Converter({ from: 'cn', to: 't' });
const toSimplified = OpenCC.Converter({ from: 't', to: 'cn' });
const isTraditional = (w) => HAN.test(w) && (toTraditional(w) === w || toSimplified(w) !== w);

// Japanese: every kanji is in Shift JIS, which leaves out most simplified Chinese characters.
const shiftJis = new Set();
for (let lead = 0x88; lead <= 0xea; lead++) {
  if (lead >= 0xa0 && lead < 0xe0) continue;
  for (let trail = 0x40; trail < 0xfd; trail++) for (const c of new TextDecoder('shift_jis').decode(Uint8Array.of(lead, trail))) shiftJis.add(c);
}
const isJapanese = (w) => CJK.test(w) && [...w].every((c) => !HAN.test(c) || shiftJis.has(c));

const belongs = { 'zh-TW': isTraditional, ja: isJapanese, en: (w) => LATIN.test(w) && isEnglish(w) };

function wordList(locale, tools, phrases) {
  const normal = (s) => s.normalize('NFKC').toLowerCase();
  const texts = tools.flatMap((t) => [
    t.name, t.seoTitle, t.description, t.intro, ...t.keywords, ...t.howTo,
    ...t.faq.map((f) => f.q), ...t.sections.flatMap((s) => [s.heading, ...s.body]), ...(phrases[t.slug] ?? []),
  ]);
  const found = new Set(tools.flatMap((t) => [t.name, ...t.keywords]).map(normal).filter((k) => CJK.test(k) && k.length <= 5));
  const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
  for (const text of texts) for (const { segment, isWordLike } of segmenter.segment(normal(text))) if (isWordLike && segment.length <= 24) found.add(segment);

  const words = new Map();
  for (const word of found) if (CJK.test(word) || LATIN.test(word)) words.set(word, logProb.get(word) ?? RARE);
  const common = [...logProb].sort((a, b) => b[1] - a[1]);
  for (const [word, score] of common.filter(([w]) => belongs[locale](w))) {
    if (words.size >= MAX_WORDS[locale]) break;
    if (!words.has(word)) words.set(word, score);
  }
  if (locale !== 'en') for (const [word, score] of common.filter(([w]) => /^[a-z]+$/.test(w) && isEnglish(w)).slice(0, EXTRA_ENGLISH)) if (!words.has(word)) words.set(word, score);
  return words;
}

// ---- 1024 → 64 dimensions: keep the directions in which the tools differ most from each other

const dot = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};
const mean = (rows) => rows[0].map((_, i) => rows.reduce((s, r) => s + r[i], 0) / rows.length);
const unit = (v) => {
  const n = Math.sqrt(dot(v, v)) || 1;
  return v.map((x) => x / n);
};

function principalAxes(rows, count) {
  const m = mean(rows);
  const centred = rows.map((r) => r.map((x, i) => x - m[i]));
  let seed = 1;
  const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) - 0.5; // fixed seed: same input, same file
  let axes = Array.from({ length: count }, () => Float64Array.from({ length: m.length }, random));
  for (let round = 0; round < 60; round++) {
    axes = axes.map((axis) => {
      const next = new Float64Array(m.length);
      for (const row of centred) {
        const d = dot(row, axis);
        for (let i = 0; i < next.length; i++) next[i] += d * row[i];
      }
      return next;
    });
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < i; j++) {
        const d = dot(axes[i], axes[j]);
        axes[i] = axes[i].map((x, k) => x - d * axes[j][k]);
      }
      axes[i] = unit(axes[i]);
    }
  }
  return axes;
}

for (const locale of only.length ? only : Object.keys(MAX_WORDS)) {
  const tools = toolsFor(locale);
  const phrases = readJson(join(root, `src/search/data/phrases.${locale}.json`));
  const words = wordList(locale, tools, phrases);
  console.log(`${locale}: ${words.size} words, ${tools.length} tools`);

  const axes = principalAxes(await embed(tools.flatMap((t) => [t.name, t.seoTitle, t.intro, ...t.keywords, ...t.faq.map((f) => f.q)])), DIM);
  const full = await embed([...words.keys()]);
  const centre = mean(full);
  const small = full.map((v) => {
    const centred = v.map((x, i) => x - centre[i]);
    return unit(axes.map((axis) => dot(axis, centred)));
  });
  const scale = 127 / small.reduce((n, v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), n), 0);

  const text = Buffer.from([...words.keys()].join('\n'));
  const scores = [...words.values()];
  const file = join(root, `src/search/data/${locale}.bin`);
  const bytes = Buffer.concat([
    Buffer.from(Uint32Array.of(words.size, DIM, text.length).buffer),
    text,
    Buffer.from(scores.map((s) => Math.max(1, Math.round((255 * WEIGHT_A) / (WEIGHT_A + Math.exp(s)))))),
    Buffer.from(scores.map((s) => Math.min(255, Math.round(-10 * s)))),
    Buffer.from(Int8Array.from(small.flatMap((v) => v.map((x) => Math.round(x * scale)))).buffer),
  ]);
  writeFileSync(file, bytes);
  console.log(`  ${file}: ${(bytes.length / 1024).toFixed()} KB`);
}
