// Which pages Google may index. Pure: tested in google-index.test.ts.
//
// Only the pages in GOOGLE_INDEX may be indexed by Google. Every other page gets
// <meta name="googlebot" content="noindex, follow"> and is dropped from the sitemap that robots.txt
// announces (/sitemap-index.xml). Only Googlebot reads that tag, so Bing and other engines keep
// indexing every page, and /sitemap-all-index.xml still lists them all. The page itself, its URL
// and its links stay as they are.

/**
 * Exact paths, locale prefix included, that Google may index: the pages people actually land on
 * and use, per site analytics up to 2026-12-09. A new tool is left out until people use it; add it
 * here once it does.
 */
export const GOOGLE_INDEX: readonly string[] = [
  '/',
  '/muse-invite-code/',
  '/en/muse-invite-code/',
  '/ja/muse-invite-code/',
  '/gift-exchange/',
  '/es/gift-exchange/',
  '/en/gift-exchange/',
  '/ja/gift-exchange/',
  '/scratch-card/',
  '/en/scratch-card/',
  '/ja/japan-time/',
  '/birthday-candles/',
  '/en/birthday-candles/',
  '/ja/birthday-candles/',
  '/es/birthday-candles/',
  '/prize-draw/',
  '/custom-card-pack/',
  '/en/custom-card-pack/',
  '/reaction-test/',
  '/ichiban-kuji/',
  '/ja/ichiban-kuji/',
  '/bingo/',
  '/typing-test/',
  '/random-picker/',
  '/sleep-calculator/',
  '/birthday-moon/',
  '/salary-per-second/',
  '/age-calculator/',
  '/age-rank/',
  '/decibel-meter/',
  '/ascii-art/',
  '/salary-calculator/',
  '/discount-calculator/',
  '/bead-pattern/',
];

const INDEXABLE = new Set(GOOGLE_INDEX);

function pathnameOf(pathOrUrl: string): string {
  const pathname = pathOrUrl.startsWith('/') ? pathOrUrl : new URL(pathOrUrl).pathname;
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

/** Site path ('/en/gift-exchange/') or full URL → may Google index it? */
export function isGoogleIndexable(pathOrUrl: string): boolean {
  return INDEXABLE.has(pathnameOf(pathOrUrl));
}

// Recrawl sitemap. Googlebot last fetched most pages in early November, so it has not seen their
// noindex tags. This extra sitemap, listed in /sitemap-index.xml, gives each skipped page a lastmod
// newer than that crawl so Google fetches it again. Remove it once Search Console shows the
// skipped pages crawled after these dates.

/** Served path of the recrawl sitemap. */
export const GOOGLE_RECRAWL_SITEMAP = 'sitemap-google-recrawl.xml';

/** Unit-pair and category pages have told Googlebot noindex since the 2026-12-04 deploy. */
const NOINDEX_SINCE_FIRST = '2026-12-04';
const FIRST_NOINDEX_SECTIONS = ['convert', 'category'];
/** Every other page outside GOOGLE_INDEX since the allowlist deploy. */
const NOINDEX_SINCE_ALLOWLIST = '2026-12-10';

/** Date (YYYY-MM-DD) the page started telling Googlebot noindex: its lastmod in the recrawl sitemap. */
export function googleNoindexSince(pathOrUrl: string): string {
  const segments = pathnameOf(pathOrUrl).split('/').filter(Boolean);
  const section = ['en', 'ja', 'es'].includes(segments[0] ?? '') ? segments[1] : segments[0];
  return FIRST_NOINDEX_SECTIONS.includes(section ?? '') ? NOINDEX_SINCE_FIRST : NOINDEX_SINCE_ALLOWLIST;
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The recrawl sitemap for these page URLs: the ones Google is told to skip, each with its lastmod. */
export function googleRecrawlSitemap(urls: readonly string[]): string {
  const entries = [...urls]
    .filter((url) => !isGoogleIndexable(url))
    .sort()
    .map((url) => `<url><loc>${escapeXml(url)}</loc><lastmod>${googleNoindexSince(url)}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>\n`;
}
