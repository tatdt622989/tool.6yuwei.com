import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  accepted, answer, checkSpelling, choicesFor, cleanTitle, decodeSet, doneCount, dropLine, encodeSet, firstTryCount, hashCode,
  lineRange, linkTier, linkUrl, listText, missedIndexes, newRecord, parseList, pickVoice, putRecord, readRecords, readSet,
  recordDrill, recordRound, reportText, setId, spellingDiff, startSession, wordKey, type Session, type VocabRecord, type Word,
} from './logic';
import i18n from './i18n';

const WORDS: Word[] = [
  { en: 'apple', zh: '蘋果' },
  { en: 'book', zh: '書本' },
  { en: 'give up', zh: '放棄' },
  { en: 'dog', zh: '狗' },
];
const one = (line: string) => parseList(line).words.map((w) => [w.en, w.zh])[0];

describe('reading a pasted list', () => {
  it('handles the six lines of the spec', () => {
    const p = parseList('apple\t蘋果\nbook - 書本\ngive up 放棄\napple\t蘋果重複\nbanana\ndog, 狗');
    expect(p.words).toEqual(WORDS);
    expect(p.skipped).toEqual([{ line: 4, en: 'apple', zh: '蘋果重複' }]);
    expect(p.bad).toEqual([{ line: 5, text: 'banana', reason: 'no-zh' }]);
  });
  it.each([
    ['apple\t蘋果', 'apple', '蘋果'],
    ['apple\\t蘋果', 'apple', '蘋果'],
    ['apple,蘋果', 'apple', '蘋果'],
    ['apple，蘋果', 'apple', '蘋果'],
    ['apple:蘋果', 'apple', '蘋果'],
    ['apple：蘋果', 'apple', '蘋果'],
    ['apple – 蘋果', 'apple', '蘋果'],
    ['apple-蘋果', 'apple', '蘋果'],
    ['apple蘋果', 'apple', '蘋果'],
    ['give in (屈服)', 'give in', '屈服'],
    ['"give up, quit","放棄"', 'give up, quit', '放棄'],
  ])('splits %j', (line, en, zh) => expect(one(line)).toEqual([en, zh]));
  it('cuts each line only once, so punctuation inside the meaning stays', () => {
    expect(one('cat：貓：會抓老鼠')).toEqual(['cat', '貓：會抓老鼠']);
    expect(one('of\t的，屬於, 之')).toEqual(['of', '的，屬於, 之']);
    expect(one('yes, sir - 是的，長官')).toEqual(['yes, sir', '是的，長官']);
    expect(one("let's go, guys 走吧，各位")).toEqual(["let's go, guys", '走吧，各位']);
    expect(one('well-known 有名的')).toEqual(['well-known', '有名的']);
    expect(one('take care of (sb, sth) 照顧')).toEqual(['take care of (sb, sth)', '照顧']);
  });
  it('reads what word lists in class usually look like', () => {
    expect(one('1. run n., v. 跑')).toEqual(['run', 'n. v. 跑']);
    expect(one('(12) abandon (v.) 放棄')).toEqual(['abandon', 'v. 放棄']);
    expect(one('3\tstar\tn.\t星星')).toEqual(['star', 'n. 星星']);
    expect(one('apple [ˋæpl] n. 蘋果')).toEqual(['apple', 'n. 蘋果']);
    expect(one('pear /pɛr/ 梨子')).toEqual(['pear', '梨子']);
    expect(one('10 a.m. 早上十點')).toEqual(['10 a.m.', '早上十點']);
    expect(one('T-shirt T恤')).toEqual(['T-shirt', 'T恤']);
    expect(one('gene, DNA檢測')).toEqual(['gene', 'DNA檢測']);
    expect(one('3.5 inch 三點五寸')).toEqual(['3.5 inch', '三點五寸']);
  });
  it('accepts the Chinese column first', () => {
    expect(one('蘋果\tapple')).toEqual(['apple', '蘋果']);
    expect(one('放棄 - give up')).toEqual(['give up', '放棄']);
  });
  it('ignores blank lines but counts them in line numbers', () => {
    const p = parseList('\r\n  \t \r\napple 蘋果\r\n\r\nbanana');
    expect(p.words).toHaveLength(1);
    expect(p.bad).toEqual([{ line: 5, text: 'banana', reason: 'no-zh' }]);
    expect(parseList('')).toEqual({ words: [], skipped: [], bad: [] });
  });
  it('treats English that differs only in case, spaces or typography as a repeat', () => {
    const p = parseList("don't 不要\nDON’T\t別\n  Give   Up  放棄\ngive up\t放棄了\nＡＢＣ 字母\nabc 字");
    expect(p.words.map((w) => w.en)).toEqual(["don't", 'Give Up', 'ABC']);
    expect(p.skipped.map((w) => w.line)).toEqual([2, 4, 6]);
  });
  it('says why a line cannot be used', () => {
    const p = parseList(`Unit 3\n蘋果\n-----\na 貓 b 狗 \n${'a'.repeat(101)} 長\n${'a'.repeat(100)} 長`);
    expect(p.bad.map((b) => [b.line, b.reason])).toEqual([[1, 'no-zh'], [2, 'no-en'], [3, 'unclear'], [5, 'long']]);
    expect(p.words).toHaveLength(2);
  });
  it('finds and removes a single line', () => {
    const text = 'apple 蘋果\nbanana\ndog 狗';
    expect(text.slice(...lineRange(text, 2))).toBe('banana');
    expect(text.slice(...lineRange(text, 3))).toBe('dog 狗');
    expect(dropLine(text, 2)).toBe('apple 蘋果\ndog 狗');
  });
  it('gives the same list back after editing as text', () => {
    expect(parseList(listText(WORDS)).words).toEqual(WORDS);
  });
  it('has a sample with at least six pairs, one of them a phrase', () => {
    const p = parseList(i18n['zh-TW']!.client.sampleWords);
    expect(p.words.length).toBeGreaterThanOrEqual(6);
    expect(p.words).toContainEqual({ en: 'give up', zh: '放棄' });
    expect([p.skipped, p.bad]).toEqual([[], []]);
  });
});

describe('the link', () => {
  afterEach(() => vi.unstubAllGlobals());
  const set = { title: '第 3 課', words: WORDS };

  it('carries title and words', async () => {
    const code = await encodeSet(set);
    expect(code).toMatch(/^[\w-]+[a-z0-9]$/);
    expect(await decodeSet(code)).toEqual(set);
    const url = linkUrl('https://example.test/vocab-link/', code);
    expect(url).toBe(`https://example.test/vocab-link/?openExternalBrowser=1#vocab=${code}`);
    expect(hashCode(new URL(url).hash)).toBe(code);
  });
  it('is long but readable without compression support', async () => {
    vi.stubGlobal('CompressionStream', undefined);
    const code = await encodeSet(set);
    vi.stubGlobal('DecompressionStream', undefined);
    expect(await decodeSet(code)).toEqual(set);
  });
  it('is refused when any part is missing or changed', async () => {
    const code = await encodeSet(set);
    for (let n = 0; n < code.length; n++) expect(await decodeSet(code.slice(0, n))).toBeNull();
    for (let n = 0; n < code.length; n++) {
      expect(await decodeSet(code.slice(0, n) + (code[n] === 'a' ? 'b' : 'a') + code.slice(n + 1))).toBeNull();
    }
  });
  it('is refused with fewer than four usable words', async () => {
    expect(await decodeSet(await encodeSet({ title: '', words: WORDS.slice(0, 3) }))).toBeNull();
    expect(await decodeSet(await encodeSet({ title: '', words: [...WORDS.slice(0, 3), { en: 'APPLE', zh: '蘋果' }] }))).toBeNull();
    expect(await decodeSet(await encodeSet({ title: '', words: WORDS }))).not.toBeNull();
    expect(readSet('x', 'nothing')).toBeNull();
  });
  it('is found in the address only under its own key, without what a chat app appended', () => {
    expect(hashCode('')).toBeNull();
    expect(hashCode('#faq')).toBeNull();
    expect(hashCode('#vocab=')).toBe('');
    expect(hashCode('#vocab=yAb-_9)。')).toBe('yAb-_9');
  });
  it('has three sizes: up to 1,200, up to 4,000, and too long', () => {
    expect([1, 1200, 1201, 4000, 4001].map(linkTier)).toEqual(['qr', 'qr', 'link', 'link', 'over']);
  });
  it('keeps the title short and on one line', () => {
    expect(cleanTitle('  第 3 課\n單字\u202e ')).toBe('第 3 課單字');
    expect([...cleanTitle('字'.repeat(60))]).toHaveLength(40);
  });
  it('names a list by its content', () => {
    expect(setId(set)).toBe(setId({ title: '第 3 課', words: [...WORDS] }));
    expect(setId(set)).not.toBe(setId({ ...set, title: '第 4 課' }));
    expect(setId(set)).not.toBe(setId({ ...set, words: WORDS.slice(1) }));
  });
});

describe('practice', () => {
  /** Plays to the end; `wrong(word, stage, nth)` decides which answers are mistakes. */
  function play(s: Session, wrong: (word: number, stage: number, nth: number) => boolean = () => false): Session {
    const tries = new Map<string, number>();
    while (s.queue.length) {
      const word = s.queue[0],
        key = `${word}/${s.stage[word]}`;
      const nth = (tries.get(key) ?? 0) + 1;
      tries.set(key, nth);
      s = answer(s, !wrong(word, s.stage[word], nth));
      expect(s.answered).toBeLessThan(200);
    }
    return s;
  }
  it('ends after 8 answers when 4 words are all right the first time', () => {
    const s = play(startSession(4));
    expect([s.answered, firstTryCount(s), doneCount(s), missedIndexes(s)]).toEqual([8, 4, 4, []]);
  });
  it('ends after 9 answers when one spelling is wrong once', () => {
    const s = play(startSession(4), (word, stage, nth) => word === 2 && stage === 1 && nth === 1);
    expect([s.answered, firstTryCount(s), doneCount(s), missedIndexes(s)]).toEqual([9, 3, 4, [2]]);
  });
  it('counts a word missed several times, in both stages, only once', () => {
    const s = play(startSession(4), (word, _stage, nth) => word === 0 && nth <= 3);
    expect([s.answered, firstTryCount(s), missedIndexes(s)]).toEqual([14, 3, [0]]);
  });
  it('asks the spelling only after the meaning, and counts a word when both are done', () => {
    let s: Session = { ...startSession(4), queue: [0, 1, 2, 3] };
    s = answer(s, true);
    expect([s.stage[0], s.queue, doneCount(s)]).toEqual([1, [1, 2, 3, 0], 0]);
    s = answer(answer(answer(s, true), true), true);
    expect(doneCount(s)).toBe(0);
    s = answer(s, true);
    expect([s.stage[0], s.queue, doneCount(s)]).toEqual([2, [1, 2, 3], 1]);
  });
  it('brings a missed word back after two or three others, or at the end', () => {
    const at = (queue: number[], roll: number) => answer({ ...startSession(6), queue }, false, () => roll).queue;
    expect(at([0, 1, 2, 3, 4], 0)).toEqual([1, 2, 0, 3, 4]);
    expect(at([0, 1, 2, 3, 4], 0.99)).toEqual([1, 2, 3, 0, 4]);
    expect(at([0, 1, 2], 0.99)).toEqual([1, 2, 0]);
    expect(at([0, 1], 0)).toEqual([1, 0]);
    expect(at([0], 0)).toEqual([0]);
  });
  it('never takes back a stage already passed', () => {
    const s = answer({ stage: [1, 0], missed: [false, false], queue: [0, 1], answered: 1 }, false);
    expect([s.stage, s.missed]).toEqual([[1, 0], [true, false]]);
  });
  it('does not change the session it is given, or a finished one', () => {
    const s = startSession(4);
    const copy = structuredClone(s);
    answer(s, false);
    answer(s, true);
    expect(s).toEqual(copy);
    const end = play(s);
    expect(answer(end, true)).toBe(end);
  });
  it('starts a round of missed words at the spelling stage', () => {
    const s = play(startSession(1, true), (_word, _stage, nth) => nth === 1);
    expect(startSession(2, true).stage).toEqual([1, 1]);
    expect([s.answered, doneCount(s), firstTryCount(s)]).toEqual([2, 1, 0]);
  });
  it('offers four different meanings, or as many as there are', () => {
    const many = [...WORDS, { en: 'puppy', zh: '狗' }, { en: 'pen', zh: '筆' }];
    for (let i = 0; i < many.length; i++) {
      for (let n = 0; n < 20; n++) {
        const c = choicesFor(many, i);
        expect(new Set(c).size).toBe(4);
        expect(c).toHaveLength(4);
        expect(c.filter((zh) => zh === many[i].zh)).toHaveLength(1);
      }
    }
    const same = [...WORDS.slice(0, 2), { en: 'quit', zh: '蘋果' }, { en: 'novel', zh: '書本' }];
    expect(choicesFor(same, 0).sort()).toEqual(['書本', '蘋果'].sort());
    expect(choicesFor([{ en: 'a', zh: '一' }, { en: 'one', zh: '一' }], 0)).toEqual(['一']);
  });
  it('puts the right meaning in every position', () => {
    const seen = new Set(Array.from({ length: 200 }, () => choicesFor(WORDS, 0).indexOf('蘋果')));
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe('spelling', () => {
  const check = (en: string, typed: string) => checkSpelling([{ en, zh: '某' }], 0, typed);
  it('ignores case and extra spaces', () => {
    expect(check('give up', '  Give   UP ')).toBe('right');
    expect(check('give up', 'giveup')).toBe('wrong');
    expect(check('give up', 'give u')).toBe('wrong');
    expect(check('give up', '   ')).toBe('empty');
  });
  it('does not fail an answer for how the keyboard writes it', () => {
    expect(check("don't", 'don’t')).toBe('right');
    expect(check("don't", 'dont')).toBe('wrong');
    expect(check('T-shirt', 't–shirt')).toBe('right');
    expect(check('apple', 'ａｐｐｌｅ')).toBe('right');
    expect(check('café', 'cafe')).toBe('right');
    expect(check('How are you?', 'how are you')).toBe('right');
  });
  it('accepts bracketed parts and slashed variants either way', () => {
    expect(accepted('look forward to (V-ing)')).toEqual(['look forward to (v-ing)', 'look forward to v-ing', 'look forward to']);
    expect(check('color/colour', 'colour')).toBe('right');
    expect(check('and/or', 'and')).toBe('wrong');
  });
  it('does not count another word with the same meaning as a mistake', () => {
    const words = [{ en: 'big', zh: '大的' }, { en: 'large', zh: '大的' }, { en: 'dog', zh: '狗' }];
    expect(checkSpelling(words, 0, 'Large')).toBe('other');
    expect(checkSpelling(words, 0, 'dog')).toBe('wrong');
    expect(checkSpelling(words, 0, 'big')).toBe('right');
  });
  it('shows which letters differ', () => {
    expect(spellingDiff('aple', 'apple')).toEqual({
      typed: [{ text: 'aple', same: true }],
      answer: [{ text: 'ap', same: true }, { text: 'p', same: false }, { text: 'le', same: true }],
    });
    const d = spellingDiff('Recieve', 'receive');
    expect(d.typed.map((p) => p.text).join('')).toBe('Recieve');
    expect(d.answer.map((p) => p.text).join('')).toBe('receive');
    expect(d.answer.some((p) => !p.same)).toBe(true);
    expect(spellingDiff('', 'cat').answer).toEqual([{ text: 'cat', same: false }]);
  });
  it('compares words by content, not by looks', () => {
    expect(wordKey('  Give   UP ')).toBe('give up');
    expect(wordKey('résumé')).not.toBe(wordKey('resume'));
  });
});

describe('report', () => {
  const base = { title: '第 3 課', name: ' 小明 ', score: '完成 4/4 字（一次答對 3 字）', missedLabel: '錯字：' };
  it('lists title, name, score and missed words', () => {
    expect(reportText({ ...base, missed: [WORDS[0]] })).toBe('第 3 課\n小明\n完成 4/4 字（一次答對 3 字）\n錯字：\n- apple（蘋果）');
  });
  it('leaves out what is empty', () => {
    expect(reportText({ ...base, title: '', name: '', missed: [] })).toBe('完成 4/4 字（一次答對 3 字）');
  });
});

describe('voice', () => {
  const v = (name: string, lang: string, localService = true) => ({ name, lang, localService });
  it('takes a voice on the device, en-US first', () => {
    expect(pickVoice([v('Daniel', 'en-GB'), v('Bad News', 'en-US'), v('Samantha', 'en-US')])?.name).toBe('Samantha');
    expect(pickVoice([v('Mei-Jia', 'zh-TW'), v('x', 'en_US')])?.name).toBe('x');
    expect(pickVoice([v('Daniel', 'en-GB')])?.name).toBe('Daniel');
  });
  it('has none without English, or when the voice works through a server', () => {
    expect(pickVoice([])).toBeNull();
    expect(pickVoice([v('Mei-Jia', 'zh-TW'), v('Google US English', 'en-US', false)])).toBeNull();
  });
});

describe('records on this device', () => {
  const setOf = (n: number) => ({ title: `第 ${n} 課`, words: WORDS });
  const half: Session = { stage: [2, 1, 0, 0], missed: [false, true, false, false], queue: [2, 3, 1], answered: 4 };

  it('keeps the 10 newest', () => {
    let list: VocabRecord[] = [];
    for (let n = 1; n <= 10; n++) list = putRecord(list, newRecord(setOf(n), n));
    expect(list).toHaveLength(10);
    list = putRecord(list, newRecord(setOf(11), 11));
    expect(list.map((r) => r.at)).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
    list = putRecord(list, { ...list[9], at: 12 });
    expect(list.map((r) => r.at)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  });
  it('remembers an unfinished round, then its result', () => {
    const r = recordRound(newRecord(setOf(1), 1), half, 5);
    expect([r.progress, r.practised, r.firstTry]).toEqual([half, 5, null]);
    const end = recordRound(r, { stage: [2, 2, 2, 2], missed: [false, true, false, false], queue: [], answered: 9 }, 6);
    expect([end.progress, end.firstTry, end.missed, end.practised]).toEqual([null, 3, [1], 6]);
    expect(recordRound(r, startSession(4), 7).progress).toBeNull();
  });
  it('updates only the missed words after practising them, and keeps an unfinished round', () => {
    const r: VocabRecord = { ...newRecord(setOf(1), 1), firstTry: 2, missed: [1, 3], progress: half };
    const s: Session = { stage: [2, 2], missed: [false, true], queue: [], answered: 3 };
    expect(recordDrill(r, s, [1, 3], 9)).toEqual({ ...r, at: 9, practised: 9, missed: [3] });
    expect(recordDrill(r, startSession(2, true), [1, 3], 9).missed).toEqual([1, 3]);
  });
  it('survives a round trip through storage', () => {
    const r = { ...recordRound(newRecord(setOf(1), 1), half, 5), missed: [1] };
    expect(readRecords(JSON.parse(JSON.stringify([r])))).toEqual([r]);
  });
  it('drops broken records and unusable progress', () => {
    const good = newRecord(setOf(1), 1);
    expect(readRecords(null)).toEqual([]);
    expect(readRecords([null, 3, {}, { words: [null, 1] }, { ...good, words: WORDS.slice(1) }])).toEqual([]);
    const read = (progress: unknown) => readRecords([{ ...good, progress }])[0].progress;
    expect(read(half)).toEqual(half);
    expect(read({ ...half, queue: [2, 3] })).toBeNull();
    expect(read({ ...half, queue: [2, 3, 3] })).toBeNull();
    expect(read({ ...half, queue: [2, 3, 9] })).toBeNull();
    expect(read({ ...half, stage: [2, 1, 0] })).toBeNull();
    expect(readRecords([{ ...good, missed: [0, 0, 7, 'x'], firstTry: 99 }])[0]).toMatchObject({ missed: [0], firstTry: null });
  });
});
