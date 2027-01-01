import { describe, expect, it } from 'vitest';
import {
  accountKey,
  announcement,
  checkDraw,
  decodeLookup,
  drawAccounts,
  emptyState,
  encodeLookup,
  excludedKeys,
  hasContact,
  judge,
  LIMITS,
  listCsv,
  lookUp,
  lookupCounts,
  lookupUrl,
  parseComments,
  poolOf,
  reasonText,
  restoreState,
  shortCode,
  startOver,
  statusOf,
  statusText,
  taggedAccounts,
  type Comment,
  type Conditions,
  type Draw,
} from './logic';
import i18n from './i18n';

const PAGE = 'https://tool.6yuwei.com/comment-draw/';
const none: Conditions = { keyword: '', minTags: 0, exclude: '' };
/** A made-up address, put together here so that the file holds none. */
const email = ['me', 'example.com'].join('@');
const xmas: Conditions = { keyword: '聖誕', minTags: 1, exclude: 'boss' };
const text = i18n['zh-TW']!.client;

const accountsOf = (comments: Comment[] | null) => (comments ?? []).map((c) => c.account);
const unique = (comments: Comment[] | null) => judge(comments ?? [], none).map((a) => a.key);

const NINE: Comment[] = [
  { account: 'amy', text: '聖誕快樂 @bob @cat' },
  { account: 'bob', text: '聖誕快樂 @amy' },
  { account: 'cat', text: '新年快樂 @amy' },
  { account: 'dan', text: '聖誕快樂' },
  { account: 'eve', text: '聖誕快樂 @amy' },
  { account: 'eve', text: '聖誕快樂 @bob @cat' },
  { account: 'boss', text: '聖誕快樂 @amy' },
  { account: 'frank', text: 'Merry Christmas @amy' },
];

const PASTE_8 = `amy
聖誕快樂 @bob @cat
回覆
bob
聖誕快樂 @amy
Reply
cat
新年快樂 @amy
查看更多
回覆
dan
聖誕快樂
See more
Reply
eve
聖誕快樂 @amy
回覆
eve
聖誕快樂 @bob @cat
回覆
boss
聖誕快樂 @amy
Reply
frank
Merry Christmas @amy
See more`;

const PASTE_3 = `gina
聖誕快樂 @amy
回覆
Amy
再來一次 @bob
Reply
henry
Merry Christmas
See more`;

describe('parseComments: copied pages', () => {
  it('reads 8 comments from 7 accounts and leaves interface words out', () => {
    expect(parseComments(PASTE_8)).toEqual(NINE);
    expect(unique(parseComments(PASTE_8))).toHaveLength(7);
  });

  it('a second paste of 3 makes 11 comments from 9 accounts', () => {
    const all = [...parseComments(PASTE_8)!, ...parseComments(PASTE_3)!];
    expect(all).toHaveLength(11);
    expect(unique(all)).toHaveLength(9);
    expect(judge(all, none).find((a) => a.key === 'amy')).toMatchObject({ name: 'amy', comments: 2 });
  });

  it('reads the same comments when each one is on a single line', () => {
    const inline = NINE.map((c) => `${c.account} ${c.text}`);
    expect(parseComments(inline.join('\n'))).toEqual(NINE);
    expect(parseComments(inline.map((line, i) => `${line} ${['回覆', '查看更多', 'Reply', 'See more'][i % 4]}`).join('\n'))).toEqual(NINE);
    expect(parseComments(inline.map((line) => `${line}\n回覆`).join('\n'))).toEqual(NINE);
    expect(parseComments(NINE.map((c) => `${c.account}：${c.text}`).join('\n'))).toEqual(NINE);
  });

  it('reads accounts and comments on alternating lines with nothing in between', () => {
    expect(parseComments(NINE.map((c) => `${c.account}\n${c.text}`).join('\n'))).toEqual(NINE);
    expect(parseComments(NINE.map((c) => `@${c.account}\n${c.text}`).join('\n'))).toEqual(NINE);
    expect(parseComments(NINE.map((c) => `${c.account}\n${c.text}`).join('\n\n'))).toEqual(NINE);
  });

  it('Instagram: the time follows the account', () => {
    const page = `首頁
搜尋
amy.chen
的大頭貼照
amy.chen
 
2天
聖誕快樂 @bob
第二行
3 個讚
回覆
查看翻譯
bob_01
已驗證
1小時
@amy.chen 我要！
回覆
查看全部 2 則回覆
新增留言……
更多來自 shop 的貼文
other_account
聖誕快樂`;
    expect(parseComments(page)).toEqual([
      { account: 'amy.chen', text: '聖誕快樂 @bob\n第二行' },
      { account: 'bob_01', text: '@amy.chen 我要！' },
    ]);
  });

  it('Threads: account, time, text and bare counts', () => {
    const page = 'amy\n2天\n聖誕快樂 @bob\n12\n3\nbob\n5小時\n聖誕快樂 @amy\n1\ncat\n1天\n+1\n2';
    const [amy, bob, cat, ...rest] = parseComments(page)!;
    expect([amy, bob]).toEqual([
      { account: 'amy', text: '聖誕快樂 @bob' },
      { account: 'bob', text: '聖誕快樂 @amy' },
    ]);
    // Nothing follows the last comment, so its counts cannot be told from text.
    expect([cat.account, cat.text.split('\n')[0], rest.length]).toEqual(['cat', '+1', 0]);
  });

  it('Facebook: display names, with the time after the comment', () => {
    const page = `最相關
王小明
頭號粉絲
聖誕快樂 陳大文
2天
讚
回覆
Mary Jones
Merry Christmas!
1週 讚 回覆 已編輯
陳大文
讚
3天
讚
回覆
以小明的身分留言⋯`;
    expect(parseComments(page)).toEqual([
      { account: '王小明', text: '聖誕快樂 陳大文' },
      { account: 'Mary Jones', text: 'Merry Christmas!' },
      { account: '陳大文', text: '讚' },
    ]);
  });

  it('one-word comments and accounts without a comment', () => {
    expect(parseComments('amy\nyes\nReply\nbob\nhello\nReply')).toEqual([
      { account: 'amy', text: 'yes' },
      { account: 'bob', text: 'hello' },
    ]);
    expect(accountsOf(parseComments('amy\nReply\nbob\nReply'))).toEqual(['amy', 'bob']);
  });

  it('English interface', () => {
    const page = "amy.chen's profile picture\namy.chen\n2d\nMerry Xmas @bob\n1 like\nReply\nView all 2 replies\nbob\nVerified\n1w\nCount me in\nReply";
    expect(parseComments(page)).toEqual([
      { account: 'amy.chen', text: 'Merry Xmas @bob' },
      { account: 'bob', text: 'Count me in' },
    ]);
  });

  const two = [
    { account: 'amy.chen', text: 'Merry Xmas @bob' },
    { account: 'bob', text: 'Count me in' },
  ];

  it.each([
    'View replies (3)', 'View all replies (3)', 'View 3 more replies', 'Hide replies (3)', '查看回覆 (3)', '查看回覆（3 則）', '查看另外 3 則回覆',
    '3 次分享', '1.2萬次觀看', '10 則留言 · 3 次分享', '3 shares', 'Also from Meta', 'Some new button', '還沒見過的按鈕', 'widget',
  ])('time after the account: %j between two comments is neither an account nor a comment', (line) => {
    expect(parseComments(`amy.chen\n2d\nMerry Xmas @bob\nReply\n${line}\nbob\n1w\nCount me in\nReply\n${line}`)).toEqual(two);
  });

  it.each(['View replies (3)', 'View all replies (3)', '查看回覆 (3)', '3 次分享', '10 comments 3 shares', 'Also from Meta', 'Some new button'])(
    'no times copied: %j is not an account either',
    (line) => {
      expect(parseComments(`amy.chen\nMerry Xmas @bob\nReply\n${line}\nbob\nCount me in\nReply`)).toEqual(two);
    },
  );

  it('Instagram: menus above, sticker comments and the lines below the last comment', () => {
    const page = `Instagram
Home
Also from Meta
shop
Follow
shop
•
2w
Giveaway time
amy
2d
Merry Xmas
1 like
Reply
Brand new thing
bob
3h
Reply
52 likes
3 days ago
Add a comment…
Post`;
    expect(parseComments(page)).toEqual([
      { account: 'shop', text: 'Giveaway time' },
      { account: 'amy', text: 'Merry Xmas' },
      { account: 'bob', text: '' },
    ]);
  });

  it('keeps a comment whose time was not copied', () => {
    expect(accountsOf(parseComments('amy\n2天\n聖誕快樂\n回覆\nbob\n新年快樂\n回覆\ncat\n1天\n+1\n回覆'))).toEqual(['amy', 'bob', 'cat']);
  });

  it('a button word inside a comment does not cut it off', () => {
    expect(parseComments('amy\n2天\n我要\n分享\n給大家\n3 天\n回覆\nbob\n1天\n好\n回覆')).toEqual([
      { account: 'amy', text: '我要\n給大家\n3 天' },
      { account: 'bob', text: '好' },
    ]);
  });

  it.each(['@bob @cat 已追蹤已按讚', '已按讚', '追蹤按讚', '大家都說讚', '我已回覆', 'I already replied'])('%j is a comment wherever comments go', (said) => {
    const both = [
      { account: 'amy', text: said },
      { account: 'bob', text: `${said}\n我要抽` },
    ];
    const buttons = '\n讚\n回覆\n';
    expect(parseComments(`amy\n2天\n${said}\n回覆\nbob\n1天\n${said}\n我要抽\n回覆`)).toEqual(both);
    expect(parseComments(`amy\n2天\n${said}\nbob\n1天\n${said}\n我要抽`)).toEqual(both);
    expect(parseComments(`amy\n${said}\n回覆\nbob\n${said}\n我要抽\n回覆`)).toEqual(both);
    expect(parseComments(`王小明\n${said}\n我要抽\n2天${buttons}陳大文\n${said}\n1天${buttons}`)).toEqual([
      { account: '王小明', text: `${said}\n我要抽` },
      { account: '陳大文', text: said },
    ]);
  });

  it('a like reported on the same line as the account keeps the account, its tags and its place in the pool', () => {
    expect(parseComments('amy @bob 已按讚')).toEqual([{ account: 'amy', text: '@bob 已按讚' }]);
    expect(parseComments('amy 已按讚\nbob 已回覆\n回覆\ncat 已回覆\n回覆')).toEqual([
      { account: 'amy', text: '已按讚' },
      { account: 'bob', text: '已回覆' },
      { account: 'cat', text: '已回覆' },
    ]);
    expect(accountsOf(parseComments('amy 已回覆\nbob 已回覆'))).toEqual(['amy', 'bob']);
    const page = parseComments('amy\n2天\n@bob @cat 聖誕 已追蹤已按讚\n回覆')!;
    expect(judge(page, xmas)[0].reasons).toEqual([]);
  });

  it.each(['王小明和其他 3 人都說這則讚', 'bob 和其他 1.2萬 人都按讚', '王小明說這則讚', '王小明已回覆', '王小明已回覆 · 3 則回覆', 'Mary Jones replied', 'Mary Jones replied · 1 Reply', 'Liked by bob and 52 others'])(
    'the notice %j is still interface',
    (line) => {
      expect(parseComments(`amy.chen\n2d\nMerry Xmas @bob\nReply\n${line}\nbob\n1w\nCount me in\nReply\n${line}`)).toEqual(two);
      expect(parseComments(`amy.chen\nMerry Xmas @bob\nReply\n${line}\nbob\nCount me in\nReply`)).toEqual(two);
      expect(parseComments(`${line}\n林小姐\n+1\n2天\n讚\n回覆\n${line}\n陳大文\n我要抽\n1天 讚 回覆`)).toEqual([
        { account: '林小姐', text: '+1' },
        { account: '陳大文', text: '我要抽' },
      ]);
    },
  );

  it('a notice among the menus above the comments is not an account', () => {
    expect(accountsOf(parseComments('首頁\n王小明說這則讚\n讚\n留言\n陳大文\n我要抽\n1天\n讚\n回覆'))).toEqual(['陳大文']);
  });

  it('Threads: a picture without text or counts does not swallow the next person', () => {
    expect(parseComments('amy.chen\n2天\nbob_tw\n1天\n聖誕快樂 @amy\ncat_0815\n3小時\n我要抽')).toEqual([
      { account: 'amy.chen', text: '' },
      { account: 'bob_tw', text: '聖誕快樂 @amy' },
      { account: 'cat_0815', text: '我要抽' },
    ]);
    expect(accountsOf(parseComments('amy\n2天\nbob\n1天\ncat\n3小時\ndan\n5分鐘\n+1'))).toEqual(['amy', 'bob', 'cat', 'dan']);
    expect(accountsOf(parseComments('amy\n2天\nbob\n已驗證\n1天\ncat\n3小時'))).toEqual(['amy', 'bob', 'cat']);
    expect(accountsOf(parseComments('王小明\n2天\n陳大文\n1天\n聖誕快樂\n林小姐\n3小時\n+1'))).toEqual(['王小明', '陳大文', '林小姐']);
    expect(accountsOf(parseComments('bob_tw\n2天\n+1\ndan99\n2天'))).toEqual(['bob_tw', 'dan99']);
    // Even where some of the comments do come with a reply button.
    expect(accountsOf(parseComments('amy\n2天\nbob_tw\n1天\n回覆\ncat\n3小時\nhi\n回覆'))).toEqual(['amy', 'bob_tw', 'cat']);
  });

  it('a word and a number of days before the reply button are what that person wrote', () => {
    expect(parseComments('amy\n2d\nhello\n3 days\n1 like\nReply\nbob\n1w\nyes\nReply')).toEqual([
      { account: 'amy', text: 'hello\n3 days' },
      { account: 'bob', text: 'yes' },
    ]);
    expect(accountsOf(parseComments('王小明\n2天\n我要抽\n3 天\n的旅行\n回覆\n陳大文\n1天\n+1\n回覆'))).toEqual(['王小明', '陳大文']);
  });

  it('an account made of digits, and a number as the answer', () => {
    expect(parseComments('amy\n2d\n888\n分享\n12345\nhello\nReply\n19980\n1h\nyes\nReply')).toEqual([
      { account: 'amy', text: '888\n12345\nhello' },
      { account: '19980', text: 'yes' },
    ]);
  });

  it('reads 10,000 comments without freezing the page', () => {
    const page = Array.from({ length: 10_000 }, (_, i) => `fan_${i}\n2d\nyes\nReply\nView replies (3)`).join('\n');
    const started = performance.now();
    expect(parseComments(page)).toHaveLength(10_000);
    expect(performance.now() - started).toBeLessThan(3000);
  });

  it('Threads: other posts below are not comments', () => {
    expect(accountsOf(parseComments('amy\n2天\n+1\nbob\n1天\n+1\n相關串文\nzed\n1天\nhi'))).toEqual(['amy', 'bob']);
  });

  it('Facebook: the post above and the column beside the comments are left out', () => {
    const top = '朋友\n社團\n快樂小店\n2天\n抽獎開始\n你和其他51人\n10則留言\n3 次分享\n讚\n留言\n分享\n';
    const comments = '王小明\n聖誕快樂\n2天\n讚\n回覆\n查看另外 2 則回覆\n快樂手作工作室\n我要抽\n1天 讚 回覆\n陳大文\n1天\n讚\n回覆\n';
    const expected = [
      { account: '王小明', text: '聖誕快樂' },
      { account: '快樂手作工作室', text: '我要抽' },
      { account: '陳大文', text: '' },
    ];
    expect(parseComments(`${top}最相關\n${comments}聯絡人\n林小姐`)).toEqual(expected);
    expect(parseComments(`3 次分享\n${comments}`)).toEqual(expected);
    expect(parseComments('3 次分享\n王小明\n+1\n2天 讚 回覆')).toEqual([{ account: '王小明', text: '+1' }]);
  });

  it('display names with the time right after them', () => {
    expect(parseComments('王小明\n2天\n聖誕快樂\n回覆\n陳大文\n1天\n+1\n回覆')).toEqual([
      { account: '王小明', text: '聖誕快樂' },
      { account: '陳大文', text: '+1' },
    ]);
  });

  it('does not mistake what people wrote for interface', () => {
    const page = 'amy\n讚讚讚\n回覆\nbob\n回覆我一下\n回覆\ncat\n100\n回覆\ndan\n最新\n回覆';
    expect(parseComments(page)).toEqual([
      { account: 'amy', text: '讚讚讚' },
      { account: 'bob', text: '回覆我一下' },
      { account: 'cat', text: '100' },
      { account: 'dan', text: '最新' },
    ]);
  });
});

describe('parseComments: lists and CSV', () => {
  it('one account per line, with or without @, merges letter cases', () => {
    const list = parseComments('@Amy\namy\n BOB \n\ncat_1.2\n');
    expect(accountsOf(list)).toEqual(['Amy', 'amy', 'BOB', 'cat_1.2']);
    expect(unique(list)).toEqual(['amy', 'bob', 'cat_1.2']);
    expect(accountsOf(parseComments('王小明\n陳大文'))).toEqual(['王小明', '陳大文']);
    expect(accountsOf(parseComments('amy'))).toEqual(['amy']);
  });

  it('also takes numbered lists and names typed on one line', () => {
    expect(accountsOf(parseComments('1. amy\n2. @bob\n10. 王小明'))).toEqual(['amy', 'bob', '王小明']);
    expect(accountsOf(parseComments('amy, bob, cat'))).toEqual(['amy', 'bob', 'cat']);
  });

  it.each([
    ['王小明', '陳大文', '快樂手作工作室'],
    ['amy_chen', 'bob.tw', '王小明', 'cat_0815'],
    ['amy_chen', 'bob.tw', '快樂手作工作室', '王小明', 'Mary Jones'],
    ['amy01', 'bob22', '王小明', 'cat0815'],
    ['amy', 'bob', '王小明', 'cat'],
    ['王小明', 'amy_chen', 'bob.tw'],
    ['快樂手作工作室', 'Happy Shop', 'José García', '陳小姐(代購)', '謝小姐'],
  ])('one name per line, long names and handles mixed: %s, %s, %s …', (...names) => {
    expect(parseComments(names.join('\n'))).toEqual(names.map((account) => ({ account, text: '' })));
  });

  it.each(['帳號', 'username', '@帳號', 'IG 帳號', '名稱'])('under the heading %j every line is an account', (heading) => {
    const names = ['快樂手作工作室', 'yes', '小美の店!', '聖誕快樂', 'amy_chen', '我要抽', 'bob.tw', '回覆我的人'];
    expect(parseComments([heading, ...names].join('\n'))).toEqual(names.map((account) => ({ account, text: '' })));
    expect(accountsOf(parseComments(`${heading}\n王小明`))).toEqual(['王小明']);
  });

  it.each([
    ['handles and names taking turns', 'amy_chen\n王小明\nbob.tw\n陳大文'],
    ['the same, cut off after an account', 'amy\nyes\nbob\n開心\ncat'],
    ['accounts with @ and names taking turns', '@amy\n好棒棒\n@bob\n開心果'],
    ['a friend tagged on a line of its own', 'amy\n@bob_1\n開心果'],
    ['names and remarks', '王小明\n聖誕快樂\n陳大文\n新年快樂'],
    ['names and likes reported', '王小明\n追蹤按讚\n陳大文\n分享按讚\n林小姐\n好友按讚'],
    ['names and longer lines taking turns', '王小明\n今年一定要中\n陳大文\n中大獎就好'],
    ['the same answer under every name', '王小明\n紅色\n陳大文\n紅色'],
    ['a list with punctuation in some names', 'amy_chen\n小美～手作\nbob.tw\n陳先生(代購)'],
    ['handles in blocks', 'amy_chen\nbob.tw\n\n王小明\n陳大文'],
  ])('asks instead of guessing: %s', (_, paste) => {
    expect(parseComments(paste)).toBeNull();
    expect(parseComments(`帳號\n${paste}`)).toHaveLength(paste.split('\n').filter(Boolean).length);
  });

  it('comments with short texts are still comments', () => {
    const pairs = [
      { account: 'amy', text: '聖誕快樂' },
      { account: 'bob', text: '我要抽' },
    ];
    expect(parseComments('amy\n聖誕快樂\nbob\n我要抽')).toEqual(pairs);
    expect(parseComments('amy 聖誕快樂\nbob 我要抽')).toEqual(pairs);
    expect(parseComments('王小明\n抽我抽我\n\n陳大文\n新年新希望')).toEqual([
      { account: '王小明', text: '抽我抽我' },
      { account: '陳大文', text: '新年新希望' },
    ]);
  });

  it('CSV with long names, and with a heading over the first column only', () => {
    expect(accountsOf(parseComments('快樂手作工作室,恭喜\n王小明,抽\n小美的甜點店,抽'))).toEqual(['快樂手作工作室', '王小明', '小美的甜點店']);
    expect(parseComments('username\namy,hi\nbob,yo')).toEqual([
      { account: 'amy', text: 'hi' },
      { account: 'bob', text: 'yo' },
    ]);
  });

  it('takes the first CSV column and skips the username heading', () => {
    expect(accountsOf(parseComments('username\namy\nbob'))).toEqual(['amy', 'bob']);
    expect(parseComments('Username,comment\n@amy,"聖誕快樂, @bob"\nBob,"他說 ""好""\n第二行"\namy,')).toEqual([
      { account: 'amy', text: '聖誕快樂, @bob' },
      { account: 'Bob', text: '他說 "好" 第二行' },
      { account: 'amy', text: '' },
    ]);
    expect(parseComments('amy,聖誕快樂\nbob,新年快樂 @amy')).toEqual([
      { account: 'amy', text: '聖誕快樂' },
      { account: 'bob', text: '新年快樂 @amy' },
    ]);
    expect(parseComments('amy\t聖誕快樂\nbob\t新年快樂')).toHaveLength(2);
    expect(accountsOf(parseComments('\uFEFFusername\r\namy\r\nbob\r\n'))).toEqual(['amy', 'bob']);
  });

  it('finds the account column by its heading', () => {
    expect(parseComments('id,username,date,text\n1,amy,2026-12-01,聖誕快樂\n2,bob,2026-12-01,+1')).toEqual([
      { account: 'amy', text: '聖誕快樂' },
      { account: 'bob', text: '+1' },
    ]);
  });

  it('reads the CSV this tool makes', () => {
    const csv = listCsv(judge([...NINE, { account: '=1+1', text: '' }], none), null, text.csvHeader, text.status);
    expect(unique(parseComments(csv))).toEqual(['amy', 'bob', 'cat', 'dan', 'eve', 'boss', 'frank', '=1+1']);
  });

  it.each([
    '',
    '   \n ',
    '回覆\n查看更多\nReply\nSee more',
    '今天天氣真好，我們去公園玩吧！',
    '！！！？？？\n＊＊＊',
    '這是一段文章。\n第二句話，也不是留言。\n第三句話。',
    '12345',
    '今天好冷\n分享\n大家保暖\n回覆',
    'Astro is a web framework.\nIt is fast.\nRead more\nShare',
    'https://www.instagram.com/p/abc/',
    'username',
  ])('gives up on %j', (paste) => {
    expect(parseComments(paste)).toBeNull();
  });
});

describe('conditions', () => {
  it('3 in the pool, 4 out, with every reason', () => {
    const accounts = judge(NINE, xmas);
    expect(accounts).toHaveLength(7);
    expect(poolOf(accounts).map((a) => a.key)).toEqual(['amy', 'bob', 'eve']);
    expect(accounts.filter((a) => a.reasons.length > 0).map((a) => [a.key, a.reasons])).toEqual([
      ['cat', ['keyword']],
      ['dan', ['tags']],
      ['boss', ['excluded']],
      ['frank', ['keyword']],
    ]);
    expect(accounts.find((a) => a.key === 'eve')?.comments).toBe(2);
  });

  it('lists every missing condition', () => {
    const accounts = judge([{ account: 'boss', text: 'hi' }], xmas);
    expect(accounts[0].reasons).toEqual(['keyword', 'tags', 'excluded']);
    expect(reasonText(accounts[0].reasons, text.status)).toBe('未含關鍵字、未標記足夠人數、排除帳號');
  });

  it("recounts after frank's only comment is deleted", () => {
    const accounts = judge(NINE.filter((c) => c.account !== 'frank'), xmas);
    expect([accounts.length, poolOf(accounts).length]).toEqual([6, 3]);
  });

  it('counts all comments by one person together', () => {
    const split = [
      { account: 'amy', text: '聖誕快樂' },
      { account: '@AMY', text: '@bob' },
      { account: 'amy', text: '@Bob @cat' },
    ];
    expect(judge(split, { keyword: '聖誕', minTags: 2, exclude: '' })[0].reasons).toEqual([]);
    expect(judge(split, { keyword: '聖誕', minTags: 3, exclude: '' })[0].reasons).toEqual(['tags']);
  });

  it('keyword ignores letter case and full width', () => {
    const one = (comment: string, keyword: string) => judge([{ account: 'a', text: comment }], { ...none, keyword })[0].reasons;
    expect(one('merry CHRISTMAS', 'Christmas')).toEqual([]);
    expect(one('ＸＭＡＳ', 'xmas')).toEqual([]);
    expect(one('聖 誕', '聖誕')).toEqual(['keyword']);
  });

  it('tags: different people, not oneself, not emails', () => {
    expect(taggedAccounts(`@bob@cat ＠Dan. ${email} @bob`)).toEqual(['bob', 'cat', 'dan']);
    expect(taggedAccounts('@王小明 你看')).toEqual(['王小明']);
    expect(judge([{ account: 'amy', text: '@amy' }], { ...none, minTags: 1 })[0].reasons).toEqual(['tags']);
  });

  it('exclude list takes line breaks, commas and spaces; names may hold spaces', () => {
    const known = new Set(['mary jones', 'amy', 'bob']);
    expect([...excludedKeys('@Amy，Mary  Jones\nbob、x y', known)]).toEqual(['amy', 'mary jones', 'bob', 'x', 'y']);
  });

  it('dots and underscores make different accounts', () => {
    expect(accountKey(' @A.my_ ')).toBe('a.my_');
    expect(accountKey('a.my')).not.toBe(accountKey('amy'));
  });
});

const people = (n: number) => Array.from({ length: n }, (_, i) => ({ account: `Fan.${i}_x`, text: '聖誕' }));

describe('draw', () => {
  it('3 winners and 2 backups out of 10, all different and in the pool', () => {
    const pool = poolOf(judge(people(10), none));
    for (let round = 0; round < 50; round++) {
      const draw = drawAccounts(pool, 3, 2, 0);
      const all = [...draw.winners, ...draw.backups];
      expect([draw.winners.length, draw.backups.length, new Set(all).size]).toEqual([3, 2, 5]);
      expect(all.every((key) => pool.some((a) => a.key === key))).toBe(true);
    }
  });

  it('gives everyone the same chance', () => {
    const pool = poolOf(judge(people(5), none));
    const wins = new Map(pool.map((a) => [a.key, 0]));
    for (let i = 0; i < 5000; i++) for (const key of drawAccounts(pool, 1, 1, 0).winners) wins.set(key, wins.get(key)! + 1);
    for (const n of wins.values()) expect(Math.abs(n - 1000)).toBeLessThan(200);
  });

  it('checks the numbers', () => {
    expect(checkDraw(0, 1, 0)).toBe('emptyPool');
    expect(checkDraw(5, 3, 2)).toBeNull();
    expect(checkDraw(4, 3, 2)).toBe('poolTooSmall');
    expect(checkDraw(5, 0, 1)).toBe('counts');
    expect(checkDraw(5, 1, -1)).toBe('counts');
    expect(checkDraw(5, 1.5, 0)).toBe('counts');
    expect(checkDraw(5, NaN, 0)).toBe('counts');
  });
});

describe('announcement', () => {
  const accounts = judge([...NINE, ...people(3)], xmas);
  const draw: Draw = { winners: ['amy', 'eve'], backups: ['bob'], at: new Date(2026, 11, 23, 9, 5).getTime() };
  const info = { title: ' 聖誕抽獎 ', prize: '禮盒', accounts, draw, url: `${PAGE}#ck=1` };

  it('holds the title, prize, names, link and the claim sentence, and nobody else', () => {
    const out = announcement(info, text.announcement);
    expect(out.split('\n')).toEqual([
      '【聖誕抽獎】抽獎結果',
      '獎項：禮盒',
      '',
      '正取 2 位',
      '@amy',
      '@eve',
      '',
      '備取 1 位',
      '1. @bob',
      '',
      `查自己有沒有進獎池：${PAGE}#ck=1`,
      '',
      '請依主辦人原貼文說明領獎',
      '抽獎時間 2026/12/23 09:05，留言帳號 10 個，獎池 3 人',
    ]);
    for (const absent of ['cat', 'dan', 'frank', 'boss', '聖誕快樂', 'Merry']) expect(out).not.toContain(absent);
  });

  it('leaves out what is empty', () => {
    const out = announcement({ ...info, title: '', prize: ' ', draw: { ...draw, backups: [] }, url: null }, text.announcement);
    for (const absent of ['【', '獎項', '備取', 'http']) expect(out).not.toContain(absent);
  });
});

describe('announcement tags', () => {
  it('stops tagging past 20 people, the most Instagram accepts in one caption', () => {
    const accounts = judge(people(30), none);
    const make = (n: number) => announcement({ title: '', prize: '', accounts, draw: drawAccounts(accounts, n, 1, 0), url: null }, text.announcement);
    expect(make(19).match(/@/g)).toHaveLength(20);
    expect(make(20)).not.toContain('@');
    expect(make(20)).toContain('Fan.');
  });
});

describe('lookup link', () => {
  const accounts = judge(NINE, xmas);
  const draw: Draw = { winners: ['bob'], backups: ['eve'], at: 0 };
  const hash = `#${encodeLookup(accounts, draw)}`;
  const lookup = decodeLookup(hash)!;
  const say = (account: string) => statusText(lookUp(lookup, account), text.status);

  it('tells each account its own result, whatever the @ and letter case', () => {
    expect(say('@BOB')).toBe('中獎');
    expect(say(' Eve')).toBe('備取第 1 位');
    expect(say('amy')).toBe('在獎池裡，這次未中獎');
    expect(say('cat')).toBe('沒進，原因是未含關鍵字');
    expect(say('ＤＡＮ')).toBe('沒進，原因是未標記足夠人數');
    expect(say('boss')).toBe('沒進，原因是排除帳號');
    expect(say('nobody')).toBe('不在這份名單');
    expect(lookUp(lookup, ' @ ')).toBeNull();
    expect(lookupCounts(lookup)).toEqual({ accounts: 7, pool: 3, winners: 1, backups: 1 });
  });

  it('carries several reasons and far backup places', () => {
    const boss = judge([{ account: 'boss', text: '' }, ...people(499)], { ...none, keyword: '聖誕', exclude: 'boss' });
    const pool = poolOf(boss);
    const far = { winners: [pool[0].key], backups: pool.slice(1).map((a) => a.key), at: 0 };
    const decoded = decodeLookup(encodeLookup(boss, far)!)!;
    expect(lookUp(decoded, 'boss')).toEqual({ kind: 'out', reasons: ['keyword', 'excluded'] });
    expect(lookUp(decoded, pool[498].key)).toEqual({ kind: 'backup', place: 498 });
  });

  it('500 accounts fit in 8,000 characters and can all be found', () => {
    const list = judge(people(500), none);
    const drawn = drawAccounts(list, 3, 2, 0);
    const url = lookupUrl(PAGE, list, drawn)!;
    expect(url.length).toBeLessThanOrEqual(8000);
    const decoded = decodeLookup(new URL(url).hash)!;
    for (const account of list) expect(lookUp(decoded, account.name)).toEqual(statusOf(account, drawn));
  });

  it('501 accounts get no link, but still a draw, an announcement and a CSV', () => {
    const list = judge(people(501), none);
    const drawn = drawAccounts(list, 3, 2, 0);
    expect(lookupUrl(PAGE, list, drawn)).toBeNull();
    expect(announcement({ title: '', prize: '', accounts: list, draw: drawn, url: null }, text.announcement)).toContain('正取 3 位');
    expect(listCsv(list, drawn, text.csvHeader, text.status).trim().split('\r\n')).toHaveLength(502);
  });

  it('refuses a link over the length limit', () => {
    expect(lookupUrl(`https://example.com/${'x'.repeat(LIMITS.link)}`, accounts, draw)).toBeNull();
  });

  it('holds codes and numbers only', () => {
    expect(hash).toMatch(/^#ck=[A-Za-z0-9_-]+$/);
    expect(hash).toHaveLength('#ck='.length + 6 + 7 * 8);
    const long = judge([{ account: 'very_long_account', text: 'secretcomment' }], none);
    const one = encodeLookup(long, { winners: ['very_long_account'], backups: [], at: 0 })!;
    for (const plain of ['very_long_account', 'secretcomment', btoa('very_long_account').slice(0, 12)]) expect(one).not.toContain(plain);
  });

  it('uses another salt when two accounts share a code', () => {
    const clash = (key: string, salt: string) => (salt === 'A' ? 'AAAAAA' : shortCode(key, salt));
    const decoded = decodeLookup(encodeLookup(accounts, draw, clash)!)!;
    expect(decoded.salt).toBe('B');
    expect(lookUp(decoded, 'bob')).toEqual({ kind: 'winner' });
    expect(encodeLookup(accounts, draw, () => 'AAAAAA')).toBeNull();
  });

  it('notices a link that was cut short or changed', () => {
    for (const bad of ['', '#ck=', '#other', hash.slice(0, -1), hash.slice(0, -8), `${hash}AAAAAAAA`, hash.replace('ck=1', 'ck=2')]) {
      expect(decodeLookup(bad)).toBeNull();
    }
    const changed = hash.slice(0, -1) + (hash.endsWith('A') ? 'B' : 'A');
    expect(decodeLookup(changed)).toBeNull();
    // Some apps add their own parameters to the end of a shared link.
    expect(decodeLookup(`${hash}&fbclid=abc`)?.statuses.size).toBe(7);
  });
});

describe('hasContact', () => {
  it.each([
    'http://a.b',
    'https://example.com',
    'HTTPS://X',
    'ｈｔｔｐｓ：／／x',
    'line.me/R/ti/p/abc',
    'LINE.ME/ti/p/~x',
    'l\u200Bine.me/x',
    'lin.ee/abc',
    'www.shop',
    '到shop.com.tw領獎',
    email,
    '0912345678',
    '0912-345-678',
    '0912 345 678',
    '領獎打09 1234 5678',
    '０９１２３４５６７８',
    '+886 912 345 678',
    '+886-0912-345-678',
  ])('rejects %s', (value) => {
    expect(hasContact(value)).toBe(true);
  });

  it.each([
    '',
    '聖誕抽獎',
    '星巴克中杯券 x2',
    'NT$1,000 禮券',
    '2026.12.25 聖誕抽獎',
    '活動 2026-09-12 2026-10-01',
    'Switch 2 + 1.5L 保溫瓶',
    '訂單 20091234567890',
    '091234567',
    'Vol.3',
  ])('accepts %j', (value) => {
    expect(hasContact(value)).toBe(false);
  });
});

describe('listCsv', () => {
  it('gives everyone a status and disarms formulas', () => {
    const accounts = judge([...NINE, { account: '=SUM(1)', text: '' }, { account: '王 小"明', text: '' }], xmas);
    const rows = listCsv(accounts, { winners: ['amy'], backups: ['bob'], at: 0 }, text.csvHeader, text.status).split('\r\n');
    expect(rows[0]).toBe('\uFEFF帳號,留言則數,狀態,原因');
    expect(rows[1]).toBe('amy,1,正取,');
    expect(rows[2]).toBe('bob,1,備取 1,');
    expect(rows[3]).toBe('cat,1,未進,未含關鍵字');
    expect(rows[5]).toBe('eve,2,在獎池,');
    expect(rows[8]).toMatch(/^'=SUM\(1\),/);
    expect(rows[9]).toMatch(/^"王 小""明",/);
  });
});

describe('restoreState', () => {
  const saved = { ...emptyState(), ...xmas, comments: NINE, title: '聖誕', prize: '禮盒', winnerCount: 2, backupCount: 1 };
  const draw: Draw = { winners: ['amy', 'bob'], backups: ['eve'], at: 5 };

  it('brings back the list, the conditions and the result', () => {
    expect(restoreState(JSON.parse(JSON.stringify({ ...saved, draw })))).toEqual({ ...saved, draw });
  });

  it('starting over keeps everything but the result', () => {
    expect(startOver({ ...saved, draw })).toEqual({ ...saved, draw: null });
  });

  it('drops what does not fit', () => {
    for (const raw of [null, 'x', 3, {}, { comments: 'x', draw: {} }]) expect(restoreState(raw)).toEqual(emptyState());
    for (const bad of [{ ...draw, winners: ['cat'] }, { ...draw, backups: ['amy'] }, { ...draw, winners: [] }, { ...draw, at: null }]) {
      expect(restoreState({ ...saved, draw: bad }).draw).toBeNull();
    }
    expect(restoreState({ comments: [null, { account: '@', text: '' }, { account: 'a', text: 'b', more: 1 }], minTags: -3, winnerCount: 'x' })).toEqual({
      ...emptyState(),
      comments: [{ account: 'a', text: 'b' }],
    });
  });
});
