import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOCALES } from '../i18n/locales';
import { isReleased, UNRELEASED } from './unreleased';
import { keepOffline } from './unreleased-build';

const SLUG = 'youtuber-higher-lower';
/** The tool list of the live site (LIVE_SITE=1), or of any other build (''). */
const load = async (live: '1' | '') => {
  vi.stubEnv('LIVE_SITE', live);
  vi.resetModules();
  return import('../tools/registry');
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('tools that are not released', () => {
  it('are existing tools, listed under the name visitors would see', async () => {
    const { findTool } = await load('');
    for (const [slug, name] of Object.entries(UNRELEASED)) expect(findTool(slug, 'zh-TW')?.name, slug).toContain(name);
  });

  it('are missing from every list, search and related link on the live site', async () => {
    const registry = await load('1');
    for (const slug of Object.keys(UNRELEASED)) {
      expect(isReleased(slug)).toBe(false);
      for (const locale of LOCALES) {
        expect(registry.hasTool(slug, locale)).toBe(false);
        expect(registry.toolsFor(locale).map((t) => t.slug)).not.toContain(slug);
        for (const tool of registry.toolsFor(locale)) expect(registry.relatedTools(tool, 20).map((t) => t.slug)).not.toContain(slug);
      }
    }
  });

  it('have their page and links in every other build, so they can be tested', async () => {
    const registry = await load('');
    expect(isReleased(SLUG)).toBe(true);
    expect(registry.toolsFor('zh-TW').map((t) => t.slug)).toContain(SLUG);
    expect(registry.hasTool(SLUG, 'zh-TW')).toBe(true);
    expect(registry.relatedTools(registry.getTool('youtuber-gacha', 'zh-TW')).map((t) => t.slug)).toContain(SLUG);
  });

  it('do not hold back any other tool', async () => {
    const all = (await load('')).toolsFor('zh-TW').map((t) => t.slug);
    const online = (await load('1')).toolsFor('zh-TW').map((t) => t.slug);
    expect(all.filter((slug) => !online.includes(slug))).toEqual(Object.keys(UNRELEASED));
  });

  it('are left out by the Dockerfile, which builds the live site', () => {
    const lines = readFileSync(join(process.cwd(), 'Dockerfile'), 'utf8')
      .split('\n')
      .filter((line) => !line.startsWith('#'));
    // Fixed in the file and set once, in the same stage as the build and before it.
    expect(lines.filter((line) => line.includes('LIVE_SITE'))).toEqual(['ENV LIVE_SITE=1']);
    const builds = lines.flatMap((line, i) => (/\bbuild\b/.test(line) && line.startsWith('RUN') ? [i] : []));
    expect(builds).toHaveLength(1);
    const stage = lines.slice(0, builds[0]).findLastIndex((line) => line.startsWith('FROM'));
    expect(lines.slice(stage, builds[0])).toContain('ENV LIVE_SITE=1');
  });
});

describe('keepOffline', () => {
  const tools = { 'new-tool': '新工具' };
  let dist: string;
  const put = (file: string, text = '') => {
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), text);
  };
  beforeEach(() => {
    dist = mkdtempSync(join(tmpdir(), 'unreleased-'));
    put('index.html', '首頁');
    put('sitemap-0.xml', '/old-tool/');
  });
  afterEach(() => rmSync(dist, { recursive: true, force: true }));

  it('deletes the share images and data of the tool and nothing else', () => {
    put('og/zh-TW/new-tool.png');
    put('og/en/new-tool.png');
    put('og/zh-TW/my-new-tool.png');
    put('data/new-tool/2026-12-25.json', '{"name":"新工具"}');
    put('data/old-tool/2026-12-25.json', '{}');
    keepOffline(dist, tools);
    const left = (file: string) => existsSync(join(dist, file));
    expect(['og/zh-TW/new-tool.png', 'og/en/new-tool.png', 'data/new-tool'].filter(left)).toEqual([]);
    expect(['og/zh-TW/my-new-tool.png', 'data/old-tool/2026-12-25.json', 'index.html'].every(left)).toBe(true);
  });

  it.each([
    ['a page that links to it', 'about/index.html', '<a href="/new-tool/">'],
    ['a page that names it', 'privacy/index.html', '「新工具」'],
    ['a sitemap', 'sitemap-all-0.xml', '/new-tool/'],
    ['a tool list', 'tools.json', '{"slug":"new-tool"}'],
  ])('stops the build for %s', (_, file, text) => {
    put(file, text);
    expect(() => keepOffline(dist, tools)).toThrow(file);
  });

  it('leaves everything alone once all tools are released', () => {
    put('og/zh-TW/new-tool.png');
    put('new-tool/index.html', '新工具');
    keepOffline(dist, {});
    expect(existsSync(join(dist, 'og/zh-TW/new-tool.png'))).toBe(true);
  });
});
