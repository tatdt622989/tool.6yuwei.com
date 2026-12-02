/** Leaning the big DOM cards (the card viewer and the flat reveal) and reading the phone's gyroscope, for both card tools. */

/** -1..1 per axis, in the card's terms: x to the right, y down. */
export type Lean = { x: number; y: number };

const clampOne = (v: number) => Math.max(-1, Math.min(1, v));

/** The phone's tilt, once the gyroscope is allowed. */
let motion: Lean | null = null;
const listeners = new Set<(m: Lean) => void>();

/** Calls `fn` with every gyroscope reading; returns a function that stops it. */
export function onMotion(fn: (m: Lean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

let asked = false;
/** Phones: starts reading the gyroscope. iOS asks for permission, which it only allows from a tap, so call this from tap
 * handlers; only the first call asks. */
export function enableMotion(answered?: (granted: boolean) => void) {
  if (asked || !matchMedia('(pointer: coarse)').matches || typeof DeviceOrientationEvent === 'undefined') return;
  asked = true;
  const D = DeviceOrientationEvent as unknown as {
    requestPermission?: () => Promise<string>;
  };
  void (D.requestPermission ? D.requestPermission() : Promise.resolve('granted'))
    .then((answer) => {
      answered?.(answer === 'granted');
      if (answer !== 'granted') return;
      let base: { b: number; g: number } | null = null;
      let smooth: Lean | null = null;
      addEventListener('deviceorientation', (e) => {
        if (e.beta == null || e.gamma == null) return;
        // Turn the readings into the screen's own axes when the phone is held sideways.
        const angle = screen.orientation?.angle ?? 0;
        let b = e.beta,
          g = e.gamma;
        if (angle === 90) [b, g] = [-g, b];
        else if (angle === 270 || angle === -90) [b, g] = [g, -b];
        else if (angle === 180) [b, g] = [-b, -g];
        // The neutral angle slowly follows how the phone is held, so lying down or sitting both work.
        base ??= { b, g };
        base.b += (b - base.b) * 0.015;
        base.g += (g - base.g) * 0.015;
        const x = clampOne(-(g - base.g) / 22),
          y = clampOne((b - base.b) / 22);
        // The sensor is noisy: a zoomed card showed every tremor of the hand, so the readings are smoothed and changes too
        // small to matter are dropped.
        smooth ??= { x, y };
        smooth.x += (x - smooth.x) * 0.2;
        smooth.y += (y - smooth.y) * 0.2;
        if (motion && Math.abs(smooth.x - motion.x) < 0.004 && Math.abs(smooth.y - motion.y) < 0.004) return;
        motion = { x: smooth.x, y: smooth.y };
        for (const fn of listeners) fn(motion);
      });
    })
    .catch(() => {});
}

/** Full lean in degrees: rotateX (top and bottom) and rotateY (sides). */
const MAX_RX = 18,
  MAX_RY = 24;

const tilts = new WeakMap<HTMLElement, AbortController>();
/** Leans a big card in `area`. A mouse leans it toward the pointer, full tilt a little inside the card's edges. A finger drags
 * the lean from where it is, full tilt after a short swipe anywhere in `area`, so the finger never has to cover the card.
 * Otherwise the phone's tilt leans it. Sets --rx/--ry for the transform and --mx/--my for the foil, easing toward the
 * target every frame; the card's CSS transition is turned off, because restarting it on every gyroscope reading made the
 * card shake. */
export function tilt(el: HTMLElement, area: HTMLElement = el.parentElement!) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  tilts.get(area)?.abort();
  const off = new AbortController();
  tilts.set(area, off);
  const opt = { signal: off.signal };
  el.style.transition = 'none';
  const now: Lean = { x: 0, y: 0 },
    target: Lean = { x: 0, y: 0 };
  let frame = 0,
    ease = 0.25;
  const apply = () => {
    el.style.setProperty('--rx', `${(-now.y * MAX_RX).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(now.x * MAX_RY).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${((now.x + 1) * 50).toFixed(1)}%`);
    el.style.setProperty('--my', `${((now.y + 1) * 50).toFixed(1)}%`);
  };
  const step = () => {
    frame = 0;
    now.x += (target.x - now.x) * ease;
    now.y += (target.y - now.y) * ease;
    if (Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001) {
      now.x = target.x;
      now.y = target.y;
    } else frame = requestAnimationFrame(step);
    apply();
  };
  /** Sets where the card should lean; `speed` is the share of the remaining distance covered each frame. */
  const lean = (x: number, y: number, speed = 0.25) => {
    target.x = clampOne(x);
    target.y = clampOne(y);
    ease = speed;
    if (!frame) frame = requestAnimationFrame(step);
  };
  let held: { id: number; x: number; y: number; from: Lean } | null = null;
  let dragged = false,
    hover = false;
  /** Back to the phone's tilt, or flat; slowly after a finger lifts. */
  const rest = (slow = false) => lean(motion?.x ?? 0, motion?.y ?? 0, slow ? 0.08 : 0.12);
  area.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' || held) return;
      held = { id: e.pointerId, x: e.clientX, y: e.clientY, from: { ...now } };
      dragged = false;
    },
    opt,
  );
  area.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') {
        hover = true;
        // Measured from where the card sits before it leans: its box moves as it tilts, which made the control jumpy.
        const box = el.parentElement!.getBoundingClientRect();
        lean(
          (e.clientX - box.left - box.width / 2) / (el.offsetWidth * 0.38),
          (e.clientY - box.top - box.height / 2) / (el.offsetHeight * 0.38),
        );
      } else if (held?.id === e.pointerId) {
        const dx = e.clientX - held.x,
          dy = e.clientY - held.y;
        dragged ||= Math.hypot(dx, dy) > 8;
        const reach = Math.max(50, Math.min(90, el.offsetWidth * 0.3));
        lean(held.from.x + dx / reach, held.from.y + dy / reach, 0.35);
      }
    },
    opt,
  );
  const letGo = (e: PointerEvent) => {
    if (held?.id !== e.pointerId) return;
    held = null;
    rest(true);
  };
  area.addEventListener('pointerup', letGo, opt);
  area.addEventListener('pointercancel', letGo, opt);
  area.addEventListener(
    'pointerleave',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      hover = false;
      rest(true);
    },
    opt,
  );
  // A swipe that ends with a click (for example on the dark area around the card, which closes the viewer) only tilts.
  area.addEventListener(
    'click',
    (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { ...opt, capture: true },
  );
  const stop = onMotion(() => {
    if (!held && !hover) rest();
  });
  off.signal.addEventListener('abort', () => {
    stop();
    cancelAnimationFrame(frame);
  });
  rest();
}
