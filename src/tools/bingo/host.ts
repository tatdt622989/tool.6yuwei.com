// The host's side of the live game. The caller in Tool.astro stays the stage; this file tells it what to show, and
// sends what the host presses to the server. Everything on screen comes from the server's last message, so a reload,
// a second window or a restarted computer picks up the same game.
import type { Locale } from '../../i18n/locales';
import { plural, t } from '../../i18n/format';
import { track } from '../../lib/analytics';
import { $, copyText, flashButton, loadPref, loadTabState, savePref, saveTabState } from '../../lib/client';
import { formatInteger } from '../../lib/format';
import { LETTERED_MAX, type Card } from './logic';
import { FULL_CARD, fullCode, isStale, LiveError, MAX_LIVE_CARDS, openLine, playUrl, post, readCode, shortAddress, toRows, type Board, type Win } from './live';
import type { LiveClient } from './live-i18n';
import type { ThemeId } from './themes';
import { FROM_CARD } from './phone';

export interface Stage {
  /** The topic picked above the stage, for a new game. */
  topic: () => ThemeId | null;
  /** The topic of the live game that is about to take the stage. */
  use: (theme: ThemeId | null) => void;
  /** The live game takes the stage with these calls, or gives it back (null). */
  show: (drawn: number[] | null) => void;
  /** Rolls the ball, then shows the newest call. */
  reveal: (drawn: number[]) => Promise<void>;
  /** Redraws buttons that depend on the live game. */
  sync: () => void;
  party: () => void;
  tick: () => void;
  cardEl: (card: Card, id: number, called: Set<number>) => HTMLElement;
  print: (cards: { id: number; card: Card }[]) => void;
}
export interface Host {
  readonly on: boolean;
  readonly canDraw: boolean;
  readonly canUndo: boolean;
  draw: () => void;
  undo: () => void;
}
interface Session {
  code: string;
  key: string;
  at: number;
  theme?: ThemeId | null;
}
interface Checked {
  id: number;
  card: number[];
  paper: boolean;
  ball: number;
  won: boolean;
  /** The host took this card's prize back. */
  out: boolean;
}

/** Keys of the games this browser hosts, newest first. One tab must not lose the game of another. */
const SESSIONS = 'bingo:hosts';
const HOSTED = 'bingo:hosted';
const KEEP_SESSIONS = 10;
const WEEK = 7 * 24 * 3600_000;
const WIN_MS = 4500;
const PICK_MS = 1700;
const CONFIRM_MS = 4000;
/** Longer when there is something to read before the second press. */
const READ_MS = 12_000;
const MANY = 8;

function readSessions(): Session[] {
  const list = loadPref<Session[]>(SESSIONS, []);
  return Array.isArray(list) ? list.filter((one) => one && typeof one.code === 'string' && typeof one.key === 'string' && Date.now() - one.at < WEEK) : [];
}
const saveSessions = (change: (list: Session[]) => Session[]) => savePref(SESSIONS, change(readSessions()).slice(0, KEEP_SESSIONS));

export function setupHost(root: HTMLElement, resume: string | null, s: LiveClient, locale: Locale, calm: () => boolean, stage: Stage): Host {
  const n = (value: number) => formatInteger(value, locale);
  const stageEl = $('#bg-stage', root);
  const start = $('#bl-start', root);
  const setup = $<HTMLFormElement>('#bl-setup', root);
  const openBtn = $<HTMLButtonElement>('#bl-open', root);
  const goBtn = $<HTMLButtonElement>('#bl-go', root);
  const codeForm = $<HTMLFormElement>('#bl-code-form', root);
  const joinBtn = $<HTMLButtonElement>('#bl-join', root);
  const codeInput = $<HTMLInputElement>('#bl-code-input', root);
  const error = $('#bl-error', root);
  const resumeBox = $('#bl-resume', root);
  const lobby = $('#bl-lobby', root);
  const qr = $('#bl-qr', root);
  const begin = $<HTMLButtonElement>('#bl-begin', root);
  const letIn = $<HTMLButtonElement>('#bl-letin', root);
  const live = $('#bl-live', root);
  const winsEl = $('#bl-wins', root);
  const toast = $('#bl-toast', root);
  const over = $('#bl-over', root);
  const panel = $('#bl-panel', root);
  const list = $('#bl-list', root);
  const tidy = $<HTMLButtonElement>('#bl-tidy', root);
  const offNote = $('#bl-off', root);

  let session: Session | null = null;
  let line: { close: () => void } | null = null;
  /** What the stage shows, and the server's newest message while an animation is still running. */
  let board: Board | null = null;
  let next: Board | null = null;
  /** The newest message taken in, shown or still being animated. */
  let shown: Board | null = null;
  let moving = false;
  let sending = false;
  let offline = false;
  let fresh: Win[] = [];
  let freshTimer: number | undefined;
  let closedOver = '';
  let overKey = '';
  let listKey = '';
  let toastTimer: number | undefined;

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  const button = (text: string, press: (self: HTMLButtonElement) => void, className = 'btn') => {
    const node = make('button', className, text);
    node.type = 'button';
    node.addEventListener('click', () => press(node));
    return node;
  };
  /** Two presses, no dialog: a dialog would leave full screen. */
  const twice = (node: HTMLButtonElement, confirm: string, act: () => void, cancel?: HTMLButtonElement, note?: HTMLElement) => {
    let label = '';
    let timer: number | undefined;
    const calmDown = () => {
      window.clearTimeout(timer);
      timer = undefined;
      node.textContent = label;
      node.classList.remove('bg-danger');
      if (cancel) cancel.hidden = true;
      if (note) note.hidden = true;
    };
    node.addEventListener('click', () => {
      if (timer !== undefined) {
        calmDown();
        act();
        return;
      }
      label = node.textContent ?? '';
      node.textContent = confirm;
      node.classList.add('bg-danger');
      if (cancel) cancel.hidden = false;
      if (note) note.hidden = false;
      timer = window.setTimeout(calmDown, note ? READ_MS : CONFIRM_MS);
    });
    const stop = () => timer !== undefined && calmDown();
    cancel?.addEventListener('click', stop);
    return stop;
  };
  const calmTidy = twice(tidy, s.tidyConfirm, () => void send({ do: 'tidy' }), undefined, offNote);
  const cardName = (card: { id: number; paper?: boolean }) => t(card.paper ? s.paperCard : s.card, { id: n(card.id) });

  function say(text: string, ms = 5000) {
    window.clearTimeout(toastTimer);
    toast.textContent = text;
    toast.hidden = !text;
    if (text && ms) toastTimer = window.setTimeout(showOffline, ms);
  }
  function showOffline() {
    toast.textContent = offline ? s.offline : '';
    toast.hidden = !offline;
  }
  function fail(text: string) {
    error.textContent = text;
    error.hidden = !text;
  }

  /* ---------- Talking to the server ---------- */

  async function send<T extends object = { ok: boolean }>(body: object): Promise<T | null> {
    // One press at a time: a second click before the answer must not count twice.
    if (!session || sending) return null;
    sending = true;
    sync();
    try {
      const { code } = session;
      const got = await post<T & { board?: Board }>(`/bingo/${code}`, { k: session.key, ...body });
      // The answer already holds the new board. Without this the big screen would stand still while its line is dead.
      if (got.board && session?.code === code) follow(got.board);
      return got;
    } catch (problem) {
      if (problem instanceof LiveError && problem.status === 404) leave(s.ended);
      else say(s.errorAct);
      return null;
    } finally {
      sending = false;
      sync();
    }
  }

  function follow(message: Board) {
    if (isStale(message, shown)) return;
    next = shown = message;
    void advance();
  }

  async function open() {
    const lines = Number(setup.querySelector<HTMLInputElement>('input[name="bl-lines"]:checked')?.value ?? 1);
    const prizes = Number($<HTMLInputElement>('#bl-prizes', root).value);
    const label = goBtn.textContent ?? '';
    goBtn.disabled = true;
    goBtn.textContent = s.opening;
    fail('');
    try {
      const from = loadTabState(FROM_CARD) ? 'card' : undefined;
      const again = loadPref(HOSTED, false);
      // Before the wait: the picker stays open while the server answers.
      const theme = stage.topic();
      const made = await post<{ code: string; key: string }>('/bingo', { lines, prizes, from, again });
      saveTabState(FROM_CARD, null);
      savePref(HOSTED, true);
      track('bingo_live', { method: 'open' });
      enter({ ...made, theme, at: Date.now() });
    } catch (problem) {
      fail(problem instanceof LiveError && problem.status === 429 ? s.errorBusy : s.errorOpen);
    } finally {
      goBtn.disabled = false;
      goBtn.textContent = label;
    }
  }

  function enter(to: Session) {
    session = to;
    saveSessions((list) => [{ ...to, at: Date.now() }, ...list.filter((one) => one.code !== to.code)]);
    history.replaceState(null, '', `${location.pathname}#host=${fullCode(to.code, to.theme)}`);
    // No ads on a page that is being projected, not even around the stage.
    document.documentElement.classList.add('ads-off');
    root.dataset.live = '1';
    start.hidden = true;
    panel.hidden = false;
    fail('');
    listKey = overKey = closedOver = '';
    $('#bl-site', root).textContent = shortAddress(location.href);
    $('#bl-code', root).textContent = fullCode(to.code, to.theme);
    stage.use(to.theme ?? null);
    stage.show([]);
    stageEl.dataset.live = 'play';
    void showQr();
    line = openLine<Board, { t: string; board: Board }>({
      // A pass for one connection, so the key never appears in an address. Also tells a deleted game from a lost connection.
      before: () => post<{ t: string; board: Board }>(`/bingo/${to.code}`, { k: to.key, do: 'watch' }),
      ready: (got) => follow(got.board),
      path: ({ t: pass }) => `/bingo/${to.code}/live?t=${pass}`,
      data: follow,
      up(connected) {
        if (offline === !connected) return;
        offline = !connected;
        showOffline();
        sync();
      },
      end: () => leave(s.ended),
    });
    stageEl.scrollIntoView({ block: 'nearest' });
  }

  function leave(why = '') {
    const gone = session?.code;
    line?.close();
    line = session = board = next = shown = null;
    fresh = [];
    offline = false;
    window.clearTimeout(freshTimer);
    say('');
    saveSessions((list) => list.filter((one) => one.code !== gone));
    history.replaceState(null, '', location.pathname);
    delete root.dataset.live;
    delete stageEl.dataset.live;
    lobby.hidden = live.hidden = over.hidden = panel.hidden = letIn.hidden = true;
    start.hidden = false;
    setup.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    stage.show(null);
    fail(why);
    renderResume();
  }

  async function showQr() {
    const code = session?.code;
    if (!code) return;
    qr.classList.remove('has-code');
    qr.replaceChildren();
    try {
      const loaded = (await import('qrcode')) as unknown as { default?: typeof import('qrcode') } & typeof import('qrcode');
      // Margin 4 is the quiet zone the standard asks for; phones read it from across a room.
      const svg = await (loaded.default ?? loaded).toString(playUrl(location.href, code, session?.theme), { type: 'svg', margin: 4, errorCorrectionLevel: 'M' });
      if (session?.code !== code) return;
      qr.innerHTML = svg;
      qr.classList.add('has-code');
    } catch {
      if (session?.code === code) qr.replaceChildren(make('span', '', s.errorQr), button(s.retry, () => void showQr(), 'btn small'));
    }
  }

  /* ---------- The stage follows the server ---------- */

  async function advance() {
    if (moving) return;
    moving = true;
    while (next) {
      const to: Board = next;
      next = null;
      const was: Board | null = board;
      const same = was !== null && was.r === to.r;
      if (same && to.drawn.length === was.drawn.length + 1) {
        endWin();
        renderOver();
        sync();
        await stage.reveal(to.drawn);
      } else {
        if (same && was.tie.length && !to.tie.length) await spin(was, to);
        stage.show(to.drawn);
      }
      if (!session) break;
      board = to;
      const won = same ? to.wins.filter((win) => !was.wins.some((old) => old.id === win.id)) : [];
      if (won.length) celebrate(won);
      else if (!same) endWin();
      render();
    }
    moving = false;
    if (session) render();
  }

  /** Lights run over the cards that finished together and stop on the winners the server picked. */
  async function spin(was: Board, to: Board) {
    const winners = new Set(to.wins.filter((win) => win.lot).map((win) => win.id));
    const chips = Array.from(over.querySelectorAll<HTMLElement>('.bl-cards [data-id]'));
    if (!winners.size || !chips.length || to.wins.length === was.wins.length) return;
    over.querySelector('.row')?.remove();
    const light = (ids: Set<number>) => {
      for (const chip of chips) chip.classList.toggle('is-lit', ids.has(Number(chip.dataset.id)));
    };
    if (!calm()) {
      const end = performance.now() + PICK_MS;
      let at = 0;
      for (let gap = 60; performance.now() < end; gap *= 1.13) {
        light(new Set([Number(chips[at++ % chips.length].dataset.id)]));
        stage.tick();
        await new Promise((done) => window.setTimeout(done, gap));
      }
    }
    light(winners);
    await new Promise((done) => window.setTimeout(done, 500));
  }

  function celebrate(won: Win[]) {
    fresh = won;
    window.clearTimeout(freshTimer);
    freshTimer = window.setTimeout(() => {
      endWin();
      renderOver();
    }, WIN_MS);
    stage.party();
  }
  function endWin() {
    fresh = [];
    window.clearTimeout(freshTimer);
  }

  over.addEventListener('click', () => {
    if (over.dataset.kind !== 'win') return;
    endWin();
    renderOver();
  });

  const inLobby = () => board !== null && board.open;
  const isDone = () => board !== null && board.drawn.length > 0 && !board.tie.length && (board.left === 0 || board.drawn.length >= LETTERED_MAX);

  function sync() {
    const ready = board !== null && !moving && !sending && !offline;
    begin.disabled = !ready;
    letIn.disabled = !ready;
    stage.sync();
  }

  function render() {
    if (!board) return;
    const b = board;
    const open = inLobby();
    stageEl.dataset.live = open ? 'lobby' : 'play';
    lobby.hidden = !open;
    live.hidden = open;
    letIn.hidden = open || b.drawn.length === 0;
    letIn.textContent = b.wait > 0 ? `${s.letIn} (${n(b.wait)})` : s.letIn;
    letIn.title = b.wait > 0 ? plural(locale, b.wait, s.waiting) : '';
    begin.textContent = b.drawn.length ? s.resumeDraw : s.begin;

    const rule = t(s.rule, { lines: b.lines === FULL_CARD ? s.fullRule : plural(locale, b.lines, s.linesRule), prizes: plural(locale, b.prizes, s.prizesRule) });
    $('#bl-rule', root).textContent = rule;
    $('#bl-count', root).textContent = $('#bl-on', root).textContent = n(b.on + b.paper);
    $('#bl-near', root).textContent = n(b.near);
    $('#bl-left', root).textContent = n(b.left);
    winsEl.replaceChildren(...[...b.wins].reverse().map((win) => make('span', 'bl-win', cardName(win))));

    $('#bl-prize-count', root).textContent = n(b.prizes);
    $<HTMLButtonElement>('#bl-less', root).disabled = b.tie.length > 0 || b.prizes <= Math.max(1, b.wins.length);
    const paperNote = $('#bl-paper-note', root);
    paperNote.hidden = b.paper === 0;
    paperNote.textContent = plural(locale, b.paper, s.paperReady);
    tidy.hidden = b.off === 0;
    // Not while it asks for the second press.
    if (!b.off) calmTidy();
    if (offNote.hidden) tidy.textContent = t(s.tidy, { n: n(b.off) });
    $<HTMLButtonElement>('#bl-paper-make', root).disabled = b.drawn.length > 0;
    $('#bl-paper-again', root).hidden = b.paper === 0;
    renderList();
    renderOver();
    sync();
  }

  function renderList() {
    const b = board!;
    const key = JSON.stringify([b.r, b.wins]);
    if (key === listKey) return;
    listKey = key;
    list.replaceChildren(
      ...(b.wins.length
        ? b.wins.map((win) => {
            const row = make('li');
            row.append(make('span', '', t(win.lot ? s.winRowLot : s.winRow, { card: cardName(win), n: n(win.ball) })));
            if (!win.paper) {
              row.append(
                button(
                  s.flash,
                  async (self) => {
                    const got = await send<{ ok: boolean; live: boolean }>({ do: 'call', id: win.id });
                    if (got) flashButton(self, got.live ? s.flashed : s.flashOff, 2500);
                  },
                  'btn small',
                ),
              );
            }
            const drop = button(s.drop, () => {}, 'btn small ghost');
            twice(drop, s.dropConfirm, () => void send({ do: 'drop', id: win.id }));
            row.append(drop);
            return row;
          })
        : [make('li', '', s.noWinners)]),
    );
  }

  function renderOver() {
    const b = board;
    if (!b) return;
    const done = isDone();
    const key = `${b.r}:${b.drawn.length}:${b.wins.map((win) => win.id).join()}:${b.prizes}`;
    const kind = b.tie.length ? 'tie' : fresh.length ? 'win' : done && closedOver !== key ? 'over' : '';
    const full = `${kind}:${key}:${b.tie.length}`;
    if (full === overKey) return;
    overKey = full;
    over.hidden = !kind;
    over.dataset.kind = kind;
    if (!kind) return;

    const cards = kind === 'tie' ? b.tie : kind === 'win' ? fresh : b.wins;
    const chips = make('div', `bl-cards${cards.length > MANY ? ' is-many' : ''}`);
    for (const card of cards) {
      const chip = make('span', '', cardName(card));
      chip.dataset.id = String(card.id);
      chips.append(chip);
    }
    const actions = make('div', 'row');
    if (kind === 'tie') {
      over.replaceChildren(make('h2', '', plural(locale, b.tie.length, s.tie)), make('p', '', plural(locale, b.left, s.tieLeft)), chips, actions);
      actions.append(
        button(s.pick, () => void send({ do: 'pick' }), 'btn primary'),
        button(s.giveAll, () => void send({ do: 'all' })),
      );
    } else if (kind === 'win') {
      over.replaceChildren(make('h2', '', plural(locale, fresh.length, s.win)), chips, make('p', '', t(s.winBall, { n: n(fresh[0].ball) })));
    } else {
      over.replaceChildren(make('h2', '', b.left === 0 ? plural(locale, b.prizes, s.over) : s.overOut), chips, actions);
      actions.append(
        button(s.next, () => void send({ do: 'next', n: b.r }), 'btn primary'),
        ...(b.left === 0 && b.drawn.length < LETTERED_MAX ? [button(s.addPrize, () => void send({ do: 'rules', prizes: b.prizes + 1 }))] : []),
        button(
          s.close,
          () => {
            closedOver = key;
            renderOver();
          },
          'btn ghost',
        ),
      );
      track('bingo_live', { method: 'finish' });
    }
  }

  /* ---------- What the host presses ---------- */

  const canDraw = () => session !== null && board !== null && !inLobby() && !moving && !sending && !offline && !board.tie.length && board.left > 0 && board.drawn.length < LETTERED_MAX;

  begin.addEventListener('click', () => {
    if (!board) return;
    if (board.drawn.length) {
      void send({ do: 'open', on: false });
      return;
    }
    track('bingo_live', { method: 'begin' });
    void send({ do: 'draw', n: 0 });
  });
  letIn.addEventListener('click', () => void send({ do: 'open', on: true }));
  $('#bl-more', root).addEventListener('click', () => board && void send({ do: 'rules', prizes: board.prizes + 1 }));
  $('#bl-less', root).addEventListener('click', () => board && void send({ do: 'rules', prizes: board.prizes - 1 }));
  const copyBtn = $<HTMLButtonElement>('#bl-copy', root);
  copyBtn.addEventListener('click', async () => {
    if (session && (await copyText(playUrl(location.href, session.code, session.theme), { track: false }))) flashButton(copyBtn);
  });
  twice(
    $<HTMLButtonElement>('#bl-end', root),
    s.endConfirm,
    async () => {
      const got = await send({ do: 'end' });
      if (got) leave();
    },
    $<HTMLButtonElement>('#bl-end-cancel', root),
  );

  async function printPaper() {
    const got = await send<{ papers: { id: number; card: number[] }[] }>({ do: 'papers' });
    if (got?.papers.length) stage.print(got.papers.map((paper) => ({ id: paper.id, card: toRows(paper.card) })));
  }
  $<HTMLFormElement>('#bl-paper-form', root).addEventListener('submit', async (event) => {
    event.preventDefault();
    const count = Math.floor(Number($<HTMLInputElement>('#bl-paper-count', root).value));
    if (!board || count < 1) return;
    if (count + board.on + board.wait + board.paper > MAX_LIVE_CARDS) {
      say(s.paperFull);
      return;
    }
    const got = await send({ do: 'paper', n: count });
    if (got?.ok) await printPaper();
  });
  $('#bl-paper-again', root).addEventListener('click', () => void printPaper());

  const checkNote = $('#bl-check-note', root);
  const checkCard = $('#bl-check-card', root);
  const claim = $<HTMLButtonElement>('#bl-claim', root);
  let checkedId = 0;
  async function check(id: number) {
    const got = await send<{ card: Checked | null }>({ do: 'check', id });
    if (!got) return;
    const { card } = got;
    checkedId = card?.id ?? 0;
    checkNote.hidden = false;
    checkNote.className = card?.ball ? 'notice ok' : 'notice';
    checkNote.textContent = card ? t(card.won ? s.checkWon : card.ball ? s.checkDone : s.checkNot, { card: cardName(card), n: n(card.ball) }) : s.checkMissing;
    claim.hidden = !(card?.ball && !card.won && (card.paper || card.out) && !board?.tie.some((one) => one.id === card.id));
    claim.textContent = !board?.left ? s.claimMore : card?.out ? s.giveBack : s.claim;
    checkCard.hidden = !card;
    checkCard.replaceChildren(...(card ? [stage.cardEl(toRows(card.card), card.id, new Set(board?.drawn ?? []))] : []));
  }
  $<HTMLFormElement>('#bl-check-form', root).addEventListener('submit', (event) => {
    event.preventDefault();
    void check(Math.floor(Number($<HTMLInputElement>('#bl-check-id', root).value)));
  });
  claim.addEventListener('click', async () => {
    const id = checkedId;
    const got = await send<{ ok: boolean; board: Board }>({ do: 'claim', id });
    // The prizes were gone: add one, and the server gives it to the card that finished first.
    if (got?.ok && got.board.left === 0 && !got.board.wins.some((win) => win.id === id)) await send({ do: 'rules', prizes: got.board.prizes + 1 });
    if (got) await check(id);
  });

  /* ---------- Before a game ---------- */

  const toggle = (form: HTMLFormElement, by: HTMLButtonElement, on = form.hidden) => {
    form.hidden = !on;
    by.setAttribute('aria-expanded', String(on));
    fail('');
  };
  openBtn.addEventListener('click', () => {
    toggle(codeForm, joinBtn, false);
    toggle(setup, openBtn);
  });
  joinBtn.addEventListener('click', () => {
    toggle(setup, openBtn, false);
    toggle(codeForm, joinBtn);
    if (!codeForm.hidden) codeInput.focus();
  });
  setup.addEventListener('submit', (event) => {
    event.preventDefault();
    void open();
  });
  codeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const game = readCode(codeInput.value);
    if (!game) {
      fail(s.badCode);
      return;
    }
    // A fresh load, so the waiting screen opens without ads.
    history.replaceState(null, '', `${location.pathname}#play=${fullCode(game.code, game.theme)}`);
    location.reload();
  });

  function renderResume() {
    const open = readSessions();
    resumeBox.hidden = !open.length;
    resumeBox.replaceChildren(
      ...open.map((one) => {
        const row = make('div', 'notice bl-resume');
        row.append(make('span', '', t(s.resumeText, { code: fullCode(one.code, one.theme) })), button(resumeBox.dataset.go ?? '', () => enter(one), 'btn small'));
        return row;
      }),
    );
  }
  const same = resume ? readSessions().find((one) => one.code === resume) : undefined;
  if (same) enter(same);
  else {
    if (resume) history.replaceState(null, '', location.pathname);
    renderResume();
    if (loadTabState(FROM_CARD)) toggle(setup, openBtn, true);
  }

  return {
    get on() {
      return session !== null;
    },
    get canDraw() {
      return canDraw();
    },
    get canUndo() {
      return session !== null && board !== null && !moving && !sending && !offline && board.undo;
    },
    draw() {
      if (canDraw()) void send({ do: 'draw', n: board!.drawn.length });
    },
    undo() {
      if (board) void send({ do: 'undo', n: board.drawn.length });
    },
  };
}
