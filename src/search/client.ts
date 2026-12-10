// Browser side of the on-site search, shared by the search dialog and the home page. The word vectors (about 1 MB)
// load the first time someone types, so pages cost nothing extra to open. What people type never leaves the browser.
import { localeFromTag } from '../i18n/locales';
import { buildDoc, parseVectors, rank, type SearchDoc, type WordVectors } from './semantic';

export interface SearchEntry {
  /** Name */
  n: string;
  /** Category */
  c: string;
  /** Path of the page */
  u: string;
  /** Title and keywords */
  k: string[];
}

/** Every tool and conversion page of this locale, written into the page by SearchDialog.astro. */
export const entries: SearchEntry[] = JSON.parse(document.getElementById('search-index')?.textContent ?? '[]');

export const searchTerms = (text: string) => text.trim().toLowerCase().split(/\s+/).filter(Boolean);

const vectorUrls = import.meta.glob<string>('./data/*.bin', { query: '?url', import: 'default', eager: true });
const phraseFiles = import.meta.glob<Record<string, string[]>>('./data/phrases.*.json', { import: 'default' });

let state: 'idle' | 'loading' | 'ready' | 'off' = 'idle';
let vectors: WordVectors;
let docs: SearchDoc<SearchEntry>[] = [];
const waiting = new Set<() => void>();

async function load(): Promise<void> {
  const locale = localeFromTag(document.documentElement.lang);
  const url = vectorUrls[`./data/${locale}.bin`];
  const loadPhrases = phraseFiles[`./data/phrases.${locale}.json`];
  // A locale without word vectors (es so far) keeps keyword search only.
  if (!url || !loadPhrases) throw new Error(`No search data for ${locale}`);
  const [response, phrases] = await Promise.all([fetch(url), loadPhrases()]);
  if (!response.ok) throw new Error(`Search data: HTTP ${response.status}`);
  vectors = parseVectors(await response.arrayBuffer());
  docs = entries
    .filter((e) => !e.u.startsWith('/convert/'))
    .map((e) => buildDoc(vectors, e, [e.n, ...e.k, ...(phrases[e.u.split('/').at(-2)!] ?? [])]));
}

/** Starts loading on the first call; `done` runs once it has finished, or failed and left keyword search on its own. */
export function prepareSimilar(done: () => void): void {
  if (state === 'ready' || state === 'off') return;
  waiting.add(done);
  if (state === 'loading') return;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  state = 'loading';
  (saveData ? Promise.reject() : load())
    .then(() => (state = 'ready'), () => (state = 'off'))
    .then(() => waiting.forEach((run) => run()));
}

export const similarPending = () => state === 'loading';

/** With this many keyword matches the visitor has found it; fewer are filled up to SHOWN with tools close in meaning. */
const ENOUGH = 4;
const SHOWN = 6;
/** Next to a keyword match, only tools this close are worth adding. */
const CLOSE = 0.65;

/** Tools that mean what the text says, best first, without the ones keyword search already found. */
export function similarTools(text: string, found: string[]): SearchEntry[] {
  if (state !== 'ready' || found.length >= ENOUGH) return [];
  return rank(vectors, docs, text)
    .filter((r) => found.length === 0 || r.score >= CLOSE)
    .map((r) => r.item)
    .filter((e) => !found.includes(e.u))
    .slice(0, SHOWN - found.length);
}
