import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GOOGLE_INDEX, googleNoindexSince, googleRecrawlSitemap, isGoogleIndexable } from './google-index';

const TOOLS = new URL('../tools/', import.meta.url).pathname;
const META_FILE: Record<string, string> = { '': 'meta.ts', en: 'meta.en.ts', ja: 'meta.ja.ts', es: 'meta.es.ts' };

describe('GOOGLE_INDEX', () => {
  it('lists each path once, with a trailing slash', () => {
    expect(new Set(GOOGLE_INDEX).size).toBe(GOOGLE_INDEX.length);
    for (const path of GOOGLE_INDEX) expect(path).toMatch(/^\/(.+\/)?$/);
  });

  it('names only tools that exist in that locale', () => {
    for (const path of GOOGLE_INDEX.filter((p) => p !== '/')) {
      const segments = path.split('/').filter(Boolean);
      const [locale, slug] = segments.length === 2 ? segments : ['', segments[0]];
      expect(segments.length, path).toBeLessThanOrEqual(2);
      expect(existsSync(`${TOOLS}${slug}/${META_FILE[locale]}`), path).toBe(true);
    }
  });
});

describe('isGoogleIndexable', () => {
  it('keeps the listed pages in their own locale only', () => {
    expect(isGoogleIndexable('/')).toBe(true);
    expect(isGoogleIndexable('/es/gift-exchange/')).toBe(true);
    expect(isGoogleIndexable('/gift-exchange/')).toBe(true);
    expect(isGoogleIndexable('/en/scratch-card/')).toBe(true);
    expect(isGoogleIndexable('/ja/japan-time/')).toBe(true);
    expect(isGoogleIndexable('/japan-time/')).toBe(false);
    expect(isGoogleIndexable('/ja/scratch-card/')).toBe(false);
  });

  it('skips every page not listed', () => {
    expect(isGoogleIndexable('/en/')).toBe(false);
    expect(isGoogleIndexable('/about/')).toBe(false);
    expect(isGoogleIndexable('/convert/cm-to-inch/')).toBe(false);
    expect(isGoogleIndexable('/category/finance/')).toBe(false);
    expect(isGoogleIndexable('/ja/category/party/')).toBe(false);
    expect(isGoogleIndexable('/vacuum-chamber/')).toBe(false);
  });

  it('does not match a listed path as a prefix', () => {
    expect(isGoogleIndexable('/gift-exchange/extra/')).toBe(false);
  });

  it('accepts full URLs and paths without the trailing slash', () => {
    expect(isGoogleIndexable('https://tool.6yuwei.com/en/gift-exchange/')).toBe(true);
    expect(isGoogleIndexable('https://tool.6yuwei.com/')).toBe(true);
    expect(isGoogleIndexable('https://tool.6yuwei.com/en/category/finance/')).toBe(false);
    expect(isGoogleIndexable('/gift-exchange')).toBe(true);
  });
});

describe('googleNoindexSince', () => {
  it('dates unit-pair and category pages from the first deploy, in every locale', () => {
    expect(googleNoindexSince('/convert/cm-to-inch/')).toBe('2026-12-04');
    expect(googleNoindexSince('/category/finance/')).toBe('2026-12-04');
    expect(googleNoindexSince('https://tool.6yuwei.com/en/category/party/')).toBe('2026-12-04');
  });

  it('dates every other page from the allowlist deploy', () => {
    expect(googleNoindexSince('/en/')).toBe('2026-12-10');
    expect(googleNoindexSince('/ja/scratch-card/')).toBe('2026-12-10');
    expect(googleNoindexSince('/converter-guide/')).toBe('2026-12-10');
  });
});

describe('googleRecrawlSitemap', () => {
  const xml = googleRecrawlSitemap([
    'https://tool.6yuwei.com/ja/scratch-card/',
    'https://tool.6yuwei.com/gift-exchange/',
    'https://tool.6yuwei.com/convert/cm-to-inch/',
  ]);

  it('lists only the skipped pages, sorted, each with its lastmod', () => {
    expect(xml).toContain('<loc>https://tool.6yuwei.com/convert/cm-to-inch/</loc><lastmod>2026-12-04</lastmod>');
    expect(xml).toContain('<loc>https://tool.6yuwei.com/ja/scratch-card/</loc><lastmod>2026-12-10</lastmod>');
    expect(xml).not.toContain('/gift-exchange/');
    expect(xml.indexOf('/convert/')).toBeLessThan(xml.indexOf('/ja/scratch-card/'));
  });

  it('is a sitemap urlset', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
  });
});
