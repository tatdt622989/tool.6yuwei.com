// A guest's phone in the live game. The server holds the card and decides who won; the phone only shows it and keeps
// which numbers the player has tapped.
import type { Locale } from '../../i18n/locales';
import { plural, t } from '../../i18n/format';
import { track } from '../../lib/analytics';
import { $, loadPref, savePref, saveTabState } from '../../lib/client';
import { formatInteger } from '../../lib/format';
import { keepScreenOn } from '../../lib/wake-lock';
import { confetti } from '../birthday-candles/confetti';
import { FREE, LETTERED_MAX, columnLetter } from './logic';
import { FULL_CARD, lineCells, liveLabel, makeToken, openLine, phoneState, post, untapped, type PhoneState, type PhoneView } from './live';
import type { LiveClient } from './live-i18n';
import { fillSquare, itemLabel, themeIcon, themeItem, type ThemeId } from './themes';

interface Seat {
  code: string;
  /** This phone's secret name in that game. */
  m: string;
  r: number;
  /** The card of that round, to notice when the host took it back and the phone got another one. */
  card?: string;
  swapped?: boolean;
  marks: number[];
}

const SEATS = 'bingo:play';
const KEEP_SEATS = 5;
const RECENT = 5;
const CONFETTI = ['#f0522e', '#f5c24b', '#12936a', '#2f7de1', '#e84f86', '#7a5cf0', '#ffffff'];
export const FROM_CARD = 'bingo:from-card';

function readSeats(): Seat[] {
  const seats = loadPref<Seat[]>(SEATS, []);
  return Array.isArray(seats) ? seats.filter((seat) => seat && typeof seat.code === 'string' && typeof seat.m === 'string' && Array.isArray(seat.marks)) : [];
}

export function startPhone(root: HTMLElement, code: string, theme: ThemeId | null, s: LiveClient, freeText: string, locale: Locale): void {
  const n = (value: number) => formatInteger(value, locale);
  const label = (value: number) => (theme ? itemLabel(themeItem(theme, value, locale)) : liveLabel(value));
  const box = $('#bp', root);
  const idEl = $('#bp-id', root);
  const leftEl = $('#bp-left', root);
  const net = $('#bp-net', root);
  const now = $('#bp-now', root);
  const ball = $('.bp-ball', now);
  const letter = $('#bp-letter', root);
  const num = $('#bp-num', root);
  const word = $('#bp-word', root);
  const recent = $('#bp-recent', root);
  const title = $('#bp-title', root);
  const how = $('#bp-how', root);
  const cardBox = $('#bp-card', root);
  const grid = $('#bp-grid', root);
  const hostBtn = $<HTMLButtonElement>('#bp-host', root);
  const tip = $('#bp-tip', root);
  const flash = $<HTMLButtonElement>('#bp-flash', root);
  const canvas = $<HTMLCanvasElement>('#bp-confetti', root);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Kept in memory as well: with storage switched off the card still lasts until the page is closed.
  let seat: Seat = readSeats().find((x) => x.code === code) ?? { code, m: makeToken(), r: 0, marks: [] };
  let view: PhoneView | null = null;
  let ended = false;
  let full = false;
  let shownCard = '';
  let shownBall = 0;
  let shownState: PhoneState | null = null;
  let adsStarted = false;
  let note: number | undefined;
  let flashTimer: number | undefined;

  const saveSeat = () => savePref(SEATS, [seat, ...readSeats().filter((x) => x.code !== code)].slice(0, KEEP_SEATS));
  saveSeat();
  box.classList.toggle('has-topic', theme !== null);
  const syncScreen = keepScreenOn(() => !ended && view !== null && view.left > 0);
  const buzz = (pattern: number | number[]) => {
    try {
      navigator.vibrate?.(pattern);
    } catch {
      /* not allowed */
    }
  };

  function buildCard(card: number[]) {
    grid.replaceChildren(
      ...card.map((value, i) => {
        const cell = document.createElement(value === FREE ? 'span' : 'button');
        cell.className = value === FREE ? 'bp-cell is-free is-marked' : 'bp-cell';
        if (theme && value !== FREE) fillSquare(cell, themeItem(theme, value, locale));
        else cell.textContent = value === FREE ? freeText : String(value);
        cell.dataset.i = String(i);
        if (cell instanceof HTMLButtonElement) {
          cell.type = 'button';
          cell.addEventListener('click', () => tap(value, cell));
        }
        return cell;
      }),
    );
  }

  function tap(value: number, cell: HTMLElement) {
    if (!view) return;
    if (!view.drawn.includes(value)) {
      cell.classList.remove('is-no');
      void cell.offsetWidth;
      cell.classList.add('is-no');
      how.textContent = t(s.phone.notYet, { call: label(value) });
      window.clearTimeout(note);
      note = window.setTimeout(render, 1800);
      return;
    }
    // Another tab may show the same card: add to what is stored instead of writing over it.
    const stored = readSeats().find((x) => x.code === code && x.m === seat.m && x.r === seat.r);
    seat.marks = [...new Set([...(stored?.marks ?? []), ...seat.marks, value])];
    saveSeat();
    buzz(15);
    render();
  }

  function say(state: PhoneState, todo: number): [string, string] {
    const p = s.phone;
    const v = view!;
    const more = todo > 0 ? plural(locale, todo, p.todo) : '';
    switch (state) {
      case 'wait':
        return [p.waitNext, ''];
      case 'ready':
        return [p.ready, v.lines === FULL_CARD ? s.fullRule : plural(locale, v.lines, s.linesRule)];
      case 'near':
        return [p.near, more];
      case 'won':
        return [p.won, t(p.wonHow, { n: n(v.won!) })];
      case 'tie':
        return [p.tie, plural(locale, v.tie!, p.tieHow)];
      case 'late':
        return [p.lateTitle, t(p.late, { n: n(v.late!) })];
      case 'taken':
        return [p.lateTitle, p.taken];
      case 'over':
        return [p.over, ''];
      default:
        return [more || p.look, ''];
    }
  }

  function render() {
    window.clearTimeout(note);
    if (ended || full) {
      box.dataset.state = 'ended';
      idEl.textContent = leftEl.textContent = '';
      net.hidden = now.hidden = cardBox.hidden = tip.hidden = true;
      title.textContent = ended ? s.phone.gone : s.phone.full;
      how.textContent = ended ? s.phone.goneHow : '';
      hostBtn.hidden = !ended;
      return;
    }
    if (!view) {
      title.textContent = s.phone.joining;
      return;
    }
    const { card, drawn } = view;
    const state = phoneState(view);
    const todo = card ? untapped(card, drawn, seat.marks).length : 0;
    const finished = view.left === 0 && drawn.length > 0;

    box.dataset.state = state;
    idEl.textContent = card ? t(s.card, { id: n(view.id) }) : '';
    leftEl.textContent = drawn.length && !finished ? plural(locale, view.left, s.phone.left) : '';
    [title.textContent, how.textContent] = say(state, todo);

    const last = drawn.at(-1);
    now.hidden = last === undefined;
    if (last !== undefined) {
      const item = theme && themeItem(theme, last, locale);
      letter.textContent = item ? '' : columnLetter(last, LETTERED_MAX);
      num.textContent = item ? item.emoji || themeIcon(theme!) : String(last);
      word.textContent = item ? item.text : '';
      recent.replaceChildren(
        ...drawn
          .slice(-(RECENT + 1), -1)
          .reverse()
          .map((value) => Object.assign(document.createElement('span'), { className: 'bp-chip', textContent: label(value) })),
      );
      if (shownBall && drawn.length > shownBall) {
        ball.classList.remove('is-new');
        void ball.offsetWidth;
        ball.classList.add('is-new');
      }
    }
    shownBall = drawn.length;

    cardBox.hidden = !card;
    if (card) {
      const key = card.join();
      if (key !== shownCard) buildCard(card);
      shownCard = key;
      const called = new Set(drawn);
      const marks = new Set(seat.marks);
      const line = state === 'won' || state === 'tie' || state === 'late' ? lineCells(card, drawn) : new Set<number>();
      for (const cell of grid.querySelectorAll<HTMLElement>('[data-i]')) {
        const i = Number(cell.dataset.i);
        const value = card[i];
        cell.classList.toggle('is-line', line.has(i));
        if (value === FREE) continue;
        const out = called.has(value);
        const marked = out && marks.has(value);
        cell.classList.toggle('is-called', out);
        cell.classList.toggle('is-marked', marked);
        cell.setAttribute('aria-pressed', String(marked));
        cell.setAttribute('aria-label', out ? `${label(value)}, ${s.phone.called}` : label(value));
      }
    }
    tip.hidden = !card || (state !== 'ready' && !seat.swapped);
    tip.textContent = seat.swapped ? s.phone.swapped : s.phone.keep;
    hostBtn.hidden = !finished;

    // On a small phone the player may have scrolled down to the last row and would miss the news above the card.
    if ((state === 'won' || state === 'tie') && shownState !== state && box.getBoundingClientRect().top < 0) box.scrollIntoView();
    if (state === 'won' && shownState !== null && shownState !== 'won') {
      buzz([200, 100, 200, 100, 400]);
      if (!calm.matches) confetti(canvas, CONFETTI, 4000);
      track('bingo_live', { method: 'win' });
    }
    shownState = state;
    // No ads while people wait for the game to begin, only next to a card in play. BaseLayout loads them on this event.
    if (card && drawn.length > 0 && !adsStarted) {
      adsStarted = true;
      document.documentElement.classList.remove('ads-off');
      document.dispatchEvent(new Event('ads:start'));
    }
    syncScreen();
  }

  function showFlash() {
    if (!view) return;
    $('#bp-flash-text', root).textContent = s.phone.thisOne;
    $('#bp-flash-id', root).textContent = n(view.id);
    flash.hidden = false;
    buzz([300, 150, 300, 150, 300]);
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => (flash.hidden = true), 6000);
  }
  flash.addEventListener('click', () => (flash.hidden = true));

  hostBtn.addEventListener('click', () => {
    track('bingo_live', { method: 'host_again' });
    saveTabState(FROM_CARD, theme ?? true);
    history.replaceState(null, '', location.pathname);
    location.reload();
  });
  // The same card open in another tab of this phone.
  window.addEventListener('storage', (event) => {
    if (event.key !== `tool:${SEATS}`) return;
    const other = readSeats().find((x) => x.code === code && x.m === seat.m && x.r === seat.r);
    if (other) seat = other;
    render();
  });
  // A second QR code opened in the same tab.
  window.addEventListener('hashchange', () => location.reload());

  const follow = (next: PhoneView) => {
    if (!view) track('bingo_live', { method: 'join' });
    full = false;
    const card = next.card?.join();
    const other = card !== undefined && seat.card !== undefined && card !== seat.card;
    if (next.r !== seat.r) {
      seat = { ...seat, r: next.r, card, swapped: false, marks: [] };
      saveSeat();
      shownBall = 0;
    } else if (card !== undefined && card !== seat.card) {
      seat = { ...seat, card, swapped: other || seat.swapped, marks: other ? [] : seat.marks };
      saveSeat();
    }
    view = next;
    render();
  };
  // There is no view while the big screen is still showing the ball or the draw.
  openLine<PhoneView, { view?: PhoneView }>({
    before: () => post<{ view?: PhoneView }>(`/bingo/${code}/join`, { m: seat.m }),
    ready: (got) => got.view && follow(got.view),
    path: () => `/bingo/${code}/live?m=${seat.m}`,
    data: follow,
    call: showFlash,
    up(connected) {
      net.hidden = connected;
      net.textContent = connected ? '' : s.phone.offline;
    },
    full() {
      full = true;
      render();
    },
    end() {
      ended = true;
      render();
      syncScreen();
    },
  });
  render();
}
