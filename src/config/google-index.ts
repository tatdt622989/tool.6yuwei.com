// Which pages Google may index. Pure: tested in google-index.test.ts.
//
// Pages left out here get <meta name="googlebot" content="noindex, follow"> and are dropped from
// the sitemap that robots.txt announces (/sitemap-index.xml). Only Googlebot reads that tag, so
// Bing and other engines keep indexing them, and /sitemap-all-index.xml still lists every page.
// The page itself, its URL and its links stay as they are.
import { splitLocale } from '../i18n/locales';

/**
 * Paths Google should not index. Each entry matches that path and everything under it.
 * An entry without a locale prefix ('/convert/') applies in every locale; one with a prefix
 * ('/en/bmi-calculator/') only in that locale.
 */
export const GOOGLE_NOINDEX: readonly string[] = [
  // Unit-pair pages: a short table and formula each (zh only).
  '/convert/',
  // Category hubs: mostly a list of links to tools.
  '/category/',
];

function matches(pathname: string, entry: string): boolean {
  return pathname === entry || pathname.startsWith(entry.endsWith('/') ? entry : `${entry}/`);
}

/** Site path ('/en/category/finance/') or full URL → may Google index it? */
export function isGoogleIndexable(pathOrUrl: string): boolean {
  const pathname = pathOrUrl.startsWith('/') ? pathOrUrl : new URL(pathOrUrl).pathname;
  const { path: basePath } = splitLocale(pathname);
  return !GOOGLE_NOINDEX.some((entry) => matches(pathname, entry) || matches(basePath, entry));
}
