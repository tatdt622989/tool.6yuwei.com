import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fromBase64Url, THEMES } from '../scratch-card/logic';
import i18n from './i18n';
import {
  activePairs,
  checkNames,
  cleanDate,
  decodeInvite,
  drawTargets,
  duplicateNames,
  EMPTY_DETAILS,
  encodeInvite,
  finishTurn,
  fitBoard,
  FRAGMENT_KEY,
  inviteUrl,
  isFinished,
  LIMITS,
  longNames,
  markSent,
  normalizeDetails,
  normalizeDraft,
  normalizeSession,
  parseNames,
  readSaved,
  OCCASION_STYLE,
  OCCASIONS,
  occasionTitles,
  occasionStyle,
  resultRows,
  SAVED_KEYS,
  sessionInvite,
  shuffled,
  skipTurn,
  startSession,
  titleAfterPick,
  type RandomSource,
  type Session,
} from './logic';

/** Repeatable generator (mulberry32) so statistical tests cannot flake. */
function seeded(seed: number): RandomSource {
  let state = seed >>> 0;
  return (array) => {
    for (let i = 0; i < array.length; i++) {
      state = (state + 0x6d2b79f5) >>> 0;
      let z = state;
      z = Math.imul(z ^ (z >>> 15), z | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      array[i] = (z ^ (z >>> 14)) >>> 0;
    }
    return array;
  };
}

const NAMES = ['小明', '小美', '阿傑', '雅婷', '志豪', '怡君'];

describe('fitBoard', () => {
  it('lays a few boxes out in one row when the area is wide', () => {
    expect(fitBoard(5, 900, 350, 13)).toEqual({ columns: 5, size: 169 });
  });

  it('prefers one row when its boxes are nearly as large as two rows would allow', () => {
    expect(fitBoard(5, 1728, 698, 26)).toEqual({ columns: 5, size: 324 });
  });

  it('uses two rows when one row would make the boxes much smaller', () => {
    expect(fitBoard(8, 1728, 698, 26).columns).toBe(4);
  });

  it('keeps rows even when a smaller column count gives the same box', () => {
    expect(fitBoard(7, 900, 350, 13)).toEqual({ columns: 4, size: 168 });
  });

  it('stacks boxes when the area is tall', () => {
    expect(fitBoard(4, 300, 1000, 10).columns).toBe(1);
  });

  it('never makes a box larger than the cap', () => {
    expect(fitBoard(3, 1800, 900, 20, 400)).toEqual({ columns: 3, size: 400 });
  });

  it('always fits inside the area, from the smallest draw to the largest', () => {
    for (const [width, height] of [[900, 350], [1700, 800], [3400, 800], [600, 800]]) {
      for (let count = LIMITS.minNames; count <= LIMITS.maxNames; count++) {
        const { columns, size } = fitBoard(count, width, height, 12);
        const rows = Math.ceil(count / columns);
        expect(size).toBeGreaterThan(0);
        expect(columns * size + (columns - 1) * 12).toBeLessThanOrEqual(width);
        expect(rows * size + (rows - 1) * 12).toBeLessThanOrEqual(height);
      }
    }
  });
});

describe('parseNames', () => {
  it('splits on lines and list punctuation, keeps spaces inside a name', () => {
    expect(parseNames('小明\n小美、阿傑,雅婷，志豪;怡君；Mary Jane')).toEqual([...NAMES, 'Mary Jane']);
  });

  it('drops blanks and control characters, and trims', () => {
    expect(parseNames('  小明  \r\n\r\n\n\u202e小美\n')).toEqual(['小明', '小美']);
  });

  it('keeps long names whole, and cuts them only when asked to', () => {
    const full = ['María Fernanda González López', 'Christopher Montgomery', 'Bo'];
    expect(parseNames(full.join('\n'))).toEqual(full);
    expect(parseNames('長'.repeat(300))).toEqual(['長'.repeat(300)]);
    expect(parseNames('長'.repeat(300), 20)).toEqual(['長'.repeat(20)]);
  });
});

describe('checkNames and duplicateNames', () => {
  it('needs enough people and no more than the limit', () => {
    expect(checkNames(['a', 'b'])).toBe('few');
    expect(checkNames(['a', 'b', 'c'])).toBeNull();
    expect(checkNames(Array.from({ length: LIMITS.maxNames + 1 }, (_, i) => `p${i}`))).toBe('many');
  });

  it('treats case and full-width forms as the same name', () => {
    expect(duplicateNames(['Amy', 'amy', 'Bob', 'Ｂｏｂ', 'Cat'])).toEqual(['amy', 'Ｂｏｂ']);
    expect(checkNames(['Amy', 'amy', 'Bob'])).toBe('duplicate');
  });
});

describe('name length', () => {
  const N40 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMN';
  const N41 = `${N40}O`;

  it('takes 40 characters and stops at 41, naming the one that is too long', () => {
    expect(LIMITS.name).toBe(40);
    expect(checkNames([N40, 'Ben', 'Cat'])).toBeNull();
    expect(checkNames([N41, 'Ben', 'Cat'])).toBe('long');
    expect(longNames(parseNames(`${N40}\n${N41}\nBen`))).toEqual([N41]);
  });

  it('counts characters, not bytes or code units', () => {
    expect(checkNames(['😀'.repeat(40), '長'.repeat(40), 'Cat'])).toBeNull();
    expect(longNames(['😀'.repeat(41), '長'.repeat(41), 'Cat'])).toHaveLength(2);
  });

  it('tells apart long names that start the same, and still catches real repeats', () => {
    const smith = 'Alexandria Montgomery-Smith';
    const jones = 'Alexandria Montgomery-Jones';
    expect(checkNames([smith, jones, 'Ben', 'Cat'])).toBeNull();
    expect(checkNames([jones, jones, 'Ben', 'Cat'])).toBe('duplicate');
    expect(duplicateNames([jones, jones, 'Ben', 'Cat'])).toEqual([jones]);
  });

  it('carries a 40-character name through a saved draw, a pair and a link', () => {
    const session = startSession('link', [N40, 'Ben', 'Cat', 'Dan'], [[N40, 'Ben']], EMPTY_DETAILS, seeded(10))!;
    expect(session.targets[0]).not.toBe(1);
    expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
    expect(normalizeDraft({ pairs: [[N40, 'Ben']] }).pairs).toEqual([[N40, 'Ben']]);
    for (let person = 0; person < 4; person++) {
      const invite = sessionInvite(session, person);
      expect(decodeInvite(encodeInvite(invite))).toEqual({ status: 'ok', invite });
    }
  });

  it('keeps every name of the longest possible list in the saved draft', () => {
    const namesText = Array.from({ length: LIMITS.maxNames }, (_, i) => '😀'.repeat(37) + String(i).padStart(3, '0')).join('\n');
    expect(normalizeDraft({ namesText }).namesText).toBe(namesText);
  });

  it('says which name and how long it may be, in every language', () => {
    for (const [locale, strings] of Object.entries(i18n)) {
      expect(strings.client.errorLong, locale).toContain('{names}');
      expect(strings.client.errorLong, locale).toContain('{max}');
    }
  });
});

describe('activePairs', () => {
  it('ignores unknown names, self pairs and repeats in either order', () => {
    const pairs: [string, string][] = [
      ['小明', '小美'],
      ['小美', '小明'],
      ['小明', '小明'],
      ['小明', '路人'],
    ];
    expect(activePairs(NAMES, pairs)).toEqual([[0, 1]]);
  });
});

describe('drawTargets', () => {
  it('never lets anyone draw themselves, and everyone is drawn exactly once', () => {
    const random = seeded(1);
    for (const count of [3, 4, 5, 8, 30, 100]) {
      for (let run = 0; run < 50; run++) {
        const targets = drawTargets(count, [], random)!;
        expect(new Set(targets).size).toBe(count);
        expect(targets.every((target, person) => target !== person)).toBe(true);
      }
    }
  });

  it('keeps blocked pairs apart in both directions', () => {
    const random = seeded(2);
    for (let run = 0; run < 500; run++) {
      const targets = drawTargets(6, [[0, 1], [2, 3]], random)!;
      expect(targets[0]).not.toBe(1);
      expect(targets[1]).not.toBe(0);
      expect(targets[2]).not.toBe(3);
      expect(targets[3]).not.toBe(2);
    }
  });

  it('returns null when the pairs leave someone with nobody', () => {
    expect(drawTargets(3, [[0, 1], [0, 2]])).toBeNull();
  });

  it('still answers when only one arrangement family is left', () => {
    // Couples 0-1, 2-3: possible, but far from every shuffle works.
    const targets = drawTargets(4, [[0, 1], [2, 3]], seeded(3))!;
    expect([2, 3]).toContain(targets[0]);
    expect([0, 1]).toContain(targets[2]);
  });

  it('gives every valid result the same chance', () => {
    // Four people have 9 ways for nobody to draw themselves.
    const random = seeded(4);
    const counts = new Map<string, number>();
    const runs = 18000;
    for (let run = 0; run < runs; run++) {
      const key = drawTargets(4, [], random)!.join();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(9);
    for (const value of counts.values()) {
      expect(value).toBeGreaterThan((runs / 9) * 0.9);
      expect(value).toBeLessThan((runs / 9) * 1.1);
    }
  });
});

describe('shuffled', () => {
  it('keeps every item and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffled(input, seeded(5));
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('sessions', () => {
  const live = () => startSession('pass', NAMES, [], EMPTY_DETAILS, seeded(6))!;

  it('puts everyone in the queue for live modes and nobody for links', () => {
    expect([...live().queue].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(startSession('link', NAMES, [], EMPTY_DETAILS, seeded(6))!.queue).toEqual([]);
  });

  it('applies the pairs by name', () => {
    for (let seed = 0; seed < 100; seed++) {
      const session = startSession('link', NAMES, [['小美', '小明']], EMPTY_DETAILS, seeded(seed))!;
      expect(session.targets[0]).not.toBe(1);
      expect(session.targets[1]).not.toBe(0);
    }
  });

  it('returns null when the draw is impossible', () => {
    expect(startSession('pass', ['a', 'b', 'c'], [['a', 'b'], ['a', 'c']], EMPTY_DETAILS)).toBeNull();
  });

  it('walks the queue to the end', () => {
    let session = live();
    const first = session.queue[0];
    session = finishTurn(session);
    expect(session.drawn).toEqual([first]);
    expect(session.queue).toHaveLength(5);
    for (let i = 0; i < 5; i++) session = finishTurn(session);
    expect(isFinished(session)).toBe(true);
    expect(finishTurn(session)).toBe(session);
  });

  it('skip moves the person to the back, unless they are the last one', () => {
    let session = live();
    const [first, second] = session.queue;
    session = skipTurn(session);
    expect(session.queue[0]).toBe(second);
    expect(session.queue.at(-1)).toBe(first);
    for (let i = 0; i < 5; i++) session = finishTurn(session);
    expect(session.queue).toHaveLength(1);
    expect(skipTurn(session)).toBe(session);
  });

  it('a link session is never finished, and marks each person once', () => {
    let session = startSession('link', NAMES, [], EMPTY_DETAILS, seeded(7))!;
    expect(isFinished(session)).toBe(false);
    session = markSent(markSent(session, 2), 2);
    expect(session.sent).toEqual([2]);
  });

  it('lists results in the order people drew', () => {
    const session = finishTurn(live());
    const rows = resultRows(session);
    expect(rows).toHaveLength(6);
    expect(rows[0].from).toBe(NAMES[session.drawn[0]]);
    expect(rows.every((row) => row.from !== row.to)).toBe(true);
  });
});

describe('normalizeSession', () => {
  const good = (): Session => startSession('pass', NAMES, [], EMPTY_DETAILS, seeded(8))!;

  it('keeps a valid session', () => {
    const session = finishTurn(good());
    expect(normalizeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
  });

  it('rejects anything inconsistent', () => {
    const session = good();
    const self = session.targets.map((_, i) => i);
    const repeated = session.targets.map(() => session.targets[0]);
    expect(normalizeSession(null)).toBeNull();
    expect(normalizeSession('x')).toBeNull();
    expect(normalizeSession({ ...session, mode: 'nope' })).toBeNull();
    expect(normalizeSession({ ...session, targets: self })).toBeNull();
    expect(normalizeSession({ ...session, targets: repeated })).toBeNull();
    expect(normalizeSession({ ...session, targets: session.targets.slice(1) })).toBeNull();
    expect(normalizeSession({ ...session, queue: session.queue.slice(1) })).toBeNull();
    expect(normalizeSession({ ...session, names: ['a', 'a', 'b', 'c', 'd', 'e'] })).toBeNull();
  });
});

describe('details and drafts', () => {
  it('accepts only real calendar dates', () => {
    expect(cleanDate('2026-12-24')).toBe('2026-12-24');
    expect(cleanDate('2026-02-30')).toBe('');
    expect(cleanDate('12/24')).toBe('');
    expect(cleanDate(5)).toBe('');
  });

  it('cleans each field', () => {
    expect(normalizeDetails({ title: ' 聖誕\n派對 ', budget: 500, date: 'x', note: '帶'.repeat(200) })).toEqual({
      title: '聖誕 派對',
      budget: '',
      date: '',
      note: '帶'.repeat(LIMITS.note),
      occasion: '',
    });
    expect(normalizeDetails(undefined)).toEqual(EMPTY_DETAILS);
  });

  it('falls back to safe values for a broken draft', () => {
    expect(normalizeDraft({ mode: 'x', pairs: [['a'], ['b', 'c'], 3], namesText: 5 })).toEqual({
      namesText: '',
      mode: 'link',
      pairs: [['b', 'c']],
      details: EMPTY_DETAILS,
    });
  });
});

describe('personal links', () => {
  const invite = { name: '小明', target: '小美', details: { title: '聖誕交換禮物', budget: '500 元以內', date: '2026-12-24', note: '當天帶來', occasion: 'christmas' as const } };

  it('survives a round trip with CJK text', () => {
    expect(decodeInvite(`#${encodeInvite(invite)}`)).toEqual({ status: 'ok', invite });
    expect(decodeInvite(encodeInvite(invite))).toEqual({ status: 'ok', invite });
  });

  it('fits the longest invite into the fragment limit', () => {
    // A stray half of an emoji is written as \ud83d, the most bytes a character can take.
    for (const char of ['😀', '長', '"', '\ud83d']) {
      const details = { title: char.repeat(LIMITS.title), budget: char.repeat(LIMITS.budget), date: '2027-01-23', note: char.repeat(LIMITS.note), occasion: 'friendship' as const };
      const longest = { name: char.repeat(LIMITS.name), target: char.repeat(LIMITS.name - 1) + 'x', details };
      expect(encodeInvite(longest).length).toBeLessThanOrEqual(LIMITS.fragment);
      expect(decodeInvite(encodeInvite(longest))).toEqual({ status: 'ok', invite: longest });
    }
  });

  it('holds only one result, in a URL-safe form', () => {
    const session = startSession('link', NAMES, [], EMPTY_DETAILS, seeded(9))!;
    const fragment = encodeInvite(sessionInvite(session, 0));
    const bytes = fromBase64Url(fragment.slice(FRAGMENT_KEY.length))!;
    const decoded = JSON.parse(new TextDecoder().decode(bytes));
    expect(Object.keys(decoded).sort()).toEqual(['n', 'r', 'v']);
    expect(fragment.slice(FRAGMENT_KEY.length)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('builds a link on the page URL, replacing any old fragment', () => {
    const url = inviteUrl('https://tool.6yuwei.com/gift-exchange/?utm_source=chatgpt.com#faq', invite);
    expect(url.startsWith('https://tool.6yuwei.com/gift-exchange/#gift=')).toBe(true);
    expect(url.match(/#/g)).toHaveLength(1);
  });

  it('opens links made before occasions existed, and ignores an unknown occasion', () => {
    const encode = (value: unknown) => `#${FRAGMENT_KEY}${btoa(JSON.stringify(value)).replace(/=+$/, '')}`;
    for (const o of [undefined, 'halloween', 5]) {
      const result = decodeInvite(encode({ v: 1, n: 'a', r: 'b', t: 'Party', o }));
      expect(result.status === 'ok' && result.invite.details).toEqual({ ...EMPTY_DETAILS, title: 'Party' });
    }
  });

  it('ignores other anchors', () => {
    expect(decodeInvite('')).toEqual({ status: 'none' });
    expect(decodeInvite('#main')).toEqual({ status: 'none' });
  });

  it('calls anything malformed invalid', () => {
    const encode = (value: unknown) => `#${FRAGMENT_KEY}${btoa(JSON.stringify(value)).replace(/=+$/, '')}`;
    expect(decodeInvite(`#${FRAGMENT_KEY}`).status).toBe('invalid');
    expect(decodeInvite(`#${FRAGMENT_KEY}***`).status).toBe('invalid');
    expect(decodeInvite(`#${FRAGMENT_KEY}${'A'.repeat(LIMITS.fragment)}`).status).toBe('invalid');
    expect(decodeInvite(encode({ v: 2, n: 'a', r: 'b' })).status).toBe('invalid');
    expect(decodeInvite(encode({ v: 1, n: 'a' })).status).toBe('invalid');
    expect(decodeInvite(encode({ v: 1, n: 'a', r: 'A' })).status).toBe('invalid');
    expect(decodeInvite(encode([1, 2])).status).toBe('invalid');
  });

  it('drops a bad date instead of rejecting the link', () => {
    const encoded = `#${FRAGMENT_KEY}${btoa(JSON.stringify({ v: 1, n: 'a', r: 'b', d: 'soon' })).replace(/=+$/, '')}`;
    const result = decodeInvite(encoded);
    expect(result.status === 'ok' && result.invite.details.date).toBe('');
  });
});

describe('occasions', () => {
  it('has a complete look for each one, and the usual look without one', () => {
    for (const id of OCCASIONS) {
      expect(occasionStyle(id)).toBe(OCCASION_STYLE[id]);
      expect(THEMES).toContain(OCCASION_STYLE[id].theme);
      expect(OCCASION_STYLE[id].gifts.length).toBeGreaterThanOrEqual(4);
    }
    expect(occasionStyle('').theme).toBe('cream');
  });

  it('offers a few in every language, with names that fit the event name field', () => {
    for (const [locale, strings] of Object.entries(i18n)) {
      const items = Object.values(strings.client.occasions);
      expect(items.length, locale).toBeGreaterThanOrEqual(4);
      expect(new Set(items.map((item) => item.title)).size, locale).toBe(items.length);
      for (const { title } of items) expect(normalizeDetails({ title }).title, locale).toBe(title);
      expect(strings.client.inviteMessageTitled, locale).toMatch(/\{name\}.*\{title\}[\s\S]*\{url\}/);
    }
  });

  const filled = occasionTitles(Object.values(i18n).map((strings) => strings.client.occasions));

  it('replaces a name filled in by an occasion, from whichever language it came', () => {
    expect(titleAfterPick('跨年交換禮物', 'Christmas gift exchange', filled)).toBe('Christmas gift exchange');
    for (const from of Object.values(i18n)) {
      for (const { title } of Object.values(from.client.occasions)) {
        expect(filled).toContain(title);
        for (const to of Object.values(i18n)) {
          const picked = to.client.occasions.christmas!.title;
          expect(titleAfterPick(title, picked, filled)).toBe(picked);
        }
        expect(titleAfterPick(` ${title} `, '', filled)).toBe('');
      }
    }
  });

  it('fills an empty name and keeps one the visitor typed', () => {
    expect(titleAfterPick('', '聖誕交換禮物', filled)).toBe('聖誕交換禮物');
    expect(titleAfterPick('  ', '聖誕交換禮物', filled)).toBe('聖誕交換禮物');
    expect(titleAfterPick('三年二班交換禮物', '聖誕交換禮物', filled)).toBe('三年二班交換禮物');
    expect(titleAfterPick('跨年交換禮物 2027', 'Christmas gift exchange', filled)).toBe('跨年交換禮物 2027');
    expect(titleAfterPick('三年二班交換禮物', '', filled)).toBe('三年二班交換禮物');
  });
});

// The inline script in Tool.astro that takes an invite out of the address bar before anything else runs.
describe('keeping an opened invite', () => {
  const KEY = 'gift-exchange:invite';
  const HASH = '#gift=abc';
  const ORIGIN = 'https://tool.6yuwei.com';
  const source = /<script is:inline>([\s\S]*?)<\/script>/.exec(readFileSync(new URL('./Tool.astro', import.meta.url), 'utf8'))![1];
  const run = new Function('location', 'performance', 'history', 'sessionStorage', 'document', source);

  function load({ hash = '', type = 'navigate', referrer = '', stored = HASH as string | null, pathname = '/es/gift-exchange/' }) {
    const store = new Map(stored === null ? [] : [[KEY, stored]]);
    const root = { dataset: {} as Record<string, string> };
    let address = pathname + hash;
    run(
      { origin: ORIGIN, pathname, search: '', hash },
      { getEntriesByType: () => [{ type }] },
      { replaceState: (_state: unknown, _title: string, url: string) => (address = url) },
      {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
      },
      { referrer, currentScript: { parentElement: root } },
    );
    return { address, shown: root.dataset.invite, view: root.dataset.view, stored: store.get(KEY) };
  }

  it('moves the invite out of the address bar', () => {
    expect(load({ hash: HASH, stored: null })).toEqual({ address: '/es/gift-exchange/', shown: HASH, view: 'opening', stored: HASH });
  });

  it('keeps it when the guest switches between any two languages', () => {
    for (const from of ['/gift-exchange/', '/en/gift-exchange/', '/ja/gift-exchange/', '/es/gift-exchange/?utm_source=x']) {
      expect(load({ referrer: ORIGIN + from }), from).toEqual({ address: '/es/gift-exchange/', shown: HASH, view: 'opening', stored: HASH });
    }
  });

  it('keeps it on reload and on going back', () => {
    for (const type of ['reload', 'back_forward']) expect(load({ type }).shown).toBe(HASH);
  });

  it('drops it when the page is opened afresh or from anywhere else', () => {
    const elsewhere = ['', `${ORIGIN}/`, `${ORIGIN}/en/`, `${ORIGIN}/gift-exchange-game/`, `${ORIGIN}/category/fun/`, 'https://example.com/gift-exchange/', `${ORIGIN}.example.com/gift-exchange/`];
    for (const referrer of elsewhere) {
      const page = load({ referrer });
      expect(page.shown, referrer).toBeUndefined();
      expect(page.view, referrer).toBeUndefined();
      expect(page.stored, referrer).toBeUndefined();
    }
  });

  it('shows the form when a language is switched without an invite', () => {
    expect(load({ referrer: `${ORIGIN}/gift-exchange/`, stored: null }).shown).toBeUndefined();
  });
});

describe('readSaved', () => {
  const from = (stored: Record<string, unknown>) => (key: string, fallback: unknown) => (key in stored ? stored[key] : fallback);
  const LOCALES = ['zh-TW', 'en', 'ja', 'es'];

  it('finds the same draft and draw in every language', () => {
    const load = from({ [SAVED_KEYS.draft]: 'draft', [SAVED_KEYS.session]: 'draw', 'gift-exchange:en': 'old', 'gift-exchange:en:session': 'old' });
    for (const locale of LOCALES) {
      expect(readSaved('draft', locale, load)).toBe('draft');
      expect(readSaved('session', locale, load)).toBe('draw');
    }
  });

  it('still finds what was saved per language, its own first', () => {
    for (const old of LOCALES) {
      const load = from({ [`gift-exchange:${old}`]: 'draft', [`gift-exchange:${old}:session`]: 'draw' });
      for (const locale of LOCALES) {
        expect(readSaved('draft', locale, load)).toBe('draft');
        expect(readSaved('session', locale, load)).toBe('draw');
      }
    }
    const both = from({ 'gift-exchange:zh-TW:session': 'zh', 'gift-exchange:es:session': 'es' });
    expect(readSaved('session', 'es', both)).toBe('es');
    expect(readSaved('session', 'zh-TW', both)).toBe('zh');
  });

  it('does not bring back an old draw after the current one is cleared', () => {
    expect(readSaved('session', 'en', from({ [SAVED_KEYS.session]: null, 'gift-exchange:en:session': 'old' }))).toBeNull();
    expect(readSaved('session', 'en', from({}))).toBeNull();
  });

  it('is what the page saves to, with no key of its own per language', () => {
    const page = readFileSync(new URL('./Tool.astro', import.meta.url), 'utf8');
    expect(page).toContain('const SESSION_KEY = SAVED_KEYS.session;');
    expect(page).toContain('const DRAFT_KEY = SAVED_KEYS.draft;');
    expect(page).not.toContain('gift-exchange:${locale}');
  });
});
