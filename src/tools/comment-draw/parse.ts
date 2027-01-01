// Turns whatever a host pastes (a whole comment page, one account per line, or CSV) into comments. Pure functions.
//
// The word lists below cover the zh-TW and English interfaces of Instagram, Facebook and Threads. None of the
// three documents what a copied page looks like, so the parser leans on structure (what follows an account, what
// ends a comment) and only uses the words to tell interface lines from what people wrote.

export interface Comment {
  /** As shown to the host: no leading @, original letter case. */
  account: string;
  text: string;
}

/** Zero-width and direction marks that pages put around names and mentions. */
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u00AD]/g;

export function cleanLine(line: string): string {
  return line.replace(INVISIBLE, '').replace(/\s+/g, ' ').trim();
}

export function cleanAccount(raw: string): string {
  return cleanLine(raw.normalize('NFKC')).replace(/^@\s*/, '');
}

/** Two spellings are the same account when these match: no @, any letter case, full or half width. */
export function accountKey(raw: string): string {
  return cleanAccount(raw).toLowerCase();
}

/* ---------- Interface lines ---------- */

type LineKind = 'time' | 'foot' | 'soft' | 'badge' | 'number' | 'content';

const UNIT =
  '(?:秒鐘?|分鐘?|小時|天|日|週|周|星期|個月|月|年|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|wks?|w|months?|mos?|mo|years?|yrs?|y)';
const CLOCK = '(?:[ ,]*(?:at )?(?:上午|下午)?\\s?\\d{1,2}:\\d{2}(?:\\s?[ap]m)?)?';
const MONTH = '(?:jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)[a-z]*';

/** 「View replies (3)」 */
const COUNT = '(?: ?[(（] ?\\d+ ?(?:則|個)?[)）])?';

/** Tried in order at each position of a line. A line made of nothing else is interface, not a comment. */
const TOKENS: [Exclude<LineKind, 'number' | 'content'>, string][] = [
  ['foot', `(?:(?:查看|檢視|顯示|隱藏)(?:全部|所有|更多|其他|另外|先前的?|之前的?)? ?\\d* ?(?:則|個)?回覆|\\d+ ?(?:則|個)回覆)${COUNT}`],
  ['foot', `(?:(?:view|show|see|hide)(?: all| previous)?(?: \\d+)?(?: more| previous)? repl(?:y|ies)|\\d+ (?:more )?repl(?:y|ies))${COUNT}`],
  ['foot', '[\\d,.]+ ?[萬千]?(?: ?(?:個|人|次))?(?:說)?讚|[\\d,.]+ ?[km]? likes?'],
  ['foot', '回覆|回應|reply|說讚|讚|like|分享|share|轉發|轉貼|repost|傳送|send|檢舉|report'],
  ['time', `剛剛|剛才|just now|昨天${CLOCK}|yesterday${CLOCK}`],
  ['time', `(?:約 ?|about )?\\d+ ?${UNIT}(?: ?前| ago)?`],
  ['time', `(?:\\d{4} ?[年/-] ?)?\\d{1,2} ?[月/-] ?\\d{1,2} ?日?${CLOCK}`],
  ['time', `${MONTH} \\d{1,2}(?:, \\d{4})?${CLOCK}`],
  ['soft', '查看更多|顯示更多|展開更多|顯示較少|收起|(?:see|show|read) (?:more|less)'],
  ['badge', '查看翻譯|翻譯年糕|翻譯|查看原文|see translation|translate|see original'],
  ['badge', '作者|已驗證|認證帳號|追蹤中|追蹤|已編輯|頭號粉絲|管理員|版主|已置頂|置頂|由作者說讚|更多'],
  ['badge', 'author|verified|following|follow|edited|top fan|admin|moderator|pinned|liked by (?:the )?(?:author|creator)|more'],
];
const TOKEN_PATTERNS = TOKENS.map(([kind, source]) => [kind, new RegExp(`(?:${source})(?![A-Za-z0-9])`, 'iy')] as const);
const SEPARATOR = /[\s·•・|]+/y;

/** Whole lines that carry a name or a number the token list cannot spell out. */
const FOOT_LINE = [
  /^.{1,60}(?:已回覆|replied) ?[·•].*$/i,
  /^liked by .+$/i,
  /^[^@＠]{1,60} ?[和與及]其他 ?[\d,.]+ ?[萬千]? ?(?:人|個人|位用戶)(?:都?(?:說(?:這則)?讚|按(?:這則)?讚))?$/,
  /^.{1,60} and [\d,.]+[km]? others$/i,
];
/** 「王小明說這則讚」「Mary replied」. People write 「大家都說讚」 too, so where the line stands decides: see markNotices. */
const NOTICE_LINE = /^[^@＠]{1,80}(?:說(?:這則)?讚|已回覆| replied)$/i;
const BADGE_LINE = [/^(?:正在回覆|回覆給|replying to) .+$/i, /^(?:.*的大頭貼照?|(?:.+'s )?profile (?:picture|photo))$/i];

/** 「10 則留言」「3 次分享」, alone or in a row */
const STAT = '[\\d,.]+ ?[萬千km]? ?(?:(?:次|則|個|人)?(?:留言|分享|轉發|轉貼|引用|觀看|瀏覽|查看)|(?:comments?|shares?|reposts?|quotes?|views?|plays?))';

/** Menus and comment boxes. Only skipped where an account is expected, so a comment that says 「最新」 survives. */
const PAGE_LINE = new RegExp(
  `^(?:${[
    'instagram|facebook|threads|meta|reels|首頁|搜尋|探索|訊息|通知|建立|個人檔案|貼文|留言|讚好|為你推薦|熱門|最新|最近|登入|註冊|功能表|選單',
    'home|search|explore|messages|notifications|create|profile|post|posts|comments|for you|top|recent|log in|sign up|menu',
    // The sidebars, for pages where nothing but the words can tell them from a name.
    'also from meta|(?:更多|其他|同樣|也)?來自 ?meta(?: ?的.*)?|meta ai|ai studio|dashboard|suggested for you|see all|switch|切換|查看全部',
    '朋友|社團|影片|動態消息|動態回顧|我的珍藏|friends|groups|videos?|watch|marketplace|memories|saved|feeds|events|sponsored|贊助',
    '(?:查看|檢視|顯示)(?:更多|先前的?|之前的?|全部|所有|其他|另外).*留言|(?:view|see|show) (?:\\d+ )?(?:more|previous|all).*comments?|\\d+ ?(?:/|／|of) ?\\d+',
    `${STAT}(?:[ ·•]+${STAT})*`,
    '最相關|由新到舊|所有留言|most relevant|newest|all comments',
    '(?:撰寫|新增|發表)?(?:公開)?留言(?:…|\\.{3}|⋯)+|以.+的身分留言.*|回覆 ?.+(?:…|\\.{3}|⋯)+|(?:write|add) a (?:public )?(?:comment|reply).*|comment as .+|reply to .+',
    '原創音訊|original audio|發佈|發布',
  ].join('|')})$`,
  'i',
);
/** Everything below this on an Instagram or Threads post page is other posts and the site footer. */
const END_LINE = /^(?:更多來自.+的貼文|more posts from .+|相關串文|related threads|© ?\d{4} (?:instagram|threads).*)$/i;
/** The sort menu Facebook prints right above the comments. */
const SORT_LINE = /^(?:最相關|所有留言|由新到舊|most relevant|all comments)$/i;
/** Facebook's right-hand column. Short enough to be somebody's comment, so it only counts between comments. */
const SIDE_LINE = /^(?:贊助|聯絡人|群組對話|sponsored|contacts|group chats)$/i;
const REPLY_BUTTON = /^(?:.*(?:讚|likes?)[ ·•]+)?(?:回覆|回應|reply)$/i;

function tokenKinds(line: string): Set<LineKind> | null {
  const kinds = new Set<LineKind>();
  const seen = new Set<string>();
  let at = 0;
  while (at < line.length) {
    SEPARATOR.lastIndex = at;
    const gap = SEPARATOR.exec(line);
    if (gap) {
      at += gap[0].length;
      continue;
    }
    let matched = '';
    for (const [kind, pattern] of TOKEN_PATTERNS) {
      pattern.lastIndex = at;
      const found = pattern.exec(line);
      if (!found) continue;
      matched = found[0];
      kinds.add(kind);
      break;
    }
    // 「讚讚讚」 is somebody's comment; the page never repeats a button.
    if (!matched || seen.has(matched)) return null;
    seen.add(matched);
    at += matched.length;
  }
  return kinds.size > 0 ? kinds : null;
}

function kindOf(line: string): LineKind {
  if (/^\d[\d,.]*[kKmM萬千]?$/.test(line)) return 'number';
  const kinds = tokenKinds(line);
  if (kinds) return kinds.has('foot') ? 'foot' : kinds.has('time') ? 'time' : kinds.has('soft') ? 'soft' : 'badge';
  if (FOOT_LINE.some((pattern) => pattern.test(line))) return 'foot';
  if (BADGE_LINE.some((pattern) => pattern.test(line))) return 'badge';
  return 'content';
}

/* ---------- Accounts ---------- */

/** 「amy 聖誕快樂 @bob」, 「amy: hi」: an account and its comment on one line. */
function splitInline(text: string): Comment | null {
  const found = /^([@＠]?[A-Za-z0-9._-]{1,50})(\s*[:：]\s*|\s+)(\S.*)$/.exec(text);
  if (!found || !isHandle(found[1].replace(/^[@＠]/, '')) || found[3].startsWith('//')) return null;
  const colon = /[:：]/.test(found[2]);
  return colon || /[@＠]|[^\x00-\x7F]/.test(found[3]) ? { account: found[1], text: found[3] } : null;
}

const isHandle = (text: string): boolean => /^[A-Za-z0-9._-]{1,50}$/.test(text) && /[A-Za-z0-9]/.test(text);
/** A handle that is not just a number, which is more likely a like count or a guess. */
const isWordHandle = (text: string): boolean => isHandle(text) && /[A-Za-z_]/.test(text);
const isAtName = (text: string): boolean => /^[@＠] ?[\p{L}\p{N}._ -]{1,50}$/u.test(text) && /[\p{L}\p{N}]/u.test(text);
/** 「王小明」 or 「Mary Jones」 */
const isPersonName = (text: string): boolean =>
  /^\p{Script=Han}{2,4}$/u.test(text) || /^\p{Lu}[\p{L}'.-]*(?: \p{Lu}[\p{L}'.-]*){1,3}$/u.test(text);
/** 「聖誕快樂」「我要抽」: as short as a name, but what people write under a giveaway. */
const REMARK =
  /^(?:我(?!們)|想[要抽中]|好想|好棒|好可愛|祝(?:大家|福|你|妳|您)|恭喜|恭賀|謝謝|感謝|希望|請|抽|拜託|求|留言|參加|報名|支持|已(?:分享|追蹤|按讚|完成)|完成|merry |happy (?:new|birthday|holiday|xmas|christmas)|good luck|thank|count me)|(?:快樂|加油|中獎|抽獎|平安|謝謝|參加|按讚|說讚|已回覆|[嗎呢吧啊喔哦囉耶啦呀了])$|(.)\1\1/iu;
/** Where the page puts a name, any short text without sentence punctuation is one (Facebook shows display names). */
const isDisplayName = (text: string): boolean =>
  isHandle(text) || isAtName(text) || (text.length <= 50 && !/(?: .*){4}\.$/.test(text) && /[\p{L}\p{N}]/u.test(text) && !/[@＠#/:：，。！？!?；;…~～]/u.test(text));

/** A name on a line of its own, with no page around it: 「快樂手作工作室」 is one, a sentence or a remark is not. */
const isListName = (text: string): boolean =>
  isAtName(text) ||
  ((isPersonName(text) ||
    (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(text) && [...text].length <= 20 && !splitInline(text))) &&
    isDisplayName(text) &&
    !REMARK.test(text) &&
    !PAGE_LINE.test(text) &&
    kindOf(text) === 'content');

/* ---------- CSV ---------- */

/** RFC 4180: quoted fields may hold the delimiter, line breaks and doubled quotes. */
export function parseCsv(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const endRow = () => {
    row.push(field);
    if (row.some((cell) => cell.trim() !== '')) rows.push(row);
    row = [];
    field = '';
  };
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && field.trim() === '') {
      field = '';
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      endRow();
    } else field += char;
  }
  endRow();
  return rows;
}

const ACCOUNT_HEADER =
  /^[@＠]?(?:(?:ig|fb|threads|instagram|facebook) ?)?(?:user ?_?name|user|name|account|handle|(?:使用者|用戶|粉絲)?(?:帳號|名稱)|帳號名稱|用戶名|姓名)[:：]?$/i;
const TEXT_HEADER = /^(?:comments?|text|content|message|body|留言|留言內容|內容|回覆內容)$/i;

function fromTable(text: string): Comment[] | null {
  for (const delimiter of ['\t', ',']) {
    if (!text.includes(delimiter)) continue;
    const rows = parseCsv(text, delimiter).map((row) => row.map(cleanLine));
    if (rows.length === 0) continue;
    // Export tools often put an id or a date before the account; without a heading it is the first column.
    const account = rows[0].findIndex((name) => ACCOUNT_HEADER.test(name));
    if (account >= 0) {
      const body = rows.slice(1);
      if (body.length === 0) continue;
      const named = rows[0].findIndex((name, i) => i !== account && TEXT_HEADER.test(name));
      const column = named < 0 && rows[0].length === 2 ? 1 - account : named;
      return toComments(body, account, (row) => (rows[0].length === 1 ? row.slice(1).filter(Boolean).join(' ') : (row[column] ?? '')));
    }
    // Without a heading every row needs a second column, or an ordinary comment with a comma would look like CSV.
    if (rows.some((row) => row.length < 2)) continue;
    // 「amy, bob, cat」 is a list typed on one line, not one person's record.
    if (rows.length === 1 && rows[0].length > 2 && rows[0].every(isHandle)) return rows[0].map((name) => ({ account: name, text: '' }));
    const named = rows.filter((row) => isHandle(row[0]) || isAtName(row[0]) || (rows.length > 1 && isListName(row[0])));
    if (named.length * 3 < rows.length * 2) continue;
    return toComments(rows, 0, (row) => row.slice(1).filter(Boolean).join(' '));
  }
  return null;
}

function toComments(rows: string[][], column: number, textOf: (row: string[]) => string): Comment[] | null {
  const comments = rows
    // Our own CSV puts ' before a name that a spreadsheet would run as a formula.
    .map((row) => ({ account: cleanAccount((row[column] ?? '').replace(/^'(?=[=+\-@＝＋－＠])/, '')), text: textOf(row) }))
    .filter((comment) => comment.account !== '');
  return comments.length > 0 ? comments : null;
}

/* ---------- One account per line ---------- */

/** 「amy_chen」, 「bob.tw」: nobody writes only this as a comment. */
const isPlainlyHandle = (text: string): boolean => isWordHandle(text) && /[A-Za-z0-9]\.[A-Za-z0-9]|_/.test(text);

/**
 * Names and handles without a heading. An account and its comment on alternating lines can look the same, so this
 * needs a sign that every line is an account; without one the host is told, rather than given a wrong list.
 */
function isNameList(lines: string[]): boolean {
  const isMarked = (line: string) => isHandle(line) || isAtName(line);
  if (lines.length < 2 || !lines.every((line) => isMarked(line) || isListName(line))) return false;
  const oddOnes = lines.filter((_, i) => i % 2 === 0);

  if (lines.some(isMarked)) {
    const hasAt = (line: string) => /^[@＠]/.test(line);
    // Two accounts in a row, where the second is not the first one tagging a friend.
    const pairs = lines.filter((line, i) => i > 0 && isMarked(line) && isMarked(lines[i - 1]) && (!hasAt(line) || hasAt(lines[i - 1])));
    if (pairs.some((line) => isPlainlyHandle(cleanAccount(line)))) return true;
    // 「amy / yes / bob / 開心」 has a pair too, so the accounts must not take turns with the rest.
    const names = lines.filter((line) => !isMarked(line));
    const numbered = lines.filter(isMarked).every((line) => isPlainlyHandle(cleanAccount(line)) || /^[A-Za-z]+\d+$/.test(cleanAccount(line)));
    return pairs.length > 0 && !oddOnes.every(isMarked) && (numbered || names.every(isPersonName));
  }
  if (lines.length % 2 === 1) return true;
  // The same answer under several names, or a short name and a longer line taking turns.
  const answers = lines.filter((_, i) => i % 2 === 1);
  if (answers.some((line, i) => answers.indexOf(line) !== i && !oddOnes.includes(line))) return false;
  return !(oddOnes.every(isPersonName) && !answers.some(isPersonName));
}

function fromList(lines: string[], inBlocks: boolean): Comment[] | null {
  const numbered = /^\d{1,5} ?[.、)] ?(?=\D)/;
  const unnumber = (all: string[]) => (all.every((line) => numbered.test(line)) ? all.map((line) => line.replace(numbered, '')) : all);
  const accounts = (all: string[]) => all.map((line) => ({ account: cleanAccount(line), text: '' })).filter((one) => one.account !== '');

  // A heading says what the lines are, so none of them needs to look like an account.
  if (ACCOUNT_HEADER.test(lines[0]) && !lines.some((line) => REPLY_BUTTON.test(line) || kindOf(line) === 'time')) {
    const body = accounts(unnumber(lines.slice(1)));
    return body.some((one) => /[\p{L}\p{N}]/u.test(one.account)) ? body : null;
  }
  const body = unnumber(lines);
  // A button among the lines means a page with one-word comments, where every other line is not an account.
  if (body.some((line) => ['foot', 'soft'].includes(kindOf(line)))) return null;
  const handles = body.every((line) => isHandle(line) || isAtName(line)) && body.some((line) => !/^[\d.\-_]+$/.test(line));
  if (handles) return accounts(body);
  const ordered = body !== lines && body.every((line) => isHandle(line) || isListName(line));
  return ordered || (!inBlocks && isNameList(body)) ? accounts(body) : null;
}

/* ---------- 「amy 聖誕快樂 @bob」 on one line ---------- */

function fromInline(lines: { text: string; kind: LineKind }[]): Comment[] | null {
  const content = lines.filter((line) => line.kind === 'content');
  const hits = content.filter((line) => splitInline(line.text)).length;
  if (hits === 0 || hits * 5 < content.length * 4) return null;
  const convincing = content.length > 1 || lines.length > content.length || /[@＠]/.test(content[0].text.slice(1));
  if (!convincing) return null;
  const comments: Comment[] = [];
  for (const line of content) {
    const found = splitInline(line.text);
    if (found) comments.push({ account: cleanAccount(found.account), text: found.text });
    else if (isWordHandle(line.text)) comments.push({ account: line.text, text: '' });
    else if (comments.length > 0) comments[comments.length - 1].text += `\n${line.text}`;
  }
  return comments;
}

/* ---------- A copied page ---------- */

interface Line {
  text: string;
  kind: LineKind;
}

/** Buttons copied onto the end of a comment, and a time copied onto the end of an account, get their own line. */
function splitLine(line: string, pageHasTimes: boolean): string[] {
  const head = /^([@＠]?[A-Za-z0-9._-]{1,50}) (.+)$/.exec(line);
  if (head && isWordHandle(head[1].replace(/^[@＠]/, '')) && ['time', 'badge'].includes(kindOf(head[2])) && kindOf(line) === 'content') {
    return [head[1], head[2]];
  }
  const buttons = pageHasTimes ? '查看更多|顯示更多|See more|Show more' : '查看更多|顯示更多|See more|Show more|回覆|Reply';
  const tail = new RegExp(`^(.*[^\\s…⋯.])[\\s…⋯.]+(${buttons})$`).exec(line);
  return tail && kindOf(line) === 'content' ? [...splitLine(tail[1], pageHasTimes), tail[2]] : [line];
}

/** A notice about likes or replies stands below a comment's buttons, never between an account and its reply button. */
function markNotices(lines: Line[]): Line[] {
  let above: LineKind = 'foot';
  return lines.map((line, i) => {
    const below = lines[i + 1]?.text ?? '';
    const isNotice = line.kind === 'content' && above === 'foot' && NOTICE_LINE.test(line.text) && !REPLY_BUTTON.test(below) && !splitInline(below);
    const kind = isNotice ? 'foot' : line.kind;
    if (kind !== 'badge') above = kind;
    return { ...line, kind };
  });
}

function fromPage(page: Line[]): Comment[] | null {
  // Above the sort menu is the post itself, its counts and the site's menus.
  const sort = page.findIndex((line) => SORT_LINE.test(line.text));
  const lines = sort >= 0 && !page.slice(0, sort).some((line) => REPLY_BUTTON.test(line.text)) ? page.slice(sort + 1) : page;
  const hasTimes = lines.some((line) => line.kind === 'time');
  const hasFeet = lines.some((line) => line.kind === 'foot' || line.kind === 'time' || line.kind === 'soft');
  const firstContent = lines.find((line) => line.kind === 'content' && !PAGE_LINE.test(line.text));
  const atStyle = !!firstContent && isAtName(firstContent.text);
  const seek = (i: number, step: 1 | -1) => {
    let at = i + step;
    while (lines[at]?.kind === 'badge' || (step < 0 && lines[at]?.kind === 'soft')) at += step;
    return at;
  };
  const nextOf = (i: number): Line | undefined => lines[seek(i, 1)];
  const isText = (line?: Line) => line?.kind === 'content' || line?.kind === 'number';
  const looksLikeAccount = (text: string) => isWordHandle(text) || (atStyle && isAtName(text));

  // Instagram and Threads print the time right after the account; Facebook prints it after the comment, next to 讚 and 回覆.
  let handlesFirst = 0;
  let namesFirst = 0;
  let after = 0;
  lines.forEach((line, i) => {
    if (line.kind !== 'time' && !(line.kind === 'foot' && tokenKinds(line.text)?.has('time'))) return;
    const above = seek(i, -1);
    // A lone line above says nothing: it may be a sticker comment, which has a name and no text.
    const alone = !isText(lines[seek(above, -1)]);
    if (line.kind === 'time' && isText(nextOf(i))) {
      if (lines[above] && looksLikeAccount(lines[above].text)) handlesFirst++;
      else if (isText(lines[above]) && alone && isDisplayName(lines[above].text)) namesFirst++;
    } else if (!nextOf(i) && lines[above] && looksLikeAccount(lines[above].text)) {
      // The paste ends here: either somebody's picture or a comment cut off before its buttons, so no vote.
    } else if (isText(lines[above]) && !alone) after++;
  });
  const timeFirst = handlesFirst + namesFirst > after;
  const isTimedName = handlesFirst >= namesFirst ? (text: string) => looksLikeAccount(text) || (isHandle(text) && text.length >= 5) : isDisplayName;

  /** With the time after the account, that time is what makes a line an account. Anything else between comments is the page's. */
  const opensTimed = (i: number, ended: boolean): boolean => {
    if (!isTimedName(lines[i].text)) return false;
    if (nextOf(i)?.kind === 'time') return true;
    if (!ended) return false;
    // Somebody whose time was not copied still has a reply button before the next time.
    const end = lines.findIndex((line, j) => j > i && (line.kind === 'time' || REPLY_BUTTON.test(line.text)));
    return end >= 0 && lines[end].kind === 'foot';
  };

  /**
   * The same while the comment above is still empty: a picture or a GIF leaves no text, and Threads no button either.
   * 「hello / 3 days / Reply」 can also be what that person wrote, as their own reply button has not come by yet.
   */
  const opensAfterEmpty = (i: number): boolean => {
    const { text } = lines[i];
    if (isPlainlyHandle(cleanAccount(text))) return true;
    let end = seek(seek(i, 1), 1);
    while (lines[end]?.kind === 'foot' && !REPLY_BUTTON.test(lines[end].text)) end = seek(end, 1);
    return !(lines[end] && REPLY_BUTTON.test(lines[end].text)) && !REMARK.test(text);
  };

  // Without that, a page where all the names are handles still gives away a line that sits on top of one.
  const isStray = (i: number) => {
    const next = seek(i, 1);
    return !looksLikeAccount(lines[i].text) && !isPersonName(lines[i].text) && !!lines[next] && isWordHandle(lines[next].text) && isText(nextOf(next));
  };
  const openers = lines.flatMap((line, i) =>
    line.kind === 'content' && !PAGE_LINE.test(line.text) && !isText(lines[seek(i, -1)]) ? [i] : [],
  );
  const strays = new Set(openers.filter(isStray));
  const handlesOnly =
    strays.size * 2 <= openers.length && openers.every((i) => looksLikeAccount(lines[i].text) || strays.has(i));

  const comments: { account: string; text: string[]; time: string }[] = [];
  let expecting = true;
  /** The reply button came by, so nothing more belongs to this comment. */
  let closed = false;
  let sureAccounts = 0;

  const start = (account: string) => {
    comments.push({ account: cleanAccount(account), text: [], time: '' });
    expecting = false;
    closed = false;
    if (looksLikeAccount(account)) sureAccounts++;
  };

  for (let i = 0; i < lines.length; i++) {
    const { text, kind } = lines[i];
    const current = comments[comments.length - 1];
    if (END_LINE.test(text) || (current && expecting && SIDE_LINE.test(text))) break;
    if (kind === 'foot' && /回覆|回應|repl/i.test(text)) closed = true;

    if (!current || expecting) {
      if (kind === 'badge' || kind === 'foot' || kind === 'soft' || PAGE_LINE.test(text)) continue;
      if (timeFirst) {
        if (kind !== 'time' && opensTimed(i, !current || closed)) start(text);
        else if (!closed) current?.text.push(text);
        continue;
      }
      if (kind === 'time' || (kind === 'number' && text.length < 5)) continue;
      if (handlesOnly && strays.has(i)) continue;
      if (NOTICE_LINE.test(text) && !REPLY_BUTTON.test(lines[i + 1]?.text ?? '')) continue;
      // With no buttons or times to go by, only something shaped like a handle can be an account.
      if (hasFeet ? isDisplayName(text) : looksLikeAccount(text)) start(text);
      else current?.text.push(text);
      continue;
    }

    const empty = current.text.length === 0;
    if (kind === 'badge') continue;
    if (kind === 'time') {
      // The page's own time comes first here, so any other is part of the comment.
      if (timeFirst && current.time) current.text.push(text);
      else if (!empty) expecting = true;
      // 「3 天」 can be somebody's guess: a second time in a row means the first was not the page's.
      else if (current.time) current.text.push(current.time, text);
      else current.time = text;
    } else if (kind === 'foot') {
      const answer = /^(?:讚|like)$/i.test(text) && empty && (timeFirst ? current.time !== '' : lines[i - 1]?.kind === 'content' && hasTimes);
      if (answer) current.text.push(text);
      else expecting = true;
    } else if (kind === 'soft') {
      if (!empty && !hasTimes) expecting = true;
    } else {
      const next = nextOf(i);
      const opensComment = timeFirst ? next?.kind === 'time' && isTimedName(text) : !hasTimes && looksLikeAccount(text) && isText(next);
      if (kind === 'content' && opensComment && (!empty || (current.time !== '' && opensAfterEmpty(i)))) {
        // Like and reply counts under a Threads post, which has no other end mark.
        while (timeFirst && current.text.length > 1 && kindOf(current.text[current.text.length - 1]) === 'number') current.text.pop();
        start(text);
      } else if (!empty || accountKey(text) !== accountKey(current.account)) current.text.push(text);
    }
  }

  const texts = comments.some((comment) => comment.text.length > 0);
  if (comments.length === 0 || (sureAccounts === 0 && !(hasFeet && texts))) return null;
  if (!hasFeet) {
    // Nothing but line breaks to go by: the texts have to read like comments, not like more names.
    const written = comments.filter(({ text }) => text.some((line) => !isDisplayName(line) || REMARK.test(line)));
    if (written.length * 2 <= comments.length || comments.some(({ text }) => text.some(isPlainlyHandle))) return null;
  }
  return comments.map(({ account, text }) => ({ account, text: text.join('\n') }));
}

/** Reads a paste. Null when nothing in it can be trusted to be an account. */
export function parseComments(input: string): Comment[] | null {
  const raw = input.replace(/\r\n?/g, '\n').replace(INVISIBLE, '');
  const plain = raw.split('\n').map(cleanLine);
  // Pages put the dot between a name and a time on a line of its own.
  const filled = plain.filter((line) => line && !/^[·•・|]+$/.test(line));
  if (filled.length === 0) return null;

  const table = /[,\t]/.test(raw) ? fromTable(raw) : null;
  if (table) return table;
  const blocks = plain.join('\n').split(/\n{2,}/).map((block) => block.split('\n').filter(Boolean)).filter((block) => block.length > 0);
  const inBlocks = blocks.length > 1 && blocks.every((block) => block.length > 1);
  const list = fromList(filled, inBlocks);
  if (list) return list;

  const hasTimes = filled.some((line) => kindOf(line) === 'time');
  const split = (lines: string[]): Line[] =>
    markNotices(lines.flatMap((line) => splitLine(line, hasTimes)).map((text) => ({ text, kind: kindOf(text) })));
  const lines = split(filled);
  const inline = fromInline(lines);
  if (inline) return inline;

  // Comments separated by blank lines only: the gaps say where each one ends.
  if (inBlocks && lines.every((line) => line.kind === 'content' || line.kind === 'number') && blocks.every(([name]) => isDisplayName(name))) {
    if (blocks.some(([, ...text]) => text.some(isPlainlyHandle))) return null;
    return blocks.map(([account, ...text]) => ({ account: cleanAccount(account), text: text.join('\n') }));
  }
  return fromPage(lines);
}
