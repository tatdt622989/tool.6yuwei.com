// Browser-only: the stage both page versions share. It draws the cake and its text, puts candles out by
// microphone, tap, swipe or button, and plays the ending. What surrounds it (the form on zh-TW and ja,
// the finished cake on en and es) decides when the candles can be blown and when the message shows.
import { $, loadPref, savePref } from '../../lib/client';
import { t } from '../../i18n/format';
import type { Strings } from './i18n';
import {
  DEFAULT_TUNING,
  IDLE_BLOW,
  NO_WAIT,
  blowOrder,
  candlePlan,
  headlineParts,
  hitCandle,
  median,
  normalizeCard,
  ordinal,
  rmsDb,
  spectrumFeatures,
  stepBlow,
  stepQuiet,
  sweepCandles,
  tooQuiet,
  tuningFor,
  type Card,
  type Point,
} from './logic';
import { PALETTES } from './themes';
import { douse, drawCake, leanFlames, putOut, relightAll, toCakePoint, type CakeView } from './cake';
import { playSong, type SongHandle } from './sound';
import { confetti } from './confetti';

type Phase = 'lit' | 'listening' | 'out';
type MicProblem = keyof Strings['client']['micErrors'];

export interface StageOptions {
  /** The tool's root element. */
  root: HTMLElement;
  s: Strings['client'];
  /** Intl tag for the ordinal of the age. */
  intl: string;
  canBlow: () => boolean;
  /** Whether the message shows; `revealed` = the candles went out and the moment has passed. */
  showCard: (revealed: boolean) => boolean;
  /** Names on the cake can be typed: keep their place while they are empty. */
  editing?: () => boolean;
  /** The first candle of a lit cake went out. */
  onBlow?: () => void;
  onReveal?: () => void;
}

export interface Stage {
  /** Show a card. The cake is redrawn, lit, only when it looks different. */
  render(card: Card): void;
  /** All candles lit, message hidden again, microphone off. */
  relight(): void;
  /** Ask showCard again. */
  updateCard(): void;
}

const MUTE_KEY = 'birthday-candles:muted';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function createStage({ root, s, intl, canBlow, showCard, editing = () => false, onBlow, onReveal }: StageOptions): Stage {
  const stage = $('#bc-stage', root);
  const confettiCanvas = $<HTMLCanvasElement>('#bc-confetti', root);
  const fromEl = $('#bc-from', root);
  const titleEl = $('#bc-title', root);
  const cakeSvg = $<SVGSVGElement>('#bc-cake', root);
  const promptEl = $('#bc-prompt', root);
  const meter = $('#bc-meter', root);
  const meterFill = $('#bc-meter-fill', root);
  const micBtn = $<HTMLButtonElement>('#bc-mic', root);
  const micLabel = $('#bc-mic-label', root);
  const quickBtn = $<HTMLButtonElement>('#bc-quick', root);
  const noteEl = $('#bc-note', root);
  const micErrorEl = $('#bc-mic-error', root);
  const cardEl = $('#bc-card', root);
  const messageEl = $('#bc-message', root);
  const signEl = $('#bc-sign', root);
  const afterEl = $('#bc-after', root);
  const replayBtn = $<HTMLButtonElement>('#bc-replay', root);
  const muteBtn = $<HTMLButtonElement>('#bc-mute', root);
  const muteOn = $('#bc-mute-on', root);
  const muteOff = $('#bc-mute-off', root);
  const muteLabel = $('#bc-mute-label', root);
  const relightBtn = $<HTMLButtonElement>('#bc-relight', root);
  const tapHint = noteEl.textContent ?? '';
  // en and es only: the name and the signature stand in their own elements, and the tap hint has a box by the cake.
  const nameEl = root.querySelector<HTMLElement>('#bc-title-name');
  const signName = root.querySelector<HTMLElement>('#bc-sign-name');
  /** Way on to the birthday coupon, where there is one. */
  const couponLink = root.querySelector<HTMLElement>('#bc-coupon');
  const helpBox = root.querySelector<HTMLElement>('#bc-fallback');
  const helpText = root.querySelector<HTMLElement>('#bc-fallback-text');

  let phase: Phase = 'lit';
  let shown: Card = normalizeCard(null);
  let cakeKey = '';
  let view: CakeView | null = null;
  let order: number[] = [];
  let muted = loadPref<boolean>(MUTE_KEY, false) === true;
  /** The message has been revealed after the candles went out. */
  let revealed = false;

  /* ---------- The cake and its text ---------- */
  const ordinalText = (n: number) => ordinal(n, s.ordinal, intl);

  /** A text being typed is left alone, or the caret would jump. */
  const write = (el: HTMLElement, text: string) => {
    if (el !== document.activeElement && el.textContent !== text) el.textContent = text;
  };

  function render(card: Card) {
    shown = card;
    const pal = PALETTES[card.theme];
    stage.style.setProperty('--bc-night1', pal.night[0]);
    stage.style.setProperty('--bc-night2', pal.night[1]);
    stage.style.setProperty('--bc-day1', pal.day[0]);
    stage.style.setProperty('--bc-day2', pal.day[1]);
    stage.style.setProperty('--bc-accent', pal.accent);
    fromEl.textContent = card.from ? t(s.fromLine, { from: card.from }) : s.fromNone;
    const canEdit = editing();
    const title = headlineParts(card, s.headline, ordinalText, canEdit);
    if (nameEl) {
      write($('#bc-title-before', root), title.before);
      write(nameEl, title.name);
      write($('#bc-title-after', root), title.after);
    } else titleEl.textContent = title.before + title.name + title.after;
    write(messageEl, card.message);
    messageEl.hidden = !card.message && !canEdit;
    if (signName) write(signName, card.from);
    else signEl.textContent = card.from ? t(s.sign, { from: card.from }) : '';
    signEl.hidden = !card.from && !canEdit;
    const key = [card.theme, card.age, card.candle, card.face].join('|');
    if (key !== cakeKey) {
      cakeKey = key;
      view = drawCake(cakeSvg, candlePlan(card.age), card.theme, card.candle, card.face);
      order = blowOrder(view.spots);
      blow = IDLE_BLOW;
      micOuts = 0;
      // A new flavor or portrait on a cake that has been blown out does not light it again.
      if (phase === 'out') for (const f of view.flames) douse(f);
      updateLit();
      if (phase === 'lit') setPhase('lit');
    }
    updateCard();
  }

  const litCount = () => (view ? view.flames.filter((f) => f.lit).length : 0);
  const nextLit = () => order.find((i) => view?.flames[i].lit) ?? -1;

  function updateLit() {
    const total = view?.flames.length ?? 0;
    stage.style.setProperty('--lit', total ? (litCount() / total).toFixed(3) : '0');
  }

  function updateCard() {
    const hasContent = Boolean(shown.message || shown.from) || editing();
    const done = phase === 'out' && revealed;
    cardEl.hidden = !hasContent || !showCard(done);
    // For whoever got the cake: the maker sends that one first.
    if (couponLink) couponLink.hidden = !done || root.dataset.mode === 'maker';
  }

  /* ---------- Phases ---------- */
  function setPhase(next: Phase) {
    phase = next;
    stage.dataset.phase = next;
    const out = next === 'out';
    const started = next !== 'lit' || litCount() < (view?.flames.length ?? 0);
    stage.toggleAttribute('data-started', started);
    promptEl.textContent = next === 'listening' ? s.listening : out ? s.allOut : started && s.quick ? s.quick.keepGoing : s.wish;
    meter.hidden = next !== 'listening';
    micBtn.hidden = out;
    if (helpBox && out) helpBox.hidden = true;
    quickBtn.hidden = noteEl.hidden = out || Boolean(helpBox && !helpBox.hidden);
    micLabel.textContent = next === 'listening' ? s.micStop : s.micStart;
    micBtn.classList.toggle('is-on', next === 'listening');
    if (next === 'lit') noteEl.textContent = tapHint;
    if (next === 'listening') noteEl.textContent = s.micTip;
    afterEl.hidden = !out;
    if (out) micErrorEl.hidden = true;
    updateCard();
  }

  /* ---------- Blowing out ---------- */
  let revealTimer = 0;
  let quickTimers: number[] = [];
  let stopConfetti: (() => void) | null = null;
  let song: SongHandle | null = null;

  function extinguish(index: number) {
    if (!view || !canBlow() || phase === 'out') return;
    const flame = view.flames[index];
    if (!flame?.lit) return;
    const first = litCount() === view.flames.length;
    putOut(view, index);
    updateLit();
    if (first) onBlow?.();
    if (litCount() === 0) celebrate();
    else if (first && s.quick && phase === 'lit') setPhase('lit');
  }

  function celebrate() {
    stopMic();
    if (view) leanFlames(view, 0, 0, -1, 0);
    setPhase('out');
    revealTimer = window.setTimeout(() => {
      revealed = true;
      updateCard();
      onReveal?.();
      if (!cardEl.hidden) cardEl.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      if (!reducedMotion.matches) stopConfetti = confetti(confettiCanvas, PALETTES[shown.theme].confetti);
      if (!muted) startSong();
    }, 900);
  }

  function resetCelebration() {
    window.clearTimeout(revealTimer);
    for (const id of quickTimers) window.clearTimeout(id);
    quickTimers = [];
    revealed = false;
    stopConfetti?.();
    stopConfetti = null;
    song?.stop();
    song = null;
  }

  function relight() {
    resetCelebration();
    stopMic();
    micErrorEl.hidden = true;
    if (helpBox) helpBox.hidden = true;
    if (view) relightAll(view);
    updateLit();
    setPhase('lit');
  }

  /* ---------- Sound ---------- */
  let audio: AudioContext | null = null;

  /** Create or wake the AudioContext. Call it inside a click or tap so browsers allow sound later. */
  function audioContext(): AudioContext | null {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      audio ??= new AC();
    } catch {
      return null;
    }
    if (audio.state !== 'running') void audio.resume().catch(() => {});
    return audio;
  }

  function startSong() {
    song?.stop();
    const ctx = audioContext();
    song = ctx ? playSong(ctx) : null;
  }

  function renderMute() {
    muteOn.hidden = muted;
    muteOff.hidden = !muted;
    muteLabel.textContent = muted ? s.unmute : s.mute;
  }

  /* ---------- Microphone ---------- */
  let stream: MediaStream | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let analyser: AnalyserNode | null = null;
  let freq = new Float32Array(2048);
  let wave = new Float32Array(4096);
  let raf = 0;
  let lastFrame = 0;
  let calibrateFrom = 0;
  let floorLevels: number[] = [];
  let tuning = DEFAULT_TUNING;
  let blow = IDLE_BLOW;
  let micOuts = 0;
  let talkShown = false;
  let starting = false;
  /** Room level in dBFS, NaN until measured, and how long nothing has counted as a breath. */
  let floorDb = Number.NaN;
  let quiet = NO_WAIT;
  /** Changes whenever the microphone is turned off, so an answer that comes later is dropped. */
  let micTurn = 0;

  /** en and es: say next to the cake that tapping works too, with the button to do it. */
  function showHelp(reason: string) {
    if (!helpBox || !helpText) return;
    helpText.textContent = reason;
    helpBox.hidden = false;
    quickBtn.hidden = noteEl.hidden = true;
    helpBox.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  function micFail(problem: MicProblem) {
    if (helpBox) return showHelp(s.micErrors[problem]);
    micErrorEl.textContent = s.micErrors[problem];
    micErrorEl.hidden = false;
  }

  function stopMic() {
    micTurn++;
    cancelAnimationFrame(raf);
    raf = 0;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    source?.disconnect();
    source = null;
    analyser = null;
    if (view) leanFlames(view, 0, 0, -1, 0);
    meterFill.style.transform = 'scaleX(0)';
  }

  async function startMic() {
    if (starting) return;
    micErrorEl.hidden = true;
    if (helpBox && !helpBox.hidden) {
      helpBox.hidden = true;
      quickBtn.hidden = noteEl.hidden = false;
    }
    const ctx = audioContext();
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !ctx) return micFail('unsupported');
    starting = true;
    micBtn.disabled = true;
    const turn = micTurn;
    try {
      // Voice processing would filter out exactly the breath noise we listen for.
      const next = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (turn !== micTurn || !canBlow() || phase === 'out') {
        next.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = next;
      source = ctx.createMediaStreamSource(next);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.4;
      source.connect(analyser);
      freq = new Float32Array(analyser.frequencyBinCount);
      wave = new Float32Array(analyser.fftSize);
      next.getAudioTracks()[0]?.addEventListener('ended', () => {
        if (stream !== next) return;
        stopMic();
        if (phase === 'listening') setPhase('lit');
        micFail('failed');
      });
      blow = IDLE_BLOW;
      micOuts = 0;
      tuning = DEFAULT_TUNING;
      floorLevels = [];
      floorDb = Number.NaN;
      quiet = NO_WAIT;
      calibrateFrom = performance.now();
      talkShown = false;
      lastFrame = 0;
      setPhase('listening');
      raf = requestAnimationFrame(listen);
    } catch (err) {
      if (turn !== micTurn) return;
      const name = err instanceof DOMException || err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') micFail('denied');
      else if (name === 'NotFoundError' || name === 'OverconstrainedError') micFail('notFound');
      else micFail('failed');
    } finally {
      starting = false;
      micBtn.disabled = false;
    }
  }

  function listen(now: number) {
    if (!analyser || !audio || !view) return;
    raf = requestAnimationFrame(listen);
    const dt = lastFrame ? now - lastFrame : 16;
    lastFrame = now;
    analyser.getFloatTimeDomainData(wave);
    analyser.getFloatFrequencyData(freq);
    const levelDb = rmsDb(wave);
    // The first half second sets the thresholds from the room's background level.
    if (calibrateFrom) {
      floorLevels.push(levelDb);
      if (now - calibrateFrom > 500) {
        floorDb = median(floorLevels);
        tuning = tuningFor(floorDb);
        calibrateFrom = 0;
      }
    }
    blow = stepBlow(blow, { levelDb, ...spectrumFeatures(freq, audio.sampleRate / analyser.fftSize) }, dt, view.flames.length, tuning);
    while (micOuts < Math.floor(blow.progress)) {
      const i = nextLit();
      if (i < 0) break;
      micOuts++;
      extinguish(i);
      if (phase === 'out') return;
    }
    leanFlames(view, blow.lean, now, nextLit(), blow.progress - Math.floor(blow.progress));
    meterFill.style.transform = `scaleX(${Math.min(1, blow.lean).toFixed(3)})`;
    meter.classList.toggle('is-blowing', blow.strength > 0);
    if (!talkShown && blow.talkMs > 1500) {
      talkShown = true;
      noteEl.textContent = s.talking;
      if (helpBox && !helpBox.hidden) showHelp(s.talking);
    }
    if (helpBox?.hidden && s.quick) {
      quiet = stepQuiet(quiet, levelDb, floorDb, blow.strength > 0, dt);
      if (tooQuiet(quiet)) showHelp(blow.talkMs > 300 ? s.talking : s.quick.tooQuiet);
    }
  }

  /* ---------- Tap and swipe fallback ---------- */
  let pointerId: number | null = null;
  let lastPoint: Point | null = null;

  cakeSvg.addEventListener('pointerdown', (event) => {
    if (!canBlow() || phase === 'out' || !view) return;
    audioContext();
    pointerId = event.pointerId;
    lastPoint = toCakePoint(cakeSvg, event.clientX, event.clientY);
    if (lastPoint) {
      const hit = hitCandle(view.spots, lastPoint);
      if (hit >= 0) extinguish(hit);
    }
  });
  cakeSvg.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId || !lastPoint || !view) return;
    const point = toCakePoint(cakeSvg, event.clientX, event.clientY);
    if (!point) return;
    for (const hit of sweepCandles(view.spots, lastPoint, point)) extinguish(hit);
    lastPoint = point;
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
    cakeSvg.addEventListener(type, (event) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      lastPoint = null;
    });
  }

  /* ---------- Buttons ---------- */
  micBtn.addEventListener('click', () => {
    if (phase === 'listening') {
      stopMic();
      setPhase('lit');
    } else void startMic();
  });

  /** The button: every candle that is left, one after another. */
  function blowOutAll() {
    audioContext();
    if (phase === 'listening') {
      stopMic();
      setPhase('lit');
    }
    const remaining = order.filter((i) => view?.flames[i].lit);
    quickTimers = remaining.map((i, k) => window.setTimeout(() => extinguish(i), k * 170));
  }
  quickBtn.addEventListener('click', blowOutAll);
  root.querySelector('#bc-fallback-btn')?.addEventListener('click', blowOutAll);

  relightBtn.addEventListener('click', relight);
  replayBtn.addEventListener('click', () => {
    muted = false;
    savePref(MUTE_KEY, muted);
    renderMute();
    startSong();
  });
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    savePref(MUTE_KEY, muted);
    renderMute();
    if (muted) {
      song?.stop();
      song = null;
    } else if (phase === 'out') startSong();
  });

  // Leaving the tab turns the microphone off; it is never left running in the background.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && phase === 'listening') {
      stopMic();
      setPhase('lit');
    }
  });
  window.addEventListener('pagehide', () => {
    stopMic();
    song?.stop();
  });

  renderMute();
  return { render, relight, updateCard };
}
