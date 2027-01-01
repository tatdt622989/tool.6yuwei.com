// Browser-only: draws the birthday coupon as a PNG. Only the coupon face is drawn, on a fresh canvas, so nothing of the
// scratch layer (a separate canvas) can end up in the image. Line breaking lives in logic.ts (wrapText).
// PNG export: canvas.toBlob(callback, 'image/png'), https://html.spec.whatwg.org/multipage/canvas.html#dom-canvas-toblob-dev
// (checked 2026-12-21)
import { wrapText, type ThemeId } from './logic';

/** Same colours as the card face in CardStage.astro. */
const THEME_COLORS: Record<ThemeId, { bg: string; fg: string; accent: string; blob: string }> = {
  cream: { bg: '#fff7e8', fg: '#4a3410', accent: '#e3a01b', blob: 'rgb(227 160 27 / 0.16)' },
  blush: { bg: '#ffeef3', fg: '#7a1f42', accent: '#e84f86', blob: 'rgb(232 79 134 / 0.16)' },
  sky: { bg: '#e8f3ff', fg: '#143a66', accent: '#2f7de1', blob: 'rgb(47 125 225 / 0.16)' },
  mint: { bg: '#e6f7ef', fg: '#11503a', accent: '#12936a', blob: 'rgb(18 147 106 / 0.16)' },
  lilac: { bg: '#f1ecff', fg: '#3d2a78', accent: '#7a5cf0', blob: 'rgb(122 92 240 / 0.16)' },
  night: { bg: '#1c2046', fg: '#fff3d6', accent: '#f5c24b', blob: 'rgb(140 150 255 / 0.12)' },
};

export interface CouponFace {
  title: string;
  promise: string;
  /** Already formatted: 「2027/02/14 前有效」 or 「無使用期限」. */
  expiry: string;
  /** Already formatted, '' when unsigned. */
  from: string;
  theme: ThemeId;
  /** CSS font-family list for the text. */
  font: string;
}

const W = 1200;
const H = 900;

export function drawCoupon(face: CouponFace): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const c = THEME_COLORS[face.theme];

  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = c.blob;
  for (const [x, y, r] of [
    [0.12, 0.18, 0.14],
    [0.9, 0.88, 0.18],
  ]) {
    ctx.beginPath();
    ctx.arc(W * x, H * y, W * r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dashed frame, like the edge of a ticket.
  const inset = 54;
  ctx.save();
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 7;
  ctx.setLineDash([22, 16]);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(inset, inset, W - inset * 2, H - inset * 2, 42);
  else ctx.rect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = c.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxWidth = W - inset * 2 - 120;

  ctx.font = `800 64px ${face.font}`;
  ctx.fillText(face.title, W / 2, 168, maxWidth);

  // Footer first, so the promise can take whatever room is left.
  const foot = [face.expiry, face.from].filter(Boolean);
  ctx.font = `600 42px ${face.font}`;
  const footTop = H - inset - 70 - (foot.length - 1) * 60;
  foot.forEach((line, i) => ctx.fillText(line, W / 2, footTop + i * 60, maxWidth));

  // Promise: the largest size whose wrapped lines fit between the title and the footer.
  const top = 240;
  const bottom = footTop - 60;
  const layout = (px: number) => {
    ctx.font = `800 ${px}px ${face.font}`;
    return wrapText(face.promise, maxWidth, (s) => ctx.measureText(s).width);
  };
  let size = 132;
  let lines = layout(size);
  while (size > 40 && lines.length * size * 1.3 > bottom - top) {
    size = Math.max(40, size - 6);
    lines = layout(size);
  }
  const lineH = size * 1.3;
  const startY = (top + bottom) / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, W / 2, startY + i * lineH, maxWidth));

  return canvas;
}

export function couponPng(face: CouponFace): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      drawCoupon(face).toBlob(resolve, 'image/png');
    } catch {
      resolve(null);
    }
  });
}
