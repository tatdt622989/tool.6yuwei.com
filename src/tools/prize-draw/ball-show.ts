// Browser-only: runs the 3D ball machine for one draw and says how it ended. The 3D code is loaded by the first draw or
// trial that needs it. Whatever goes wrong ends in a `fallback` outcome with a reason, never in an empty screen; the
// caller then shows the same, already decided winners with rolling names.
import type { BallScene, BallStage, Insets } from './ball-stage';
import { ballSchedule, blockedBy, FrameMonitor, TUMBLE_MS, type FallbackReason } from './logic';

export type ShowOutcome =
  | { status: 'done' | 'skipped' | 'aborted' }
  /** `shown` winners had already been announced when it stopped. */
  | { status: 'fallback'; reason: FallbackReason; shown: number };

export interface ShowRequest extends Omit<BallScene, 'turns'> {
  /** A winner's ball is open: called once per winner, in order. */
  onReveal(index: number): void;
  /** The next ball is on its way; called after every winner but the last. */
  onNext(index: number): void;
  /** How much of the top and bottom of `host` the page covers with text and buttons. */
  insets(): Insets;
  onClack(): void;
  /** Loading is over and the balls are moving. */
  onStart(): void;
}

/** Longest wait for the 3D code and its first picture. */
const LOAD_TIMEOUT_MS = 15_000;
/** No frame at all for this long on a visible page: the browser has stopped drawing. */
const STALL_MS = 4000;
/** The first frames still share the processor with the loading; measuring starts after them. */
const SETTLE_MS = 200;
/** Longest step of the animation in one frame, so a short stall does not make a ball jump. */
const MAX_STEP_MS = 100;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/**
 * What draws WebGL here: a graphics chip, the processor alone (much slower), or nothing. Asks a canvas of its own,
 * because a canvas keeps the first kind of context it was given.
 */
function webglKind(): 'chip' | 'software' | null {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name) ? 'software' : 'chip';
  } catch {
    return null;
  }
}

/** Fetches the 3D code ahead of a draw the host has already set up. */
export function preloadBalls(): void {
  if (!reducedMotion.matches) import('./ball-stage').catch(() => {});
}

export class BallShow {
  private stage: BallStage | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private finish: ((outcome: ShowOutcome) => void) | null = null;
  private onLost: (() => void) | null = null;
  /** Draw without lights and reflections, because this device is too slow for them. */
  private lite = false;

  get playing(): boolean {
    return this.finish !== null;
  }

  skip(): void {
    this.finish?.({ status: 'skipped' });
  }

  /** The page moved on to something else. */
  abort(): void {
    this.finish?.({ status: 'aborted' });
  }

  /** Plays inside `host`, which must be visible and have a size. Never rejects. */
  play(host: HTMLElement, request: ShowRequest): Promise<ShowOutcome> {
    this.abort();
    const webgl = reducedMotion.matches || this.stage ? 'chip' : webglKind();
    const blocked = blockedBy({ reducedMotion: reducedMotion.matches, webgl: webgl !== null });
    if (blocked) return Promise.resolve({ status: 'fallback', reason: blocked, shown: 0 });
    if (webgl === 'software') this.lite = true;

    return new Promise((resolve) => {
      const monitor = new FrameMonitor();
      const turns = ballSchedule(request.winners.length);
      let over = false;
      let shown = 0;
      let raf = 0;
      /** When the last frame was drawn; 0 when the next one must not be compared with it. */
      let last = 0;
      let alive = performance.now();
      let running = false;

      const fail = (reason: FallbackReason) => end({ status: 'fallback', reason, shown });
      const onHidden = () => {
        monitor.interrupt();
        last = 0;
        alive = performance.now();
      };
      this.onLost = () => fail('context_lost');
      const watchdog = window.setInterval(() => {
        if (document.hidden) return;
        const silent = performance.now() - alive;
        if (running ? silent > STALL_MS : silent > LOAD_TIMEOUT_MS) fail(running ? 'long_frames' : 'load_failed');
      }, 500);
      const resizer = new ResizeObserver(() => this.stage?.resize(host.clientWidth, host.clientHeight, request.insets()));

      const end = (outcome: ShowOutcome) => {
        if (over) return;
        over = true;
        this.finish = null;
        cancelAnimationFrame(raf);
        window.clearInterval(watchdog);
        resizer.disconnect();
        document.removeEventListener('visibilitychange', onHidden);
        this.onLost = null;
        if (this.stage) this.stage.onClack = () => {};
        // A machine that failed is thrown away; the next draw starts with a new one.
        if (outcome.status === 'fallback' || !running) this.drop();
        resolve(outcome);
      };
      this.finish = end;
      document.addEventListener('visibilitychange', onHidden);

      /** A stage in `host`, ready to play; null when the show ended meanwhile. */
      const setUp = async (): Promise<BallStage | null> => {
        const { BallStage } = await import('./ball-stage');
        if (over) return null;
        if (!this.stage || !this.canvas) {
          this.drop();
          const canvas = document.createElement('canvas');
          canvas.className = 'pd-ball-canvas';
          canvas.setAttribute('aria-hidden', 'true');
          this.canvas = canvas;
          host.append(canvas);
          // Lost between two draws, the machine is thrown away as well, so the next draw does not start on a dead one.
          canvas.addEventListener('webglcontextlost', () => {
            if (this.canvas !== canvas) return;
            if (this.onLost) this.onLost();
            else this.drop();
          });
          this.stage = new BallStage(canvas, this.lite);
        } else {
          host.append(this.canvas);
        }
        const { stage } = this;
        stage.onClack = request.onClack;
        stage.resize(host.clientWidth, host.clientHeight, request.insets());
        stage.prepare({ ...request, turns });
        const smooth = await stage.warm();
        if (over) return null;
        if (smooth || this.lite) return stage;
        // Too slow with all the trimmings: once more with the simple picture.
        this.lite = true;
        this.drop();
        return setUp();
      };

      const start = async () => {
        const stage = await setUp();
        if (!stage) return;
        resizer.observe(host);

        let clock = 0;
        let left = 0;
        const finishAt = TUMBLE_MS + turns[turns.length - 1].end;
        const frame = () => {
          if (over) return;
          const now = performance.now();
          const gap = last === 0 ? 0 : now - last;
          last = alive = now;
          const reason = gap > 0 && clock >= SETTLE_MS ? monitor.push(gap) : null;
          if (reason) return fail(reason);
          if (reducedMotion.matches) return fail('reduced_motion');
          const step = Math.min(gap, MAX_STEP_MS);
          clock += step;
          stage.update(clock, step);
          stage.render();
          while (left < shown && left < turns.length - 1 && clock >= TUMBLE_MS + turns[left].end) request.onNext(left++);
          while (shown < turns.length && clock >= TUMBLE_MS + turns[shown].open) request.onReveal(shown++);
          if (clock >= finishAt) return end({ status: 'done' });
          raf = requestAnimationFrame(frame);
        };
        alive = performance.now();
        running = true;
        request.onStart();
        raf = requestAnimationFrame(frame);
      };
      start().catch(() => fail(this.canvas ? 'webgl' : 'load_failed'));
    });
  }

  private drop(): void {
    const { stage, canvas } = this;
    this.stage = this.canvas = null;
    canvas?.remove();
    stage?.dispose();
  }
}
