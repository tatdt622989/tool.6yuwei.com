// Browser-only: shows one element over the whole screen. The real Fullscreen API where there is one (desktop, Android,
// iPad); iPhone Safari has it for video only, so there the element covers the page instead.

type WebkitDocument = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => void };

const doc = document as WebkitDocument;
/** Browsers that never answer the request must not hold up a draw. */
const ANSWER_MS = 1200;

export class FullView {
  /** Covering the page because the browser has no full screen for this element. */
  private covering = false;
  private wasOn = false;
  /** A request the browser has not answered yet. A second one would be refused, as it uses up the same press. */
  private entering: Promise<void> | null = null;

  constructor(
    private readonly el: HTMLElement,
    private readonly onChange: (on: boolean) => void,
  ) {
    for (const type of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(type, () => this.report());
    document.addEventListener('keydown', (event) => {
      // Not when the key has just closed something on top of this element.
      if (event.key === 'Escape' && this.covering && !event.defaultPrevented) this.leave();
    });
  }

  private get native(): boolean {
    return (doc.fullscreenElement ?? doc.webkitFullscreenElement) === this.el;
  }

  get on(): boolean {
    return this.covering || this.native;
  }

  /** Call it straight from a press, or the browser refuses. Resolves once the element has its new size. Never rejects. */
  enter(): Promise<void> {
    if (this.on) return Promise.resolve();
    this.entering ??= this.request().finally(() => (this.entering = null));
    return this.entering;
  }

  private async request(): Promise<void> {
    const el = this.el as WebkitElement;
    const late = new Promise<void>((resolve) => window.setTimeout(resolve, ANSWER_MS));
    try {
      if (doc.fullscreenEnabled && el.requestFullscreen) await Promise.race([el.requestFullscreen(), late]);
      else if (doc.webkitFullscreenEnabled && el.webkitRequestFullscreen) {
        const changed = new Promise<void>((resolve) => document.addEventListener('webkitfullscreenchange', () => resolve(), { once: true }));
        el.webkitRequestFullscreen();
        await Promise.race([changed, late]);
      } else this.cover();
    } catch {
      this.cover();
    }
    this.report();
  }

  leave(): void {
    if (this.native) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else doc.webkitExitFullscreen?.();
    }
    if (!this.covering) return;
    this.covering = false;
    const { el } = this;
    if (el.hasAttribute('popover')) {
      if (el.matches(':popover-open')) el.hidePopover();
      el.removeAttribute('popover');
    }
    el.removeAttribute('role');
    el.removeAttribute('aria-modal');
    document.documentElement.style.overflow = '';
    this.report();
  }

  private cover(): void {
    const { el } = this;
    this.covering = true;
    // The browser's top layer: nothing fixed to the page can lie over the draw and catch a tap meant for it.
    if (typeof el.showPopover === 'function') {
      el.setAttribute('popover', 'manual');
      el.showPopover();
    }
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.documentElement.style.overflow = 'hidden';
  }

  private report(): void {
    const { on } = this;
    if (on === this.wasOn) return;
    this.wasOn = on;
    this.onChange(on);
  }
}
