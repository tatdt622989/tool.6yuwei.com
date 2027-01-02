// GA4 custom events for tool usage. Browser-only; safe to call anywhere.
//
// BaseLayout loads gtag only on the production host, so on dev and preview servers
// window.gtag is undefined and track() is a no-op (it logs to the console in dev).
//
// Every event carries tool_id and tool_locale, read from the [data-tool-id] wrapper
// that ToolView and the convert pages put around the tool UI. Traffic source is not
// sent as a parameter: GA4 attaches session source / medium / campaign to every
// event, and BaseLayout keeps utm_* in page_location so Shorts short links count.
//
// Events (register tool_id, tool_locale, interaction, method as event-scoped custom
// dimensions in GA4 to break reports down by them):
//   tool_use       first real interaction with the tool on this page view (once)
//   tool_copy      a result was copied
//   tool_download  a file was saved
//   share          GA4 recommended event; method = native | copy_link | line | ...
//
// A tool may add its own events next to these. gift-exchange sends gift_draw (a draw
// was made; method = link | pass | stage, people = head count), gift_open (a gift was
// revealed; method = invite for a guest's own link, else the host's mode) and
// gift_make_own (a guest started their own draw).
//
// prize-draw sends prize_open (someone opened a link to the winners) and prize_make_own (they went on to the tool
// itself); share with content_type = tool_result is the host sending that link. Its 3D ball machine sends prize_balls_on
// and prize_balls_off (a prize was switched to the machine, or back to rolling names; source = setup | stage, and for
// off after_trial = whether the trial had been played on this visit), prize_balls_trial (the trial was pressed),
// prize_balls_draw (a real draw was shown by the machine; method = full | skip) and prize_balls_fallback (it could not
// be shown and names rolled instead; source = draw | trial, reason = see FALLBACK_REASONS in its logic.ts). No names,
// ticket numbers, prizes or links are sent.
//
// comment-draw sends comment_check_open (someone opened a lookup link; method = ok | broken), comment_make_own (they went
// on to the tool itself) and share with content_type = tool_result when the host copies that link. No account, comment
// or lookup result is ever a parameter.
//
// vacuum-chamber sends vacuum_run (the pump started; method = single | duel, item_id = what is in it) and share
// (content_type = teaser, method = native | copy) for the picture that asks friends to guess.
//
// earthquake-simulator sends quake_run (the table started; method = slow | fast, item_id = building), share (content_type =
// challenge, method = native | copy, item_id = building) when a player dares a friend to do it for less, and
// quake_challenge on the friend's side (method = open | peek | win | tie | pass, item_id = building).
//
// shredder-simulator sends shred_run (the motor started; method = single | duel, item_id = what is in the hopper, two ids
// joined by - in a duel) and share (content_type = teaser, method = native | copy) for the picture that asks friends to guess.
//
// liquid-nitrogen sends liquid_run (something went into the nitrogen; method = single | duel, item_id = what went in,
// two joined by "-" in a duel) and share (content_type = teaser, method = native | copy) for the picture that asks
// friends to guess.
//
// youtuber-gacha sends gacha_draw (a pack was opened; count = 1 | 10, tier = biggest channel size XL | L | M | S,
// pack = category, method = swipe | button | tap, via = direct | shared_link), gacha_reveal (every card is face up),
// gacha_zoom (a 10-pull card was zoomed), gacha_channel_open (a card's YouTube channel was opened; source = reveal |
// zoom | dialog | row), gacha_share_open (the share window opened; source = stage | row), share (method = native |
// copy_link | download | x | facebook | line | threads, content_type = gacha, item_id = single | ten),
// gacha_friend_link (someone landed on a shared result; count = cards shown), gacha_sound (on = true | false) and
// gacha_motion (a phone was asked for gyroscope tilt; granted = true | false).

// scratch-off-simulator sends scratch_start (a red-envelope round began; budget, via = direct | friend), scratch_end
// (it was settled; rank, tickets, budget, method = cashout | broke), scratch_bulk (many tickets at once; item_id = game,
// count), scratch_top (a run until the top prize; item_id = game), scratch_friend_open (someone opened a friend's #sr=
// result) and share (content_type = challenge | bulk | top, method = native | copy | download) for the result picture.

// scratch-card (en, es) sends card_open (a card was shown; method = maker | received), card_edit (first change to the words
// of a card; method = typed | picked), card_link (a card link was made to be sent) and share (method = native | copy_link, content_type =
// tool_result). item_id = what the card is for (valentine | birthday | pregnancy | …), so register item_id to break them
// down. No title, message or name is ever sent.

// birthday-candles sends candles_step once per page view for each step of someone making a cake (step = open | edit | blow |
// link): the maker was shown, the first change, the first candle out, a link was copied or shared. Opening a cake someone
// sent counts as none of them. Register step to compare them by tool_locale. share (method = native | copy_link |
// whatsapp, content_type = tool_result) follows when the link went out. Nothing from the cake is ever sent.

// crush-simulator sends press_run (the press started; method = single | mix | duel, items = how many things), and
// share (content_type = teaser, method = native | copy) for the picture that asks friends to guess.

// bingo sends bingo_live for a game played on phones (method = open: QR code made | begin: first call | finish: the prizes are
// gone | join: a phone got its card | win: that phone won | host_again: a guest went on to host a game). No code is sent.
// bingo_theme: a topic was picked for theme bingo (item_id = A animals | F food | C countries | W English words | S N J E songs).

// vocab-link sends vocab_create (a practice link was made; count = words, method = qr | link by its length), vocab_open
// (someone opened such a link; count), vocab_finish (a round was completed; method = full | drill, count, score = right at
// the first try), vocab_make_own (they went on to make their own) and share (content_type = vocab, method = native |
// copy_link). Never the words or the title.

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** The tool on this page, or null on pages without one. */
export function currentTool(): { id: string; locale: string } | null {
  const el = document.querySelector<HTMLElement>('[data-tool-id]');
  if (!el?.dataset.toolId) return null;
  return {
    id: el.dataset.toolId,
    locale: el.dataset.toolLocale ?? document.documentElement.lang,
  };
}

export function track(name: string, params: Params = {}): void {
  const tool = currentTool();
  const payload: Params = tool ? { tool_id: tool.id, tool_locale: tool.locale, ...params } : params;
  if (import.meta.env.DEV) console.debug('[analytics]', name, payload);
  try {
    window.gtag?.('event', name, payload);
  } catch {
    /* analytics must never break a tool */
  }
}

/** File extension of a download name, lower-cased, without the dot. */
export function fileExtension(filename: string): string | undefined {
  const match = /\.([a-z0-9]{1,8})$/i.exec(filename);
  return match ? match[1].toLowerCase() : undefined;
}

let used = false;

/**
 * Delegated listeners on the tool wrapper so all tools report tool_use without
 * per-tool code. Most tools compute live on input, so the first input, change,
 * button press or file drop counts as use; page loads, focus and scrolling do not.
 * Installed once by BaseLayout.
 */
export function installToolTracking(): void {
  const root = document.querySelector<HTMLElement>('[data-tool-id]');
  if (!root) return;

  const markUsed = (interaction: string) => {
    if (used) return;
    used = true;
    track('tool_use', { interaction });
  };

  root.addEventListener('input', () => markUsed('input'), true);
  root.addEventListener(
    'change',
    (event) => markUsed((event.target as HTMLInputElement | null)?.type === 'file' ? 'file' : 'input'),
    true,
  );
  root.addEventListener('drop', () => markUsed('file'), true);
  root.addEventListener(
    'click',
    (event) => {
      const target = (event.target as Element | null)?.closest('button, [role="button"], a[download], summary');
      if (!target || !root.contains(target)) return;
      markUsed('click');
      // Plain <a download> links (e.g. a pre-built data: or blob: URL) bypass downloadBlob.
      if (target instanceof HTMLAnchorElement && target.hasAttribute('download')) {
        track('tool_download', {
          file_extension: fileExtension(target.download),
        });
      }
    },
    true,
  );
  // Keyboard-only tools (typing test, keyboard tester, CPS test) never fire input.
  root.addEventListener('keydown', (event) => {
    if (!event.repeat) markUsed('key');
  });
}
