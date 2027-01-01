// A received card's words must leave the address before any Google script can read it. Runs the real inline scripts of
// BaseLayout.astro, in their order on the page, in a small stand-in for the browser. scripts/check-card-links.mjs does the
// same in Chrome on the built site.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { decodeCard, encodeCard, linkHash, type Card } from './logic';
import en from './meta.en';
import es from './meta.es';
import ja from './meta.ja';
import zh from './meta';

const HOST = 'tool.example';
const source = readFileSync(new URL('../../layouts/BaseLayout.astro', import.meta.url), 'utf8');
const head = source.slice(source.indexOf('<head>'), source.indexOf('</head>'));
const scripts = [...head.matchAll(/<script is:inline define:vars=\{\{(.*?)\}\}>([\s\S]*?)<\/script>/g)].map((m) => m[2]);

const look = { cover: 'gold', theme: 'cream', threshold: 50 } as const;
const cards: Record<string, Card> = {
  message: { ...look, message: '今晚的大餐我請客', title: '生日快樂', from: '小明', prizes: [] },
  prize: { ...look, message: '', title: '試手氣', from: '小明', prizes: ['頭獎', '銘謝惠顧'] },
  coupon: { ...look, message: '', title: '', from: '小明', prizes: [], coupon: { promise: '請你吃一頓火鍋', expires: '2027-02-14' } },
};

interface Entry {
  url: string;
  state: unknown;
}

/** Loads a page: runs the head scripts and notes what a Google script could read at the moment it is added. */
function load(entry: Entry, privateHash: string | undefined = zh.privateHash) {
  const seen: string[] = [];
  const listeners: Record<string, ((e: unknown) => void)[]> = {};
  const told: string[] = [];
  const at = () => new URL(entry.url);
  class History {
    get state() {
      return entry.state;
    }
    replaceState(state: unknown, _title: string, url: string) {
      entry.state = structuredClone(state);
      entry.url = new URL(url, entry.url).href;
    }
  }
  const location = {
    get href() { return entry.url; },
    get hash() { return at().hash; },
    get search() { return at().search; },
    get pathname() { return at().pathname; },
    origin: `https://${HOST}`,
    hostname: HOST,
  };
  const on = (type: string, fn: (e: unknown) => void) => (listeners[type] ??= []).push(fn);
  const classes = new Set<string>();
  const opened = entry.url;
  class PerformanceEntry {
    get name() {
      return opened;
    }
  }
  class PerformanceNavigationTiming extends PerformanceEntry {
    toJSON() {
      return { name: opened, entryType: 'navigation' };
    }
  }
  const window: Record<string, unknown> = {
    PerformanceEntry,
    PerformanceNavigationTiming,
    location,
    history: new History(),
    History,
    URLSearchParams,
    Event: class { constructor(public type: string) {} },
    key: privateHash,
    client: 'ca-pub-0',
    gaId: 'G-0',
    host: HOST,
    skip: '',
    addEventListener: on,
    document: {
      documentElement: { classList: { add: (c: string) => classes.add(c), contains: (c: string) => classes.has(c) } },
      createElement: () => ({}),
      addEventListener() {},
      dispatchEvent: (e: { type: string }) => told.push(e.type),
      head: { appendChild: (s: { src: string }) => seen.push(`${s.src} ${entry.url}`) },
    },
  };
  window.window = window;
  for (const code of privateHash ? scripts : scripts.slice(1)) runInNewContext(`(function () {${code}})()`, window);
  const fire = (type: string, event: Record<string, unknown> = {}) => {
    let stopped = false;
    const e = { ...event, stopImmediatePropagation: () => (stopped = true) };
    for (const fn of listeners[type] ?? []) if (!stopped) fn(e);
    return stopped;
  };
  return { entry, seen, told, fire, timing: new PerformanceNavigationTiming(), dataLayer: () => JSON.stringify([...(window.dataLayer as ArrayLike<unknown>[])].map((a) => [...Array.from(a)])) };
}

describe('the address of a received card', () => {
  it('has the three head scripts in order: hide, ads, analytics', () => {
    expect(scripts).toHaveLength(3);
    expect(scripts[1]).toContain('adsbygoogle.js');
    expect(scripts[2]).toContain('googletagmanager');
  });

  it('is private in every language', () => {
    for (const meta of [zh, en, ja, es]) expect(meta.privateHash, meta.slug).toBe('#card=');
  });

  describe.each(Object.keys(cards))('%s card', (kind) => {
    const code = encodeCard(cards[kind]);
    const payload = code.slice('card='.length);

    it.each(['/scratch-card/', '/en/scratch-card/?k=12', '/en/scratch-card/valentine/'])('never reaches Google from %s', (path) => {
      const page = load({ url: `https://${HOST}${path}#${code}`, state: null });
      expect(page.entry.url).toBe(`https://${HOST}${path}`);
      expect(page.seen).toHaveLength(2);
      expect(page.seen.join()).not.toContain(payload);
      expect(page.dataLayer()).not.toContain(payload);
      // The browser names its load timing after the address the page was opened with.
      expect(page.timing.name).toBe(`https://${HOST}${path}`);
      expect(page.timing.toJSON()).toEqual({ name: `https://${HOST}${path}`, entryType: 'navigation' });
      // Still counted as a visit from a friend.
      expect(page.dataLayer()).toContain('utm_source=friend-share');
    });

    it('is still there, unchanged, after a reload', () => {
      const first = load({ url: `https://${HOST}/scratch-card/#${code}`, state: null });
      const again = load(first.entry);
      expect(again.seen.join()).not.toContain(payload);
      const { state, url } = again.entry;
      expect(decodeCard(linkHash(state, new URL(url).hash))).toEqual({ status: 'ok', card: cards[kind] });
    });

    it('opened in a tab that already has the page: hidden before other listeners, and the tool is told once', () => {
      const page = load({ url: `https://${HOST}/scratch-card/`, state: null });
      const newURL = `https://${HOST}/scratch-card/#${code}`;
      page.entry.url = newURL;
      page.entry.state = null;
      expect(page.fire('popstate')).toBe(true);
      expect(page.entry.url).toBe(`https://${HOST}/scratch-card/`);
      expect(page.fire('hashchange', { newURL })).toBe(true);
      expect(page.told).toEqual(['private-hash']);
    });
  });

  it('lets every other history event through', () => {
    const page = load({ url: `https://${HOST}/scratch-card/#${encodeCard(cards.coupon)}`, state: null });
    expect(page.fire('hashchange', { newURL: `https://${HOST}/scratch-card/#google_vignette` })).toBe(false);
    expect(page.fire('popstate')).toBe(false);
    expect(page.told).toEqual([]);
  });

  it('leaves other hashes and other tools alone', () => {
    expect(load({ url: `https://${HOST}/scratch-card/#main`, state: null }).entry).toEqual({ url: `https://${HOST}/scratch-card/#main`, state: null });
    const other = load({ url: `https://${HOST}/quiz/#quiz=abc`, state: null }, '');
    expect(other.entry.url).toBe(`https://${HOST}/quiz/#quiz=abc`);
    expect(other.dataLayer()).toContain('utm_source=friend-share');
  });
});

describe('linkHash', () => {
  it('reads the card from the history entry, anything else from the address', () => {
    expect(linkHash({ privateHash: '#card=abc' }, '')).toBe('#card=abc');
    expect(linkHash({ privateHash: '#card=abc' }, '#main')).toBe('#card=abc');
    for (const state of [null, undefined, 'x', {}, { privateHash: 3 }, { privateHash: '#quiz=1' }]) expect(linkHash(state, '#main')).toBe('#main');
  });
});
