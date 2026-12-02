// Canvas textures for the 3D stage: the printed foil of the pack (front, back, bump map) and both faces of a card.
// Everything is drawn at runtime, so there are no image files to ship. The pack uses its own emblem, not YouTube's logo,
// and cards show a badge made from the channel name instead of the creator's avatar.
import type { Category } from './channels';
import type { Tier } from './logic';

/** Pack geometry shared with the stage, in world units. */
export const PACK = { w: 1, h: 1.6, crimp: 0.085, tear: 0.675 } as const;

export interface PackTheme {
  a: string;
  b: string;
  ink: string;
}

export const THEMES: Record<'all' | Category, PackTheme> = {
  all: { a: '#3b1d8f', b: '#c2185b', ink: '#ffd54a' },
  game: { a: '#0b5d3b', b: '#1fbf75', ink: '#d9ff5a' },
  vtuber: { a: '#7a1f7a', b: '#ff6fb5', ink: '#fff1a8' },
  fun: { a: '#a83200', b: '#ffb020', ink: '#fff6d0' },
  life: { a: '#0c5d73', b: '#3fd0c9', ink: '#fffbd1' },
  food: { a: '#8f1d14', b: '#ff7043', ink: '#ffe9a8' },
  learn: { a: '#14306e', b: '#3d8bff', ink: '#c9f0ff' },
  music: { a: '#33106b', b: '#00c2ff', ink: '#ffb3f0' },
};

/** Wrapper and card designs a custom pack can pick; YouTuber 抽卡 always uses classic. */
export const PACK_STYLES = ['classic', 'galaxy', 'comic', 'minimal', 'candy'] as const;
export type PackStyle = (typeof PACK_STYLES)[number];

export interface PackText {
  /** Series name printed on the pack; CREATOR CARDS by default. */
  brand?: string;
  /** Wrapper design; classic by default. */
  style?: PackStyle;
  title: string;
  sub: string;
  category: string;
  count: number;
  tear: string;
  /** Printed on the back, e.g. 內含 1 張卡片. */
  contents: string;
  rates: string;
}

// Older browsers (Safari before 16) lack roundRect and conic gradients; fill them in so the pack and cards still draw.
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (
    x: number,
    y: number,
    w: number,
    h: number,
    r?: number | DOMPointInit | (number | DOMPointInit)[],
  ) {
    const rr = Math.min(typeof r === 'number' ? r : 0, w / 2, h / 2);
    this.moveTo(x + rr, y);
    this.arcTo(x + w, y, x + w, y + h, rr);
    this.arcTo(x + w, y + h, x, y + h, rr);
    this.arcTo(x, y + h, x, y, rr);
    this.arcTo(x, y, x + w, y, rr);
    this.closePath();
  };
}

export const font = () => getComputedStyle(document.documentElement).getPropertyValue('--display').trim() || 'system-ui, sans-serif';

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1_664_525 + 1_013_904_223) >>> 0) / 2 ** 32;
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** Fits text on one line by shrinking the font, never below `min`. */
export function fitText(g: CanvasRenderingContext2D, text: string, max: number, size: number, weight = 800, min = 10) {
  let s = size;
  do g.font = `${weight} ${s}px ${font()}`;
  while (g.measureText(text).width > max && --s > min);
  return s;
}

/** Splits a name into at most two lines that fit `max` at the current font. */
export function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  if (g.measureText(text).width <= max) return [text];
  const chars = [...text];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    if (g.measureText(line + chars[i]).width > max) {
      let rest = chars.slice(i).join('');
      while (g.measureText(rest).width > max && rest.length > 1) rest = rest.slice(0, -2) + '…';
      return [line, rest];
    }
    line += chars[i];
  }
  return [line];
}

/**
 * Fits `text` into `max` px: one line at `size` down to `min1`, otherwise two
 * balanced lines (split at the space or punctuation nearest the middle) at the
 * size that fits the longer line. Leaves `g.font` set to the chosen size.
 */
export function fitLines(
  g: CanvasRenderingContext2D,
  text: string,
  max: number,
  size: number,
  min1: number,
  weight = 800,
): { lines: string[]; size: number } {
  const one = fitText(g, text, max, size, weight, min1);
  if (g.measureText(text).width <= max) return { lines: [text], size: one };
  const chars = [...text];
  const mid = chars.length / 2;
  let cut = Math.round(mid);
  let best = Infinity;
  chars.forEach((ch, i) => {
    if (i === 0) return;
    const breakable = /[\s，、。！？：；,.!?:;・\/／|｜]/.test(ch) ? i + 1 : /\s/.test(chars[i]) ? i : -1;
    if (breakable > 0 && breakable < chars.length && Math.abs(breakable - mid) < best && Math.abs(breakable - mid) <= chars.length / 4) {
      best = Math.abs(breakable - mid);
      cut = breakable;
    }
  });
  const lines = [chars.slice(0, cut).join('').trim(), chars.slice(cut).join('').trim()].filter(Boolean);
  const longer = lines.reduce((a, b) => (g.measureText(a).width >= g.measureText(b).width ? a : b));
  const s = fitText(g, longer, max, size, weight);
  return { lines, size: s };
}

const PX = 1024;
const PY = Math.round((PX * PACK.h) / PACK.w);
const py = (y: number) => ((PACK.h / 2 - y) / PACK.h) * PY; // world y -> canvas y
const CRIMP_PX = (PACK.crimp / PACK.h) * PY;

function foilBase(g: CanvasRenderingContext2D, th: PackTheme, seed: number) {
  const bg = g.createLinearGradient(0, 0, PX, PY);
  bg.addColorStop(0, th.a);
  bg.addColorStop(0.55, th.b);
  bg.addColorStop(1, th.a);
  g.fillStyle = bg;
  g.fillRect(0, 0, PX, PY);
  // Burst rays from the middle of the art.
  g.save();
  g.translate(PX / 2, PY * 0.47);
  for (let i = 0; i < 36; i++) {
    g.rotate((Math.PI * 2) / 36);
    g.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.07)' : 'rgb(0 0 0 / 0.06)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-60, -PY);
    g.lineTo(60, -PY);
    g.fill();
  }
  g.restore();
  // Halftone dots fading toward the middle.
  g.fillStyle = 'rgb(255 255 255 / 0.12)';
  for (let y = 0; y < PY; y += 22)
    for (let x = (y / 22) % 2 ? 11 : 0; x < PX; x += 22) {
      const d = Math.abs(y / PY - 0.5) * 2;
      const r = Math.max(0, d - 0.45) * 9;
      if (r > 0.3) {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    }
  // Glitter.
  const rand = rng(seed);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgb(255 255 255 / ${0.15 + rand() * 0.5})`;
    const s = rand() * 3 + 0.6;
    g.fillRect(rand() * PX, rand() * PY, s, s);
  }
}

/** A four-point sparkle. */
export function sparkle(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.save();
  g.translate(x, y);
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2,
      rr = i % 2 ? r * 0.22 : r;
    g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  g.fill();
  g.restore();
}

/** The printed background of a pack face in the chosen style. */
function packBackground(g: CanvasRenderingContext2D, th: PackTheme, seed: number, style: PackStyle) {
  if (style === 'classic') return foilBase(g, th, seed);
  const rand = rng(seed);
  if (style === 'galaxy') {
    const bg = g.createRadialGradient(PX * 0.5, PY * 0.42, 40, PX * 0.5, PY * 0.5, PY * 0.78);
    bg.addColorStop(0, th.b);
    bg.addColorStop(0.32, th.a);
    bg.addColorStop(1, '#05040f');
    g.fillStyle = bg;
    g.fillRect(0, 0, PX, PY);
    for (let i = 0; i < 8; i++) {
      const x = rand() * PX,
        y = rand() * PY,
        r = 160 + rand() * 260;
      const n = g.createRadialGradient(x, y, 0, x, y, r);
      n.addColorStop(0, i % 2 ? 'rgb(255 120 220 / 0.22)' : 'rgb(120 180 255 / 0.22)');
      n.addColorStop(1, 'rgb(0 0 0 / 0)');
      g.fillStyle = n;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 520; i++) {
      g.fillStyle = `rgb(255 255 255 / ${0.25 + rand() * 0.75})`;
      const s = 0.6 + rand() * 2.2;
      g.fillRect(rand() * PX, rand() * PY, s, s);
    }
    for (let i = 0; i < 16; i++) sparkle(g, rand() * PX, rand() * PY, 6 + rand() * 16, 'rgb(255 255 255 / 0.9)');
    return;
  }
  if (style === 'comic') {
    g.fillStyle = th.b;
    g.fillRect(0, 0, PX, PY);
    g.save();
    g.translate(PX / 2, PY * 0.45);
    g.strokeStyle = 'rgb(0 0 0 / 0.14)';
    g.lineWidth = 3;
    for (let i = 0; i < 90; i++) {
      const ang = (i / 90) * Math.PI * 2;
      g.beginPath();
      g.moveTo(Math.cos(ang) * 260, Math.sin(ang) * 260);
      g.lineTo(Math.cos(ang) * PY, Math.sin(ang) * PY);
      g.stroke();
    }
    g.restore();
    g.fillStyle = 'rgb(0 0 0 / 0.16)';
    for (let y = 0; y < PY; y += 30)
      for (let x = (y / 30) % 2 ? 15 : 0; x < PX; x += 30) {
        const r = 2 + 9 * Math.max(0, (x + y) / (PX + PY) - 0.35);
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    return;
  }
  if (style === 'minimal') {
    g.fillStyle = th.a;
    g.fillRect(0, 0, PX, PY);
    g.strokeStyle = 'rgb(255 255 255 / 0.05)';
    g.lineWidth = 10;
    for (let k = -PY; k < PX; k += 36) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k + PY, PY);
      g.stroke();
    }
    g.strokeStyle = 'rgb(255 255 255 / 0.4)';
    g.lineWidth = 3;
    g.strokeRect(70, CRIMP_PX + 90, PX - 140, PY - CRIMP_PX * 2 - 180);
    return;
  }
  // candy
  g.fillStyle = th.b;
  g.fillRect(0, 0, PX, PY);
  g.fillStyle = 'rgb(255 255 255 / 0.55)';
  g.fillRect(0, 0, PX, PY);
  g.save();
  g.rotate(-0.5);
  g.fillStyle = 'rgb(255 255 255 / 0.45)';
  for (let k = -PY; k < PX + PY; k += 90) g.fillRect(k, -PY, 40, PY * 3);
  g.restore();
  g.fillStyle = th.b;
  g.globalAlpha = 0.3;
  for (let y = 40; y < PY; y += 110)
    for (let x = (y / 110) % 2 ? 60 : 5; x < PX; x += 120) {
      g.beginPath();
      g.arc(x, y, 14, 0, Math.PI * 2);
      g.fill();
    }
  g.globalAlpha = 1;
  const colors = ['#ff6fae', '#ffd23f', '#5ce1b5', '#58b7ff', '#b78bff'];
  for (let i = 0; i < 110; i++) {
    g.save();
    g.translate(rand() * PX, rand() * PY);
    g.rotate(rand() * Math.PI);
    g.fillStyle = colors[i % colors.length];
    roundRect(g, -12, -4, 24, 8, 4);
    g.fill();
    g.restore();
  }
}

/** Crimped seals keep the printed color; only fine ridges and a soft sheen sit on top, like a real heat-sealed pack. */
function crimpBands(g: CanvasRenderingContext2D) {
  for (const [y0, y1] of [
    [0, CRIMP_PX],
    [PY - CRIMP_PX, PY],
  ]) {
    const grad = g.createLinearGradient(0, y0, 0, y1);
    grad.addColorStop(0, 'rgb(255 255 255 / 0.18)');
    grad.addColorStop(0.5, 'rgb(0 0 0 / 0.18)');
    grad.addColorStop(1, 'rgb(255 255 255 / 0.12)');
    g.fillStyle = grad;
    g.fillRect(0, y0, PX, y1 - y0);
    for (let x = 0; x < PX; x += 12) {
      g.fillStyle = 'rgb(0 0 0 / 0.16)';
      g.fillRect(x, y0, 4, y1 - y0);
      g.fillStyle = 'rgb(255 255 255 / 0.1)';
      g.fillRect(x + 6, y0, 2, y1 - y0);
    }
  }
}

export function emblem(g: CanvasRenderingContext2D, x: number, y: number, r: number, th: PackTheme) {
  g.save();
  g.translate(x, y);
  g.fillStyle = th.ink;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 ? r * 0.38 : r;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.restore();
}

export function drawPackFront(th: PackTheme, text: PackText): HTMLCanvasElement {
  const [c, g] = canvas(PX, PY);
  const style = text.style ?? 'classic';
  packBackground(g, th, 7, style);
  crimpBands(g);
  const F = font();

  // Tear line, printed just under the top seal, with a notch on the left.
  const ty = py(PACK.tear);
  g.strokeStyle = 'rgb(255 255 255 / 0.9)';
  g.lineWidth = 4;
  g.setLineDash([18, 12]);
  g.beginPath();
  g.moveTo(40, ty);
  g.lineTo(PX, ty);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(0, ty - 16);
  g.lineTo(26, ty);
  g.lineTo(0, ty + 16);
  g.fill();
  g.font = `700 26px ${F}`;
  g.textAlign = 'right';
  g.fillText(`✂ ${text.tear}`, PX - 30, ty + 40);

  // Brand line.
  g.textAlign = 'left';
  emblem(g, 92, py(0.53), 34, th);
  g.font = `800 34px ${F}`;
  g.fillStyle = '#fff';
  g.fillText(text.brand ?? 'CREATOR CARDS', 140, py(0.53) + 12);

  // Behind the cards: a comic burst or a galaxy glow.
  if (style === 'comic') {
    g.save();
    g.translate(PX / 2, py(0.06));
    g.beginPath();
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2,
        r = i % 2 ? 260 : 380;
      g.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    g.closePath();
    g.fillStyle = th.ink;
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = '#111';
    g.stroke();
    g.restore();
  } else if (style === 'galaxy') {
    const glow = g.createRadialGradient(PX / 2, py(0.06), 20, PX / 2, py(0.06), 380);
    glow.addColorStop(0, 'rgb(255 255 255 / 0.55)');
    glow.addColorStop(1, 'rgb(255 255 255 / 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, PX, PY);
  }
  // A fan of three face-down cards.
  g.save();
  g.translate(PX / 2, py(0.06));
  for (const [rot, dx] of [
    [-0.32, -150],
    [0.32, 150],
    [0, 0],
  ] as const) {
    g.save();
    g.translate(dx, 0);
    g.rotate(rot);
    g.shadowColor = 'rgb(0 0 0 / 0.35)';
    g.shadowBlur = 30;
    const cw = 250,
      ch = 350;
    const cg = g.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    cg.addColorStop(0, '#fff');
    cg.addColorStop(0.5, th.ink);
    cg.addColorStop(1, '#fff');
    if (style === 'minimal') {
      // Outlines only.
      g.shadowBlur = 0;
      g.strokeStyle = 'rgb(255 255 255 / 0.9)';
      g.lineWidth = 6;
      roundRect(g, -cw / 2, -ch / 2, cw, ch, 22);
      g.stroke();
    } else {
      g.fillStyle = cg;
      roundRect(g, -cw / 2, -ch / 2, cw, ch, 22);
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = style === 'candy' ? '#fff' : th.a;
      roundRect(g, -cw / 2 + 14, -ch / 2 + 14, cw - 28, ch - 28, 14);
      g.fill();
      if (style === 'comic') {
        g.strokeStyle = '#111';
        g.lineWidth = 8;
        roundRect(g, -cw / 2, -ch / 2, cw, ch, 22);
        g.stroke();
      }
    }
    emblem(g, 0, -10, 70, th);
    g.fillStyle = style === 'candy' ? th.a : '#fff';
    g.font = `900 64px ${F}`;
    g.textAlign = 'center';
    g.fillText('?', 0, 12);
    g.restore();
  }
  g.restore();

  // Title.
  g.textAlign = 'center';
  g.lineJoin = 'round';
  const TW = PX - 140;
  const title = fitLines(g, text.title, TW, 120, 84, 900);
  const tlh = Math.round(title.size * 1.08);
  // Two-line titles grow upward a little so the subtitle keeps its place.
  let y = py(-0.36) - (title.lines.length - 1) * Math.round(tlh * 0.55);
  g.lineWidth = style === 'comic' ? 24 : style === 'minimal' ? 0 : 18;
  g.strokeStyle = style === 'comic' ? '#111' : th.a;
  for (const [k, line] of title.lines.entries()) {
    if (k) y += tlh;
    if (g.lineWidth) g.strokeText(line, PX / 2, y);
    g.fillStyle = '#fff';
    g.fillText(line, PX / 2, y);
  }
  const sub = fitLines(g, text.sub, TW, 54, 44, 800);
  const slh = Math.round(sub.size * 1.15);
  y += Math.round(title.size * 0.2 + sub.size * 0.92);
  g.lineWidth = style === 'minimal' ? 0 : 12;
  for (const [k, line] of sub.lines.entries()) {
    if (k) y += slh;
    if (g.lineWidth) g.strokeText(line, PX / 2, y);
    g.fillStyle = th.ink;
    g.fillText(line, PX / 2, y);
  }

  // Category ribbon, pushed down when the title block runs long.
  const ry = Math.max(py(-0.58), y + 96);
  fitText(g, text.category, 520, 44, 800);
  const rw = g.measureText(text.category).width + 80;
  g.fillStyle = 'rgb(0 0 0 / 0.35)';
  roundRect(g, (PX - rw) / 2, ry - 40, rw, 64, 32);
  g.fill();
  g.fillStyle = '#fff';
  g.fillText(text.category, PX / 2, ry + 6);

  // Count badge.
  g.save();
  g.translate(PX - 150, py(0.3));
  g.rotate(0.18);
  g.fillStyle = th.ink;
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const r = i % 2 ? 84 : 100;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.fill();
  g.fillStyle = th.a;
  g.font = `900 ${text.count > 1 ? 62 : 72}px ${F}`;
  g.fillText(String(text.count), 0, 10);
  g.font = `800 24px ${F}`;
  g.fillText(text.count > 1 ? 'CARDS' : 'CARD', 0, 42);
  g.restore();
  return c;
}

export function drawPackBack(th: PackTheme, text: PackText): HTMLCanvasElement {
  const [c, g] = canvas(PX, PY);
  packBackground(g, { ...th, a: th.b, b: th.a }, 11, text.style ?? 'classic');
  crimpBands(g);
  const F = font();
  // Center fin seal.
  const sg = g.createLinearGradient(PX / 2 - 50, 0, PX / 2 + 50, 0);
  sg.addColorStop(0, 'rgb(0 0 0 / 0.25)');
  sg.addColorStop(0.5, 'rgb(255 255 255 / 0.25)');
  sg.addColorStop(1, 'rgb(0 0 0 / 0.25)');
  g.fillStyle = sg;
  g.fillRect(PX / 2 - 50, CRIMP_PX, 100, PY - CRIMP_PX * 2);
  // Info panel.
  g.fillStyle = 'rgb(255 255 255 / 0.92)';
  roundRect(g, 130, py(-0.12), PX - 260, 360, 24);
  g.fill();
  g.fillStyle = '#222';
  g.textAlign = 'center';
  fitText(g, text.contents, PX - 320, 54, 800);
  g.fillText(text.contents, PX / 2, py(-0.12) + 86);
  fitText(g, text.rates, PX - 320, 34, 600);
  g.fillText(text.rates, PX / 2, py(-0.12) + 150);
  // Barcode.
  const rand = rng(3);
  let x = PX / 2 - 180;
  while (x < PX / 2 + 180) {
    const w = 2 + Math.floor(rand() * 5);
    g.fillRect(x, py(-0.12) + 200, w, 110);
    x += w + 2 + Math.floor(rand() * 5);
  }
  emblem(g, PX / 2, py(0.36), 90, th);
  g.font = `800 40px ${F}`;
  g.fillStyle = '#fff';
  g.fillText(text.brand ?? 'CREATOR CARDS', PX / 2, py(0.36) + 150);
  return c;
}

/** Tangent-space bump for the foil: soft crinkles everywhere, ridges on the crimped seals (and the back fin seal). */
export function drawPackBump(back: boolean): HTMLCanvasElement {
  const [c, g] = canvas(512, Math.round(512 * (PY / PX)));
  const H = c.height;
  g.fillStyle = 'rgb(128 128 255)';
  g.fillRect(0, 0, 512, H);
  const rand = rng(back ? 5 : 9);
  for (let i = 0; i < 140; i++) {
    const x = rand() * 512,
      y = rand() * H,
      r = 20 + rand() * 70;
    const dx = Math.round((rand() - 0.5) * 50),
      dy = Math.round((rand() - 0.5) * 50);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgb(${128 + dx} ${128 + dy} 255 / 0.55)`);
    grad.addColorStop(1, 'rgb(128 128 255 / 0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const ch = (PACK.crimp / PACK.h) * H;
  for (const y0 of [0, H - ch])
    for (let x = 0; x < 512; x++) {
      g.fillStyle = `rgb(${Math.round(128 + 110 * Math.sin((x / 6) * Math.PI * 2))} 128 235)`;
      g.fillRect(x, y0, 1, ch);
    }
  if (back)
    for (let x = 231; x < 281; x++) {
      g.fillStyle = `rgb(${Math.round(128 + 90 * Math.sin((x / 5) * Math.PI * 2))} 128 240)`;
      g.fillRect(x, ch, 1, H - ch * 2);
    }
  return c;
}

export const CARD = { w: 0.714, h: 1, r: 0.045, depth: 0.008 } as const;
export const CX = 640,
  CY = 896;

/** Frame colors per channel size: light edge, body, shadow, the bevel line and the label color. */
export const TIER: Record<Tier, { a: string; b: string; c: string; line: string; ink: string }> = {
  XL: { a: '#fff3c4', b: '#e2ae45', c: '#8d5f0e', line: '#fff7dc', ink: '#8d5f0e' },
  L: { a: '#f0e2ff', b: '#9a60ff', c: '#4320ad', line: '#f5ecff', ink: '#5b2dc9' },
  M: { a: '#ddf2ff', b: '#58a6ef', c: '#1c58ad', line: '#ecf8ff', ink: '#1f62c0' },
  S: { a: '#e2f6ea', b: '#46b37f', c: '#1d6e4b', line: '#f0fbf4', ink: '#1d7a52' },
};

export interface FaceText {
  id: string;
  name: string;
  handle: string;
  /** Short type line, e.g. 角色扮演遊戲・動作遊戲. */
  kind: string;
  tier: Tier;
  /** Channel-size label, e.g. 100 萬+. */
  tierLabel: string;
  subsLabel: string;
  subs: string;
  category: string;
  /** Card number, e.g. No.056 / 780. */
  number: string;
  fresh: boolean;
}

/** Stable hue for a channel, so its badge keeps the same color every time. */
export function hue(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

/** First visible character of a name, upper-cased for Latin names. */
export function initial(name: string): string {
  const m = name.match(/[\p{L}\p{N}]/u);
  return (m ? m[0] : ([...name][0] ?? '?')).toUpperCase();
}

let patternCache: HTMLCanvasElement | null = null;
/**
 * The holo foil's repeating pattern: four-point stars and specks on transparent, seamless when tiled. The 3D card, the
 * page's cards and the share picture all light it up in rainbow colors.
 */
export function drawHoloPattern(): HTMLCanvasElement {
  if (patternCache) return patternCache;
  const S = 256;
  const [c, g] = canvas(S, S);
  const rand = rng(77);
  const star = (x: number, y: number, r: number, a: number) => {
    for (const dx of [-S, 0, S])
      for (const dy of [-S, 0, S]) {
        g.save();
        g.translate(x + dx, y + dy);
        g.fillStyle = `rgb(255 255 255 / ${a})`;
        g.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4,
            rr = k % 2 ? r * 0.22 : r;
          g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        g.fill();
        g.restore();
      }
  };
  for (let gy = 0; gy < 4; gy++)
    for (let gx = 0; gx < 4; gx++)
      star((gx + 0.5 + (rand() - 0.5) * 0.5) * 64, (gy + 0.5 + (rand() - 0.5) * 0.5) * 64, 7 + rand() * 12, 0.75 + rand() * 0.25);
  for (let k = 0; k < 40; k++) star(rand() * S, rand() * S, 1.5 + rand() * 2.5, 0.5 + rand() * 0.5);
  return (patternCache = c);
}

/** Bakes a still rainbow foil over the masked areas, for pictures that do not move (share picture). */
export function bakeFoil(g: CanvasRenderingContext2D, tier: Tier, clip: (g: CanvasRenderingContext2D) => void) {
  const strength = { XL: 0.75, L: 0.5, M: 0.3, S: 0 }[tier];
  if (!strength) return;
  const [layer, lg] = canvas(CX, CY);
  const rainbow = lg.createLinearGradient(0, 0, CX, CY);
  ['#ff7ac6', '#ffd56b', '#7dffb3', '#6bc7ff', '#b48cff', '#ff7ac6'].forEach((col, k) => rainbow.addColorStop(k / 5, col));
  lg.fillStyle = rainbow;
  lg.fillRect(0, 0, CX, CY);
  lg.globalCompositeOperation = 'destination-in';
  lg.fillStyle = lg.createPattern(drawHoloPattern(), 'repeat')!;
  lg.fillRect(0, 0, CX, CY);
  g.save();
  clip(g);
  g.globalAlpha = strength;
  g.globalCompositeOperation = 'screen';
  g.drawImage(layer, 0, 0);
  g.restore();
}

export const PAD = 22;
export const ART = { x: 40, y: 104, w: CX - 80, h: 368 };

/**
 * Card face plus a matching map for the 3D material: R = holo foil mask, G = roughness, B = metalness.
 * With `bake`, a still foil is painted in (for the share picture, which cannot move).
 */
export function drawCardFace(t: FaceText, { bake = false } = {}): [HTMLCanvasElement, HTMLCanvasElement] {
  const [c, g] = canvas(CX, CY);
  const [m, mg] = canvas(CX, CY);
  const F = font();
  const st = TIER[t.tier];
  const shiny = t.tier !== 'S';
  const rand = rng(hue(t.id) + 1);

  // Frame: metallic gradient, fine engraving, a bevel line.
  const frame = g.createLinearGradient(0, 0, CX, CY);
  frame.addColorStop(0, st.a);
  frame.addColorStop(0.35, st.b);
  frame.addColorStop(0.7, st.c);
  frame.addColorStop(1, st.b);
  g.fillStyle = frame;
  g.fillRect(0, 0, CX, CY);
  g.strokeStyle = 'rgb(255 255 255 / 0.12)';
  g.lineWidth = 1;
  for (let k = -CY; k < CX; k += 7) {
    g.beginPath();
    g.moveTo(k, 0);
    g.lineTo(k + CY, CY);
    g.stroke();
  }
  g.strokeStyle = st.line;
  g.lineWidth = 2.5;
  roundRect(g, 8, 8, CX - 16, CY - 16, 26);
  g.stroke();
  // Frames are a lightly metallic, satin finish: metal that reflects the room too much washes the color out.
  mg.fillStyle = shiny ? 'rgb(255 120 50)' : 'rgb(0 130 40)';
  mg.fillRect(0, 0, CX, CY);

  // Paper panel with grain and a faint watermark.
  const panel = g.createLinearGradient(0, PAD, 0, CY - PAD);
  panel.addColorStop(0, '#fffdf8');
  panel.addColorStop(1, '#f1efe9');
  g.fillStyle = panel;
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.fill();
  g.save();
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.clip();
  for (let k = 0; k < 2600; k++) {
    g.fillStyle = rand() < 0.5 ? 'rgb(0 0 0 / 0.035)' : 'rgb(255 255 255 / 0.5)';
    g.fillRect(PAD + rand() * (CX - PAD * 2), PAD + rand() * (CY - PAD * 2), 1.4, 1.4);
  }
  for (let k = 0; k < 7; k++)
    emblem(g, 90 + (k % 4) * 150 + (k > 3 ? 75 : 0), 560 + Math.floor(k / 4) * 150, 46, { a: '', b: '', ink: 'rgb(0 0 0 / 0.025)' });
  g.restore();
  g.strokeStyle = st.c;
  g.lineWidth = 2;
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.stroke();
  mg.fillStyle = shiny ? 'rgb(16 225 0)' : 'rgb(0 225 0)';
  roundRect(mg, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  mg.fill();
  // Corner ornaments.
  for (const [x, y] of [
    [PAD + 14, PAD + 14],
    [CX - PAD - 14, PAD + 14],
    [PAD + 14, CY - PAD - 14],
    [CX - PAD - 14, CY - PAD - 14],
  ])
    emblem(g, x, y, 9, { a: '', b: '', ink: st.b });

  // Header: channel-size label and NEW.
  g.font = `900 34px ${F}`;
  const pw = g.measureText(t.tierLabel).width + 40;
  const pill = g.createLinearGradient(44, 0, 44 + pw, 0);
  pill.addColorStop(0, st.b);
  pill.addColorStop(1, st.c);
  g.fillStyle = pill;
  roundRect(g, 44, 46, pw, 48, 24);
  g.fill();
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.fillText(t.tierLabel, 44 + pw / 2, 82);
  if (t.fresh) {
    g.font = `900 30px ${F}`;
    const nw = g.measureText('NEW').width + 32;
    g.fillStyle = '#e8402f';
    roundRect(g, CX - 44 - nw, 48, nw, 44, 8);
    g.fill();
    g.fillStyle = '#fff';
    g.fillText('NEW', CX - 44 - nw / 2, 81);
  }

  // Art window: the channel's colors, rays, a star pattern and its first character.
  const h0 = hue(t.id);
  g.save();
  roundRect(g, ART.x, ART.y, ART.w, ART.h, 16);
  g.clip();
  const bg = g.createLinearGradient(ART.x, ART.y, ART.x + ART.w, ART.y + ART.h);
  bg.addColorStop(0, `hsl(${h0} 78% 64%)`);
  bg.addColorStop(1, `hsl(${(h0 + 45) % 360} 70% 34%)`);
  g.fillStyle = bg;
  g.fillRect(ART.x, ART.y, ART.w, ART.h);
  const cx = ART.x + ART.w / 2,
    cy = ART.y + ART.h / 2;
  g.save();
  g.translate(cx, cy);
  for (let k = 0; k < 28; k++) {
    g.rotate((Math.PI * 2) / 28);
    g.fillStyle = k % 2 ? 'rgb(255 255 255 / 0.08)' : 'rgb(0 0 0 / 0.04)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-40, -420);
    g.lineTo(40, -420);
    g.fill();
  }
  g.restore();
  g.strokeStyle = 'rgb(255 255 255 / 0.14)';
  g.lineWidth = 6;
  for (let r = 60; r < 420; r += 46) {
    g.beginPath();
    g.arc(ART.x + ART.w * 0.82, ART.y + ART.h * 0.2, r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let k = 0; k < 18; k++)
    emblem(g, ART.x + rand() * ART.w, ART.y + rand() * ART.h, 4 + rand() * 9, { a: '', b: '', ink: 'rgb(255 255 255 / 0.35)' });
  const vig = g.createRadialGradient(cx, cy, ART.h * 0.25, cx, cy, ART.w * 0.75);
  vig.addColorStop(0, 'rgb(0 0 0 / 0)');
  vig.addColorStop(1, 'rgb(0 0 0 / 0.35)');
  g.fillStyle = vig;
  g.fillRect(ART.x, ART.y, ART.w, ART.h);
  // The first character, with an outline and a soft shadow.
  g.font = `900 236px ${F}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.shadowColor = 'rgb(0 0 0 / 0.35)';
  g.shadowBlur = 24;
  g.shadowOffsetY = 10;
  g.strokeStyle = 'rgb(0 0 0 / 0.22)';
  g.lineWidth = 14;
  g.strokeText(initial(t.name), cx, cy + 12);
  g.shadowColor = 'transparent';
  g.fillStyle = '#fff';
  g.fillText(initial(t.name), cx, cy + 12);
  g.textBaseline = 'alphabetic';
  // Category chip.
  g.font = `800 22px ${F}`;
  const cw = g.measureText(t.category).width + 26;
  g.fillStyle = 'rgb(0 0 0 / 0.38)';
  roundRect(g, ART.x + 14, ART.y + 14, cw, 36, 18);
  g.fill();
  g.fillStyle = '#fff';
  g.fillText(t.category, ART.x + 14 + cw / 2, ART.y + 40);
  g.restore();
  g.strokeStyle = st.b;
  g.lineWidth = 5;
  roundRect(g, ART.x, ART.y, ART.w, ART.h, 16);
  g.stroke();
  g.strokeStyle = 'rgb(255 255 255 / 0.8)';
  g.lineWidth = 1.5;
  roundRect(g, ART.x + 5, ART.y + 5, ART.w - 10, ART.h - 10, 12);
  g.stroke();
  mg.fillStyle = shiny ? 'rgb(255 150 0)' : 'rgb(0 160 0)';
  roundRect(mg, ART.x - 3, ART.y - 3, ART.w + 6, ART.h + 6, 18);
  mg.fill();

  // Name and type.
  g.textAlign = 'center';
  g.fillStyle = '#15171c';
  g.font = `900 50px ${F}`;
  let lines = wrap(g, t.name, CX - 110);
  if (lines.length > 1) {
    g.font = `900 42px ${F}`;
    lines = wrap(g, t.name, CX - 110);
  }
  const ny = lines.length > 1 ? 530 : 548;
  lines.forEach((l, k) => g.fillText(l, CX / 2, ny + k * 48));
  const kind = t.kind || t.category;
  fitText(g, kind, CX - 200, 26, 800, 16);
  const kw = g.measureText(kind).width + 40;
  const ky = ny + (lines.length - 1) * 48 + 22;
  g.fillStyle = `${st.ink}1c`;
  roundRect(g, (CX - kw) / 2, ky, kw, 42, 21);
  g.fill();
  g.fillStyle = st.ink;
  g.fillText(kind, CX / 2, ky + 30);

  // Divider with an ornament.
  const dy = 664;
  g.strokeStyle = 'rgb(0 0 0 / 0.12)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(60, dy);
  g.lineTo(CX / 2 - 22, dy);
  g.moveTo(CX / 2 + 22, dy);
  g.lineTo(CX - 60, dy);
  g.stroke();
  emblem(g, CX / 2, dy, 12, { a: '', b: '', ink: st.b });

  // Subscribers box.
  g.fillStyle = 'rgb(0 0 0 / 0.045)';
  roundRect(g, 48, 684, CX - 96, 82, 16);
  g.fill();
  g.strokeStyle = 'rgb(0 0 0 / 0.07)';
  g.lineWidth = 1.5;
  roundRect(g, 48, 684, CX - 96, 82, 16);
  g.stroke();
  g.fillStyle = st.ink;
  g.beginPath();
  g.arc(84, 714, 10, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(84, 742, 18, 11, 0, Math.PI, 0);
  g.fill();
  g.textAlign = 'left';
  g.fillStyle = '#6b707a';
  g.font = `800 28px ${F}`;
  g.fillText(t.subsLabel, 112, 736);
  g.textAlign = 'right';
  g.fillStyle = '#15171c';
  g.font = `900 50px ${F}`;
  g.fillText(t.subs, CX - 70, 744);

  // Footer: handle, card number, series mark.
  g.font = `600 22px ${F}`;
  g.fillStyle = '#8a8f99';
  g.textAlign = 'left';
  fitText(g, t.handle || t.category, 300, 22, 600, 14);
  g.fillText(t.handle || t.category, 52, 812);
  g.font = `700 22px ${F}`;
  g.textAlign = 'right';
  g.fillText(t.number, CX - 52, 812);
  g.font = `800 18px ${F}`;
  g.textAlign = 'center';
  g.fillStyle = '#a3a7b0';
  const series = 'CREATOR CARDS · SERIES 1';
  const sw = g.measureText(series).width;
  g.fillText(series, CX / 2 + 12, 850);
  emblem(g, CX / 2 + 12 - sw / 2 - 16, 844, 8, { a: '', b: '', ink: st.b });

  if (bake)
    bakeFoil(g, t.tier, (x) => {
      x.beginPath();
      x.rect(0, 0, CX, CY);
      x.roundRect(PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
      x.roundRect(ART.x, ART.y, ART.w, ART.h, 16);
      x.clip('evenodd');
    });
  return [c, m];
}

const backCache = new Map<string, HTMLCanvasElement>();
/** The card back; `label` is the series name across it, `style` matches the pack's design (classic for YouTuber 抽卡). */
export function drawCardBack(label = 'CREATOR CARDS', style: PackStyle = 'classic'): HTMLCanvasElement {
  const key = `${style}:${label}`;
  const cached = backCache.get(key);
  if (cached) return cached;
  const [c, g] = canvas(CX, CY);
  const rand = rng(21);
  const look = {
    classic: { edge: '#d9dce3', a: '#1b1446', b: '#0d2a5c', ink: '#ffd54a', text: '#fff' },
    galaxy: { edge: '#b9b3ff', a: '#0a0820', b: '#2a1660', ink: '#ffffff', text: '#fff' },
    comic: { edge: '#111111', a: '#ffd23f', b: '#ffb703', ink: '#111111', text: '#111' },
    minimal: { edge: '#e6e6e6', a: '#2b2f36', b: '#2b2f36', ink: '#e6e6e6', text: '#e6e6e6' },
    candy: { edge: '#ffffff', a: '#ff9fc6', b: '#9fd9ff', ink: '#ffffff', text: '#7a2b5c' },
  }[style];
  g.fillStyle = look.edge;
  g.fillRect(0, 0, CX, CY);
  const bg = g.createLinearGradient(0, 0, CX, CY);
  bg.addColorStop(0, look.a);
  bg.addColorStop(1, look.b);
  g.fillStyle = bg;
  roundRect(g, 22, 22, CX - 44, CY - 44, 22);
  g.fill();
  g.save();
  roundRect(g, 22, 22, CX - 44, CY - 44, 22);
  g.clip();
  if (style === 'classic')
    for (let i = 0; i < 60; i++) emblem(g, rand() * CX, rand() * CY, 4 + rand() * 10, { a: '', b: '', ink: 'rgb(255 255 255 / 0.18)' });
  else if (style === 'galaxy') {
    for (let i = 0; i < 5; i++) {
      const x = rand() * CX,
        y = rand() * CY,
        r = 120 + rand() * 200;
      const n = g.createRadialGradient(x, y, 0, x, y, r);
      n.addColorStop(0, i % 2 ? 'rgb(255 120 220 / 0.3)' : 'rgb(120 180 255 / 0.3)');
      n.addColorStop(1, 'rgb(0 0 0 / 0)');
      g.fillStyle = n;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgb(255 255 255 / ${0.3 + rand() * 0.7})`;
      const s = 0.8 + rand() * 2.2;
      g.fillRect(rand() * CX, rand() * CY, s, s);
    }
    for (let i = 0; i < 10; i++) sparkle(g, rand() * CX, rand() * CY, 5 + rand() * 10, 'rgb(255 255 255 / 0.9)');
  } else if (style === 'comic') {
    g.fillStyle = 'rgb(0 0 0 / 0.14)';
    for (let y = 0; y < CY; y += 22)
      for (let x = (y / 22) % 2 ? 11 : 0; x < CX; x += 22) {
        g.beginPath();
        g.arc(x, y, 4, 0, Math.PI * 2);
        g.fill();
      }
    g.save();
    g.translate(CX / 2, CY / 2 - 50);
    g.beginPath();
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2,
        r = i % 2 ? 150 : 215;
      g.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    g.closePath();
    g.fillStyle = '#fff';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = '#111';
    g.stroke();
    g.restore();
  } else if (style === 'minimal') {
    g.strokeStyle = 'rgb(255 255 255 / 0.06)';
    g.lineWidth = 8;
    for (let k = -CY; k < CX; k += 30) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k + CY, CY);
      g.stroke();
    }
  } else {
    g.save();
    g.rotate(-0.5);
    g.fillStyle = 'rgb(255 255 255 / 0.35)';
    for (let k = -CY; k < CX + CY; k += 70) g.fillRect(k, -CY, 30, CY * 3);
    g.restore();
    const colors = ['#ff6fae', '#ffd23f', '#5ce1b5', '#58b7ff', '#b78bff'];
    for (let i = 0; i < 70; i++) {
      g.save();
      g.translate(rand() * CX, rand() * CY);
      g.rotate(rand() * Math.PI);
      g.fillStyle = colors[i % colors.length];
      roundRect(g, -10, -3.5, 20, 7, 3.5);
      g.fill();
      g.restore();
    }
  }
  g.restore();
  g.strokeStyle = style === 'comic' ? '#111' : style === 'classic' ? 'rgb(255 213 74 / 0.8)' : 'rgb(255 255 255 / 0.6)';
  g.lineWidth = style === 'minimal' ? 2 : 4;
  roundRect(g, 48, 48, CX - 96, CY - 96, 16);
  g.stroke();
  // The emblem sits a little above the middle with the series name below it, clear of any shape behind the emblem.
  const ey = CY / 2 - 50;
  if (style !== 'comic') {
    g.fillStyle =
      style === 'classic' ? 'rgb(255 213 74 / 0.12)' : style === 'candy' ? 'rgb(255 255 255 / 0.45)' : 'rgb(255 255 255 / 0.12)';
    g.beginPath();
    g.arc(CX / 2, ey, 180, 0, Math.PI * 2);
    g.fill();
  }
  emblem(g, CX / 2, ey, 120, { a: '', b: '', ink: style === 'comic' ? '#111' : style === 'candy' ? '#ff5fa2' : look.ink });
  g.textAlign = 'center';
  fitText(g, label, CX - 180, 38, 900);
  const ly = ey + 250;
  if (style === 'comic') {
    const lw = g.measureText(label).width + 48;
    g.fillStyle = '#111';
    roundRect(g, (CX - lw) / 2, ly - 44, lw, 62, 10);
    g.fill();
    g.fillStyle = '#fff';
  } else g.fillStyle = look.text;
  g.fillText(label, CX / 2, ly);
  backCache.set(key, c);
  return c;
}

/** Soft round sprite used for glows and sparkles. */
export function drawGlow(): HTMLCanvasElement {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgb(255 255 255 / 1)');
  grad.addColorStop(0.25, 'rgb(255 255 255 / 0.6)');
  grad.addColorStop(1, 'rgb(255 255 255 / 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
}

/** Light rays for million-subscriber reveals. */
export function drawRays(): HTMLCanvasElement {
  const [c, g] = canvas(512, 512);
  g.translate(256, 256);
  for (let i = 0; i < 24; i++) {
    g.rotate((Math.PI * 2) / 24);
    const grad = g.createLinearGradient(0, 0, 0, -256);
    grad.addColorStop(0, 'rgb(255 255 255 / 0.9)');
    grad.addColorStop(1, 'rgb(255 255 255 / 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-14 - (i % 3) * 6, -256);
    g.lineTo(14 + (i % 3) * 6, -256);
    g.fill();
  }
  return c;
}

/** Soft contact shadow. */
export function drawShadow(): HTMLCanvasElement {
  const [c, g] = canvas(256, 128);
  const grad = g.createRadialGradient(128, 64, 0, 128, 64, 128);
  grad.addColorStop(0, 'rgb(0 0 0 / 0.45)');
  grad.addColorStop(1, 'rgb(0 0 0 / 0)');
  g.fillStyle = grad;
  g.setTransform(1, 0, 0, 0.5, 0, 32);
  g.fillRect(0, 0, 256, 256);
  return c;
}

/** Stage backdrop: a dim purple spotlight. */
export function drawBackdrop(): HTMLCanvasElement {
  const [c, g] = canvas(512, 512);
  const grad = g.createRadialGradient(256, 215, 0, 256, 256, 380);
  grad.addColorStop(0, '#3a2f74');
  grad.addColorStop(0.55, '#1a1538');
  grad.addColorStop(1, '#0c0a1c');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  return c;
}
