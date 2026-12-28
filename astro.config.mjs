import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';
import { GOOGLE_RECRAWL_SITEMAP, googleRecrawlSitemap, isGoogleIndexable } from './src/config/google-index.ts';
import { isReleased, UNRELEASED } from './src/config/unreleased.ts';
import { keepOffline } from './src/config/unreleased-build.ts';

const SITE = 'https://tool.6yuwei.com';

// Keep in sync with src/i18n/locales.ts (LOCALE_INFO[*].hreflang). zh-TW is the unprefixed default.
const SITEMAP_LOCALES = { 'zh-TW': 'zh-TW', en: 'en', ja: 'ja', es: 'es' };

const sitemapOptions = {
  filter: (page) => !page.includes('/404'),
  changefreq: 'weekly',
  // Emits <xhtml:link rel="alternate" hreflang> for pages that exist under the same path in several locales.
  i18n: { defaultLocale: 'zh-TW', locales: SITEMAP_LOCALES },
  // Add x-default (zh-TW version, else en), matching the <link rel="alternate"> tags in BaseLayout.
  serialize(item) {
    if (item.links && item.links.length > 1) {
      const preferred = item.links.find((l) => l.lang === 'zh-TW') ?? item.links.find((l) => l.lang === 'en') ?? item.links[0];
      item.links = [...item.links, { url: preferred.url, lang: 'x-default' }];
    }
    return item;
  },
};

/** Writes /sitemap-google-recrawl.xml: the pages Google is told to skip, so it fetches them again. */
const googleRecrawl = {
  name: 'google-recrawl-sitemap',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      const urls = pages
        .map((p) => new URL(p.pathname, `${SITE}/`).href)
        .filter((url) => sitemapOptions.filter(url));
      await writeFile(new URL(GOOGLE_RECRAWL_SITEMAP, dir), googleRecrawlSitemap(urls));
    },
  },
};

/** On the live site, tools in src/config/unreleased.ts leave no files behind, and the build fails if a page names one. */
const unreleased = {
  name: 'unreleased-tools',
  hooks: {
    'astro:build:done': ({ dir }) =>
      keepOffline(fileURLToPath(dir), Object.fromEntries(Object.entries(UNRELEASED).filter(([slug]) => !isReleased(slug)))),
  },
};

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  integrations: [
    // /sitemap-index.xml (announced in robots.txt, submitted to Google): the pages Google may index,
    // plus the recrawl sitemap of the pages it is told to skip (see src/config/google-index.ts).
    sitemap({
      ...sitemapOptions,
      filter: (page) => sitemapOptions.filter(page) && isGoogleIndexable(page),
      customSitemaps: [`${SITE}/${GOOGLE_RECRAWL_SITEMAP}`],
    }),
    // /sitemap-all-index.xml: every page, for Bing Webmaster Tools and other engines.
    sitemap({ ...sitemapOptions, filenameBase: 'sitemap-all' }),
    googleRecrawl,
    // Last, so it also reads the sitemaps.
    unreleased,
  ],
});
